import { useState, useCallback } from 'react';
import { TopBar } from './components/TopBar';
import { Sidebar } from './components/Sidebar';
import type { ExperimentType } from './types';
import { SimulationCanvas } from './components/SimulationCanvas';

function App() {
  const [experiment, setExperiment] = useState<ExperimentType>('fma');
  
  // Shared states
  const [friction, setFriction] = useState(0.02);
  const [showTrail, setShowTrail] = useState(false);
  const [clearTrailsTrigger, setClearTrailsTrigger] = useState(0);
  const [stopTrigger, setStopTrigger] = useState(0);
  const [resetAnimationTrigger, setResetAnimationTrigger] = useState(0);
  const [mass, setMass] = useState(5);

  // Inertia
  const [isPushing, setIsPushing] = useState(false);

  // F=MA
  const [force, setForce] = useState(10);
  const [isHoldingForce, setIsHoldingForce] = useState(false);

  // Action/Reaction
  const [mass2, setMass2] = useState(5);
  const [interactionForce, setInteractionForce] = useState(50);
  const [isInteracting, setIsInteracting] = useState(false);

  // Projectile Motion
  const [velocity, setVelocity] = useState(40);
  const [angle, setAngle] = useState(45);
  const [isLaunching, setIsLaunching] = useState(false);
  const [drag, setDrag] = useState(0);

  // Pendulum
  const [pendulumLength, setPendulumLength] = useState(200);
  const [pendulumAngle, setPendulumAngle] = useState(45);
  const [pendulumDamping, setPendulumDamping] = useState(0.995);
  const [isPendulumRunning, setIsPendulumRunning] = useState(false);

  // Collisions
  const [collisionV1, setCollisionV1] = useState(5);
  const [collisionV2, setCollisionV2] = useState(-3);
  const [elasticity, setElasticity] = useState(1.0);
  const [isColliding, setIsColliding] = useState(false);

  // Orbital
  const [orbitalVelocity, setOrbitalVelocity] = useState(3);
  const [centralMass, setCentralMass] = useState(5000);
  const [isOrbiting, setIsOrbiting] = useState(false);

  // Spring / SHM
  const [springK, setSpringK] = useState(2);
  const [springDisplacement, setSpringDisplacement] = useState(100);
  const [isSpringRunning, setIsSpringRunning] = useState(false);

  // Inclined Plane
  const [rampAngle, setRampAngle] = useState(30);
  const [isSliding, setIsSliding] = useState(false);

  // Buoyancy
  const [objectDensity, setObjectDensity] = useState(500);
  const [fluidDensity, setFluidDensity] = useState(1000);
  const [isBuoyancyRunning, setIsBuoyancyRunning] = useState(false);

  // Moment of Inertia
  const [moiShape, setMoiShape] = useState<'solid' | 'hollow'>('solid');
  const [isMoiRunning, setIsMoiRunning] = useState(false);

  // Escape Velocity
  const [launchSpeed, setLaunchSpeed] = useState(50);
  const [planetMass, setPlanetMass] = useState(1000);
  const [isEscaping, setIsEscaping] = useState(false);

  // Handlers
  const handlePush = useCallback(() => setIsPushing(true), []);
  const handleSimulationEnd = useCallback(() => setIsPushing(false), []);
  const handleForceStart = useCallback(() => setIsHoldingForce(true), []);
  const handleForceEnd = useCallback(() => setIsHoldingForce(false), []);
  const handleTriggerInteraction = useCallback(() => setIsInteracting(true), []);
  const handleInteractionEnd = useCallback(() => setIsInteracting(false), []);
  const handleLaunch = useCallback(() => setIsLaunching(true), []);
  const handleLaunchEnd = useCallback(() => setIsLaunching(false), []);

  const handleGenericStart = useCallback((setter: (v: boolean) => void) => () => setter(true), []);
  const handleGenericEnd = useCallback((setter: (v: boolean) => void) => () => setter(false), []);

  const stopActiveExperiment = useCallback(() => {
    setIsPushing(false);
    setIsHoldingForce(false);
    setIsInteracting(false);
    setIsLaunching(false);
    setIsPendulumRunning(false);
    setIsColliding(false);
    setIsOrbiting(false);
    setIsSpringRunning(false);
    setIsSliding(false);
    setIsBuoyancyRunning(false);
    setIsMoiRunning(false);
    setIsEscaping(false);
  }, []);

  const handleStop = useCallback(() => {
    stopActiveExperiment();
    setStopTrigger(v => v + 1);
  }, [stopActiveExperiment]);

  const handleResetAnimation = useCallback(() => {
    stopActiveExperiment();
    setClearTrailsTrigger(v => v + 1);
    setResetAnimationTrigger(v => v + 1);
  }, [stopActiveExperiment]);

  const handleReset = useCallback(() => {
    stopActiveExperiment();
    setFriction(0.02);
    setShowTrail(false);
    setClearTrailsTrigger(v => v + 1);
    setMass(5);

    switch (experiment) {
      case 'inertia': break;
      case 'fma': setForce(10); break;
      case 'action_reaction': setMass2(5); setInteractionForce(50); setElasticity(1.0); break;
      case 'projectile': setVelocity(40); setAngle(45); setDrag(0); break;
      case 'pendulum': setPendulumLength(200); setPendulumAngle(45); setPendulumDamping(0.995); break;
      case 'collisions': setCollisionV1(5); setCollisionV2(-3); setElasticity(1.0); setMass2(5); break;
      case 'orbital': setOrbitalVelocity(3); setCentralMass(5000); break;
      case 'spring': setSpringK(2); setSpringDisplacement(100); break;
      case 'inclined_plane': setRampAngle(30); break;
      case 'buoyancy': setObjectDensity(500); setFluidDensity(1000); break;
      case 'moment_of_inertia': setMoiShape('solid'); break;
      case 'escape_velocity': setLaunchSpeed(50); setPlanetMass(1000); break;
    }
    setResetAnimationTrigger(v => v + 1);
  }, [experiment, stopActiveExperiment]);

  return (
    <div className="min-h-screen flex flex-col font-sans bg-white overflow-hidden">
      <TopBar experiment={experiment} onExperimentChange={(v) => setExperiment(v as ExperimentType)} />
      <div className="flex-1 flex flex-row overflow-hidden">
        <Sidebar 
          experiment={experiment}
          onPush={handlePush} 
          friction={friction} onFrictionChange={setFriction}
          showTrail={showTrail} onShowTrailChange={setShowTrail}
          force={force} onForceChange={setForce}
          mass={mass} onMassChange={setMass}
          onForceStart={handleForceStart} onForceEnd={handleForceEnd}
          onClearTrails={() => setClearTrailsTrigger(v => v + 1)}
          mass2={mass2} onMass2Change={setMass2}
          interactionForce={interactionForce} onInteractionForceChange={setInteractionForce}
          onTriggerInteraction={handleTriggerInteraction}
          velocity={velocity} onVelocityChange={setVelocity}
          angle={angle} onAngleChange={setAngle}
          drag={drag} onDragChange={setDrag}
          onLaunch={handleLaunch}
          pendulumLength={pendulumLength} onPendulumLengthChange={setPendulumLength}
          pendulumAngle={pendulumAngle} onPendulumAngleChange={setPendulumAngle}
          pendulumDamping={pendulumDamping} onPendulumDampingChange={setPendulumDamping}
          onStartPendulum={handleGenericStart(setIsPendulumRunning)}
          collisionV1={collisionV1} onCollisionV1Change={setCollisionV1}
          collisionV2={collisionV2} onCollisionV2Change={setCollisionV2}
          elasticity={elasticity} onElasticityChange={setElasticity}
          onStartCollision={handleGenericStart(setIsColliding)}
          orbitalVelocity={orbitalVelocity} onOrbitalVelocityChange={setOrbitalVelocity}
          centralMass={centralMass} onCentralMassChange={setCentralMass}
          onStartOrbit={handleGenericStart(setIsOrbiting)}
          springK={springK} onSpringKChange={setSpringK}
          springDisplacement={springDisplacement} onSpringDisplacementChange={setSpringDisplacement}
          onStartSpring={handleGenericStart(setIsSpringRunning)}
          rampAngle={rampAngle} onRampAngleChange={setRampAngle}
          onStartSlide={handleGenericStart(setIsSliding)}
          objectDensity={objectDensity} onObjectDensityChange={setObjectDensity}
          fluidDensity={fluidDensity} onFluidDensityChange={setFluidDensity}
          onStartBuoyancy={handleGenericStart(setIsBuoyancyRunning)}
          moiShape={moiShape} onMoiShapeChange={setMoiShape}
          onStartMoi={handleGenericStart(setIsMoiRunning)}
          launchSpeed={launchSpeed} onLaunchSpeedChange={setLaunchSpeed}
          planetMass={planetMass} onPlanetMassChange={setPlanetMass}
          onStartEscape={handleGenericStart(setIsEscaping)}
          onReset={handleReset}
        />
        <main className="flex-1 p-8 overflow-hidden bg-white">
          <SimulationCanvas 
            experiment={experiment}
            isPushing={isPushing} friction={friction}
            showTrail={showTrail} wrapAround={true}
            stopTrigger={stopTrigger}
            resetAnimationTrigger={resetAnimationTrigger}
            onStop={handleStop}
            onResetAnimation={handleResetAnimation}
            onSimulationEnd={handleSimulationEnd}
            isHoldingForce={isHoldingForce}
            appliedForce={force} objectMass={mass}
            clearTrailsTrigger={clearTrailsTrigger}
            isInteracting={isInteracting} interactionForce={interactionForce}
            object2Mass={mass2} onInteractionEnd={handleInteractionEnd}
            isLaunching={isLaunching} launchVelocity={velocity}
            launchAngle={angle} drag={drag} onLaunchEnd={handleLaunchEnd}
            isPendulumRunning={isPendulumRunning} pendulumLength={pendulumLength}
            pendulumAngle={pendulumAngle} pendulumDamping={pendulumDamping}
            onPendulumEnd={handleGenericEnd(setIsPendulumRunning)}
            isColliding={isColliding} collisionV1={collisionV1}
            collisionV2={collisionV2} elasticity={elasticity}
            onCollisionEnd={handleGenericEnd(setIsColliding)}
            isOrbiting={isOrbiting} orbitalVelocity={orbitalVelocity}
            centralMass={centralMass}
            onOrbitEnd={handleGenericEnd(setIsOrbiting)}
            isSpringRunning={isSpringRunning} springK={springK}
            springDisplacement={springDisplacement}
            onSpringEnd={handleGenericEnd(setIsSpringRunning)}
            isSliding={isSliding} rampAngle={rampAngle}
            onSlideEnd={handleGenericEnd(setIsSliding)}
            isBuoyancyRunning={isBuoyancyRunning} objectDensity={objectDensity}
            fluidDensity={fluidDensity}
            onBuoyancyEnd={handleGenericEnd(setIsBuoyancyRunning)}
            isMoiRunning={isMoiRunning} moiShape={moiShape}
            onMoiEnd={handleGenericEnd(setIsMoiRunning)}
            isEscaping={isEscaping} launchSpeed={launchSpeed}
            planetMass={planetMass}
            onEscapeEnd={handleGenericEnd(setIsEscaping)}
          />
        </main>
      </div>
    </div>
  );
}

export default App;
