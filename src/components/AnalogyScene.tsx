import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, spring } from 'remotion';
import { DiagramNode } from '../types';

export interface AnalogySceneProps {
  items: DiagramNode[];
}

export const AnalogyScene: React.FC<AnalogySceneProps> = ({ items }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div className="flex justify-center gap-8 w-5/6">
      {(items || []).map((item, index) => {
        const progress = spring({
          frame: frame - index * 15,
          fps,
          config: { damping: 12 },
        });
        const isJavaSide = index % 2 === 1;
        return (
          <div
            key={index}
            style={{
              transform: `translateY(${interpolate(progress, [0, 1], [50, 0])}px)`,
              opacity: progress,
            }}
            className={`flex-1 bg-slate-900/95 rounded-2xl p-7 border-t-4 ${
              isJavaSide ? 'border-emerald-400' : 'border-amber-400'
            } shadow-2xl`}
          >
            <div
              className={`text-xs font-bold uppercase tracking-widest mb-2 ${
                isJavaSide ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {item.badge ||
                (isJavaSide ? 'In Java Architecture' : 'Real-World Analogy')}
            </div>
            <div className="text-3xl font-extrabold text-white mb-2">
              {item.title}
            </div>
            <div className="text-lg text-slate-300 leading-relaxed">
              {item.detail}
            </div>
          </div>
        );
      })}
    </div>
  );
};
