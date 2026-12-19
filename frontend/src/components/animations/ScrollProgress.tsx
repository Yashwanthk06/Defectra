import {
  motion,
  useScroll,
  useSpring,
  useReducedMotion,
} from "motion/react";

export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();

  const reducedMotion = useReducedMotion();

  const progress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 25,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{
        scaleX: reducedMotion
          ? scrollYProgress
          : progress,
        transformOrigin: "left",
      }}
      className="pointer-events-none fixed left-0 right-0 top-0 z-[200] h-[3px] bg-gradient-to-r from-blue-500 via-cyan-300 to-emerald-400 shadow-[0_0_15px_#22d3ee]"
    />
  );
}