import React from 'react';
import { useCurrentFrame, useVideoConfig, spring } from 'remotion';

export interface OutroSubscribeSceneProps {
  language: string;
  isSpringBoot?: boolean;
}

export const OutroSubscribeScene: React.FC<OutroSubscribeSceneProps> = ({
  language,
  isSpringBoot,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 11 } });
  const pulse = 1 + Math.sin(frame / 6) * 0.04;

  const ctaText =
    language === 'Hindi'
      ? 'JavaKattha को सब्सक्राइब करें!'
      : language === 'Marathi'
        ? 'JavaKattha ला सबस्क्राईब करा!'
        : 'Subscribe to JavaKattha!';

  const trackLabel = isSpringBoot ? 'Spring Boot Deep-Dives' : 'Core Java Deep-Dives';

  return (
    <div
      style={{ transform: `scale(${pop})` }}
      className="flex flex-col items-center text-center px-12"
    >
      <div className="text-5xl font-black text-white mb-3">
        Thank You for Watching! ������
      </div>
      <div className="text-2xl text-slate-300 mb-7">
        {trackLabel} in English, Hindi & Marathi
      </div>
      <div
        style={{ transform: `scale(${pulse})` }}
        className="bg-red-600 text-white text-3xl font-black px-10 py-4 rounded-full shadow-2xl border-2 border-red-400 flex items-center gap-4"
      >
        <span>▶</span>
        <span>{ctaText}</span>
        <span>������</span>
      </div>
    </div>
  );
};
