export type Project = {
  name: string;
  /** Where its pin sits on the moon, at real lunar coordinates in degrees. */
  sea: string;
  lat: number;
  lon: number;
  summary: string;
  points: string[];
  repo: string;
  /** Slug of a related post, if there is one. */
  post?: string;
};

export const projects: Project[] = [
  {
    name: "LLM Inference Lab",
    sea: "The Known Sea",
    lat: -10,
    lon: -23,
    summary: "Small experiments to understand what a language model is doing while it generates text. It all runs locally, in the terminal.",
    points: [
      "Tracks how uncertain the model is at each token",
      "Finds tokens that soak up attention in long prompts",
      "Tries speculative decoding, with a small model drafting for a larger one",
    ],
    repo: "llm-inference-lab",
    post: "entropy-tracker",
  },
  {
    name: "Concurrent Servers",
    sea: "Ocean of Storms",
    lat: 18,
    lon: -55,
    summary: "The same simple server written several ways in C and Python, to learn how each approach handles many clients at once.",
    points: [
      "One client at a time, then threads and a thread pool",
      "Then select, epoll and non-blocking I/O",
    ],
    repo: "concurrent-servers",
  },
  {
    name: "Blockchain",
    sea: "Sea of Crises",
    lat: 17,
    lon: 57,
    summary: "A basic blockchain in Go, written to learn how the pieces fit together.",
    points: [
      "Unspent-output transactions and proof of work",
      "Wallets, address checks and a three-node setup",
      "Blocks stored in BoltDB",
    ],
    repo: "blockchain",
  },
  {
    name: "Student Portal",
    sea: "Sea of Serenity",
    lat: 28,
    lon: 17,
    summary: "My final-year project at NTU: a place to manage events and room bookings for MSc students.",
    points: [
      "Go backend with a React frontend",
      "PostgreSQL on Supabase, deployed with Docker",
    ],
    repo: "eee-lifelong-master",
  },
];
