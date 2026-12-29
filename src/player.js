export class Player {
  constructor(x = 0, y = 0) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = 18;
    this.maxSpeed = 290;
    this.accel = 1300;
    this.drag = 4.6;
    this.health = 3;
    this.maxHealth = 3;
    this.invulnTimer = 0;
    this.pulse = 0;
  }

  reset(x, y, maxHealth = 3) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.maxHealth = maxHealth;
    this.health = maxHealth;
    this.invulnTimer = 0;
  }

  damage(amount = 1) {
    if (this.invulnTimer > 0) return false;
    this.health = Math.max(0, this.health - amount);
    this.invulnTimer = 1.2;
    return true;
  }

  update(dt, move, worldRadius) {
    this.pulse += dt * 4;
    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    }

    this.vx += move.x * this.accel * dt;
    this.vy += move.y * this.accel * dt;

    const damping = Math.exp(-this.drag * dt);
    this.vx *= damping;
    this.vy *= damping;

    const speed = Math.hypot(this.vx, this.vy);
    if (speed > this.maxSpeed) {
      this.vx = (this.vx / speed) * this.maxSpeed;
      this.vy = (this.vy / speed) * this.maxSpeed;
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Gentle bounce inside the circular cell membrane
    const dist = Math.hypot(this.x, this.y);
    const limit = worldRadius - this.radius - 10;
    if (dist > limit && dist > 0) {
      const nx = this.x / dist;
      const ny = this.y / dist;
      this.x = nx * limit;
      this.y = ny * limit;
      const dot = this.vx * nx + this.vy * ny;
      if (dot > 0) {
        this.vx -= 1.5 * dot * nx;
        this.vy -= 1.5 * dot * ny;
      }
      return true; // touched membrane
    }
    return false;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 12) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }

    const r = this.radius + Math.sin(this.pulse) * 1.4;

    // Soft glow
    const grad = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.9);
    grad.addColorStop(0, "rgba(78, 230, 200, 0.45)");
    grad.addColorStop(1, "rgba(78, 230, 200, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.9, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.fillStyle = "#5ef2d6";
    ctx.strokeStyle = "#e8fffb";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Friendly eyes
    const lookX = Math.max(-4, Math.min(4, this.vx * 0.018));
    const lookY = Math.max(-4, Math.min(4, this.vy * 0.018));
    ctx.fillStyle = "#08242b";
    ctx.beginPath();
    ctx.arc(-5.5 + lookX, -2.5 + lookY, 2.7, 0, Math.PI * 2);
    ctx.arc(5.5 + lookX, -2.5 + lookY, 2.7, 0, Math.PI * 2);
    ctx.fill();

    // Small smile
    ctx.strokeStyle = "#08242b";
    ctx.lineWidth = 1.8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(lookX, 2 + lookY, 4.5, 0.2, Math.PI - 0.2);
    ctx.stroke();

    ctx.restore();
  }
}
