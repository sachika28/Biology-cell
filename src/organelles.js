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

  while (sparks.length < count && attempts < count * 50) {
    attempts += 1;
    const angle = Math.random() * Math.PI * 2;
    const r = 60 + Math.random() * (worldRadius - 108);
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;

    const tooClose = avoidList.some(
      (item) => Math.hypot(x - item.x, y - item.y) < (item.radius || 30) + 34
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
    org.phase += dt * 1.6;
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

function drawLabelPill(ctx, text, yOffset) {
  ctx.save();
  ctx.font = "600 11px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const metrics = ctx.measureText(text);
  const padX = 8;
  const w = metrics.width + padX * 2;
  const h = 19;

  ctx.fillStyle = "rgba(5, 19, 27, 0.88)";
  ctx.strokeStyle = "rgba(180, 240, 232, 0.35)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(-w / 2, yOffset - h / 2, w, h, 999);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#eefcf9";
  ctx.fillText(text, 0, yOffset + 0.5);
  ctx.restore();
}

export function drawRepairStation(ctx, station) {
  if (!station) return;
  ctx.save();
  ctx.translate(station.x, station.y);

  // Outer dashed docking ring
  ctx.save();
  ctx.strokeStyle = "rgba(78, 230, 200, 0.6)";
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.arc(0, 0, station.radius + 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Hexagonal platform
  ctx.fillStyle = "#163b49";
  ctx.strokeStyle = "#5ef2d6";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i < 6; i += 1) {
    const a = (i * Math.PI) / 3 - Math.PI / 6;
    const px = Math.cos(a) * station.radius;
    const py = Math.sin(a) * station.radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Plus/repair emblem
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(-3.5, -11, 7, 22);
  ctx.fillRect(-11, -3.5, 22, 7);

  drawLabelPill(ctx, station.label || "Repair Station", station.radius + 20);
  ctx.restore();
}

export function drawOrganelles(ctx, organelles) {
  for (const org of organelles) {
    ctx.save();
    ctx.translate(org.x, org.y);
    const wobble = Math.sin(org.phase) * 1.4;
    const glowBoost = org.highlight * 14;
    let labelY = org.radius + 17;

    if (org.type === "nucleus") {
      // Halo
      const grad = ctx.createRadialGradient(0, 0, org.radius * 0.4, 0, 0, org.radius + 18 + glowBoost);
      grad.addColorStop(0, "rgba(155, 114, 255, 0.3)");
      grad.addColorStop(1, "rgba(155, 114, 255, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, org.radius + 18 + glowBoost, 0, Math.PI * 2);
      ctx.fill();

      // Double-ring circle with pore notches
      ctx.fillStyle = "#4d358a";
      ctx.strokeStyle = "#b99aff";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, org.radius + wobble * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "rgba(225, 212, 255, 0.5)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, org.radius - 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Inner nucleolus
      ctx.fillStyle = "#7c58d6";
      ctx.beginPath();
      ctx.arc(-6, -4, org.radius * 0.38, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#d9ccff";
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else if (org.type === "mitochondria") {
      ctx.save();
      ctx.rotate(org.angle || 0);
      ctx.fillStyle = "rgba(255, 159, 67, 0.18)";
      ctx.beginPath();
      ctx.ellipse(0, 0, org.radius * 1.42 + glowBoost * 0.4, org.radius * 0.92 + glowBoost * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Bean capsule
      ctx.fillStyle = "#c9621d";
      ctx.strokeStyle = "#ffb870";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, org.radius * 1.25, org.radius * 0.72 + wobble * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Distinct zig-zag inner folds (cristae)
      ctx.strokeStyle = "#ffe0b8";
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.beginPath();
      const w = org.radius * 0.88;
      ctx.moveTo(-w, 0);
      ctx.lineTo(-w * 0.55, -org.radius * 0.34);
      ctx.lineTo(-w * 0.15, org.radius * 0.32);
      ctx.lineTo(w * 0.25, -org.radius * 0.34);
      ctx.lineTo(w * 0.65, org.radius * 0.32);
      ctx.lineTo(w, 0);
      ctx.stroke();
      ctx.restore();
      labelY = org.radius + 17;
    } else if (org.type === "chloroplast") {
      ctx.save();
      ctx.rotate(org.angle || 0);
      ctx.fillStyle = "#166534";
      ctx.strokeStyle = "#4ade80";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, org.radius * 1.25, org.radius * 0.72 + wobble * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Stacked solar disks (grana)
      ctx.fillStyle = "#86efac";
      ctx.fillRect(-12, -5, 6, 10);
      ctx.fillRect(-3, -7, 6, 14);
      ctx.fillRect(6, -5, 6, 10);
      ctx.restore();
      labelY = org.radius + 17;
    } else if (org.type === "vacuole") {
      // Smooth storage sac with inner water shimmer
      ctx.fillStyle = "rgba(72, 219, 251, 0.2)";
      ctx.strokeStyle = "#74e8ff";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, org.radius + wobble * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(0, 0, org.radius * 0.65, Math.PI * 1.15, Math.PI * 1.55);
      ctx.stroke();
    } else if (org.type === "rough_er") {
      // Folded conveyor channels dotted with tiny ribosomes
      const rows = [-11, 0, 11];
      for (const ry of rows) {
        const w = ry === 0 ? org.radius * 1.1 : org.radius * 1.35;
        ctx.fillStyle = "#1e5f74";
        ctx.strokeStyle = "#7dd3fc";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-w, ry - 4, w * 2, 8, 4);
        ctx.fill();
        ctx.stroke();

        // Tiny ribosome bumps
        ctx.fillStyle = "#ffd166";
        ctx.beginPath();
        ctx.arc(-w * 0.6, ry - 4, 2.3, 0, Math.PI * 2);
        ctx.arc(w * 0.5, ry - 4, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
      labelY = org.radius + 17;
    } else if (org.type === "smooth_er") {
      // Smooth curved tubes without ribosome bumps
      const rows = [-10, 0, 10];
      for (const ry of rows) {
        const w = ry === 0 ? org.radius * 0.95 : org.radius * 1.25;
        ctx.fillStyle = "#0f4c5c";
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-w, ry - 3.5, w * 2, 7, 3.5);
        ctx.fill();
        ctx.stroke();
      }
      labelY = org.radius + 17;
    } else if (org.type === "lysosome") {
      // Recycling circle with inner enzyme dots
      ctx.fillStyle = "#8c2b3a";
      ctx.strokeStyle = "#ff9aa2";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, org.radius + wobble * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#ffd6d6";
      ctx.beginPath();
      ctx.arc(-8, -5, 4, 0, Math.PI * 2);
      ctx.arc(8, 2, 4.5, 0, Math.PI * 2);
      ctx.arc(-2, 10, 3.2, 0, Math.PI * 2);
      ctx.fill();
      labelY = org.radius + 17;
    } else if (org.type === "golgi") {
      // Stacked curved ribbons
      const offsets = [-11, 0, 11];
      ctx.strokeStyle = "#ff85b3";
      ctx.lineWidth = 6.5;
      ctx.lineCap = "round";
      for (const oy of offsets) {
        const span = oy === 0 ? org.radius * 1.05 : org.radius * 0.82;
        ctx.beginPath();
        ctx.moveTo(-span, oy + 4);
        ctx.quadraticCurveTo(0, oy - 7 + wobble * 0.3, span, oy + 4);
        ctx.stroke();
      }
      ctx.strokeStyle = "#ffd6e6";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-org.radius * 0.9, 4);
      ctx.quadraticCurveTo(0, -6 + wobble * 0.3, org.radius * 0.9, 4);
      ctx.stroke();
      labelY = org.radius + 16;
    } else {
      // Ribosome: distinct 3-dot cluster
      const dots = [
        { x: -9, y: 5, r: 9 },
        { x: 9, y: 5, r: 8 },
        { x: 0, y: -8, r: 9.5 },
      ];
      for (const d of dots) {
        ctx.fillStyle = "#2b6cb0";
        ctx.strokeStyle = "#90cdf4";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(d.x, d.y + wobble * 0.25, d.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      labelY = org.radius + 16;
    }

    drawLabelPill(ctx, org.label, labelY);

    if (org.damaged) {
      const pulseR = org.radius + 10 + Math.sin(org.phase * 3) * 4;
      ctx.save();
      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }
}

export function drawSparks(ctx, sparks) {
  for (const s of sparks) {
    if (s.collected) continue;
    ctx.save();
    ctx.translate(s.x, s.y);
    const pulse = 1 + Math.sin(s.phase) * 0.14;
    const r = s.radius * pulse;

    const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, r * 2);
    grad.addColorStop(0, "rgba(255, 209, 102, 0.7)");
    grad.addColorStop(1, "rgba(255, 209, 102, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, r * 2, 0, Math.PI * 2);
    ctx.fill();

    // Diamond spark shape so it differs from circular orbs
    ctx.fillStyle = "#ffd166";
    ctx.strokeStyle = "#fff8dc";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.9);
    ctx.lineTo(r * 0.75, 0);
    ctx.lineTo(0, r * 0.9);
    ctx.lineTo(-r * 0.75, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
