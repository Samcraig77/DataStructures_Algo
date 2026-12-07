import { SystemDesignTopic } from '../../core/models/system-design.model';

export interface SystemBuildingBlock {
  name: string;
  whenToUse: string;
  problemSolved: string;
  keyTradeOff: string;
}

export const SYSTEM_BUILDING_BLOCKS: SystemBuildingBlock[] = [
  {
    name: 'Load Balancer (L7 / L4)',
    whenToUse: 'Traffic exceeds a single web server or you need zero-downtime deploys.',
    problemSolved: 'Distributes requests across stateless app replicas and routes around crashed nodes.',
    keyTradeOff: 'App servers must be stateless (keep sessions in Redis/JWT, not server RAM).',
  },
  {
    name: 'Cache (Redis / Memcached)',
    whenToUse: 'Read-heavy workloads (10:1+ read/write ratio) or hot keys like rate counters.',
    problemSolved: 'Serves frequent reads in ~1ms from RAM instead of hitting disk-backed DBs.',
    keyTradeOff: 'Cache invalidation & stale reads if writes bypass or lag behind cache eviction.',
  },
  {
    name: 'SQL vs. NoSQL Database',
    whenToUse: 'SQL for ACID relations/joins; NoSQL (DynamoDB/Cassandra) for massive key-value write scale.',
    problemSolved: 'Durable source of truth indexed for your primary access patterns.',
    keyTradeOff: 'SQL vertical scale hits limits without sharding; NoSQL gives up arbitrary joins.',
  },
  {
    name: 'Message Queue (SQS / Kafka)',
    whenToUse: 'Slow side-effects (emails, video transcoding, fan-out) or bursty traffic spikes.',
    problemSolved: 'Decouples fast API responses from background workers and smooths traffic bursts.',
    keyTradeOff: 'Introduces eventual consistency and requires idempotent consumers (at-least-once delivery).',
  },
  {
    name: 'CDN (CloudFront / Cloudflare)',
    whenToUse: 'Serving static assets, media chunks, or cacheable public GET responses globally.',
    problemSolved: 'Terminates requests at edge POPs close to users, slashing origin load and RTT.',
    keyTradeOff: 'Purging cached assets takes time; private personalized responses usually bypass CDN.',
  },
  {
    name: 'Rate Limiter',
    whenToUse: 'Public APIs needing protection against abusive bursts, scraping, or cascading overload.',
    problemSolved: 'Caps requests per user/IP/API-key using Token Bucket or Sliding Window counters.',
    keyTradeOff: 'Fail-open (risk overload if Redis drops) vs fail-closed (drop legitimate traffic).',
  },
];

export const SYSTEM_DESIGN_PART1: SystemDesignTopic[] = [
  {
    id: 'url-shortener',
    title: 'URL Shortener (TinyURL)',
    companies: ['Google', 'Amazon', 'Microsoft'],
    tier: 'Foundational',
    summary:
      'Design a service that shortens long URLs into 7-character aliases and redirects visitors with minimal latency.',
    whyCompaniesAsk:
      'Tests back-of-the-envelope capacity math, read-heavy caching (100:1 read/write), collision-free ID generation, and HTTP 301 vs 302 trade-offs.',
    functionalRequirements: [
      'POST long URL -> returns unique short alias (e.g. https://sho.rt/aB9x2K1)',
      'GET /{shortCode} -> redirects user to original long URL',
      'Optional custom alias and expiration TTL',
    ],
    nonFunctionalRequirements: [
      'Redirect p95 latency < 20ms globally',
      'High availability (99.99%) — redirect failures break links',
      'Read-heavy workload (~100:1 read-to-write ratio)',
    ],
    capacityEstimate: [
      '100M new URLs/month ≈ 40 writes/sec',
      '100:1 read/write ≈ 4,000 redirects/sec (peak ~10k/s)',
      '62^7 ≈ 3.5 trillion combinations with Base62 (7 chars)',
      '5 years storage: 6B URLs * ~500B ≈ 3 TB (fits easily in sharded KV/SQL)',
    ],
    apiEndpoints: [
      { method: 'POST', path: '/api/v1/urls', purpose: 'Create short code for longUrl (+ optional expiresAt)' },
      { method: 'GET', path: '/{code}', purpose: 'Look up longUrl and return 302 Found (or 301)' },
    ],
    dataModel: [
      {
        entity: 'url_mapping',
        fields: 'short_code (PK, varchar 8), long_url (text), user_id, created_at, expires_at',
        storeType: 'DynamoDB / Sharded Postgres',
      },
    ],
    stages: [
      {
        id: 'mvp',
        label: 'Stage 1: MVP',
        trafficBadge: '~50 req/s',
        bottleneckSolved: 'Single server + relational DB proves core create & redirect endpoints.',
        nodes: [
          { id: 'client', label: 'Browser / Client', kind: 'client', x: 110, y: 145 },
          { id: 'api', label: 'URL API Server', sublabel: 'Node / Go', kind: 'service', x: 370, y: 145 },
          { id: 'db', label: 'Postgres DB', sublabel: 'url_mapping', kind: 'db', x: 630, y: 145 },
        ],
        edges: [
          { id: 'e1', from: 'client', to: 'api', label: 'POST / GET' },
          { id: 'e2', from: 'api', to: 'db', label: 'SQL query' },
        ],
        flowSteps: [
          {
            activeNodeIds: ['client', 'api'],
            activeEdgeIds: ['e1'],
            title: 'Write Path: Client sends long URL',
            narration: 'Client POSTs { longUrl } to the API server to mint a 7-char Base62 alias.',
            latencyNote: '~5ms network hop',
          },
          {
            activeNodeIds: ['api', 'db'],
            activeEdgeIds: ['e2'],
            title: 'Persist unique code in Postgres',
            narration: 'API generates a unique code (counter -> Base62 or random + retry) and inserts into url_mapping.',
            bottleneckNote: 'At 4,000+ reads/sec, every redirect hitting disk DB becomes slow.',
          },
          {
            activeNodeIds: ['client', 'api', 'db'],
            activeEdgeIds: ['e1', 'e2'],
            title: 'Read Path: Redirect lookup',
            narration: 'GET /{code} queries DB by indexed short_code and returns HTTP 302 Location: long_url.',
            prediction: {
              question: 'Should redirects return HTTP 301 (Permanent) or HTTP 302 (Temporary) if you want click analytics?',
              options: [
                '302 (Found) — browsers keep hitting your server so you can count clicks & update targets',
                '301 (Moved Permanently) — browsers always ping your server anyway',
                '200 OK with HTML body only',
              ],
              correctIndex: 0,
              explanation: '301 is cached aggressively by browsers, bypassing your server on repeat clicks; 302 ensures analytics stay accurate.',
            },
          },
        ],
      },
      {
        id: 'growth',
        label: 'Stage 2: Growth',
        trafficBadge: '~4,000 reads/s',
        bottleneckSolved: 'Adds Load Balancer + Redis Read-Through Cache so 90%+ of hot redirects skip DB.',
        nodes: [
          { id: 'client', label: 'Clients', kind: 'client', x: 90, y: 145 },
          { id: 'lb', label: 'Load Balancer', kind: 'lb', x: 260, y: 145 },
          { id: 'api', label: 'Stateless APIs', sublabel: 'N replicas', kind: 'service', x: 440, y: 145 },
          { id: 'cache', label: 'Redis Cache', sublabel: 'hot codes (LRU)', kind: 'cache', x: 630, y: 75 },
          { id: 'db', label: 'Postgres Primary', sublabel: 'source of truth', kind: 'db', x: 630, y: 225 },
        ],
        edges: [
          { id: 'e1', from: 'client', to: 'lb', label: 'HTTPS' },
          { id: 'e2', from: 'lb', to: 'api' },
          { id: 'e3', from: 'api', to: 'cache', label: '1. GET code' },
          { id: 'e4', from: 'api', to: 'db', label: '2. on miss', dashed: true },
        ],
        flowSteps: [
          {
            activeNodeIds: ['client', 'lb', 'api'],
            activeEdgeIds: ['e1', 'e2'],
            title: 'Distribute traffic across stateless replicas',
            narration: 'Load balancer routes GET /{code} to any stateless API instance.',
          },
          {
            activeNodeIds: ['api', 'cache'],
            activeEdgeIds: ['e3'],
            title: 'Cache Hit (~1ms)',
            narration: '80/20 rule: viral links live in Redis RAM, returning long_url in ~1ms without touching disk.',
            latencyNote: '~1ms Redis lookup',
          },
          {
            activeNodeIds: ['api', 'db', 'cache'],
            activeEdgeIds: ['e4', 'e3'],
            title: 'Cache Miss -> Read DB & Populate Cache',
            narration: 'On cache miss, API reads Postgres, writes code -> long_url into Redis with TTL, and redirects.',
          },
        ],
      },
      {
        id: 'scale',
        label: 'Stage 3: Big Tech Scale',
        trafficBadge: '10k+ req/s · 3 TB',
        bottleneckSolved: 'Replaces single DB bottleneck with sharded KV store + async click-analytics queue + KGS.',
        nodes: [
          { id: 'client', label: 'Global Users', kind: 'client', x: 85, y: 145 },
          { id: 'lb', label: 'Edge / LB', kind: 'lb', x: 245, y: 145 },
          { id: 'api', label: 'API Fleet', sublabel: 'Base62 + KGS', kind: 'service', x: 420, y: 145 },
          { id: 'cache', label: 'Redis Cluster', kind: 'cache', x: 615, y: 60 },
          { id: 'db', label: 'Sharded KV DB', sublabel: 'key = short_code', kind: 'db', x: 615, y: 150 },
          { id: 'queue', label: 'Kafka / SQS', sublabel: 'click events', kind: 'queue', x: 615, y: 240 },
        ],
        edges: [
          { id: 'e1', from: 'client', to: 'lb' },
          { id: 'e2', from: 'lb', to: 'api' },
          { id: 'e3', from: 'api', to: 'cache', label: 'hot read' },
          { id: 'e4', from: 'api', to: 'db', label: 'partition(code)' },
          { id: 'e5', from: 'api', to: 'queue', label: 'async log', dashed: true },
        ],
        flowSteps: [
          {
            activeNodeIds: ['api', 'db'],
            activeEdgeIds: ['e4'],
            title: 'Shard by short_code',
            narration: 'Hashing short_code routes every read/write straight to one DB shard in O(1) with zero cross-shard joins.',
            prediction: {
              question: 'Why partition the database by short_code rather than user_id?',
              options: [
                'Because GET /{short_code} only knows the short_code — partitioning on it hits 1 shard directly',
                'Because user_id is never stored',
                'To force every redirect to scatter-gather all shards',
              ],
              correctIndex: 0,
              explanation: 'Redirect traffic dominates 100:1 and only carries short_code, so sharding by short_code avoids scatter-gather.',
            },
          },
          {
            activeNodeIds: ['api', 'queue'],
            activeEdgeIds: ['e5'],
            title: 'Non-blocking click analytics',
            narration: 'API fires an async click event to Kafka/SQS so analytics DB writes never slow down the 302 redirect.',
            latencyNote: 'Redirect returns immediately',
          },
        ],
      },
    ],
    tradeOffs: [
      {
        topic: 'ID Generation: Hash + Truncate vs. Pre-generated / Counter Base62',
        optionA: {
          name: 'MD5/SHA256 + First 7 chars',
          pros: 'Stateless; same URL hashes deterministically.',
          cons: 'Truncation causes collisions requiring DB check-and-retry loops.',
        },
        optionB: {
          name: 'Distributed Counter / Key Generation Service (KGS)',
          pros: 'Guaranteed zero collisions with O(1) writes.',
          cons: 'Requires managing counter ranges (ZooKeeper/Redis INCRBY) or KGS.',
        },
        juniorRuleOfThumb:
          'Use a Key Generation Service or per-instance counter blocks (e.g., ranges of 10k IDs) encoded in Base62 for zero collisions.',
      },
      {
        topic: 'Redirect Status: 301 vs. 302',
        optionA: {
          name: 'HTTP 301 (Permanent)',
          pros: 'Zero repeat server load; browser caches redirect.',
          cons: 'Breaks click analytics and makes updating target URL hard.',
        },
        optionB: {
          name: 'HTTP 302 (Temporary)',
          pros: 'Full click analytics + mutable destination.',
          cons: 'Every redirect hits your edge/cache.',
        },
        juniorRuleOfThumb: 'Pick 302 if analytics or link editing matter; 301 only for static zero-tracking links.',
      },
    ],
    followUpProbes: [
      {
        title: 'How do you prevent two servers from generating the same short code?',
        body: 'Allocate disjoint numeric ID ranges per API server (e.g., server A gets 1–10,000, server B gets 10,001–20,000) via a coordinator, then Base62-encode locally.',
      },
      {
        title: 'What happens if someone floods GET /nonexistent-code (Cache Penetration)?',
        body: 'Cache negative lookups briefly (e.g. code -> NULL for 60s) or place a Bloom filter in front of DB lookups.',
      },
      {
        title: 'How do expired links get cleaned up?',
        body: 'Check expires_at lazily on read (treat expired as 404), plus run a background TTL/cleanup sweep.',
      },
    ],
    checklist: [
      'Estimated read/write QPS and Base62 keyspace (62^7)',
      'Explained HTTP 301 vs 302 trade-off clearly',
      'Added Redis cache for 100:1 read-heavy redirects',
      'Chose collision-free ID generation and short_code sharding',
    ],
  },
  {
    id: 'rate-limiter',
    title: 'Distributed API Rate Limiter',
    companies: ['Amazon', 'Google', 'Microsoft'],
    tier: 'Foundational',
    summary:
      'Protect backend APIs by enforcing per-user/IP/API-key request quotas (e.g. 100 req/min) with low latency overhead.',
    whyCompaniesAsk:
      'Tests atomic Redis operations (avoiding race conditions), algorithm selection (Token Bucket vs Sliding Window), and failure modes.',
    functionalRequirements: [
      'Enforce configurable rules (e.g. 10 req/sec, 1000 req/day) by userId or IP',
      'Return HTTP 429 Too Many Requests with X-RateLimit-Remaining & Retry-After headers',
      'Minimal latency added to valid requests (< 2ms)',
    ],
    nonFunctionalRequirements: [
      'Low overhead on critical API path',
      'Thread-safe / race-free counters across distributed API gateways',
      'Graceful degradation if rate-limiter store restarts',
    ],
    capacityEstimate: [
      '1M active users -> ~200B per Redis key ≈ 200 MB RAM (easily fits in one Redis cluster)',
      '50k API checks/sec across gateway fleet',
    ],
    apiEndpoints: [
      { method: 'GET', path: '/api/* (Middleware)', purpose: 'Intercepts requests, attaches X-RateLimit-* headers or 429' },
    ],
    dataModel: [
      {
        entity: 'bucket:{userId}:{route}',
        fields: 'tokens (int), last_refill_ts (epoch_ms), TTL',
        storeType: 'Redis Hash / Lua Script',
      },
    ],
    stages: [
      {
        id: 'mvp',
        label: 'Stage 1: MVP',
        trafficBadge: '~500 req/s',
        bottleneckSolved: 'In-memory Token Bucket inside a single API gateway works until you add a 2nd server.',
        nodes: [
          { id: 'client', label: 'API Client', kind: 'client', x: 110, y: 145 },
          { id: 'gw', label: 'Single Gateway', sublabel: 'Local RAM map', kind: 'service', x: 370, y: 145 },
          { id: 'app', label: 'Backend App', kind: 'service', x: 630, y: 145 },
        ],
        edges: [
          { id: 'e1', from: 'client', to: 'gw', label: 'API req' },
          { id: 'e2', from: 'gw', to: 'app', label: 'allow' },
        ],
        flowSteps: [
          {
            activeNodeIds: ['client', 'gw'],
            activeEdgeIds: ['e1'],
            title: 'Gateway checks local Token Bucket',
            narration: 'Each user has a bucket refilling at R tokens/sec up to burst capacity B.',
          },
          {
            activeNodeIds: ['gw', 'app'],
            activeEdgeIds: ['e2'],
            title: 'Allow or reject 429',
            narration: 'If tokens >= 1, decrement 1 and forward to backend; else return 429 immediately.',
            bottleneckNote: 'Fails as soon as you run 2+ gateway servers (each server has separate RAM counters!).',
          },
        ],
      },
      {
        id: 'growth',
        label: 'Stage 2: Growth',
        trafficBadge: '~15,000 req/s',
        bottleneckSolved: 'Centralizes counters in Redis using atomic Lua scripts to prevent concurrent race conditions.',
        nodes: [
          { id: 'client', label: 'API Clients', kind: 'client', x: 90, y: 145 },
          { id: 'gw', label: 'API Gateways', sublabel: 'Stateless fleet', kind: 'lb', x: 320, y: 145 },
          { id: 'redis', label: 'Redis + Lua', sublabel: 'Atomic buckets', kind: 'cache', x: 320, y: 45 },
          { id: 'app', label: 'Backend Services', kind: 'service', x: 600, y: 145 },
        ],
        edges: [
          { id: 'e1', from: 'client', to: 'gw', label: 'req' },
          { id: 'e2', from: 'gw', to: 'redis', label: 'EVALSHA' },
          { id: 'e3', from: 'gw', to: 'app', label: 'if allowed' },
        ],
        flowSteps: [
          {
            activeNodeIds: ['gw', 'redis'],
            activeEdgeIds: ['e2'],
            title: 'Atomic Read-Compute-Write via Lua',
            narration: 'Gateway runs one Redis Lua script to refill tokens based on elapsed time and consume 1 atomically.',
            latencyNote: '~1ms RTT',
            prediction: {
              question: 'Why run Token Bucket updates in a single Redis Lua script instead of GET -> compute in app -> SET?',
              options: [
                'GET followed by SET has a race condition under concurrent requests (lost decrements); Lua executes atomically in Redis',
                'Because Redis does not support GET and SET commands',
                'Because Lua compresses JSON payloads',
              ],
              correctIndex: 0,
              explanation: 'Two concurrent threads reading tokens=1 would both allow and write tokens=0; a single-threaded Redis Lua script prevents that race.',
            },
          },
          {
            activeNodeIds: ['gw', 'app'],
            activeEdgeIds: ['e3'],
            title: 'Forward valid traffic or return 429',
            narration: 'Allowed requests reach backend services; blocked requests get 429 + Retry-After before touching backend DBs.',
          },
        ],
      },
      {
        id: 'scale',
        label: 'Stage 3: Big Tech Scale',
        trafficBadge: '100k+ req/s',
        bottleneckSolved: 'Shards Redis by userId/key + adds local L1 burst cache & fail-open circuit breaker.',
        nodes: [
          { id: 'client', label: 'Global Clients', kind: 'client', x: 85, y: 145 },
          { id: 'gw', label: 'Edge Gateways', sublabel: 'L1 sync + rules', kind: 'lb', x: 280, y: 145 },
          { id: 'redis', label: 'Sharded Redis', sublabel: 'hash(key)', kind: 'cache', x: 480, y: 50 },
          { id: 'rules', label: 'Config Service', sublabel: 'Rules pushed', kind: 'db', x: 280, y: 255 },
          { id: 'app', label: 'Microservices', kind: 'service', x: 640, y: 145 },
        ],
        edges: [
          { id: 'e1', from: 'client', to: 'gw' },
          { id: 'e2', from: 'gw', to: 'redis', label: 'shard(key)' },
          { id: 'e3', from: 'rules', to: 'gw', label: 'watch', dashed: true },
          { id: 'e4', from: 'gw', to: 'app', label: 'allow / fail-open' },
        ],
        flowSteps: [
          {
            activeNodeIds: ['gw', 'redis'],
            activeEdgeIds: ['e2'],
            title: 'Shard Redis by rate-limit key',
            narration: 'Keys partition evenly across Redis shards; single-key Lua scripts never span multiple shards.',
          },
          {
            activeNodeIds: ['gw', 'app'],
            activeEdgeIds: ['e4'],
            title: 'Circuit Breaker on Redis Outage',
            narration: 'If Redis times out (>5ms), gateway trips circuit breaker and fails-open (allows traffic) so a cache blip doesn’t outage the entire product.',
            prediction: {
              question: 'If the Redis cluster becomes unreachable for 30 seconds, what should a typical user-facing API gateway do?',
              options: [
                'Fail-open (allow traffic + alert ops) so a rate-limiter outage does not take down the whole product',
                'Block 100% of users with HTTP 500',
                'Switch to storing counters in Postgres synchronously',
              ],
              correctIndex: 0,
              explanation: 'For most SaaS APIs, failing open preserves availability; only strict billing/anti-abuse endpoints fail closed.',
            },
          },
        ],
      },
    ],
    tradeOffs: [
      {
        topic: 'Algorithm: Token Bucket vs. Fixed Window Counter',
        optionA: {
          name: 'Fixed Window Counter',
          pros: 'Simple single INCR + EXPIRE key per minute.',
          cons: 'Allows 2x burst right across a minute boundary (e.g. 100 at 12:00:59 + 100 at 12:01:01).',
        },
        optionB: {
          name: 'Token Bucket / Sliding Window Counter',
          pros: 'Smooths boundary spikes while supporting controlled short bursts.',
          cons: 'Needs 2 fields (tokens + timestamp) updated via atomic Lua.',
        },
        juniorRuleOfThumb:
          'Default to Token Bucket (handles bursts naturally with only 2 Redis fields) or Sliding Window Counter.',
      },
      {
        topic: 'Failure Mode: Fail-Open vs. Fail-Closed',
        optionA: {
          name: 'Fail-Open',
          pros: 'Rate-limiter outage never blocks paying customers.',
          cons: 'Temporarily exposes backend to unthrottled spikes.',
        },
        optionB: {
          name: 'Fail-Closed',
          pros: 'Protects fragile downstream systems unconditionally.',
          cons: 'Turns a Redis blip into a total site outage.',
        },
        juniorRuleOfThumb: 'Fail-open for general product traffic; fail-closed only for sensitive auth/payment endpoints.',
      },
    ],
    followUpProbes: [
      {
        title: 'Where should the rate limiter live — gateway or inside each microservice?',
        body: 'In the API Gateway (edge) so rejected requests never consume app server CPU or downstream connections.',
      },
      {
        title: 'How do clients behave politely when throttled?',
        body: 'Return 429 with Retry-After and X-RateLimit-Reset headers so SDKs use exponential backoff + jitter.',
      },
      {
        title: 'How do you handle a sudden "hot key" user sending 100k req/s?',
        body: 'Add a tiny local in-memory blocklist/cache (e.g., 1s TTL) at each gateway once a key is already throttled so repeat spam doesn’t hammer Redis.',
      },
    ],
    checklist: [
      'Placed rate limiter at API Gateway middleware',
      'Used Token Bucket / Sliding Window to avoid boundary bursts',
      'Explained atomic Redis Lua script to avoid race conditions',
      'Addressed Redis outage behavior (fail-open vs fail-closed)',
    ],
  },
  {
    id: 'notification-service',
    title: 'Scalable Notification Service',
    companies: ['Amazon', 'Microsoft'],
    tier: 'Core Junior',
    summary:
      'Design a service supporting Push (iOS/Android), SMS, and Email notifications with priority queues, retries, and user preferences.',
    whyCompaniesAsk:
      'Amazon & Microsoft love async queue-worker decoupling, idempotency (preventing duplicate emails), and dead-letter queues.',
    functionalRequirements: [
      'Accept notification requests from internal services (order confirmation, OTP, promo)',
      'Support Email, SMS, and Mobile Push channels',
      'Respect user opt-out preferences and deduplicate accidental retries',
    ],
    nonFunctionalRequirements: [
      'At-least-once delivery with deduplication',
      'High-priority OTPs delivered in < 5s without getting stuck behind bulk marketing blasts',
      'Fault isolation if one 3rd-party provider (e.g. Twilio/SES) degrades',
    ],
    capacityEstimate: [
      '10M notifications/day ≈ 120/sec average, ~1,500/sec during flash-sale spikes',
      '3rd-party provider APIs take 100–500ms -> async worker pool required',
    ],
    apiEndpoints: [
      { method: 'POST', path: '/api/v1/notifications', purpose: 'Enqueue notification with idempotencyKey & priority' },
      { method: 'PUT', path: '/api/v1/users/{id}/preferences', purpose: 'Update channel opt-in/opt-out settings' },
    ],
    dataModel: [
      {
        entity: 'notification_log',
        fields: 'idempotency_key (PK), user_id, channel, status, attempts, created_at',
        storeType: 'DynamoDB / Postgres',
      },
      {
        entity: 'user_preferences',
        fields: 'user_id (PK), email_enabled, sms_enabled, push_tokens[]',
        storeType: 'SQL / KV + Redis cache',
      },
    ],
    stages: [
      {
        id: 'mvp',
        label: 'Stage 1: MVP',
        trafficBadge: '~20 notif/s',
        bottleneckSolved: 'Synchronous API call to email/SMS providers works at tiny volume but blocks callers.',
        nodes: [
          { id: 'caller', label: 'Order Service', kind: 'service', x: 100, y: 145 },
          { id: 'notif', label: 'Notification API', kind: 'service', x: 370, y: 145 },
          { id: 'ext', label: 'SES / Twilio', sublabel: '3rd-party API', kind: 'client', x: 635, y: 145 },
        ],
        edges: [
          { id: 'e1', from: 'caller', to: 'notif', label: 'POST /notify' },
          { id: 'e2', from: 'notif', to: 'ext', label: 'sync HTTP' },
        ],
        flowSteps: [
          {
            activeNodeIds: ['caller', 'notif', 'ext'],
            activeEdgeIds: ['e1', 'e2'],
            title: 'Synchronous send blocks the caller',
            narration: 'Order Service waits 400ms+ for Twilio/SES before confirming checkout.',
            bottleneckNote: 'If SES slows down or marketing sends 100k emails, checkout times out!',
          },
        ],
      },
      {
        id: 'growth',
        label: 'Stage 2: Growth',
        trafficBadge: '~500 notif/s',
        bottleneckSolved: 'Introduces Message Queue + Channel Workers + Preferences DB so API returns 202 Accepted immediately.',
        nodes: [
          { id: 'caller', label: 'Internal Services', kind: 'service', x: 85, y: 145 },
          { id: 'api', label: 'Notification API', sublabel: 'Validate + Opt-out', kind: 'service', x: 265, y: 145 },
          { id: 'prefs', label: 'Prefs + Logs DB', kind: 'db', x: 265, y: 255 },
          { id: 'queue', label: 'Message Queue', sublabel: 'SQS / Kafka', kind: 'queue', x: 465, y: 145 },
          { id: 'worker', label: 'Channel Workers', sublabel: 'Email/SMS/Push', kind: 'worker', x: 650, y: 145 },
        ],
        edges: [
          { id: 'e1', from: 'caller', to: 'api', label: 'POST' },
          { id: 'e2', from: 'api', to: 'prefs', label: 'check opt-in' },
          { id: 'e3', from: 'api', to: 'queue', label: 'enqueue -> 202' },
          { id: 'e4', from: 'queue', to: 'worker', label: 'consume' },
        ],
        flowSteps: [
          {
            activeNodeIds: ['caller', 'api', 'prefs'],
            activeEdgeIds: ['e1', 'e2'],
            title: 'Check user opt-in & deduplicate',
            narration: 'API checks Preferences DB and idempotencyKey before accepting the job.',
          },
          {
            activeNodeIds: ['api', 'queue'],
            activeEdgeIds: ['e3'],
            title: 'Fast 202 Accepted',
            narration: 'API pushes message to the queue and returns 202 in <10ms; Order Service never waits on Twilio.',
            prediction: {
              question: 'Why put a Message Queue between Notification API and Channel Workers?',
              options: [
                'Decouples caller latency from slow 3rd-party providers and buffers traffic bursts safely',
                'Because Message Queues replace the database permanently',
                'To guarantee zero network latency',
              ],
              correctIndex: 0,
              explanation: 'Queues absorb flash-sale spikes and let workers retry failed 3rd-party calls without blocking upstream services.',
            },
          },
          {
            activeNodeIds: ['queue', 'worker'],
            activeEdgeIds: ['e4'],
            title: 'Workers deliver asynchronously',
            narration: 'Stateless workers pull messages, render templates, and call APNs / FCM / SES.',
          },
        ],
      },
      {
        id: 'scale',
        label: 'Stage 3: Big Tech Scale',
        trafficBadge: '5,000+ notif/s',
        bottleneckSolved: 'Splits queues by Priority & Channel (OTP never blocked by marketing) + adds Dead-Letter Queue.',
        nodes: [
          { id: 'api', label: 'Notification API', kind: 'service', x: 95, y: 145 },
          { id: 'qhigh', label: 'High-Priority Q', sublabel: 'OTPs / Alerts', kind: 'queue', x: 320, y: 70 },
          { id: 'qbulk', label: 'Bulk Promo Q', sublabel: 'Newsletters', kind: 'queue', x: 320, y: 225 },
          { id: 'whigh', label: 'Priority Workers', sublabel: 'Auto-scaled', kind: 'worker', x: 540, y: 70 },
          { id: 'wbulk', label: 'Bulk Workers', sublabel: 'Rate-capped', kind: 'worker', x: 540, y: 225 },
          { id: 'dlq', label: 'Dead-Letter Q', sublabel: 'Failed > 3x', kind: 'db', x: 670, y: 145 },
        ],
        edges: [
          { id: 'e1', from: 'api', to: 'qhigh', label: 'OTP' },
          { id: 'e2', from: 'api', to: 'qbulk', label: 'promo' },
          { id: 'e3', from: 'qhigh', to: 'whigh' },
          { id: 'e4', from: 'qbulk', to: 'wbulk' },
          { id: 'e5', from: 'whigh', to: 'dlq', label: 'DLQ', dashed: true },
          { id: 'e6', from: 'wbulk', to: 'dlq', label: 'DLQ', dashed: true },
        ],
        flowSteps: [
          {
            activeNodeIds: ['api', 'qhigh', 'whigh'],
            activeEdgeIds: ['e1', 'e3'],
            title: 'Priority Queue Isolation',
            narration: 'A 1M-user marketing blast sits in Bulk Q while password-reset OTPs breeze through High-Priority Q.',
            prediction: {
              question: 'If a worker delivers a notification and crashes BEFORE acknowledging the queue message, how do you avoid sending the user two identical texts?',
              options: [
                'Check an idempotency_key in notification_log before calling the provider',
                'Disable all retries completely',
                'Store messages only in browser localStorage',
              ],
              correctIndex: 0,
              explanation: 'Queues guarantee at-least-once delivery; recording idempotency_key ensures retries don’t spam users.',
            },
          },
          {
            activeNodeIds: ['wbulk', 'dlq'],
            activeEdgeIds: ['e6'],
            title: 'Retries with Exponential Backoff -> DLQ',
            narration: 'Transient provider errors retry with backoff; permanent failures (bad email/token) route to DLQ for inspection.',
          },
        ],
      },
    ],
    tradeOffs: [
      {
        topic: 'Single Shared Queue vs. Per-Channel / Priority Queues',
        optionA: {
          name: 'Single Shared Queue',
          pros: 'Simpler infra.',
          cons: 'Marketing bulk jobs or a Twilio outage starves urgent OTPs.',
        },
        optionB: {
          name: 'Separate Priority & Channel Queues',
          pros: 'Strict SLA isolation + independent worker scaling per channel.',
          cons: 'More queues/monitors to manage.',
        },
        juniorRuleOfThumb: 'Always isolate high-priority transactional alerts from bulk marketing traffic.',
      },
    ],
    followUpProbes: [
      {
        title: 'How do you handle invalid/uninstalled push device tokens?',
        body: 'APNs/FCM return InvalidToken; workers delete or mark that device_token inactive in the DB.',
      },
      {
        title: 'How do you prevent spamming users with 50 notifications in 1 minute?',
        body: 'Apply a per-user notification rate limiter / digest aggregator before enqueueing non-urgent alerts.',
      },
    ],
    checklist: [
      'Decoupled API from 3rd-party providers using message queues',
      'Added idempotency_key to prevent duplicate sends on retries',
      'Isolated high-priority (OTP) queues from bulk campaigns',
      'Included retries with exponential backoff + Dead-Letter Queue',
    ],
  },
  {
    id: 'chat-messaging',
    title: 'Real-Time 1:1 Chat (Teams / WhatsApp)',
    companies: ['Microsoft', 'Google', 'Amazon'],
    tier: 'Core Junior',
    summary:
      'Design a low-latency 1:1 messaging system supporting online delivery, offline message storage, and read receipts.',
    whyCompaniesAsk:
      'Microsoft (Teams) & Google test persistent WebSocket connections, stateful routing (which server holds User B?), and message ordering.',
    functionalRequirements: [
      '1:1 real-time text messaging with low latency',
      'Persist message history so users see chats across devices / reconnects',
      'Sent / Delivered / Read status indicators + Online presence',
    ],
    nonFunctionalRequirements: [
      'Real-time delivery < 100ms when both users are online',
      'Zero lost messages when recipient is offline',
      'Consistent message ordering per conversation',
    ],
    capacityEstimate: [
      '10M DAU * 40 messages/day = 400M messages/day ≈ 4,600 msg/sec average',
      '10M concurrent WebSockets -> ~100–200 Chat Servers (~50k–100k sockets each)',
    ],
    apiEndpoints: [
      { method: 'WS', path: '/ws/chat', purpose: 'Bi-directional persistent socket for live messages & acks' },
      { method: 'GET', path: '/api/v1/conversations/{id}/messages?cursor=...', purpose: 'Paginated history sync on login' },
    ],
    dataModel: [
      {
        entity: 'messages',
        fields: 'conversation_id (PK), message_id (TimeUUID / Snowflake SK), sender_id, body, status',
        storeType: 'Cassandra / DynamoDB',
      },
    ],
    stages: [
      {
        id: 'mvp',
        label: 'Stage 1: MVP',
        trafficBadge: '~1,000 sockets',
        bottleneckSolved: 'Single WebSocket server keeps an in-memory map userId -> socket.',
        nodes: [
          { id: 'alice', label: 'Alice (Client)', kind: 'client', x: 95, y: 75 },
          { id: 'bob', label: 'Bob (Client)', kind: 'client', x: 95, y: 220 },
          { id: 'ws', label: 'Single Chat Server', sublabel: 'WS map in RAM', kind: 'service', x: 375, y: 145 },
          { id: 'db', label: 'Messages DB', kind: 'db', x: 640, y: 145 },
        ],
        edges: [
          { id: 'e1', from: 'alice', to: 'ws', label: 'WS send' },
          { id: 'e2', from: 'ws', to: 'db', label: 'persist' },
          { id: 'e3', from: 'ws', to: 'bob', label: 'WS push' },
        ],
        flowSteps: [
          {
            activeNodeIds: ['alice', 'ws', 'db'],
            activeEdgeIds: ['e1', 'e2'],
            title: 'Alice sends message via WebSocket',
            narration: 'Server assigns a monotonic message_id, persists it to DB, and looks up Bob’s socket.',
          },
          {
            activeNodeIds: ['ws', 'bob'],
            activeEdgeIds: ['e3'],
            title: 'Push to Bob if connected',
            narration: 'Because both users sit on the same server, Bob receives it immediately; otherwise he fetches from DB on reconnect.',
            bottleneckNote: 'One server caps around ~50k–100k concurrent WebSockets.',
          },
        ],
      },
      {
        id: 'growth',
        label: 'Stage 2: Growth',
        trafficBadge: '500k sockets',
        bottleneckSolved: 'Adds Redis Pub/Sub + Session Directory so Chat Server A can route a message to Bob on Chat Server B.',
        nodes: [
          { id: 'alice', label: 'Alice', kind: 'client', x: 80, y: 70 },
          { id: 'bob', label: 'Bob', kind: 'client', x: 80, y: 225 },
          { id: 'ws1', label: 'Chat Server 1', kind: 'service', x: 295, y: 70 },
          { id: 'ws2', label: 'Chat Server 2', kind: 'service', x: 295, y: 225 },
          { id: 'pubsub', label: 'Redis Pub/Sub', sublabel: 'user -> server', kind: 'cache', x: 540, y: 70 },
          { id: 'db', label: 'Messages DB', kind: 'db', x: 540, y: 225 },
        ],
        edges: [
          { id: 'e1', from: 'alice', to: 'ws1', label: 'WS' },
          { id: 'e2', from: 'ws1', to: 'db', label: 'save msg' },
          { id: 'e3', from: 'ws1', to: 'pubsub', label: 'pub(bob)' },
          { id: 'e4', from: 'pubsub', to: 'ws2', label: 'deliver' },
          { id: 'e5', from: 'ws2', to: 'bob', label: 'WS push' },
        ],
        flowSteps: [
          {
            activeNodeIds: ['alice', 'ws1', 'db'],
            activeEdgeIds: ['e1', 'e2'],
            title: 'Persist before forwarding',
            narration: 'Chat Server 1 writes message to Messages DB first so nothing is lost if Bob drops mid-flight.',
            prediction: {
              question: 'Why choose WebSockets (or gRPC streams) over short HTTP polling for 1:1 chat?',
              options: [
                'Server can push new messages instantaneously over one open TCP connection without thousands of wasted empty HTTP polls',
                'WebSockets automatically store messages in a SQL database',
                'HTTP cannot carry JSON payloads',
              ],
              correctIndex: 0,
              explanation: 'Polling every second from 1M idle users creates 1M wasted requests/sec; WebSockets push only when data arrives.',
            },
          },
          {
            activeNodeIds: ['ws1', 'pubsub', 'ws2', 'bob'],
            activeEdgeIds: ['e3', 'e4', 'e5'],
            title: 'Cross-server routing via Pub/Sub',
            narration: 'Server 1 publishes to Bob’s channel/server in Redis; Server 2 receives it and pushes down Bob’s socket.',
          },
        ],
      },
      {
        id: 'scale',
        label: 'Stage 3: Big Tech Scale',
        trafficBadge: '10M+ sockets',
        bottleneckSolved: 'Partitions Messages DB by conversation_id + adds Push Notification fallback when Bob is offline.',
        nodes: [
          { id: 'alice', label: 'Alice', kind: 'client', x: 80, y: 145 },
          { id: 'ws1', label: 'Chat Gateway', sublabel: 'Stateful WS', kind: 'service', x: 260, y: 145 },
          { id: 'pubsub', label: 'Presence & Bus', sublabel: 'Redis / Kafka', kind: 'queue', x: 465, y: 60 },
          { id: 'db', label: 'Wide-Column DB', sublabel: 'PK: conv_id', kind: 'db', x: 465, y: 235 },
          { id: 'push', label: 'Push Service', sublabel: 'APNs / FCM', kind: 'worker', x: 650, y: 60 },
          { id: 'bob', label: 'Bob (Offline/On)', kind: 'client', x: 650, y: 235 },
        ],
        edges: [
          { id: 'e1', from: 'alice', to: 'ws1', label: 'WS' },
          { id: 'e2', from: 'ws1', to: 'db', label: 'append(conv_id)' },
          { id: 'e3', from: 'ws1', to: 'pubsub', label: 'route' },
          { id: 'e4', from: 'pubsub', to: 'push', label: 'if offline', dashed: true },
          { id: 'e5', from: 'push', to: 'bob', label: 'mobile push', dashed: true },
        ],
        flowSteps: [
          {
            activeNodeIds: ['ws1', 'db'],
            activeEdgeIds: ['e2'],
            title: 'Shard by conversation_id + Snowflake ID',
            narration: 'Storing rows keyed by (conversation_id, message_id) makes scrolling chat history a single sequential range scan.',
          },
          {
            activeNodeIds: ['pubsub', 'push', 'bob'],
            activeEdgeIds: ['e3', 'e4', 'e5'],
            title: 'Offline Push Fallback',
            narration: 'If Presence shows Bob has no active socket, route an async event to APNs/FCM; Bob syncs missed messages on reconnect.',
            prediction: {
              question: 'Two users send messages at the exact same millisecond. Why not rely on client device clocks to order chat messages?',
              options: [
                'Client clocks drift or can be spoofed — assign monotonic Snowflake/server timestamps on receipt',
                'Client clocks are always synchronized to microsecond accuracy',
                'Wide-column DBs only sort alphabetically',
              ],
              correctIndex: 0,
              explanation: 'Server-generated Snowflake / sequence IDs establish one canonical order across devices with skewed clocks.',
            },
          },
        ],
      },
    ],
    tradeOffs: [
      {
        topic: 'Transport: WebSockets vs. Long Polling',
        optionA: {
          name: 'WebSockets',
          pros: 'Full-duplex, tiny framing overhead, ideal for typing indicators & live receipts.',
          cons: 'Stateful connections require sticky/socket-aware gateways.',
        },
        optionB: {
          name: 'HTTP Long Polling',
          pros: 'Works over standard stateless HTTP proxies.',
          cons: 'Reconnect overhead on every single message.',
        },
        juniorRuleOfThumb: 'Use WebSockets for interactive chat; fall back to Push Notifications when app is backgrounded.',
      },
    ],
    followUpProbes: [
      {
        title: 'How do you track Online / Last Seen presence without hammering the DB?',
        body: 'Clients send lightweight heartbeats every 30s updating a Redis key with a 45s TTL; missing a heartbeat auto-expires them offline.',
      },
      {
        title: 'How do you handle a user switching from Wi-Fi to 5G?',
        body: 'Client reconnects WS and sends last_received_message_id so the server replays only newer messages.',
      },
    ],
    checklist: [
      'Used WebSockets for bidirectional low-latency delivery',
      'Solved cross-server socket routing with Redis Pub/Sub / directory',
      'Keyed messages by (conversation_id, monotonic message_id)',
      'Handled offline users via DB persistence + Push fallback',
    ],
  },
];
