import { SystemDesignTopic } from '../../core/models/system-design.model';

export const SYSTEM_DESIGN_PART2: SystemDesignTopic[] = [
  {
    id: 'news-feed',
    title: 'Social News Feed / Timeline',
    companies: ['Amazon', 'Google', 'Microsoft'],
    tier: 'Core Junior',
    summary:
      'Design a home timeline feed where users publish posts and view recent posts from everyone they follow in reverse-chronological order.',
    whyCompaniesAsk:
      'Classic Push (fan-out on write) vs Pull (fan-out on read) trade-off, plus handling celebrity accounts with millions of followers.',
    functionalRequirements: [
      'Publish a post (text + optional media URL)',
      'Fetch home timeline (paginated latest posts from followed accounts)',
      'Follow / unfollow users',
    ],
    nonFunctionalRequirements: [
      'Feed read latency < 150ms (very read-heavy)',
      'New posts appear in followers’ feeds within a few seconds (eventual consistency OK)',
    ],
    capacityEstimate: [
      '10M DAU, avg user follows 200 accounts',
      '20M feed reads/day (230 req/s avg, ~1,000 req/s peak)',
      'Top 500 posts cached per active user in Redis (~2 KB/user)',
    ],
    apiEndpoints: [
      { method: 'POST', path: '/api/v1/posts', purpose: 'Create post and trigger fan-out' },
      { method: 'GET', path: '/api/v1/feed?cursor=...', purpose: 'Fetch top-N post IDs and hydrate post details' },
    ],
    dataModel: [
      {
        entity: 'posts',
        fields: 'post_id (PK), author_id, body, media_url, created_at',
        storeType: 'Postgres / DynamoDB',
      },
      {
        entity: 'user_feed:{userId}',
        fields: 'Sorted List/ZSET of recent post_ids (max 500)',
        storeType: 'Redis',
      },
    ],
    stages: [
      {
        id: 'mvp',
        label: 'Stage 1: MVP (Fan-out on Read)',
        trafficBadge: '~50 req/s',
        bottleneckSolved: 'Single SQL JOIN works early on, until following 500 users makes every feed load slow.',
        nodes: [
          { id: 'client', label: 'Client', kind: 'client', x: 110, y: 145 },
          { id: 'api', label: 'Feed API', kind: 'service', x: 370, y: 145 },
          { id: 'db', label: 'Postgres DB', sublabel: 'follows + posts', kind: 'db', x: 630, y: 145 },
        ],
        edges: [
          { id: 'e1', from: 'client', to: 'api', label: 'GET /feed' },
          { id: 'e2', from: 'api', to: 'db', label: 'JOIN follows' },
        ],
        flowSteps: [
          {
            activeNodeIds: ['client', 'api', 'db'],
            activeEdgeIds: ['e1', 'e2'],
            title: 'Query all followed authors on read',
            narration: 'API finds all 200 followed user_ids, scans their posts, sorts by created_at DESC, and takes top 20.',
            bottleneckNote: 'Slow O(followed * posts) DB scan repeated on every single home-page refresh!',
          },
        ],
      },
      {
        id: 'growth',
        label: 'Stage 2: Growth (Fan-out on Write)',
        trafficBadge: '~1,000 reads/s',
        bottleneckSolved: 'Pre-computes each follower’s feed list in Redis asynchronously when a post is published.',
        nodes: [
          { id: 'client', label: 'Users', kind: 'client', x: 85, y: 145 },
          { id: 'api', label: 'Post & Feed API', kind: 'service', x: 280, y: 145 },
          { id: 'db', label: 'Posts & Graph DB', kind: 'db', x: 280, y: 255 },
          { id: 'queue', label: 'Fan-out Queue', kind: 'queue', x: 475, y: 70 },
          { id: 'worker', label: 'Fan-out Workers', kind: 'worker', x: 655, y: 70 },
          { id: 'cache', label: 'Redis Feed Cache', sublabel: 'user_feed:{id}', kind: 'cache', x: 655, y: 225 },
        ],
        edges: [
          { id: 'e1', from: 'client', to: 'api', label: 'POST / GET' },
          { id: 'e2', from: 'api', to: 'db', label: 'write/hydrate' },
          { id: 'e3', from: 'api', to: 'queue', label: 'post event' },
          { id: 'e4', from: 'queue', to: 'worker' },
          { id: 'e5', from: 'worker', to: 'cache', label: 'LPUSH postId' },
          { id: 'e6', from: 'api', to: 'cache', label: 'O(1) read', dashed: true },
        ],
        flowSteps: [
          {
            activeNodeIds: ['client', 'api', 'queue', 'worker', 'cache'],
            activeEdgeIds: ['e1', 'e3', 'e4', 'e5'],
            title: 'Write Path: Async Fan-out to Follower Caches',
            narration: 'Worker looks up author’s followers and prepends post_id into each follower’s Redis feed list.',
            prediction: {
              question: 'Why pre-populate Redis feed lists on WRITE instead of joining 200 authors on every READ?',
              options: [
                'Reads are 100x more frequent than writes, so pre-computing makes GET /feed an O(1) cache read',
                'Because Redis cannot store post IDs',
                'So deleted posts stay visible forever',
              ],
              correctIndex: 0,
              explanation: 'Fan-out on write moves work off the latency-critical read path into background workers.',
            },
          },
          {
            activeNodeIds: ['client', 'api', 'cache', 'db'],
            activeEdgeIds: ['e1', 'e6', 'e2'],
            title: 'Read Path: O(1) Slice + Post Hydration',
            narration: 'GET /feed grabs 20 post_ids from Redis and batch-hydrates post text/likes from cache/DB.',
            latencyNote: '< 20ms total',
          },
        ],
      },
      {
        id: 'scale',
        label: 'Stage 3: Big Tech Scale (Hybrid Model)',
        trafficBadge: 'Celebrities (10M+ followers)',
        bottleneckSolved: 'Solves the "Celebrity Problem" by mixing Push for normal users with Pull at read-time for mega-accounts.',
        nodes: [
          { id: 'api', label: 'Feed Blender API', sublabel: 'Merge Push+Pull', kind: 'service', x: 110, y: 145 },
          { id: 'cache', label: 'Prebuilt Feeds', sublabel: 'Normal authors', kind: 'cache', x: 370, y: 65 },
          { id: 'celeb', label: 'Celebrity Cache', sublabel: 'Pull on read', kind: 'cache', x: 370, y: 230 },
          { id: 'worker', label: 'Fan-out Workers', sublabel: 'Skip if >100k fol', kind: 'worker', x: 635, y: 65 },
          { id: 'cdn', label: 'Media CDN', sublabel: 'Images / Video', kind: 'cdn', x: 635, y: 230 },
        ],
        edges: [
          { id: 'e1', from: 'api', to: 'cache', label: '1. get cached' },
          { id: 'e2', from: 'api', to: 'celeb', label: '2. merge celebs' },
          { id: 'e3', from: 'worker', to: 'cache', label: 'push normal' },
          { id: 'e4', from: 'api', to: 'cdn', label: 'media URLs', dashed: true },
        ],
        flowSteps: [
          {
            activeNodeIds: ['api', 'cache', 'celeb'],
            activeEdgeIds: ['e1', 'e2'],
            title: 'Hybrid Merge: Normal Push + Celebrity Pull',
            narration: 'A celebrity with 20M followers skips fan-out on write; Feed API pulls their recent posts from Celebrity Cache and k-way merges at read time.',
            prediction: {
              question: 'If Taylor Swift (50M followers) posts once, why does pure Fan-out on Write struggle?',
              options: [
                'Writing 50M Redis entries per post creates massive write amplification & worker backlog (hotkey problem)',
                'Because celebrities cannot post images',
                'Because Redis lists have a limit of 10 users',
              ],
              correctIndex: 0,
              explanation: 'Hybrid fan-out avoids 50M writes per celebrity post by merging celebrity posts on read.',
            },
          },
          {
            activeNodeIds: ['api', 'cdn'],
            activeEdgeIds: ['e4'],
            title: 'Offload images/videos to CDN',
            narration: 'Feed JSON returns CDN URLs so browsers download heavy media directly from edge POPs.',
          },
        ],
      },
    ],
    tradeOffs: [
      {
        topic: 'Fan-out on Write vs. Fan-out on Read vs. Hybrid',
        optionA: {
          name: 'Fan-out on Write (Push)',
          pros: 'Fast <20ms feed reads.',
          cons: 'Huge write spike for celebrity accounts + wasted writes for inactive followers.',
        },
        optionB: {
          name: 'Hybrid (Push for normal, Pull for celebrities)',
          pros: 'Fast reads AND avoids million-follower fan-out storms.',
          cons: 'Feed service must merge 2 sorted sources on read.',
        },
        juniorRuleOfThumb:
          'Start with Push (Fan-out on Write) for fast reads, then switch to Hybrid when mentioning celebrity hotkeys.',
      },
    ],
    followUpProbes: [
      {
        title: 'Why store only post_ids in user_feed:{id} instead of full post JSON?',
        body: 'Storing only IDs shrinks Redis memory by 10x and ensures edited/deleted posts or live like counts stay fresh when hydrated.',
      },
      {
        title: 'Should we fan-out to users who haven’t opened the app in 6 months?',
        body: 'No — skip inactive users during fan-out and fall back to Pull if an inactive user returns.',
      },
    ],
    checklist: [
      'Distinguished Fan-out on Write vs Fan-out on Read',
      'Explained the Celebrity / Hot-Key problem and Hybrid solution',
      'Stored post_ids in feed cache and hydrated post objects cleanly',
      'Used cursor-based pagination (created_at/post_id) instead of OFFSET',
    ],
  },
  {
    id: 'search-autocomplete',
    title: 'Search Autocomplete / Typeahead',
    companies: ['Google', 'Microsoft', 'Amazon'],
    tier: 'Core Junior',
    summary:
      'Design a search bar suggestion system returning the top-5 most popular completions for a prefix on every keystroke.',
    whyCompaniesAsk:
      'Connects DSA directly to System Design: Trie data structure + precomputed top-K at each node + debouncing & CDN/browser caching.',
    functionalRequirements: [
      'Return top 5 query suggestions matching typed prefix (e.g. "sys" -> "system design", ...)',
      'Rank suggestions by historical search frequency',
      'Update rankings periodically as new trends emerge',
    ],
    nonFunctionalRequirements: [
      'Response time < 50ms per keystroke (must feel instant)',
      'Graceful handling of bursts when millions type common 1–2 letter prefixes ("a", "re")',
    ],
    capacityEstimate: [
      '100M queries/day * ~4 keystrokes = ~4,600 prefix QPS avg (~15k peak)',
      'Top-5 precomputed per Trie node keeps read traversal O(prefix_length)',
    ],
    apiEndpoints: [
      { method: 'GET', path: '/api/v1/suggest?q=sys', purpose: 'Return cached top-5 completions for prefix q' },
    ],
    dataModel: [
      {
        entity: 'trie_snapshot / prefix_kv',
        fields: 'prefix (PK, e.g. "sys") -> top5: [{ query, score }]',
        storeType: 'In-Memory Trie / Redis + CDN',
      },
    ],
    stages: [
      {
        id: 'mvp',
        label: 'Stage 1: MVP',
        trafficBadge: '~100 req/s',
        bottleneckSolved: 'SQL LIKE "sys%" scans break down quickly as query table reaches millions of rows.',
        nodes: [
          { id: 'client', label: 'Search Box', sublabel: '150ms debounce', kind: 'client', x: 110, y: 145 },
          { id: 'api', label: 'Suggest API', kind: 'service', x: 370, y: 145 },
          { id: 'db', label: 'SQL DB', sublabel: 'LIKE prefix%', kind: 'db', x: 630, y: 145 },
        ],
        edges: [
          { id: 'e1', from: 'client', to: 'api', label: 'GET ?q=sys' },
          { id: 'e2', from: 'api', to: 'db', label: 'ORDER BY freq' },
        ],
        flowSteps: [
          {
            activeNodeIds: ['client', 'api', 'db'],
            activeEdgeIds: ['e1', 'e2'],
            title: 'Client debounces and queries SQL',
            narration: 'DB runs WHERE query LIKE "sys%" ORDER BY count DESC LIMIT 5.',
            bottleneckNote: 'Scanning & sorting matching rows per keystroke exceeds 50ms under load.',
          },
        ],
      },
      {
        id: 'growth',
        label: 'Stage 2: Growth (Precomputed Top-K Trie)',
        trafficBadge: '~5,000 req/s',
        bottleneckSolved: 'Replaces runtime DB sorting with an in-memory Trie caching top-5 results at every prefix node.',
        nodes: [
          { id: 'client', label: 'Browser', sublabel: 'Local cache', kind: 'client', x: 95, y: 145 },
          { id: 'api', label: 'Trie Servers', sublabel: 'RAM Top-5/node', kind: 'service', x: 370, y: 145 },
          { id: 'logs', label: 'Search Logs', kind: 'queue', x: 370, y: 255 },
          { id: 'builder', label: 'Trie Builder Job', sublabel: 'Hourly batch', kind: 'worker', x: 635, y: 200 },
        ],
        edges: [
          { id: 'e1', from: 'client', to: 'api', label: 'GET ?q=sys' },
          { id: 'e2', from: 'api', to: 'logs', label: 'log searches', dashed: true },
          { id: 'e3', from: 'logs', to: 'builder', label: 'aggregate' },
          { id: 'e4', from: 'builder', to: 'api', label: 'swap snapshot', dashed: true },
        ],
        flowSteps: [
          {
            activeNodeIds: ['client', 'api'],
            activeEdgeIds: ['e1'],
            title: 'O(1) / O(L) Trie Lookup',
            narration: 'Server walks at most 3–10 characters in RAM and immediately returns the pre-sorted top-5 list stored on that node.',
            latencyNote: '< 5ms server time',
            prediction: {
              question: 'Why store the top-5 completions directly at EACH Trie node instead of traversing the entire subtree on every keystroke?',
              options: [
                'Subtree DFS under a short prefix like "a" visits millions of nodes; precomputing top-5 makes reads O(prefix_length)',
                'Because Tries cannot store strings longer than 5 chars',
                'To eliminate the need for lowercase normalization',
              ],
              correctIndex: 0,
              explanation: 'Reads happen on every keystroke while rankings update asynchronously in the background, so precomputing top-5 per node makes reads instant.',
            },
          },
          {
            activeNodeIds: ['logs', 'builder', 'api'],
            activeEdgeIds: ['e3', 'e4'],
            title: 'Offline Aggregation & Snapshot Swap',
            narration: 'Batch worker aggregates search frequencies from logs, builds a new Trie snapshot, and swaps it into RAM.',
          },
        ],
      },
      {
        id: 'scale',
        label: 'Stage 3: Big Tech Scale',
        trafficBadge: '20k+ req/s',
        bottleneckSolved: 'Adds Edge CDN caching for short prefixes ("a".."zz") + shards Trie by first 1–2 chars.',
        nodes: [
          { id: 'client', label: 'Clients', sublabel: 'Debounce + TTL', kind: 'client', x: 85, y: 145 },
          { id: 'cdn', label: 'Edge CDN', sublabel: '1–2 char cache', kind: 'cdn', x: 270, y: 145 },
          { id: 'trieA', label: 'Trie Shard A–M', sublabel: 'RAM snapshot', kind: 'service', x: 495, y: 70 },
          { id: 'trieN', label: 'Trie Shard N–Z', sublabel: 'RAM snapshot', kind: 'service', x: 495, y: 225 },
          { id: 'builder', label: 'MapReduce / Spark', sublabel: 'Trend weights', kind: 'worker', x: 670, y: 145 },
        ],
        edges: [
          { id: 'e1', from: 'client', to: 'cdn', label: 'GET ?q=...' },
          { id: 'e2', from: 'cdn', to: 'trieA', label: 'a–m miss' },
          { id: 'e3', from: 'cdn', to: 'trieN', label: 'n–z miss' },
          { id: 'e4', from: 'builder', to: 'trieA', dashed: true },
          { id: 'e5', from: 'builder', to: 'trieN', dashed: true },
        ],
        flowSteps: [
          {
            activeNodeIds: ['client', 'cdn'],
            activeEdgeIds: ['e1'],
            title: 'Browser + Edge CDN absorb hot 1–2 char prefixes',
            narration: 'Requests for "a" or "sy" rarely change minute-to-minute, so CDN Cache-Control absorbs 70%+ of traffic at the edge.',
            prediction: {
              question: 'Which client-side UX optimization cuts autocomplete server QPS by 50%+ without hurting perceived speed?',
              options: [
                'Debouncing keystrokes (e.g. 100–150ms) + caching recent prefix responses in browser memory',
                'Waiting 5 seconds after typing finishes',
                'Sending a POST request on every mouse move',
              ],
              correctIndex: 0,
              explanation: 'A short 100–150ms debounce skips intermediate bursts during fast typing while remaining imperceptible.',
            },
          },
          {
            activeNodeIds: ['cdn', 'trieA', 'trieN'],
            activeEdgeIds: ['e2', 'e3'],
            title: 'Prefix-sharded Trie fleet',
            narration: 'CDN misses route by first letter(s) to the owning Trie shard in RAM.',
          },
        ],
      },
    ],
    tradeOffs: [
      {
        topic: 'Updating Trie: Live Writes on Every Search vs. Periodic Snapshot Rebuild',
        optionA: {
          name: 'Mutate live Trie on every search',
          pros: 'Instant trending updates.',
          cons: 'Lock contention on hot nodes slows down reads.',
        },
        optionB: {
          name: 'Append logs + Periodic Snapshot Rebuild',
          pros: 'Read Trie stays lock-free and blazing fast.',
          cons: 'Trending terms lag by batch interval (e.g. 15–60 mins).',
        },
        juniorRuleOfThumb:
          'Never mutate the read Trie directly per query; rebuild snapshots offline from sampled search logs and swap atomically.',
      },
    ],
    followUpProbes: [
      {
        title: 'How do you filter out offensive or inappropriate suggestions?',
        body: 'Apply a curated blocklist filter during the offline Trie build step before publishing snapshots.',
      },
      {
        title: 'How do you weight recent breaking news higher than stale 2020 searches?',
        body: 'Apply exponential time-decay to search counts so recent queries carry more weight.',
      },
    ],
    checklist: [
      'Connected Trie DSA to precomputed top-K caching per node',
      'Separated lock-free read path from offline log aggregation',
      'Added client debouncing + Edge CDN caching for short prefixes',
      'Mentioned prefix sharding and bad-word filtering',
    ],
  },
  {
    id: 'file-storage',
    title: 'Cloud File Storage (Drive / OneDrive)',
    companies: ['Google', 'Microsoft'],
    tier: 'Stretch',
    summary:
      'Design a cloud sync storage system supporting large file uploads, resumable transfers, sharing metadata, and delta sync across devices.',
    whyCompaniesAsk:
      'Google (Drive) & Microsoft (OneDrive) love seeing you separate tiny Metadata DB from heavy Blob/Chunk Storage using presigned URLs.',
    functionalRequirements: [
      'Upload and download files up to multiple GBs',
      'Pause/resume interrupted uploads without re-sending the whole file',
      'Sync changes automatically across a user’s desktop and mobile devices',
    ],
    nonFunctionalRequirements: [
      'High durability (99.999999999% — zero lost user files)',
      'Fast uploads/downloads without routing gigabytes through API app servers',
    ],
    capacityEstimate: [
      '10M users * 1 GB avg = 10 PB blob storage (Object Storage / S3 / GCS)',
      '4 MB chunk size -> a 400 MB file splits into 100 resumable chunks',
    ],
    apiEndpoints: [
      { method: 'POST', path: '/api/v1/files/init-upload', purpose: 'Register file metadata & return presigned chunk URLs' },
      { method: 'POST', path: '/api/v1/files/{id}/commit', purpose: 'Verify all chunks uploaded & update file version' },
      { method: 'GET', path: '/api/v1/sync/changes?cursor=...', purpose: 'Fetch delta file changes since last sync cursor' },
    ],
    dataModel: [
      {
        entity: 'files & chunks',
        fields: 'file_id (PK), owner_id, version, chunk_hashes[] (SHA-256), updated_at',
        storeType: 'Postgres / Spanner (ACID Metadata)',
      },
    ],
    stages: [
      {
        id: 'mvp',
        label: 'Stage 1: MVP',
        trafficBadge: 'Small files',
        bottleneckSolved: 'Uploading bytes through your web server exhausts API memory & bandwidth.',
        nodes: [
          { id: 'client', label: 'Client App', kind: 'client', x: 110, y: 145 },
          { id: 'api', label: 'File API', sublabel: 'Proxies bytes', kind: 'service', x: 370, y: 145 },
          { id: 'disk', label: 'Local / NAS Disk', kind: 'storage', x: 630, y: 145 },
        ],
        edges: [
          { id: 'e1', from: 'client', to: 'api', label: 'POST multipart' },
          { id: 'e2', from: 'api', to: 'disk', label: 'write file' },
        ],
        flowSteps: [
          {
            activeNodeIds: ['client', 'api', 'disk'],
            activeEdgeIds: ['e1', 'e2'],
            title: 'API server proxies full file stream',
            narration: 'Every uploaded MB flows through the API server to disk.',
            bottleneckNote: '100 concurrent 1GB uploads saturate API threads and drop completely on Wi-Fi blips!',
          },
        ],
      },
      {
        id: 'growth',
        label: 'Stage 2: Growth (Metadata + Presigned Blob Storage)',
        trafficBadge: 'Direct-to-Object-Store',
        bottleneckSolved: 'Separates Metadata DB from S3/GCS Blob Storage via short-lived presigned URLs.',
        nodes: [
          { id: 'client', label: 'Sync Client', sublabel: 'Splits 4MB chunks', kind: 'client', x: 95, y: 145 },
          { id: 'api', label: 'Metadata API', sublabel: 'Auth + URLs', kind: 'service', x: 340, y: 70 },
          { id: 'db', label: 'Metadata SQL DB', sublabel: 'files + versions', kind: 'db', x: 615, y: 70 },
          { id: 'blob', label: 'Object Storage', sublabel: 'S3 / GCS / Blob', kind: 'storage', x: 470, y: 230 },
        ],
        edges: [
          { id: 'e1', from: 'client', to: 'api', label: '1. init / commit' },
          { id: 'e2', from: 'api', to: 'db', label: 'record version' },
          { id: 'e3', from: 'client', to: 'blob', label: '2. PUT chunk (presigned)' },
        ],
        flowSteps: [
          {
            activeNodeIds: ['client', 'api'],
            activeEdgeIds: ['e1'],
            title: '1. Request presigned upload URLs',
            narration: 'Client hashes file into 4 MB chunks (SHA-256) and asks Metadata API which chunks are missing.',
          },
          {
            activeNodeIds: ['client', 'blob'],
            activeEdgeIds: ['e3'],
            title: '2. Direct Client -> Object Storage upload',
            narration: 'Client uploads missing chunks straight to S3/GCS using presigned URLs — zero file bytes pass through API servers!',
            prediction: {
              question: 'Why upload file chunks directly to Object Storage via presigned URLs instead of streaming through your API servers?',
              options: [
                'Prevents large file streams from saturating API server bandwidth/threads and scales linearly with S3/GCS',
                'Because browsers cannot send HTTP requests to API servers',
                'Because SQL databases store 4 MB binary chunks faster than S3',
              ],
              correctIndex: 0,
              explanation: 'Splitting the control plane (tiny metadata JSON) from the data plane (direct S3/GCS transfers) keeps API servers lightweight.',
            },
          },
          {
            activeNodeIds: ['client', 'api', 'db'],
            activeEdgeIds: ['e1', 'e2'],
            title: '3. Commit new file version',
            narration: 'Once chunks finish, client calls /commit and Metadata DB atomically bumps file version.',
          },
        ],
      },
      {
        id: 'scale',
        label: 'Stage 3: Big Tech Scale (Delta Sync + CDN)',
        trafficBadge: '10 PB+ · Multi-device',
        bottleneckSolved: 'Content-addressed chunks deduplicate unchanged blocks + Notification service wakes idle sync devices.',
        nodes: [
          { id: 'client', label: 'Desktop / Mobile', sublabel: 'Hash diffing', kind: 'client', x: 85, y: 145 },
          { id: 'api', label: 'Metadata API', kind: 'service', x: 295, y: 65 },
          { id: 'db', label: 'Metadata DB', sublabel: 'chunk_hashes', kind: 'db', x: 540, y: 65 },
          { id: 'blob', label: 'Chunk Store + CDN', sublabel: 'key = sha256', kind: 'cdn', x: 295, y: 230 },
          { id: 'notify', label: 'Sync Notifier', sublabel: 'WS / Long-poll', kind: 'queue', x: 585, y: 230 },
        ],
        edges: [
          { id: 'e1', from: 'client', to: 'api', label: 'sync / commit' },
          { id: 'e2', from: 'api', to: 'db' },
          { id: 'e3', from: 'client', to: 'blob', label: 'delta chunks only' },
          { id: 'e4', from: 'api', to: 'notify', label: 'emit change' },
          { id: 'e5', from: 'notify', to: 'client', label: 'wake device', dashed: true },
        ],
        flowSteps: [
          {
            activeNodeIds: ['client', 'blob'],
            activeEdgeIds: ['e3'],
            title: 'Delta Chunk Deduplication',
            narration: 'If you edit 1 slide in a 200 MB deck, only the 1 changed 4 MB chunk uploads (other 49 chunk hashes already exist!).',
            prediction: {
              question: 'How does splitting files into content-hashed (SHA-256) 4 MB chunks enable BOTH resume and delta sync?',
              options: [
                'Failed uploads resume from the last missing chunk, and edits only upload chunks whose SHA-256 hash changed',
                'It eliminates the need for a database',
                'It converts every file into plain text',
              ],
              correctIndex: 0,
              explanation: 'Chunking gives small retryable units and deduplicates identical content blocks automatically.',
            },
          },
          {
            activeNodeIds: ['api', 'notify', 'client'],
            activeEdgeIds: ['e4', 'e5'],
            title: 'Real-time cross-device sync trigger',
            narration: 'Commit emits a change event to Sync Notifier so the user’s phone/laptop pulls only the delta cursor.',
          },
        ],
      },
    ],
    tradeOffs: [
      {
        topic: 'Sync Trigger: Periodic Polling vs. Push Notification + Cursor Pull',
        optionA: {
          name: 'Poll /changes every 5 seconds',
          pros: 'Simple client code.',
          cons: 'Wastes battery and API QPS when files rarely change.',
        },
        optionB: {
          name: 'Lightweight Push Signal + Delta Cursor Pull',
          pros: 'Near-instant sync with minimal idle traffic.',
          cons: 'Requires persistent WS/SSE notification channel.',
        },
        juniorRuleOfThumb:
          'Always separate Metadata DB (ACID) from Blob Storage (S3/GCS), chunk files, and notify clients to pull deltas.',
      },
    ],
    followUpProbes: [
      {
        title: 'How do you handle two devices editing the same file offline at once?',
        body: 'Optimistic concurrency check on expected base_version during /commit: first commit wins, second creates a "conflicted copy" so no work is silently overwritten.',
      },
      {
        title: 'Why keep metadata in ACID SQL instead of storing it in S3 tags?',
        body: 'Folder renames, permissions, and atomic version swaps require transactional consistency that object storage lacks.',
      },
    ],
    checklist: [
      'Separated Metadata DB (SQL) from Blob Storage (S3/GCS)',
      'Used presigned URLs so file bytes bypass API servers',
      'Explained 4 MB chunking for resumable uploads & delta sync',
      'Addressed sync conflicts via version checks',
    ],
  },
  {
    id: 'key-value-cache',
    title: 'Distributed Cache (LRU + Sharding)',
    companies: ['Amazon', 'Google', 'Microsoft'],
    tier: 'Stretch',
    summary:
      'Design a distributed in-memory Key-Value cache supporting O(1) get/put, LRU eviction, and horizontal scaling via consistent hashing.',
    whyCompaniesAsk:
      'Bridges DSA (Hash Map + Doubly Linked List for LRU) with Distributed Systems (Consistent Hashing, Hot Keys, Cache Stampede).',
    functionalRequirements: [
      'get(key) and put(key, value, ttl) in ~1ms',
      'Evict least-recently-used keys when node memory fills',
      'Scale horizontally across N cache nodes without massive key reshuffling',
    ],
    nonFunctionalRequirements: [
      'Sub-millisecond single-node O(1) operations',
      'Minimal cache miss storm when adding/removing a cache node',
    ],
    capacityEstimate: [
      '10 TB hot dataset across 200 GB RAM nodes -> ~50+ cache shards',
      'Hash Map + Doubly Linked List gives O(1) lookup, promotion, and tail eviction',
    ],
    apiEndpoints: [
      { method: 'GET', path: 'cache.get(key)', purpose: 'Return cached value or null; promote node to MRU head' },
      { method: 'PUT', path: 'cache.put(key, val, ttl)', purpose: 'Insert/update key; evict LRU tail if at capacity' },
    ],
    dataModel: [
      {
        entity: 'Single Node LRU',
        fields: 'Map<key, ListNode> + Doubly Linked List (head=MRU, tail=LRU)',
        storeType: 'In-Memory RAM',
      },
    ],
    stages: [
      {
        id: 'mvp',
        label: 'Stage 1: Single Node LRU',
        trafficBadge: 'O(1) RAM node',
        bottleneckSolved: 'Combines Hash Map + Doubly Linked List for O(1) get/put/eviction on one machine.',
        nodes: [
          { id: 'app', label: 'App Server', kind: 'service', x: 110, y: 145 },
          { id: 'map', label: 'Hash Map', sublabel: 'key -> Node*', kind: 'cache', x: 370, y: 80 },
          { id: 'dll', label: 'Doubly Linked List', sublabel: 'MRU <-> ... <-> LRU', kind: 'cache', x: 370, y: 215 },
          { id: 'db', label: 'Backing DB', kind: 'db', x: 635, y: 145 },
        ],
        edges: [
          { id: 'e1', from: 'app', to: 'map', label: '1. O(1) lookup' },
          { id: 'e2', from: 'map', to: 'dll', label: '2. move to head' },
          { id: 'e3', from: 'app', to: 'db', label: 'on miss', dashed: true },
        ],
        flowSteps: [
          {
            activeNodeIds: ['app', 'map', 'dll'],
            activeEdgeIds: ['e1', 'e2'],
            title: 'Hash Map + Doubly Linked List = O(1) LRU',
            narration: 'Hash Map finds the list node in O(1); Doubly Linked List unlinks it and moves it to MRU head in O(1).',
            prediction: {
              question: 'Why does an O(1) LRU Cache require a DOUBLY linked list instead of a singly linked list?',
              options: [
                'To unlink an arbitrary middle node in O(1) during get(key), you need node.prev as well as node.next',
                'Because singly linked lists cannot store strings',
                'Because doubly linked lists double memory speed',
              ],
              correctIndex: 0,
              explanation: 'Without a prev pointer, removing a promoted middle node would require an O(n) scan from the head.',
            },
          },
          {
            activeNodeIds: ['app', 'db'],
            activeEdgeIds: ['e3'],
            title: 'Fallback to Backing DB on Miss',
            narration: 'Cache miss reads DB and calls put(key, val), evicting the LRU tail if memory is full.',
            bottleneckNote: 'Single machine RAM caps out; modulo sharding (hash % N) breaks when adding nodes.',
          },
        ],
      },
      {
        id: 'growth',
        label: 'Stage 2: Consistent Hashing Ring',
        trafficBadge: 'N shards · Smooth scaling',
        bottleneckSolved: 'Replaces hash(k) % N with Consistent Hashing + Virtual Nodes so adding a shard moves only ~1/N keys.',
        nodes: [
          { id: 'app', label: 'Cache Client SDK', sublabel: 'Hash Ring map', kind: 'service', x: 110, y: 145 },
          { id: 'c1', label: 'Cache Shard A', sublabel: 'vnodes 0..120°', kind: 'cache', x: 420, y: 55 },
          { id: 'c2', label: 'Cache Shard B', sublabel: 'vnodes 120..240°', kind: 'cache', x: 420, y: 150 },
          { id: 'c3', label: 'Cache Shard C', sublabel: 'vnodes 240..360°', kind: 'cache', x: 420, y: 245 },
        ],
        edges: [
          { id: 'e1', from: 'app', to: 'c1', label: 'ring hit' },
          { id: 'e2', from: 'app', to: 'c2', label: 'ring hit', dashed: true },
          { id: 'e3', from: 'app', to: 'c3', label: 'ring hit', dashed: true },
        ],
        flowSteps: [
          {
            activeNodeIds: ['app', 'c1'],
            activeEdgeIds: ['e1'],
            title: 'Route key clockwise on Hash Ring',
            narration: 'Client hashes key onto [0..2^32) ring and routes to the next virtual node clockwise.',
            prediction: {
              question: 'Why use Consistent Hashing instead of hash(key) % N when scaling from 10 to 11 cache servers?',
              options: [
                'hash(key) % N remaps almost ~91% of keys (causing a massive DB stampede), whereas Consistent Hashing moves only ~1/N (~9%)',
                'Consistent Hashing eliminates network calls completely',
                'Modulo N only works for even numbers',
              ],
              correctIndex: 0,
              explanation: 'Changing N in modulo arithmetic shifts nearly every key; a consistent hash ring only reassigns keys between the new node and its predecessor.',
            },
          },
        ],
      },
      {
        id: 'scale',
        label: 'Stage 3: Big Tech Scale (Replicas & Stampede Guard)',
        trafficBadge: 'High Availability',
        bottleneckSolved: 'Adds Read Replicas per shard + Jittered TTLs / Request Coalescing against cache stampedes.',
        nodes: [
          { id: 'app', label: 'App Fleet', sublabel: 'Singleflight / Jitter', kind: 'service', x: 100, y: 145 },
          { id: 'p1', label: 'Shard Primary', sublabel: 'Writes + Reads', kind: 'cache', x: 375, y: 80 },
          { id: 'r1', label: 'Shard Replica', sublabel: 'Hot-key reads', kind: 'cache', x: 375, y: 220 },
          { id: 'db', label: 'Origin DB', kind: 'db', x: 640, y: 145 },
        ],
        edges: [
          { id: 'e1', from: 'app', to: 'p1', label: 'write / read' },
          { id: 'e2', from: 'app', to: 'r1', label: 'read scale' },
          { id: 'e3', from: 'p1', to: 'r1', label: 'async repl', dashed: true },
          { id: 'e4', from: 'app', to: 'db', label: 'coalesced miss', dashed: true },
        ],
        flowSteps: [
          {
            activeNodeIds: ['app', 'p1', 'r1'],
            activeEdgeIds: ['e1', 'e2', 'e3'],
            title: 'Replica reads + Jittered TTLs',
            narration: 'Adding small random jitter to TTLs stops 10,000 keys seeded together from expiring at the exact same second.',
          },
          {
            activeNodeIds: ['app', 'db'],
            activeEdgeIds: ['e4'],
            title: 'Request Coalescing (Singleflight) on Miss',
            narration: 'If a hot key expires while 1,000 requests arrive, only 1 leader queries Origin DB while 999 wait on the same in-flight promise.',
          },
        ],
      },
    ],
    tradeOffs: [
      {
        topic: 'Write Policy: Cache-Aside vs. Write-Through',
        optionA: {
          name: 'Cache-Aside (Lazy Loading)',
          pros: 'Only actually requested keys fill RAM; cache failure falls back to DB.',
          cons: 'First read after write/expiry suffers a miss.',
        },
        optionB: {
          name: 'Write-Through',
          pros: 'Cache stays warm & consistent immediately on write.',
          cons: 'Writes pay 2 hops and rarely-read data pollutes RAM.',
        },
        juniorRuleOfThumb: 'Default to Cache-Aside + TTL + invalidation on write; add Singleflight for hot keys.',
      },
    ],
    followUpProbes: [
      {
        title: 'Why add "Virtual Nodes" to a Consistent Hashing Ring?',
        body: 'With only 3 physical nodes, random hash placement can give one server 60% of the ring; 100+ virtual nodes per server smooths distribution evenly.',
      },
      {
        title: 'What is a Thundering Herd / Cache Stampede and how do you stop it?',
        body: 'Thousands of concurrent requests missing a single expired hot key hit the DB at once; stop it with request coalescing (singleflight) and jittered TTLs.',
      },
    ],
    checklist: [
      'Explained O(1) LRU via Hash Map + Doubly Linked List',
      'Explained Consistent Hashing + Virtual Nodes vs hash % N',
      'Discussed Cache-Aside vs Write-Through',
      'Addressed Cache Stampede (singleflight + jittered TTL)',
    ],
  },
];
