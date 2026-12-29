export class UIManager {
  constructor() {
    this.hud = document.getElementById("hud");
    this.healthFill = document.getElementById("health-fill");
    this.healthText = document.getElementById("health-text");
    this.scoreText = document.getElementById("score-text");
    this.levelText = document.getElementById("level-text");
    this.objectiveText = document.getElementById("objective-text");
    this.toast = document.getElementById("toast");

    this.screenMenu = document.getElementById("screen-menu");
    this.screenPause = document.getElementById("screen-pause");
    this.screenClear = document.getElementById("screen-clear");
    this.screenGameOver = document.getElementById("screen-gameover");
    this.screenGuide = document.getElementById("screen-guide");

    this.bestScoreText = document.getElementById("best-score-text");
    this.clearTitle = document.getElementById("clear-title");
    this.clearSummary = document.getElementById("clear-summary");
    this.gameoverSummary = document.getElementById("gameover-summary");
    this.guideList = document.getElementById("guide-list");
    this.btnNextLevel = document.getElementById("btn-next-level");
    this.btnMute = document.getElementById("btn-mute");

    this.toastTimer = null;
  }

  bind(handlers) {
    const on = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("click", fn);
    };

    on("btn-play", handlers.onPlay);
    on("btn-menu-guide", handlers.onOpenGuide);
    on("btn-guide", handlers.onOpenGuide);
    on("btn-close-guide", handlers.onCloseGuide);
    on("btn-mute", handlers.onToggleMute);
    on("btn-pause", handlers.onTogglePause);
    on("btn-resume", handlers.onTogglePause);
    on("btn-restart-level", handlers.onRestartLevel);
    on("btn-back-menu", handlers.onBackToMenu);
    on("btn-next-level", handlers.onNextLevel);
    on("btn-clear-menu", handlers.onBackToMenu);
    on("btn-retry", handlers.onRestartLevel);
    on("btn-over-menu", handlers.onBackToMenu);
  }

  setMuteLabel(muted) {
    if (this.btnMute) {
      this.btnMute.textContent = muted ? "Muted" : "Sound";
    }
  }

  updateMenuStats(save) {
    if (this.bestScoreText) {
      this.bestScoreText.textContent = `Best Energy: ${save.bestScore} • Highest Level: ${save.highestLevel}`;
    }
  }

  updateHUD({ health, maxHealth, score, level, objective }) {
    const pct = Math.max(0, Math.min(100, (health / Math.max(1, maxHealth)) * 100));
    this.healthFill.style.width = `${pct}%`;
    this.healthText.textContent = `${health}/${maxHealth}`;
    this.scoreText.textContent = String(score);
    this.levelText.textContent = String(level);
    this.objectiveText.textContent = objective;
  }

  showScreen(name) {
    this.screenMenu.classList.toggle("hidden", name !== "menu");
    this.screenPause.classList.toggle("hidden", name !== "paused");
    this.screenClear.classList.toggle("hidden", name !== "level_clear" && name !== "victory");
    this.screenGameOver.classList.toggle("hidden", name !== "game_over");
    this.hud.classList.toggle("hidden", name === "menu");
  }

  showLevelClear(levelName, score, isVictory) {
    this.clearTitle.textContent = isVictory ? "You Explored the Whole Cell!" : `${levelName} Complete!`;
    this.clearSummary.textContent = isVictory
      ? `Amazing work! You collected ${score} total energy sparks and met the key parts of a living cell.`
      : `You collected ${score} energy sparks so far. Ready for the next part of the cell?`;
    this.btnNextLevel.textContent = isVictory ? "Play Again" : "Next Level";
    this.showScreen(isVictory ? "victory" : "level_clear");
  }

  showGameOver(score) {
    this.gameoverSummary.textContent = `You gathered ${score} energy sparks before getting bumped too many times. Want to try again?`;
    this.showScreen("game_over");
  }

  toggleGuide(show, entries = []) {
    this.screenGuide.classList.toggle("hidden", !show);
    if (show) {
      this.renderGuide(entries);
    }
  }

  renderGuide(entries) {
    this.guideList.innerHTML = "";
    for (const entry of entries) {
      const card = document.createElement("div");
      card.className = `guide-item${entry.discovered ? "" : " locked"}`;

      const title = document.createElement("div");
      title.className = "guide-item-title";

      const dot = document.createElement("span");
      dot.className = "guide-dot";
      dot.style.background = entry.discovered ? entry.color : "#4d6b73";

      const label = document.createElement("span");
      label.textContent = entry.discovered
        ? `${entry.name} — ${entry.nickname}`
        : `${entry.name} (Not discovered yet)`;

      const desc = document.createElement("p");
      desc.className = "guide-item-desc";
      desc.textContent = entry.discovered
        ? entry.description
        : "Keep exploring the cell to unlock this friendly explanation.";

      title.appendChild(dot);
      title.appendChild(label);
      card.appendChild(title);
      card.appendChild(desc);
      this.guideList.appendChild(card);
    }
  }

  showToast(message, durationMs = 3600) {
    if (!this.toast) return;
    this.toast.textContent = message;
    this.toast.classList.remove("hidden");
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.toast.classList.add("hidden");
    }, durationMs);
  }
}
