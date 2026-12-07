import {
  BehavioralQuestion,
  BehavioralRubricItem,
} from '../../core/models/behavioral.model';

export const BEHAVIORAL_RUBRIC_CHECKS: string[] = [
  'Used "I" instead of "We" for my actions',
  'Included a concrete metric or measurable outcome',
  'Kept answer focused (~2 minutes)',
  'Shared what I learned or would improve next time',
];

export const COMPANY_BEHAVIORAL_PLAYBOOKS: BehavioralRubricItem[] = [
  {
    company: 'Amazon',
    pillarName: 'Leadership Principles (LPs)',
    focus:
      'Amazon embeds 2–3 specific Leadership Principles into every round (even coding rounds) and probes deeply with follow-ups.',
    juniorTips: [
      'Anchor every story in an internship, capstone, hackathon, or part-time job where YOU took initiative without being asked.',
      'Be ready for 3–4 rapid follow-ups ("Why did you pick X over Y?", "What broke?", "What metric changed?").',
      'Quantify results even in school projects: latency ms, test coverage %, bugs prevented, or hours saved.',
    ],
    redFlags: [
      'Saying "we decided" without explaining your own individual contribution.',
      'Skipping the negative outcome or pretending everything went smoothly on a failure prompt.',
      'Giving hypothetical answers ("I would...") instead of a real past example.',
    ],
  },
  {
    company: 'Google',
    pillarName: 'Googleyness & Leadership (G&L)',
    focus:
      'Google evaluates comfort with ambiguity, inclusive teamwork, intellectual humility, and bias toward users and simplicity.',
    juniorTips: [
      'Show how you clarified vague requirements by writing a quick doc, prototype, or asking targeted user questions.',
      'Demonstrate low ego: admit when a teammate’s idea or code review feedback was better than yours.',
      'Highlight moments where you unblocked someone else or improved team tooling/docs.',
    ],
    redFlags: [
      'Waiting passively when specs are unclear instead of proposing options.',
      'Speaking dismissively about teammates, non-technical stakeholders, or legacy code.',
      'Over-engineering a simple problem without considering user value.',
    ],
  },
  {
    company: 'Microsoft',
    pillarName: 'Growth Mindset & Collaboration',
    focus:
      'Microsoft looks for learn-it-all curiosity, empathy for customers, constructive handling of feedback, and cross-team collaboration.',
    juniorTips: [
      'Emphasize what you did NOT know at the start of a project and how you systematically learned it.',
      'Frame disagreements around shared user goals and data rather than winning an argument.',
      'End stories with a concrete change you carried into your next project.',
    ],
    redFlags: [
      'Blaming professors, managers, or tools for missed deadlines without owning your part.',
      'Defensive reactions to tough PR reviews or QA bug reports.',
      'Vague "I worked hard" summaries lacking specific technical or communication actions.',
    ],
  },
];

export const BEHAVIORAL_QUESTIONS: BehavioralQuestion[] = [
  // Amazon (6)
  {
    id: 'amz-customer-obsession',
    company: 'Amazon',
    principle: 'Customer Obsession',
    theme: 'Customer Obsession',
    prompt:
      'Tell me about a time you went beyond the minimum requirements to solve a pain point for a user or customer.',
    whatTheyTest:
      'Whether you start from the end-user experience instead of only closing tickets.',
    followUps: [
      'How did you know that pain point actually mattered to users?',
      'What did you have to cut or delay to make time for this?',
      'How did you measure that the change helped users?',
    ],
    strongSignals: [
      'Talked directly to users, reviewed bug reports, or analyzed user friction.',
      'Delivered a pragmatic fix without derailing core deadlines.',
    ],
  },
  {
    id: 'amz-ownership',
    company: 'Amazon',
    principle: 'Ownership',
    theme: 'Ownership',
    prompt:
      'Describe a time you saw a broken process, flaky build, or neglected bug outside your assigned tasks and fixed it.',
    whatTheyTest:
      'Whether you say "that’s not my job" or step up to leave the codebase healthier.',
    followUps: [
      'Why hadn’t anyone else fixed it yet?',
      'How did you balance this against your assigned sprint work?',
      'How did you prevent the issue from coming back?',
    ],
    strongSignals: [
      'Diagnosed root cause instead of applying a temporary band-aid.',
      'Added automated checks, docs, or monitoring so the whole team benefited.',
    ],
  },
  {
    id: 'amz-dive-deep',
    company: 'Amazon',
    principle: 'Dive Deep',
    theme: 'Dive Deep',
    prompt:
      'Tell me about the hardest bug or performance issue you debugged. How did you narrow down the root cause?',
    whatTheyTest:
      'Systematic debugging using logs, data, and hypothesis testing rather than guessing.',
    followUps: [
      'What misleading symptom threw you off at first?',
      'What data or tools proved your final hypothesis?',
      'If this happened in production at scale, how would you catch it earlier?',
    ],
    strongSignals: [
      'Walked step-by-step from symptom -> reproduction -> hypothesis -> fix.',
      'Verified the fix with benchmarks or regression tests.',
    ],
  },
  {
    id: 'amz-bias-for-action',
    company: 'Amazon',
    principle: 'Bias for Action',
    theme: 'Ambiguity',
    prompt:
      'Tell me about a time you had to make a technical decision with incomplete information under a tight deadline.',
    whatTheyTest:
      'Knowing when a decision is reversible (two-way door) and moving forward safely.',
    followUps: [
      'What was the risk if you guessed wrong?',
      'How did you make the choice easy to reverse later?',
      'What did you learn once more data came in?',
    ],
    strongSignals: [
      'Separated reversible choices from irreversible ones.',
      'Documented assumptions and shipped an MVP slice quickly.',
    ],
  },
  {
    id: 'amz-disagree-commit',
    company: 'Amazon',
    principle: 'Have Backbone; Disagree and Commit',
    theme: 'Disagreement & Feedback',
    prompt:
      'Tell me about a time you disagreed with a teammate, mentor, or senior engineer on a technical approach.',
    whatTheyTest:
      'Constructive pushback backed by evidence, followed by full commitment once decided.',
    followUps: [
      'How did you present your concern respectfully?',
      'What data or prototype did you bring to the discussion?',
      'If the final call went against your preference, how did you respond?',
    ],
    strongSignals: [
      'Critiqued the technical trade-offs, never the person.',
      'Committed 100% without dragging feet once the team aligned.',
    ],
  },
  {
    id: 'amz-deliver-results',
    company: 'Amazon',
    principle: 'Deliver Results',
    theme: 'Delivery & Prioritization',
    prompt:
      'Describe a project where scope crept or an unexpected blocker threatened your deadline. How did you still ship?',
    whatTheyTest:
      'Pragmatic scoping, early communication, and hitting commitments.',
    followUps: [
      'Which features did you cut or defer, and why?',
      'When and how did you communicate the risk to stakeholders?',
      'What was the final quality bar at launch?',
    ],
    strongSignals: [
      'Flagged risks early with concrete options rather than silent delays.',
      'Protected core reliability while trimming nice-to-have scope.',
    ],
  },

  // Google (6)
  {
    id: 'ggl-ambiguity',
    company: 'Google',
    principle: 'Navigating Ambiguity',
    theme: 'Ambiguity',
    prompt:
      'Tell me about a time you were given a very open-ended prompt or poorly defined feature. How did you structure it?',
    whatTheyTest:
      'Ability to turn vague ideas into concrete milestones, interfaces, and questions.',
    followUps: [
      'How did you decide what questions to ask first?',
      'What alternatives did you consider and rule out?',
      'How did you validate you were building the right thing?',
    ],
    strongSignals: [
      'Broke ambiguity into user stories, API boundaries, and a fast prototype.',
      'Aligned early with stakeholders before writing hundreds of lines.',
    ],
  },
  {
    id: 'ggl-collaboration',
    company: 'Google',
    principle: 'Inclusive Collaboration',
    theme: 'Disagreement & Feedback',
    prompt:
      'Describe a time you worked with people who had very different working styles or skill levels. How did you collaborate effectively?',
    whatTheyTest:
      'Psychological safety, empathy, and helping a group gel.',
    followUps: [
      'What friction came up early on?',
      'How did you adapt your communication style?',
      'How did you split work so everyone felt ownership?',
    ],
    strongSignals: [
      'Created clear interfaces/contracts so teammates could work independently.',
      'Actively listened and invited quieter teammates to weigh in.',
    ],
  },
  {
    id: 'ggl-humility',
    company: 'Google',
    principle: 'Intellectual Humility',
    theme: 'Failure & Learning',
    prompt:
      'Tell me about a time a code review or teammate’s feedback showed your approach was flawed.',
    whatTheyTest:
      'Ego-free engineering: welcoming feedback and updating beliefs quickly.',
    followUps: [
      'What was your initial reaction to the critique?',
      'Why was the other approach actually better?',
      'How did that change how you review or write code now?',
    ],
    strongSignals: [
      'Thanked the reviewer, evaluated objectively, and adopted the cleaner solution.',
      'Turned the lesson into a habit or checklist for future PRs.',
    ],
  },
  {
    id: 'ggl-emergent-leadership',
    company: 'Google',
    principle: 'Emergent Leadership',
    theme: 'Ownership',
    prompt:
      'Give an example of stepping up to organize or lead a project when you had no formal authority.',
    whatTheyTest:
      'Leadership through clarity, influence, and reliability rather than title.',
    followUps: [
      'Why was the team stuck before you stepped in?',
      'How did you get buy-in without being the "boss"?',
      'What would you do differently next time?',
    ],
    strongSignals: [
      'Led by doing unglamorous glue work (docs, issue triage, unblocking).',
      'Shared credit generously with teammates.',
    ],
  },
  {
    id: 'ggl-user-first-simplicity',
    company: 'Google',
    principle: 'User Focus & Simplicity',
    theme: 'Customer Obsession',
    prompt:
      'Tell me about a time you simplified an overly complex design or pushed back on a feature that didn’t serve users.',
    whatTheyTest:
      'Engineering taste: valuing simplicity, maintainability, and real user impact.',
    followUps: [
      'What made the original design unnecessarily complex?',
      'How did you convince others to keep it simple?',
      'Did the simple version hold up as usage grew?',
    ],
    strongSignals: [
      'Used concrete metrics or user workflows to justify deleting complexity.',
      'Kept an escape hatch if future requirements expanded.',
    ],
  },
  {
    id: 'ggl-debug-unknown',
    company: 'Google',
    principle: 'Structured Problem Solving',
    theme: 'Dive Deep',
    prompt:
      'Tell me about a technical problem where you had to learn an unfamiliar system or tool from scratch to solve it.',
    whatTheyTest:
      'How fast and methodically you ramp up in unfamiliar codebases.',
    followUps: [
      'How did you read/map out the unfamiliar codebase?',
      'Who did you ask for help, and when?',
      'Did you leave documentation for the next engineer?',
    ],
    strongSignals: [
      'Asked smart, well-researched questions after reading code/logs first.',
      'Left onboarding notes or tests behind.',
    ],
  },

  // Microsoft (6)
  {
    id: 'ms-growth-mindset',
    company: 'Microsoft',
    principle: 'Growth Mindset',
    theme: 'Growth Mindset',
    prompt:
      'Tell me about a time you failed or missed a goal, and how you turned that experience into growth.',
    whatTheyTest:
      'Accountability without defensiveness, plus concrete behavioral change afterward.',
    followUps: [
      'What early warning signs did you miss?',
      'How did you communicate the miss to your team or manager?',
      'Show me how you applied that lesson on a later project.',
    ],
    strongSignals: [
      'Owned the mistake directly with zero blame shifting.',
      'Proved the lesson stuck with a specific follow-up habit or outcome.',
    ],
  },
  {
    id: 'ms-feedback',
    company: 'Microsoft',
    principle: 'Coachability & Feedback',
    theme: 'Disagreement & Feedback',
    prompt:
      'Describe the toughest piece of constructive feedback you’ve received. What did you change as a result?',
    whatTheyTest:
      'Self-awareness and ability to iterate on your own habits just like code.',
    followUps: [
      'Why was it hard to hear at the time?',
      'What specific actions did you take the very next week?',
      'How did the person giving feedback notice your progress?',
    ],
    strongSignals: [
      'Reflected honestly without excuses.',
      'Implemented a measurable habit change.',
    ],
  },
  {
    id: 'ms-customer-empathy',
    company: 'Microsoft',
    principle: 'Customer Empathy',
    theme: 'Customer Obsession',
    prompt:
      'Tell me about a time you discovered users were using your software differently than you expected.',
    whatTheyTest:
      'Curiosity about real customer workflows (accessibility, edge cases, UX friction).',
    followUps: [
      'How did you uncover how users were actually behaving?',
      'Did you change the product, docs, or both?',
      'How did you verify the fix worked for them?',
    ],
    strongSignals: [
      'Observed users with curiosity rather than blaming "user error".',
      'Improved ergonomics, validation, or accessibility.',
    ],
  },
  {
    id: 'ms-cross-team',
    company: 'Microsoft',
    principle: 'One Microsoft Collaboration',
    theme: 'Delivery & Prioritization',
    prompt:
      'Tell me about a time you had to coordinate across multiple sub-teams (e.g., frontend, backend, design, or QA) to deliver a feature.',
    whatTheyTest:
      'Dependency management, clear contracts, and keeping others unblocked.',
    followUps: [
      'Where did handoffs break down or slow down?',
      'How did you agree on API shapes or timelines early?',
      'What kept everyone aligned until launch?',
    ],
    strongSignals: [
      'Agreed on mocked schemas/contracts early so teams worked in parallel.',
      'Proactively flagged breaking changes.',
    ],
  },
  {
    id: 'ms-learning-curve',
    company: 'Microsoft',
    principle: 'Learn-It-All Curiosity',
    theme: 'Growth Mindset',
    prompt:
      'Describe a technology, framework, or domain you picked up quickly to ship a project. What was your learning strategy?',
    whatTheyTest:
      'Self-directed learning speed — critical for Junior SWE onboarding.',
    followUps: [
      'What resources worked best vs wasted time?',
      'How did you avoid blindly copy-pasting code you didn’t understand?',
      'What gotcha tripped you up along the way?',
    ],
    strongSignals: [
      'Built small isolated spikes/tests to verify mental models.',
      'Read official docs/source instead of relying solely on guesswork.',
    ],
  },
  {
    id: 'ms-quality-tradeoff',
    company: 'Microsoft',
    principle: 'Engineering Judgment',
    theme: 'Failure & Learning',
    prompt:
      'Tell me about a time you had to choose between shipping fast with tech debt and taking extra time to build it cleanly.',
    whatTheyTest:
      'Balanced pragmatism — understanding when tech debt is acceptable and how to track it.',
    followUps: [
      'What made that debt safe or unsafe to take on?',
      'Did you go back and pay it down later?',
      'What guardrails (tests, feature flags) did you keep?',
    ],
    strongSignals: [
      'Kept tests and clean interfaces even under a deadline.',
      'Tracked deferred cleanup explicitly instead of forgetting it.',
    ],
  },
];
