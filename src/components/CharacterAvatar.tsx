import React from "react";
import { useCurrentFrame, useVideoConfig, spring } from "remotion";
import { SpeakerName, EmotionType } from "../types";

export interface CharacterAvatarProps {
  name: SpeakerName;
  role: string;
  isSpeaking: boolean;
  emotion: EmotionType;
  align: "left" | "right";
}

const EmotionIcon: React.FC<{ emotion: EmotionType }> = ({ emotion }) => {
  switch (emotion) {
    case "curious":
      return (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      );
    case "confused":
      return (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#f59e0b"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 14a1.5 1.5 0 1 1 1.5-1.5A1.5 1.5 0 0 1 12 16zm1-5h-2V7h2z" />
        </svg>
      );
    case "surprised":
      return (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#f43f5e"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      );
    case "explaining":
      return (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#facc15"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9 18h6" />
          <path d="M10 22h4" />
          <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
        </svg>
      );
    case "happy":
      return (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#34d399"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M8 14s1.5 2 4 2 4-2 4-2" />
          <line x1="9" y1="9" x2="9.01" y2="9" />
          <line x1="15" y1="9" x2="15.01" y2="9" />
        </svg>
      );
    default:
      return (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#94a3b8"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      );
  }
};

export const CharacterAvatar: React.FC<CharacterAvatarProps> = ({
  name,
  role,
  isSpeaking,
  emotion,
  align,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const activeSpring = spring({
    frame: isSpeaking ? frame % 30 : 0,
    fps,
    config: { damping: 14 },
  });

  const bobY = isSpeaking
    ? Math.sin(frame / 4) * 4
    : Math.sin(frame / 18) * 1.5;
  const mouthOpen = isSpeaking ? Math.abs(Math.sin(frame / 2.2)) * 8 + 2 : 2;
  const scale = isSpeaking ? 1.06 : 0.94;

  const isAlex = name === "Alex";
  const accentBorder = isAlex ? "border-sky-400" : "border-emerald-400";
  const accentGlow = isAlex
    ? "shadow-[0_0_30px_rgba(56,189,248,0.45)]"
    : "shadow-[0_0_30px_rgba(52,211,153,0.45)]";
  const badgeBg = isAlex
    ? "bg-sky-500 text-slate-950"
    : "bg-emerald-500 text-slate-950";
  const shirtColor = isAlex ? "#0284c7" : "#059669";
  const hairColor = isAlex ? "#1e293b" : "#334155";

  return (
    <div
      style={{
        transform: `translateY(${bobY}px) scale(${scale})`,
        opacity: isSpeaking ? 1 : 0.65,
      }}
      className={`flex flex-col ${align === "left" ? "items-start" : "items-end"}`}
    >
      <div
        className={`relative bg-slate-900/95 border-2 ${
          isSpeaking ? `${accentBorder} ${accentGlow}` : "border-slate-700"
        } rounded-3xl p-3 flex flex-col items-center w-36`}
      >
        {isSpeaking && (
          <div
            style={{ transform: `scale(${0.95 + activeSpring * 0.05})` }}
            className={`absolute -top-4 ${
              align === "left" ? "-right-3" : "-left-3"
            } bg-slate-800 border border-slate-600 rounded-full p-1.5 flex items-center justify-center shadow-lg`}
          >
            <EmotionIcon emotion={emotion} />
          </div>
        )}

        <svg
          width="96"
          height="96"
          viewBox="0 0 100 100"
          className="overflow-visible"
        >
          <path d="M18 96 C18 74, 82 74, 82 96 Z" fill={shirtColor} />
          <rect x="43" y="58" width="14" height="16" rx="6" fill="#f1c27d" />
          <circle cx="50" cy="42" r="23" fill="#ffdbac" />
          {isAlex ? (
            <path
              d="M27 38 C26 16, 74 16, 73 38 C68 25, 32 25, 27 38 Z"
              fill={hairColor}
            />
          ) : (
            <path
              d="M27 36 C27 14, 73 14, 73 36 C65 28, 35 28, 27 36 Z"
              fill={hairColor}
            />
          )}
          {!isAlex && (
            <g stroke="#0f172a" strokeWidth="2.5" fill="none">
              <rect x="34" y="35" width="13" height="9" rx="2" />
              <rect x="53" y="35" width="13" height="9" rx="2" />
              <line x1="47" y1="39" x2="53" y2="39" />
            </g>
          )}
          <circle
            cx="40.5"
            cy="39.5"
            r={emotion === "surprised" ? 3 : 2.2}
            fill="#0f172a"
          />
          <circle
            cx="59.5"
            cy="39.5"
            r={emotion === "surprised" ? 3 : 2.2}
            fill="#0f172a"
          />

          {emotion === "curious" || emotion === "confused" ? (
            <>
              <line
                x1="35"
                y1="32"
                x2="45"
                y2="34"
                stroke="#0f172a"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <line
                x1="55"
                y1="34"
                x2="65"
                y2="31"
                stroke="#0f172a"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </>
          ) : (
            <>
              <line
                x1="35"
                y1="33"
                x2="45"
                y2="33"
                stroke="#0f172a"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <line
                x1="55"
                y1="33"
                x2="65"
                y2="33"
                stroke="#0f172a"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </>
          )}

          <ellipse
            cx="50"
            cy="52"
            rx={isSpeaking ? 6 : 5}
            ry={mouthOpen / 2}
            fill={isSpeaking ? "#7f1d1d" : "#b45309"}
          />
        </svg>

        <div
          className={`mt-1 px-3 py-0.5 rounded-full text-sm font-black tracking-wide ${badgeBg}`}
        >
          {name}
        </div>
        <div className="text-[11px] text-slate-400 font-semibold mt-0.5">
          {role}
        </div>
      </div>
    </div>
  );
};
