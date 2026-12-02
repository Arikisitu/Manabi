export const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const asset = (path: string) => `${base}/${path.replace(/^\//, "")}`;
export const origin = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
export const levels = ["n5", "n4", "n3", "n2", "n1"] as const;
export type Level = typeof levels[number];
export const levelDetails = {
  n5: { name: "Foundations", subtitle: "Kana, everyday words, and your first sentences.", milestone: "Beginner", symbol: "芽", tint: "green" },
  n4: { name: "Everyday Japanese", subtitle: "Talk about plans, routines, and experiences.", milestone: "Elementary", symbol: "葉", tint: "lime" },
  n3: { name: "The bridge", subtitle: "Follow longer conversations and connect ideas.", milestone: "Intermediate", symbol: "橋", tint: "gold" },
  n2: { name: "Beyond the basics", subtitle: "Read opinions and follow more natural speech.", milestone: "Upper intermediate", symbol: "森", tint: "rose" },
  n1: { name: "Nuance and fluency", subtitle: "Explore formal writing and subtle distinctions.", milestone: "Advanced", symbol: "峰", tint: "violet" },
} satisfies Record<Level, {name:string;subtitle:string;milestone:string;symbol:string;tint:string}>;
