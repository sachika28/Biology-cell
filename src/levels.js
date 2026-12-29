export const LEVELS = [
  {
    id: 1,
    name: "Power Up the Cell",
    objective: "Collect 6 golden Energy Sparks",
    worldRadius: 270,
    targetSparks: 6,
    introTip: "Use Arrow Keys, WASD, or drag to glide. Bump into cell parts to learn what they do!",
    organelles: [
      { id: "nucleus", type: "nucleus", label: "Nucleus (Control Center)", x: 0, y: 0, radius: 46 },
      { id: "mitochondria", type: "mitochondria", label: "Mitochondria (Battery)", x: -135, y: -60, radius: 28, angle: -0.4 },
      { id: "vacuole", type: "vacuole", label: "Vacuole (Storage)", x: 135, y: 65, radius: 32 },
    ],
    hazards: [],
  },
  {
    id: 2,
    name: "Busy Cell Workshop",
    objective: "Collect 8 Energy Sparks & dodge the toxin",
    worldRadius: 295,
    targetSparks: 8,
    introTip: "New visitor! A grumpy red toxin is drifting around. Stay clear so you keep your health.",
    organelles: [
      { id: "nucleus", type: "nucleus", label: "Nucleus (Control Center)", x: 0, y: -15, radius: 48 },
      { id: "mitochondria", type: "mitochondria", label: "Mitochondria (Battery)", x: -155, y: -85, radius: 28, angle: 0.35 },
      { id: "ribosome", type: "ribosome", label: "Ribosome (Builder)", x: 145, y: -95, radius: 22 },
      { id: "vacuole", type: "vacuole", label: "Vacuole (Storage)", x: 120, y: 125, radius: 34 },
    ],
    hazards: [
      { x: -130, y: 115, vx: 65, vy: -50, radius: 17 },
    ],
  },
  {
    id: 3,
    name: "Protect the Cell",
    objective: "Collect 10 Energy Sparks & dodge the toxins",
    worldRadius: 315,
    targetSparks: 10,
    introTip: "Final Phase 1 challenge! Gather all 10 sparks while keeping away from the two troublemakers.",
    organelles: [
      { id: "nucleus", type: "nucleus", label: "Nucleus (Control Center)", x: 0, y: 0, radius: 50 },
      { id: "mitochondria", type: "mitochondria", label: "Mitochondria (Battery)", x: -175, y: -70, radius: 28, angle: -0.5 },
      { id: "mitochondria", type: "mitochondria", label: "Mitochondria (Battery)", x: 170, y: 75, radius: 28, angle: 0.6 },
      { id: "ribosome", type: "ribosome", label: "Ribosome (Builder)", x: 140, y: -130, radius: 22 },
      { id: "vacuole", type: "vacuole", label: "Vacuole (Storage)", x: -120, y: 150, radius: 34 },
    ],
    hazards: [
      { x: -165, y: 80, vx: 80, vy: -60, radius: 17 },
      { x: 160, y: -60, vx: -70, vy: 75, radius: 17 },
    ],
  },
];

export function getLevel(index) {
  return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, index))];
}
