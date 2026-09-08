import { Hint, Mono } from "./shared.jsx";

export default function BondsStep({ count, bonds, onBond, cha, motivations, onMotivations, professionLabel }) {
  return (
    <div className="col" style={{ gap: 20 }}>
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10, marginBottom: 6 }}>
          <span className="label">BONDS</span>
          <span className="label" style={{ fontFamily: "var(--font-mono)" }}>{count} · {professionLabel}</span>
        </div>
        <Hint style={{ marginBottom: 10 }}>
          The people, groups, or places that hold this agent together. Each starts at your
          Charisma (<Mono>{cha}</Mono>). Name them now, or leave slots blank and fill them in on the sheet.
        </Hint>
        <div className="col" style={{ gap: 8 }}>
          {bonds.slice(0, count).map((b, i) => (
            <div key={i} style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <span className="label" style={{ width: 60, flexShrink: 0 }}>BOND {i + 1}</span>
              <input className="field-line" style={{ flex: 1, minWidth: 0 }} placeholder="e.g. Marline — mother"
                value={b.name} onChange={(e) => onBond(i, e.target.value)} />
              <span className="label" style={{ fontFamily: "var(--font-mono)", flexShrink: 0 }}>
                {b.name ? `${cha} / ${cha}` : "—"}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div>
        <label className="label">Motivations</label>
        <Hint style={{ marginBottom: 6 }}>
          What this agent believes in, wants, or cannot leave alone. A few lines is plenty.
        </Hint>
        <textarea className="field-box" rows={3} value={motivations} onChange={(e) => onMotivations(e.target.value)} />
      </div>
    </div>
  );
}
