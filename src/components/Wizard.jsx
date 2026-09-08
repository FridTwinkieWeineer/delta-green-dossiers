import { useMemo, useState } from "react";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { CODE_PHRASE } from "../data/realAgentQuestions";
import RealAgentWizard from "./RealAgentWizard.jsx";
import {
  BONUS_SKILL_COUNT, getProfession, resolveGrants, applyGrants, applyBonus, validBonusPicks,
  initialStatState, resolveStats, statsValid, professionValid, buildCharacterFromWizard,
} from "../utils/characterCreation";
import IdentityStep from "./wizard/IdentityStep.jsx";
import StatsStep from "./wizard/StatsStep.jsx";
import ProfessionStep from "./wizard/ProfessionStep.jsx";
import BonusSkillsStep from "./wizard/BonusSkillsStep.jsx";
import BondsStep from "./wizard/BondsStep.jsx";
import ReviewStep from "./wizard/ReviewStep.jsx";

// Typing the code phrase into either name field swaps in the assessment that
// builds a dossier from the player rather than from the Handbook rules.
const isCodePhrase = (v) => v.trim().replace(/\s+/g, " ").toUpperCase() === CODE_PHRASE;

// Agent's Handbook order: who they are, the numbers, what they do, what
// they picked up along the way, who they would lie for, then sign off.
const STEPS = ["Identity", "Statistics", "Profession", "Skills", "Bonds", "Review"];

const EMPTY_IDENTITY = {
  lastName: "", firstName: "", middleInitial: "", profession: "", employer: "",
  nationality: "", sex: "", age: "", dob: "", education: "",
};
const DEFAULT_BONDS = 3;

export default function Wizard({ onCancel, onCreated, onCommit }) {
  const isMobile = useMediaQuery("(max-width: 700px)");
  const [step, setStep] = useState(0);
  const [secret, setSecret] = useState(false);
  const [identity, setIdentity] = useState(EMPTY_IDENTITY);
  const [stat, setStat] = useState(initialStatState);
  const [professionId, setProfessionId] = useState(null);
  const [choiceKeys, setChoiceKeys] = useState([]);
  const [specs, setSpecs] = useState({});
  const [bonusPicks, setBonusPicks] = useState([]);
  const [bonds, setBonds] = useState(() => Array.from({ length: 5 }, () => ({ name: "" })));
  const [motivations, setMotivations] = useState("");

  const stats = useMemo(() => resolveStats(stat), [stat]);
  const profession = professionId ? getProfession(professionId) : null;
  const bondsCount = profession ? profession.bonds : DEFAULT_BONDS;
  const granted = useMemo(
    () => applyGrants(resolveGrants(professionId, choiceKeys, specs)),
    [professionId, choiceKeys, specs],
  );
  const finalSkills = useMemo(
    () => applyBonus(granted, validBonusPicks(bonusPicks, granted.otherSkills)),
    [granted, bonusPicks],
  );

  const setField = (field, value) => setIdentity((s) => ({ ...s, [field]: value }));
  // Clears the field and hands off, so the phrase never lands in the dossier.
  const setName = (field, value) => {
    if (isCodePhrase(value)) {
      setIdentity((s) => ({ ...s, [field]: "" }));
      setSecret(true);
      return;
    }
    setField(field, value);
  };
  const selectProfession = (id) => {
    if (id === professionId) return;
    setProfessionId(id);
    setChoiceKeys([]);
    setSpecs({});
    setBonusPicks([]);
  };
  const toggleChoice = (key) => setChoiceKeys((keys) => {
    if (keys.includes(key)) return keys.filter((k) => k !== key);
    const limit = profession && profession.choose ? profession.choose.count : 0;
    return keys.length < limit ? [...keys, key] : keys;
  });
  const setSpec = (key, value) => setSpecs((s) => ({ ...s, [key]: value }));
  const setBond = (i, name) => setBonds((b) => b.map((x, idx) => (idx === i ? { name } : x)));

  const canAdvance = () => {
    if (step === 0) return identity.firstName.trim().length > 0 || identity.lastName.trim().length > 0;
    if (step === 1) return statsValid(stat);
    if (step === 2) return professionValid(professionId, choiceKeys, specs);
    if (step === 3) return validBonusPicks(bonusPicks, granted.otherSkills).length === BONUS_SKILL_COUNT;
    return true;
  };

  const finalize = () => {
    const c = buildCharacterFromWizard({
      identity, stats, professionId, choiceKeys, specs, bonusPicks,
      bonds: bonds.slice(0, bondsCount), motivations,
    });
    onCommit(c);
    onCreated(c.id);
  };

  if (secret) {
    return <RealAgentWizard onCancel={onCancel} onCreated={onCreated} onCommit={onCommit} />;
  }

  return (
    <div style={{ flex: 1, overflowY: "auto" }}>
      <div style={{ maxWidth: 860, margin: "0 auto", padding: isMobile ? "20px 14px 80px" : "32px 28px 80px" }}>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 12 }}>
          <div>
            <div className="label-lg" style={{ color: "var(--redact)", marginBottom: 6 }}>// AGENT INDUCTION</div>
            <h1 className="heading" style={{ fontSize: 26, margin: 0, letterSpacing: "0.12em" }}>NEW DOSSIER</h1>
          </div>
          <button type="button" className="btn btn-sm btn-ghost" onClick={onCancel}>← CANCEL</button>
        </div>

        <div style={{ display: "flex", gap: 4, margin: "16px 0 24px" }}>
          {STEPS.map((s, i) => (
            <div key={s} style={{ flex: 1, textAlign: "center", minWidth: 0 }}>
              <div style={{ height: 4, background: i <= step ? "var(--ink)" : "var(--line-2)", marginBottom: 6 }} />
              <div className="label" style={{ color: i === step ? "var(--ink)" : "var(--ink-3)", whiteSpace: "nowrap" }}>
                {isMobile ? i + 1 : `${i + 1}. ${s.toUpperCase()}`}
              </div>
            </div>
          ))}
        </div>
        {isMobile && (
          <div className="label" style={{ color: "var(--ink)", margin: "-12px 0 20px" }}>
            STEP {step + 1} OF {STEPS.length} · {STEPS[step].toUpperCase()}
          </div>
        )}

        {step === 0 && <IdentityStep identity={identity} onField={setField} onName={setName} isMobile={isMobile} />}
        {step === 1 && <StatsStep stat={stat} onChange={setStat} isMobile={isMobile} />}
        {step === 2 && (
          <ProfessionStep professionId={professionId} onSelect={selectProfession} choiceKeys={choiceKeys}
            onToggleChoice={toggleChoice} specs={specs} onSpec={setSpec} isMobile={isMobile} />
        )}
        {step === 3 && <BonusSkillsStep granted={granted} picks={bonusPicks} onChange={setBonusPicks} />}
        {step === 4 && (
          <BondsStep count={bondsCount} bonds={bonds} onBond={setBond} cha={stats ? stats.cha : "—"}
            motivations={motivations} onMotivations={setMotivations}
            professionLabel={profession ? profession.label : "default"} />
        )}
        {step === 5 && stats && (
          <ReviewStep identity={identity} stats={stats} profession={profession} bonds={bonds.slice(0, bondsCount)}
            skills={finalSkills.skills} otherSkills={finalSkills.otherSkills} motivations={motivations} isMobile={isMobile} />
        )}

        <div style={{ display: "flex", gap: 10, justifyContent: "space-between", marginTop: 28, paddingTop: 18, borderTop: "1px dashed var(--line-2)" }}>
          <button type="button" className="btn" onClick={() => (step === 0 ? onCancel() : setStep((s) => s - 1))}>
            {step === 0 ? "← CANCEL" : "← BACK"}
          </button>
          {step < STEPS.length - 1 ? (
            <button type="button" className="btn btn-primary" disabled={!canAdvance()} onClick={() => setStep((s) => s + 1)}>
              NEXT →
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={finalize}>COMMISSION AGENT</button>
          )}
        </div>
      </div>
    </div>
  );
}
