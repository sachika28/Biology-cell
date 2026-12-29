import { loadSave, writeSave } from "./save.js";
import { AudioSystem } from "./audio.js";
import { InputController } from "./input.js";
import { GuideBook, GUIDE_ENTRIES } from "./guide.js";
import { Player } from "./player.js";
import {
  createOrganelles,
  createEnergySparks,
  updateOrganelles,
  updateSparks,
  drawOrganelles,
  drawRepairStation,
  drawSparks,
} from "./organelles.js";
import { createHazards, updateHazards, drawHazards } from "./hazards.js";
import { LEVELS, getLevel } from "./levels.js";
import { UIManager } from "./ui.js";

const FIXED_DT = 1 / 60;
const MAX_FRAME_DT = 0.25;
const PICKUP_RADIUS = 38;
const PLACE_ORGANELLE_PADDING = 34;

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

    // Explicit states: home | playing | paused | level_complete | win | lose
    this.state = "home";
    this.guideOpen = false;
    this.levelsOpen = false;
    this.optionsOpen = false;
    this.walkthroughOpen = false;
    this.walkthroughStep = 0;
    this.levelIndex = 0;
    this.score = 0;
    this.elapsedTime = 0;
    this.timeLimitSec = LEVELS[0].timeLimitSec || 120;
    this.repairsDone = 0;
    this.collectedInLevel = 0;
    this.organelles = [];
    this.sparks = [];
    this.hazards = [];
    this.wasteBlobs = [];
    this.repairParts = [];
    this.repairStation = null;
    this.ambientMotes = this._createAmbientMotes(28);

    this.rafId = null;
    this.lastTime = 0;
    this.accumulator = 0;

    this.width = 0;
    this.height = 0;
    this.worldRadius = LEVELS[0].worldRadius;
    this.viewScale = 1;
    this.viewCenterX = 0;
    this.viewCenterY = 0;

    this._onResize = () => this.resize();
    this._onVisibilityChange = () => {
      if (document.hidden && this.state === "playing") {
        this.pauseGame("Paused while you were away.");
      }
    };
    this._onWindowBlur = () => {
      if (this.state === "playing") {
        this.pauseGame("Paused while the window was inactive.");
      }
    };
    this._onShortcut = (e) => {
      if (e.code === "KeyP" || e.code === "Escape") {
        if (this.guideOpen) {
          this.closeGuide();
        } else if (this.levelsOpen) {
          this.closeLevels();
        } else if (this.state === "playing" || this.state === "paused") {
          this.togglePause();
        }
      } else if (e.code === "KeyG" || e.code === "KeyH") {
        if (this.guideOpen) this.closeGuide();
        else this.openGuide();
      } else if (e.code === "KeyR") {
        if (this.state !== "home" && !this.guideOpen && !this.levelsOpen) {
          this.audio.playClick();
          this.loadLevel(this.levelIndex);
          this.state = "playing";
          this.accumulator = 0;
          this.ui.showScreen("playing");
        }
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

  _createRepairParts(station) {
    if (!station) return [];
    return [
      { id: "part_1", x: station.x - 58, y: station.y + 4, color: "#ffd166", radius: 11, placed: false },
      { id: "part_2", x: station.x + 58, y: station.y + 4, color: "#74e8ff", radius: 11, placed: false },
    ];
  }

  screenToWorld(canvasX, canvasY) {
    return {
      x: (canvasX - this.viewCenterX) / this.viewScale,
      y: (canvasY - this.viewCenterY) / this.viewScale,
    };
  }

  _updateViewTransform() {
    const measuredHud = this.ui ? this.ui.getHudHeight() : 0;
    const hudReserveTop = measuredHud > 0 ? Math.ceil(measuredHud) + 18 : 88;
    const usableW = Math.max(200, this.width - 28);
    const usableH = Math.max(200, this.height - hudReserveTop - 20);
    const diameter = this.worldRadius * 2 + 24;
    this.viewScale = Math.max(0.25, Math.min(1.18, Math.min(usableW / diameter, usableH / diameter)));
    this.viewCenterX = this.width / 2;
    this.viewCenterY = hudReserveTop + usableH / 2;
  }

  init() {
    this.resize();
    this.input.setWorldTransform((x, y) => this.screenToWorld(x, y));

    window.addEventListener("resize", this._onResize);
    document.addEventListener("visibilitychange", this._onVisibilityChange);
    window.addEventListener("blur", this._onWindowBlur);
    window.addEventListener("keydown", this._onShortcut);
    this.input.attach();

    this.ui.setMuteLabel(this.audio.muted);
    this.ui.applyAccessibility(this.save);
    this.ui.updateMenuStats(this.save);
    this._bindTouchButtons();
    this.ui.bind({
      onPlay: () => {
        this.audio.playClick();
        this.startNewGame();
      },
      onOpenWalkthrough: () => {
        this.audio.playClick();
        this.openWalkthrough();
      },
      onWalkthroughBack: () => {
        this.audio.playClick();
        this.stepWalkthrough(-1);
      },
      onWalkthroughNext: () => {
        this.audio.playClick();
        this.stepWalkthrough(1);
      },
      onWalkthroughSkip: () => {
        this.audio.playClick();
        this.closeWalkthrough();
      },
      onOpenGuide: () => {
        this.audio.playClick();
        this.openGuide();
      },
      onCloseGuide: () => {
        this.audio.playClick();
        this.closeGuide();
      },
      onOpenLevels: () => {
        this.audio.playClick();
        this.openLevels();
      },
      onCloseLevels: () => {
        this.audio.playClick();
        this.closeLevels();
      },
      onOpenOptions: () => {
        this.audio.playClick();
        this.optionsOpen = true;
        this.ui.toggleOptions(true, this.save.difficulty);
      },
      onCloseOptions: () => {
        this.audio.playClick();
        this.optionsOpen = false;
        this.ui.toggleOptions(false, this.save.difficulty);
      },
      onSetDifficulty: (diff) => {
        this.audio.playClick();
        this.save.difficulty = diff;
        writeSave(this.save);
        this.ui.setDifficultyUI(diff);
        this.ui.showToast(`Difficulty set to ${diff.toUpperCase()}.`, 2200);
      },
      onToggleOption: (key) => {
        this.audio.playClick();
        this.save[key] = !this.save[key];
        writeSave(this.save);
        this.ui.applyAccessibility(this.save);
        this._updateViewTransform();
      },
      onToggleMute: () => this.toggleMute(),
      onHint: () => {
        this.audio.playClick();
        this.giveHint();
      },
      onTogglePause: () => {
        this.audio.playClick();
        this.togglePause();
      },
      onRestartLevel: () => {
        this.audio.playClick();
        this.loadLevel(this.levelIndex, this.state === "level_complete");
        this.state = "playing";
        this.accumulator = 0;
        this.ui.showScreen("playing");
      },
      onNextLevel: () => {
        this.audio.playClick();
        this.loadLevel(this.levelIndex + 1);
        this.state = "playing";
        this.accumulator = 0;
        this.ui.showScreen("playing");
      },
      onGoHome: () => {
        this.audio.playClick();
        this.state = "home";
        this.ui.updateMenuStats(this.save);
        this.ui.showScreen("home");
      },
    });

    this.loadLevel(0);
    this.state = "home";
    this.ui.showScreen("home");
    if (!this.save.walkthroughSeen) {
      this.openWalkthrough();
    }

    this.lastTime = performance.now();
    this.rafId = window.requestAnimationFrame((t) => this.loop(t));
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this._updateViewTransform();
  }

  startNewGame() {
    this.score = 0;
    this.elapsedTime = 0;
    this.repairsDone = 0;
    this.levelIndex = 0;
    this.loadLevel(0);
    this.state = "playing";
    this.accumulator = 0;
    this.ui.showScreen("playing");
    this._updateViewTransform();
  }

  loadLevel(index, shufflePositions = false) {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    const level = getLevel(this.levelIndex);
    this.worldRadius = level.worldRadius;
    this.elapsedTime = 0;
    this.hintsUsedInLevel = 0;
    this.mistakesInLevel = 0;
    const baseLimit = Number.isFinite(level.timeLimitSec) ? level.timeLimitSec : 120;
    if (this.save.difficulty === "easy" || baseLimit === 0) {
      this.timeLimitSec = 0;
    } else if (this.save.difficulty === "hard") {
      this.timeLimitSec = Math.max(45, Math.round(baseLimit * 0.75));
    } else {
      this.timeLimitSec = baseLimit;
    }
    this._updateViewTransform();
    this.collectedInLevel = 0;

    const orgDefs = shufflePositions
      ? (() => {
          const slots = level.organelles.map((o) => ({ x: o.x, y: o.y }));
          for (let i = slots.length - 1; i > 0; i -= 1) {
            const j = Math.floor(Math.random() * (i + 1));
            [slots[i], slots[j]] = [slots[j], slots[i]];
          }
          return level.organelles.map((o, i) => ({ ...o, x: slots[i].x, y: slots[i].y }));
        })()
      : level.organelles;

    this.organelles = createOrganelles(orgDefs);
    this.repairTask = level.repairTask || null;
    this.repairSolved = !this.repairTask;
    this.hintStage = 0;
    this.repairBonus = 30;
    if (this.repairTask) {
      const target = this.organelles.find((o) => o.id === this.repairTask.targetId);
      if (target) target.damaged = true;
    }
    this.hazards = createHazards(level.hazards);
    this.wasteBlobs = (level.wasteBlobs || []).map((w) => ({ ...w, cleared: false }));
    this.repairStation = level.repairStation || { x: 0, y: this.worldRadius * 0.6, radius: 28, label: "Repair Station" };
    this.repairParts = this._createRepairParts(this.repairStation);
    this.player.reset(this.repairStation.x, this.repairStation.y - 52, 3);
    this.sparks = createEnergySparks(level.targetSparks, this.worldRadius, [
      ...this.organelles,
      ...this.repairParts,
      this.repairStation,
      { x: this.player.x, y: this.player.y, radius: 42 },
    ]);

    this._updateHUD();
    const introMsg = this.repairTask
      ? `Problem: ${this.repairTask.problem} ${level.introTip}`
      : level.introTip;
    this.ui.showToast(introMsg, 5200);
  }

  _getWalkthroughSteps() {
    return [
      {
        title: "Pick Up a Part",
        text: "Move near a hex repair part at the Repair Station and press Space or click it.",
        svg: `<svg viewBox="0 0 220 90" width="220" height="90" aria-hidden="true">
          <rect x="4" y="4" width="212" height="82" rx="14" fill="#0d2f3d" stroke="rgba(78,230,200,0.45)" stroke-width="2"/>
          <circle cx="150" cy="45" r="24" fill="none" stroke="#ffd166" stroke-width="2" stroke-dasharray="5 4"/>
          <polygon points="150,31 162,38 162,52 150,59 138,52 138,38" fill="#ffd166" stroke="#fff8dc" stroke-width="2"/>
          <rect x="48" y="31" width="28" height="28" rx="8" fill="#2ac4a8" stroke="#e8fffb" stroke-width="2"/>
          <circle cx="57" cy="43" r="2.2" fill="#7fffe9"/><circle cx="67" cy="43" r="2.2" fill="#7fffe9"/>
          <line x1="84" y1="45" x2="118" y2="45" stroke="#4ee6c8" stroke-width="3" stroke-linecap="round"/>
          <polygon points="118,39 130,45 118,51" fill="#4ee6c8"/>
        </svg>`,
      },
      {
        title: "Carry It to the Damaged Part",
        text: "The bot carries one part at a time—follow the glowing dashed ring to the damaged organelle.",
        svg: `<svg viewBox="0 0 220 90" width="220" height="90" aria-hidden="true">
          <rect x="4" y="4" width="212" height="82" rx="14" fill="#0d2f3d" stroke="rgba(78,230,200,0.45)" stroke-width="2"/>
          <rect x="44" y="31" width="28" height="28" rx="8" fill="#2ac4a8" stroke="#e8fffb" stroke-width="2"/>
          <polygon points="82,36 90,41 90,49 82,54 74,49 74,41" fill="#ffd166" stroke="#fff8dc" stroke-width="1.5"/>
          <line x1="98" y1="45" x2="128" y2="45" stroke="#ffd166" stroke-width="3" stroke-linecap="round"/>
          <polygon points="128,39 140,45 128,51" fill="#ffd166"/>
          <circle cx="170" cy="45" r="22" fill="none" stroke="#ffd166" stroke-width="2.5" stroke-dasharray="5 4"/>
          <ellipse cx="170" cy="45" rx="17" ry="11" fill="#c9621d" stroke="#ffb870" stroke-width="2"/>
        </svg>`,
      },
      {
        title: "Place It to Repair!",
        text: "Press Space or click near the damaged organelle to place the part and fix the cell.",
        svg: `<svg viewBox="0 0 220 90" width="220" height="90" aria-hidden="true">
          <rect x="4" y="4" width="212" height="82" rx="14" fill="#0d2f3d" stroke="rgba(78,230,200,0.45)" stroke-width="2"/>
          <circle cx="110" cy="45" r="30" fill="rgba(78,230,200,0.18)" stroke="#4ee6c8" stroke-width="2.5"/>
          <ellipse cx="110" cy="45" rx="22" ry="14" fill="#c9621d" stroke="#ffb870" stroke-width="2"/>
          <polyline points="98,45 106,53 122,36" fill="none" stroke="#4ee6c8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`,
      },
    ];
  }

  openWalkthrough() {
    this.walkthroughOpen = true;
    this.walkthroughStep = 0;
    const steps = this._getWalkthroughSteps();
    this.ui.toggleWalkthrough(true, steps[0], 0, steps.length);
  }

  stepWalkthrough(delta) {
    const steps = this._getWalkthroughSteps();
    const next = this.walkthroughStep + delta;
    if (next < 0) return;
    if (next >= steps.length) {
      this.closeWalkthrough();
      return;
    }
    this.walkthroughStep = next;
    this.ui.toggleWalkthrough(true, steps[next], next, steps.length);
  }

  closeWalkthrough() {
    this.walkthroughOpen = false;
    this.ui.toggleWalkthrough(false);
    if (!this.save.walkthroughSeen) {
      this.save.walkthroughSeen = true;
      writeSave(this.save);
    }
  }

  openGuide() {
    this.closeLevels();
    this.guideOpen = true;
    this.ui.toggleGuide(true, this.guide.getAll());
  }

  closeGuide() {
    this.guideOpen = false;
    this.ui.toggleGuide(false);
  }

  openLevels() {
    this.closeGuide();
    this.levelsOpen = true;
    this.ui.toggleLevels(true, LEVELS, this.levelIndex, (idx) => {
      this.audio.playClick();
      this.closeLevels();
      this.loadLevel(idx);
      this.state = "playing";
      this.accumulator = 0;
      this.ui.showScreen("playing");
      this._updateViewTransform();
    }, this.save.highestLevel);
  }

  closeLevels() {
    this.levelsOpen = false;
    this.ui.toggleLevels(false);
  }

  pauseGame(toastMessage = null) {
    if (this.state !== "playing") return;
    this.state = "paused";
    this.accumulator = 0;
    this.ui.showScreen("paused");
    if (toastMessage) {
      this.ui.showToast(toastMessage, 2400);
    }
  }

  togglePause() {
    if (this.state === "playing") {
      this.pauseGame();
    } else if (this.state === "paused") {
      this.state = "playing";
      this.accumulator = 0;
      this.lastTime = performance.now();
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
      this.ui.showToast(`Discovered: ${entry.name} (${entry.comparison}) — ${entry.job}`, 4800);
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

  _bindTouchButtons() {
    const bindDir = (id, dir) => {
      const el = document.getElementById(id);
      if (!el) return;
      const down = (e) => {
        e.preventDefault();
        this.input.virtualKeys.add(dir);
      };
      const up = () => this.input.virtualKeys.delete(dir);
      el.addEventListener("pointerdown", down);
      el.addEventListener("pointerup", up);
      el.addEventListener("pointerleave", up);
      el.addEventListener("pointercancel", up);
    };
    bindDir("btn-touch-up", "up");
    bindDir("btn-touch-down", "down");
    bindDir("btn-touch-left", "left");
    bindDir("btn-touch-right", "right");

    const act = document.getElementById("btn-touch-action");
    if (act) {
      act.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        if (this.state === "playing" && !this.guideOpen && !this.levelsOpen) {
          this._tryPickupOrPlace(null);
        }
      });
    }
  }

  _updateHUD() {
    const level = getLevel(this.levelIndex);
    const carryText = this.player.carriedPart ? " • Carrying Part" : "";
    const objText =
      this.repairTask && !this.repairSolved
        ? `Fix: ${this.repairTask.problem}${carryText}`
        : `${this.collectedInLevel}/${level.targetSparks} Energy Sparks${carryText}`;
    const remaining = this.timeLimitSec > 0 ? Math.max(0, this.timeLimitSec - this.elapsedTime) : null;
    this.ui.updateHUD({
      health: this.player.health,
      maxHealth: this.player.maxHealth,
      score: this.score,
      level: level.id,
      totalLevels: LEVELS.length,
      timeSec: remaining,
      repairsDone: this.repairsDone,
      objective: objText,
    });
    this._updateViewTransform();
  }

  giveHint() {
    if (this.state !== "playing") return;
    if (!this.repairTask || this.repairSolved) {
      this.ui.showToast("The repair is done! Collect the remaining golden Energy Sparks to finish.", 3200);
      return;
    }
    this.hintsUsedInLevel += 1;
    this.repairBonus = Math.max(5, this.repairBonus - 5);
    if (this.hintStage === 0) {
      this.hintStage = 1;
      this.ui.showToast(`Hint: ${this.repairTask.clue}`, 5000);
    } else {
      this.hintStage = 2;
      const target = this.organelles.find((o) => o.id === this.repairTask.targetId);
      if (target) {
        target.highlight = 2.5;
      }
      this.ui.showToast(`Highlighted! Bring a hex repair part to the glowing ${target ? target.label : "organelle"}.`, 5000);
    }
  }

  _tryPickupOrPlace(targetPoint = null) {
    if (!this.player.carriedPart) {
      let bestPart = null;
      let bestDist = PICKUP_RADIUS;
      for (const part of this.repairParts) {
        if (part.placed) continue;
        const distPlayer = Math.hypot(this.player.x - part.x, this.player.y - part.y);
        const distClick = targetPoint
          ? Math.hypot(targetPoint.x - part.x, targetPoint.y - part.y)
          : distPlayer;
        if (distPlayer <= PICKUP_RADIUS && distClick <= PICKUP_RADIUS && distPlayer <= bestDist) {
          bestDist = distPlayer;
          bestPart = part;
        }
      }
      if (bestPart) {
        this.player.carriedPart = bestPart;
        this.repairParts = this.repairParts.filter((p) => p !== bestPart);
        this.audio.playPickup();
        this.ui.showToast("Picked up a repair part! Bring it to a cell part and press Space or click to place it.", 3000);
        this._updateHUD();
        return true;
      }
      return false;
    }

    // Carrying a part: check if placing near an organelle
    const part = this.player.carriedPart;
    const nearbyOrg = this.organelles.find(
      (org) => Math.hypot(this.player.x - org.x, this.player.y - org.y) <= org.radius + this.player.radius + PLACE_ORGANELLE_PADDING
    );

    if (nearbyOrg) {
      if (this.repairTask && !this.repairSolved) {
        if (nearbyOrg.id === this.repairTask.targetId) {
          this.player.carriedPart = null;
          nearbyOrg.damaged = false;
          nearbyOrg.highlight = 1;
          this.repairSolved = true;
          this.repairsDone += 1;
          if (nearbyOrg.id === "lysosome") {
            this.wasteBlobs.forEach((w) => {
              w.cleared = true;
            });
          }
          const bonus = Math.max(5, this.repairBonus);
          this.score += bonus;
          this.audio.playRepair();
          this._discover(nearbyOrg.id);
          this._persistProgress();
          this.ui.showToast(`Fixed! ${this.repairTask.explanation} (+${bonus} Energy bonus)`, 6000);
          this._updateHUD();
          return true;
        }
        this.mistakesInLevel += 1;
        this.repairBonus = Math.max(5, this.repairBonus - 5);
        this.audio.playWrong();
        const entry = GUIDE_ENTRIES.find((g) => g.id === nearbyOrg.id);
        const explain = entry
          ? `${entry.name} (${entry.comparison}): ${entry.job}`
          : `${nearbyOrg.label} does a different job.`;
        this.ui.showToast(`Good try! ${explain} Keep carrying the part and try again.`, 5400);
        return true;
      }

      this.player.carriedPart = null;
      nearbyOrg.highlight = 1;
      this.score += 20;
      this.audio.playDiscover();
      this._discover(nearbyOrg.id);
      this._persistProgress();
      this.ui.showToast(`Nice! Placed repair part near the ${nearbyOrg.label} (+20 Energy).`, 3200);
      this._updateHUD();
      return true;
    }

    // Place the part gently on the floor inside the cell
    const angle = this.player.facingAngle;
    const dropX = this.player.x + Math.cos(angle) * 26;
    const dropY = this.player.y + Math.sin(angle) * 26;
    const dropDist = Math.hypot(dropX, dropY);
    const maxDist = this.worldRadius - 26;
    const clampedX = dropDist > maxDist ? (dropX / dropDist) * maxDist : dropX;
    const clampedY = dropDist > maxDist ? (dropY / dropDist) * maxDist : dropY;

    this.repairParts.push({
      ...part,
      x: clampedX,
      y: clampedY,
    });
    this.player.carriedPart = null;
    this.audio.playClick();
    this._updateHUD();
    return true;
  }

  fixedUpdate(dt) {
    for (const m of this.ambientMotes) {
      m.angle += m.speed * dt;
    }

    updateOrganelles(this.organelles, dt);
    updateSparks(this.sparks, dt);

    if (this.state !== "playing" || this.guideOpen || this.levelsOpen) return;

    if (this.timeLimitSec > 0) {
      const prevSec = Math.floor(this.elapsedTime);
      this.elapsedTime += dt;
      if (Math.floor(this.elapsedTime) !== prevSec) {
        this._updateHUD();
      }
      if (this.elapsedTime >= this.timeLimitSec) {
        this.state = "lose";
        this._persistProgress();
        this.ui.showLose(this.score);
        return;
      }
    }

    // Handle Space action
    if (this.input.consumeAction()) {
      this._tryPickupOrPlace(null);
    }

    // Handle click (either pick up/place nearby, or click-to-move)
    const click = this.input.consumeClick();
    if (click) {
      const interacted = this._tryPickupOrPlace(click);
      if (!interacted) {
        this.player.setTarget(click.x, click.y);
      }
    }

    const move = this.input.getMoveVector();
    const inWaste = this.wasteBlobs.some(
      (w) => !w.cleared && Math.hypot(this.player.x - w.x, this.player.y - w.y) < w.radius + this.player.radius * 0.6
    );
    const speedMove = inWaste ? { x: move.x * 0.45, y: move.y * 0.45 } : move;
    const touchedMembrane = this.player.update(dt, speedMove, this.worldRadius);
    if (touchedMembrane) {
      this._discover("membrane");
    }

    // Smooth sliding collisions around organelles
    const hitOrganelles = this.player.resolveOrganelleCollisions(this.organelles);
    for (const org of hitOrganelles) {
      org.highlight = 1;
      this._discover(org.id);
    }

    updateHazards(this.hazards, dt, this.worldRadius);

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

    // Check hazard (virus/toxin) collisions with knockback
    for (const h of this.hazards) {
      const dx = this.player.x - h.x;
      const dy = this.player.y - h.y;
      const dist = Math.hypot(dx, dy);
      if (dist < this.player.radius + h.radius - 2) {
        this._discover("toxin");
        const nx = dist > 0.0001 ? dx / dist : 1;
        const ny = dist > 0.0001 ? dy / dist : 0;
        this.player.vx = nx * 240;
        this.player.vy = ny * 240;
        this.player.clearTarget();
        if (this.player.damage(1)) {
          this.audio.playHazardWarning();
          this._updateHUD();
          if (this.player.health <= 0) {
            this.state = "lose";
            this._persistProgress();
            this.ui.showLose(this.score);
            return;
          }
        }
      }
    }

    // Check level completion / win
    const level = getLevel(this.levelIndex);
    if (this.collectedInLevel >= level.targetSparks) {
      this.audio.playLevelClear();
      const isWin = this.levelIndex >= LEVELS.length - 1;
      if (!isWin && this.levelIndex + 2 > this.save.highestLevel) {
        this.save.highestLevel = this.levelIndex + 2;
      }
      this._persistProgress();
      if (isWin) {
        this.state = "win";
        this.ui.showWin(this.score, this.repairsDone);
      } else {
        const fastEnough = this.timeLimitSec === 0 || this.elapsedTime <= this.timeLimitSec * 0.75;
        let stars = 1;
        if (this.mistakesInLevel <= 1 && this.hintsUsedInLevel <= 1) stars = 2;
        if (this.mistakesInLevel === 0 && this.hintsUsedInLevel === 0 && fastEnough) stars = 3;
        if (!this.save.starsByLevel) this.save.starsByLevel = {};
        const prevStars = this.save.starsByLevel[level.id] || 0;
        if (stars > prevStars) {
          this.save.starsByLevel[level.id] = stars;
          writeSave(this.save);
        }
        const recap = level.organelles
          .map((o) => {
            const g = GUIDE_ENTRIES.find((item) => item.id === o.id);
            return g ? `${g.name} (${g.comparison})` : o.label;
          })
          .join(" • ");
        this.state = "level_complete";
        this.ui.showLevelComplete(level.name, this.score, stars, recap);
      }
    }
  }

  _drawRepairParts(ctx) {
    for (const part of this.repairParts) {
      ctx.save();
      ctx.translate(part.x, part.y);
      ctx.fillStyle = part.color;
      ctx.strokeStyle = "#fff8dc";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 6; i += 1) {
        const a = (i * Math.PI) / 3;
        const px = Math.cos(a) * part.radius;
        const py = Math.sin(a) * part.radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    ctx.save();
    ctx.translate(this.viewCenterX, this.viewCenterY);
    ctx.scale(this.viewScale, this.viewScale);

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

    // Plant cell outer stiff Cell Wall frame
    const activeLevel = getLevel(this.levelIndex);
    if (activeLevel.isPlantCell) {
      ctx.strokeStyle = "#86efac";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.roundRect(
        -this.worldRadius - 12,
        -this.worldRadius - 12,
        (this.worldRadius + 12) * 2,
        (this.worldRadius + 12) * 2,
        42
      );
      ctx.stroke();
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

    // Subtle click-to-move destination ring
    if (this.player.target) {
      ctx.strokeStyle = "rgba(78, 230, 200, 0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(this.player.target.x, this.player.target.y, 9, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Waste blobs (slow the bot until a lysosome clears them)
    for (const w of this.wasteBlobs) {
      if (w.cleared) continue;
      ctx.save();
      ctx.fillStyle = "rgba(138, 154, 91, 0.45)";
      ctx.strokeStyle = "#b5c976";
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    drawRepairStation(ctx, this.repairStation);
    drawOrganelles(ctx, this.organelles);
    this._drawRepairParts(ctx);
    drawSparks(ctx, this.sparks);
    drawHazards(ctx, this.hazards);
    this.player.draw(ctx);

    ctx.restore();
  }

  loop(timestamp) {
    const rawDt = Math.max(0, (timestamp - this.lastTime) / 1000);
    this.lastTime = timestamp;

    const frameDt = Math.min(MAX_FRAME_DT, rawDt);
    this.accumulator += frameDt;

    while (this.accumulator >= FIXED_DT) {
      this.fixedUpdate(FIXED_DT);
      this.accumulator -= FIXED_DT;
    }

    this.render();
    this.rafId = window.requestAnimationFrame((t) => this.loop(t));
  }
}
