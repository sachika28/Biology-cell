import { loadSave, writeSave } from "./save.js";
import { AudioSystem } from "./audio.js";
import { InputController } from "./input.js";
import { GuideBook } from "./guide.js";
import { Player } from "./player.js";
import {
  createOrganelles,
  createEnergySparks,
  updateOrganelles,
  updateSparks,
  drawOrganelles,
  drawSparks,
} from "./organelles.js";
import { createHazards, updateHazards, drawHazards } from "./hazards.js";
import { LEVELS, getLevel } from "./levels.js";
import { UIManager } from "./ui.js";

export class GameEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");

    this.save = loadSave();
    this.audio = new AudioSystem(this.save.muted);
    this.input = new InputController(canvas);
    this.guide = new GuideBook(this.save.discovered);
    this.ui = new UIManager();
    this.player = new Player();

    this.state = "menu"; // menu | playing | paused | level_clear | victory | game_over
    this.guideOpen = false;
    this.levelIndex = 0;
    this.score = 0;
    this.collectedInLevel = 0;
    this.organelles = [];
    this.sparks = [];
    this.hazards = [];
    this.ambientMotes = this._createAmbientMotes(28);
    this.rafId = null;
    this.lastTime = 0;
    this.width = 0;
    this.height = 0;
    this.worldRadius = LEVELS[0].worldRadius;

    this._onResize = () => this.resize();
    this._onShortcut = (e) => {
      if (e.code === "KeyP" || e.code === "Escape") {
        if (this.guideOpen) {
          this.closeGuide();
        } else if (this.state === "playing" || this.state === "paused") {
          this.togglePause();
        }
      } else if (e.code === "KeyH") {
        if (this.guideOpen) this.closeGuide();
        else this.openGuide();
      } else if (e.code === "KeyM") {
        this.toggleMute();
      }
    };
  }

  _createAmbientMotes(count) {
    return Array.from({ length: count }, () => ({
      angle: Math.random() * Math.PI * 2,
      dist: Math.random() * 0.92,
      size: 1.5 + Math.random() * 3,
      speed: (Math.random() - 0.5) * 0.14,
      alpha: 0.08 + Math.random() * 0.16,
    }));
  }

  init() {
    this.resize();
    window.addEventListener("resize", this._onResize);
    window.addEventListener("keydown", this._onShortcut);
    this.input.attach();

    this.ui.setMuteLabel(this.audio.muted);
    this.ui.updateMenuStats(this.save);
    this.ui.bind({
      onPlay: () => {
        this.audio.playClick();
        this.startNewGame();
      },
      onOpenGuide: () => {
        this.audio.playClick();
        this.openGuide();
      },
      onCloseGuide: () => {
        this.audio.playClick();
        this.closeGuide();
      },
      onToggleMute: () => this.toggleMute(),
      onTogglePause: () => {
        this.audio.playClick();
        this.togglePause();
      },
      onRestartLevel: () => {
        this.audio.playClick();
        this.loadLevel(this.levelIndex);
        this.state = "playing";
        this.ui.showScreen("playing");
      },
      onNextLevel: () => {
        this.audio.playClick();
        if (this.state === "victory") {
          this.startNewGame();
        } else {
          this.loadLevel(this.levelIndex + 1);
          this.state = "playing";
          this.ui.showScreen("playing");
        }
      },
      onBackToMenu: () => {
        this.audio.playClick();
        this.state = "menu";
        this.ui.updateMenuStats(this.save);
        this.ui.showScreen("menu");
      },
    });

    this.loadLevel(0);
    this.state = "menu";
    this.ui.showScreen("menu");

    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  startNewGame() {
    this.score = 0;
    this.levelIndex = 0;
    this.loadLevel(0);
    this.state = "playing";
    this.ui.showScreen("playing");
  }

  loadLevel(index) {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    const level = getLevel(this.levelIndex);
    this.worldRadius = level.worldRadius;
    this.collectedInLevel = 0;

    this.organelles = createOrganelles(level.organelles);
    this.hazards = createHazards(level.hazards);
    this.player.reset(0, this.worldRadius * 0.58, 3);
    this.sparks = createEnergySparks(level.targetSparks, this.worldRadius, [
      ...this.organelles,
      { x: this.player.x, y: this.player.y, radius: 42 },
    ]);

    this._updateHUD();
    this.ui.showToast(level.introTip, 4200);
  }

  openGuide() {
    this.guideOpen = true;
    this.ui.toggleGuide(true, this.guide.getAll());
  }

  closeGuide() {
    this.guideOpen = false;
    this.ui.toggleGuide(false);
  }

  togglePause() {
    if (this.state === "playing") {
      this.state = "paused";
      this.ui.showScreen("paused");
    } else if (this.state === "paused") {
      this.state = "playing";
      this.ui.showScreen("playing");
    }
  }

  toggleMute() {
    const muted = this.audio.toggleMute();
    this.save.muted = muted;
    writeSave(this.save);
    this.ui.setMuteLabel(muted);
  }

  _discover(id) {
    const entry = this.guide.discover(id);
    if (entry) {
      this.save.discovered = this.guide.toArray();
      writeSave(this.save);
      this.audio.playDiscover();
      this.ui.showToast(`Discovered: ${entry.name} (${entry.nickname}) — ${entry.description}`, 4800);
    }
  }

  _persistProgress() {
    if (this.score > this.save.bestScore) {
      this.save.bestScore = this.score;
    }
    const unlocked = this.levelIndex + 1;
    if (unlocked > this.save.highestLevel) {
      this.save.highestLevel = unlocked;
    }
    writeSave(this.save);
  }

  _updateHUD() {
    const level = getLevel(this.levelIndex);
    this.ui.updateHUD({
      health: this.player.health,
      maxHealth: this.player.maxHealth,
      score: this.score,
      level: level.id,
      objective: `${this.collectedInLevel}/${level.targetSparks} Energy Sparks`,
    });
  }

  update(dt) {
    for (const m of this.ambientMotes) {
      m.angle += m.speed * dt;
    }

    updateOrganelles(this.organelles, dt);
    updateSparks(this.sparks, dt);

    if (this.state !== "playing" || this.guideOpen) return;

    const move = this.input.getMoveVector();
    const touchedMembrane = this.player.update(dt, move, this.worldRadius);
    if (touchedMembrane) {
      this._discover("membrane");
    }

    updateHazards(this.hazards, dt, this.worldRadius);

    // Gentle organelle collisions (educational discovery + soft pushback)
    for (const org of this.organelles) {
      const dx = this.player.x - org.x;
      const dy = this.player.y - org.y;
      const dist = Math.hypot(dx, dy);
      const minDist = this.player.radius + org.radius;
      if (dist < minDist && dist > 0) {
        const nx = dx / dist;
        const ny = dy / dist;
        this.player.x = org.x + nx * minDist;
        this.player.y = org.y + ny * minDist;
        org.highlight = 1;
        this._discover(org.id);
      }
    }

    // Collect Energy Sparks
    for (const spark of this.sparks) {
      if (spark.collected) continue;
      const dist = Math.hypot(this.player.x - spark.x, this.player.y - spark.y);
      if (dist < this.player.radius + spark.radius + 4) {
        spark.collected = true;
        this.collectedInLevel += 1;
        this.score += 10;
        this.audio.playCollect();
        this._discover("energy");
        this._persistProgress();
        this._updateHUD();
      }
    }

    // Check hazard collisions
    for (const h of this.hazards) {
      const dist = Math.hypot(this.player.x - h.x, this.player.y - h.y);
      if (dist < this.player.radius + h.radius - 2) {
        this._discover("toxin");
        if (this.player.damage(1)) {
          this.audio.playHit();
          this._updateHUD();
          if (this.player.health <= 0) {
            this.state = "game_over";
            this._persistProgress();
            this.ui.showGameOver(this.score);
            return;
          }
        }
      }
    }

    // Check level completion
    const level = getLevel(this.levelIndex);
    if (this.collectedInLevel >= level.targetSparks) {
      this.audio.playLevelClear();
      const isVictory = this.levelIndex >= LEVELS.length - 1;
      if (!isVictory && this.levelIndex + 2 > this.save.highestLevel) {
        this.save.highestLevel = this.levelIndex + 2;
      }
      this._persistProgress();
      this.state = isVictory ? "victory" : "level_clear";
      this.ui.showLevelClear(level.name, this.score, isVictory);
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // Fit cell nicely on any screen size
    const available = Math.min(this.width, this.height) * 0.86;
    const scale = Math.min(1.15, available / (this.worldRadius * 2));

    ctx.save();
    ctx.translate(this.width / 2, this.height / 2 + 12);
    ctx.scale(scale, scale);

    // Cytoplasm (jelly inside the cell)
    const cellGrad = ctx.createRadialGradient(0, 0, 20, 0, 0, this.worldRadius);
    cellGrad.addColorStop(0, "#123f4f");
    cellGrad.addColorStop(0.75, "#0d2f3d");
    cellGrad.addColorStop(1, "#0a2531");
    ctx.fillStyle = cellGrad;
    ctx.beginPath();
    ctx.arc(0, 0, this.worldRadius, 0, Math.PI * 2);
    ctx.fill();

    // Soft floating motes inside the jelly
    for (const m of this.ambientMotes) {
      const mx = Math.cos(m.angle) * this.worldRadius * m.dist;
      const my = Math.sin(m.angle) * this.worldRadius * m.dist;
      ctx.fillStyle = `rgba(125, 240, 224, ${m.alpha})`;
      ctx.beginPath();
      ctx.arc(mx, my, m.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Outer Cell Membrane wall
    ctx.strokeStyle = "#4ee6c8";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(0, 0, this.worldRadius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(218, 255, 247, 0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, this.worldRadius - 7, 0, Math.PI * 2);
    ctx.stroke();

    drawOrganelles(ctx, this.organelles);
    drawSparks(ctx, this.sparks);
    drawHazards(ctx, this.hazards);
    this.player.draw(ctx);

    ctx.restore();
  }

  loop(timestamp) {
    const dt = Math.min(0.05, Math.max(0, (timestamp - this.lastTime) / 1000));
    this.lastTime = timestamp;

    this.update(dt);
    this.render();

    this.rafId = window.requestAnimationFrame((t) => this.loop(t));
  }
}
