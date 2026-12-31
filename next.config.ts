import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  agentRules: false,
  // The old site linked to the resume here, so keep shared links working.
  redirects: async () => [{ source: "/images/resume.pdf", destination: "/resume.pdf", permanent: true }],
};

export default nextConfig;
