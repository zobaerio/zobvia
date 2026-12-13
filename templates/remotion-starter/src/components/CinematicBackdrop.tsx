import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";

/**
 * CinematicBackdrop — the continuous professional stage behind every
 * scene (rendered once by Main, so it flows across scene changes
 * instead of restarting): deep theme-tinted gradient, three slowly
 * drifting aurora glows in the video's accent colours, a faint
 * perspective grid, deterministic rising light particles, a slow
 * sheen sweep and a vignette. Pure CSS/divs — no assets, works
 * offline, palette follows the chosen colour tone via theme.ts.
 */

const hexToRgba = (hex: string, alpha: number): string => {
  const h = hex.replace("#", "");
  if (h.length !== 6) return `rgba(255,255,255,${alpha})`;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

// Deterministic pseudo-random particle field (stable across renders).
const PARTICLES = Array.from({ length: 24 }, (_, i) => {
  const seed = (n: number) => {
    const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  return {
    x: seed(1) * 100,
    y: seed(2) * 100,
    size: 2 + seed(3) * 5,
    speed: 0.012 + seed(4) * 0.03,
    phase: seed(5) * Math.PI * 2,
    colour: i % 3,
  };
});

export const CinematicBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = frame / fps;
  const s = Math.min(width, height) / 1080;

  const drift = (period: number, phase: number, amp: number) =>
    Math.sin((t / period) * Math.PI * 2 + phase) * amp;

  const blobs = [
    {
      colour: theme.accent,
      size: 1150 * s,
      left: -12 + drift(17, 0, 4),
      top: -28 + drift(21, 1.3, 5),
      opacity: 0.34,
    },
    {
      colour: theme.accent2,
      size: 980 * s,
      left: 58 + drift(19, 2.1, 5),
      top: -18 + drift(23, 0.4, 4),
      opacity: 0.3,
    },
    {
      colour: theme.accent3,
      size: 1050 * s,
      left: 30 + drift(25, 4.0, 6),
      top: 55 + drift(18, 2.8, 5),
      opacity: 0.26,
    },
  ];


  const particleColours = [theme.accent, theme.accent2, theme.accent3];

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(120% 90% at 50% 0%, ${hexToRgba(theme.accent2, 0.16)} 0%, transparent 55%), radial-gradient(100% 80% at 85% 100%, ${hexToRgba(theme.accent3, 0.13)} 0%, transparent 55%), linear-gradient(160deg, ${theme.bg} 0%, #05070d 58%, ${theme.bg} 100%)`,
        overflow: "hidden",
      }}
    >
      {/* Aurora glows */}
      {blobs.map((blob, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            width: blob.size,
            height: blob.size,
            left: `${blob.left}%`,
            top: `${blob.top}%`,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${hexToRgba(blob.colour, blob.opacity)} 0%, ${hexToRgba(blob.colour, blob.opacity * 0.35)} 42%, transparent 68%)`,
          }}
        />
      ))}

      {/* Faint grid, fading toward the edges */}
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${hexToRgba(theme.fg, 0.045)} 1px, transparent 1px), linear-gradient(90deg, ${hexToRgba(theme.fg, 0.045)} 1px, transparent 1px)`,
          backgroundSize: `${92 * s}px ${92 * s}px`,
          opacity: 0.55,
        }}
      />

      {/* Rising light particles */}
      {PARTICLES.map((p, i) => {
        const y = (((p.y - t * p.speed * 100) % 100) + 100) % 100;
        const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.7 + p.phase));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${p.x}%`,
              top: `${y}%`,
              width: p.size * s,
              height: p.size * s,
              borderRadius: "50%",
              backgroundColor: particleColours[p.colour],
              opacity: 0.5 * twinkle,
            }}
          />
        );
      })}

      {/* Vignette for cinematic focus */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(85% 80% at 50% 45%, transparent 55%, rgba(0,0,0,0.5) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
