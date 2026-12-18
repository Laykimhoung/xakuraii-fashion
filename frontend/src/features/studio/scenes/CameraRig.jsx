import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { useStudioStore } from "../store/useStudioStore";

const PRESETS = {
  front: { pos: new THREE.Vector3(0, 1.06, 3.2), target: new THREE.Vector3(0, 0.96, 0) },
  side: { pos: new THREE.Vector3(3.05, 1.06, 0.35), target: new THREE.Vector3(0, 0.96, 0) },
  back: { pos: new THREE.Vector3(0, 1.06, -3.2), target: new THREE.Vector3(0, 0.96, 0) },
  reset: { pos: new THREE.Vector3(0, 1.06, 3.2), target: new THREE.Vector3(0, 0.96, 0) },
};

export function CameraRig() {
  const controlsRef = useRef();
  const { camera, invalidate } = useThree();
  const cameraCommand = useStudioStore((s) => s.cameraCommand);
  const reduceMotion = useStudioStore((s) => s.reduceMotion);
  const hasPlayedEntrance = useStudioStore((s) => s.hasPlayedEntrance);
  const markEntrancePlayed = useStudioStore((s) => s.markEntrancePlayed);

  const animRef = useRef({
    active: false,
    targetPos: new THREE.Vector3(0, 1.06, 3.2),
    targetLook: new THREE.Vector3(0, 0.96, 0),
  });

  // One-time entrance dolly on initial visit
  useEffect(() => {
    if (hasPlayedEntrance || reduceMotion) {
      camera.position.copy(PRESETS.front.pos);
      if (controlsRef.current) {
        controlsRef.current.target.copy(PRESETS.front.target);
        controlsRef.current.update();
      }
      if (!hasPlayedEntrance) markEntrancePlayed();
      invalidate();
      return;
    }

    camera.position.set(0.35, 1.48, 4.9);
    animRef.current = {
      active: true,
      targetPos: PRESETS.front.pos.clone(),
      targetLook: PRESETS.front.target.clone(),
    };
    markEntrancePlayed();
    invalidate();
  }, [camera, hasPlayedEntrance, reduceMotion, markEntrancePlayed, invalidate]);

  // Handle preset / zoom button triggers
  useEffect(() => {
    if (cameraCommand.seq === 0) return;

    if (cameraCommand.preset && PRESETS[cameraCommand.preset]) {
      const p = PRESETS[cameraCommand.preset];
      if (reduceMotion) {
        camera.position.copy(p.pos);
        controlsRef.current?.target.copy(p.target);
        controlsRef.current?.update();
        animRef.current.active = false;
      } else {
        animRef.current = {
          active: true,
          targetPos: p.pos.clone(),
          targetLook: p.target.clone(),
        };
      }
      invalidate();
    } else if (cameraCommand.zoomDelta !== 0) {
      const target = controlsRef.current?.target || PRESETS.front.target;
      const dir = camera.position.clone().sub(target);
      const nextDist = THREE.MathUtils.clamp(
        dir.length() + cameraCommand.zoomDelta,
        1.85,
        4.75
      );
      dir.setLength(nextDist);
      const nextPos = target.clone().add(dir);
      if (reduceMotion) {
        camera.position.copy(nextPos);
        controlsRef.current?.update();
      } else {
        animRef.current = {
          active: true,
          targetPos: nextPos,
          targetLook: target.clone(),
        };
      }
      invalidate();
    }
  }, [cameraCommand, camera, reduceMotion, invalidate]);

  useFrame((_, delta) => {
    if (!animRef.current.active) return;
    const step = 1 - Math.exp(-6.0 * delta);
    camera.position.lerp(animRef.current.targetPos, step);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(animRef.current.targetLook, step);
      controlsRef.current.update();
    }
    if (camera.position.distanceTo(animRef.current.targetPos) < 0.012) {
      camera.position.copy(animRef.current.targetPos);
      animRef.current.active = false;
    }
    invalidate();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.075}
      minDistance={1.85}
      maxDistance={4.75}
      minPolarAngle={Math.PI * 0.22}
      maxPolarAngle={Math.PI * 0.54}
      target={[0, 0.96, 0]}
      onStart={() => {
        animRef.current.active = false;
      }}
    />
  );
}
