import {
  STAT_INFO, STAT_KEYS, STAT_POOL, STAT_MIN, STAT_MAX, STAT_ARRAYS, STAT_METHODS,
  describeStat, rollStatSet, statTotal, poolValues, statsValid, initialStatState,
} from "../../utils/characterCreation";
import { Choice, Hint, Warn, Mono } from "./shared.jsx";

function StatRow({ info, score, children }) {
  const word = score === "" || score == null ? "" : describeStat(info.key, score);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", border: "1px solid var(--line-2)" }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="handwritten" style={{ fontSize: 14, letterSpacing: 1 }}>{info.label}</div>
        <div className="label" style={{ fontStyle: "italic", textTransform: "none", letterSpacing: 0 }}>{word || info.desc}</div>
      </div>
      {children}
    </div>
  );
}

export default function StatsStep({ stat, onChange, isMobile }) {
  const patch = (p) => onChange({ ...stat, ...p });
  const values = poolValues(stat);
  const valid = statsValid(stat);
  const blankAssign = initialStatState().assign;

  // Point buy — free typing, clamp on blur so "15" does not become 3 then 18.
  const buyTotal = statTotal(stat.buy);
  const setBuy = (k, raw) => patch({ buy: { ...stat.buy, [k]: raw } });
  const clampBuy = (k) => {
    const n = Number(stat.buy[k]);
    const v = stat.buy[k] === "" || !Number.isFinite(n) ? STAT_MIN : Math.max(STAT_MIN, Math.min(STAT_MAX, Math.round(n)));
    setBuy(k, v);
  };
  const bump = (k, d) => setBuy(k, Math.max(STAT_MIN, Math.min(STAT_MAX, (Number(stat.buy[k]) || STAT_MIN) + d)));

  // Roll / array — assign pool indices to stats; choosing a taken value swaps.
  const assign = (k, raw) => {
    const idx = raw === "" ? null : Number(raw);
    const next = { ...stat.assign };
    if (idx != null) for (const o of STAT_KEYS) if (o !== k && next[o] === idx) next[o] = stat.assign[k];
    next[k] = idx;
    patch({ assign: next });
  };
  const owner = (idx) => STAT_KEYS.find((k) => stat.assign[k] === idx);
  const assignInOrder = () => {
    const a = {};
    STAT_KEYS.forEach((k, i) => { a[k] = i; });
    patch({ assign: a });
  };

  return (
    <div className="col" style={{ gap: 14 }}>
      <div>
        <div className="label" style={{ marginBottom: 6 }}>METHOD</div>
        <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)", gap: 6 }}>
          {STAT_METHODS.map((m) => (
            <Choice key={m.id} selected={stat.method === m.id} onClick={() => patch({ method: m.id })}>
              <strong>{m.label}</strong>
              <div style={{ fontSize: 12, opacity: 0.85, marginTop: 2 }}>{m.desc}</div>
            </Choice>
          ))}
        </div>
      </div>

      {stat.method === "buy" && (
        <>
          <div style={{ padding: "10px 14px", border: "1px solid var(--line-2)", display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
            <span className="label">POINT POOL</span>
            <Mono style={{ fontSize: 15, fontWeight: 700, color: valid ? "var(--ok)" : "var(--redact)" }}>{buyTotal} / {STAT_POOL}</Mono>
            <span className="label" style={{ fontStyle: "italic" }}>
              {buyTotal === STAT_POOL ? "all spent" : buyTotal < STAT_POOL ? `${STAT_POOL - buyTotal} left` : `${buyTotal - STAT_POOL} over`} · each stat {STAT_MIN}–{STAT_MAX}
            </span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 10 }}>
            {STAT_INFO.map((s) => (
              <StatRow key={s.key} info={s} score={stat.buy[s.key]}>
                <button type="button" className="btn btn-tiny" aria-label={`Decrease ${s.label}`} onClick={() => bump(s.key, -1)}>−</button>
                <input type="number" min={STAT_MIN} max={STAT_MAX} className="field-num" style={{ width: 56, textAlign: "center" }}
                  value={stat.buy[s.key]} onChange={(e) => setBuy(s.key, e.target.value)} onBlur={() => clampBuy(s.key)} />
                <button type="button" className="btn btn-tiny" aria-label={`Increase ${s.label}`} onClick={() => bump(s.key, +1)}>+</button>
              </StatRow>
            ))}
          </div>
          {!valid && <Warn>Spend exactly {STAT_POOL} points, {STAT_MIN}–{STAT_MAX} per stat, to continue.</Warn>}
        </>
      )}

      {stat.method === "roll" && (
        <div className="col" style={{ gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
            <button type="button" className="btn btn-primary" onClick={() => patch({ rolled: rollStatSet(), assign: blankAssign })}>
              {stat.rolled ? "ROLL AGAIN" : "ROLL 4D6 × 6"}
            </button>
            <Hint>Four dice per set; the lowest is struck out.</Hint>
          </div>
          {stat.rolled && (
            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "repeat(3, 1fr)" : "repeat(6, 1fr)", gap: 8 }}>
              {stat.rolled.map((r, i) => (
                <div key={i} style={{ border: "1px solid var(--line-2)", padding: 8, textAlign: "center" }}>
                  <Mono style={{ fontSize: 11, color: "var(--ink-3)" }}>
                    {r.dice.map((d, j) => (
                      <span key={j} style={j === r.dropped ? { textDecoration: "line-through", opacity: 0.5 } : undefined}>
                        {d}{j < r.dice.length - 1 ? " " : ""}
                      </span>
                    ))}
                  </Mono>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: 18, fontWeight: 700, color: "var(--ink)" }}>{r.total}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {stat.method === "array" && (
        <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)", gap: 6 }}>
          {STAT_ARRAYS.map((a) => (
            <Choice key={a.id} selected={stat.arrayId === a.id} onClick={() => patch({ arrayId: a.id, assign: blankAssign })}>
              <strong>{a.label}</strong>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 13, marginTop: 2 }}>{a.values.join(" · ")}</div>
            </Choice>
          ))}
        </div>
      )}

      {stat.method !== "buy" && values && (
        <div className="col" style={{ gap: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span className="label">ASSIGN TO STATS</span>
            <div style={{ display: "flex", gap: 6 }}>
              <button type="button" className="btn btn-sm" onClick={assignInOrder}>IN ORDER</button>
              <button type="button" className="btn btn-sm btn-ghost" onClick={() => patch({ assign: blankAssign })}>CLEAR</button>
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 10 }}>
            {STAT_INFO.map((s) => (
              <StatRow key={s.key} info={s} score={stat.assign[s.key] != null ? values[stat.assign[s.key]] : null}>
                <select className="field-line" style={{ width: 120 }} value={stat.assign[s.key] ?? ""} onChange={(e) => assign(s.key, e.target.value)}>
                  <option value="">—</option>
                  {values.map((v, i) => {
                    const o = owner(i);
                    return <option key={i} value={i}>{v}{o && o !== s.key ? ` (${o.toUpperCase()})` : ""}</option>;
                  })}
                </select>
              </StatRow>
            ))}
          </div>
          {!valid && <Warn>Assign all six values to continue. Picking a value another stat holds swaps them.</Warn>}
        </div>
      )}
    </div>
  );
}
