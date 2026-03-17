import { Check } from 'lucide-react';
import * as Slider from '@radix-ui/react-slider';
import * as Checkbox from '@radix-ui/react-checkbox';
import type { ExperimentType } from '../types';

// --- Experiment metadata ---
interface ExpMeta { num: string; title: string; heading: string; description: string; equation: React.ReactNode; analogyTag: string; analogyTitle: string; analogy: string; }
const META: Record<ExperimentType, ExpMeta> = {
    inertia: {
        num: '01', title: 'THE LAW OF INERTIA', heading: 'Objects at Rest or in Motion',
        description: "Newton's First Law states that an object will remain at rest, or continue to move in a straight line at a constant velocity, unless acted upon by a net external force.",
        equation: <><span>∑F⃗ = 0</span><span>⟺</span><span className="flex flex-col items-center"><span className="border-b border-black">dv⃗</span><span>dt</span></span><span>= 0</span></>,
        analogyTag: 'Real world analogy', analogyTitle: 'The Sudden Stop',
        analogy: "When a car brakes abruptly, you lurch forward. Your body is attempting to maintain its constant forward velocity because no net horizontal force was immediately applied directly to you."
    },
    fma: {
        num: '02', title: 'F = MA', heading: 'Force and Acceleration',
        description: "Newton's Second Law describes how the velocity of an object changes when it is subjected to an external force. The acceleration is directly proportional to the net force and inversely proportional to its mass.",
        equation: <span>F⃗ = m a⃗</span>,
        analogyTag: 'Relationship', analogyTitle: 'Mass as Resistance',
        analogy: 'More massive objects require greater force to achieve the same acceleration.'
    },
    action_reaction: {
        num: '03', title: 'ACTION & REACTION', heading: 'Equal & Opposite Forces',
        description: "Newton's Third Law states that for every action, there is an equal and opposite reaction. When two bodies interact, they apply forces to one another that are equal in magnitude and opposite in direction.",
        equation: <span>F<sub className="text-sm">A→B</sub> = -F<sub className="text-sm">B→A</sub></span>,
        analogyTag: 'Classic Example', analogyTitle: 'Stepping Off a Boat',
        analogy: 'When you step off a small boat onto a dock, you push the boat backward (action force) to propel yourself forward (reaction force).'
    },
    projectile: {
        num: '04', title: 'PROJECTILE MOTION', heading: 'Kinematics in 2D',
        description: 'Projectile motion is a form of motion experienced by an object projected near the Earth\'s surface and moves along a curved path under the action of gravity only.',
        equation: <div className="flex flex-col gap-1 text-xl"><span>x(t) = v₀ cos(θ) t</span><span>y(t) = v₀ sin(θ) t - ½ g t²</span></div>,
        analogyTag: 'Real World Analogy', analogyTitle: 'Throwing a Baseball',
        analogy: 'When you throw a ball, it travels forward due to your initial push but is simultaneously pulled downwards by gravity, creating a perfect parabolic arc.'
    },
    pendulum: {
        num: '05', title: 'CONSERVATION OF ENERGY', heading: 'The Simple Pendulum',
        description: 'A pendulum continuously converts between potential energy (at the peak) and kinetic energy (at the bottom). In an ideal system, total mechanical energy is conserved.',
        equation: <span>T = 2π√(L/g)</span>,
        analogyTag: 'Real World Analogy', analogyTitle: 'Grandfather Clock',
        analogy: 'A grandfather clock uses a swinging pendulum to keep time. Each swing takes the exact same duration regardless of amplitude (for small angles).'
    },
    collisions: {
        num: '06', title: 'COLLISIONS & MOMENTUM', heading: 'Elastic & Inelastic',
        description: 'In all collisions, total momentum is conserved. In elastic collisions, kinetic energy is also conserved. In inelastic collisions, some kinetic energy is converted to heat or deformation.',
        equation: <span>m₁v₁ + m₂v₂ = m₁v₁′ + m₂v₂′</span>,
        analogyTag: 'Classic Example', analogyTitle: 'Billiards',
        analogy: 'When a cue ball strikes another billiard ball, momentum is transferred. A perfect head-on hit stops the cue ball and sends the other ball forward.'
    },
    orbital: {
        num: '07', title: 'ORBITAL MECHANICS', heading: 'Gravity & Orbits',
        description: 'An object in orbit is continuously falling toward the central body but moving sideways fast enough to keep missing it. The balance of gravitational force and tangential velocity creates a stable orbit.',
        equation: <span>F = G m₁m₂ / r²</span>,
        analogyTag: 'Real World Analogy', analogyTitle: 'The Space Station',
        analogy: 'The ISS orbits Earth at ~28,000 km/h. It is constantly falling toward Earth but moving sideways so fast that it continually misses, creating a stable orbit.'
    },
    spring: {
        num: '08', title: 'SIMPLE HARMONIC MOTION', heading: 'Hooke\'s Law & Springs',
        description: 'When displaced from equilibrium, a spring exerts a restoring force proportional to the displacement. This creates oscillatory motion called Simple Harmonic Motion (SHM).',
        equation: <span>F = -kx</span>,
        analogyTag: 'Real World Analogy', analogyTitle: 'Car Suspension',
        analogy: 'Your car\'s suspension uses springs to absorb bumps. When you hit a pothole, the spring compresses and then oscillates back and forth, gradually settling.'
    },
    inclined_plane: {
        num: '09', title: 'INCLINED PLANE', heading: 'Friction & Gravity on Ramps',
        description: 'On an inclined plane, gravity is decomposed into components parallel and perpendicular to the surface. The parallel component accelerates the object down the ramp while friction opposes the motion.',
        equation: <span>a = g(sinθ - μcosθ)</span>,
        analogyTag: 'Real World Analogy', analogyTitle: 'Skiing Downhill',
        analogy: 'When skiing, the steeper the slope, the faster you accelerate. Snow friction slows you down, and at a certain slope angle, the forces balance and you slide at constant speed.'
    },
    buoyancy: {
        num: '10', title: 'BUOYANCY', heading: 'Archimedes\' Principle',
        description: 'Any object submerged in a fluid experiences an upward buoyant force equal to the weight of the fluid displaced. If the object is less dense than the fluid, it floats.',
        equation: <span>F<sub>b</sub> = ρ<sub>f</sub> V g</span>,
        analogyTag: 'Classic Example', analogyTitle: 'Eureka!',
        analogy: 'Archimedes discovered this principle while taking a bath. He noticed the water level rose as he got in, realizing the displaced water\'s weight equaled the buoyant force on his body.'
    },
    moment_of_inertia: {
        num: '11', title: 'MOMENT OF INERTIA', heading: 'Rotational Dynamics',
        description: 'Moment of inertia determines how difficult it is to change an object\'s rotational speed. Objects with mass concentrated further from the axis rotate more slowly for a given torque.',
        equation: <div className="flex flex-col gap-1 text-lg"><span>I<sub>solid</sub> = ⅖mr²</span><span>I<sub>hollow</sub> = mr²</span></div>,
        analogyTag: 'Classic Example', analogyTitle: 'The Rolling Race',
        analogy: 'A solid ball always beats a hollow cylinder in a rolling race down a ramp! The solid ball has a lower moment of inertia relative to its mass, so more energy goes into translation.'
    },
    escape_velocity: {
        num: '12', title: 'ESCAPE VELOCITY', heading: 'Breaking Free of Gravity',
        description: 'Escape velocity is the minimum speed needed for an object to escape a planet\'s gravitational field without further propulsion. It depends on the planet\'s mass and radius.',
        equation: <span>v<sub>esc</sub> = √(2GM/r)</span>,
        analogyTag: 'Real World Analogy', analogyTitle: 'Rocket Launch',
        analogy: 'To leave Earth, a rocket must reach about 11.2 km/s. Below that speed, gravity pulls it back. Above it, the rocket escapes into space.'
    },
};

interface SidebarProps {
    experiment: ExperimentType;
    onPush: () => void; friction: number; onFrictionChange: (v: number) => void;
    showTrail: boolean; onShowTrailChange: (v: boolean) => void;
    force: number; onForceChange: (v: number) => void;
    mass: number; onMassChange: (v: number) => void;
    onForceStart: () => void; onForceEnd: () => void; onClearTrails: () => void;
    mass2: number; onMass2Change: (v: number) => void;
    interactionForce: number; onInteractionForceChange: (v: number) => void;
    onTriggerInteraction: () => void;
    velocity?: number; onVelocityChange?: (v: number) => void;
    angle?: number; onAngleChange?: (v: number) => void;
  drag?: number; onDragChange?: (v: number) => void;
    onLaunch?: () => void;
    pendulumLength?: number; onPendulumLengthChange?: (v: number) => void;
    pendulumAngle?: number; onPendulumAngleChange?: (v: number) => void;
    pendulumDamping?: number; onPendulumDampingChange?: (v: number) => void;
    onStartPendulum?: () => void;
    collisionV1?: number; onCollisionV1Change?: (v: number) => void;
    collisionV2?: number; onCollisionV2Change?: (v: number) => void;
    elasticity?: number; onElasticityChange?: (v: number) => void;
    onStartCollision?: () => void;
    orbitalVelocity?: number; onOrbitalVelocityChange?: (v: number) => void;
    centralMass?: number; onCentralMassChange?: (v: number) => void;
    onStartOrbit?: () => void;
    springK?: number; onSpringKChange?: (v: number) => void;
    springDisplacement?: number; onSpringDisplacementChange?: (v: number) => void;
    onStartSpring?: () => void;
    rampAngle?: number; onRampAngleChange?: (v: number) => void;
    onStartSlide?: () => void;
    objectDensity?: number; onObjectDensityChange?: (v: number) => void;
    fluidDensity?: number; onFluidDensityChange?: (v: number) => void;
    onStartBuoyancy?: () => void;
    moiShape?: 'solid' | 'hollow'; onMoiShapeChange?: (v: 'solid' | 'hollow') => void;
    onStartMoi?: () => void;
    launchSpeed?: number; onLaunchSpeedChange?: (v: number) => void;
    planetMass?: number; onPlanetMassChange?: (v: number) => void;
    onStartEscape?: () => void;
    onReset: () => void;
}

// Reusable slider component
function LabeledSlider({ label, value, display, min, max, step, onChange }: { label: string; value: number; display: string; min: number; max: number; step: number; onChange: (v: number) => void }) {
    return (
        <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center w-full uppercase text-xs font-bold text-zinc-700 tracking-wider">
                <span>{label}</span><span>{display}</span>
            </div>
            <Slider.Root className="relative flex items-center select-none touch-none w-full h-5" value={[value]} max={max} min={min} step={step} onValueChange={(vals) => onChange(vals[0])}>
                <Slider.Track className="bg-gray-300 relative grow rounded-full h-[3px]">
                    <Slider.Range className="absolute bg-primary rounded-full h-full" />
                </Slider.Track>
                <Slider.Thumb className="block w-4 h-4 rounded-full border-2 border-primary bg-white shadow-md focus:outline-none focus:ring-2 focus:ring-primary" />
            </Slider.Root>
        </div>
    );
}

function TrailToggle({ showTrail, onShowTrailChange, onClearTrails, id }: { showTrail: boolean; onShowTrailChange: (v: boolean) => void; onClearTrails: () => void; id: string }) {
    return (
        <div className="flex items-center justify-between mt-2">
            <div className="flex items-center">
                <Checkbox.Root className="flex h-5 w-5 items-center justify-center rounded border border-gray-400 bg-white focus:outline-none focus:ring-2 focus:ring-primary" id={id} checked={showTrail} onCheckedChange={(c) => onShowTrailChange(c === true)}>
                    <Checkbox.Indicator className="text-primary"><Check className="h-4 w-4" /></Checkbox.Indicator>
                </Checkbox.Root>
                <label className="ml-3 text-sm font-semibold text-zinc-700 select-none uppercase tracking-wider text-[11px]" htmlFor={id}>Show Historical Trials</label>
            </div>
            <button onClick={onClearTrails} className="text-xs text-zinc-500 hover:text-zinc-800 underline">Clear</button>
        </div>
    );
}

function ActionButton({ onClick, children, hold }: { onClick?: () => void; children: React.ReactNode; hold?: { onStart: () => void; onEnd: () => void } }) {
    if (hold) {
        return <button className="w-full bg-primary hover:bg-primary-hover text-white font-semibold py-3 px-4 rounded shadow transition-colors select-none" onMouseDown={hold.onStart} onMouseUp={hold.onEnd} onMouseLeave={hold.onEnd} onTouchStart={hold.onStart} onTouchEnd={hold.onEnd}>{children}</button>;
    }
    return <button className="w-full bg-primary hover:bg-primary-hover text-white font-semibold py-3 px-4 rounded shadow transition-colors select-none" onClick={onClick}>{children}</button>;
}

export function Sidebar(props: SidebarProps) {
    const { experiment, onReset } = props;
    const meta = META[experiment];

    const renderControls = () => {
        switch (experiment) {
            case 'inertia':
                return <>
                    <ActionButton onClick={props.onPush}>Give Block a Push</ActionButton>
                    <LabeledSlider label="Friction" value={props.friction} display={props.friction.toFixed(2)} min={0} max={0.10} step={0.01} onChange={props.onFrictionChange} />
                    <TrailToggle showTrail={props.showTrail} onShowTrailChange={props.onShowTrailChange} onClearTrails={props.onClearTrails} id="trailInertia" />
                </>;
            case 'fma':
                return <>
                    <ActionButton hold={{ onStart: props.onForceStart, onEnd: props.onForceEnd }}>Hold to Apply Continuous Force</ActionButton>
                    <LabeledSlider label="Applied Force" value={props.force} display={`${props.force.toFixed(0)} N`} min={1} max={50} step={1} onChange={props.onForceChange} />
                    <LabeledSlider label="Object Mass" value={props.mass} display={`${props.mass.toFixed(0)} KG`} min={1} max={20} step={1} onChange={props.onMassChange} />
                    <LabeledSlider label="Friction" value={props.friction} display={props.friction.toFixed(2)} min={0} max={0.10} step={0.01} onChange={props.onFrictionChange} />
                    <TrailToggle showTrail={props.showTrail} onShowTrailChange={props.onShowTrailChange} onClearTrails={props.onClearTrails} id="trailFma" />
                </>;
            case 'action_reaction':
                return <>
                    <ActionButton onClick={props.onTriggerInteraction}>Trigger Exploding Interaction</ActionButton>
                    <LabeledSlider label="Explosion Force" value={props.interactionForce} display={`${props.interactionForce.toFixed(0)} N`} min={10} max={200} step={10} onChange={props.onInteractionForceChange} />
                    <LabeledSlider label="Block A Mass" value={props.mass} display={`${props.mass.toFixed(0)} KG`} min={1} max={20} step={1} onChange={props.onMassChange} />
                    <LabeledSlider label="Block B Mass" value={props.mass2} display={`${props.mass2.toFixed(0)} KG`} min={1} max={20} step={1} onChange={props.onMass2Change} />
                    <LabeledSlider label="Friction" value={props.friction} display={props.friction.toFixed(2)} min={0} max={0.10} step={0.01} onChange={props.onFrictionChange} />
                    <LabeledSlider label="Bounce Elasticity" value={props.elasticity || 1} display={`${((props.elasticity || 1) * 100).toFixed(0)}%`} min={0} max={1} step={0.1} onChange={props.onElasticityChange!} />
                    <TrailToggle showTrail={props.showTrail} onShowTrailChange={props.onShowTrailChange} onClearTrails={props.onClearTrails} id="trailAR" />
                </>;
            case 'projectile':
                return <>
                    <ActionButton onClick={props.onLaunch}>Launch Projectile</ActionButton>
                    <LabeledSlider label="Initial Velocity" value={props.velocity || 40} display={`${(props.velocity || 40).toFixed(0)} m/s`} min={10} max={100} step={1} onChange={props.onVelocityChange!} />
                    <LabeledSlider label="Launch Angle" value={props.angle || 45} display={`${(props.angle || 45).toFixed(0)}°`} min={0} max={90} step={1} onChange={props.onAngleChange!} />
                    <LabeledSlider label="Air Drag" value={props.drag || 0} display={`${((props.drag || 0) * 100).toFixed(0)}%`} min={0} max={0.05} step={0.005} onChange={props.onDragChange!} />
                    <TrailToggle showTrail={props.showTrail} onShowTrailChange={props.onShowTrailChange} onClearTrails={props.onClearTrails} id="trailProj" />
                </>;
            case 'pendulum':
                return <>
                    <ActionButton onClick={props.onStartPendulum}>Release Pendulum</ActionButton>
                    <LabeledSlider label="String Length" value={props.pendulumLength || 200} display={`${(props.pendulumLength || 200).toFixed(0)} px`} min={80} max={300} step={10} onChange={props.onPendulumLengthChange!} />
                    <LabeledSlider label="Initial Angle" value={props.pendulumAngle || 45} display={`${(props.pendulumAngle || 45).toFixed(0)}°`} min={10} max={80} step={1} onChange={props.onPendulumAngleChange!} />
                    <LabeledSlider label="Damping" value={props.pendulumDamping || 0.995} display={(props.pendulumDamping || 0.995).toFixed(3)} min={0.98} max={1.0} step={0.001} onChange={props.onPendulumDampingChange!} />
                    <TrailToggle showTrail={props.showTrail} onShowTrailChange={props.onShowTrailChange} onClearTrails={props.onClearTrails} id="trailPend" />
                </>;
            case 'collisions':
                return <>
                    <ActionButton onClick={props.onStartCollision}>Start Collision</ActionButton>
                    <LabeledSlider label="Block A Mass" value={props.mass} display={`${props.mass.toFixed(0)} KG`} min={1} max={20} step={1} onChange={props.onMassChange} />
                    <LabeledSlider label="Block B Mass" value={props.mass2} display={`${props.mass2.toFixed(0)} KG`} min={1} max={20} step={1} onChange={props.onMass2Change} />
                    <LabeledSlider label="Block A Velocity" value={props.collisionV1 || 5} display={`${(props.collisionV1 || 5).toFixed(0)} m/s`} min={0} max={15} step={1} onChange={props.onCollisionV1Change!} />
                    <LabeledSlider label="Block B Velocity" value={props.collisionV2 || -3} display={`${(props.collisionV2 || -3).toFixed(0)} m/s`} min={-15} max={0} step={1} onChange={props.onCollisionV2Change!} />
                    <LabeledSlider label="Elasticity" value={props.elasticity || 1} display={`${((props.elasticity || 1) * 100).toFixed(0)}%`} min={0} max={1} step={0.1} onChange={props.onElasticityChange!} />
                    <TrailToggle showTrail={props.showTrail} onShowTrailChange={props.onShowTrailChange} onClearTrails={props.onClearTrails} id="trailColl" />
                </>;
            case 'orbital':
                return <>
                    <ActionButton onClick={props.onStartOrbit}>Start Orbit</ActionButton>
                    <LabeledSlider label="Orbital Velocity" value={props.orbitalVelocity || 3} display={`${(props.orbitalVelocity || 3).toFixed(1)}`} min={1} max={6} step={0.1} onChange={props.onOrbitalVelocityChange!} />
                    <LabeledSlider label="Central Mass" value={props.centralMass || 5000} display={`${(props.centralMass || 5000).toFixed(0)}`} min={1000} max={15000} step={500} onChange={props.onCentralMassChange!} />
                    <TrailToggle showTrail={props.showTrail} onShowTrailChange={props.onShowTrailChange} onClearTrails={props.onClearTrails} id="trailOrbit" />
                </>;
            case 'spring':
                return <>
                    <ActionButton onClick={props.onStartSpring}>Release Spring</ActionButton>
                    <LabeledSlider label="Spring Constant (k)" value={props.springK || 2} display={`${(props.springK || 2).toFixed(1)} N/m`} min={0.5} max={10} step={0.5} onChange={props.onSpringKChange!} />
                    <LabeledSlider label="Displacement" value={props.springDisplacement || 100} display={`${(props.springDisplacement || 100).toFixed(0)} px`} min={20} max={200} step={10} onChange={props.onSpringDisplacementChange!} />
                    <LabeledSlider label="Mass" value={props.mass} display={`${props.mass.toFixed(0)} KG`} min={1} max={20} step={1} onChange={props.onMassChange} />
                    <TrailToggle showTrail={props.showTrail} onShowTrailChange={props.onShowTrailChange} onClearTrails={props.onClearTrails} id="trailSpring" />
                </>;
            case 'inclined_plane':
                return <>
                    <ActionButton onClick={props.onStartSlide}>Release Block</ActionButton>
                    <LabeledSlider label="Ramp Angle" value={props.rampAngle || 30} display={`${(props.rampAngle || 30).toFixed(0)}°`} min={5} max={75} step={1} onChange={props.onRampAngleChange!} />
                    <LabeledSlider label="Object Mass" value={props.mass} display={`${props.mass.toFixed(0)} KG`} min={1} max={20} step={1} onChange={props.onMassChange} />
                    <LabeledSlider label="Friction" value={props.friction} display={props.friction.toFixed(2)} min={0} max={0.5} step={0.01} onChange={props.onFrictionChange} />
                    <TrailToggle showTrail={props.showTrail} onShowTrailChange={props.onShowTrailChange} onClearTrails={props.onClearTrails} id="trailPlane" />
                </>;
            case 'buoyancy':
                return <>
                    <ActionButton onClick={props.onStartBuoyancy}>Drop Object</ActionButton>
                    <LabeledSlider label="Object Density" value={props.objectDensity || 500} display={`${(props.objectDensity || 500).toFixed(0)} kg/m³`} min={100} max={3000} step={100} onChange={props.onObjectDensityChange!} />
                    <LabeledSlider label="Fluid Density" value={props.fluidDensity || 1000} display={`${(props.fluidDensity || 1000).toFixed(0)} kg/m³`} min={500} max={2000} step={100} onChange={props.onFluidDensityChange!} />
                    <TrailToggle showTrail={props.showTrail} onShowTrailChange={props.onShowTrailChange} onClearTrails={props.onClearTrails} id="trailBuoy" />
                </>;
            case 'moment_of_inertia':
                return <>
                    <ActionButton onClick={props.onStartMoi}>Start Rolling Race</ActionButton>
                    <div className="flex gap-2">
                        <button className={`flex-1 py-2 rounded font-semibold text-sm border transition-colors ${props.moiShape === 'solid' ? 'bg-primary text-white border-primary' : 'bg-white text-zinc-700 border-gray-300 hover:bg-gray-100'}`} onClick={() => props.onMoiShapeChange?.('solid')}>Solid Ball</button>
                        <button className={`flex-1 py-2 rounded font-semibold text-sm border transition-colors ${props.moiShape === 'hollow' ? 'bg-primary text-white border-primary' : 'bg-white text-zinc-700 border-gray-300 hover:bg-gray-100'}`} onClick={() => props.onMoiShapeChange?.('hollow')}>Hollow Cylinder</button>
                    </div>
                    <LabeledSlider label="Ramp Angle" value={props.rampAngle || 30} display={`${(props.rampAngle || 30).toFixed(0)}°`} min={10} max={60} step={1} onChange={props.onRampAngleChange!} />
                    <TrailToggle showTrail={props.showTrail} onShowTrailChange={props.onShowTrailChange} onClearTrails={props.onClearTrails} id="trailMoi" />
                </>;
            case 'escape_velocity':
                return <>
                    <ActionButton onClick={props.onStartEscape}>Launch Rocket</ActionButton>
                    <LabeledSlider label="Launch Speed" value={props.launchSpeed || 50} display={`${(props.launchSpeed || 50).toFixed(0)} m/s`} min={10} max={100} step={1} onChange={props.onLaunchSpeedChange!} />
                    <LabeledSlider label="Planet Mass" value={props.planetMass || 1000} display={`${(props.planetMass || 1000).toFixed(0)}`} min={500} max={5000} step={100} onChange={props.onPlanetMassChange!} />
                    <TrailToggle showTrail={props.showTrail} onShowTrailChange={props.onShowTrailChange} onClearTrails={props.onClearTrails} id="trailEsc" />
                </>;
        }
    };

    return (
        <div className="w-[450px] p-8 flex flex-col gap-6 h-full overflow-y-auto bg-gray-50">
            <div className="space-y-2">
                <div className="text-primary font-bold text-sm tracking-wider uppercase">{meta.num}. {meta.title}</div>
                <h1 className="text-4xl font-serif font-semibold text-zinc-900 leading-tight">{meta.heading}</h1>
            </div>

            <p className="text-zinc-600 text-[15px] leading-relaxed">{meta.description}</p>

            <div className="bg-gray-100 border-l-4 border-primary p-8 flex items-center justify-center rounded-r-md">
                <div className="text-2xl font-serif text-zinc-800 flex items-center gap-4">{meta.equation}</div>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm relative mt-4">
                <div className="absolute -top-3 left-4 bg-primary text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">{meta.analogyTag}</div>
                <h3 className="font-semibold text-zinc-900 mt-2">{meta.analogyTitle}</h3>
                <p className="text-sm text-zinc-600 mt-2 leading-relaxed">{meta.analogy}</p>
            </div>

            <div className="bg-gray-100 rounded-xl p-6 mt-4 flex flex-col gap-6">
                {renderControls()}
            </div>

            <div className="mt-auto pt-4 border-t border-gray-200">
                <button onClick={onReset} className="w-full bg-white hover:bg-gray-100 text-zinc-700 font-semibold py-2 px-4 border border-gray-300 rounded shadow-sm transition-colors text-sm">Reset Experiment</button>
            </div>
        </div>
    );
}
