import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { timeline, totalDurationInFrames } from "../data/timeline";
import { theme } from "../theme";

/**
 * ProgressBar — rendered by Main at composition level, so
 * useCurrentFrame() is the GLOBAL frame. A glowing gradient track
 * along the bottom edge fills accent → accent2 → accent3 as the
 * video plays, with a bright playhead bead and ringed chapter dots
 * at every scene boundary. Captions rest well above it.
 */
export const ProgressBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const s = Math.min(width, height) / 1080;
  const total = Math.max(1, totalDurationInFrames);
  const progress = Math.min(1, Math.max(0, frame / total));
  const barHeight = Math.max(5, 8 * s);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: barHeight,
        backgroundColor: "rgba(255, 255, 255, 0.08)",
        zIndex: 30,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          height: "100%",
          width: `${progress * 100}%`,
          background: `linear-gradient(90deg, ${theme.accent}, ${theme.accent2}, ${theme.accent3})`,
          borderRadius: `0 ${barHeight}px ${barHeight}px 0`,
          boxShadow: `0 0 ${18 * s}px ${theme.accent2}88, 0 0 ${6 * s}px ${theme.accent}aa`,
        }}
      />
      {/* Playhead bead */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: `${progress * 100}%`,
          width: 16 * s,
          height: 16 * s,
          marginLeft: -8 * s,
          marginTop: -8 * s,
          borderRadius: "50%",
          backgroundColor: "#FFFFFF",
          border: `3px solid ${theme.accent2}`,
          boxShadow: `0 0 ${16 * s}px ${theme.accent2}`,
          boxSizing: "border-box",
        }}
      />
      {timeline.scenes.slice(1).map((scene) => (
        <div
          key={scene.index}
          style={{
            position: "absolute",
            top: "50%",
            left: `${(scene.start / timeline.totalDuration) * 100}%`,
            width: 9 * s,
            height: 9 * s,
            marginLeft: -4.5 * s,
            marginTop: -4.5 * s,
            borderRadius: "50%",
            backgroundColor: theme.bg,
            border: `2px solid ${theme.fg}`,
            opacity: 0.8,
            boxSizing: "border-box",
          }}
        />
      ))}
    </div>
  );
};
