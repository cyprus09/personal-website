export type Job = {
  role: string;
  company: string;
  award?: string;
  when: string;
  /** Moon phase for this job: 0.5 is full, smaller is thinner. */
  age: number;
  stack: string;
  summary: string;
  points: string[];
};

export const jobs: Job[] = [
  {
    role: "Software Engineer",
    company: "Sprinklr",
    award: "Outstanding Contribution Award, Q2 2026",
    when: "Sep 2025 to now, India",
    age: 0.5,
    stack: "React, TypeScript, Next.js, GraphQL, LLM agents, Playwright",
    summary: "I build AI agents that help set up new clients, and look after our community forum product, surveys and other internal tools.",
    points: [
      "Pitched and built a multi-agent system that sets up our SDK for a new client: it reads their site, estimates the work and ships a tested integration. Onboarding takes about 70% less time and 85% less engineering effort",
      "Built the harness those agents run in. One writes the requirements, one builds, and one tests until the build passes, with guardrails to keep each in its lane",
      "Own the survey platform end to end, used by 15+ enterprise clients for over 60K responses a month",
      "Rebuilt the contests and events module, from the admin side to the pages people enter through, for a Fortune 100 client's forums in 40+ countries (30M+ users)",
    ],
  },
  {
    role: "Software Engineer Intern",
    company: "Sprinklr",
    when: "Jun to Aug 2025, India",
    age: 0.38,
    stack: "TypeScript, Babel, TypeScript Compiler API, GitLab CI/CD, vector database",
    summary: "Built internal tools to help the team catch regressions before a release.",
    points: [
      "A tool that parses code to map what depends on what, with over 90% precision across 10K+ files and 60K+ imports",
      "A CI/CD step that compares each change with past merge requests and Jira tickets, to surface similar regressions. Regressions after deployment fell by 20%",
    ],
  },
  {
    role: "Full-Stack Engineer Intern",
    company: "FileAI",
    when: "Jun to Aug 2024, Singapore",
    age: 0.25,
    stack: "Python, AWS Lambda, Bedrock, React, TypeScript, PostgreSQL",
    summary: "Worked on the services that turn scanned paperwork into clean data.",
    points: [
      "Built Python services that use LLMs to process invoices, contracts and forms after OCR, then check and reshape the results for 8 enterprise clients",
      "Cut serverless costs by 15% by batching requests and dropping repeated Bedrock calls",
    ],
  },
  {
    role: "Software Engineer Intern",
    company: "Switcheo Labs",
    when: "Jan to May 2024, Singapore",
    age: 0.13,
    stack: "Go, PostgreSQL, Redis, gRPC",
    summary: "Worked on the backend of an exchange for perpetual futures.",
    points: [
      "Moved frequently read data from PostgreSQL to a Redis cache, cutting query times by 25%",
      "Helped the Go trading engine handle 12% more transactions, with 150 open positions across 50+ markets at once",
    ],
  },
];
