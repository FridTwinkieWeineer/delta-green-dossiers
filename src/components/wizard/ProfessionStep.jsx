import { useState } from "react";
import { PROFESSIONS } from "../../data/professions";
import { getProfession, grantLabel, LANGUAGE_SKILL } from "../../utils/characterCreation";
import { Choice, Hint, Panel, Mono, Warn } from "./shared.jsx";

function SpecInput({ g, value, onChange }) {
  const placeholder = g.isLanguage ? "which language?" : g.specHint || "which specialization?";
  return (
    <input className="field-line" style={{ width: "100%", boxSizing: "border-box", fontSize: 14, marginTop: 4 }}
      placeholder={placeholder} value={value || ""} onChange={(e) => onChange(e.target.value)} />
  );
}

function resolvedLabel(g, spec) {
  if (!g.needsInput || !spec) return grantLabel(g);
  return g.isLanguage ? `${LANGUAGE_SKILL} (${spec})` : `${g.name} (${spec})`;
}

function GrantLine({ g, spec, onSpec }) {
  return (
    <div style={{ padding: "6px 0", borderBottom: "1px dashed var(--line-soft)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, fontSize: 13, color: "var(--ink)" }}>
        <span>{resolvedLabel(g, spec)}</span>
        <Mono style={{ fontWeight: 700 }}>{g.value}%</Mono>
      </div>
      {g.needsInput && <SpecInput g={g} value={spec} onChange={onSpec} />}
    </div>
  );
}

export default function ProfessionStep({ professionId, onSelect, choiceKeys, onToggleChoice, specs, onSpec, isMobile }) {
  const prof = professionId ? getProfession(professionId) : null;
  // On a phone the full list pushes the package below the fold, so once a
  // profession is chosen the list collapses to that entry until reopened.
  const [listOpen, setListOpen] = useState(!professionId);
  const collapsed = isMobile && prof && !listOpen;
  const select = (id) => { onSelect(id); setListOpen(false); };
  const chooseFull = !!(prof && prof.choose && choiceKeys.length >= prof.choose.count);
  const active = prof
    ? [...prof.fixed, ...(prof.choose ? prof.choose.options.filter((o) => choiceKeys.includes(o.key)) : [])]
    : [];
  const missingSpec = active.some((g) => g.needsInput && !(specs[g.key] || "").trim());

  return (
    <div style={isMobile ? undefined : { display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1.15fr)", gap: 18, alignItems: "start" }}>
      <div className="col" style={{ gap: 3, marginBottom: isMobile ? 18 : 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 4 }}>
          <span className="label">PROFESSION</span>
          {collapsed && (
            <button type="button" className="btn btn-tiny btn-ghost" onClick={() => setListOpen(true)}>CHANGE</button>
          )}
        </div>
        {(collapsed ? [prof] : PROFESSIONS).map((p) => (
          <Choice key={p.id} selected={professionId === p.id} onClick={() => select(p.id)}>
            <strong>{p.label}</strong>
            <div style={{ fontSize: 12, opacity: 0.85, marginTop: 2 }}>{p.blurb}</div>
          </Choice>
        ))}
      </div>

      <div style={isMobile ? undefined : { position: "sticky", top: 0 }}>
        {!prof ? (
          <Panel title="SKILL PACKAGE"><Hint>Pick a profession to see the skills it grants.</Hint></Panel>
        ) : (
          <div className="col" style={{ gap: 12 }}>
            <Panel title="PROFESSIONAL SKILLS" right={`BONDS ${prof.bonds}`}>
              {prof.fixed.length === 0 && <Hint>No package. Skills come from the eight bonus picks on the next step.</Hint>}
              {prof.fixed.map((g) => <GrantLine key={g.key} g={g} spec={specs[g.key]} onSpec={(v) => onSpec(g.key, v)} />)}
            </Panel>

            {prof.choose && (
              <Panel title={`CHOOSE ${prof.choose.count}`} right={`${choiceKeys.length} / ${prof.choose.count}`}>
                <div className="col" style={{ gap: 4 }}>
                  {prof.choose.options.map((g) => {
                    const on = choiceKeys.includes(g.key);
                    return (
                      <div key={g.key}>
                        <Choice selected={on} disabled={!on && chooseFull} onClick={() => onToggleChoice(g.key)}>
                          <span style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                            <span>{resolvedLabel(g, on ? specs[g.key] : "")}</span>
                            <Mono style={{ fontWeight: 700 }}>{g.value}%</Mono>
                          </span>
                        </Choice>
                        {on && g.needsInput && <SpecInput g={g} value={specs[g.key]} onChange={(v) => onSpec(g.key, v)} />}
                      </div>
                    );
                  })}
                </div>
              </Panel>
            )}

            <Hint>
              Package values replace a skill's base. A second specialization of the same skill, and every
              language, is written to Foreign Languages &amp; Other Skills.
            </Hint>
            {prof.choose && choiceKeys.length !== prof.choose.count && <Warn>Choose {prof.choose.count} to continue.</Warn>}
            {missingSpec && <Warn>Name each language and specialization to continue.</Warn>}
          </div>
        )}
      </div>
    </div>
  );
}
