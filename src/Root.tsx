import { Composition } from 'remotion';
import { JavaVideo } from './JavaVideo';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="JavaSpringVideo"
      component={JavaVideo}
      durationInFrames={300}
      fps={30}
      width={1920}
      height={1080}
      calculateMetadata={({ props }) => {
        const totalFrames = props.scenes.reduce((acc: number, s: any) => acc + s.duration_frames, 0);
        return { durationInFrames: totalFrames || 300 };
      }}
      defaultProps={{ day: 1, topic: 'Demo', language: 'English', scenes: [] }}
    />
  );
};
