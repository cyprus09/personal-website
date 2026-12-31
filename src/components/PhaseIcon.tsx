import { litPath } from "@/lib/moon";

export const PhaseIcon = ({ age }: { age: number }) => (
  <svg viewBox="-11 -11 22 22" aria-hidden="true">
    <circle r="10.4" fill="var(--gd)" />
    <path fill="var(--gl)" d={litPath(age)} />
  </svg>
);
