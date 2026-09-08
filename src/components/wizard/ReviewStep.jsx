import { STAT_INFO, describeStat, statTotal } from "../../utils/characterCreation";
import { calcHpMax, calcWpMax, calcSanMax } from "../../utils/statDerivation";
import { Hint, Panel, Tile, Mono } from "./shared.jsx";

function SkillLine({ name, value }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 10, fontSize: 13, padding: "3px 0", borderBottom: "1px dashed var(--line-soft)" }}>
      <span>{name}</span>
      <Mono style={{ fontWeight: 700 }}>{value}%</Mono>
    </div>
  );
}

export default function ReviewStep({ identity, stats, profession, bonds, skills, otherSkills, motivations, isMobile }) {
  const name = [identity.firstName, identity.middleInitial ? `${identity.middleInitial}.` : "", identity.lastName]
    .filter(Boolean).join(" ").trim();
  const title = identity.profession || (profession && profession.id !== "custom" ? profession.label : "");
  const sanMax = calcSanMax(stats.pow, 0);
  const raised = skills
    .filter((s) => s.name !== "Unnatural" && ((Number(s.value) || 0) > s.base || s.spec))
    .sort((a, b) => (Number(b.value) || 0) - (Number(a.value) || 0));
  const others = otherSkills.filter((o) => o.name);
  const named = bonds.filter((b) => b.name && b.name.trim());

  return (
    <div className="col" style={{ gap: 14 }}>
      <div className="label-lg">— REVIEW —</div>

      <div style={{ border: "1px solid var(--line-2)", padding: "14px 16px" }}>
        <div className="handwritten" style={{ fontSize: 20, letterSpacing: 1 }}>{name || "(UNNAMED)"}</div>
        <Hint style={{ marginTop: 2 }}>{title || "No profession"} · {identity.nationality || "—"} · AGE {identity.age || "—"}</Hint>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "repeat(3, 1fr)" : "repeat(6, 1fr)", gap: 8 }}>
        {STAT_INFO.map((s) => (
          <Tile key={s.key} label={s.key.toUpperCase()} value={stats[s.key]} sub={describeStat(s.key, stats[s.key])} />
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
        <Tile label="HP" value={calcHpMax(stats.str, stats.con)} />
        <Tile label="WP" value={calcWpMax(stats.pow)} />
        <Tile label="SAN" value={sanMax} />
        <Tile label="BP" value={sanMax - (Number(stats.pow) || 0)} />
      </div>

      <Panel title="SKILLS" right={profession ? profession.label.toUpperCase() : ""}>
        {raised.length + others.length === 0 ? <Hint>Base values only.</Hint> : (
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", columnGap: 24, rowGap: 2 }}>
            {raised.map((s) => <SkillLine key={s.name} name={`${s.name}${s.spec ? ` (${s.spec})` : ""}`} value={s.value} />)}
            {others.map((o, i) => <SkillLine key={`o${i}`} name={o.name} value={o.value} />)}
          </div>
        )}
      </Panel>

      <Panel title="BONDS" right={`${named.length} / ${bonds.length}`}>
        {named.length === 0 ? <Hint>None named yet. Fill them in on the sheet.</Hint> : named.map((b, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px dashed var(--line-soft)" }}>
            <span style={{ fontFamily: "var(--font-hand)", fontSize: 14 }}>{b.name}</span>
            <span className="label" style={{ fontFamily: "var(--font-mono)" }}>{stats.cha} / {stats.cha}</span>
          </div>
        ))}
      </Panel>

      {motivations && (
        <Panel title="MOTIVATIONS">
          <div style={{ fontFamily: "var(--font-hand)", fontSize: 14, whiteSpace: "pre-wrap" }}>{motivations}</div>
        </Panel>
      )}

      <Hint>Stat total {statTotal(stats)}. Everything here can still be edited on the sheet after commissioning.</Hint>
    </div>
  );
}
