import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

export default function ParticlesBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    let width = 0;
    let height = 0;
    let animationId = 0;
    let particles: Particle[] = [];

    const mouse = {
      x: -1000,
      y: -1000,
    };

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    function resize() {
      if (!canvas || !ctx) return;

      width = canvas.clientWidth;
      height = canvas.clientHeight;

      const dpr = Math.min(
        window.devicePixelRatio || 1,
        1.5
      );

      canvas.width = width * dpr;
      canvas.height = height * dpr;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(
        110,
        Math.max(25, Math.floor((width * height) / 12000))
      );

      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        radius: Math.random() * 1.8 + 0.5,
      }));

      if (reducedMotion) draw();
    }

    function handleMouse(event: MouseEvent) {
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();

      mouse.x = event.clientX - rect.left;
      mouse.y = event.clientY - rect.top;
    }

    function resetMouse() {
      mouse.x = -1000;
      mouse.y = -1000;
    }

    function draw() {
      if (!ctx) return;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!reducedMotion) {
          p.x += p.vx;
          p.y += p.vy;

          if (p.x <= 0 || p.x >= width) {
            p.vx *= -1;
            p.x = Math.max(0, Math.min(width, p.x));
          }

          if (p.y <= 0 || p.y >= height) {
            p.vy *= -1;
            p.y = Math.max(0, Math.min(height, p.y));
          }
        }

        // Glowing particles
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);

        ctx.fillStyle = "rgba(0, 229, 255, 0.8)";
        ctx.shadowColor = "#00e5ff";
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Connect nearby particles
        for (let j = i + 1; j < particles.length; j++) {
          const other = particles[j];

          const dx = p.x - other.x;
          const dy = p.y - other.y;

          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 150) {
            ctx.beginPath();

            ctx.moveTo(p.x, p.y);
            ctx.lineTo(other.x, other.y);

            ctx.strokeStyle = `rgba(
              0, 229, 255,
              ${0.25 * (1 - distance / 150)}
            )`;

            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }

        // Interactive mouse connections
        const mouseDistance = Math.hypot(
          p.x - mouse.x,
          p.y - mouse.y
        );

        if (!reducedMotion && mouseDistance < 180) {
          ctx.beginPath();

          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);

          ctx.strokeStyle = `rgba(
            0, 245, 255,
            ${0.55 * (1 - mouseDistance / 180)}
          )`;

          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    function animate() {
      draw();
      animationId = requestAnimationFrame(animate);
    }

    resize();

    if (!reducedMotion) animate();

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", handleMouse);
    document.addEventListener("mouseleave", resetMouse);

    return () => {
      cancelAnimationFrame(animationId);

      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouse);
      document.removeEventListener("mouseleave", resetMouse);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#030711]"
    >
      {/* Background gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,#073b55_0%,transparent_55%)]" />

      {/* Cyan ambient glow */}
      <div className="absolute -left-40 top-1/4 h-[500px] w-[500px] rounded-full bg-cyan-500/10 blur-[150px]" />

      {/* Blue ambient glow */}
      <div className="absolute -right-40 bottom-0 h-[500px] w-[500px] rounded-full bg-blue-600/10 blur-[150px]" />

      {/* Interactive particle network */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full"
      />

      {/* Cinematic vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,#03071199_100%)]" />
    </div>
  );
}