import { Suspense, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Environment, Text, Center, Sparkles } from '@react-three/drei';
import type { Mesh } from 'three';
import * as THREE from 'three';

const FloatingPage = ({
  position,
  rotation,
  delay,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  delay: number;
}) => {
  const meshRef = useRef<Mesh | null>(null);
  const [hovered, setHovered] = useState(false);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime() * 0.3 + delay;
    meshRef.current.rotation.x = rotation[0] + Math.sin(t * 0.5) * 0.05;
    meshRef.current.rotation.y = rotation[1] + Math.cos(t * 0.3) * 0.05;
    meshRef.current.position.y = position[1] + Math.sin(t) * 0.1;
  });

  return (
    <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
      <group
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        scale={hovered ? 1.02 : 1}
      >
        <mesh
          ref={meshRef}
          position={position}
          rotation={rotation as any}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[2.2, 3.2, 0.05]} />
          <meshStandardMaterial
            color="#fffbf0"
            roughness={0.8}
            metalness={0.1}
          />
        </mesh>

        {/* Simulated Lines */}
        <group position={position} rotation={rotation as any}>
          {[...Array(6)].map((_, i) => (
            <mesh key={i} position={[0, 0.8 - i * 0.3, 0.03]}>
              <planeGeometry args={[1.6, 0.02]} />
              <meshBasicMaterial color="#000000" opacity={0.1} transparent />
            </mesh>
          ))}
        </group>
      </group>
    </Float>
  );
};

const InkDrop = () => {
  return (
    <Float speed={1.5} rotationIntensity={1} floatIntensity={2}>
      <mesh>
        <sphereGeometry args={[0.4, 32, 32]} />
        <meshPhysicalMaterial
          color="#1a1a1a"
          roughness={0.2}
          metalness={0.5}
          transmission={0.2}
          thickness={1}
          clearcoat={1}
        />
      </mesh>
    </Float>
  )
}

export const FloatingPoemsScene = () => {
  return (
    <div className="relative w-full h-[400px] md:h-[500px] touch-none">
      <Canvas
        camera={{ position: [0, 0, 8], fov: 45 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.8} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} />

        <Suspense fallback={<mesh><boxGeometry /><meshBasicMaterial color="red" wireframe /></mesh>}>
          <Center>
            <group>
              {/* Floating Pages */}
              <FloatingPage position={[-1.5, 0.5, -1] as [number, number, number]} rotation={[0, 0.2, 0.1] as [number, number, number]} delay={0} />
              <FloatingPage position={[1.8, -0.2, -0.5] as [number, number, number]} rotation={[0, -0.3, -0.1] as [number, number, number]} delay={1} />

              {/* Central Ink Element */}
              <group position={[0, 0, 1]}>
                <InkDrop />
                <Text
                  position={[0, -0.8, 0]}
                  fontSize={0.25}
                  color="black"
                  anchorX="center"
                  anchorY="middle"
                  fillOpacity={0.8}
                >
                  Inked in Time
                </Text>
              </group>
            </group>
          </Center>

          <Sparkles count={30} scale={6} size={2} speed={0.4} opacity={0.4} color="#000000" />
          <Environment preset="city" />
        </Suspense>
      </Canvas>
    </div>
  );
};
