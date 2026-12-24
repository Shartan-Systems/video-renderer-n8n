import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { Highlight, themes } from "prism-react-renderer";

export interface CodeSceneProps {
  code: string;
  heading?: string;
}

export const CodeScene: React.FC<CodeSceneProps> = ({ code, heading }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14 } });

  const charsToShow = Math.floor(
    interpolate(frame, [0, 90], [0, code.length], {
      extrapolateRight: "clamp",
    }),
  );
  const visibleCode = code.slice(0, charsToShow);

  // Dynamically shrink font if the code snippet has many lines
  const totalLines = code.split("\n").length;
  const fontSizeClass =
    totalLines > 18 ? "text-sm" : totalLines > 13 ? "text-base" : "text-lg";

  return (
    <div
      style={{ transform: `scale(${pop})` }}
      className="w-4/5 max-w-4xl min-w-0 max-h-[540px] flex flex-col overflow-hidden bg-slate-900 rounded-2xl p-7 border-2 border-emerald-500/50 shadow-2xl box-border"
    >
      {/* Window Header */}
      <div className="flex items-center gap-2 mb-3 shrink-0">
        <div className="w-3.5 h-3.5 rounded-full bg-red-500" />
        <div className="w-3.5 h-3.5 rounded-full bg-yellow-500" />
        <div className="w-3.5 h-3.5 rounded-full bg-green-500" />
        <span className="ml-3 text-slate-400 text-lg font-mono truncate">
          {heading || "Main.java"}
        </span>
      </div>

      {/* Code Area: flex-col-reverse keeps the newest typed lines visible if it exceeds max-h */}
      <div className="flex-1 min-w-0 overflow-hidden flex flex-col justify-end">
        <Highlight theme={themes.nightOwl} code={visibleCode} language="java">
          {({ style, tokens, getLineProps, getTokenProps }) => (
            <pre
              style={{
                ...style,
                background: "transparent",
                margin: 0,
                whiteSpace: "pre-wrap",
                overflowWrap: "anywhere",
                wordBreak: "break-word",
              }}
              className={`${fontSizeClass} font-mono leading-relaxed w-full min-w-0`}
            >
              {tokens.map((line, i) => {
                const lineProps = getLineProps({ line });
                return (
                  <div
                    key={i}
                    {...lineProps}
                    style={{
                      ...lineProps.style,
                      whiteSpace: "pre-wrap",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {line.map((token, key) => (
                      <span key={key} {...getTokenProps({ token })} />
                    ))}
                  </div>
                );
              })}
            </pre>
          )}
        </Highlight>
      </div>
    </div>
  );
};
