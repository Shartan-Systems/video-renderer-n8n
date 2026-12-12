const express = require("express");
const fs = require("fs");
const path = require("path");
const { bundle } = require("@remotion/bundler");
const { renderMedia, selectComposition } = require("@remotion/renderer");
const { getAudioDurationInSeconds } = require("get-audio-duration");

const app = express();
app.use(express.json({ limit: "50mb" }));
app.use("/output", express.static(path.join(__dirname, "output")));

const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;
// Replace with your preferred ElevenLabs Multilingual v2 Voice IDs
const VOICE_IDS = {
  english: "pNInz6obpgDQGcFmaJgB",
  hindi: "EXAVITQu4vr4xnSDxMaL",
  marathi: "EXAVITQu4vr4xnSDxMaL",
};

async function generateVoiceover(text, voiceId, filePath) {
  const response = await fetch(`https://elevenlabs.io{voiceId}`, {
    method: "POST",
    headers: {
      "xi-api-key": ELEVENLABS_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text,
      model_id: "eleven_multilingual_v2",
      voice_settings: { stability: 0.5, similarity_boost: 0.75 },
    }),
  });
  const buffer = Buffer.from(await response.arrayBuffer());
  fs.writeFileSync(filePath, buffer);
  const durationSec = await getAudioDurationInSeconds(filePath);
  return Math.ceil(durationSec * 30) + 15;
}

app.post("/render", async (req, res) => {
  try {
    const { day, topic, scenes } = req.body;
    const outDir = path.join(__dirname, "output", `day_${day}`);
    fs.mkdirSync(outDir, { recursive: true });

    const bundleLocation = await bundle({
      entryPoint: path.resolve("./src/index.ts"),
    });
    const languages = ["english", "hindi", "marathi"];
    const renderedVideos = {};

    for (const lang of languages) {
      const preparedScenes = [];

      for (const scene of scenes) {
        const audioFile = path.join(
          outDir,
          `scene_${scene.scene_number}_${lang}.mp3`,
        );
        const narrationText = scene.narration[lang];
        const durationFrames = await generateVoiceover(
          narrationText,
          VOICE_IDS[lang],
          audioFile,
        );

        preparedScenes.push({
          scene_number: scene.scene_number,
          duration_frames: durationFrames,
          audio_url: `http://localhost:3000/output/day_${day}/scene_${scene.scene_number}_${lang}.mp3`,
          visual_type: scene.visual_type,
          visual_prompt_or_code: scene.visual_prompt_or_code,
          subtitle: narrationText,
        });
      }

      const inputProps = {
        day,
        topic,
        language: lang.charAt(0).toUpperCase() + lang.slice(1),
        scenes: preparedScenes,
      };

      const composition = await selectComposition({
        serveUrl: bundleLocation,
        id: "JavaSpringVideo",
        inputProps,
      });

      const videoPath = path.join(outDir, `day_${day}_${lang}.mp4`);
      await renderMedia({
        composition,
        serveUrl: bundleLocation,
        codec: "h264",
        outputLocation: videoPath,
        inputProps,
      });

      renderedVideos[lang] = videoPath;
    }

    res.json({ status: "success", videos: renderedVideos });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () =>
  console.log("Remotion Render Server running on http://localhost:3000"),
);
