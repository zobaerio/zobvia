import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { sceneAccent, theme } from "../theme";

/**
 * Scene metadata for the multi-colour / interactivity layer.
 * Main.tsx provides it around every scene (0-based position + total
 * scene count); SceneShell and WordByWord consume it. Outside a
 * provider (standalone component previews) it is null and both fall
 * back to the single-accent behaviour.
 */
export interface SceneMeta {
  /** 0-based position of the scene in the video. */
  position: number;
  /** Total number of scenes in the video. */
  total: number;
}

export const SceneMetaContext = React.createContext<SceneMeta | null>(null);

export interface SceneShellProps {
  /** Optional small label shown at the top, e.g. "HOOK • STATEMENT CARD". */
  kicker?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}

const hexToRgba = (hex: string, alpha: number): string => {
  const h = hex.replace("#", "");
  if (h.length !== 6) return `rgba(255,255,255,${alpha})`;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

/**
 * Layout shell shared by every scene. The cinematic backdrop (Main)
 * shows through — the shell itself is transparent and adds a glass
 * frame with gradient hairline + corner accents, a glass kicker pill
 * in the per-scene rotating accent, and a glass scene counter
 * ("3 / 10") top-right. Safe margins scale with the frame so 16:9,
 * 9:16 and 1:1 all keep comfortable padding. Children arrive with a
 * spring rise + de-blur so every pipeline shares the same polished
 * entrance. A scene may still pass its own background via `style`
 * (e.g. MinimalClean's light ground) — it simply covers the backdrop.
 */
export const SceneShell: React.FC<SceneShellProps> = ({
  kicker,
  children,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const meta = React.useContext(SceneMetaContext);
  const s = Math.min(width, height) / 1080;
  const padX = Math.round(Math.min(96, width * 0.055));
  const padY = Math.round(Math.min(72, height * 0.07));

  const entrance = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const settle = spring({
    frame,
    fps,
    config: { damping: 19, stiffness: 150, mass: 0.8 },
    durationInFrames: 26,
  });
  const accent = meta ? sceneAccent(meta.position) : theme.accent;
  const frameInset = Math.round(26 * s);

  const corner = (
    pos: React.CSSProperties,
    borders: React.CSSProperties,
  ): React.CSSProperties => ({
    position: "absolute",
    width: 44 * s,
    height: 44 * s,
    opacity: 0.85 * entrance,
    pointerEvents: "none",
    ...pos,
    ...borders,
  });
  const cornerBorder = `3px solid ${hexToRgba(accent, 0.75)}`;

  return (
    <AbsoluteFill
      style={{
        color: theme.fg,
        fontFamily: theme.font,
        letterSpacing: 0,
        padding: `${padY}px ${padX}px`,
        boxSizing: "border-box",
        ...style,
      }}
    >
      {/* Glass frame over the backdrop */}
      <div
        style={{
          position: "absolute",
          inset: frameInset,
          borderRadius: 30 * s,
          border: `1px solid ${hexToRgba(theme.fg, 0.1)}`,
          background: `linear-gradient(155deg, ${hexToRgba(theme.fg, 0.055)} 0%, transparent 42%, ${hexToRgba(accent, 0.05)} 100%)`,
          boxShadow: `inset 0 1px 0 ${hexToRgba(theme.fg, 0.09)}`,
          opacity: entrance,
          pointerEvents: "none",
        }}
      />
      {/* Corner accents */}
      <div
        style={corner(
          { top: frameInset, left: frameInset, borderTopLeftRadius: 30 * s },
          { borderTop: cornerBorder, borderLeft: cornerBorder },
        )}
      />
      <div
        style={corner(
          { top: frameInset, right: frameInset, borderTopRightRadius: 30 * s },
          { borderTop: cornerBorder, borderRight: cornerBorder },
        )}
      />
      <div
        style={corner(
          { bottom: frameInset, left: frameInset, borderBottomLeftRadius: 30 * s },
          { borderBottom: cornerBorder, borderLeft: cornerBorder },
        )}
      />
      <div
        style={corner(
          { bottom: frameInset, right: frameInset, borderBottomRightRadius: 30 * s },
          { borderBottom: cornerBorder, borderRight: cornerBorder },
        )}
      />

      {meta ? (
        <div
          style={{
            position: "absolute",
            top: frameInset + 18 * s,
            right: frameInset + 22 * s,
            fontSize: 22 * s,
            fontWeight: 600,
            color: theme.fg,
            backgroundColor: "rgba(8, 12, 20, 0.45)",
            border: `1px solid ${hexToRgba(accent, 0.45)}`,
            borderRadius: 999,
            padding: `${6 * s}px ${16 * s}px`,
            opacity: 0.9 * entrance,
            zIndex: 15,
          }}
        >
          {meta.position + 1} / {meta.total}
        </div>
      ) : null}
      {kicker ? (
        <div
          style={{
            alignSelf: "flex-start",
            display: "flex",
            alignItems: "center",
            gap: 12 * s,
            fontSize: 25 * s,
            fontWeight: 700,
            color: accent,
            textTransform: "uppercase",
            letterSpacing: 0,
            marginBottom: 34 * s,
            padding: `${9 * s}px ${20 * s}px`,
            borderRadius: 999,
            backgroundColor: "rgba(8, 12, 20, 0.42)",
            border: `1px solid ${hexToRgba(accent, 0.5)}`,
            
            opacity: entrance,
            transform: `translateY(${(1 - settle) * -14}px)`,
            zIndex: 5,
          }}
        >
          <span
            style={{
              width: 11 * s,
              height: 11 * s,
              borderRadius: "50%",
              backgroundColor: accent,
              boxShadow: `0 0 ${14 * s}px ${accent}`,
              flexShrink: 0,
            }}
          />
          {kicker}
        </div>
      ) : null}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          opacity: entrance,
          transform: `translateY(${(1 - settle) * 30}px) scale(${0.992 + settle * 0.008})`,
          filter:
            entrance < 1 ? `blur(${(1 - entrance) * 3}px)` : undefined,
          zIndex: 2,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};
