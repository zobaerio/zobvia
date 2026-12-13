import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

/**
 * transitions.tsx — entrance + exit transitions for data-driven scenes.
 *
 * Applied to the INCOMING scene over its first frames (the frame here
 * is scene-local, inside the scene's Sequence). Types come from
 * timeline.json (`scene.transition`). Professional polish rules:
 *  - No hard cuts: even "cut"/"none"/unknown gets a soft 8-frame
 *    fade + settle, so scene changes always feel intentional over
 *    the continuous cinematic backdrop.
 *  - Every scene also eases OUT over its last frames (fade + slight
 *    scale-down) when Main passes durationInFrames, giving a
 *    crossfade feel against the backdrop instead of vanishing.
 */

export interface SceneTransitionProps {
  type?: string;
  /** Scene length in frames (from Main) — enables the exit ease. */
  durationInFrames?: number;
  children: React.ReactNode;
}

const CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

export const SceneTransition: React.FC<SceneTransitionProps> = ({
  type,
  durationInFrames,
  children,
}) => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();

  // Exit ease: last 7 frames fade + settle back slightly.
  const exit =
    durationInFrames && durationInFrames > 30
      ? interpolate(
          frame,
          [durationInFrames - 7, durationInFrames - 1],
          [1, 0],
          CLAMP,
        )
      : 1;
  const exitScale =
    durationInFrames && durationInFrames > 30
      ? interpolate(
          frame,
          [durationInFrames - 7, durationInFrames - 1],
          [1, 0.985],
          CLAMP,
        )
      : 1;

  let opacity = 1;
  let transform: string | undefined;
  let filter: string | undefined;

  switch (type) {
    case "fade": {
      opacity = interpolate(frame, [0, 12], [0, 1], CLAMP);
      transform = `scale(${interpolate(frame, [0, 12], [1.015, 1], CLAMP)})`;
      break;
    }
    case "slide": {
      const progress = interpolate(frame, [0, 14], [0, 1], {
        ...CLAMP,
        easing: Easing.out(Easing.cubic),
      });
      opacity = progress;
      transform = `translateX(${(1 - progress) * 90}px) scale(${1.01 - progress * 0.01})`;
      filter = progress < 1 ? `blur(${(1 - progress) * 4}px)` : undefined;
      break;
    }
    case "zoom": {
      const progress = interpolate(frame, [0, 12], [0, 1], {
        ...CLAMP,
        easing: Easing.out(Easing.cubic),
      });
      opacity = progress;
      transform = `scale(${1.12 - progress * 0.12})`;
      filter = progress < 1 ? `blur(${(1 - progress) * 6}px)` : undefined;
      break;
    }
    case "whip": {
      const progress = interpolate(frame, [0, 10], [0, 1], {
        ...CLAMP,
        easing: Easing.out(Easing.cubic),
      });
      const blur = interpolate(progress, [0, 1], [16, 0]);
      opacity = Math.min(1, progress * 1.6);
      transform = `translateX(${(1 - progress) * -0.55 * width}px)`;
      filter = blur > 0.1 ? `blur(${blur}px)` : undefined;
      break;
    }
    case "none":
    case "cut":
    default: {
      // Soft cut: quick fade + micro-settle — never a hard jump.
      const progress = interpolate(frame, [0, 8], [0, 1], {
        ...CLAMP,
        easing: Easing.out(Easing.quad),
      });
      opacity = progress;
      transform = `translateY(${(1 - progress) * 16}px) scale(${0.995 + progress * 0.005})`;
      break;
    }
  }

  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        opacity: opacity * exit,
        transform: `${transform ?? ""} scale(${exitScale})`,
        filter,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
