import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  agentRules: false,
  // The old site had the resume here. It is sent on request now, so point shared links at the form.
  redirects: async () => [{ source: "/images/resume.pdf", destination: "/#resume", permanent: false }],
};

export default nextConfig;
