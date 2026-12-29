export const GUIDE_ENTRIES = [
  {
    id: "membrane",
    name: "Cell Membrane",
    nickname: "The Bouncy Wall",
    color: "#4ee6c8",
    description:
      "The soft outer skin of the cell. It keeps good things inside and blocks most trouble from getting in.",
  },
  {
    id: "nucleus",
    name: "Nucleus",
    nickname: "The Control Center",
    color: "#9b72ff",
    description:
      "The big round boss in the middle. It holds the cell's instruction book (DNA) and tells other parts what to do.",
  },
  {
    id: "mitochondria",
    name: "Mitochondria",
    nickname: "The Battery Pack",
    color: "#ff9f43",
    description:
      "Bean-shaped powerhouses that turn food into tiny energy sparks so the cell can stay alive and busy.",
  },
  {
    id: "ribosome",
    name: "Ribosome",
    nickname: "The Tiny Builder",
    color: "#54a0ff",
    description:
      "Small round workshops that snap building blocks together to make proteins—the tools the cell needs.",
  },
  {
    id: "vacuole",
    name: "Vacuole",
    nickname: "The Storage Bubble",
    color: "#48dbfb",
    description:
      "A friendly water-and-snack bubble that stores extra supplies and helps keep the cell plump and tidy.",
  },
  {
    id: "energy",
    name: "Energy Spark (ATP)",
    nickname: "Cell Fuel",
    color: "#ffd166",
    description:
      "Little golden sparks made by the mitochondria. Collect them to power up the cell!",
  },
  {
    id: "toxin",
    name: "Grumpy Toxin",
    nickname: "Cell Troublemaker",
    color: "#ff6b6b",
    description:
      "A spiky blob drifting around where it does not belong. Dodge it so you do not lose health.",
  },
];

export class GuideBook {
  constructor(initialDiscovered = []) {
    this.discovered = new Set(initialDiscovered);
  }

  has(id) {
    return this.discovered.has(id);
  }

  discover(id) {
    if (this.discovered.has(id)) return null;
    const entry = GUIDE_ENTRIES.find((item) => item.id === id);
    if (!entry) return null;
    this.discovered.add(id);
    return entry;
  }

  getAll() {
    return GUIDE_ENTRIES.map((entry) => ({
      ...entry,
      discovered: this.discovered.has(entry.id),
    }));
  }

  toArray() {
    return [...this.discovered];
  }
}
