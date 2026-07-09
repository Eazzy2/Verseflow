import React, { useEffect, useRef } from 'react';

interface ConfettiEffectProps {
  trigger: number; // Increment to trigger confetti
}

interface Particle {
  x: number;
  y: number;
  size: number;
  color: string;
  speedX: number;
  speedY: number;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
}

const COLORS = [
  '#14B8A6', // Teal
  '#0D9488', // Dark Teal
  '#10B981', // Sage
  '#F59E0B', // Amber/Gold
  '#34D399', // Light green
  '#FBBF24', // Yellow
  '#3B82F6', // Blue
];

export default function ConfettiEffect({ trigger }: ConfettiEffectProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (trigger === 0) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas dimensions
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();

    // Spawn particles
    const spawnParticles = () => {
      const count = 100;
      const particles: Particle[] = [];
      const midX = canvas.width / 2;
      const bottomY = canvas.height;

      for (let i = 0; i < count; i++) {
        // Spawning from bottom center or scattered
        const side = Math.random() > 0.5 ? 1 : -1;
        particles.push({
          x: midX + (Math.random() - 0.5) * 100,
          y: bottomY - 20,
          size: Math.random() * 8 + 6,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          speedX: side * (Math.random() * 12 + 4),
          speedY: -(Math.random() * 18 + 12),
          rotation: Math.random() * 360,
          rotationSpeed: (Math.random() - 0.5) * 15,
          opacity: 1,
        });
      }
      particlesRef.current = [...particlesRef.current, ...particles];
    };

    spawnParticles();

    // Animation Loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const particles = particlesRef.current;

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        
        // Apply physics
        p.x += p.speedX;
        p.y += p.speedY;
        p.speedY += 0.45; // gravity
        p.speedX *= 0.98; // air resistance
        p.rotation += p.rotationSpeed;

        // Fade out as it falls below half screen
        if (p.speedY > 0) {
          p.opacity -= 0.015;
        }

        if (p.opacity <= 0 || p.y > canvas.height + 20) {
          particles.splice(i, 1);
          continue;
        }

        // Draw particle (rectangle or circle)
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.opacity;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      }

      if (particles.length > 0) {
        animationFrameRef.current = requestAnimationFrame(animate);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    animate();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [trigger]);

  return (
    <canvas
      id="confetti-canvas"
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-50 w-full h-full"
    />
  );
}
