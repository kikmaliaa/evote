/** Ikon budaya per produk (murni tampilan, dicocokkan dari nama). */
const ICONS: [RegExp, string][] = [
  [/mahkota|vip/i, "👑"],
  [/tote|tas/i, "👜"],
  [/gelang|tenun/i, "🧵"],
  [/angklung/i, "🎋"],
  [/kolintang/i, "🎶"],
  [/sasando/i, "🪕"],
  [/gamelan/i, "🥁"],
  [/tiket/i, "🎟️"],
];

export function productIcon(name: string, type: "product" | "ballot") {
  return ICONS.find(([re]) => re.test(name))?.[1] ?? (type === "ballot" ? "🗳️" : "🎁");
}
