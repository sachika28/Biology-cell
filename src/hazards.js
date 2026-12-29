export function createHazards(definitions = []) {
  return definitions.map((def, index) => ({
    id: `hazard_${index}`,
    x: def.x,
    y: def.y,
    vx: def.vx,
    vy: def.vy,
    radius: def.radius || 16,
    phase: index * 1.7,
    type: "toxin",
  }));
}

export function updateHazards(hazards, dt, worldRadius) {
  for (const h of hazards) {
    h.phase += dt * 3.2;
    h.x += h.vx * dt;
    h.y += h.vy * dt;

    const dist = Math.hypot(h.x, h.y);
    const limit = worldRadius - h.radius - 16;
    if (dist > limit && dist > 0) {
      const nx = h.x / dist;
      const ny = h.y / dist;
      h.x = nx * limit;
      h.y = ny * limit;
      const dot = h.vx * nx + h.vy * ny;
      if (dot > 0) {
        h.vx -= 2 * dot * nx;
        h.vy -= 2 * dot * ny;
      }
    }
  }
}

export function drawHazards(ctx, hazards) {
  for (const h of hazards) {
    ctx.save();
    ctx.translate(h.x, h.y);
    ctx.rotate(h.phase * 0.35);

    // Subtle warning glow
    const grad = ctx.createRadialGradient(0, 0, h.radius * 0.3, 0, 0, h.radius * 1.7);
    grad.addColorStop(0, "rgba(255, 107, 107, 0.38)");
    grad.addColorStop(1, "rgba(255, 107, 107, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, h.radius * 1.7, 0, Math.PI * 2);
    ctx.fill();

    // Spiky blob
    const spikes = 8;
    ctx.fillStyle = "#e04848";
    ctx.strokeStyle = "#ffb3b3";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i += 1) {
      const a = (i * Math.PI) / spikes;
      const r = i % 2 === 0 ? h.radius * 1.15 : h.radius * 0.78;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Grumpy eyes
    ctx.fillStyle = "#2b0909";
    ctx.beginPath();
    ctx.arc(-4.5, -2, 2.2, 0, Math.PI * 2);
    ctx.arc(4.5, -2, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
