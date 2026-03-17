import { describe, it, expect } from 'vitest';
import { 
  stepInertia, stepFma, stepProjectile, resolve1DCollision 
} from '../physics';
import type { SimulationState } from '../types';

describe('Pure Physics Engines', () => {

  describe('resolve1DCollision', () => {
    it('conserves momentum in perfect elastic collision of equal masses', () => {
      const { v1, v2 } = resolve1DCollision(5, 5, 10, 0, 1.0); // e=1
      expect(v1).toBeCloseTo(0);
      expect(v2).toBeCloseTo(10);
    });

    it('creates inelastic stick-together when elasticity is 0', () => {
      const { v1, v2 } = resolve1DCollision(5, 5, 10, 0, 0.0); // e=0
      expect(v1).toBeCloseTo(5);
      expect(v2).toBeCloseTo(5); // both move at 5 together
    });
  });

  describe('stepInertia', () => {
    it('moves block forward by velocity', () => {
      const initialState: SimulationState = { x: 100, v: 10 };
      const { state } = stepInertia(initialState, 0); // 0 friction
      expect(state.x).toBe(110);
      expect(state.v).toBe(10);
    });

    it('decelerates block with friction', () => {
      const initialState: SimulationState = { x: 100, v: 10 };
      const { state } = stepInertia(initialState, 0.1); 
      expect(state.v).toBeLessThan(10); // decel
    });
  });

  describe('stepFma', () => {
    it('accelerates under continuous force', () => {
      const initialState: SimulationState = { x: 100, v: 0 };
      const { state } = stepFma(initialState, true, 20, 5, 0); // no friction
      expect(state.v).toBeGreaterThan(0); // speed up
    });

    it('decelerates under friction with no force', () => {
      const initialState: SimulationState = { x: 100, v: 10 };
      const { state } = stepFma(initialState, false, 0, 5, 0.1); 
      expect(state.v).toBeLessThan(10);
    });
  });

  describe('stepProjectile', () => {
    it('applies gravity downward', () => {
      const initialState: SimulationState = { x: 100, v: 5, y: -50, vy: 0 };
      const { state } = stepProjectile(initialState, 0); // no drag
      expect(state.vy).toBeGreaterThan(0); // falling down (vy increments positive downward in canvas grid)
    });

    it('reduces speed with drag', () => {
      const initialState: SimulationState = { x: 100, v: 10, y: -50, vy: 5 };
      const { state } = stepProjectile(initialState, 0.1); 
      expect(state.v).toBeLessThan(10); // horizontal drag
    });
  });

});
