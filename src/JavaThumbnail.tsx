import React from 'react';
import { AbsoluteFill } from 'remotion';

export type ThumbnailProps = {
  day: number;
  topic: string;
  language: 'English' | 'Hindi' | 'Marathi';
  hook_headline: string;
  sub_badge: string;
  diagram_pills: string[];
};

export const JavaThumbnail: React.FC<ThumbnailProps> = ({
  day,
  topic,
  language,
  hook_headline,
  sub_badge,
  diagram_pills,
}) => {
  return (
    <AbsoluteFill
      style={{
        fontFamily: "'Noto Sans', 'Noto Sans Devanagari', sans-serif",
        background: 'radial-gradient(circle at 80% 25%, #064e3b 0%, #020617 65%)',
      }}
      className="text-white flex flex-col justify-between p-14 border-8 border-emerald-500/40"
    >
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <span className="bg-emerald-500 text-slate-950 font-black px-6 py-2 rounded-xl text-3xl shadow-lg">
            DAY {day}
          </span>
          <span className="bg-amber-400 text-slate-950 font-extrabold px-5 py-2 rounded-xl text-2xl uppercase tracking-wider">
            {sub_badge || 'JAVA & SPRING BOOT'}
          </span>
        </div>
        <span className="bg-slate-900/90 border-2 border-emerald-400 text-emerald-300 font-bold px-5 py-2 rounded-full text-2xl">
          JavaKattha • {language}
        </span>
      </div>

      <div className="my-auto pr-8">
        <h1 className="text-7xl font-black leading-tight tracking-tight text-white drop-shadow-xl">
          {hook_headline || topic}
        </h1>
        <p className="text-3xl text-slate-300 font-semibold mt-4 line-clamp-2">
          {topic}
        </p>
      </div>

      <div className="flex items-center justify-between pt-4 border-t-2 border-slate-800">
        <div className="flex flex-wrap gap-4">
          {(diagram_pills && diagram_pills.length > 0
            ? diagram_pills
            : ['Architecture', 'Real-World Analogy', 'Code']
          ).map((lill, idx) => (
            <span
              key={idx}
              className="bg-slate-900 border-2 border-sky-400 text-sky-300 font-extrabold px-6 py-2.5 rounded-2xl text-2xl shadow-md"
            >
              ⚡ {lill}
            </span>
          ))}
        </div>
        <div className="bg-red-600 text-white font-black px-7 py-3 rounded-full text-2xl shadow-xl">
          ▶ WATCH NOW
        </div>
      </div>
    </AbsoluteFill>
  );
};
