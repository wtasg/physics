import { useEffect, useRef } from 'react';
import { RotateCcw, StopCircle } from 'lucide-react';
import type { ExperimentType, SimulationState } from '../types';
import { 
  stepInertia, stepFma, stepProjectile, stepPendulum, stepCollisions, 
  stepOrbital, stepSpring, stepInclinedPlane, stepBuoyancy, stepMoi, 
  stepEscapeVelocity, resolve1DCollision 
} from '../physics';
import { drawBlock, drawVelocityVector, drawGroundLine, drawTrailPath } from '../rendering/draw';

interface SimulationCanvasProps {
  experiment: ExperimentType;
  showTrail: boolean; wrapAround?: boolean;
  stopTrigger: number; resetAnimationTrigger: number;
  onStop: () => void; onResetAnimation: () => void;
  isPushing: boolean; friction: number; onSimulationEnd: () => void;
  isHoldingForce: boolean; appliedForce: number; objectMass: number;
  clearTrailsTrigger: number;
  isInteracting?: boolean; interactionForce?: number; object2Mass?: number; onInteractionEnd?: () => void;
  isLaunching?: boolean; launchVelocity?: number; launchAngle?: number; drag?: number; onLaunchEnd?: () => void;
  isPendulumRunning?: boolean; pendulumLength?: number; pendulumAngle?: number; pendulumDamping?: number; onPendulumEnd?: () => void;
  isColliding?: boolean; collisionV1?: number; collisionV2?: number; elasticity?: number; onCollisionEnd?: () => void;
  isOrbiting?: boolean; orbitalVelocity?: number; centralMass?: number; onOrbitEnd?: () => void;
  isSpringRunning?: boolean; springK?: number; springDisplacement?: number; onSpringEnd?: () => void;
  isSliding?: boolean; rampAngle?: number; onSlideEnd?: () => void;
  isBuoyancyRunning?: boolean; objectDensity?: number; fluidDensity?: number; onBuoyancyEnd?: () => void;
  isMoiRunning?: boolean; moiShape?: 'solid' | 'hollow'; onMoiEnd?: () => void;
  isEscaping?: boolean; launchSpeed?: number; planetMass?: number; onEscapeEnd?: () => void;
}

function createInitialState(experiment: ExperimentType): SimulationState {
  const s: SimulationState = { x: 100, v: 0 };
  if (experiment === 'action_reaction') { s.x = 300; s.x2 = 360; s.v2 = 0; }
  else if (experiment === 'projectile') { s.x = 60; s.y = 0; s.vy = 0; }
  else if (experiment === 'pendulum') { s.pAngle = 0; s.pAngV = 0; }
  else if (experiment === 'collisions') { s.x = 80; s.x2 = 500; s.v = 0; s.v2 = 0; }
  else if (experiment === 'orbital') { s.ox = 150; s.oy = 0; s.ovx = 0; s.ovy = 0; }
  else if (experiment === 'spring') { s.sx = 0; s.svx = 0; }
  else if (experiment === 'inclined_plane') { s.ipx = 0; s.ipv = 0; }
  else if (experiment === 'buoyancy') { s.by = 0; s.bvy = 0; }
  else if (experiment === 'moment_of_inertia') { s.moiX1 = 0; s.moiV1 = 0; s.moiX2 = 0; s.moiV2 = 0; }
  else if (experiment === 'escape_velocity') { s.ey = 0; s.evy = 0; }
  return s;
}

export function SimulationCanvas(props: SimulationCanvasProps) {
  const { experiment, showTrail, wrapAround = false, friction, objectMass, clearTrailsTrigger } = props;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<SimulationState>({ x: 100, v: 0 });
  const historyRef = useRef<SimulationState[][]>([]);
  const currentTrailRef = useRef<SimulationState[]>([]);
  const animationRef = useRef<number>(0);
  const isAnimatingRef = useRef(false);
  const projectileTrailRef = useRef<{x: number, y: number}[]>([]);
  const projectileHistoryRef = useRef<{x: number, y: number}[][]>([]);
  const orbitTrailRef = useRef<{x: number, y: number}[]>([]);

  // Experiment switching reset
  useEffect(() => {
    stateRef.current = createInitialState(experiment);
    historyRef.current = []; currentTrailRef.current = [];
    projectileTrailRef.current = []; projectileHistoryRef.current = []; orbitTrailRef.current = [];
    isAnimatingRef.current = false;
  }, [experiment, props.resetAnimationTrigger]);

  useEffect(() => {
    isAnimatingRef.current = false;
  }, [props.stopTrigger]);

  // Clear trails handle
  useEffect(() => {
    historyRef.current = []; projectileHistoryRef.current = []; orbitTrailRef.current = [];
    if (!isAnimatingRef.current) { currentTrailRef.current = []; projectileTrailRef.current = []; }
  }, [clearTrailsTrigger]);

  // Activation effects
  useEffect(() => {
    if (experiment === 'inertia' && props.isPushing && !isAnimatingRef.current) {
      stateRef.current.v = 15; isAnimatingRef.current = true;
      currentTrailRef.current = [{ ...stateRef.current }];
    }
  }, [experiment, props.isPushing]);

  useEffect(() => {
    if (experiment === 'fma' && props.isHoldingForce && !isAnimatingRef.current) {
      isAnimatingRef.current = true; currentTrailRef.current = [{ ...stateRef.current }];
    }
  }, [experiment, props.isHoldingForce]);

  useEffect(() => {
    if (experiment === 'action_reaction' && props.isInteracting && !isAnimatingRef.current) {
      const impulse = (props.interactionForce || 50) * 0.5;
      stateRef.current.v = -(impulse / objectMass);
      stateRef.current.v2 = (impulse / (props.object2Mass || 5));
      isAnimatingRef.current = true; currentTrailRef.current = [{ ...stateRef.current }];
    }
  }, [experiment, props.isInteracting, props.interactionForce, objectMass, props.object2Mass]);

  useEffect(() => {
    if (experiment === 'projectile' && props.isLaunching && !isAnimatingRef.current) {
      const rad = ((props.launchAngle || 45) * Math.PI) / 180;
      const v0 = props.launchVelocity || 40;
      stateRef.current.v = (v0 * Math.cos(rad) * 3) / 60;
      stateRef.current.vy = -(v0 * Math.sin(rad) * 3) / 60;
      stateRef.current.x = 60; stateRef.current.y = 0;
      isAnimatingRef.current = true; projectileTrailRef.current = [];
    }
  }, [experiment, props.isLaunching, props.launchVelocity, props.launchAngle]);

  useEffect(() => {
    if (experiment === 'pendulum' && props.isPendulumRunning && !isAnimatingRef.current) {
      stateRef.current.pAngle = ((props.pendulumAngle || 45) * Math.PI) / 180;
      stateRef.current.pAngV = 0;
      isAnimatingRef.current = true;
    }
  }, [experiment, props.isPendulumRunning, props.pendulumAngle]);

  useEffect(() => {
    if (experiment === 'collisions' && props.isColliding && !isAnimatingRef.current) {
      stateRef.current.x = 80; stateRef.current.v = (props.collisionV1 || 5) * 2;
      stateRef.current.x2 = 500; stateRef.current.v2 = (props.collisionV2 || -3) * 2;
      isAnimatingRef.current = true; currentTrailRef.current = [{ ...stateRef.current }];
    }
  }, [experiment, props.isColliding, props.collisionV1, props.collisionV2]);

  useEffect(() => {
    if (experiment === 'orbital' && props.isOrbiting && !isAnimatingRef.current) {
      stateRef.current.ox = 150; stateRef.current.oy = 0;
      stateRef.current.ovx = 0; stateRef.current.ovy = props.orbitalVelocity || 3;
      isAnimatingRef.current = true; orbitTrailRef.current = [];
    }
  }, [experiment, props.isOrbiting, props.orbitalVelocity]);

  useEffect(() => {
    if (experiment === 'spring' && props.isSpringRunning && !isAnimatingRef.current) {
      stateRef.current.sx = props.springDisplacement || 100; stateRef.current.svx = 0;
      isAnimatingRef.current = true;
    }
  }, [experiment, props.isSpringRunning, props.springDisplacement]);

  useEffect(() => {
    if (experiment === 'inclined_plane' && props.isSliding && !isAnimatingRef.current) {
      stateRef.current.ipx = 0; stateRef.current.ipv = 0;
      isAnimatingRef.current = true;
    }
  }, [experiment, props.isSliding]);

  useEffect(() => {
    if (experiment === 'buoyancy' && props.isBuoyancyRunning && !isAnimatingRef.current) {
      stateRef.current.by = 0; stateRef.current.bvy = 0;
      isAnimatingRef.current = true;
    }
  }, [experiment, props.isBuoyancyRunning]);

  useEffect(() => {
    if (experiment === 'escape_velocity' && props.isEscaping && !isAnimatingRef.current) {
      stateRef.current.ey = 0; stateRef.current.evy = -(props.launchSpeed || 50) * 0.1;
      isAnimatingRef.current = true;
    }
  }, [experiment, props.isEscaping, props.launchSpeed]);

  useEffect(() => {
    if (experiment === 'moment_of_inertia' && props.isMoiRunning && !isAnimatingRef.current) {
      stateRef.current.moiX1 = 0; stateRef.current.moiV1 = 0;
      stateRef.current.moiX2 = 0; stateRef.current.moiV2 = 0;
      isAnimatingRef.current = true;
    }
  }, [experiment, props.isMoiRunning]);

  // Main animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const animate = () => {
      const state = stateRef.current;
      if (isAnimatingRef.current) {
        switch (experiment) {
          case 'inertia': {
            const { state: next, done } = stepInertia(state, friction);
            stateRef.current = next;
            if (wrapAround && next.x > canvas.width) { next.x = -60; historyRef.current.push([...currentTrailRef.current]); currentTrailRef.current = [{ ...next }]; }
            if (done) { isAnimatingRef.current = false; historyRef.current.push([...currentTrailRef.current]); props.onSimulationEnd(); }
            else if (Math.random() > 0.6) currentTrailRef.current.push({ ...next });
            break;
          }
          case 'fma': {
            const { state: next, done } = stepFma(state, props.isHoldingForce, props.appliedForce, objectMass, friction);
            stateRef.current = next;
            if (wrapAround) { if (next.x > canvas.width) next.x = -60; else if (next.x < -60) next.x = canvas.width; }
            if (done) { isAnimatingRef.current = false; historyRef.current.push([...currentTrailRef.current]); props.onSimulationEnd(); }
            else if (Math.random() > 0.95) currentTrailRef.current.push({ ...next });
            break;
          }
          case 'action_reaction': {
            state.x += state.v; if (state.x2 !== undefined) state.x2 += state.v2!;
            if (wrapAround) {
              if (state.x > canvas.width) state.x = -60; else if (state.x < -60) state.x = canvas.width;
              if (state.x2 !== undefined) { if (state.x2 > canvas.width) state.x2 = -60; else if (state.x2 < -60) state.x2 = canvas.width; }
            }
            if (state.x2 !== undefined) {
              const aRight = state.x + 60, bLeft = state.x2, bRight = state.x2 + 60;
              if (aRight > bLeft && state.x < bRight) {
                const { v1, v2 } = resolve1DCollision(objectMass, props.object2Mass || 5, state.v, state.v2!, props.elasticity ?? 1);
                state.v = v1; state.v2 = v2; state.x = bLeft - 61;
              }
            }
            const g = 9.8; let b1 = false, b2 = false;
            if (state.v < 0) { state.v += (friction * g) * 0.1; if (state.v > 0) state.v = 0; b1 = state.v !== 0; }
            else if (state.v > 0) { state.v -= (friction * g) * 0.1; if (state.v < 0) state.v = 0; b1 = state.v !== 0; }
            if (state.v2! > 0) { state.v2! -= (friction * g) * 0.1; if (state.v2! < 0) state.v2 = 0; b2 = state.v2 !== 0; }
            else if (state.v2! < 0) { state.v2! += (friction * g) * 0.1; if (state.v2! > 0) state.v2 = 0; b2 = state.v2 !== 0; }
            if (b1 || b2) { if (Math.random() > 0.8) currentTrailRef.current.push({ ...state }); }
            else { isAnimatingRef.current = false; historyRef.current.push([...currentTrailRef.current]); props.onInteractionEnd?.(); }
            break;
          }
          case 'projectile': {
            const { state: next, done } = stepProjectile(state, props.drag || 0);
            stateRef.current = next;
            const gY = canvas.height / 2 + 50;
            projectileTrailRef.current.push({ x: next.x, y: gY + (next.y || 0) });
            if (done) {
              next.y = 0; next.vy = 0; next.v = 0; isAnimatingRef.current = false;
              projectileHistoryRef.current.push([...projectileTrailRef.current]); projectileTrailRef.current = [];
              props.onLaunchEnd?.();
            }
            break;
          }
          case 'pendulum': {
            const { state: next, done } = stepPendulum(state, props.pendulumLength || 200, props.pendulumDamping || 0.995);
            stateRef.current = next;
            if (done) { isAnimatingRef.current = false; props.onPendulumEnd?.(); }
            break;
          }
          case 'collisions': {
            const { state: next, done } = stepCollisions(state, objectMass, props.object2Mass || 5, props.elasticity ?? 1);
            stateRef.current = next;
            if (done) { isAnimatingRef.current = false; historyRef.current.push([...currentTrailRef.current]); props.onCollisionEnd?.(); }
            else if (Math.random() > 0.9) currentTrailRef.current.push({ ...next });
            break;
          }
          case 'orbital': {
            const { state: next, done } = stepOrbital(state, props.centralMass || 5000);
            stateRef.current = next;
            const cx = canvas.width / 2, cy = canvas.height / 2;
            orbitTrailRef.current.push({ x: cx + (next.ox || 0), y: cy + (next.oy || 0) });
            if (orbitTrailRef.current.length > 2000) orbitTrailRef.current.splice(0, 500);
            if (done) { isAnimatingRef.current = false; props.onOrbitEnd?.(); }
            break;
          }
          case 'spring': {
            stateRef.current = stepSpring(state, props.springK || 2, objectMass);
            break;
          }
          case 'inclined_plane': {
            const { state: next, done } = stepInclinedPlane(state, props.rampAngle || 30, friction, Math.min(canvas.width * 0.7, 500));
            stateRef.current = next;
            if (done) { isAnimatingRef.current = false; props.onSlideEnd?.(); }
            break;
          }
          case 'buoyancy': {
            const { state: next, done } = stepBuoyancy(state, props.objectDensity || 500, props.fluidDensity || 1000);
            stateRef.current = next;
            if (done) { isAnimatingRef.current = false; props.onBuoyancyEnd?.(); }
            break;
          }
          case 'moment_of_inertia': {
            const { state: next, done } = stepMoi(state, props.rampAngle || 30, Math.min(canvas.width * 0.6, 400));
            stateRef.current = next;
            if (done) { isAnimatingRef.current = false; props.onMoiEnd?.(); }
            break;
          }
          case 'escape_velocity': {
            const { state: next, done } = stepEscapeVelocity(state, props.planetMass || 1000);
            stateRef.current = next;
            if (done) { if ((next.ey || 0) >= 0) { next.ey = 0; next.evy = 0; } isAnimatingRef.current = false; props.onEscapeEnd?.(); }
            else if ((next.ey || 0) < -canvas.height) { isAnimatingRef.current = false; props.onEscapeEnd?.(); }
            break;
          }
        }
      }

      // === RENDER ===
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const groundY = canvas.height / 2 + 50;

      switch (experiment) {
        case 'projectile': {
          drawGroundLine(ctx, canvas.width, groundY);
          if (showTrail) projectileHistoryRef.current.forEach(t => drawTrailPath(ctx, t, { dashed: true, color: '#d1d5db' }));
          drawTrailPath(ctx, projectileTrailRef.current);
          ctx.save(); ctx.fillStyle = '#db2777'; ctx.beginPath(); ctx.arc(state.x, groundY + (state.y || 0), 10, 0, Math.PI * 2); ctx.fill(); ctx.restore();
          ctx.save(); ctx.fillStyle = '#6b7280'; ctx.fillRect(40, groundY - 5, 40, 5); ctx.restore();
          break;
        }
        case 'pendulum': {
          const pivotX = canvas.width / 2, pivotY = 60;
          const L = props.pendulumLength || 200, bobX = pivotX + L * Math.sin(state.pAngle || 0), bobY = pivotY + L * Math.cos(state.pAngle || 0);
          ctx.save(); ctx.strokeStyle = '#6b7280'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(pivotX, pivotY); ctx.lineTo(bobX, bobY); ctx.stroke(); ctx.restore();
          ctx.save(); ctx.fillStyle = '#374151'; ctx.beginPath(); ctx.arc(pivotX, pivotY, 5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
          ctx.save(); ctx.fillStyle = '#db2777'; ctx.beginPath(); ctx.arc(bobX, bobY, 18, 0, Math.PI * 2); ctx.fill(); ctx.restore();
          
          const maxE = L, height = L * (1 - Math.cos(state.pAngle || 0)), pe = height / maxE, ke = Math.max(0, 1 - pe);
          const barW = 20, barH = 100, barX1 = 30, barX2 = 60, barY = canvas.height - 130;
          ctx.save(); ctx.fillStyle = '#d1d5db'; ctx.fillRect(barX1, barY, barW, barH); ctx.fillRect(barX2, barY, barW, barH);
          ctx.fillStyle = '#3b82f6'; ctx.fillRect(barX1, barY + barH * (1 - pe), barW, barH * pe);
          ctx.fillStyle = '#ef4444'; ctx.fillRect(barX2, barY + barH * (1 - ke), barW, barH * ke);
          ctx.fillStyle = '#374151'; ctx.font = '10px sans-serif'; ctx.fillText('PE', barX1+3, barY+barH+14); ctx.fillText('KE', barX2+3, barY+barH+14); ctx.restore();
          break;
        }
        case 'collisions': {
          drawGroundLine(ctx, canvas.width, groundY);
          if (showTrail) historyRef.current.forEach(t => { const fp = t[t.length - 1]; if (fp) { drawBlock(ctx, fp.x, groundY, { alpha: 0.5, dashed: true }); if (fp.x2 !== undefined) drawBlock(ctx, fp.x2, groundY, { alpha: 0.5, dashed: true, color: '#6366f1' }); } });
          drawBlock(ctx, state.x, groundY); drawVelocityVector(ctx, state.x, groundY, state.v);
          if (state.x2 !== undefined) { drawBlock(ctx, state.x2, groundY, { color: '#6366f1' }); drawVelocityVector(ctx, state.x2, groundY, state.v2!, true); }
          break;
        }
        case 'orbital': {
          const cx = canvas.width / 2, cy = canvas.height / 2;
          ctx.save(); ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(cx, cy, 20, 0, Math.PI * 2); ctx.fill(); ctx.restore();
          drawTrailPath(ctx, orbitTrailRef.current, { color: 'rgba(219, 39, 119, 0.3)' });
          ctx.save(); ctx.fillStyle = '#db2777'; ctx.beginPath(); ctx.arc(cx + (state.ox || 0), cy + (state.oy || 0), 8, 0, Math.PI * 2); ctx.fill(); ctx.restore();
          break;
        }
        case 'spring': {
          const eqX = canvas.width / 2, blockX = eqX + (state.sx || 0);
          ctx.save(); ctx.fillStyle = '#374151'; ctx.fillRect(eqX - 200, groundY - 80, 10, 80); ctx.restore();
          ctx.save(); ctx.strokeStyle = '#6b7280'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(eqX - 190, groundY - 30);
          for (let i = 0; i < 20; i++) ctx.lineTo(eqX - 190 + (blockX - (eqX - 190)) / 20 * (i + 1), groundY - 30 + (i % 2 === 0 ? -15 : 15));
          ctx.stroke(); ctx.restore();
          drawBlock(ctx, blockX, groundY);
          ctx.save(); ctx.strokeStyle = '#9ca3af'; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(eqX, groundY - 80); ctx.lineTo(eqX, groundY); ctx.stroke(); ctx.restore();
          drawGroundLine(ctx, canvas.width, groundY);
          break;
        }
        case 'inclined_plane': {
          const theta = ((props.rampAngle || 30) * Math.PI) / 180, rampLen = Math.min(canvas.width * 0.7, 500);
          const bottomX = 80, bottomY = groundY;
          const topX = bottomX + rampLen * Math.cos(theta), topY = bottomY - rampLen * Math.sin(theta);
          ctx.save();
          ctx.strokeStyle = '#6b7280'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(bottomX, bottomY); ctx.lineTo(topX, topY); ctx.lineTo(topX, bottomY); ctx.stroke();
          ctx.fillStyle = '#6b7280'; ctx.font = '12px sans-serif'; ctx.fillText(`${props.rampAngle || 30}°`, bottomX + 34, bottomY - 8);
          ctx.restore();
          
          const t = Math.min((state.ipx || 0) / rampLen, 1);
          const bx = topX - rampLen * Math.cos(theta) * t, by = topY + rampLen * Math.sin(theta) * t;
          ctx.save(); ctx.fillStyle = '#db2777'; ctx.translate(bx, by); ctx.rotate(-theta); ctx.fillRect(-15, -30, 30, 30); ctx.restore();
          drawGroundLine(ctx, canvas.width, groundY);
          break;
        }
        case 'buoyancy': {
          const waterY = canvas.height * 0.5;
          ctx.save(); ctx.fillStyle = 'rgba(59, 130, 246, 0.2)'; ctx.fillRect(0, waterY, canvas.width, canvas.height - waterY); ctx.restore();
          ctx.save(); ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, waterY); ctx.lineTo(canvas.width, waterY); ctx.stroke(); ctx.restore();
          
          const objY = waterY - 20 + (state.by || 0), objSize = 40, sinks = (props.objectDensity || 500) > (props.fluidDensity || 1000);
          ctx.save(); ctx.fillStyle = sinks ? '#ef4444' : '#22c55e'; ctx.fillRect(canvas.width / 2 - objSize/2, objY - objSize/2, objSize, objSize); ctx.restore();
          ctx.save(); ctx.fillStyle = '#374151'; ctx.font = '12px sans-serif'; ctx.fillText(sinks ? 'Sinking' : 'Floating', 20, 30); ctx.restore();
          break;
        }
        case 'moment_of_inertia': {
          const theta = ((props.rampAngle || 30) * Math.PI) / 180, rampLen = Math.min(canvas.width * 0.6, 400);
          const bottomX = 100, bottomY = groundY;
          const topX = bottomX + rampLen * Math.cos(theta), topY = bottomY - rampLen * Math.sin(theta);
          ctx.save();
          ctx.strokeStyle = '#6b7280'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(bottomX, bottomY); ctx.lineTo(topX, topY); ctx.stroke();
          ctx.fillStyle = '#6b7280'; ctx.font = '12px sans-serif'; ctx.fillText(`${props.rampAngle || 30}°`, bottomX + 34, bottomY - 8);
          ctx.restore();
          
          const t1 = Math.min((state.moiX1 || 0) / rampLen, 1), b1x = topX - rampLen * Math.cos(theta)*t1, b1y = topY + rampLen * Math.sin(theta)*t1;
          ctx.save(); ctx.fillStyle = '#db2777'; ctx.beginPath(); ctx.arc(b1x, b1y - 14, 12, 0, Math.PI * 2); ctx.fill(); ctx.fillText('solid', b1x + 16, b1y - 12); ctx.restore();
          
          const t2 = Math.min((state.moiX2 || 0) / rampLen, 1), b2x = topX - rampLen * Math.cos(theta)*t2, b2y = topY + rampLen * Math.sin(theta)*t2;
          ctx.save(); ctx.strokeStyle = '#6366f1'; ctx.fillStyle = '#6366f1'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(b2x, b2y - 44, 12, 0, Math.PI * 2); ctx.stroke(); ctx.fillText('hollow', b2x + 16, b2y - 42); ctx.restore();
          drawGroundLine(ctx, canvas.width, groundY);
          break;
        }
        case 'escape_velocity': {
          ctx.save(); ctx.fillStyle = '#3b82f6'; ctx.beginPath(); ctx.arc(canvas.width / 2, groundY, 40, 0, Math.PI * 2); ctx.fill(); ctx.restore();
          ctx.save(); ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.moveTo(canvas.width / 2, groundY + (state.ey || 0) - 65); ctx.lineTo(canvas.width / 2 - 8, groundY + (state.ey || 0) - 40); ctx.lineTo(canvas.width / 2 + 8, groundY + (state.ey || 0) - 40); ctx.closePath(); ctx.fill(); ctx.restore();
          drawGroundLine(ctx, canvas.width, groundY);
          break;
        }
        default: {
          drawGroundLine(ctx, canvas.width, groundY);
          if (showTrail) historyRef.current.forEach(t => { const fp = t[t.length - 1]; if (fp) { drawBlock(ctx, fp.x, groundY, { alpha: 0.5, dashed: true }); if (experiment === 'action_reaction' && fp.x2 !== undefined) drawBlock(ctx, fp.x2, groundY, { alpha: 0.5, dashed: true, color: '#6366f1' }); } });
          drawBlock(ctx, state.x, groundY); drawVelocityVector(ctx, state.x, groundY, state.v);
          if (experiment === 'action_reaction' && state.x2 !== undefined) { drawBlock(ctx, state.x2, groundY, { color: '#6366f1' }); drawVelocityVector(ctx, state.x2, groundY, state.v2!, true); }
          break;
        }
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);
    return () => { if (animationRef.current) cancelAnimationFrame(animationRef.current); };
  }, [experiment, friction, showTrail, props.isHoldingForce, props.appliedForce, objectMass, wrapAround, props.onSimulationEnd, props.pendulumLength, props.pendulumDamping, props.rampAngle, props.springK, props.object2Mass, props.elasticity, props.centralMass, props.objectDensity, props.fluidDensity, props.planetMass]);

  // Handle Canvas Resizing
  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        const p = canvasRef.current.parentElement;
        if (p) { canvasRef.current.width = p.clientWidth; canvasRef.current.height = p.clientHeight; }
      }
    };
    handleResize(); window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="w-full h-full bg-gray-50 border border-gray-200 rounded-lg overflow-hidden relative shadow-sm">
      <div className="absolute right-4 top-4 z-10 flex gap-2">
        <button
          type="button"
          onClick={props.onStop}
          className="inline-flex items-center gap-2 rounded border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-zinc-700 shadow-sm transition-colors hover:bg-gray-100"
        >
          <StopCircle className="h-4 w-4" />
          Stop
        </button>
        <button
          type="button"
          onClick={props.onResetAnimation}
          className="inline-flex items-center gap-2 rounded border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-zinc-700 shadow-sm transition-colors hover:bg-gray-100"
        >
          <RotateCcw className="h-4 w-4" />
          Reset Animation
        </button>
      </div>
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}
