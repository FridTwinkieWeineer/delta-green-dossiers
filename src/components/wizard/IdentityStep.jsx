import { Hint, Warn } from "./shared.jsx";

function Text({ label, value, onChange, autoFocus }) {
  return (
    <div style={{ minWidth: 0 }}>
      <label className="label">{label}</label>
      <input className="field-line" autoFocus={autoFocus} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

export default function IdentityStep({ identity, onField, onName, isMobile }) {
  const valid = identity.firstName.trim().length > 0 || identity.lastName.trim().length > 0;
  return (
    <div className="col" style={{ gap: 14 }}>
      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr 56px" : "1fr 1fr 70px", gap: 12 }}>
        <Text label="Last Name" autoFocus value={identity.lastName} onChange={(v) => onName("lastName", v)} />
        <Text label="First Name" value={identity.firstName} onChange={(v) => onName("firstName", v)} />
        <Text label="M.I." value={identity.middleInitial} onChange={(v) => onField("middleInitial", v)} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Text label="Profession (Rank if applicable)" value={identity.profession} onChange={(v) => onField("profession", v)} />
        <Text label="Employer" value={identity.employer} onChange={(v) => onField("employer", v)} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "1fr 80px 80px 150px", gap: 12 }}>
        <Text label="Nationality" value={identity.nationality} onChange={(v) => onField("nationality", v)} />
        <Text label="Sex" value={identity.sex} onChange={(v) => onField("sex", v)} />
        <Text label="Age" value={identity.age} onChange={(v) => onField("age", v)} />
        <Text label="Date of Birth" value={identity.dob} onChange={(v) => onField("dob", v)} />
      </div>
      <div>
        <label className="label">Education & Occupational History</label>
        <textarea className="field-box" rows={3} value={identity.education} onChange={(e) => onField("education", e.target.value)} />
      </div>
      {!valid && <Warn>At least a first or last name is required.</Warn>}
      <Hint>
        Profession here is the title on the file — “FBI Special Agent”, “Staff Sergeant, USMC”.
        The skill package is picked on step 3; leave this blank and it fills in from the package.
      </Hint>
    </div>
  );
}
