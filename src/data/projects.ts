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
    name: "Limit Order Book",
    sea: "Sea of Plenty",
    lat: -8,
    lon: 50,
    summary: "A simplified order book in C, the structure an exchange uses to keep buy and sell orders in line.",
    points: [
      "Price levels live in a self-balancing tree",
      "Orders at each price are a linked list, so any one can be removed",
    ],
    repo: "limit-order-book",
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
    name: "HTTP Server",
    sea: "Sea of Tranquility",
    lat: 7,
    lon: 31,
    summary: "A very small HTTP server in C++ on plain sockets, to see what sits beneath a web framework.",
    points: [
      "Opens, binds and listens on a TCP socket by hand",
      "Answers every request with one page, for now",
    ],
    repo: "http-server",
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
  {
    name: "JSON Parser",
    sea: "Sea of Showers",
    lat: 34,
    lon: -16,
    summary: "A JSON parser in Go, still unfinished. The part that splits text into tokens is there; the rest isn't yet.",
    points: [
      "Reads strings, numbers and comments",
      "Tracks line numbers, for clearer errors",
    ],
    repo: "json-parser",
  },
];
