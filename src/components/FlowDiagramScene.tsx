import React from 'react';
import { useCurrentFrame, useVideoConfig, spring } from 'remotion';
import { DiagramNode } from '../types';

export interface FlowDiagramSceneProps {
  items: DiagramNode[];
  fallbackText?: string;
}

export const FlowDiagramScene: React.FC<FlowDiagramSceneProps> = ({
  items,
  fallbackText,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nodes: DiagramNode[] =
    items && items.length > 0
      ? items
      : (fallbackText || '')
          .split('->')
          .map((s) => ({ title: s.trim(), detail: '' }));

  return (
    <div className="flex flex-wrap items-center justify-center gap-5 px-10 w-full">
      {nodes.map((node, index) => {
        const scale = spring({
          frame: frame - index * 15,
          fps,
          config: { damping: 12 },
        });
        return (
          <React.Fragment key={index}>
            <div
              style={{ transform: `scale(${scale})`, opacity: scale }}
              className="min-w-[240px] max-w-[320px] px-6 py-5 bg-slate-900/95 border-2 border-emerald-400 rounded-2xl shadow-2xl text-center"
            >
              {node.badge && (
                <span className="inline-block mb-2 px-3 py-0.5 text-xs font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 rounded-full">
                  {node.badge}
                </span>
              )}
              <div className="text-white text-2xl font-extrabold">{node.title}</div>
              {node.detail && (
                <div className="text-slate-300 text-base mt-2 leading-snug">
                  {node.detail}
                </div>
              )}
            </div>
            {index < nodes.length - 1 && (
              <div style={{ opacity: scale }} className="text-emerald-400 text-3xl font-black">
                ➔
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};
