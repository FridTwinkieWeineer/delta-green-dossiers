/**
 * Delta Green Agent's Handbook character creation — rules and pure logic
 * behind the New Dossier wizard. No React in here so it can be exercised
 * from a plain Node script.
 *
 * Numbers marked "verify" are transcribed from memory; check them against
 * the Handbook.
 */

import { DEFAULT_SKILLS } from "../data/defaultSkills";
import { PROFESSIONS } from "../data/professions";
import { createNewCharacter } from "../data/defaultCharacter";
import { calcHpMax, calcWpMax, calcSanMax } from "./statDerivation";
import { rollDie } from "./diceRoller";

// ─── Statistics ───

export const STAT_KEYS = ["str", "con", "dex", "int", "pow", "cha"];

export const STAT_INFO = [
  { key: "str", label: "STRENGTH", desc: "Physical power and carrying capacity" },
  { key: "con", label: "CONSTITUTION", desc: "Toughness and endurance" },
  { key: "dex", label: "DEXTERITY", desc: "Agility, reflexes, coordination" },
  { key: "int", label: "INTELLIGENCE", desc: "Learning, memory, reasoning" },
  { key: "pow", label: "POWER", desc: "Willpower and force of personality" },
  { key: "cha", label: "CHARISMA", desc: "Social presence and leadership" },
];

// Point buy: 72 points, each stat 3–18 (verify the 3 floor).
export const STAT_POOL = 72;
export const STAT_MIN = 3;
export const STAT_MAX = 18;

// Preset arrays. Each totals 72 (verify the third set).
export const STAT_ARRAYS = [
  { id: "balanced", label: "Balanced", values: [13, 13, 12, 12, 11, 11] },
  { id: "focused", label: "One strength", values: [15, 14, 12, 11, 10, 10] },
  { id: "specialist", label: "Specialist", values: [17, 14, 13, 10, 10, 8] },
];

export const STAT_METHODS = [
  { id: "buy", label: "Point buy", desc: `Spend ${STAT_POOL} points across the six stats, ${STAT_MIN}–${STAT_MAX} each.` },
  { id: "roll", label: "Roll 4d6, drop lowest", desc: "Roll six results, then assign them to stats as you like." },
  { id: "array", label: "Preset array", desc: "Pick one of three fixed sets and assign the numbers as you like." },
];

// Descriptive words for the Distinguishing Features column, by score band.
// Approximations of the Handbook table — shown as guidance, not written to the sheet.
const STAT_DESCRIPTORS = {
  str: [[3, "Feeble"], [5, "Weak"], [9, "Average"], [13, "Muscular"], [17, "Huge"]],
  con: [[3, "Sickly"], [5, "Unhealthy"], [9, "Average"], [13, "Athletic"], [17, "Robust"]],
  dex: [[3, "Clumsy"], [5, "Awkward"], [9, "Average"], [13, "Nimble"], [17, "Graceful"]],
  int: [[3, "Slow"], [5, "Dull"], [9, "Average"], [13, "Bright"], [17, "Genius"]],
  pow: [[3, "Spineless"], [5, "Timid"], [9, "Average"], [13, "Strong-willed"], [17, "Indomitable"]],
  cha: [[3, "Repellent"], [5, "Awkward"], [9, "Average"], [13, "Charming"], [17, "Magnetic"]],
};

export function describeStat(key, score) {
  const n = Number(score);
  if (!Number.isFinite(n)) return "";
  let word = "";
  for (const [floor, label] of STAT_DESCRIPTORS[key] || []) if (n >= floor) word = label;
  return word;
}

export function statTotal(stats) {
  return STAT_KEYS.reduce((sum, k) => sum + (Number(stats[k]) || 0), 0);
}

/** 4d6, drop the lowest die. Returns the dice so the UI can show what was dropped. */
export function rollStat() {
  const dice = [rollDie(6), rollDie(6), rollDie(6), rollDie(6)];
  let dropped = 0;
  for (let i = 1; i < dice.length; i++) if (dice[i] < dice[dropped]) dropped = i;
  const total = dice.reduce((a, b) => a + b, 0) - dice[dropped];
  return { dice, dropped, total };
}

export function rollStatSet() {
  return Array.from({ length: 6 }, rollStat);
}

// ─── Skills ───

export const LANGUAGE_SKILL = "Foreign Language";
export const SPEC_SKILLS = DEFAULT_SKILLS.filter((s) => s.hasSpec).map((s) => s.name);

// Bonus skills: eight picks at +20% each, nothing above 80% at creation (verify cap).
export const BONUS_SKILL_COUNT = 8;
export const BONUS_SKILL_AMOUNT = 20;
export const SKILL_CAP = 80;

/**
 * "Craft (Electrician) 30" → { name, value, spec, anySpec, specHint, isLanguage, needsInput }
 * See professions.js for the syntax.
 */
export function parseGrant(text) {
  const m = /^(.+?)(?:\s*\(([^)]*)\))?\s+(\d+)$/.exec(String(text).trim());
  if (!m) throw new Error(`Unparseable skill grant: "${text}"`);
  const name = m[1].trim();
  const inner = m[2];
  const value = Number(m[3]);
  let spec = null;
  let anySpec = false;
  let specHint = "";
  if (inner != null) {
    if (/^any\b/i.test(inner)) {
      anySpec = true;
      specHint = inner.replace(/^any:?\s*/i, "").trim();
    } else {
      spec = inner.trim();
    }
  }
  const isLanguage = name === LANGUAGE_SKILL;
  return { text, name, value, spec, anySpec, specHint, isLanguage, needsInput: anySpec || isLanguage };
}

/** Label for a grant as the sheet would show it, e.g. "Craft (Electrician)". */
export function grantLabel(g) {
  if (g.isLanguage) return g.spec ? `${LANGUAGE_SKILL} (${g.spec})` : LANGUAGE_SKILL;
  if (g.spec) return `${g.name} (${g.spec})`;
  if (g.anySpec) return `${g.name} (${g.specHint || "any"})`;
  return g.name;
}

const parsedCache = new Map();

/** Profession with its grant strings parsed. Returns null for an unknown id. */
export function getProfession(id) {
  if (parsedCache.has(id)) return parsedCache.get(id);
  const raw = PROFESSIONS.find((p) => p.id === id);
  if (!raw) return null;
  const parsed = {
    ...raw,
    fixed: raw.skills.map((s, i) => ({ ...parseGrant(s), key: `fixed:${i}` })),
    choose: raw.choose
      ? { count: raw.choose.count, options: raw.choose.options.map((s, i) => ({ ...parseGrant(s), key: `choice:${i}` })) }
      : null,
  };
  parsedCache.set(id, parsed);
  return parsed;
}

/**
 * The grants a profession actually confers given the player's choices.
 *   choiceKeys  keys of the chosen options, e.g. ["choice:0", "choice:3"]
 *   specs       { [grantKey]: "Biology" } for grants that need a name
 */
export function resolveGrants(professionId, choiceKeys = [], specs = {}) {
  const prof = getProfession(professionId);
  if (!prof) return [];
  const picked = [...prof.fixed];
  if (prof.choose) {
    for (const opt of prof.choose.options) if (choiceKeys.includes(opt.key)) picked.push(opt);
  }
  return picked.map((g) => (g.needsInput ? { ...g, spec: (specs[g.key] || "").trim() || null } : g));
}

function baseSkillRows() {
  return DEFAULT_SKILLS.map((s) => ({ ...s, value: s.base, failed: false }));
}

/**
 * Apply grants to a fresh skill list.
 *
 * A sheet has one row per skill, so the first grant for a specialised skill
 * takes the row and any further specialisations overflow into Foreign
 * Languages & Other Skills — the same convention the assessment wizard uses.
 * Overflow rows carry the grant `key` so bonus picks can reference them
 * stably; strip it before writing to the character.
 */
export function applyGrants(grants) {
  const skills = baseSkillRows();
  const otherSkills = [];
  const taken = new Set();
  for (const g of grants) {
    if (g.isLanguage) {
      otherSkills.push({ name: grantLabel(g), value: g.value, failed: false, key: g.key });
      continue;
    }
    const row = skills.find((s) => s.name === g.name);
    if (!row) throw new Error(`Profession data names an unknown skill: "${g.name}"`);
    if (row.name === "Unnatural") continue; // only ever earned in play
    if (!taken.has(g.name)) {
      taken.add(g.name);
      row.value = Math.max(row.value, g.value);
      if (row.hasSpec && g.spec) row.spec = g.spec;
    } else if (row.hasSpec && g.spec && g.spec !== row.spec) {
      otherSkills.push({ name: `${g.name} (${g.spec})`, value: g.value, failed: false, key: g.key });
    } else {
      row.value = Math.max(row.value, g.value);
    }
  }
  return { skills, otherSkills };
}

/**
 * Bonus picks, one of:
 *   { kind: "skill", name, spec? }   a standard skill row (spec only if the row has none yet)
 *   { kind: "other", key }           an overflow/language row created by the profession
 *   { kind: "new", skill, spec }     a fresh language or specialisation, starting at 0
 */
export function applyBonus({ skills, otherSkills }, picks) {
  const s = skills.map((r) => ({ ...r }));
  const o = otherSkills.map((r) => ({ ...r }));
  for (const p of picks) {
    if (p.kind === "skill") {
      const row = s.find((r) => r.name === p.name);
      if (!row) continue;
      row.value = Math.min(SKILL_CAP, (Number(row.value) || 0) + BONUS_SKILL_AMOUNT);
      if (row.hasSpec && !row.spec && p.spec) row.spec = p.spec.trim();
    } else if (p.kind === "other") {
      const row = o.find((r) => r.key === p.key);
      if (!row) continue;
      row.value = Math.min(SKILL_CAP, (Number(row.value) || 0) + BONUS_SKILL_AMOUNT);
    } else if (p.kind === "new") {
      const spec = (p.spec || "").trim();
      const name = p.skill === LANGUAGE_SKILL
        ? (spec ? `${LANGUAGE_SKILL} (${spec})` : LANGUAGE_SKILL)
        : (spec ? `${p.skill} (${spec})` : p.skill);
      o.push({ name, value: BONUS_SKILL_AMOUNT, failed: false });
    }
  }
  return { skills: s, otherSkills: o };
}

/** Picks that still point at something real (choices can change after picking). */
export function validBonusPicks(picks, otherSkills) {
  return picks.filter((p) => p.kind !== "other" || otherSkills.some((r) => r.key === p.key));
}

// ─── Assembly ───

/**
 * Build the finished character from wizard state.
 *   identity      { lastName, firstName, middleInitial, profession, employer, nationality, sex, age, dob, education }
 *   stats         { str, con, dex, int, pow, cha }
 *   professionId  string
 *   choiceKeys    string[]
 *   specs         { [grantKey]: string }
 *   bonusPicks    see applyBonus
 *   bonds         [{ name }]
 *   motivations   string
 */
export function buildCharacterFromWizard({
  identity = {}, stats, professionId = "custom", choiceKeys = [], specs = {},
  bonusPicks = [], bonds = [], motivations = "",
}) {
  const base = createNewCharacter();
  const prof = getProfession(professionId);

  base.personal = {
    ...base.personal,
    lastName: identity.lastName || "",
    firstName: identity.firstName || "",
    middleInitial: identity.middleInitial || "",
    profession: identity.profession || (prof && prof.id !== "custom" ? prof.label : ""),
    employer: identity.employer || "",
    nationality: identity.nationality || "",
    sex: identity.sex || "",
    age: identity.age || "",
    dob: identity.dob || "",
    education: identity.education || "",
  };

  base.stats = {};
  for (const k of STAT_KEYS) base.stats[k] = { score: Number(stats[k]) || 0, features: "" };

  const hpMax = calcHpMax(stats.str, stats.con);
  const wpMax = calcWpMax(stats.pow);
  const sanMax = calcSanMax(stats.pow, 0);
  const bp = sanMax - (Number(stats.pow) || 0);
  base.derived = {
    hp: { max: hpMax, current: hpMax },
    wp: { max: wpMax, current: wpMax },
    san: { max: sanMax, current: sanMax },
    bp: { max: bp, current: bp },
  };

  const granted = applyGrants(resolveGrants(professionId, choiceKeys, specs));
  const picks = validBonusPicks(bonusPicks, granted.otherSkills);
  const { skills, otherSkills } = applyBonus(granted, picks);
  base.skills = skills;
  const others = otherSkills.map(({ name, value, failed }) => ({ name, value, failed }));
  while (others.length < 6) others.push({ name: "", value: "", failed: false });
  base.otherSkills = others;

  const cha = Number(stats.cha) || 0;
  base.bonds = bonds
    .filter((b) => b.name && b.name.trim())
    .map((b) => ({ name: b.name.trim(), score: cha, scoreMax: cha }));
  while (base.bonds.length < 5) base.bonds.push({ name: "", score: "", scoreMax: null });

  base.motivations = motivations || "";
  return base;
}

// ─── Wizard state helpers (pure, so the Node check script can cover them) ───

export function initialStatState() {
  return {
    method: "buy",
    buy: { str: 10, con: 10, dex: 10, int: 10, pow: 10, cha: 10 },
    rolled: null, // [{ dice, dropped, total }] × 6 once rolled
    arrayId: null,
    assign: { str: null, con: null, dex: null, int: null, pow: null, cha: null },
  };
}

/** The six numbers available to assign for the roll/array methods, or null. */
export function poolValues(stat) {
  if (stat.method === "roll") return stat.rolled ? stat.rolled.map((r) => r.total) : null;
  if (stat.method === "array") {
    const a = STAT_ARRAYS.find((x) => x.id === stat.arrayId);
    return a ? a.values : null;
  }
  return null;
}

/** { str … cha } as numbers, or null while incomplete. */
export function resolveStats(stat) {
  const out = {};
  if (stat.method === "buy") {
    for (const k of STAT_KEYS) {
      const raw = stat.buy[k];
      if (raw === "" || raw == null) return null;
      const n = Number(raw);
      if (!Number.isInteger(n)) return null;
      out[k] = n;
    }
    return out;
  }
  const values = poolValues(stat);
  if (!values) return null;
  for (const k of STAT_KEYS) {
    const i = stat.assign[k];
    if (i == null || values[i] == null) return null;
    out[k] = values[i];
  }
  return out;
}

export function statsValid(stat) {
  const s = resolveStats(stat);
  if (!s) return false;
  if (stat.method !== "buy") return true;
  return statTotal(s) === STAT_POOL && STAT_KEYS.every((k) => s[k] >= STAT_MIN && s[k] <= STAT_MAX);
}

export function professionValid(professionId, choiceKeys = [], specs = {}) {
  const prof = getProfession(professionId);
  if (!prof) return false;
  if (prof.choose && choiceKeys.length !== prof.choose.count) return false;
  return resolveGrants(professionId, choiceKeys, specs).every((g) => !g.needsInput || g.spec);
}
