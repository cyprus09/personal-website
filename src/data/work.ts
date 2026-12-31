export type Job = {
  role: string;
  company: string;
  when: string;
  /** Moon phase for this job: 0.5 is full, smaller is thinner. */
  age: number;
  summary: string;
  points: string[];
  stack: string;
};

export const jobs: Job[] = [
  {
    role: "Software Engineer",
    company: "Sprinklr",
    when: "Sep 2025 to now, India",
    age: 0.5,
    summary: "I work on the frontend of Sprinklr's Community platform, which companies use to run their customer forums.",
    points: [
      "Reworked the contest and events module, now used on one client's forums in over 40 countries",
      "Look after Survey, a form builder for enterprise clients, working directly with them and our product teams",
      "Built an internal tool that uses an LLM to match requirements to widgets we already have, and drafts the ones we don't",
      "Redesigned how community points are scored, so admins can set the rules themselves",
    ],
    stack: "React, TypeScript, GraphQL, Next.js, Jest",
  },
  {
    role: "Software Engineer Intern",
    company: "Sprinklr",
    when: "Jun to Aug 2025, India",
    age: 0.38,
    summary: "Built internal tools to help the team catch regressions before a release.",
    points: [
      "A tool that reads React code and maps what depends on what, to see what a change might affect",
      "A check in GitLab CI that compares a change with past risky ones and flags it for a closer look",
    ],
    stack: "TypeScript, React, Babel, GitLab CI/CD, vector embeddings",
  },
  {
    role: "Full-Stack Engineer Intern",
    company: "fileAI",
    when: "Jun to Aug 2024, Singapore",
    age: 0.25,
    summary: "Split my time between the frontend and LLM teams, on software that automates accounting paperwork.",
    points: [
      "Tuned AWS Lambda functions to bring down running costs, and connected the backend to LLMs through Bedrock",
      "Wrote Python steps that tidy model output after OCR to fit what each client needed",
      "Built a preview for export rules, to make them easier to follow",
    ],
    stack: "React, TypeScript, Python, AWS, PostgreSQL",
  },
  {
    role: "Software Engineer Intern",
    company: "Switcheo Labs",
    when: "Jan to May 2024, Singapore",
    age: 0.13,
    summary: "Worked on the backend of a derivatives exchange running on the Carbon blockchain.",
    points: [
      "Helped speed up the trading engine, written in Go",
      "Moved frequently read data from PostgreSQL to a Redis cache, to shorten query times",
      "Added command-line tools for sending transactions over gRPC",
    ],
    stack: "Go, PostgreSQL, gRPC, Redis",
  },
];
