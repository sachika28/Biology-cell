export class UIManager {
  constructor() {
    this.hud = document.getElementById("hud");
    this.healthFill = document.getElementById("health-fill");
    this.healthText = document.getElementById("health-text");
    this.scoreText = document.getElementById("score-text");
    this.levelText = document.getElementById("level-text");
    this.timeText = document.getElementById("time-text");
    this.repairsText = document.getElementById("repairs-text");
    this.objectiveText = document.getElementById("objective-text");
    this.toast = document.getElementById("toast");

    this.screenHome = document.getElementById("screen-home");
    this.screenPause = document.getElementById("screen-pause");
    this.screenLevelComplete = document.getElementById("screen-level-complete");
    this.screenWin = document.getElementById("screen-win");
    this.screenLose = document.getElementById("screen-lose");
    this.screenGuide = document.getElementById("screen-guide");
    this.screenLevels = document.getElementById("screen-levels");
    this.screenOptions = document.getElementById("screen-options");
    this.btnDiffEasy = document.getElementById("btn-diff-easy");
    this.btnDiffMedium = document.getElementById("btn-diff-medium");
    this.btnDiffHard = document.getElementById("btn-diff-hard");
    this.btnLargeText = document.getElementById("btn-opt-large-text");
    this.btnReducedMotion = document.getElementById("btn-opt-reduced-motion");
    this.btnHighContrast = document.getElementById("btn-opt-high-contrast");
    this.screenWalkthrough = document.getElementById("screen-walkthrough");
    this.wtBadge = document.getElementById("walkthrough-step-badge");
    this.wtTitle = document.getElementById("walkthrough-title");
    this.wtVisual = document.getElementById("walkthrough-visual");
    this.wtText = document.getElementById("walkthrough-text");
    this.btnWtBack = document.getElementById("btn-wt-back");
    this.btnWtNext = document.getElementById("btn-wt-next");

    this.bestScoreText = document.getElementById("best-score-text");
    this.clearTitle = document.getElementById("clear-title");
    this.clearSummary = document.getElementById("clear-summary");
    this.winSummary = document.getElementById("win-summary");
    this.loseSummary = document.getElementById("lose-summary");
    this.guideList = document.getElementById("guide-list");
    this.levelsList = document.getElementById("levels-list");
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
    on("btn-home-levels", handlers.onOpenLevels);
    on("btn-options", handlers.onOpenOptions);
    on("btn-close-options", handlers.onCloseOptions);
    on("btn-diff-easy", () => handlers.onSetDifficulty && handlers.onSetDifficulty("easy"));
    on("btn-diff-medium", () => handlers.onSetDifficulty && handlers.onSetDifficulty("medium"));
    on("btn-diff-hard", () => handlers.onSetDifficulty && handlers.onSetDifficulty("hard"));
    on("btn-opt-large-text", () => handlers.onToggleOption && handlers.onToggleOption("largeText"));
    on("btn-opt-reduced-motion", () => handlers.onToggleOption && handlers.onToggleOption("reducedMotion"));
    on("btn-opt-high-contrast", () => handlers.onToggleOption && handlers.onToggleOption("highContrast"));
    on("btn-how-to-play", handlers.onOpenWalkthrough);
    on("btn-wt-back", handlers.onWalkthroughBack);
    on("btn-wt-next", handlers.onWalkthroughNext);
    on("btn-wt-skip", handlers.onWalkthroughSkip);
    on("btn-home-guide", handlers.onOpenGuide);
    on("btn-home-mute", handlers.onToggleMute);
    on("btn-hud-home", handlers.onGoHome);
    on("btn-levels", handlers.onOpenLevels);
    on("btn-close-levels", handlers.onCloseLevels);
    on("btn-hint", handlers.onHint);
    on("btn-guide", handlers.onOpenGuide);
    on("btn-close-guide", handlers.onCloseGuide);
    on("btn-mute", handlers.onToggleMute);
    on("btn-pause", handlers.onTogglePause);
    on("btn-restart", handlers.onRestartLevel);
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
      this.btnMute.textContent = muted ? "Muted" : "Mute";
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

  updateHUD({ health, maxHealth, score, level, totalLevels = 5, timeSec = 0, repairsDone = 0, objective }) {
    const pct = Math.max(0, Math.min(100, (health / Math.max(1, maxHealth)) * 100));
    this.healthFill.style.width = `${pct}%`;
    this.healthText.textContent = `${health}/${maxHealth}`;
    this.scoreText.textContent = String(score);
    this.levelText.textContent = `${level}/${totalLevels}`;

    if (this.timeText) {
      if (timeSec === null || timeSec === undefined) {
        this.timeText.textContent = "No Timer";
      } else {
        const mins = Math.floor(timeSec / 60);
        const secs = Math.floor(timeSec % 60);
        this.timeText.textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
      }
    }
    if (this.repairsText) {
      this.repairsText.textContent = String(repairsDone);
    }
    this.objectiveText.textContent = objective;
  }

  getHudHeight() {
    if (!this.hud || this.hud.classList.contains("hidden")) return 0;
    return this.hud.getBoundingClientRect().height;
  }

  showScreen(name) {
    this.screenHome.classList.toggle("hidden", name !== "home");
    this.screenPause.classList.toggle("hidden", name !== "paused");
    this.screenLevelComplete.classList.toggle("hidden", name !== "level_complete");
    this.screenWin.classList.toggle("hidden", name !== "win");
    this.screenLose.classList.toggle("hidden", name !== "lose");
    this.hud.classList.toggle("hidden", name === "home");
  }

  showLevelComplete(levelName, score, stars = 3, recap = "") {
    const starText = "★".repeat(Math.max(1, Math.min(3, stars))) + "☆".repeat(Math.max(0, 3 - stars));
    this.clearTitle.textContent = `${levelName} Complete! ${starText}`;
    this.clearSummary.textContent = `Score: ${score}${recap ? `  •  ${recap}` : ""}`;
    this.showScreen("level_complete");
  }

  showWin(score, repairsDone = 0) {
    const stars = score >= 420 ? "★★★" : score >= 250 ? "★★☆" : "★☆☆";
    this.winSummary.textContent = `${stars}  |  Score: ${score}  •  Repairs: ${repairsDone}  —  You learned how the Nucleus directs the cell, Mitochondria make energy, Ribosomes/Rough ER/Golgi build & ship proteins, Lysosomes recycle waste, and Plant Cells add a Cell Wall, Chloroplasts, and a large Central Vacuole!`;
    this.showScreen("win");
  }

  showLose(score) {
    this.loseSummary.textContent = `You gathered ${score} energy sparks before getting bumped too many times. Want to try again?`;
    this.showScreen("lose");
  }

  toggleWalkthrough(show, step = null, index = 0, total = 3) {
    if (!this.screenWalkthrough) return;
    this.screenWalkthrough.classList.toggle("hidden", !show);
    if (show && step) {
      this.wtBadge.textContent = `Step ${index + 1} of ${total}`;
      this.wtTitle.textContent = step.title;
      this.wtVisual.innerHTML = step.svg;
      this.wtText.textContent = step.text;
      this.btnWtBack.disabled = index === 0;
      this.btnWtBack.style.opacity = index === 0 ? "0.45" : "1";
      this.btnWtNext.textContent = index === total - 1 ? "Done" : "Next";
    }
  }

  applyAccessibility(save) {
    document.body.classList.toggle("large-text", Boolean(save.largeText));
    document.body.classList.toggle("reduced-motion", Boolean(save.reducedMotion));
    document.body.classList.toggle("high-contrast", Boolean(save.highContrast));
    if (this.btnLargeText) this.btnLargeText.textContent = `Large Text: ${save.largeText ? "On" : "Off"}`;
    if (this.btnReducedMotion) this.btnReducedMotion.textContent = `Reduced Motion: ${save.reducedMotion ? "On" : "Off"}`;
    if (this.btnHighContrast) this.btnHighContrast.textContent = `High Contrast: ${save.highContrast ? "On" : "Off"}`;
  }

  toggleOptions(show, difficulty = "medium") {
    if (!this.screenOptions) return;
    this.screenOptions.classList.toggle("hidden", !show);
    this.setDifficultyUI(difficulty);
  }

  setDifficultyUI(difficulty) {
    if (!this.btnDiffEasy || !this.btnDiffMedium || !this.btnDiffHard) return;
    this.btnDiffEasy.className = difficulty === "easy" ? "btn primary" : "btn secondary";
    this.btnDiffMedium.className = difficulty === "medium" ? "btn primary" : "btn secondary";
    this.btnDiffHard.className = difficulty === "hard" ? "btn primary" : "btn secondary";
  }

  toggleLevels(show, levels = [], currentIndex = 0, onSelect = null, highestLevel = 1) {
    if (!this.screenLevels) return;
    this.screenLevels.classList.toggle("hidden", !show);
    if (show && this.levelsList) {
      this.levelsList.innerHTML = "";
      levels.forEach((lvl, idx) => {
        const unlocked = lvl.id <= highestLevel;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = idx === currentIndex ? "btn primary" : "btn secondary";
        btn.textContent = unlocked ? `Level ${lvl.id}` : `Locked ${lvl.id}`;
        btn.title = unlocked ? lvl.name : `Complete Level ${lvl.id - 1} to unlock`;
        btn.disabled = !unlocked;
        btn.style.opacity = unlocked ? "1" : "0.45";
        if (unlocked && onSelect) {
          btn.addEventListener("click", () => onSelect(idx));
        }
        this.levelsList.appendChild(btn);
      });
    }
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
