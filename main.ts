// Donut Duel: The 1 kg High-Protein Recipe — main.ts
// Writes one complete donut recipe (1 to 1000 characters) to /output/entry.txt.
// The recipe is built on 1 kg of high-protein flour. All amounts are in grams
// and follow baker's percentages, so the dough scales exactly.

type Ingredient = { name: string; grams: number; note: string };

const FLOUR_GRAMS = 1000;

const ingredients: Ingredient[] = [
  { name: "high-protein flour", grams: 1000, note: "100%" },
  { name: "warm milk", grams: 400, note: "40%, at 35C" },
  { name: "eggs", grams: 100, note: "2 large" },
  { name: "sugar", grams: 120, note: "12%" },
  { name: "butter", grams: 80, note: "8%, softened" },
  { name: "instant yeast", grams: 10, note: "1%" },
  { name: "salt", grams: 18, note: "1.8%" },
  { name: "vanilla extract", grams: 10, note: "2 tsp" },
];

const steps: string[] = [
  "Warm milk to 35C; stir in yeast + 1 tbsp sugar; rest 5 min till foamy.",
  "Add flour, eggs, rest of sugar, salt, vanilla; knead 8 min. Add soft butter; knead 6 min till smooth (windowpane test).",
  "Cover; proof 60-75 min till doubled.",
  "Rest 10 min; roll 2cm thick; cut 8cm rings, 3cm holes; rest 30 min till puffy.",
  "Fry at 175C, 60-90s a side, till golden and crisp; drain on a rack.",
];

const toppings: { name: string; text: string }[] = [
  {
    name: "Vanilla glaze",
    text: "150g icing sugar + 3 tbsp milk + 1 tsp vanilla; dip warm.",
  },
  {
    name: "Cinnamon sugar",
    text: "100g sugar + 2 tsp cinnamon; toss warm.",
  },
];

const tips: string[] = [
  "Keep oil at 175C - cooler = greasy, hotter = raw inside; fry 3-4 at a time.",
  "Poke test: dent springs back slowly = ready; fast = under-proofed.",
  "Drain on a rack, not paper - paper steams the bottoms soggy; glaze while warm.",
];

// Flour at ~13% protein, milk ~3.4%, eggs ~12%: total protein per batch.
function proteinPerBatch(): number {
  const flourProtein = 1000 * 0.13;
  const milkProtein = 400 * 0.034;
  const eggProtein = 100 * 0.12;
  return Math.round(flourProtein + milkProtein + eggProtein);
}

function doughWeight(): number {
  return ingredients.reduce((sum, ing) => sum + ing.grams, 0);
}

function renderEntry(): string {
  const lines: string[] = [];
  const donutCount = Math.floor(doughWeight() / 62);
  const proteinEach = (proteinPerBatch() / donutCount).toFixed(0);
  lines.push(
    `1 KG HIGH-PROTEIN DONUTS - ${donutCount} tender rings, ~${proteinEach}g protein each`,
  );
  lines.push(
    ingredients
      .map((ing) => `${ing.name} ${ing.grams}g`)
      .join(" | ") + ". Frying oil: 1L.",
  );
  steps.forEach((step, i) => lines.push(`${i + 1}. ${step}`));
  lines.push(
    "TOPPINGS: " +
      toppings
        .map((t, i) => `(${String.fromCharCode(97 + i)}) ${t.name}: ${t.text}`)
        .join(" "),
  );
  lines.push(
    "TIPS: " + tips.map((tip, i) => `${i + 1}) ${tip}`).join(" "),
  );
  return lines.join("\n");
}

function validate(text: string): string[] {
  const problems: string[] = [];
  if (text.length < 1 || text.length > 1000) {
    problems.push(`length ${text.length} chars, must be 1-1000`);
  }
  if (text.trim().length === 0) problems.push("text is only whitespace");
  const required = [
    "flour",
    "yeast",
    "sugar",
    "egg",
    "milk",
    "butter",
    "salt",
    "glaze",
    "cinnamon",
  ];
  for (const word of required) {
    if (!text.toLowerCase().includes(word)) {
      problems.push(`missing required word: ${word}`);
    }
  }
  if (ingredients.find((i) => i.name === "high-protein flour")?.grams !== 1000) {
    problems.push("flour is not 1000g");
  }
  if (toppings.length !== 2) problems.push("must have exactly 2 toppings");
  if (tips.length !== 3) problems.push("must have exactly 3 tips");
  if (steps.length < 5) problems.push("must have kneading, proofing and frying steps");
  return problems;
}

import * as fs from "node:fs";
import * as path from "node:path";

function resolveOutputDir(): string {
  for (const candidate of ["/output", path.join(process.cwd(), "output")]) {
    try {
      fs.mkdirSync(candidate, { recursive: true });
      fs.accessSync(candidate, fs.constants.W_OK);
      return candidate;
    } catch {
      // try the next candidate
    }
  }
  throw new Error("no writable output directory found");
}

function main(): void {
  const text = renderEntry();
  const problems = validate(text);
  console.log(`dough weight: ${doughWeight()}g`);
  console.log(`protein per batch: ~${proteinPerBatch()}g`);
  console.log(`entry length: ${text.length} characters`);
  console.log(`bytes (utf-8): ${Buffer.byteLength(text, "utf8")}`);
  if (problems.length > 0) {
    console.error("VALIDATION FAILED:");
    for (const p of problems) console.error(`  - ${p}`);
    process.exit(1);
  }
  const dir = resolveOutputDir();
  const file = path.join(dir, "entry.txt");
  fs.writeFileSync(file, text, "utf8");
  console.log(`wrote ${file}`);
}

main();
