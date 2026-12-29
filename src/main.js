import { GameEngine } from "./engine.js";

document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("game-canvas");
  if (!canvas) {
    throw new Error("Missing #game-canvas element.");
  }

  const engine = new GameEngine(canvas);
  engine.init();
});
