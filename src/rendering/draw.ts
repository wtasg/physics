export interface DrawBlockOpts {
  alpha?: number;
  dashed?: boolean;
  color?: string;
}

export function drawBlock(
  ctx: CanvasRenderingContext2D, 
  x: number, 
  y: number, 
  opts: DrawBlockOpts = {}
) {
  const { alpha = 1, dashed = false, color = '#db2777' } = opts;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  
  if (dashed) {
    ctx.setLineDash([5, 5]);
    ctx.fillStyle = '#d1d5db';
    ctx.strokeStyle = '#9ca3af';
  }
  
  if (dashed) {
    ctx.fillRect(x, y - 60, 60, 60);
    ctx.strokeRect(x, y - 60, 60, 60);
  } else {
    ctx.fillRect(x, y - 60, 60, 60);
  }
  ctx.restore();
}

export function drawVelocityVector(
  ctx: CanvasRenderingContext2D, 
  x: number, 
  y: number, 
  v: number, 
  isBlock2 = false
) {
  if (Math.abs(v) <= 0.1) return;
  ctx.save();
  ctx.strokeStyle = '#ef4444';
  ctx.fillStyle = '#ef4444';
  ctx.lineWidth = 2;
  
  let startX = x + 60;
  const startY = y - 30;
  const length = v * 5;
  
  if (v < 0) {
    startX = x;
  } else if (isBlock2) {
    startX = x + 60;
  }
  const endX = startX + length;
  
  ctx.beginPath();
  ctx.moveTo(startX, startY);
  ctx.lineTo(endX, startY);
  ctx.stroke();
  
  ctx.beginPath();
  ctx.moveTo(endX, startY);
  const d = v > 0 ? -8 : 8;
  ctx.lineTo(endX + d, startY - 4);
  ctx.lineTo(endX + d, startY + 4);
  ctx.fill();
  ctx.restore();
}

export function drawGroundLine(ctx: CanvasRenderingContext2D, width: number, groundY: number) {
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(width, groundY);
  ctx.strokeStyle = '#9ca3af';
  ctx.stroke();
}

export function drawTrailPath(
  ctx: CanvasRenderingContext2D, 
  trail: { x: number, y: number }[], 
  opts: { color?: string, dashed?: boolean } = {}
) {
  if (trail.length < 2) return;
  const { color = '#db2777', dashed = false } = opts;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  if (dashed) {
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
  }
  ctx.beginPath();
  ctx.moveTo(trail[0].x, trail[0].y);
  for (let i = 1; i < trail.length; i++) {
    ctx.lineTo(trail[i].x, trail[i].y);
  }
  ctx.stroke();
  ctx.restore();
}
