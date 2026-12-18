import { Component, Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { PerformanceMonitor, Preload } from "@react-three/drei";
import { useWebGLSupport } from "../../../hooks/useWebGLSupport";
import { useStudioStore } from "../store/useStudioStore";
import { CameraRig } from "./CameraRig";
import { MannequinRig } from "./MannequinRig";
import { ShowroomEnvironment } from "./ShowroomEnvironment";
import { StudioFallback } from "./StudioFallback";
import { WardrobeCarousel } from "./WardrobeCarousel";

class StudioErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <StudioFallback reason="The 3D studio encountered a graphics context error. You can continue shopping all pieces seamlessly in our catalog." />
      );
    }
    return this.props.children;
  }
}

function StudioTelemetry() {
  const { gl } = useThree();
  const setStudioReady = useStudioStore((s) => s.setStudioReady);

  useEffect(() => {
    setStudioReady(true);
    const updateInfo = () => {
      window.__WEARSPACE_STUDIO_INFO__ = {
        calls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
        geometries: gl.info.memory.geometries,
        textures: gl.info.memory.textures,
        ready: true,
      };
    };
    updateInfo();
    const id = setInterval(updateInfo, 1000);
    return () => clearInterval(id);
  }, [gl, setStudioReady]);

  return null;
}

export function StudioCanvas() {
  const webglSupported = useWebGLSupport();
  const containerRef = useRef(null);
  const [inView, setInView] = useState(true);
  const [dpr, setDpr] = useState([1, 1.75]);
  const [lowQuality, setLowQuality] = useState(false);
  const studioReady = useStudioStore((s) => s.studioReady);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const obs = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  if (!webglSupported) {
    return <StudioFallback />;
  }

  return (
    <StudioErrorBoundary>
      <div
        ref={containerRef}
        className="relative w-full h-full min-h-[580px] sm:min-h-[680px] lg:min-h-[760px] bg-[#F4F3EF]"
      >
        {/* Lightweight studio poster while 3D models initialize */}
        {!studioReady && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#F4F3EF]">
            <img
              src="/images/studio-poster.jpg"
              alt="Loading WEARSPACE 3D Studio"
              className="absolute inset-0 w-full h-full object-cover opacity-35"
            />
            <div className="relative z-10 px-5 py-2.5 bg-[#18191D] text-[#F4F3EF] text-xs uppercase tracking-[0.16em]">
              Initializing 3D Styling Studio...
            </div>
          </div>
        )}

        <Canvas
          shadows="percentage"
          dpr={dpr}
          frameloop={inView ? "demand" : "never"}
          camera={{ position: [0, 1.06, 3.2], fov: 42, near: 0.1, far: 40 }}
          gl={{ antialias: true, powerPreference: "high-performance" }}
          className="touch-none"
        >
          <PerformanceMonitor
            onDecline={() => {
              setDpr(1);
              setLowQuality(true);
            }}
            onIncline={() => {
              setDpr([1, 1.75]);
              setLowQuality(false);
            }}
            flipflops={3}
          />
          <Suspense fallback={null}>
            <ShowroomEnvironment lowQuality={lowQuality} />
            <MannequinRig />
            <WardrobeCarousel />
            <CameraRig />
            <StudioTelemetry />
            <Preload all />
          </Suspense>
        </Canvas>
      </div>
    </StudioErrorBoundary>
  );
}
