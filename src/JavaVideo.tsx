import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { VideoProps } from './types';
import { SceneContent } from './components/SceneContent';

export { VideoProps, SceneData, DiagramNode, DialogueTurn } from './types';

export const JavaVideo: React.FC<VideoProps> = ({
  day,
  topic,
  is_spring_boot_topic,
  language,
  scenes,
}) => {
  let cumulativeFrames = 0;

  return (
    <AbsoluteFill
      style={{
        fontFamily: "'Noto Sans', 'Noto Sans Devanagari', sans-serif",
      }}
      className="bg-slate-950 text-white flex flex-col justify-between p-12"
    >
      <div className="flex justify-between items-center border-b border-slate-800 pb-4 z-10">
        <div className="flex items-center gap-4">
          <span className="bg-emerald-500 text-slate-950 font-black px-4 py-1 rounded-lg text-xl">
            DAY {day}
          </span>
          <h1 className="text-2xl font-bold text-slate-100">{topic}</h1>
        </div>
        <span className="text-emerald-400 font-semibold uppercase tracking-wider text-lg">
          JavaKattha • {language}
        </span>
      </div>

      {scenes.map((scene) => {
        const startFrame = cumulativeFrames;
        cumulativeFrames += scene.duration_frames;

        return (
          <Sequence
            key={scene.scene_number}
            from={startFrame}
            durationInFrames={scene.duration_frames}
          >
            <SceneContent
              scene={scene}
              language={language}
              isSpringBoot={is_spring_boot_topic}
            />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

