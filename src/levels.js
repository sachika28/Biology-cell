export const LEVELS = [
  {
    id: 1,
    name: "Meet the Cell",
    objective: "Follow the steps to repair the Mitochondria",
    worldRadius: 295,
    targetSparks: 4,
    timeLimitSec: 0,
    isTutorial: true,
    teaches: ["membrane", "nucleus", "mitochondria"],
    introTip: "Step 1: Move with WASD, Arrow Keys, or click to visit a hex part at the Repair Station!",
    repairTask: {
      targetId: "mitochondria",
      problem: "The cell has no energy. What needs fixing?",
      clue: "Think of the power station—look for the bean shape with zig-zag folds inside.",
      explanation: "Mitochondria is the power station that makes energy (ATP) for the cell.",
    },
    repairStation: { x: 0, y: 175, radius: 28, label: "Repair Station" },
    organelles: [
      { id: "nucleus", type: "nucleus", label: "Nucleus", x: 0, y: -15, radius: 46 },
      { id: "mitochondria", type: "mitochondria", label: "Mitochondria", x: -165, y: -75, radius: 28, angle: -0.35 },
    ],
    hazards: [],
  },
  {
    id: 2,
    name: "Protein Factory",
    objective: "Build (Ribosome) → Fold (Rough ER) → Ship (Golgi Body)",
    worldRadius: 315,
    targetSparks: 7,
    timeLimitSec: 120,
    teaches: ["ribosome", "rough_er", "golgi", "vacuole"],
    introTip: "Factory line: Ribosome builds, Rough ER folds, Golgi ships! Watch out—a slow virus is drifting near the top.",
    repairTask: {
      targetId: "golgi",
      problem: "The factory built and folded proteins, but can't ship them. What needs fixing?",
      clue: "Think of the post office at the end of the factory line—look for the stacked curved ribbons.",
      explanation: "The Golgi Body is the post office that packs and ships proteins to where they are needed.",
    },
    repairStation: { x: 0, y: 195, radius: 28, label: "Repair Station" },
    organelles: [
      { id: "nucleus", type: "nucleus", label: "Nucleus", x: 0, y: -15, radius: 42 },
      { id: "ribosome", type: "ribosome", label: "Ribosome", x: -185, y: -75, radius: 22 },
      { id: "rough_er", type: "rough_er", label: "Rough ER", x: -125, y: 75, radius: 24 },
      { id: "golgi", type: "golgi", label: "Golgi Body", x: 165, y: 65, radius: 26 },
      { id: "vacuole", type: "vacuole", label: "Vacuole", x: 175, y: -95, radius: 28 },
    ],
    hazards: [
      { x: 0, y: -175, vx: 42, vy: 18, radius: 16 },
    ],
  },
  {
    id: 3,
    name: "Shipping Trouble",
    objective: "Collect 8 Energy Sparks & dodge the toxins",
    worldRadius: 325,
    targetSparks: 8,
    timeLimitSec: 110,
    teaches: ["golgi"],
    introTip: "Two toxins are drifting now. Take your time and use Hint if you need a clue.",
    repairTask: {
      targetId: "golgi",
      problem: "The cell can't pack and ship supplies. What needs fixing?",
      clue: "Think of the post office—look for the stacked curved ribbons.",
      explanation: "The Golgi Body is the post office that packs and ships proteins to where they are needed.",
    },
    repairStation: { x: 0, y: 205, radius: 28, label: "Repair Station" },
    organelles: [
      { id: "nucleus", type: "nucleus", label: "Nucleus", x: 0, y: -25, radius: 46 },
      { id: "mitochondria", type: "mitochondria", label: "Mitochondria", x: -185, y: -85, radius: 28, angle: -0.4 },
      { id: "ribosome", type: "ribosome", label: "Ribosome", x: 180, y: -115, radius: 22 },
      { id: "golgi", type: "golgi", label: "Golgi Body", x: -155, y: 95, radius: 26 },
      { id: "vacuole", type: "vacuole", label: "Vacuole", x: 165, y: 80, radius: 30 },
    ],
    hazards: [
      { x: -95, y: -175, vx: 72, vy: 52, radius: 16 },
      { x: 110, y: -170, vx: -62, vy: 62, radius: 16 },
    ],
  },
  {
    id: 4,
    name: "Missing Repair Tools",
    objective: "Collect 9 Energy Sparks & fix the builder",
    worldRadius: 330,
    targetSparks: 9,
    timeLimitSec: 105,
    teaches: [],
    introTip: "The cell needs new building blocks (proteins) to keep working smoothly.",
    repairTask: {
      targetId: "ribosome",
      problem: "The cell can't build new proteins (repair tools). What needs fixing?",
      clue: "Think of the tiny workshop—look for the cluster of three round dots.",
      explanation: "The Ribosome is the tiny workshop that builds proteins for the cell.",
    },
    repairStation: { x: 0, y: 210, radius: 28, label: "Repair Station" },
    organelles: [
      { id: "nucleus", type: "nucleus", label: "Nucleus", x: 0, y: -25, radius: 46 },
      { id: "mitochondria", type: "mitochondria", label: "Mitochondria", x: -190, y: -70, radius: 28, angle: -0.35 },
      { id: "ribosome", type: "ribosome", label: "Ribosome", x: 180, y: -105, radius: 22 },
      { id: "golgi", type: "golgi", label: "Golgi Body", x: -155, y: 100, radius: 26 },
      { id: "vacuole", type: "vacuole", label: "Vacuole", x: 165, y: 80, radius: 30 },
    ],
    hazards: [
      { x: -110, y: -180, vx: 78, vy: 58, radius: 16 },
      { x: 120, y: -165, vx: -70, vy: 66, radius: 16 },
    ],
  },
  {
    id: 5,
    name: "Final Storage Check",
    objective: "Collect 10 Energy Sparks & finish the cell checkup",
    worldRadius: 335,
    targetSparks: 10,
    timeLimitSec: 100,
    teaches: [],
    introTip: "Final level! Help the cell store its supplies safely to complete the checkup.",
    repairTask: {
      targetId: "vacuole",
      problem: "The cell is running low on stored water and snacks. What needs fixing?",
      clue: "Think of the storage cupboard—look for the clear water bubble.",
      explanation: "The Vacuole is the storage cupboard that holds extra water and supplies.",
    },
    repairStation: { x: 0, y: 212, radius: 28, label: "Repair Station" },
    organelles: [
      { id: "nucleus", type: "nucleus", label: "Nucleus", x: 0, y: -25, radius: 46 },
      { id: "mitochondria", type: "mitochondria", label: "Mitochondria", x: -190, y: -85, radius: 28, angle: -0.45 },
      { id: "ribosome", type: "ribosome", label: "Ribosome", x: 180, y: -115, radius: 22 },
      { id: "golgi", type: "golgi", label: "Golgi Body", x: -155, y: 100, radius: 26 },
      { id: "vacuole", type: "vacuole", label: "Vacuole", x: 165, y: 80, radius: 30 },
    ],
    hazards: [
      { x: -100, y: -180, vx: 82, vy: 58, radius: 16 },
      { x: 115, y: -170, vx: -74, vy: 68, radius: 16 },
    ],
  },
];

export function getLevel(index) {
  return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, index))];
}

export function validateLevels(levels = LEVELS) {
  const taught = new Set();
  const errors = [];

  for (const level of levels) {
    if (!Number.isFinite(level.timeLimitSec) || level.timeLimitSec < 0) {
      errors.push(`Level ${level.id}: missing or invalid timeLimitSec`);
    }
    if (!Array.isArray(level.organelles) || level.organelles.length === 0) {
      errors.push(`Level ${level.id}: must define at least one organelle`);
      continue;
    }

    for (const id of level.teaches || []) {
      taught.add(id);
    }

    if (level.repairTask) {
      const { targetId, problem, clue, explanation } = level.repairTask;
      const matches = level.organelles.filter((o) => o.id === targetId);
      if (matches.length !== 1) {
        errors.push(`Level ${level.id}: expected exactly 1 organelle matching "${targetId}", found ${matches.length}`);
      }
      if (!taught.has(targetId)) {
        errors.push(`Level ${level.id}: "${targetId}" is tested before being taught`);
      }
      if (!problem || !clue || !explanation) {
        errors.push(`Level ${level.id}: repairTask must include problem, clue, and explanation`);
      }
    }
  }

  return { ok: errors.length === 0, errors };
}
