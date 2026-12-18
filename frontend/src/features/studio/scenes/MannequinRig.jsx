import { Suspense, useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import {
  COLOR_SWATCHES,
  GARMENT_MANIFEST,
  MANNEQUIN_ASSETS,
} from "../config/assetManifest";
import { useStudioStore } from "../store/useStudioStore";

useGLTF.setDecoderPath("/draco/");

function GarmentMesh({ assetId, colorObj, reduceMotion }) {
  const asset = GARMENT_MANIFEST[assetId];
  const { scene } = useGLTF(asset.modelPath);
  const groupRef = useRef();
  const settleProgress = useRef(reduceMotion ? 1 : 0);
  const invalidate = useThree((s) => s.invalidate);

  const { clonedScene, primaryMaterials, secondaryMaterials } = useMemo(() => {
    const clone = scene.clone(true);
    const prim = [];
    const sec = [];

    clone.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material) {
          const matClone = child.material.clone();
          child.material = matClone;
          if (matClone.name.startsWith("Fabric_Primary")) {
            prim.push(matClone);
          } else if (matClone.name.startsWith("Fabric_Secondary")) {
            sec.push(matClone);
          }
        }
      }
    });

    return {
      clonedScene: clone,
      primaryMaterials: prim,
      secondaryMaterials: sec,
    };
  }, [scene]);

  useEffect(() => {
    const hex = colorObj?.hex || COLOR_SWATCHES[asset.defaultColor]?.hex || "#18191D";
    const secHex =
      colorObj?.secondaryHex ||
      COLOR_SWATCHES[asset.defaultColor]?.secondaryHex ||
      hex;

    primaryMaterials.forEach((mat) => {
      mat.color.set(hex);
      mat.needsUpdate = true;
    });
    secondaryMaterials.forEach((mat) => {
      mat.color.set(secHex);
      mat.needsUpdate = true;
    });
    invalidate();
  }, [colorObj, asset.defaultColor, primaryMaterials, secondaryMaterials, invalidate]);

  useEffect(() => {
    settleProgress.current = reduceMotion ? 1 : 0;
    invalidate();
  }, [assetId, reduceMotion, invalidate]);

  useEffect(() => {
    return () => {
      primaryMaterials.forEach((m) => m.dispose());
      secondaryMaterials.forEach((m) => m.dispose());
    };
  }, [primaryMaterials, secondaryMaterials]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    if (settleProgress.current < 1) {
      settleProgress.current = Math.min(1, settleProgress.current + delta * 5.5);
      const t = 1 - Math.pow(1 - settleProgress.current, 3);
      const scale = 0.96 + 0.04 * t;
      groupRef.current.scale.set(
        asset.scale[0] * scale,
        asset.scale[1] * scale,
        asset.scale[2] * scale
      );
      invalidate();
    }
  });

  return (
    <group
      ref={groupRef}
      position={asset.placement}
      rotation={asset.rotation}
      scale={reduceMotion ? asset.scale : [0.96, 0.96, 0.96]}
    >
      <primitive object={clonedScene} />
    </group>
  );
}

function MannequinBody({ gender, hiddenZones }) {
  const mannequin = MANNEQUIN_ASSETS[gender];
  const { scene } = useGLTF(mannequin.modelPath);

  const cloned = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return copy;
  }, [scene]);

  useEffect(() => {
    cloned.traverse((child) => {
      if (child.isMesh && child.name.startsWith("Mannequin_")) {
        child.visible = !hiddenZones.has(child.name);
      }
    });
  }, [cloned, hiddenZones]);

  return <primitive object={cloned} />;
}

export function MannequinRig() {
  const activeGender = useStudioStore((s) => s.activeGender);
  const outfit = useStudioStore((s) => s.outfits[activeGender]);
  const selectedColors = useStudioStore((s) => s.selectedColors);
  const reduceMotion = useStudioStore((s) => s.reduceMotion);

  const equippedIds = useMemo(() => {
    return [
      outfit.fullbody,
      outfit.upper,
      outfit.lower,
      outfit.outerwear,
      outfit.footwear,
    ].filter(Boolean);
  }, [outfit]);

  const hiddenZones = useMemo(() => {
    const zones = new Set();
    equippedIds.forEach((id) => {
      const item = GARMENT_MANIFEST[id];
      if (item?.hidesZones) {
        item.hidesZones.forEach((z) => zones.add(z));
      }
    });
    return zones;
  }, [equippedIds]);

  return (
    <group name="WEARSPACE_MannequinRig" position={[0, 0, 0]}>
      <Suspense fallback={null}>
        <MannequinBody gender={activeGender} hiddenZones={hiddenZones} />
      </Suspense>

      {equippedIds.map((assetId) => (
        <Suspense key={assetId} fallback={null}>
          <GarmentMesh
            assetId={assetId}
            colorObj={selectedColors[assetId]}
            reduceMotion={reduceMotion}
          />
        </Suspense>
      ))}
    </group>
  );
}

// Preload both mannequins and default outfits for snappy switching
useGLTF.preload(MANNEQUIN_ASSETS.men.modelPath);
useGLTF.preload(MANNEQUIN_ASSETS.women.modelPath);
