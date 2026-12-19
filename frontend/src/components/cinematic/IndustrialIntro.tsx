import { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";
import { ScanLine, Cpu, Activity } from "lucide-react";

import FactoryScene from "./FactoryScene";
import CameraAnimation from "./CameraAnimation";

const INTRO_DURATION = 6000;
const LOGO_DURATION = 2000;

interface IndustrialIntroProps {
  onComplete: () => void;
}

export default function IndustrialIntro({
  onComplete,
}: IndustrialIntroProps) {
  const [finished, setFinished] = useState(false);
  const reducedMotion = useReducedMotion();

  // Factory animation timeline
  useEffect(() => {
    if (reducedMotion) return;

    const timer = window.setTimeout(() => {
      setFinished(true);
    }, INTRO_DURATION);

    return () => window.clearTimeout(timer);
  }, [reducedMotion]);

  // Automatically open login after the logo reveal
  useEffect(() => {
    if (reducedMotion) {
      onComplete();
      return;
    }

    if (!finished) return;

    const timer = window.setTimeout(() => {
      onComplete();
    }, LOGO_DURATION);

    return () => window.clearTimeout(timer);
  }, [finished, reducedMotion, onComplete]);

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-[#030711] text-white">

      {/* Real-time industrial 3D environment */}
      <AnimatePresence>
        {!finished && !reducedMotion && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="absolute inset-0"
          >
            <Canvas
              shadows
              dpr={[1, 1.5]}
              camera={{
                position: [12, 6, 10],
                fov: 45,
                near: 0.1,
                far: 100,
              }}
              gl={{
                antialias: true,
                powerPreference: "high-performance",
                alpha: false,
              }}
              fallback={
                <div className="flex h-full items-center justify-center bg-[#030711]">
                  <ScanLine
                    size={80}
                    className="text-cyan-400"
                  />
                </div>
              }
            >
              <FactoryScene />
              <CameraAnimation />
            </Canvas>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cinematic vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 55%, rgba(3,7,17,0.45) 100%)",
        }}
      />

      {/* Cinematic technical interface */}
      <AnimatePresence>
        {!finished && !reducedMotion && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="pointer-events-none absolute inset-0"
          >

            {/* Brand identifier */}
            <div className="absolute left-6 top-6 md:left-10 md:top-10">

              <div className="flex items-center gap-3 text-cyan-400">

                <ScanLine size={28} />

                <span className="text-lg font-semibold tracking-[0.25em]">
                  DEFECTRA
                </span>

              </div>

              <p className="mt-2 font-mono text-[10px] tracking-[0.2em] text-slate-400">
                INDUSTRIAL VISION SYSTEM
              </p>

            </div>

            {/* System indicators */}
            <div className="absolute right-10 top-10 hidden space-y-3 font-mono text-xs text-cyan-300 md:block">

              <div className="flex items-center gap-2">
                <Activity size={15} />
                SYSTEM ONLINE
              </div>

              <div className="flex items-center gap-2">
                <Cpu size={15} />
                VISION ENGINE
              </div>

              <div className="text-slate-400">
                SIMULATED INSPECTION
              </div>

            </div>

            {/* Animated targeting frame */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">

              <motion.div
                animate={{
                  scale: [1.08, 1, 1.08],
                  opacity: [0.4, 0.9, 0.4],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="relative h-40 w-40 md:h-64 md:w-64"
              >

                <div className="absolute left-0 top-0 h-8 w-8 border-l-2 border-t-2 border-cyan-400" />

                <div className="absolute right-0 top-0 h-8 w-8 border-r-2 border-t-2 border-cyan-400" />

                <div className="absolute bottom-0 left-0 h-8 w-8 border-b-2 border-l-2 border-cyan-400" />

                <div className="absolute bottom-0 right-0 h-8 w-8 border-b-2 border-r-2 border-cyan-400" />

                {/* Animated scanning line */}
                <motion.div
                  animate={{
                    top: ["0%", "100%", "0%"],
                  }}
                  transition={{
                    duration: 2.5,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                  className="absolute left-0 right-0 h-px bg-cyan-400/80 shadow-[0_0_20px_#00e5ff]"
                />

              </motion.div>

            </div>

          </motion.div>
        )}
      </AnimatePresence>

      {/* Cinematic brand reveal */}
      <AnimatePresence>
        {finished && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
              duration: 0.8,
              ease: "easeInOut",
            }}
            className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden bg-[#030711]/95 px-6 text-center"
          >

            {/* Ambient background glow */}
            <motion.div
              initial={{
                opacity: 0,
                scale: 0.5,
              }}
              animate={{
                opacity: 1,
                scale: 1,
              }}
              transition={{ duration: 1.2 }}
              className="pointer-events-none absolute h-[500px] w-[500px] rounded-full bg-cyan-500/10 blur-[150px]"
            />

            {/* Animated logo */}
            <motion.div
              initial={{
                scale: 0.5,
                opacity: 0,
                rotate: -20,
                filter: "blur(15px)",
              }}
              animate={{
                scale: 1,
                opacity: 1,
                rotate: 0,
                filter: "blur(0px)",
              }}
              transition={{
                duration: 0.8,
                ease: "easeOut",
              }}
              className="relative mb-8 rounded-3xl border border-cyan-400/30 bg-cyan-400/5 p-6 shadow-[0_0_60px_#00e5ff22]"
            >

              <ScanLine
                size={65}
                className="text-cyan-400"
              />

            </motion.div>

            {/* Brand name */}
            <motion.h1
              initial={{
                opacity: 0,
                y: 25,
                filter: "blur(10px)",
              }}
              animate={{
                opacity: 1,
                y: 0,
                filter: "blur(0px)",
              }}
              transition={{
                delay: 0.2,
                duration: 0.7,
              }}
              className="relative text-[clamp(2rem,8vw,6rem)] font-bold tracking-[0.15em]"
            >
              DEFECTRA
            </motion.h1>

            {/* Brand statement */}
            <motion.p
              initial={{
                opacity: 0,
                y: 10,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                delay: 0.5,
                duration: 0.6,
              }}
              className="relative mt-6 text-sm tracking-[0.2em] text-cyan-300 md:text-lg"
            >
              Intelligence Behind Every Inspection.
            </motion.p>

            {/* Project tagline */}
            <motion.p
              initial={{
                opacity: 0,
                y: 10,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                delay: 0.8,
                duration: 0.6,
              }}
              className="relative mt-4 text-sm text-slate-400"
            >
              Detect Defects. Reduce Workload. Improve Quality.
            </motion.p>

          </motion.div>
        )}
      </AnimatePresence>

    </main>
  );
}