"use client";

import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Logo, type LogoProps } from "@/components/ui/logo";

export function LoginLogo(props: LogoProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState({ x: 0, y: 0, rotateX: 0, rotateY: 0 });
  const [isActive, setIsActive] = useState(false);

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const offsetX = (event.clientX - rect.left) / rect.width - 0.5;
    const offsetY = (event.clientY - rect.top) / rect.height - 0.5;

    setTransform({
      x: offsetX * 12,
      y: offsetY * -10,
      rotateX: offsetY * -10,
      rotateY: offsetX * 14,
    });
    setIsActive(true);
  };

  const resetTransform = () => {
    setTransform({ x: 0, y: 0, rotateX: 0, rotateY: 0 });
    setIsActive(false);
  };

  return (
    <div
      ref={containerRef}
      className="inline-flex"
      style={{ perspective: "1200px" }}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTransform}
      onPointerCancel={resetTransform}
    >
      <div
        className="transform-gpu will-change-transform"
        style={{
          transform: `translate3d(${transform.x}px, ${transform.y}px, 0) rotateX(${transform.rotateX}deg) rotateY(${transform.rotateY}deg)`,
          transition: isActive ? "transform 90ms ease-out" : "transform 550ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <Logo {...props} />
      </div>
    </div>
  );
}
