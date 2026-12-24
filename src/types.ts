export interface DiagramNode {
  title: string;
  detail: string;
  badge?: string;
}

export type SpeakerName = 'Alex' | 'Bob';
export type EmotionType = 'curious' | 'confused' | 'surprised' | 'explaining' | 'happy';

export interface DialogueTurn {
  speaker: SpeakerName;
  emotion?: EmotionType;
  text: string;
  start_frame?: number;
  duration_frames: number;
}

export interface SceneData {
  scene_number: number;
  duration_frames: number;
  audio_url?: string;
  visual_type:
    | 'flow_diagram'
    | 'nested_architecture'
    | 'analogy_scene'
    | 'code_walkthrough'
    | 'outro_subscribe';
  scene_heading?: string;
  visual_items?: DiagramNode[];
  visual_prompt_or_code?: string;
  code_snippet?: string;
  dialogue?: DialogueTurn[];
  subtitle: string;
}

export type VideoProps = {
  day: number;
  topic: string;
  is_spring_boot_topic?: boolean;
  language: 'English' | 'Hindi' | 'Marathi';
  scenes: SceneData[];
};
