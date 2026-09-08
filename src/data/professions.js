/**
 * Delta Green Agent's Handbook — profession packages.
 *
 * TRANSCRIBED FROM MEMORY. Verify every table against the Handbook before
 * trusting it; entries marked "verify" are the least certain.
 *
 * Grant syntax (one string per skill):
 *   "Alertness 50"                    plain skill at 50%
 *   "Craft (Electrician) 30"          fixed specialization
 *   "Science (any) 40"                player names the specialization
 *   "Military Science (any: Air or Sea) 50"  free choice with a hint
 *   "Foreign Language 50"             player names the language; written to
 *                                     Foreign Languages & Other Skills
 *
 * Values are absolute: they replace the skill's base, never add to it.
 * `choose` lists options the player picks `count` of, on top of `skills`.
 * `bonds` is the number of starting bonds the profession grants.
 */

export const PROFESSIONS = [
  {
    id: "anthropologist",
    label: "Anthropologist or Historian",
    blurb: "Academic field researcher. Languages, old records, and the cultures that keep them.",
    skills: [
      "Anthropology 50", "Archeology 40", "Bureaucracy 40", "Foreign Language 50",
      "Foreign Language 40", "History 60", "Occult 40", "Persuade 40",
    ],
    choose: null,
    bonds: 4,
  },
  {
    id: "computer-scientist",
    label: "Computer Scientist or Engineer",
    blurb: "Systems, hardware, code. The one who makes the box work, or makes it stop.",
    skills: [
      "Computer Science 60", "Craft (Electrician) 30", "Craft (Mechanic) 30",
      "Craft (Microelectronics) 40", "Science (Mathematics) 40", "SIGINT 40",
    ],
    // verify: count may be three rather than four.
    choose: {
      count: 4,
      options: [
        "Accounting 50", "Bureaucracy 50", "Craft (any) 40", "Foreign Language 40",
        "Heavy Machinery 50", "Law 40", "Science (any) 40",
      ],
    },
    bonds: 3,
  },
  {
    id: "federal-agent",
    label: "Federal Agent",
    blurb: "FBI, DEA, ATF, Marshals. Investigation, interviews, warrants, and a sidearm.",
    skills: [
      "Alertness 50", "Bureaucracy 40", "Criminology 50", "Drive 50", "Firearms 50",
      "Forensics 30", "HUMINT 60", "Law 30", "Persuade 50", "Search 50", "Unarmed Combat 60",
    ],
    choose: {
      count: 1,
      options: ["Accounting 60", "Computer Science 50", "Foreign Language 50", "Heavy Weapons 50", "Pharmacy 50"],
    },
    bonds: 3,
  },
  {
    id: "physician",
    label: "Physician",
    blurb: "MD or DO. Diagnosis, pharmacology, and the ability to keep someone alive.",
    skills: [
      "Bureaucracy 50", "First Aid 60", "Medicine 60", "Persuade 40", "Pharmacy 50",
      "Science (Biology) 60", "Search 40",
    ],
    choose: {
      count: 2,
      options: ["Forensics 50", "Psychotherapy 60", "Science (any) 50", "Surgery 50"],
    },
    bonds: 3,
  },
  {
    id: "scientist",
    label: "Scientist",
    blurb: "Lab or field researcher. Three sciences deep, with the paperwork to match.",
    skills: [
      "Bureaucracy 40", "Computer Science 40", "Science (any) 60", "Science (any) 50", "Science (any) 50",
    ],
    choose: {
      count: 3,
      options: ["Accounting 50", "Craft (any) 40", "Foreign Language 40", "Forensics 40", "Law 40", "Pharmacy 40"],
    },
    bonds: 4,
  },
  {
    id: "special-operator",
    label: "Special Operator",
    blurb: "Tier-one military. Everything about violence, little about anything else.",
    skills: [
      "Alertness 60", "Athletics 60", "Demolitions 40", "Firearms 60", "Heavy Weapons 50",
      "Melee Weapons 50", "Military Science (Land) 60", "Navigate 50", "Stealth 50",
      "Survival 50", "Swim 50", "Unarmed Combat 60",
    ],
    choose: null,
    bonds: 2,
  },
  {
    id: "criminal",
    label: "Criminal",
    blurb: "Professional lawbreaker. Knows the streets, the law, and how to get around both.",
    skills: [
      "Alertness 50", "Athletics 50", "Criminology 60", "Dodge 40", "Drive 50", "Firearms 40",
      "Law 40", "Melee Weapons 40", "Persuade 50", "Stealth 50", "Unarmed Combat 50",
    ],
    choose: {
      count: 2,
      options: [
        "Craft (Locksmithing) 40", "Demolitions 40", "Disguise 50", "Foreign Language 40",
        "Forensics 40", "HUMINT 50", "Navigate 50", "Occult 50", "Pharmacy 40",
      ],
    },
    bonds: 4,
  },
  {
    id: "firefighter",
    label: "Firefighter",
    blurb: "Rescue, hazmat, and heavy tools. Runs toward what everyone else runs from.",
    skills: [
      "Alertness 50", "Athletics 60", "Craft (Electrician) 40", "Craft (Mechanic) 40",
      "Demolitions 50", "Drive 50", "First Aid 50", "Forensics 40", "Heavy Machinery 50",
      "Navigate 50", "Search 40",
    ],
    choose: null,
    bonds: 3,
  },
  {
    id: "foreign-service",
    label: "Foreign Service Officer",
    blurb: "State Department diplomat. Languages, protocol, and the people who matter abroad.",
    skills: [
      "Accounting 40", "Anthropology 40", "Bureaucracy 60", "Foreign Language 50",
      "Foreign Language 50", "Foreign Language 40", "History 40", "HUMINT 50", "Law 40", "Persuade 50",
    ],
    choose: null,
    bonds: 3,
  },
  {
    id: "intelligence-analyst",
    label: "Intelligence Analyst",
    blurb: "Desk-side intelligence. Reads everything, connects it, writes the brief.",
    skills: [
      "Anthropology 40", "Bureaucracy 50", "Computer Science 40", "Criminology 40",
      "Foreign Language 50", "Foreign Language 50", "Foreign Language 40", "History 40",
      "HUMINT 50", "SIGINT 40",
    ],
    choose: null,
    bonds: 3,
  },
  {
    id: "case-officer",
    label: "Intelligence Case Officer",
    blurb: "Field intelligence. Recruits and runs assets under cover.",
    skills: [
      "Alertness 50", "Bureaucracy 40", "Criminology 50", "Disguise 50", "Drive 40", "Firearms 40",
      "Foreign Language 50", "Foreign Language 40", "HUMINT 60", "Persuade 60", "Stealth 50",
      "Unarmed Combat 50",
    ],
    choose: null,
    bonds: 2,
  },
  {
    id: "lawyer",
    label: "Lawyer or Business Executive",
    blurb: "Counsel or corporate. Persuasion, paperwork, and leverage.",
    skills: ["Accounting 50", "Bureaucracy 50", "HUMINT 40", "Persuade 60"],
    choose: {
      count: 4,
      options: ["Computer Science 50", "Criminology 60", "Foreign Language 50", "Law 50", "Pharmacy 50"],
    },
    bonds: 4,
  },
  {
    id: "media-specialist",
    label: "Media Specialist",
    blurb: "Journalist, author, artist, filmmaker. Finds the story and tells it.",
    skills: ["Art (any) 60", "History 40", "HUMINT 50", "Persuade 50"],
    choose: {
      count: 5,
      options: [
        "Anthropology 40", "Archeology 40", "Art (any) 40", "Bureaucracy 50", "Computer Science 40",
        "Criminology 50", "Foreign Language 40", "Law 40", "Occult 50", "Science (any) 40",
      ],
    },
    bonds: 4,
  },
  {
    id: "nurse",
    label: "Nurse or Paramedic",
    blurb: "Frontline medicine. First aid under pressure, drugs, and triage.",
    skills: [
      "Alertness 40", "Bureaucracy 40", "First Aid 60", "HUMINT 40", "Medicine 40",
      "Persuade 40", "Pharmacy 40", "Science (Biology) 40",
    ],
    choose: {
      count: 2,
      options: ["Drive 60", "Forensics 40", "Navigate 50", "Psychotherapy 50", "Search 60"],
    },
    bonds: 4,
  },
  {
    id: "pilot",
    label: "Pilot or Sailor",
    blurb: "Aircraft or vessel operator. Navigation, weather, and keeping the machine running.",
    skills: [
      "Alertness 60", "Bureaucracy 30", "Craft (Electrician) 40", "Craft (Mechanic) 40",
      "Navigate 50", "Pilot (any) 60", "Science (Meteorology) 40", "Swim 40",
    ],
    choose: {
      count: 2,
      options: ["Foreign Language 50", "Pilot (any) 50", "Heavy Weapons 50", "Military Science (any: Air or Sea) 50"],
    },
    bonds: 3,
  },
  {
    id: "police-officer",
    label: "Police Officer",
    blurb: "Uniformed or plainclothes law enforcement. Patrol, arrests, and reading people.",
    skills: [
      "Alertness 60", "Bureaucracy 40", "Criminology 40", "Drive 50", "Firearms 40", "First Aid 30",
      "HUMINT 50", "Law 30", "Melee Weapons 50", "Navigate 40", "Persuade 40", "Search 40",
      "Unarmed Combat 60",
    ],
    choose: {
      count: 1,
      options: ["Forensics 50", "Heavy Machinery 60", "Heavy Weapons 50", "Ride 60"],
    },
    bonds: 3,
  },
  {
    id: "program-manager",
    label: "Program Manager",
    blurb: "Government or corporate administrator. Budgets, bureaucracy, and knowing who to call.",
    skills: [
      "Accounting 60", "Bureaucracy 60", "Computer Science 50", "Criminology 30",
      "Foreign Language 50", "History 40", "Law 40", "Persuade 50",
    ],
    choose: {
      count: 1,
      options: ["Anthropology 30", "Art (any) 30", "Craft (any) 30", "Science (any) 30"],
    },
    bonds: 4,
  },
  {
    id: "soldier",
    label: "Soldier or Marine",
    blurb: "Enlisted or officer in the armed forces. Trained, drilled, and deployed.",
    skills: [
      "Alertness 50", "Athletics 50", "Bureaucracy 30", "Drive 40", "Firearms 40", "First Aid 40",
      "Heavy Weapons 40", "Military Science (Land) 40", "Navigate 40", "Persuade 30", "Unarmed Combat 50",
    ],
    choose: {
      count: 3,
      options: [
        "Artillery 40", "Computer Science 40", "Craft (any) 40", "Demolitions 40", "Foreign Language 40",
        "Heavy Machinery 50", "Melee Weapons 50", "Pilot (any) 40", "Science (any) 40", "SIGINT 40",
        "Stealth 50", "Survival 50", "Swim 50",
      ],
    },
    bonds: 4,
  },
  {
    // Not in the Handbook. Escape hatch so the wizard is never less flexible
    // than the blank-sheet quick-add it sits beside.
    id: "custom",
    label: "Other / no package",
    blurb: "No profession skills. Build the sheet from bonus skills alone; three bonds.",
    skills: [],
    choose: null,
    bonds: 3,
  },
];
