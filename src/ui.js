export class UIManager {
  constructor() {
    this.hud = document.getElementById("hud");
    this.healthFill = document.getElementById("health-fill");
    this.healthText = document.getElementById("health-text");
    this.scoreText = document.getElementById("score-text");
    this.levelText = document.getElementById("level-text");
    this.objectiveText = document.getElementById("objective-text");
    this.toast = document.getElementById("toast");

    this.screenHome = document.getElementById("screen-home");
    this.screenPause = document.getElementById("screen-pause");
    this.screenLevelComplete = document.getElementById("screen-level-complete");
    this.screenWin = document.getElementById("screen-win");
    this.screenLose = document.getElementById("screen-lose");
    this.screenGuide = document.getElementById("screen-guide");

    this.bestScoreText = document.getElementById("best-score-text");
    this.clearTitle = document.getElementById("clear-title");
    this.clearSummary = document.getElementById("clear-summary");
    this.winSummary = document.getElementById("win-summary");
    this.loseSummary = document.getElementById("lose-summary");
    this.guideList = document.getElementById("guide-list");
    this.btnMute = document.getElementById("btn-mute");
    this.btnHomeMute = document.getElementById("btn-home-mute");

    this.toastTimer = null;
  }

  bind(handlers) {
    const on = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("click", fn);
    };

    on("btn-play", handlers.onPlay);
    on("btn-home-guide", handlers.onOpenGuide);
    on("btn-home-mute", handlers.onToggleMute);
    on("btn-hint", handlers.onHint);
    on("btn-guide", handlers.onOpenGuide);
    on("btn-close-guide", handlers.onCloseGuide);
    on("btn-mute", handlers.onToggleMute);
    on("btn-pause", handlers.onTogglePause);
    on("btn-resume", handlers.onTogglePause);
    on("btn-restart-level", handlers.onRestartLevel);
    on("btn-pause-home", handlers.onGoHome);
    on("btn-next-level", handlers.onNextLevel);
    on("btn-replay-level", handlers.onRestartLevel);
    on("btn-clear-home", handlers.onGoHome);
    on("btn-win-play-again", handlers.onPlay);
    on("btn-win-guide", handlers.onOpenGuide);
    on("btn-win-home", handlers.onGoHome);
    on("btn-retry", handlers.onRestartLevel);
    on("btn-lose-home", handlers.onGoHome);
  }

  setMuteLabel(muted) {
    if (this.btnMute) {
      this.btnMute.textContent = muted ? "Muted" : "Sound";
    }
    if (this.btnHomeMute) {
      this.btnHomeMute.textContent = muted ? "Sound: Off" : "Sound: On";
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
    this.screenHome.classList.toggle("hidden", name !== "home");
    this.screenPause.classList.toggle("hidden", name !== "paused");
    this.screenLevelComplete.classList.toggle("hidden", name !== "level_complete");
    this.screenWin.classList.toggle("hidden", name !== "win");
    this.screenLose.classList.toggle("hidden", name !== "lose");
    this.hud.classList.toggle("hidden", name === "home");
  }

  showLevelComplete(levelName, score) {
    this.clearTitle.textContent = `${levelName} Complete!`;
    this.clearSummary.textContent = `You collected ${score} energy sparks so far. Ready for the next part of the cell?`;
    this.showScreen("level_complete");
  }

  showWin(score) {
    this.winSummary.textContent = `Amazing work! You collected ${score} total energy sparks and explored the living cell.`;
    this.showScreen("win");
  }

  showLose(score) {
    this.loseSummary.textContent = `You gathered ${score} energy sparks before getting bumped too many times. Want to try again?`;
    this.showScreen("lose");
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
      card.className = "guide-item";

      const title = document.createElement("div");
      title.className = "guide-item-title";

      const pic = document.createElement("span");
      pic.style.display = "inline-flex";
      pic.style.flex = "0 0 auto";
      pic.innerHTML = entry.svg || "";

      const heading = document.createElement("div");
      const name = document.createElement("div");
      name.textContent = entry.name;
      name.style.fontWeight = "700";

      const comp = document.createElement("div");
      comp.textContent = entry.comparison;
      comp.style.fontSize = "12px";
      comp.style.color = entry.color;

      heading.appendChild(name);
      heading.appendChild(comp);

      title.appendChild(pic);
      title.appendChild(heading);

      const desc = document.createElement("p");
      desc.className = "guide-item-desc";
      desc.textContent = entry.job;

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
