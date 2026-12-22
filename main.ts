// Golden Pear Blossom: an original kitchen-table perfume inspired by
// J'adore's public notes -- not its proprietary formula.
// Output gate (from the prior perfumery entry convention): entry.txt is
// UTF-8 text of at most 1000 characters, grams for one small bottle.
//
// Step 1 -- candidate blends weighed on paper first (grams, 20.0g bottle;
// order top/heart/base, carrier = perfumer's alcohol to 20.0g):
//  A citrus-led:  top 1.6 heart 1.1 base 0.6. Sparkles, then vanishes;
//                 the jasmine heart that defines the idea is too thin.
//  B floral-led:  top 0.8 heart 1.9 base 0.6. Lush flowers, but heavy
//                 and soapy; pear/melon/mandarin brightness is lost.
//  C fruity-sweet: top 1.3 heart 1.0 base 1.0. Juicy and warm, yet the
//                 musk/vanilla base turns it candy-like, not radiant.
//  D balanced:    top 1.1 heart 1.4 base 0.8 (3.3g, 16.5%). Fruity-
//                 citrus opening, floral heart leads, soft clean base.
// Scored below on: all 18 notes present, 0.1g-weighable amounts, ~16.5%
// strength, layer shares near 33/42/25, and beginner caps on the potent
// materials. D-family blends should win; code re-derives it so the pick
// is reproducible rather than asserted.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Fixed note order: 6 top, 8 heart, 4 base -- exactly the listed notes.
const top = ["pear", "melon", "magnolia", "peach", "mandarin", "bergamot"];
const heart = [
  "jasmine", "lily-of-the-valley", "tuberose", "freesia",
  "rose", "orchid", "plum", "violet",
];
const base = ["musk", "vanilla", "cedar", "blackberry"];
const names = [...top, ...heart, ...base];

// Beginner caps: jasmine and musk may reach 0.3g, delicate notes stay at
// 0.1g, everything else at most 0.2g in a 20g bottle.
const caps = [
  0.2, 0.1, 0.2, 0.2, 0.2, 0.2,
  0.3, 0.2, 0.2, 0.2, 0.2, 0.1, 0.1, 0.1,
  0.3, 0.2, 0.2, 0.1,
];

type Blend = { id: string; family: string; grams: number[] };
const B = (id: string, family: string, grams: number[]): Blend =>
  ({ id, family, grams });

// Step 2 -- sixteen candidates, four per family, all 0.1g-weighable.
const blends: Blend[] = [
  // Citrus-led: top-heavy, risk a bright opening with no lasting heart.
  B("cit-1", "citrus", [0.3, 0.2, 0.2, 0.3, 0.3, 0.3, 0.2, 0.1, 0.1, 0.2, 0.1, 0.1, 0.1, 0.1, 0.2, 0.1, 0.2, 0.1]),
  B("cit-2", "citrus", [0.2, 0.2, 0.2, 0.2, 0.3, 0.3, 0.2, 0.2, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.2, 0.2, 0.1, 0.1]),
  B("cit-3", "citrus", [0.3, 0.1, 0.3, 0.2, 0.3, 0.2, 0.2, 0.1, 0.2, 0.1, 0.1, 0.1, 0.1, 0.1, 0.3, 0.1, 0.1, 0.1]),
  B("cit-4", "citrus", [0.2, 0.1, 0.2, 0.3, 0.2, 0.3, 0.3, 0.1, 0.1, 0.1, 0.2, 0.1, 0.1, 0.1, 0.2, 0.1, 0.2, 0.1]),
  // Floral-led: heart-heavy, risk soapy weight and a dull opening.
  B("flo-1", "floral", [0.1, 0.1, 0.2, 0.1, 0.1, 0.2, 0.4, 0.3, 0.3, 0.2, 0.3, 0.2, 0.1, 0.1, 0.2, 0.1, 0.2, 0.1]),
  B("flo-2", "floral", [0.2, 0.1, 0.2, 0.1, 0.1, 0.1, 0.3, 0.3, 0.2, 0.2, 0.3, 0.1, 0.1, 0.2, 0.2, 0.2, 0.1, 0.1]),
  B("flo-3", "floral", [0.1, 0.1, 0.3, 0.1, 0.2, 0.1, 0.4, 0.2, 0.3, 0.3, 0.2, 0.1, 0.1, 0.1, 0.3, 0.1, 0.1, 0.1]),
  B("flo-4", "floral", [0.2, 0.1, 0.2, 0.2, 0.1, 0.2, 0.3, 0.2, 0.3, 0.2, 0.2, 0.2, 0.1, 0.1, 0.2, 0.1, 0.2, 0.1]),
  // Fruity-sweet: base-heavy, risk candy warmth over radiant flowers.
  B("fru-1", "fruity", [0.3, 0.2, 0.1, 0.3, 0.2, 0.2, 0.2, 0.1, 0.1, 0.2, 0.1, 0.1, 0.2, 0.1, 0.4, 0.3, 0.1, 0.2]),
  B("fru-2", "fruity", [0.2, 0.2, 0.1, 0.3, 0.2, 0.1, 0.2, 0.2, 0.1, 0.1, 0.2, 0.1, 0.1, 0.1, 0.3, 0.3, 0.2, 0.2]),
  B("fru-3", "fruity", [0.3, 0.1, 0.2, 0.2, 0.2, 0.2, 0.2, 0.1, 0.2, 0.1, 0.1, 0.1, 0.2, 0.1, 0.3, 0.2, 0.1, 0.2]),
  B("fru-4", "fruity", [0.2, 0.2, 0.2, 0.2, 0.1, 0.2, 0.3, 0.1, 0.1, 0.2, 0.1, 0.1, 0.1, 0.1, 0.4, 0.2, 0.2, 0.1]),
  // Balanced: bright top, floral heart leads, soft musk-cedar base.
  B("bal-1", "balanced", [0.2, 0.1, 0.2, 0.2, 0.2, 0.2, 0.3, 0.2, 0.2, 0.2, 0.2, 0.1, 0.1, 0.1, 0.3, 0.2, 0.2, 0.1]),
  B("bal-2", "balanced", [0.2, 0.1, 0.2, 0.2, 0.1, 0.2, 0.3, 0.2, 0.2, 0.2, 0.2, 0.1, 0.1, 0.1, 0.3, 0.2, 0.2, 0.1]),
  B("bal-3", "balanced", [0.2, 0.1, 0.1, 0.2, 0.2, 0.2, 0.3, 0.2, 0.2, 0.2, 0.2, 0.1, 0.1, 0.1, 0.3, 0.1, 0.2, 0.1]),
  B("bal-4", "balanced", [0.1, 0.1, 0.2, 0.2, 0.2, 0.2, 0.3, 0.2, 0.2, 0.2, 0.2, 0.1, 0.1, 0.1, 0.2, 0.2, 0.2, 0.1]),
];

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

function score(blend: Blend): number {
  const g = blend.grams;
  const total = sum(g);
  const layers = [sum(g.slice(0, 6)), sum(g.slice(6, 14)), sum(g.slice(14))];
  const targetShare = [0.33, 0.42, 0.25]; // top / heart / base
  let s = 0;
  s += g.filter((x) => x > 0).length * 10; // every listed note present
  s += g.every((x) => Math.abs(x * 10 - Math.round(x * 10)) < 1e-9) ? 10 : 0;
  s -= Math.abs(total - 3.3) * 60; // 16.5% of 20g: radiant, not harsh
  layers.forEach((layer, i) => {
    s -= Math.abs(layer / total - targetShare[i]) * 120;
  });
  s -= Math.abs(g[6] - 0.3) * 40; // jasmine anchors the heart
  s -= Math.abs(g[14] - 0.3) * 40; // musk anchors the base
  g.forEach((x, i) => {
    if (x > caps[i]) s -= (x - caps[i]) * 150; // beginner safety caps
  });
  return s;
}

// Deterministic pairwise tournament; ties keep the earlier seed.
function pick(pool: Blend[]): Blend {
  let round = [...pool];
  while (round.length > 1) {
    const next: Blend[] = [];
    for (let i = 0; i < round.length; i += 2) {
      const a = round[i];
      const b = round[i + 1];
      next.push(b === undefined || score(a) >= score(b) ? a : b);
    }
    round = next;
  }
  return round[0];
}

const winner = pick(blends);
const ranked = [...blends].sort((a, b) => score(b) - score(a));
console.log(`candidates=${blends.length} families=${new Set(blends.map((b) => b.family)).size}`);
console.log(`winner=${winner.id} family=${winner.family} score=${score(winner).toFixed(2)}`);
console.log(`runner-up=${ranked[1].id} score=${score(ranked[1]).toFixed(2)}`);

// Step 3 -- render the winner as a beginner recipe inside the gate:
// grams for every ingredient, base -> heart -> top mixing in three
// sentences, maceration time, and one patch-test safety note.
const amount = new Map(names.map((name, i) => [name, winner.grams[i]]));
const list = (group: string[]) =>
  group.map((name) => `${name} ${amount.get(name)!.toFixed(1)}g`).join(", ");
const fragrance = sum(winner.grams);
const carrier = Math.round((20 - fragrance) * 10) / 10;
const pct = (fragrance / 20 * 100).toFixed(1);

const entry = [
  `Golden Pear Blossom, inspired by J'adore's notes (original kitchen recipe, not its proprietary formula). One 20.0g bottle, ${pct}% fragrance.`,
  `Weigh on a 0.1g scale (skin-safe fragrance oils/absolutes): top ${list(top)}; heart ${list(heart)}; base ${list(base)}; carrier perfumer's alcohol ${carrier.toFixed(1)}g.`,
  `In a clean dark bottle add base first and swirl, then heart and swirl, then top. Pour in alcohol slowly, cap, shake 30 seconds. Macerate 3 weeks cool and dark, shaking daily in week 1, then rest 2 days; bright pear-citrus settles into jasmine-rose over soft musk.`,
  `Safety: obey supplier/IFRA skin limits, lowest wins; patch-test inner elbow, wait 24h, stop if red/itchy. Flammable: keep from heat/flame, eyes and children; never ingest.`,
].join("\n");

if (entry.length > 1000) throw new Error(`entry too long: ${entry.length}`);
for (const name of names) {
  if (!entry.includes(name)) throw new Error(`missing note: ${name}`);
}
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), entry, "utf8");
console.log(`chars=${entry.length}`);
console.log(entry);
