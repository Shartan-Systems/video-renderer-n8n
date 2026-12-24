const express = require("express");
const fs = require("fs");
const path = require("path");
const { bundle } = require("@remotion/bundler");
const { renderMedia, renderStill, selectComposition } = require("@remotion/renderer");
const { enableTailwind } = require("@remotion/tailwind-v4");
const { getAudioDurationInSeconds } = require("get-audio-duration");
const { ElevenLabsClient } = require("@elevenlabs/elevenlabs-js");

const app = express();
app.use(express.json({ limit: "50mb" }));
app.use("/output", express.static(path.join(__dirname, "output")));

// Configure separate ElevenLabs voice IDs for Alex (Learner) and Bob (Mentor)
const LANGUAGE_CONFIG = {
  en: {
    label: "English",
    voices: {
      Alex: "tnSpp4vdxKPjI9w0GnoV",
      Bob: "pNInz6obpgDQGcFmaJgB",
    },
  },
  hi: {
    label: "Hindi",
    voices: {
      Alex: "tnSpp4vdxKPjI9w0GnoV",
      Bob: "pNInz6obpgDQGcFmaJgB",
    },
  },
  mr: {
    label: "Marathi",
    voices: {
      Alex: "tnSpp4vdxKPjI9w0GnoV",
      Bob: "pNInz6obpgDQGcFmaJgB",
    },
  },
};

const elevenlabs = new ElevenLabsClient({
  apiKey: process.env.ELEVENLABS_API_KEY,
  timeout: 120000,
});

function createLimiter(maxConcurrent) {
  let active = 0;
  const queue = [];
  return (fn) =>
    new Promise((resolve, reject) => {
      const run = () => {
        active++;
        fn()
          .then(resolve)
          .catch(reject)
          .finally(() => {
            active--;
            if (queue.length > 0) queue.shift()();
          });
      };
      if (active < maxConcurrent) run();
      else queue.push(run);
    });
}

const limitElevenLabs = createLimiter(3);
const limitRemotionRender = createLimiter(1);

let cachedBundlePromise = null;
function getRemotionBundle() {
  if (!cachedBundlePromise) {
    console.log("Bundling Remotion project with Tailwind...");
    cachedBundlePromise = bundle({
      entryPoint: path.resolve("./src/index.ts"),
      webpackOverride: (config) => enableTailwind(config),
    });
  }
  return cachedBundlePromise;
}

async function generateVoiceover(text, voiceId, filePath) {
  return limitElevenLabs(async () => {
    console.log('Downloading audio for '+filePath);
    const audioStream = await elevenlabs.textToSpeech.convert(voiceId, {
      text: text,
      modelId: "eleven_multilingual_v2",
      outputFormat: "mp3_44100_128",
    });
    await fs.promises.writeFile(filePath, audioStream);
    console.log('Downloading completed for audio '+filePath);
    const durationSec = await getAudioDurationInSeconds(filePath);
    return Math.ceil(durationSec * 30) + 10;
  });
}

async function renderLanguageAssets({
  langCode,
  config,
  scenes,
  meta,
  day,
  topic,
  isSpringBootTopic,
  outDir,
  bundleLocation,
}) {
  const preparedScenes = await Promise.all(
    scenes.map(async (scene, i) => {
      const sceneNumber = scene.scene_number || i + 1;
      const audioFile = path.join(outDir, `scene_${sceneNumber}_${langCode}.mp3`);

      let durationFrames = 0;
      let preparedDialogue = [];

      if (Array.isArray(scene.dialogue) && scene.dialogue.length > 0) {
        const lineBuffers = [];
        let currentStartFrame = 0;

        for (let dIdx = 0; dIdx < scene.dialogue.length; dIdx++) {
          const turn = scene.dialogue[dIdx];
          const speakerVoice = config.voices[turn.speaker] || config.voices.Bob;
          const tempLineFile = path.join(
            outDir,
            `scene_${sceneNumber}_${langCode}_line_${dIdx}.mp3`
          );

          const lineFrames = await generateVoiceover(
            turn.text,
            speakerVoice,
            tempLineFile
          );
          const buf = await fs.promises.readFile(tempLineFile);
          lineBuffers.push(buf);
          await fs.promises.unlink(tempLineFile).catch(() => {});

          preparedDialogue.push({
            ...turn,
            start_frame: currentStartFrame,
            duration_frames: lineFrames,
          });
          currentStartFrame += lineFrames;
        }

        await fs.promises.writeFile(audioFile, Buffer.concat(lineBuffers));
        durationFrames = currentStartFrame;
      } else {
        durationFrames = await generateVoiceover(
          scene.narration_text,
          config.voices.Bob,
          audioFile
        );
      }

      const visualType =
        scene.visual_type ||
        (scene.code_snippet && scene.code_snippet.trim().length > 0
          ? "code_walkthrough"
          : "flow_diagram");

      const visualContent =
        scene.visual_prompt_or_code ||
        (visualType === "code_walkthrough"
          ? scene.code_snippet
          : Array.isArray(scene.bullet_points)
          ? scene.bullet_points.join(" -> ")
          : scene.title || "");

      return {
        ...scene,
        scene_number: sceneNumber,
        duration_frames: durationFrames,
        dialogue: preparedDialogue,
        audio_url: `http://127.0.0.1:3000/output/day_${day}/scene_${sceneNumber}_${langCode}.mp3`,
        visual_type: visualType,
        visual_prompt_or_code: visualContent,
        subtitle: scene.subtitle || scene.narration_text,
      };
    })
  );

  return limitRemotionRender(async () => {
    // 1. Render 1280x720 Thumbnail PNG
    const thumbData = meta?.thumbnail || {};
    const defaultBadge = isSpringBootTopic ? "SPRING BOOT" : "CORE JAVA";
    const thumbProps = {
      day,
      topic,
      language: config.label,
      hook_headline: thumbData.hook_headline || topic,
      sub_badge: thumbData.sub_badge || defaultBadge,
      diagram_pills: Array.isArray(thumbData.diagram_pills) ? thumbData.diagram_pills : [],
    };
    console.log('Downloading thumbnail for topic '+ thumbProps.hook_headline)
    const thumbComp = await selectComposition({
      serveUrl: bundleLocation,
      id: "JavaThumbnail",
      inputProps: thumbProps,
    });

    const thumbPath = path.join(outDir, `day_${day}_${langCode}_thumb.png`);
    await renderStill({
      composition: thumbComp,
      serveUrl: bundleLocation,
      output: thumbPath,
      inputProps: thumbProps,
    });
   console.log('Thumbnail download complete for topic '+ thumbProps.hook_headline);
    // 2. Render MP4 Video
    const inputProps = {
      day,
      topic,
      is_spring_boot_topic: Boolean(isSpringBootTopic),
      language: config.label,
      scenes: preparedScenes,
    };
    console.log('Video downloading started for topic '+ inputProps.topic);

    const composition = await selectComposition({
      serveUrl: bundleLocation,
      id: "JavaSpringVideo",
      inputProps,
    });

    const videoPath = path.join(outDir, `day_${day}_${langCode}.mp4`);
    await renderMedia({
      composition,
      serveUrl: bundleLocation,
      codec: "h264",
      x264Preset: "veryfast",
      outputLocation: videoPath,
      inputProps,
      concurrency: 2,
    });
    console.log('Video downloading completed for topic '+ inputProps.topic);
    return [
      [langCode, `https://videos.sharatansystems.com/output/day_${day}/day_${day}_${langCode}.mp4`],
      [`${langCode}_thumb`, `https://videos.sharatansystems.com/output/day_${day}/day_${day}_${langCode}_thumb.png`],
    ];
  });
}

async function processRenderJob({
  day,
  topic,
  is_spring_boot_topic,
  scripts,
  youtube_metadata,
  callback_url,
}) {
  const outDir = path.join(__dirname, "output", `day_${day}`);
  fs.mkdirSync(outDir, { recursive: true });
  const bundleLocation = await getRemotionBundle();

  const activeLanguages = Object.entries(LANGUAGE_CONFIG).filter(
    ([langCode]) =>
      Array.isArray(scripts[langCode]?.scenes) && scripts[langCode].scenes.length > 0
  );

  const resultsNested = await Promise.all(
    activeLanguages.map(([langCode, config]) =>
      renderLanguageAssets({
        langCode,
        config,
        scenes: scripts[langCode].scenes,
        meta: youtube_metadata?.[langCode] || {},
        day,
        topic,
        isSpringBootTopic: Boolean(is_spring_boot_topic),
        outDir,
        bundleLocation,
      })
    )
  );

  const renderedVideos = Object.fromEntries(resultsNested.flat());
  console.log("Render completed: ", renderedVideos);

  if (callback_url) {
    console.log("Posting results to n8n webhook: ", callback_url);
    await fetch(callback_url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "success", day, topic, videos: renderedVideos }),
    });
  }
  return renderedVideos;
}

app.post("/render", async (req, res) => {
  try {
    const {
      day,
      topic,
      is_spring_boot_topic,
      scripts,
      youtube_metadata,
      callback_url,
    } = req.body;

    if (!scripts || typeof scripts !== "object") {
      return res.status(400).json({ error: "Missing 'scripts' object in request body" });
    }

    if (callback_url) {
      res.status(202).json({ status: "accepted", message: "Rendering started in background" });
      processRenderJob({
        day,
        topic,
        is_spring_boot_topic,
        scripts,
        youtube_metadata,
        callback_url,
      }).catch(async (err) => {
        console.error("Background render failed:", err);
        await fetch(callback_url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "error", error: err.message }),
        }).catch(() => {});
      });
      return;
    }

    const videos = await processRenderJob({
      day,
      topic,
      is_spring_boot_topic,
      scripts,
      youtube_metadata,
    });
    res.json({ status: "success", videos });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.get("/health", (req, res) => res.status(200).json({ status: "ok" }));

getRemotionBundle()
  .then(() => {
    app.listen(3000, () =>
      console.log("Remotion Render Server running on http://localhost:3000")
    );
  })
  .catch((err) => {
    console.error("Failed to bundle Remotion project on startup:", err);
    process.exit(1);
  });
