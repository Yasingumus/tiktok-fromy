import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";

const BATCH_DIR = "C:\\Users\\aorus\\.gemini\\antigravity\\scratch\\from-yasin-studio\\01_footage_index\\batch_01_calibration";
const REPORT_PATH = "C:\\Users\\aorus\\.gemini\\antigravity\\scratch\\from-yasin-studio\\01_footage_index\\batch_01_stage1_report.json";
fs.mkdirSync(BATCH_DIR, { recursive: true });

const CLIPS = [
  // Switzerland (11)
  ["CH_01", "1o937_8WX7xKf4OdQVmjTTc0U2i0cQ0do", "switzerland_feet_snow.mov"],
  ["CH_02", "1BcgU0jHYZ7v-vdenckooPtzW-azirACL", "switzerland_solo_snow_vlog.mov"],
  ["CH_03", "1plHyIMRwRvE5rS_zq1ne60qBjvinCVx6", "switzerland_riverfront.mov"],
  ["CH_04", "1u4l8Tql1HUfUcRc8TsRv6OsGkvCSYR7c", "switzerland_zurich_river.mov"],
  ["CH_05", "1B3TR6YPc0S8tTE83BI_7xCEc-rp2HBsu", "switzerland_wooden_bench.mov"],
  ["CH_06", "1LBgHAZw-qkjdsE2g-AOvLCDoG5xye3iQ", "switzerland_alps_restaurant.mp4"],
  ["CH_07", "1nmjwPglh4ctowhzXvdMqr-gNV4mqFQd1", "switzerland_road_mountains.mov"],
  ["CH_08", "1YqW2weOuF9-0Q1PoJexSUwUYE_yd3NbW", "switzerland_lake_town.mov"],
  ["CH_09", "1r3XQc2FfSTsWUAK1yNw3g4_nXEtLjSHy", "switzerland_snowy_night_dual1.mov"],
  ["CH_10", "1V2V21Z28d4uomKzm2j-EAt6Y9o4mToQ3", "switzerland_snowy_night_dual2.mov"],
  ["CH_11", "1t8zkaJzlqXV35BXaODSr5tLuplRQmCS4", "switzerland_walking_snow_night.mov"],
  // Japan (9)
  ["JP_01", "1m7m_arVj6j3W-DSFUkTXrE_dTQmGGHlm", "japan_bamboo_forest.mov"],
  ["JP_02", "1tv5HF-nBqZS7vrG0EvPKCyqy0ybLVibx", "japan_tokyo_shopping_street.mov"],
  ["JP_03", "1Ky3OUPrmagCZvQoLzKQmu0xA5Go39ETl", "japan_nara_deer_temple.mov"],
  ["JP_04", "11IVKIBGBokykDNpLROreKdSTSkUmtQ5r", "japan_nara_deer_closeup.mov"],
  ["JP_05", "12DCxFtsDUFPAQOXCGVlC27t9VSYb3rio", "japan_cozy_restaurant_entrance.mov"],
  ["JP_06", "1cDOfAvpx7NlVtyaHiRB7GduaNdT6yKoW", "japan_delivery_robot.mov"],
  ["JP_07", "1AevzD0vGRdg0dtJaf9gMy-XYZTC6G9gZ", "japan_nara_park_deer.mov"],
  ["JP_08", "1Il1FzXaXU2skiN2hChtoBqc_cfp3tYnp", "japan_hiking_forest_pov.mov"],
  ["JP_09", "1pj1kfCVKU689FhAjMv564OQCit6GtZZs", "japan_inside_train.mov"],
  // Nature & Scenery (10)
  ["NS_01", "1xy1TNJYXUK5qQqUEOJQhjpcplKjvdp2K", "ns_night_waterfront_bridge.mp4"],
  ["NS_02", "1OXCQ-bQUkcZlEfEVkUvMbHZqPSqTkm42", "ns_sea_sunset_balcony.mp4"],
  ["NS_03", "1JQUJ1uZI8DO8UjanUjT7U6elfxBww7Ct", "ns_black_bmw_night.mp4"],
  ["NS_04", "1yI6TinquFH-dj4X19550LYnO8wGTgTq_", "ns_man_walking_beach.mp4"],
  ["NS_05", "10-J7FOuq2H3OrgQWd9myPR1vnQdJUM0U", "ns_raindrops_window.mp4"],
  ["NS_06", "1QjHNq4wWQDg6Fj1WsXObriqSlhWERGxl", "ns_rainy_autumn_garden.mp4"],
  ["NS_07", "1ZXz2Hy3uoscBc_Jq90pC_iuRfu27mwVC", "ns_rooftop_balcony_city.mp4"],
  ["NS_08", "1D9XROp-p8_MBSQyPO6AnvV2HpzjWpvum", "ns_mountain_valley_hillside.mp4"],
  ["NS_09", "10Ez0ue1OhFYMvu9v_lRv0veUZBG9IALu", "ns_misty_foggy_heathland.mov"],
  ["NS_10", "1TqzdXSy8mYzyLCItjNNf8hLAVLYwgMe1", "ns_crowd_waving_flags.mp4"],
];

function downloadAll() {
  for (const [code, fid, fname] of CLIPS) {
    const outPath = path.join(BATCH_DIR, `${code}_${fname}`);
    if (fs.existsSync(outPath) && fs.statSync(outPath).size > 10000) continue;
    try {
      execFileSync("gdrive", ["readonly", "download", fid, "--out", outPath], { stdio: "pipe" });
      console.log(`[DL OK] ${code}`);
    } catch (e) {
      console.log(`[DL ERR] ${code}: ${e.stderr?.toString().trim() || e.message}`);
    }
  }
}

function probeClip(p) {
  try {
    const out = execFileSync("ffprobe", [
      "-v", "error", "-print_format", "json", "-show_format", "-show_streams", p,
    ], { encoding: "utf8" });
    const data = JSON.parse(out);
    const v = (data.streams || []).find((s) => s.codec_type === "video");
    const a = (data.streams || []).find((s) => s.codec_type === "audio");
    if (!v) return null;
    let w = Number(v.width || 0);
    let h = Number(v.height || 0);
    const rot = Math.abs(Number((v.side_data_list || []).find((d) => d.rotation !== undefined)?.rotation || 0));
    if (rot === 90 || rot === 270) [w, h] = [h, w];
    const duration = Number(Number(data.format?.duration || 0).toFixed(2));
    const bitrate_mbps = Number(((Number(data.format?.bit_rate || 0)) / 1e6).toFixed(2));
    const [num, den] = String(v.r_frame_rate || "0/1").split("/").map(Number);
    const fps = den ? Number((num / den).toFixed(2)) : 0;
    return {
      width: w,
      height: h,
      min_dim: Math.min(w, h),
      duration,
      bitrate_mbps,
      fps,
      has_audio: Boolean(a),
      size_mb: Number((fs.statSync(p).size / (1024 * 1024)).toFixed(2)),
    };
  } catch {
    return null;
  }
}

function measureShake(p) {
  const trfPath = p + ".trf";
  const escTrf = trfPath.replace(/\\/g, "/").replace(/:/g, "\\:");
  try {
    execFileSync("ffmpeg", [
      "-y", "-v", "error", "-t", "10", "-i", p,
      "-vf", `scale=320:-2,vidstabdetect=shakiness=5:accuracy=9:result='${escTrf}'`,
      "-f", "null", "-",
    ], { stdio: "pipe" });
  } catch {
    return null;
  }
  if (!fs.existsSync(trfPath)) return null;
  const lines = fs.readFileSync(trfPath, "utf8").split(/\r?\n/);
  try { fs.unlinkSync(trfPath); } catch {}
  const dxs = [], dys = [];
  for (const line of lines) {
    if (!line.startsWith("Frame")) continue;
    const matches = [...line.matchAll(/\((-?\d+),(-?\d+)\)/g)];
    if (matches.length) {
      let sx = 0, sy = 0;
      for (const m of matches) { sx += Number(m[1]); sy += Number(m[2]); }
      dxs.push(sx / matches.length);
      dys.push(sy / matches.length);
    }
  }
  if (dxs.length < 3) return 0;
  let total = 0;
  for (let i = 1; i < dxs.length; i++) {
    total += Math.hypot(dxs[i] - dxs[i - 1], dys[i] - dys[i - 1]);
  }
  return Number((total / (dxs.length - 1)).toFixed(2));
}

// Skip downloadAll(); clips already downloaded via gdrive CLI
const results = [];
for (const [code, fid, fname] of CLIPS) {
  const p = path.join(BATCH_DIR, `${code}_${fname}`);
  if (!fs.existsSync(p)) {
    results.push({ code, file: path.basename(p), status: "DOWNLOAD_FAILED" });
    continue;
  }
  const info = probeClip(p);
  if (!info) {
    results.push({ code, file: path.basename(p), status: "NOT_VIDEO" });
    continue;
  }
  const flags = [];
  if (info.duration < 3.0) flags.push(`TOO_SHORT(${info.duration}s)`);
  if (info.min_dim < 720) flags.push(`LOW_RES(${info.width}x${info.height})`);
  if (info.bitrate_mbps < 1.2) flags.push(`LOW_BITRATE(${info.bitrate_mbps}Mbps)`);
  let shake = null;
  if (flags.length === 0) {
    shake = measureShake(p);
    if (shake !== null && shake > 6.5) flags.push(`HIGH_SHAKE(${shake})`);
  }
  const status = flags.length === 0 ? "PASS" : "FAIL";
  const row = { code, drive_id: fid, file: path.basename(p), status, flags, shake_score: shake, ...info };
  results.push(row);
  console.log(`[${status.padEnd(4)}] ${code} | ${info.width}x${info.height} | ${info.duration}s | ${info.bitrate_mbps}Mbps | shake=${shake} | ${flags.join(",")}`);
}

fs.writeFileSync(REPORT_PATH, JSON.stringify(results, null, 2), "utf8");
const passed = results.filter((r) => r.status === "PASS").length;
console.log(`\nSUMMARY: ${passed} PASSED / ${results.length - passed} FAILED out of ${results.length}`);
