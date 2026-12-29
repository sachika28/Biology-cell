export class InputController {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.pointerCanvas = { x: 0, y: 0 };
    this.pendingClick = null;
    this.pendingAction = false;
    this.virtualKeys = new Set();
    this.onTransform = null;

    this._toCanvasCoords = (clientX, clientY) => {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: clientX - rect.left,
        y: clientY - rect.top,
      };
    };

    this._onKeyDown = (e) => {
      const code = e.code;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code)) {
        e.preventDefault();
      }
      if (code === "Space" && !e.repeat) {
        this.pendingAction = true;
      }
      this.keys.add(code);
    };

    this._onKeyUp = (e) => {
      this.keys.delete(e.code);
    };

    this._onBlur = () => {
      this.keys.clear();
      this.pendingClick = null;
      this.pendingAction = false;
    };

    this._onPointerDown = (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      const pt = this._toCanvasCoords(e.clientX, e.clientY);
      this.pointerCanvas.x = pt.x;
      this.pointerCanvas.y = pt.y;
      const worldPt = this.onTransform ? this.onTransform(pt.x, pt.y) : pt;
      this.pendingClick = { x: worldPt.x, y: worldPt.y };
    };

    this._onPointerMove = (e) => {
      const pt = this._toCanvasCoords(e.clientX, e.clientY);
      this.pointerCanvas.x = pt.x;
      this.pointerCanvas.y = pt.y;
    };
  }

  setWorldTransform(fn) {
    this.onTransform = fn;
  }

  getPointerWorld() {
    if (typeof this.onTransform === "function") {
      return this.onTransform(this.pointerCanvas.x, this.pointerCanvas.y);
    }
    return { x: this.pointerCanvas.x, y: this.pointerCanvas.y };
  }

  consumeClick() {
    const click = this.pendingClick;
    this.pendingClick = null;
    return click;
  }

  consumeAction() {
    const action = this.pendingAction;
    this.pendingAction = false;
    return action;
  }

  attach() {
    window.addEventListener("keydown", this._onKeyDown);
    window.addEventListener("keyup", this._onKeyUp);
    window.addEventListener("blur", this._onBlur);
    this.canvas.addEventListener("pointerdown", this._onPointerDown);
    window.addEventListener("pointermove", this._onPointerMove);
  }

  detach() {
    window.removeEventListener("keydown", this._onKeyDown);
    window.removeEventListener("keyup", this._onKeyUp);
    window.removeEventListener("blur", this._onBlur);
    this.canvas.removeEventListener("pointerdown", this._onPointerDown);
    window.removeEventListener("pointermove", this._onPointerMove);
  }

  getMoveVector() {
    let x = 0;
    let y = 0;

    if (this.keys.has("ArrowLeft") || this.keys.has("KeyA") || this.virtualKeys.has("left")) x -= 1;
    if (this.keys.has("ArrowRight") || this.keys.has("KeyD") || this.virtualKeys.has("right")) x += 1;
    if (this.keys.has("ArrowUp") || this.keys.has("KeyW") || this.virtualKeys.has("up")) y -= 1;
    if (this.keys.has("ArrowDown") || this.keys.has("KeyS") || this.virtualKeys.has("down")) y += 1;

    const len = Math.hypot(x, y);
    if (len > 1) {
      x /= len;
      y /= len;
    }

    return { x, y };
  }
}
