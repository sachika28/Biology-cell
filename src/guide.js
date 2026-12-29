export const GUIDE_ENTRIES = [
  {
    id: "membrane",
    name: "Cell Membrane",
    comparison: "The Security Gate",
    job: "It wraps around the cell. It lets helpful things in and keeps trouble out.",
    color: "#4ee6c8",
    svg: `<svg viewBox="0 0 56 56" width="48" height="48" aria-hidden="true"><circle cx="28" cy="28" r="21" fill="#0d2f3d" stroke="#4ee6c8" stroke-width="5"/><circle cx="28" cy="28" r="15" fill="none" stroke="#d9fff8" stroke-width="1.5" stroke-dasharray="4 4"/></svg>`,
  },
  {
    id: "nucleus",
    name: "Nucleus",
    comparison: "The Manager's Office",
    job: "It runs the cell. It stores DNA (the cell's instruction book).",
    color: "#9b72ff",
    svg: `<svg viewBox="0 0 56 56" width="48" height="48" aria-hidden="true"><circle cx="28" cy="28" r="20" fill="#4d358a" stroke="#b99aff" stroke-width="3"/><circle cx="28" cy="28" r="15" fill="none" stroke="#e1d4ff" stroke-width="1.5" stroke-dasharray="5 4"/><circle cx="24" cy="25" r="7" fill="#7c58d6" stroke="#d9ccff" stroke-width="1.2"/></svg>`,
  },
  {
    id: "mitochondria",
    name: "Mitochondria",
    comparison: "The Power Station",
    job: "It turns food into ATP (tiny energy fuel) so the cell can keep moving.",
    color: "#ff9f43",
    svg: `<svg viewBox="0 0 56 56" width="48" height="48" aria-hidden="true"><ellipse cx="28" cy="28" rx="22" ry="13" fill="#c9621d" stroke="#ffb870" stroke-width="2.5"/><polyline points="12,28 19,21 26,35 33,21 40,35 44,28" fill="none" stroke="#ffe0b8" stroke-width="2.2" stroke-linejoin="round"/></svg>`,
  },
  {
    id: "lysosome",
    name: "Lysosome",
    comparison: "The Recycling Centre",
    job: "It breaks down old waste and turns it into reusable parts.",
    color: "#ff6b6b",
    svg: `<svg viewBox="0 0 56 56" width="48" height="48" aria-hidden="true"><circle cx="28" cy="28" r="17" fill="#8c2b3a" stroke="#ff9aa2" stroke-width="2.5"/><circle cx="22" cy="24" r="3" fill="#ffd6d6"/><circle cx="33" cy="29" r="3.5" fill="#ffd6d6"/><circle cx="26" cy="35" r="2.2" fill="#ffd6d6"/></svg>`,
  },
  {
    id: "ribosome",
    name: "Ribosome",
    comparison: "The Tiny Workshop",
    job: "It builds proteins (the cell's repair tools and building blocks).",
    color: "#54a0ff",
    svg: `<svg viewBox="0 0 56 56" width="48" height="48" aria-hidden="true"><circle cx="21" cy="33" r="8" fill="#2b6cb0" stroke="#90cdf4" stroke-width="2"/><circle cx="35" cy="33" r="7.5" fill="#2b6cb0" stroke="#90cdf4" stroke-width="2"/><circle cx="28" cy="20" r="8.5" fill="#2b6cb0" stroke="#90cdf4" stroke-width="2"/></svg>`,
  },
  {
    id: "rough_er",
    name: "Rough ER",
    comparison: "The Folding Conveyor",
    job: "It folds new proteins (repair tools) into the right shape along its bumpy tunnels.",
    color: "#7dd3fc",
    svg: `<svg viewBox="0 0 56 56" width="48" height="48" aria-hidden="true"><rect x="9" y="13" width="38" height="8" rx="4" fill="#1e5f74" stroke="#7dd3fc" stroke-width="2"/><rect x="13" y="25" width="30" height="8" rx="4" fill="#1e5f74" stroke="#7dd3fc" stroke-width="2"/><rect x="9" y="37" width="38" height="8" rx="4" fill="#1e5f74" stroke="#7dd3fc" stroke-width="2"/><circle cx="17" cy="13" r="2.2" fill="#ffd166"/><circle cx="36" cy="13" r="2.2" fill="#ffd166"/><circle cx="28" cy="25" r="2.2" fill="#ffd166"/><circle cx="21" cy="37" r="2.2" fill="#ffd166"/></svg>`,
  },
  {
    id: "smooth_er",
    name: "Smooth ER",
    comparison: "The Oil & Fat Workshop",
    job: "It makes fats (oils that build membranes) and helps clean up bad chemicals.",
    color: "#38bdf8",
    svg: `<svg viewBox="0 0 56 56" width="48" height="48" aria-hidden="true"><rect x="10" y="14" width="36" height="7" rx="3.5" fill="#0f4c5c" stroke="#38bdf8" stroke-width="2"/><rect x="14" y="25" width="28" height="7" rx="3.5" fill="#0f4c5c" stroke="#38bdf8" stroke-width="2"/><rect x="10" y="36" width="36" height="7" rx="3.5" fill="#0f4c5c" stroke="#38bdf8" stroke-width="2"/></svg>`,
  },
  {
    id: "golgi",
    name: "Golgi Body",
    comparison: "The Post Office",
    job: "It packs and ships proteins (building blocks) to where they are needed.",
    color: "#ff85b3",
    svg: `<svg viewBox="0 0 56 56" width="48" height="48" aria-hidden="true"><path d="M12 20 Q28 11 44 20" fill="none" stroke="#ff85b3" stroke-width="5.5" stroke-linecap="round"/><path d="M9 28 Q28 19 47 28" fill="none" stroke="#ff85b3" stroke-width="5.5" stroke-linecap="round"/><path d="M13 36 Q28 28 43 36" fill="none" stroke="#ff85b3" stroke-width="5.5" stroke-linecap="round"/></svg>`,
  },
  {
    id: "vacuole",
    name: "Vacuole",
    comparison: "The Storage Cupboard",
    job: "It holds extra water and snacks until the cell needs them. Plant cells have one huge central vacuole!",
    color: "#48dbfb",
    svg: `<svg viewBox="0 0 56 56" width="48" height="48" aria-hidden="true"><circle cx="28" cy="28" r="18" fill="rgba(72,219,251,0.22)" stroke="#74e8ff" stroke-width="2.5"/><path d="M18 22 A12 12 0 0 1 27 16" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.65"/></svg>`,
  },
  {
    id: "chloroplast",
    name: "Chloroplast",
    comparison: "The Solar Kitchen",
    job: "Only in plant cells! It uses sunlight to make food (sugar) for the plant.",
    color: "#4ade80",
    svg: `<svg viewBox="0 0 56 56" width="48" height="48" aria-hidden="true"><ellipse cx="28" cy="28" rx="21" ry="13" fill="#166534" stroke="#4ade80" stroke-width="2.5"/><rect x="16" y="23" width="6" height="10" rx="2" fill="#86efac"/><rect x="25" y="21" width="6" height="14" rx="2" fill="#86efac"/><rect x="34" y="23" width="6" height="10" rx="2" fill="#86efac"/></svg>`,
  },
  {
    id: "cell_wall",
    name: "Cell Wall",
    comparison: "The Strong Outer Frame",
    job: "Only in plant cells! A stiff outer box around the membrane that helps plants stand tall.",
    color: "#86efac",
    svg: `<svg viewBox="0 0 56 56" width="48" height="48" aria-hidden="true"><rect x="7" y="7" width="42" height="42" rx="8" fill="none" stroke="#86efac" stroke-width="5"/><rect x="14" y="14" width="28" height="28" rx="5" fill="#0d2f3d" stroke="#4ee6c8" stroke-width="2"/></svg>`,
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
