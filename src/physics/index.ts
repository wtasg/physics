import type { SimulationState } from '../types';

// Common Constants
export const G = 9.8;

// 1D Collision Resolver (Shared by Action & Reaction and Collisions)
export function resolve1DCollision(
  m1: number, 
  m2: number, 
  v1: number, 
  v2: number, 
  elasticity: number
): { v1: number, v2: number } {
  const e = elasticity;
  const v1f = ((m1 - e * m2) * v1 + (1 + e) * m2 * v2) / (m1 + m2);
  const v2f = ((m2 - e * m1) * v2 + (1 + e) * m1 * v1) / (m1 + m2);
  return { v1: v1f, v2: v2f };
}

export function stepInertia(state: SimulationState, friction: number): { state: SimulationState, done: boolean } {
  const nextState = { ...state };
  nextState.x += nextState.v;
  if (nextState.v > 0) {
    nextState.v -= friction * 5;
    if (nextState.v < 0) nextState.v = 0;
  }
  return { state: nextState, done: nextState.v === 0 };
}

export function stepFma(
  state: SimulationState, 
  isHoldingForce: boolean, 
  appliedForce: number, 
  mass: number, 
  friction: number
): { state: SimulationState, done: boolean } {
  const nextState = { ...state };
  nextState.x += nextState.v;
  const mf = friction * mass * G;
  let nf = isHoldingForce ? appliedForce : 0;
  if (nextState.v > 0) nf -= mf;
  else if (nf > 0 && nf <= mf) nf = 0;

  if (nf !== 0 || nextState.v > 0) {
    nextState.v += (nf / mass) * 0.1;
    if (nextState.v < 0) nextState.v = 0;
  }
  const done = !isHoldingForce && nextState.v === 0;
  return { state: nextState, done };
}

export function stepProjectile(state: SimulationState, dragCoeff: number): { state: SimulationState, done: boolean } {
  const nextState = { ...state };
  const gp = (G * 3) / (60 * 60);
  
  nextState.vy = (nextState.vy || 0) + gp;
  
  if (dragCoeff > 0) {
    const speed = Math.sqrt(nextState.v * nextState.v + (nextState.vy || 0) * (nextState.vy || 0));
    if (speed > 0) {
      const dragForce = dragCoeff * speed;
      nextState.v -= (nextState.v / speed) * dragForce;
      nextState.vy = (nextState.vy || 0) - ((nextState.vy || 0) / speed) * dragForce;
    }
  }
  
  nextState.x += nextState.v;
  nextState.y = (nextState.y || 0) + (nextState.vy || 0);
  const done = (nextState.y || 0) >= 0;
  return { state: nextState, done };
}

export function stepPendulum(
  state: SimulationState, 
  length: number, 
  damping: number
): { state: SimulationState, done: boolean } {
  const nextState = { ...state };
  const gPend = G / 60;
  const angAccel = (-gPend / length) * Math.sin(nextState.pAngle || 0);
  nextState.pAngV = ((nextState.pAngV || 0) + angAccel) * damping;
  nextState.pAngle = (nextState.pAngle || 0) + (nextState.pAngV || 0);
  const done = Math.abs(nextState.pAngV || 0) < 0.0001 && Math.abs(nextState.pAngle || 0) < 0.001 && damping < 1;
  return { state: nextState, done };
}

export function stepCollisions(
  state: SimulationState, 
  m1: number, 
  m2: number, 
  elasticity: number
): { state: SimulationState, done: boolean } {
  const nextState = { ...state };
  nextState.x += nextState.v;
  nextState.x2! += nextState.v2!;

  if (nextState.x + 60 >= nextState.x2! && nextState.v > nextState.v2!) {
    const { v1, v2 } = resolve1DCollision(m1, m2, nextState.v, nextState.v2!, elasticity);
    nextState.v = v1;
    nextState.v2 = v2;
    nextState.x = nextState.x2! - 61;
  }

  if (Math.abs(nextState.v) > 0.01) nextState.v *= 0.998; else nextState.v = 0;
  if (Math.abs(nextState.v2!) > 0.01) nextState.v2! *= 0.998; else nextState.v2 = 0;

  const done = nextState.v === 0 && nextState.v2 === 0 && nextState.x + 60 < nextState.x2!;
  return { state: nextState, done };
}

export function stepOrbital(
  state: SimulationState, 
  centralMass: number
): { state: SimulationState, done: boolean } {
  const nextState = { ...state };
  const dx = (nextState.ox || 0);
  const dy = (nextState.oy || 0);
  const r = Math.sqrt(dx * dx + dy * dy) || 1;
  const GM = centralMass * 0.01;
  const ax = (-GM * dx) / (r * r * r);
  const ay = (-GM * dy) / (r * r * r);

  nextState.ovx = (nextState.ovx || 0) + ax;
  nextState.ovy = (nextState.ovy || 0) + ay;
  nextState.ox = (nextState.ox || 0) + (nextState.ovx || 0);
  nextState.oy = (nextState.oy || 0) + (nextState.ovy || 0);

  const done = r < 15;
  return { state: nextState, done };
}

export function stepSpring(state: SimulationState, k: number, m: number): SimulationState {
  const nextState = { ...state };
  const omega2 = k / m;
  const accel = -omega2 * (nextState.sx || 0);
  nextState.svx = ((nextState.svx || 0) + accel) * 0.999;
  nextState.sx = (nextState.sx || 0) + (nextState.svx || 0);
  return nextState;
}

export function stepInclinedPlane(state: SimulationState, rampAngle: number, friction: number, rampLen: number): { state: SimulationState, done: boolean } {
  const nextState = { ...state };
  const theta = (rampAngle * Math.PI) / 180;
  const accel = G * (Math.sin(theta) - friction * Math.cos(theta));
  if (accel <= 0 && (nextState.ipv || 0) <= 0) {
    nextState.ipv = 0;
    return { state: nextState, done: true };
  }
  nextState.ipv = Math.max(0, (nextState.ipv || 0) + accel * 0.02);
  nextState.ipx = Math.min(rampLen, (nextState.ipx || 0) + (nextState.ipv || 0));
  const done = (nextState.ipx || 0) >= rampLen;
  return { state: nextState, done };
}

export function stepBuoyancy(state: SimulationState, objDens: number, fluidDens: number): { state: SimulationState, done: boolean } {
  const nextState = { ...state };
  const objSize = 40;
  let netForce = 0.5; // gravity pull simplified
  const submerged = Math.min(1, Math.max(0, nextState.by || 0) / objSize);
  
  if ((nextState.by || 0) > 0) {
    const buoyantForce = (fluidDens / objDens) * submerged * 0.5;
    netForce = 0.5 - buoyantForce;
    nextState.bvy = ((nextState.bvy || 0) + netForce * 0.1) * 0.97;
  } else {
    nextState.bvy = (nextState.bvy || 0) + netForce * 0.1;
  }
  nextState.by = (nextState.by || 0) + (nextState.bvy || 0);
  const done = Math.abs(nextState.bvy || 0) < 0.01 && (nextState.by || 0) > 0;
  return { state: nextState, done };
}

export function stepMoi(state: SimulationState, rampAngle: number, rampLen: number): { state: SimulationState, done: boolean } {
  const nextState = { ...state };
  const theta = (rampAngle * Math.PI) / 180;
  // solid sphere: a = (5/7)g sinθ, hollow cylinder: a = (1/2)g sinθ
  const aSolid = (5 / 7) * G * Math.sin(theta) * 0.015;
  const aHollow = 0.5 * G * Math.sin(theta) * 0.015;

  nextState.moiV1 = (nextState.moiV1 || 0) + aSolid;
  nextState.moiX1 = (nextState.moiX1 || 0) + (nextState.moiV1 || 0);
  nextState.moiV2 = (nextState.moiV2 || 0) + aHollow;
  nextState.moiX2 = (nextState.moiX2 || 0) + (nextState.moiV2 || 0);

  nextState.moiX1 = Math.min(rampLen, nextState.moiX1 || 0);
  nextState.moiX2 = Math.min(rampLen, nextState.moiX2 || 0);

  const done = (nextState.moiX1 || 0) >= rampLen && (nextState.moiX2 || 0) >= rampLen;
  return { state: nextState, done };
}

export function stepEscapeVelocity(state: SimulationState, planetMass: number): { state: SimulationState, done: boolean } {
  const nextState = { ...state };
  const GM = planetMass * 0.5;
  const h = Math.abs(nextState.ey || 0) + 50; 
  const grav = GM / (h * h) * 0.1; 
  nextState.evy = (nextState.evy || 0) + grav;
  nextState.ey = (nextState.ey || 0) + (nextState.evy || 0);
  const done = ((nextState.ey || 0) >= 0 && (nextState.evy || 0) > 0) || false; // outside bounds or fall back
  return { state: nextState, done };
}
