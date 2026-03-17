export type ExperimentType = 
  | 'inertia' 
  | 'fma' 
  | 'action_reaction' 
  | 'projectile' 
  | 'pendulum' 
  | 'collisions' 
  | 'orbital' 
  | 'spring' 
  | 'inclined_plane' 
  | 'buoyancy' 
  | 'moment_of_inertia' 
  | 'escape_velocity';

export interface SimulationState {
  x: number; 
  v: number;
  x2?: number; 
  v2?: number;
  y?: number; 
  vy?: number;
  // pendulum
  pAngle?: number; 
  pAngV?: number;
  // orbital
  ox?: number; 
  oy?: number; 
  ovx?: number; 
  ovy?: number;
  // spring
  sx?: number; 
  svx?: number;
  // inclined plane
  ipx?: number; 
  ipv?: number;
  // buoyancy
  by?: number; 
  bvy?: number;
  // moi
  moiX1?: number; 
  moiV1?: number; 
  moiX2?: number; 
  moiV2?: number;
  // escape velocity
  ey?: number; 
  evy?: number;
}
