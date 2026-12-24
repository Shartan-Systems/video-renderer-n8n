import './index.css';
import React from 'react';
import { Composition } from 'remotion';
import { JavaVideo } from './JavaVideo';
import { JavaThumbnail } from './JavaThumbnail';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="JavaSpringVideo"
        component={JavaVideo}
        durationInFrames={900}
        fps={30}
        width={1920}
        height={1080}
        calculateMetadata={({ props }) => {
          const totalFrames = (props.scenes || []).reduce(
            (acc: number, s: { duration_frames?: number }) => acc + (s.duration_frames || 240),
            0
          );
          return { durationInFrames: Math.max(90, totalFrames) };
        }}
        defaultProps={{
          day: 1,
          topic: 'JVM, JRE & JDK Architecture',
          language: 'English' as const,
          scenes: [],
        }}
      />
      <Composition
        id="JavaThumbnail"
        component={JavaThumbnail}
        durationInFrames={1}
        fps={30}
        width={1280}
        height={720}
        defaultProps={{
          day: 1,
          topic: 'JVM, JRE & JDK Architecture',
          language: 'English' as const,
          hook_headline: 'HOW JAVA ACTUALLY RUNS',
          sub_badge: 'ANALOGY + CODE',
          diagram_pills: ['JDK', 'JRE', 'JVM'],
        }}
      />
    </>
  );
};
