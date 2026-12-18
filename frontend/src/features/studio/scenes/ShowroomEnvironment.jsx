import { useMemo } from "react";
import * as THREE from "three";
import { ContactShadows, Environment, Instance, Instances, Lightformer } from "@react-three/drei";

const PILASTER_ANGLES = Array.from({ length: 14 }, (_, i) => {
  const start = Math.PI * 0.62;
  const end = Math.PI * 2.38;
  return start + ((end - start) * i) / 13;
});

export function ShowroomEnvironment({ lowQuality = false }) {
  const rotundaRadius = 5.4;

  const arcWallGeo = useMemo(
    () =>
      new THREE.CylinderGeometry(
        rotundaRadius,
        rotundaRadius,
        4.4,
        48,
        1,
        true,
        Math.PI * 0.52,
        Math.PI * 1.96
      ),
    []
  );

  return (
    <group name="WEARSPACE_Showroom">
      <color attach="background" args={["#F4F3EF"]} />
      <fog attach="fog" args={["#F4F3EF", 7.5, 14]} />

      {/* Studio IBL reflections without cube-camera overhead */}
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#FAF9F6"
          position={[0, 4.5, 2]}
          rotation={[Math.PI / 2.2, 0, 0]}
          scale={[8, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color="#BDEEFF"
          position={[-4, 2.2, -2]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[4, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#E0C9A6"
          position={[4, 1.8, 1]}
          rotation={[0, -Math.PI / 2.4, 0]}
          scale={[4, 2.5, 1]}
        />
      </Environment>

      {/* Primary lighting */}
      <ambientLight intensity={0.42} color="#FAF9F6" />
      <hemisphereLight args={["#FAF9F6", "#D9D5CA", 0.55]} />
      <directionalLight
        position={[2.6, 4.4, 3.2]}
        intensity={1.55}
        color="#FFFDF8"
        castShadow
        shadow-mapSize-width={lowQuality ? 512 : 1024}
        shadow-mapSize-height={lowQuality ? 512 : 1024}
        shadow-camera-near={0.5}
        shadow-camera-far={12}
        shadow-camera-left={-2.2}
        shadow-camera-right={2.2}
        shadow-camera-top={2.6}
        shadow-camera-bottom={-0.6}
        shadow-bias={-0.0004}
      />
      <directionalLight
        position={[-2.8, 2.5, -2.4]}
        intensity={0.75}
        color="#BDEEFF"
      />
      <pointLight position={[0, 2.55, 0.4]} intensity={0.5} color="#E0C9A6" distance={5} />

      {/* Architectural Ivory Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]} receiveShadow>
        <circleGeometry args={[9, 64]} />
        <meshStandardMaterial color="#EFECE4" roughness={0.72} metalness={0.04} />
      </mesh>

      {/* Obsidian inlaid floor ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.058, 0]}>
        <ringGeometry args={[1.48, 1.54, 64]} />
        <meshStandardMaterial color="#18191D" roughness={0.45} metalness={0.2} />
      </mesh>

      {/* Outer curved Titanium floor track */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.057, 0]}>
        <ringGeometry args={[2.32, 2.36, 64, 1, Math.PI * 0.1, Math.PI * 0.8]} />
        <meshStandardMaterial color="#A9ADB4" roughness={0.3} metalness={0.85} />
      </mesh>

      {/* Curved Ivory Rotunda Backdrop */}
      <mesh geometry={arcWallGeo} position={[0, 2.1, 0]}>
        <meshStandardMaterial
          color="#EAE7DF"
          roughness={0.86}
          metalness={0.02}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Instanced Architectural Fluted Pilasters (1 draw call) */}
      <Instances limit={PILASTER_ANGLES.length} range={PILASTER_ANGLES.length}>
        <boxGeometry args={[0.14, 4.3, 0.08]} />
        <meshStandardMaterial color="#DFDBD1" roughness={0.75} metalness={0.06} />
        {PILASTER_ANGLES.map((angle, idx) => (
          <Instance
            key={idx}
            position={[
              Math.sin(angle) * (rotundaRadius - 0.12),
              2.1,
              Math.cos(angle) * (rotundaRadius - 0.12),
            ]}
            rotation={[0, angle, 0]}
          />
        ))}
      </Instances>

      {/* Overhead Titanium Halo & Ice Blue Ambient Strip */}
      <group position={[0, 2.95, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.85, 0.032, 16, 72]} />
          <meshStandardMaterial color="#A9ADB4" roughness={0.24} metalness={0.9} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.025, 0]}>
          <torusGeometry args={[1.85, 0.012, 12, 72]} />
          <meshStandardMaterial
            color="#BDEEFF"
            emissive="#BDEEFF"
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Central Illuminated Mannequin Platform */}
      <group position={[0, 0, 0]}>
        {/* Lower Obsidian plinth */}
        <mesh position={[0, -0.045, 0]} receiveShadow>
          <cylinderGeometry args={[0.92, 0.96, 0.03, 64]} />
          <meshStandardMaterial color="#18191D" roughness={0.38} metalness={0.3} />
        </mesh>

        {/* Ice Blue recessed glow ring */}
        <mesh position={[0, -0.028, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.84, 0.008, 12, 64]} />
          <meshStandardMaterial
            color="#BDEEFF"
            emissive="#BDEEFF"
            emissiveIntensity={1.9}
            toneMapped={false}
          />
        </mesh>

        {/* Upper Ivory architectural pedestal */}
        <mesh position={[0, -0.015, 0]} receiveShadow>
          <cylinderGeometry args={[0.78, 0.82, 0.03, 64]} />
          <meshStandardMaterial color="#FAF9F6" roughness={0.42} metalness={0.08} />
        </mesh>

        {/* Champagne chamfer trim band */}
        <mesh position={[0, -0.001, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.77, 0.006, 12, 64]} />
          <meshStandardMaterial color="#E0C9A6" roughness={0.28} metalness={0.82} />
        </mesh>
      </group>

      {/* Baked Contact Shadow under mannequin & pedestal */}
      <ContactShadows
        position={[0, 0.002, 0]}
        opacity={0.42}
        scale={3.6}
        blur={2.2}
        far={2.2}
        frames={1}
        resolution={lowQuality ? 256 : 512}
      />
    </group>
  );
}
