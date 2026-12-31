import fs from "fs";
import path from "path";

const env = fs.readFileSync("C:\\Users\\aorus\\.gemini\\antigravity\\scratch\\from-yasin-studio\\.env", "utf8");
const key = env.match(/ELEVENLABS_API_KEY=(.+)/)[1].trim();
const vid = "RZx0tJ57x59Z4j9zPQuT";
const outDir = "C:\\Users\\aorus\\.gemini\\antigravity\\scratch\\from-yasin-studio\\02_projects\\v2_rebuild\\voice_options";
fs.mkdirSync(outDir, { recursive: true });

const text =
  "Nobody tells you how fast your circle shrinks when you start taking life seriously. " +
  "Not because you hate anyone. You just stop bonding over the same complaints every weekend. " +
  "And you start noticing who gets quiet when good things happen to you. " +
  "The real ones don't need you to stay small so they feel comfortable. " +
  "When they see you building, they don't resent it. " +
  "They pull up a chair and ask how they can build too.";

const variants = [
  { name: "vo_1_v2_brisk", model: "eleven_multilingual_v2", settings: { stability: 0.36, similarity_boost: 0.98, style: 0.15, use_speaker_boost: true, speed: 1.06 } },
  { name: "vo_2_v2_grounded", model: "eleven_multilingual_v2", settings: { stability: 0.44, similarity_boost: 1.0, style: 0.08, use_speaker_boost: true, speed: 1.02 } },
  { name: "vo_3_v4_natural", model: "eleven_v4", settings: { stability: 0.38, similarity_boost: 0.98 } },
  { name: "vo_4_v4_turbo_snappy", model: "eleven_v4_turbo", settings: { stability: 0.35, similarity_boost: 0.98 } },
];

for (const v of variants) {
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${vid}/with-timestamps`, {
    method: "POST",
    headers: { "xi-api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({ text, model_id: v.model, voice_settings: v.settings }),
  });
  if (!res.ok) {
    console.log("[ERR]", v.name, res.status, await res.text());
    continue;
  }
  const data = await res.json();
  const buf = Buffer.from(data.audio_base64, "base64");
  fs.writeFileSync(path.join(outDir, v.name + ".mp3"), buf);
  fs.writeFileSync(path.join(outDir, v.name + "_align.json"), JSON.stringify(data.alignment));
  const ends = data.alignment.character_end_times_seconds;
  console.log("[OK]", v.name, "| dur:", ends[ends.length - 1].toFixed(2) + "s |", Math.round(buf.length / 1024) + "KB");
}
