import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
} from 'remotion';
import { Highlight, themes } from 'prism-react-renderer';

export interface SceneData {
  scene_number: number;
  duration_frames: number;
  audio_url: string;
  visual_type: 'architecture_diagram' | 'code_walkthrough' | 'analogy_animation';
  visual_prompt_or_code: string;
  subtitle: string;
}

export type VideoProps = {
  day: number;
  topic: string;
  language: 'English' | 'Hindi' | 'Marathi';
  scenes: SceneData[];
}

const CodeScene: React.FC<{ code: string }> = ({ code }) => {
  const frame = useCurrentFrame();
  const charsToShow = Math.floor(interpolate(frame, [0, 90], [0, code.length], { extrapolateRight: 'clamp' }));
  const visibleCode = code.slice(0, charsToShow);

  return (
    <div className="w-4/5 bg-slate-900 rounded-2xl p-8 border border-emerald-500/40 shadow-2xl">
      <div className="flex gap-2 mb-4">
        <div className="w-3 h-3 rounded-full bg-red-500" />
        <div className="w-3 h-3 rounded-full bg-yellow-500" />
        <div className="w-3 h-3 rounded-full bg-green-500" />
        <span className="ml-3 text-slate-400 text-sm font-mono">Application.java</span>
      </div>
      <Highlight theme={themes.nightOwl} code={visibleCode} language="java">
        {({ style, tokens, getLineProps, getTokenProps }) => (
          <pre style={{ ...style, background: 'transparent' }} className="text-2xl font-mono leading-relaxed whitespace-pre-wrap">
            {tokens.map((line, i) => (
              <div key={i} {...getLineProps({ line })}>
                {line.map((token, key) => (
                  <span key={key} {...getTokenProps({ token })} />
                ))}
              </div>
            ))}
          </pre>
        )}
      </Highlight>
    </div>
  );
};

const ArchitectureScene: React.FC<{ flowText: string }> = ({ flowText }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nodes = flowText.split('->').map((s) => s.trim());

  return (
    <div className="flex flex-wrap items-center justify-center gap-6 px-12">
      {nodes.map((node, index) => {
        const delay = index * 12;
        const scale = spring({ frame: frame - delay, fps, config: { damping: 12 } });
        return (
          <React.Fragment key={index}>
            <div
              style={{ transform: `scale(${scale})` }}
              className="px-8 py-6 bg-emerald-950 border-2 border-emerald-400 rounded-xl text-white text-2xl font-bold shadow-lg text-center"
            >
              {node}
            </div>
            {index < nodes.length - 1 && (
              <div style={{ opacity: scale }} className="text-emerald-400 text-4xl font-black">
                ➔
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export const JavaVideo: React.FC<VideoProps> = ({ day, topic, language, scenes }) => {
  let cumulativeFrames = 0;

  return (
    <AbsoluteFill className="bg-slate-950 text-white font-sans flex flex-col justify-between p-12">
      <div className="flex justify-between items-center border-b border-slate-800 pb-4">
        <div className="flex items-center gap-4">
          <span className="bg-emerald-500 text-slate-950 font-black px-4 py-1 rounded-lg text-xl">
            DAY {day}
          </span>
          <h1 className="text-2xl font-bold text-slate-100">{topic}</h1>
        </div>
        <span className="text-emerald-400 font-semibold uppercase tracking-wider text-lg">
          Java & Spring Series • {language}
        </span>
      </div>

      {scenes.map((scene) => {
        const startFrame = cumulativeFrames;
        cumulativeFrames += scene.duration_frames;

        return (
          <Sequence key={scene.scene_number} from={startFrame} durationInFrames={scene.duration_frames}>
            <AbsoluteFill className="flex flex-col items-center justify-center mt-10">
              {scene.audio_url && <Audio src={scene.audio_url} />}
              {scene.visual_type === 'code_walkthrough' ? (
                <CodeScene code={scene.visual_prompt_or_code} />
              ) : (
                <ArchitectureScene flowText={scene.visual_prompt_or_code} />
              )}
              <div className="absolute bottom-12 w-4/5 bg-black/75 border border-slate-700 px-8 py-4 rounded-xl text-center text-2xl text-slate-100">
                {scene.subtitle}
              </div>
            </AbsoluteFill>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
