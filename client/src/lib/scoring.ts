import type { Answer, PersonalityScores, PersonalityType } from "@shared/schema";

type ScoreMapping = {
  a: PersonalityType[];
  b: PersonalityType[];
};

const questionMappings: Record<number, ScoreMapping> = {
  1:  { a: ["Driver", "Pioneer"],     b: ["Integrator", "Guardian"] },
  2:  { a: ["Pioneer", "Integrator"], b: ["Driver", "Guardian"] },
  3:  { a: ["Driver", "Pioneer"],     b: ["Integrator", "Guardian"] },
  4:  { a: ["Guardian"],              b: ["Pioneer", "Driver"] },
  5:  { a: ["Pioneer"],               b: ["Guardian", "Driver"] },
  6:  { a: ["Guardian"],              b: ["Driver", "Pioneer"] },
  7:  { a: ["Pioneer"],               b: ["Guardian", "Driver"] },
  8:  { a: ["Pioneer", "Integrator"], b: ["Driver", "Guardian"] },
  9:  { a: ["Guardian", "Driver"],    b: ["Pioneer", "Integrator"] },
  10: { a: ["Driver", "Guardian"],    b: ["Pioneer", "Integrator"] },
  11: { a: ["Driver"],                b: ["Integrator"] },
  12: { a: ["Driver"],                b: ["Integrator"] },
  13: { a: ["Driver", "Pioneer"],     b: ["Integrator", "Guardian"] },
  14: { a: ["Driver"],                b: ["Integrator", "Guardian"] },
  15: { a: ["Pioneer"],               b: ["Guardian"] },
  16: { a: ["Pioneer", "Driver"],     b: ["Guardian"] },
  17: { a: ["Guardian", "Driver"],    b: ["Pioneer"] },
  18: { a: ["Driver", "Guardian"],    b: ["Integrator", "Pioneer"] },
  19: { a: ["Pioneer"],               b: ["Guardian"] },
};

export function calculateScores(answers: Answer[]): PersonalityScores {
  const raw: PersonalityScores = { Pioneer: 0, Driver: 0, Integrator: 0, Guardian: 0 };
  let totalPoints = 0;

  for (const answer of answers) {
    if (answer.answer === "c") continue;
    const mapping = questionMappings[answer.questionId];
    if (!mapping) continue;

    const types = mapping[answer.answer];
    const pointsPerType = 1 / types.length;
    for (const type of types) {
      raw[type] += pointsPerType;
    }
    totalPoints += 1;
  }

  if (totalPoints === 0) {
    return { Pioneer: 25, Driver: 25, Integrator: 25, Guardian: 25 };
  }

  const total = raw.Pioneer + raw.Driver + raw.Integrator + raw.Guardian;
  return {
    Pioneer: Math.round((raw.Pioneer / total) * 100),
    Driver: Math.round((raw.Driver / total) * 100),
    Integrator: Math.round((raw.Integrator / total) * 100),
    Guardian: Math.round((raw.Guardian / total) * 100),
  };
}

export function getDominantType(scores: PersonalityScores): PersonalityType {
  const entries = Object.entries(scores) as [PersonalityType, number][];
  entries.sort((a, b) => b[1] - a[1]);
  return entries[0][0];
}

export function getSecondaryType(scores: PersonalityScores): PersonalityType {
  const entries = Object.entries(scores) as [PersonalityType, number][];
  entries.sort((a, b) => b[1] - a[1]);
  return entries[1][0];
}

export function getTypeColor(type: PersonalityType): string {
  switch (type) {
    case "Pioneer": return "var(--type-pioneer)";
    case "Driver": return "var(--type-driver)";
    case "Integrator": return "var(--type-integrator)";
    case "Guardian": return "var(--type-guardian)";
  }
}

export function getTypeBgColor(type: PersonalityType): string {
  switch (type) {
    case "Pioneer": return "var(--type-pioneer-bg)";
    case "Driver": return "var(--type-driver-bg)";
    case "Integrator": return "var(--type-integrator-bg)";
    case "Guardian": return "var(--type-guardian-bg)";
  }
}

export function getTypeBorderColor(type: PersonalityType): string {
  switch (type) {
    case "Pioneer": return "var(--type-pioneer-border)";
    case "Driver": return "var(--type-driver-border)";
    case "Integrator": return "var(--type-integrator-border)";
    case "Guardian": return "var(--type-guardian-border)";
  }
}

export function getTypeLabel(type: PersonalityType): string {
  switch (type) {
    case "Pioneer": return "Pioneer";
    case "Driver": return "Driver";
    case "Integrator": return "Integrator";
    case "Guardian": return "Guardian";
  }
}
