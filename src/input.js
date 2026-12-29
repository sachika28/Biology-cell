export class InputController {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.pointerActive = false;
    this.pointerOrigin = { x: 0, y: 0 };
    this.pointerCurrent = { x: 0, y: 0 };

    this._onKeyDown = (e) => {
      const code = e.code;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code)) {
        e.preventDefault();
      }
      this.keys.add(code);
    };

    this._onKeyUp = (e) => {
      this.keys.delete(e.code);
    };

    this._onBlur = () => {
      this.keys.clear();
      this.pointerActive = false;
    };

    this._onPointerDown = (e) => {
      this.pointerActive = true;
      this.pointerOrigin.x = e.clientX;
      this.pointerOrigin.y = e.clientY;
      this.pointerCurrent.x = e.clientX;
      this.pointerCurrent.y = e.clientY;
    };

    this._onPointerMove = (e) => {
      if (!this.pointerActive) return;
      this.pointerCurrent.x = e.clientX;
      this.pointerCurrent.y = e.clientY;
    };

    this._onPointerUp = () => {
      this.pointerActive = false;
    };
  }

  attach() {
    window.addEventListener("keydown", this._onKeyDown);
    window.addEventListener("keyup", this._onKeyUp);
    window.addEventListener("blur", this._onBlur);
    this.canvas.addEventListener("pointerdown", this._onPointerDown);
    window.addEventListener("pointermove", this._onPointerMove);
    window.addEventListener("pointerup", this._onPointerUp);
    window.addEventListener("pointercancel", this._onPointerUp);
  }

  detach() {
    window.removeEventListener("keydown", this._onKeyDown);
    window.removeEventListener("keyup", this._onKeyUp);
    window.removeEventListener("blur", this._onBlur);
    this.canvas.removeEventListener("pointerdown", this._onPointerDown);
    window.removeEventListener("pointermove", this._onPointerMove);
    window.removeEventListener("pointerup", this._onPointerUp);
    window.removeEventListener("pointercancel", this._onPointerUp);
  }

  getMoveVector() {
    let x = 0;
    let y = 0;

    if (this.keys.has("ArrowLeft") || this.keys.has("KeyA")) x -= 1;
    if (this.keys.has("ArrowRight") || this.keys.has("KeyD")) x += 1;
    if (this.keys.has("ArrowUp") || this.keys.has("KeyW")) y -= 1;
    if (this.keys.has("ArrowDown") || this.keys.has("KeyS")) y += 1;

    if (x === 0 && y === 0 && this.pointerActive) {
      const dx = this.pointerCurrent.x - this.pointerOrigin.x;
      const dy = this.pointerCurrent.y - this.pointerOrigin.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 8) {
        const scale = Math.min(1, dist / 60);
        x = (dx / dist) * scale;
        y = (dy / dist) * scale;
      }
    }

    const len = Math.hypot(x, y);
    if (len > 1) {
      x /= len;
      y /= len;
    }

    return { x, y };
  }
}
