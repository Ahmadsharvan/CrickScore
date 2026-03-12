import { useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { motion } from 'framer-motion';
import * as THREE from 'three';

function CricketField() {
  return (
    <group>
      {/* Oval field */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <circleGeometry args={[8, 64]} />
        <meshStandardMaterial color="#1a472a" />
      </mesh>
      {/* Boundary circle */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <ringGeometry args={[7.8, 8, 64]} />
        <meshStandardMaterial color="#ffffff" opacity={0.3} transparent />
      </mesh>
      {/* Pitch */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <planeGeometry args={[1, 4]} />
        <meshStandardMaterial color="#c8a96e" />
      </mesh>
      {/* Crease lines */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -1.5]}>
        <planeGeometry args={[1.2, 0.05]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 1.5]}>
        <planeGeometry args={[1.2, 0.05]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}

function BallPath({ trajectoryType }) {
  const groupRef = useRef();
  const progressRef = useRef(0);
  const ballRef = useRef();

  const getPath = () => {
    switch (trajectoryType) {
      case 'six':
        return { points: [[0, 0.1, 1.5], [0, 3, 0], [0, 5, -3], [2, 3, -7], [4, 0, -9]], height: 'high' };
      case 'boundary4':
        return { points: [[0, 0.1, 1.5], [1, 0.2, 0], [3, 0.1, -3], [6, 0.1, -5]], height: 'ground' };
      case 'wicket':
        return { points: [[0, 0.1, 1.5], [0, 0.3, 0], [0, 0.1, -1.5]], height: 'low' };
      case 'wide':
        return { points: [[0, 0.1, 1.5], [2, 0.2, 0], [3, 0.1, -2]], height: 'wide' };
      default:
        return { points: [[0, 0.1, 1.5], [0, 0.3, 0], [1, 0.1, -1]], height: 'normal' };
    }
  };

  const path = getPath();

  useFrame((state, delta) => {
    if (!ballRef.current) return;
    progressRef.current = (progressRef.current + delta * 0.8) % 1;
    const t = progressRef.current;
    const pts = path.points;
    const idx = Math.min(Math.floor(t * (pts.length - 1)), pts.length - 2);
    const localT = (t * (pts.length - 1)) - idx;
    const p1 = pts[idx];
    const p2 = pts[idx + 1];
    ballRef.current.position.set(
      p1[0] + (p2[0] - p1[0]) * localT,
      p1[1] + (p2[1] - p1[1]) * localT,
      p1[2] + (p2[2] - p1[2]) * localT
    );
  });

  // Trail effect
  const trailColor = trajectoryType === 'six' ? '#f59e0b' :
    trajectoryType === 'boundary4' ? '#f97316' :
      trajectoryType === 'wicket' ? '#ef4444' : '#60a5fa';

  return (
    <group ref={groupRef}>
      {/* Ball */}
      <mesh ref={ballRef} position={[0, 0.1, 1.5]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial color="#dc2626" metalness={0.5} roughness={0.3} emissive={trailColor} emissiveIntensity={0.3} />
      </mesh>
    </group>
  );
}

export default function BallTrajectory({ trajectoryType, lastBall }) {
  const type = trajectoryType || 'normal';

  const labels = {
    six: '🏏 SIX! High arc over the boundary!',
    boundary4: '🔥 FOUR! Racing along the ground!',
    wicket: '💥 WICKET! Ball hits the stumps!',
    wide: '↔️ Wide ball — down the leg side!',
    normal: '⚡ Ball trajectory visualization'
  };

  return (
    <div className="card">
      <h3 className="font-display text-xl text-cricket-accent mb-2">BALL TRAJECTORY</h3>
      <p className="text-sm text-gray-400 mb-3">{labels[type] || labels.normal}</p>
      <div className="rounded-xl overflow-hidden border border-cricket-border" style={{ height: '280px' }}>
        <Canvas
          camera={{ position: [6, 5, 8], fov: 50 }}
          style={{ background: 'radial-gradient(ellipse at center, #0a2010 0%, #050d0a 100%)' }}
        >
          <ambientLight intensity={0.6} />
          <pointLight position={[0, 10, 0]} intensity={1.5} color="#ffffff" />
          <pointLight position={[5, 3, 5]} intensity={0.5} color="#22c55e" />
          <CricketField />
          <BallPath trajectoryType={type} />
        </Canvas>
      </div>
      {lastBall && (
        <div className="mt-3 flex items-center gap-2 text-sm">
          <span className={`w-3 h-3 rounded-full ${type === 'six' ? 'bg-yellow-400' :
            type === 'boundary4' ? 'bg-orange-400' :
              type === 'wicket' ? 'bg-red-400' : 'bg-blue-400'
            }`} />
          <span className="text-gray-300">{lastBall.commentary}</span>
        </div>
      )}
    </div>
  );
}
