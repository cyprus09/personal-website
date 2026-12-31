export const TAU = Math.PI * 2;
export const DAY = 864e5;
export const TIME_ZONE = "Asia/Kolkata";

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);
const SYNODIC_DAYS = 29.530588853;

/** Moon age as a fraction of the cycle: 0 new, 0.25 first quarter, 0.5 full. Uses the mean lunar month. */
export const ageAt = (time: number) => ((((time - NEW_MOON) / DAY / SYNODIC_DAYS) % 1) + 1) % 1;

const PHASES = [
  "New moon",
  "Waxing crescent",
  "First quarter",
  "Waxing gibbous",
  "Full moon",
  "Waning gibbous",
  "Last quarter",
  "Waning crescent",
];

export const phaseName = (age: number) => PHASES[Math.round(age * 8) % 8];
export const litPercent = (age: number) => Math.round((1 - Math.cos(TAU * age)) * 50);

/** SVG path for the lit part of a moon of radius 10 centred on 0,0. */
export function litPath(age: number) {
  const waxing = age < 0.5;
  const crescent = age < 0.25 || age > 0.75;
  const rx = (10 * Math.abs(Math.cos(TAU * age))).toFixed(2);
  return `M0-10A10 10 0 0 ${waxing ? 1 : 0} 0 10A${rx} 10 0 0 ${waxing === crescent ? 0 : 1} 0-10`;
}

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    timeZone: TIME_ZONE,
    day: "numeric",
    month: "long",
    year: "numeric",
  });
