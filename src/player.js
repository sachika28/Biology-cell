export class Player {
  constructor(x = 0, y = 0) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = 18;
    this.maxSpeed = 295;
    this.accel = 1400;
    this.drag = 5.2;
    this.health = 3;
    this.maxHealth = 3;
    this.invulnTimer = 0;
    this.pulse = 0;
    this.facingAngle = -Math.PI / 2;
    this.target = null; // { x, y } for click-to-move
    this.carriedPart = null; // holds one repair part at a time
  }

  reset(x, y, maxHealth = 3) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.maxHealth = maxHealth;
    this.health = maxHealth;
    this.invulnTimer = 0;
    this.target = null;
    this.carriedPart = null;
  }

  setTarget(x, y) {
    this.target = { x, y };
  }

  clearTarget() {
    this.target = null;
  }

  damage(amount = 1) {
    if (this.invulnTimer > 0) return false;
    this.health = Math.max(0, this.health - amount);
    this.invulnTimer = 1.2;
    return true;
  }

  _slideAlongNormal(nx, ny) {
    const dot = this.vx * nx + this.vy * ny;
    if (dot < 0) {
      this.vx -= dot * nx;
      this.vy -= dot * ny;
    }
  }

  resolveOrganelleCollisions(organelles) {
    const hitOrganelles = [];
    for (const org of organelles) {
      const dx = this.x - org.x;
      const dy = this.y - org.y;
      const dist = Math.hypot(dx, dy);
      const minDist = this.radius + org.radius;
      if (dist < minDist) {
        const nx = dist > 0.0001 ? dx / dist : 1;
        const ny = dist > 0.0001 ? dy / dist : 0;
        this.x = org.x + nx * minDist;
        this.y = org.y + ny * minDist;
        this._slideAlongNormal(nx, ny);
        hitOrganelles.push(org);
      }
    }
    return hitOrganelles;
  }

  update(dt, move, worldRadius) {
    this.pulse += dt * 4.5;
    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    }

    let dirX = move.x;
    let dirY = move.y;

    if (dirX !== 0 || dirY !== 0) {
      this.target = null;
    } else if (this.target) {
      const dx = this.target.x - this.x;
      const dy = this.target.y - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= 8) {
        this.target = null;
      } else {
        const slowFactor = Math.min(1, dist / 52);
        dirX = (dx / dist) * slowFactor;
        dirY = (dy / dist) * slowFactor;
      }
    }

    this.vx += dirX * this.accel * dt;
    this.vy += dirY * this.accel * dt;

    const damping = Math.exp(-this.drag * dt);
    this.vx *= damping;
    this.vy *= damping;

    const speed = Math.hypot(this.vx, this.vy);
    if (speed > this.maxSpeed) {
      this.vx = (this.vx / speed) * this.maxSpeed;
      this.vy = (this.vy / speed) * this.maxSpeed;
    }

    if (speed > 12) {
      this.facingAngle = Math.atan2(this.vy, this.vx);
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Smooth sliding collision inside the circular cell membrane
    const dist = Math.hypot(this.x, this.y);
    const limit = worldRadius - this.radius - 10;
    if (dist > limit && dist > 0) {
      const nx = -this.x / dist;
      const ny = -this.y / dist;
      this.x = -nx * limit;
      this.y = -ny * limit;
      this._slideAlongNormal(nx, ny);
      return true;
    }
    return false;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 12) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }

    // Soft glow aura
    const grad = ctx.createRadialGradient(0, 0, this.radius * 0.2, 0, 0, this.radius * 2);
    grad.addColorStop(0, "rgba(78, 230, 200, 0.35)");
    grad.addColorStop(1, "rgba(78, 230, 200, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 2, 0, Math.PI * 2);
    ctx.fill();

    // Rotate bot slightly toward movement direction
    ctx.rotate(this.facingAngle + Math.PI / 2);

    // Thruster puff when moving
    const speed = Math.hypot(this.vx, this.vy);
    if (speed > 25) {
      const flame = 5 + Math.sin(this.pulse * 4) * 3;
      ctx.fillStyle = "rgba(114, 239, 221, 0.7)";
      ctx.beginPath();
      ctx.moveTo(-5, this.radius - 3);
      ctx.lineTo(0, this.radius + flame + 4);
      ctx.lineTo(5, this.radius - 3);
      ctx.closePath();
      ctx.fill();
    }

    // Antenna
    ctx.strokeStyle = "#b8f7ec";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -this.radius + 2);
    ctx.lineTo(0, -this.radius - 7);
    ctx.stroke();
    ctx.fillStyle = this.carriedPart ? "#ffd166" : "#4ee6c8";
    ctx.beginPath();
    ctx.arc(0, -this.radius - 8, 3, 0, Math.PI * 2);
    ctx.fill();

    // Side repair clamps
    ctx.strokeStyle = "#d9fff8";
    ctx.lineWidth = 2.8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-13, -4);
    ctx.lineTo(-16, -15);
    ctx.moveTo(13, -4);
    ctx.lineTo(16, -15);
    ctx.stroke();

    // Bot body (rounded chassis)
    ctx.fillStyle = "#2ac4a8";
    ctx.strokeStyle = "#e8fffb";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-14, -12, 28, 25, 9);
    ctx.fill();
    ctx.stroke();

    // Visor
    ctx.fillStyle = "#08242b";
    ctx.beginPath();
    ctx.roundRect(-10, -7, 20, 10, 4);
    ctx.fill();

    // Eyes inside visor
    ctx.fillStyle = "#7fffe9";
    ctx.beginPath();
    ctx.arc(-4.5, -2, 2.2, 0, Math.PI * 2);
    ctx.arc(4.5, -2, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Carried repair part held in front clamps
    if (this.carriedPart) {
      ctx.save();
      ctx.translate(0, -22);
      ctx.fillStyle = this.carriedPart.color || "#ffd166";
      ctx.strokeStyle = "#fff8dc";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i < 6; i += 1) {
        const a = (i * Math.PI) / 3;
        const px = Math.cos(a) * 7.5;
        const py = Math.sin(a) * 7.5;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }
}
