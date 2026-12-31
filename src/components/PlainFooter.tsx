import type { ReactNode } from "react";
import { site } from "@/data/site";

export const PlainFooter = ({ children }: { children: ReactNode }) => (
  <footer className="plain">
    <div className="wrap">
      <p>{site.name}</p>
      <p>{children}</p>
    </div>
  </footer>
);
