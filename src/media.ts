import list from "./media.json";
export type Media = {
  id: string;
  kind: "photo" | "video";
  w: number;
  h: number;
  place?: string;
  role?: "hero" | "portrait";
  syncorb: boolean;
};
const all = list as Media[];
export const shots = all.filter((m) => m.syncorb && m.kind === "photo");
export const album = all.filter((m) => !m.syncorb && m.role !== "portrait");
export const pick = (role: Media["role"]) => all.find((m) => m.role === role);
export const url = (m: Media, end: string) =>
  `${import.meta.env.BASE_URL}media/${m.id}${end}`;
