// Small presentational pieces shared by the wizard steps. Components only —
// rules and helpers live in utils/characterCreation.js.

export function Choice({ selected, disabled, onClick, children, style }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      style={{
        textAlign: "left", padding: "9px 12px", width: "100%",
        cursor: disabled ? "not-allowed" : "pointer",
        border: `1px solid ${selected ? "var(--ink)" : "var(--line-2)"}`,
        background: selected ? "var(--ink)" : "transparent",
        color: selected ? "var(--paper)" : "var(--ink-2)",
        opacity: disabled ? 0.45 : 1,
        fontFamily: "var(--font-sans)", fontSize: 13, lineHeight: 1.35,
        ...style,
      }}
    >
      {children}
    </button>
  );
}

export function Chip({ selected, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        padding: "6px 11px", cursor: "pointer", fontSize: 12,
        fontFamily: "var(--font-sans)",
        border: `1px solid ${selected ? "var(--ink)" : "var(--line-2)"}`,
        background: selected ? "var(--ink)" : "transparent",
        color: selected ? "var(--paper)" : "var(--ink-2)",
      }}
    >
      {children}
    </button>
  );
}

export function Hint({ children, style }) {
  return (
    <div className="label" style={{ fontStyle: "italic", textTransform: "none", letterSpacing: 0, lineHeight: 1.6, ...style }}>
      {children}
    </div>
  );
}

export function Warn({ children }) {
  return <div className="label" style={{ color: "var(--redact)", fontStyle: "italic" }}>{children}</div>;
}

export function Mono({ children, style }) {
  return <span style={{ fontFamily: "var(--font-mono)", ...style }}>{children}</span>;
}

export function Panel({ title, right, children, style }) {
  return (
    <div style={{ border: "1px solid var(--line-2)", padding: "12px 14px", ...style }}>
      {(title || right) && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10, marginBottom: 10 }}>
          <span className="label-lg">{title}</span>
          {right && <span className="label" style={{ fontFamily: "var(--font-mono)" }}>{right}</span>}
        </div>
      )}
      {children}
    </div>
  );
}

export function Tile({ label, value, sub }) {
  return (
    <div style={{ textAlign: "center", border: "1px solid var(--line-2)", padding: 8, minWidth: 0 }}>
      <div className="label">{label}</div>
      <div style={{ fontFamily: "var(--font-mono)", fontSize: 18, fontWeight: 700, color: "var(--ink)" }}>{value}</div>
      {sub ? <div className="label" style={{ textTransform: "none", letterSpacing: 0, fontSize: 9 }}>{sub}</div> : null}
    </div>
  );
}
