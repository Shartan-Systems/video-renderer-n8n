import React from 'react';
import { useCurrentFrame, useVideoConfig, spring } from 'remotion';
import { DiagramNode } from '../types';

export interface NestedArchitectureSceneProps {
  items: DiagramNode[];
}

export const NestedArchitectureScene: React.FC<NestedArchitectureSceneProps> = ({
  items,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const colors = [
    'border-sky-400 text-sky-300',
    'border-amber-400 text-amber-300',
    'border-emerald-400 text-emerald-300',
  ];

  return (
    <div className="flex flex-col items-center w-4/5 gap-3.5">
      {(items || []).map((item, index) => {
        const progress = spring({
          frame: frame - index * 18,
          fps,
          config: { damping: 13 },
        });
        const widthClasses = ['w-full', 'w-11/12', 'w-10/12'];
        return (
          <div
            key={index}
            style={{ transform: `scale(${progress})`, opacity: progress }}
            className={`${widthClasses[index % 3]} bg-slate-900/95 border-2 ${
              colors[index % 3]
            } rounded-2xl px-8 py-4 flex justify-between items-center shadow-xl`}
          >
            <div>
              <div className="text-2xl font-black">{item.title}</div>
              {item.badge && (
                <div className="text-xs uppercase tracking-wider opacity-80">
                  {item.badge}
                </div>
              )}
            </div>
            <div className="text-slate-200 text-lg font-medium max-w-xl text-right">
              {item.detail}
            </div>
          </div>
        );
      })}
    </div>
  );
};
