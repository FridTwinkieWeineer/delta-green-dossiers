import { useState } from "react";
import {
  BONUS_SKILL_COUNT, BONUS_SKILL_AMOUNT, SKILL_CAP, LANGUAGE_SKILL, SPEC_SKILLS, validBonusPicks,
} from "../../utils/characterCreation";
import { Choice, Chip, Hint, Panel, Mono, Warn } from "./shared.jsx";

const isCapped = (v) => (Number(v) || 0) + BONUS_SKILL_AMOUNT > SKILL_CAP;

function Delta({ from }) {
  const v = Number(from) || 0;
  return (
    <Mono style={{ whiteSpace: "nowrap" }}>
      {v} → {Math.min(SKILL_CAP, v + BONUS_SKILL_AMOUNT)}{isCapped(v) ? "*" : ""}
    </Mono>
  );
}

const newLabel = (p) => (p.skill === LANGUAGE_SKILL ? `${LANGUAGE_SKILL} (${p.spec})` : `${p.skill} (${p.spec})`);

export default function BonusSkillsStep({ granted, picks, onChange }) {
  // Picks that still point at something; choices made earlier can be undone.
  const valid = validBonusPicks(picks, granted.otherSkills);
  const count = valid.length;
  const full = count >= BONUS_SKILL_COUNT;
  const [newSkill, setNewSkill] = useState(LANGUAGE_SKILL);
  const [newSpec, setNewSpec] = useState("");

  const skillPick = (name) => valid.find((p) => p.kind === "skill" && p.name === name);
  const toggleSkill = (name) => {
    if (skillPick(name)) onChange(valid.filter((p) => !(p.kind === "skill" && p.name === name)));
    else if (!full) onChange([...valid, { kind: "skill", name }]);
  };
  const setSkillSpec = (name, spec) =>
    onChange(valid.map((p) => (p.kind === "skill" && p.name === name ? { ...p, spec } : p)));

  const hasOther = (key) => valid.some((p) => p.kind === "other" && p.key === key);
  const toggleOther = (key) => {
    if (hasOther(key)) onChange(valid.filter((p) => !(p.kind === "other" && p.key === key)));
    else if (!full) onChange([...valid, { kind: "other", key }]);
  };

  const addNew = () => {
    const spec = newSpec.trim();
    if (full || !spec) return;
    onChange([...valid, { kind: "new", skill: newSkill, spec }]);
    setNewSpec("");
  };
  const removeAt = (idx) => onChange(valid.filter((_, i) => i !== idx));

  const anyCapped = valid.some((p) => {
    if (p.kind === "skill") { const r = granted.skills.find((s) => s.name === p.name); return r && isCapped(r.value); }
    if (p.kind === "other") { const r = granted.otherSkills.find((s) => s.key === p.key); return r && isCapped(r.value); }
    return false;
  });

  return (
    <div className="col" style={{ gap: 14 }}>
      <div style={{ padding: "10px 14px", border: "1px solid var(--line-2)", display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
        <span className="label">BONUS SKILLS</span>
        <Mono style={{ fontSize: 15, fontWeight: 700, color: count === BONUS_SKILL_COUNT ? "var(--ok)" : "var(--redact)" }}>
          {count} / {BONUS_SKILL_COUNT}
        </Mono>
        <span className="label" style={{ fontStyle: "italic" }}>+{BONUS_SKILL_AMOUNT}% each · nothing above {SKILL_CAP}%</span>
      </div>
      <Hint>
        Eight picks: training, hobbies, and history the profession did not cover. Profession skills can be
        raised further; anything else starts from its base.
      </Hint>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(215px, 1fr))", gap: 6 }}>
        {granted.skills.filter((s) => s.name !== "Unnatural").map((s) => {
          const pick = skillPick(s.name);
          return (
            <div key={s.name}>
              <Choice selected={!!pick} disabled={!pick && full} onClick={() => toggleSkill(s.name)}>
                <span style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                  <span>{s.name}{s.spec ? ` (${s.spec})` : ""}</span>
                  <Delta from={s.value} />
                </span>
              </Choice>
              {pick && s.hasSpec && !s.spec && (
                <input className="field-line" style={{ width: "100%", boxSizing: "border-box", fontSize: 14, marginTop: 4 }}
                  placeholder="which specialization?" value={pick.spec || ""} onChange={(e) => setSkillSpec(s.name, e.target.value)} />
              )}
            </div>
          );
        })}
      </div>

      {granted.otherSkills.length > 0 && (
        <Panel title="LANGUAGES & EXTRA SPECIALIZATIONS FROM YOUR PROFESSION">
          <div className="col" style={{ gap: 4 }}>
            {granted.otherSkills.map((r) => (
              <Choice key={r.key} selected={hasOther(r.key)} disabled={!hasOther(r.key) && full} onClick={() => toggleOther(r.key)}>
                <span style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                  <span>{r.name}</span>
                  <Delta from={r.value} />
                </span>
              </Choice>
            ))}
          </div>
        </Panel>
      )}

      <Panel title="NEW LANGUAGE OR SPECIALIZATION">
        <Hint style={{ marginBottom: 8 }}>
          Something the profession did not cover. It starts at 0%, so the bonus makes it {BONUS_SKILL_AMOUNT}%.
        </Hint>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "flex-end" }}>
          <select className="field-line" style={{ width: 180 }} value={newSkill} onChange={(e) => setNewSkill(e.target.value)}>
            {[LANGUAGE_SKILL, ...SPEC_SKILLS].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
          <input className="field-line" style={{ flex: 1, minWidth: 140 }}
            placeholder={newSkill === LANGUAGE_SKILL ? "e.g. Spanish" : "e.g. Locksmithing"}
            value={newSpec} onChange={(e) => setNewSpec(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addNew(); } }} />
          <button type="button" className="btn btn-sm" disabled={full || !newSpec.trim()} onClick={addNew}>+ ADD</button>
        </div>
        {valid.some((p) => p.kind === "new") && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 10 }}>
            {valid.map((p, i) => (p.kind === "new"
              ? <Chip key={i} selected onClick={() => removeAt(i)}>{newLabel(p)} {BONUS_SKILL_AMOUNT}% ×</Chip>
              : null))}
          </div>
        )}
      </Panel>

      {anyCapped && <Hint>* Capped at {SKILL_CAP}% — part of that bonus is lost.</Hint>}
      {count !== BONUS_SKILL_COUNT && (
        <Warn>{count < BONUS_SKILL_COUNT ? `Choose ${BONUS_SKILL_COUNT - count} more to continue.` : "Too many picks."}</Warn>
      )}
    </div>
  );
}
