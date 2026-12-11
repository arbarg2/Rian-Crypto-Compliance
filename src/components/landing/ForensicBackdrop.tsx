import { useEffect, useRef } from 'react';

/** Decorative transaction routes, never presented as real wallet findings. */
export default function ForensicBackdrop() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const draw = (time: number) => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== width * ratio || canvas.height !== height * ratio) {
        canvas.width = width * ratio;
        canvas.height = height * ratio;
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      const tokens = getComputedStyle(canvas);
      const cyan = tokens.getPropertyValue('--neon-cyan').trim();
      const violet = tokens.getPropertyValue('--neon-violet').trim();
      const routes = [0.12, 0.24, 0.76, 0.88];
      routes.forEach((position, index) => {
        const startX = width * position;
        const endX = width * (index < 2 ? 0.36 : 0.64);
        const startY = height * 0.15;
        const endY = height * 0.92;
        const middle = height * (0.52 + (index % 2) * 0.12);
        const color = index % 2 ? violet : cyan;
        context.strokeStyle = `hsl(${color} / 0.17)`;
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(startX, startY);
        context.lineTo(startX, middle);
        context.lineTo(endX, middle + height * 0.12);
        context.lineTo(endX, endY);
        context.stroke();
        [startY, middle].forEach(y => {
          context.fillStyle = `hsl(${color} / 0.35)`;
          context.fillRect(startX - 3, y - 3, 6, 6);
        });
        const progress = reducedMotion.matches ? 0.65 : ((time / 9000 + index * 0.23) % 1);
        const y = startY + progress * (middle - startY);
        context.fillStyle = `hsl(${color} / 0.75)`;
        context.fillRect(startX - 2, y - 2, 4, 4);
      });
      if (!reducedMotion.matches) frame = requestAnimationFrame(draw);
    };
    const resize = new ResizeObserver(() => {
      if (reducedMotion.matches) draw(0);
    });
    resize.observe(canvas);
    draw(0);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
    };
  }, []);
  return <canvas ref={ref} className="landing-routes" aria-hidden="true" />;
}