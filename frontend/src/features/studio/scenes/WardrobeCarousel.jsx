import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import {
  COLOR_SWATCHES,
  HANGER_ASSET,
  getGarmentsForGender,
} from "../config/assetManifest";
import { useStudioStore } from "../store/useStudioStore";

const RAIL_RADIUS = 2.34;
const RAIL_HEIGHT = 1.98;

function HangingGarmentItem({
  asset,
  angle,
  isEquipped,
  colorObj,
  velocityRef,
  reduceMotion,
  onSelect,
}) {
  const { scene: hangerScene } = useGLTF(HANGER_ASSET.modelPath);
  const { scene: garmentScene } = useGLTF(asset.modelPath);
  const swingRef = useRef();
  const [hovered, setHovered] = useState(false);
  const invalidate = useThree((s) => s.invalidate);

  const hangerClone = useMemo(() => hangerScene.clone(true), [hangerScene]);

  const { garmentClone, primaryMaterials, secondaryMaterials } = useMemo(() => {
    const clone = garmentScene.clone(true);
    const prim = [];
    const sec = [];
    clone.traverse((child) => {
      if (child.isMesh && child.material) {
        const m = child.material.clone();
        child.material = m;
        if (m.name.startsWith("Fabric_Primary")) prim.push(m);
        else if (m.name.startsWith("Fabric_Secondary")) sec.push(m);
      }
    });
    return { garmentClone: clone, primaryMaterials: prim, secondaryMaterials: sec };
  }, [garmentScene]);

  useEffect(() => {
    const hex = colorObj?.hex || COLOR_SWATCHES[asset.defaultColor]?.hex || "#18191D";
    const secHex =
      colorObj?.secondaryHex ||
      COLOR_SWATCHES[asset.defaultColor]?.secondaryHex ||
      hex;
    primaryMaterials.forEach((m) => {
      m.color.set(hex);
      m.needsUpdate = true;
    });
    secondaryMaterials.forEach((m) => {
      m.color.set(secHex);
      m.needsUpdate = true;
    });
    invalidate();
  }, [colorObj, asset.defaultColor, primaryMaterials, secondaryMaterials, invalidate]);

  useEffect(() => {
    return () => {
      primaryMaterials.forEach((m) => m.dispose());
      secondaryMaterials.forEach((m) => m.dispose());
    };
  }, [primaryMaterials, secondaryMaterials]);

  useEffect(() => {
    document.body.style.cursor = hovered ? "pointer" : "auto";
    return () => {
      document.body.style.cursor = "auto";
    };
  }, [hovered]);

  useFrame(() => {
    if (!swingRef.current || reduceMotion) return;
    const targetSwing = Math.max(-0.22, Math.min(0.22, -velocityRef.current * 0.14));
    swingRef.current.rotation.z += (targetSwing - swingRef.current.rotation.z) * 0.14;
    const targetY = hovered ? 0.035 : isEquipped ? 0.02 : 0;
    swingRef.current.position.y += (targetY - swingRef.current.position.y) * 0.18;
  });

  const px = Math.sin(angle) * RAIL_RADIUS;
  const pz = -Math.cos(angle) * RAIL_RADIUS;
  const garmentScale = asset.slot === "footwear" ? 0.72 : 0.62;

  return (
    <group
      position={[px, RAIL_HEIGHT, pz]}
      rotation={[0, -angle, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(asset.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        invalidate();
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
        invalidate();
      }}
    >
      {/* Active or hovered status collar */}
      {(isEquipped || hovered) && (
        <mesh position={[0, -0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.042, 0.006, 8, 24]} />
          <meshStandardMaterial
            color={isEquipped ? "#E0C9A6" : "#BDEEFF"}
            emissive={isEquipped ? "#E0C9A6" : "#BDEEFF"}
            emissiveIntensity={1.2}
          />
        </mesh>
      )}

      <group ref={swingRef}>
        <group position={[0, -0.105, 0]}>
          <primitive object={hangerClone} />
        </group>
        <group
          position={[0, asset.hangerOffsetY * garmentScale - 0.1, 0]}
          scale={[garmentScale, garmentScale, garmentScale]}
        >
          <primitive object={garmentClone} />
        </group>
      </group>
    </group>
  );
}

export function WardrobeCarousel() {
  const activeGender = useStudioStore((s) => s.activeGender);
  const activeCategory = useStudioStore((s) => s.activeCategory);
  const outfit = useStudioStore((s) => s.outfits[activeGender]);
  const selectedColors = useStudioStore((s) => s.selectedColors);
  const reduceMotion = useStudioStore((s) => s.reduceMotion);
  const equipGarment = useStudioStore((s) => s.equipGarment);

  const items = useMemo(
    () => getGarmentsForGender(activeGender, activeCategory),
    [activeGender, activeCategory]
  );

  const equippedSet = useMemo(
    () => new Set(Object.values(outfit).filter(Boolean)),
    [outfit]
  );

  const angleOffsetRef = useRef(0);
  const velocityRef = useRef(0);
  const dragStateRef = useRef({ active: false, lastX: 0, moved: false });
  const carouselGroupRef = useRef();
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    angleOffsetRef.current = 0;
    velocityRef.current = 0;
    invalidate();
  }, [activeGender, activeCategory, invalidate]);

  useFrame((_, delta) => {
    if (!carouselGroupRef.current) return;
    if (!dragStateRef.current.active && Math.abs(velocityRef.current) > 0.0005) {
      angleOffsetRef.current += velocityRef.current * delta * 2.2;
      velocityRef.current *= Math.pow(0.06, delta);
      const maxOffset = Math.max(0.25, (items.length - 1) * 0.12);
      angleOffsetRef.current = Math.max(
        -maxOffset,
        Math.min(maxOffset, angleOffsetRef.current)
      );
      invalidate();
    }
    carouselGroupRef.current.rotation.y = angleOffsetRef.current;
  });

  const stepAngle = items.length > 1 ? Math.min(0.32, 2.2 / items.length) : 0;

  return (
    <group name="WEARSPACE_WardrobeCarousel">
      {/* Brushed Titanium Curved Garment Rail behind mannequin */}
      <mesh position={[0, RAIL_HEIGHT, 0]} rotation={[Math.PI / 2, 0, Math.PI * 0.6]}>
        <torusGeometry args={[RAIL_RADIUS, 0.018, 14, 72, Math.PI * 0.8]} />
        <meshStandardMaterial color="#A9ADB4" roughness={0.22} metalness={0.92} />
      </mesh>

      {/* Rail structural support uprights */}
      {[-1.12, 1.12].map((ang, idx) => (
        <mesh
          key={idx}
          position={[Math.sin(ang) * RAIL_RADIUS, RAIL_HEIGHT * 0.5 - 0.03, -Math.cos(ang) * RAIL_RADIUS]}
        >
          <cylinderGeometry args={[0.016, 0.02, RAIL_HEIGHT, 14]} />
          <meshStandardMaterial color="#18191D" roughness={0.42} metalness={0.4} />
        </mesh>
      ))}

      {/* Invisible drag hit-arc dedicated to carousel dragging (isolated from OrbitControls) */}
      <mesh
        position={[0, 1.32, -RAIL_RADIUS * 0.88]}
        onPointerDown={(e) => {
          e.stopPropagation();
          e.target.setPointerCapture?.(e.pointerId);
          dragStateRef.current = {
            active: true,
            lastX: e.clientX,
            moved: false,
          };
        }}
        onPointerMove={(e) => {
          if (!dragStateRef.current.active) return;
          e.stopPropagation();
          const dx = e.clientX - dragStateRef.current.lastX;
          dragStateRef.current.lastX = e.clientX;
          if (Math.abs(dx) > 2) dragStateRef.current.moved = true;
          const deltaAngle = dx * 0.0042;
          angleOffsetRef.current += deltaAngle;
          velocityRef.current = deltaAngle * 14;
          invalidate();
        }}
        onPointerUp={(e) => {
          if (!dragStateRef.current.active) return;
          e.stopPropagation();
          e.target.releasePointerCapture?.(e.pointerId);
          dragStateRef.current.active = false;
        }}
      >
        <cylinderGeometry
          args={[RAIL_RADIUS + 0.16, RAIL_RADIUS + 0.16, 1.45, 24, 1, true, Math.PI * 0.65, Math.PI * 0.7]}
        />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      <group ref={carouselGroupRef}>
        {items.map((asset, idx) => {
          const angle = (idx - (items.length - 1) / 2) * stepAngle;
          return (
            <Suspense key={asset.id} fallback={null}>
              <HangingGarmentItem
                asset={asset}
                angle={angle}
                isEquipped={equippedSet.has(asset.id)}
                colorObj={selectedColors[asset.id]}
                velocityRef={velocityRef}
                reduceMotion={reduceMotion}
                onSelect={(id) => {
                  if (!dragStateRef.current.moved) {
                    equipGarment(id);
                  }
                }}
              />
            </Suspense>
          );
        })}
      </group>
    </group>
  );
}

useGLTF.preload(HANGER_ASSET.modelPath);
