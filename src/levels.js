export const LEVELS = [
  {
    id: 1,
    name: "Power Up the Cell",
    objective: "Collect 6 golden Energy Sparks",
    worldRadius: 295,
    targetSparks: 6,
    introTip: "Use WASD, Arrow Keys, or click to move. Pick up a hex part from the Repair Station to fix the problem!",
    repairTask: {
      targetId: "mitochondria",
      problem: "The cell has no energy. What needs fixing?",
      clue: "Think of the power station—look for the bean shape with zig-zag folds inside.",
      explanation: "Mitochondria is the power station that makes energy (ATP) for the cell.",
    },
    repairStation: { x: 0, y: 175, radius: 28, label: "Repair Station" },
    organelles: [
      { id: "nucleus", type: "nucleus", label: "Nucleus", x: 0, y: -15, radius: 44 },
      { id: "mitochondria", type: "mitochondria", label: "Mitochondria", x: -165, y: -75, radius: 28, angle: -0.35 },
      { id: "vacuole", type: "vacuole", label: "Vacuole", x: 165, y: -55, radius: 30 },
    ],
    hazards: [],
  },
  {
    id: 2,
    name: "Busy Cell Workshop",
    objective: "Collect 8 Energy Sparks & dodge the toxin",
    worldRadius: 315,
    targetSparks: 8,
    introTip: "New visitor! A grumpy red toxin is drifting around. Slide around cell parts to stay safe.",
    repairTask: {
      targetId: "nucleus",
      problem: "The cell lost its instructions. What needs fixing?",
      clue: "Think of the manager's office—look for the big double-ring circle in the center.",
      explanation: "The Nucleus is the manager's office that stores DNA (the cell's instruction book).",
    },
    repairStation: { x: 0, y: 195, radius: 28, label: "Repair Station" },
    organelles: [
      { id: "nucleus", type: "nucleus", label: "Nucleus", x: 0, y: -20, radius: 44 },
      { id: "mitochondria", type: "mitochondria", label: "Mitochondria", x: -180, y: -85, radius: 28, angle: 0.35 },
      { id: "ribosome", type: "ribosome", label: "Ribosome", x: 175, y: -110, radius: 22 },
      { id: "vacuole", type: "vacuole", label: "Vacuole", x: 165, y: 75, radius: 30 },
    ],
    hazards: [
      { x: -145, y: 115, vx: 65, vy: -50, radius: 16 },
    ],
  },
  {
    id: 3,
    name: "Protect the Cell",
    objective: "Collect 10 Energy Sparks & dodge the toxins",
    worldRadius: 330,
    targetSparks: 10,
    introTip: "Final cell zone! Collect all 10 Energy Sparks while avoiding the two toxins.",
    repairTask: {
      targetId: "golgi",
      problem: "The cell can't pack and ship supplies. What needs fixing?",
      clue: "Think of the post office—look for the stacked curved ribbons.",
      explanation: "The Golgi Body is the post office that packs and ships proteins to where they are needed.",
    },
    repairStation: { x: 0, y: 210, radius: 28, label: "Repair Station" },
    organelles: [
      { id: "nucleus", type: "nucleus", label: "Nucleus", x: 0, y: -25, radius: 46 },
      { id: "mitochondria", type: "mitochondria", label: "Mitochondria", x: -190, y: -85, radius: 28, angle: -0.4 },
      { id: "ribosome", type: "ribosome", label: "Ribosome", x: 185, y: -115, radius: 22 },
      { id: "golgi", type: "golgi", label: "Golgi Body", x: -155, y: 95, radius: 26 },
      { id: "vacuole", type: "vacuole", label: "Vacuole", x: 165, y: 80, radius: 30 },
    ],
    hazards: [
      { x: -95, y: -175, vx: 75, vy: 55, radius: 16 },
      { x: 110, y: -170, vx: -65, vy: 65, radius: 16 },
    ],
  },
];

export function getLevel(index) {
  return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, index))];
}
