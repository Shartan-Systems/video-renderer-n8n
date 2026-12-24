import React from 'react';
import { AbsoluteFill, Audio, useCurrentFrame } from 'remotion';
import { DialogueTurn, EmotionType, SceneData, SpeakerName } from '../types';
import { CharacterAvatar } from './CharacterAvatar';
import { CodeScene } from './CodeScene';
import { NestedArchitectureScene } from './NestedArchitectureScene';
import { AnalogyScene } from './AnalogyScene';
import { OutroSubscribeScene } from './OutroSubscribeScene';
import { FlowDiagramScene } from './FlowDiagramScene';

export interface SceneContentProps {
  scene: SceneData;
  language: string;
  isSpringBoot?: boolean;
}

export const SceneContent: React.FC<SceneContentProps> = ({
  scene,
  language,
  isSpringBoot,
}) => {
  const sceneFrame = useCurrentFrame();

  let activeTurn: DialogueTurn | null = null;
  if (Array.isArray(scene.dialogue) && scene.dialogue.length > 0) {
    let cursor = 0;
    for (const turn of scene.dialogue) {
      const start = turn.start_frame ?? cursor;
      const end = start + turn.duration_frames;
      if (sceneFrame >= start && sceneFrame < end) {
        activeTurn = turn;
        break;
      }
      cursor = end;
    }
    if (!activeTurn) {
      activeTurn = scene.dialogue[scene.dialogue.length - 1];
    }
  }

  const activeSpeaker: SpeakerName = activeTurn?.speaker || 'Bob';
  const activeEmotion: EmotionType = activeTurn?.emotion || 'explaining';
  const activeSubtitle = activeTurn?.text || scene.subtitle;

  return (
    <AbsoluteFill className="flex flex-col items-center justify-center px-8">
      {scene.audio_url && <Audio src={scene.audio_url} />}

      {scene.scene_heading && scene.visual_type !== 'outro_subscribe' && (
        <div className="absolute top-24 text-3xl font-extrabold text-sky-400 tracking-wide">
          {scene.scene_heading}
        </div>
      )}

      {/* Main Visual Stage */}
      <div className="w-full flex items-center justify-center mb-36 mt-12">
        {scene.visual_type === 'code_walkthrough' && (
          <CodeScene
            code={scene.code_snippet || scene.visual_prompt_or_code || ''}
            heading={scene.scene_heading}
          />
        )}
        {scene.visual_type === 'nested_architecture' && (
          <NestedArchitectureScene items={scene.visual_items || []} />
        )}
        {scene.visual_type === 'analogy_scene' && (
          <AnalogyScene items={scene.visual_items || []} />
        )}
        {scene.visual_type === 'outro_subscribe' && (
          <OutroSubscribeScene language={language} isSpringBoot={isSpringBoot} />
        )}
        {(scene.visual_type === 'flow_diagram' || !scene.visual_type) && (
          <FlowDiagramScene
            items={scene.visual_items || []}
            fallbackText={scene.visual_prompt_or_code}
          />
        )}
      </div>

      {/* Bottom Stage: Alex (Left) + Active Dialogue Subtitle (Center) + Bob (Right) */}
      <div className="absolute bottom-8 left-10 right-10 flex items-end justify-between gap-6">
        <CharacterAvatar
          name="Alex"
          role="Learner"
          isSpeaking={activeSpeaker === 'Alex'}
          emotion={activeSpeaker === 'Alex' ? activeEmotion : 'curious'}
          align="left"
        />

        <div
          className={`flex-1 bg-slate-950/90 border-2 ${
            activeSpeaker === 'Alex' ? 'border-sky-400/70' : 'border-emerald-400/70'
          } px-7 py-4 rounded-2xl text-center shadow-2xl mb-2`}
        >
          <div
            className={`text-xs font-black uppercase tracking-widest mb-1 ${
              activeSpeaker === 'Alex' ? 'text-sky-400' : 'text-emerald-400'
            }`}
          >
            {activeSpeaker}
          </div>
          <div className="text-2xl text-slate-100 leading-snug">{activeSubtitle}</div>
        </div>

        <CharacterAvatar
          name="Bob"
          role="Java Mentor"
          isSpeaking={activeSpeaker === 'Bob'}
          emotion={activeSpeaker === 'Bob' ? activeEmotion : 'explaining'}
          align="right"
        />
      </div>
    </AbsoluteFill>
  );
};
