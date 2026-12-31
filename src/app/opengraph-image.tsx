import { site } from "@/data/site";
import { shareImage, shareSize } from "@/lib/shareImage";

export const size = shareSize;
export const contentType = "image/png";
export const alt = `${site.name}, software engineer in New Delhi, beside a waxing moon`;

export default function Image() {
  return shareImage({ title: site.name, detail: "Software engineer in New Delhi", age: 0.36 });
}
