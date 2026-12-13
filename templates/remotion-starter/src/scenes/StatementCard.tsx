import React from "react";
import { useVideoConfig } from "remotion";
import { SceneShell } from "../components/SceneShell";
import { WordByWord } from "../components/WordByWord";
import type { SceneProps } from "../data/timeline";
import { theme } from "../theme";

/**
 * StatementCard — Statement Card pipeline, data-driven.
 * One sentence, huge, centred on an accent-tinted ground. Nothing else.
 * Used for the single most important line of the video.
 */
export const StatementCard: React.FC<SceneProps> = ({ scene }) => {
  const { width } = useVideoConfig();
  const s = width / 1920;

  return (
    <SceneShell kicker="Statement">
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: `0 ${60 * s}px`,
        }}
      >
        <div
          style={{
            padding: `${64 * s}px ${72 * s}px`,
            borderRadius: 36 * s,
            background:
              "linear-gradient(155deg, rgba(255,255,255,0.09), rgba(255,255,255,0.02) 55%)",
            border: `1px solid ${theme.accent}55`,
            boxShadow: `0 ${34 * s}px ${90 * s}px rgba(0,0,0,0.5), 0 0 ${70 * s}px ${theme.accent}33, inset 0 1px 0 rgba(255,255,255,0.14)`,
          }}
        >
          <WordByWord
            text={scene.text}
            style={{ fontSize: 96 * s, fontWeight: 700, lineHeight: 1.3 }}
          />
        </div>
      </div>
    </SceneShell>
  );
};
