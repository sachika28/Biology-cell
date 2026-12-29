export function createOrganelles(definitions = []) {
  return definitions.map((def, index) => ({
    ...def,
    phase: index * 1.3,
    highlight: 0,
  }));
}

export function createEnergySparks(count, worldRadius, avoidList = []) {
  const sparks = [];
  let attempts = 0;

  while (sparks.length < count && attempts < count * 40) {
    attempts += 1;
    const angle = Math.random() * Math.PI * 2;
    const r = 60 + Math.random() * (worldRadius - 105);
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;

    const tooClose = avoidList.some(
      (item) => Math.hypot(x - item.x, y - item.y) < (item.radius || 30) + 28
    );
    if (tooClose) continue;

    sparks.push({
      id: `energy_${sparks.length}`,
      x,
      y,
      radius: 10,
      collected: false,
      phase: Math.random() * Math.PI * 2,
    });
  }

  return sparks;
}

export function updateOrganelles(organelles, dt) {
  for (const org of organelles) {
    org.phase += dt * 1.8;
    if (org.highlight > 0) {
      org.highlight = Math.max(0, org.highlight - dt * 1.6);
    }
  }
}

export function updateSparks(sparks, dt) {
  for (const s of sparks) {
    if (!s.collected) {
      s.phase += dt * 4;
    }
  }
}

export function drawOrganelles(ctx, organelles) {
  for (const org of organelles) {
    ctx.save();
    ctx.translate(org.x, org.y);
    const wobble = Math.sin(org.phase) * 2.2;
    const glowBoost = org.highlight * 14;

    if (org.type === "nucleus") {
      // Soft halo
      const grad = ctx.createRadialGradient(0, 0, org.radius * 0.4, 0, 0, org.radius + 22 + glowBoost);
      grad.addColorStop(0, "rgba(155, 114, 255, 0.35)");
      grad.addColorStop(1, "rgba(155, 114, 255, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, org.radius + 22 + glowBoost, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#4d358a";
      ctx.strokeStyle = "#b99aff";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, org.radius + wobble * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner nucleolus
      ctx.fillStyle = "#7c58d6";
      ctx.beginPath();
      ctx.arc(-6, -4, org.radius * 0.42, 0, Math.PI * 2);
      ctx.fill();
    } else if (org.type === "mitochondria") {
      ctx.rotate(org.angle || 0);
      ctx.fillStyle = "rgba(255, 159, 67, 0.2)";
      ctx.beginPath();
      ctx.ellipse(0, 0, org.radius * 1.45 + glowBoost * 0.5, org.radius * 0.95 + glowBoost * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#c9621d";
      ctx.strokeStyle = "#ffb870";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, org.radius * 1.25, org.radius * 0.72 + wobble * 0.25, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Squiggly inner folds
      ctx.strokeStyle = "#ffd6a5";
      ctx.lineWidth = 2;
      ctx.beginPath();
      const w = org.radius * 0.85;
      ctx.moveTo(-w, 0);
      ctx.quadraticCurveTo(-w * 0.5, -org.radius * 0.4, 0, 0);
      ctx.quadraticCurveTo(w * 0.5, org.radius * 0.4, w, 0);
      ctx.stroke();
    } else if (org.type === "vacuole") {
      ctx.fillStyle = "rgba(72, 219, 251, 0.22)";
      ctx.strokeStyle = "#74e8ff";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, org.radius + wobble * 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Highlight bubble
      ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
      ctx.beginPath();
      ctx.arc(-org.radius * 0.32, -org.radius * 0.32, org.radius * 0.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Ribosome (friendly tiny builder)
      ctx.fillStyle = "#2b6cb0";
      ctx.strokeStyle = "#7dc1ff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, org.radius + wobble * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Simple plain-English label
    ctx.rotate(-(org.angle || 0));
    ctx.font = "600 12px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(238, 252, 249, 0.88)";
    ctx.fillText(org.label, 0, org.radius + 17);
    ctx.restore();
  }
}

export function drawSparks(ctx, sparks) {
  for (const s of sparks) {
    if (s.collected) continue;
    ctx.save();
    ctx.translate(s.x, s.y);
    const pulse = 1 + Math.sin(s.phase) * 0.16;
    const r = s.radius * pulse;

    const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, r * 2);
    grad.addColorStop(0, "rgba(255, 209, 102, 0.7)");
    grad.addColorStop(1, "rgba(255, 209, 102, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, r * 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffd166";
    ctx.strokeStyle = "#fff5d6";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
