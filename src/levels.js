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
    name: "Clean-Up Crew",
    objective: "Review: Which organelle recycles waste blobs?",
    worldRadius: 325,
    targetSparks: 8,
    timeLimitSec: 115,
    teaches: ["lysosome", "smooth_er"],
    introTip: "Waste blobs slow you down! Repair the Lysosome (recycling centre) to clear them.",
    repairTask: {
      targetId: "lysosome",
      problem: "Review: Waste blobs are piling up and slowing the bot. What needs fixing?",
      clue: "Think of the recycling centre—look for the berry-red circle with enzyme dots inside.",
      explanation: "The Lysosome is the recycling centre that breaks down old waste so the cell stays clean.",
    },
    repairStation: { x: 0, y: 205, radius: 28, label: "Repair Station" },
    organelles: [
      { id: "nucleus", type: "nucleus", label: "Nucleus", x: 0, y: -25, radius: 44 },
      { id: "lysosome", type: "lysosome", label: "Lysosome", x: -180, y: -70, radius: 24 },
      { id: "smooth_er", type: "smooth_er", label: "Smooth ER", x: 175, y: -95, radius: 24 },
      { id: "vacuole", type: "vacuole", label: "Vacuole", x: 165, y: 80, radius: 30 },
      { id: "golgi", type: "golgi", label: "Golgi Body", x: -155, y: 95, radius: 26 },
    ],
    wasteBlobs: [
      { x: -85, y: -155, radius: 26 },
      { x: 95, y: 120, radius: 24 },
    ],
    hazards: [
      { x: 0, y: -185, vx: 60, vy: 28, radius: 16 },
    ],
  },
  {
    id: 4,
    name: "Cell Under Attack",
    objective: "Use Guide & Hint to fix the cell under attack",
    worldRadius: 345,
    targetSparks: 9,
    timeLimitSec: 150,
    teaches: [],
    introTip: "Cell under attack! Viruses and waste blobs are here, but they move gently—take your time and use Guide (G) or Hint.",
    repairTask: {
      targetId: "ribosome",
      problem: "The cell can't build new proteins (repair tools) fast enough. What needs fixing?",
      clue: "Think of the tiny workshop—look for the cluster of three round dots.",
      explanation: "The Ribosome is the tiny workshop that builds proteins for the cell.",
    },
    repairStation: { x: 0, y: 222, radius: 28, label: "Repair Station" },
    organelles: [
      { id: "nucleus", type: "nucleus", label: "Nucleus", x: 0, y: -10, radius: 42 },
      { id: "mitochondria", type: "mitochondria", label: "Mitochondria", x: -205, y: -70, radius: 26, angle: -0.3 },
      { id: "ribosome", type: "ribosome", label: "Ribosome", x: 195, y: -105, radius: 22 },
      { id: "rough_er", type: "rough_er", label: "Rough ER", x: -155, y: 75, radius: 24 },
      { id: "golgi", type: "golgi", label: "Golgi Body", x: 165, y: 70, radius: 24 },
      { id: "lysosome", type: "lysosome", label: "Lysosome", x: -95, y: -165, radius: 22 },
      { id: "smooth_er", type: "smooth_er", label: "Smooth ER", x: 95, y: -165, radius: 22 },
      { id: "vacuole", type: "vacuole", label: "Vacuole", x: -145, y: 185, radius: 24 },
    ],
    wasteBlobs: [
      { x: -105, y: -60, radius: 22 },
      { x: 115, y: 155, radius: 22 },
    ],
    hazards: [
      { x: -40, y: -235, vx: 44, vy: 22, radius: 15 },
      { x: 160, y: -20, vx: -38, vy: 34, radius: 15 },
    ],
  },
  {
    id: 5,
    name: "Plant Cell Rescue",
    objective: "Rescue the plant cell! (New: Chloroplast, Cell Wall & Large Vacuole)",
    worldRadius: 345,
    targetSparks: 10,
    timeLimitSec: 150,
    isPlantCell: true,
    teaches: ["chloroplast", "cell_wall"],
    introTip: "Welcome to a Plant Cell! It has a stiff green Cell Wall, a huge Central Vacuole, and green Chloroplasts (solar kitchens).",
    repairTask: {
      targetId: "chloroplast",
      problem: "This plant cell can't turn sunlight into food. What needs fixing?",
      clue: "Think of the solar kitchen—look for the green oval with stacked disks inside.",
      explanation: "Chloroplasts are solar kitchens found only in plant cells that turn sunlight into food.",
    },
    repairStation: { x: 0, y: 222, radius: 28, label: "Repair Station" },
    organelles: [
      { id: "vacuole", type: "vacuole", label: "Large Central Vacuole", x: 0, y: -5, radius: 52 },
      { id: "nucleus", type: "nucleus", label: "Nucleus", x: -165, y: -55, radius: 34 },
      { id: "chloroplast", type: "chloroplast", label: "Chloroplast", x: 175, y: -70, radius: 28, angle: -0.25 },
      { id: "mitochondria", type: "mitochondria", label: "Mitochondria", x: -155, y: 110, radius: 24, angle: 0.35 },
      { id: "golgi", type: "golgi", label: "Golgi Body", x: 165, y: 95, radius: 24 },
      { id: "ribosome", type: "ribosome", label: "Ribosome", x: 0, y: -165, radius: 20 },
    ],
    wasteBlobs: [
      { x: -105, y: -150, radius: 22 },
      { x: 110, y: -145, radius: 22 },
    ],
    hazards: [
      { x: 0, y: -240, vx: 50, vy: 22, radius: 15 },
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
