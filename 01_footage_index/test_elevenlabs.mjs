import fs from "fs";
import path from "path";

const envPath = "C:\\Users\\aorus\\.gemini\\antigravity\\scratch\\from-yasin-studio\\.env";
const outDir = "C:\\Users\\aorus\\.gemini\\antigravity\\scratch\\from-yasin-studio\\02_projects\\foundation_tests";
fs.mkdirSync(outDir, { recursive: true });

const envLines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
let apiKey = "";
for (const line of envLines) {
  if (line.startsWith("ELEVENLABS_API_KEY=")) apiKey = line.slice("ELEVENLABS_API_KEY=".length).trim();
}
if (!apiKey) {
  console.error("Missing ELEVENLABS_API_KEY");
  process.exit(1);
}

const res = await fetch("https://api.elevenlabs.io/v1/voices", {
  headers: { "xi-api-key": apiKey },
});
if (!res.ok) {
  console.error("ElevenLabs API error:", res.status, await res.text());
  process.exit(1);
}
const data = await res.json();
const cloned = (data.voices || []).filter((v) => v.category === "cloned" || v.category === "generated" || v.category === "professional");
console.log("CUSTOM VOICES FOUND:", cloned.length);
for (const v of cloned) {
  console.log(`- ${v.name} | id=${v.voice_id} | category=${v.category}`);
}

const target = cloned[0];
if (!target) {
  console.log("No cloned/custom voices found. Total voices:", (data.voices || []).length);
  process.exit(0);
}

// Save voice ID into .env
const updatedEnv = envLines
  .map((l) => (l.startsWith("ELEVENLABS_VOICE_ID=") ? `ELEVENLABS_VOICE_ID=${target.voice_id}` : l))
  .join("\n");
fs.writeFileSync(envPath, updatedEnv, "utf8");

// Generate a calm, natural 6-second test clip
const sampleText = "In the city, everything around you was built by hands. Step into nature, and you remember you were created too.";
const ttsRes = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${target.voice_id}`, {
  method: "POST",
  headers: {
    "xi-api-key": apiKey,
    "Content-Type": "application/json",
    Accept: "audio/mpeg",
  },
  body: JSON.stringify({
    text: sampleText,
    model_id: "eleven_multilingual_v2",
    voice_settings: {
      stability: 0.45,
      similarity_boost: 0.80,
      style: 0.15,
      use_speaker_boost: true,
    },
  }),
});

if (!ttsRes.ok) {
  console.error("TTS error:", ttsRes.status, await ttsRes.text());
  process.exit(1);
}
const buf = Buffer.from(await ttsRes.arrayBuffer());
const outFile = path.join(outDir, "voice_test_yasin.mp3");
fs.writeFileSync(outFile, buf);
console.log("SAVED VOICE TEST:", outFile, `(${Math.round(buf.length / 1024)} KB)`);
