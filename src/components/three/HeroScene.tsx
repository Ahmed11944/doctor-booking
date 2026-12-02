'use client';

import { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Sphere, Torus, Box } from '@react-three/drei';
import * as THREE from 'three';
import { useEffect, useMemo } from 'react';

function FloatingMolecule({ position, color, speed = 1 }: { position: [number, number, number]; color: string; speed?: number }) {
  const mesh = useRef<THREE.Mesh>(null);
  const basePos = useMemo(() => new THREE.Vector3(...position), [position]);

  useFrame(({ clock }) => {
    if (mesh.current) {
      mesh.current.position.y = basePos.y + Math.sin(clock.getElapsedTime() * speed) * 0.3;
      mesh.current.rotation.x += 0.005 * speed;
      mesh.current.rotation.y += 0.008 * speed;
    }
  });

  return (
    <Float speed={speed * 1.5} rotationIntensity={0.5} floatIntensity={0.5}>
      <Sphere ref={mesh} args={[0.3, 32, 32]} position={position}>
        <MeshDistortMaterial color={color} distort={0.2} speed={2} roughness={0.2} metalness={0.8} />
      </Sphere>
    </Float>
  );
}

function SpineModel() {
  const group = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame(({ mouse }) => {
    if (group.current) {
      group.current.rotation.y = mouse.x * 0.3;
      group.current.rotation.x = mouse.y * 0.1;
    }
  });

  return (
    <group ref={group} onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)}>
      {/* Spine vertebrae */}
      {[...Array(12)].map((_, i) => (
        <Torus
          key={i}
          args={[0.15, 0.05, 16, 32]}
          position={[0, 3.5 - i * 0.55, 0]}
          rotation={[Math.PI / 6, 0, 0]}
        >
          <meshStandardMaterial
            color={hovered ? '#14b8a6' : '#94a3b8'}
            metalness={0.3}
            roughness={0.4}
            emissive={hovered ? '#14b8a6' : '#000000'}
            emissiveIntensity={hovered ? 0.3 : 0}
          />
        </Torus>
      ))}
      {/* Central column */}
      <Box args={[0.08, 7, 0.08]} position={[0, 0, 0]}>
        <meshStandardMaterial color="#cbd5e1" metalness={0.2} roughness={0.5} />
      </Box>
    </group>
  );
}

export default function HeroScene() {
  return (
    <Canvas className="canvas-container" camera={{ position: [0, 0, 10], fov: 60 }}>
      <ambientLight intensity={0.3} />
      <pointLight position={[10, 10, 10]} intensity={1} color="#0d9488" />
      <pointLight position={[-10, -5, 5]} intensity={0.5} color="#0ea5e9" />
      <spotLight position={[0, 10, 5]} intensity={0.8} color="#ffffff" angle={0.3} penumbra={0.5} />

      {/* Central spine model */}
      <SpineModel />

      {/* Floating molecules */}
      <FloatingMolecule position={[-5, 3, -2]} color="#0d9488" speed={0.8} />
      <FloatingMolecule position={[5, -2, -3]} color="#0ea5e9" speed={1.2} />
      <FloatingMolecule position={[-3, -3, -1]} color="#14b8a6" speed={0.6} />
      <FloatingMolecule position={[4, 4, -4]} color="#38bdf8" speed={1.0} />
      <FloatingMolecule position={[0, 5, -5]} color="#0d9488" speed={0.9} />
      <FloatingMolecule position={[-6, 0, -2]} color="#0ea5e9" speed={1.1} />
      <FloatingMolecule position={[6, 1, -3]} color="#14b8a6" speed={0.7} />

      {/* Decorative rings */}
      <Torus args={[8, 0.02, 16, 100]} rotation={[Math.PI / 3, 0, 0]}>
        <meshStandardMaterial color="#0d9488" transparent opacity={0.3} />
      </Torus>
      <Torus args={[10, 0.01, 16, 100]} rotation={[-Math.PI / 4, Math.PI / 6, 0]}>
        <meshStandardMaterial color="#0ea5e9" transparent opacity={0.2} />
      </Torus>
    </Canvas>
  );
}
