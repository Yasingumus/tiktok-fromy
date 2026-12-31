import json
import math
import os
import re
import subprocess
import sys
from pathlib import Path

BATCH_DIR = Path(r"C:\Users\aorus\.gemini\antigravity\scratch\from-yasin-studio\01_footage_index\batch_01_calibration")
REPORT_PATH = Path(r"C:\Users\aorus\.gemini\antigravity\scratch\from-yasin-studio\01_footage_index\batch_01_stage1_report.json")
BATCH_DIR.mkdir(parents=True, exist_ok=True)

CLIPS = [
    # Switzerland (11)
    ("CH_01", "1o937_8WX7xKf4OdQVmjTTc0U2i0cQ0do", "switzerland_feet_snow.mov"),
    ("CH_02", "1BcgU0jHYZ7v-vdenckooPtzW-azirACL", "switzerland_solo_snow_vlog.mov"),
    ("CH_03", "1plHyIMRwRvE5rS_zq1ne60qBjvinCVx6", "switzerland_riverfront.mov"),
    ("CH_04", "1u4l8Tql1HUfUcRc8TsRv6OsGkvCSYR7c", "switzerland_zurich_river.mov"),
    ("CH_05", "1B3TR6YPc0S8tTE83BI_7xCEc-rp2HBsu", "switzerland_wooden_bench.mov"),
    ("CH_06", "1LBgHAZw-qkjdsE2g-AOvLCDoG5xye3iQ", "switzerland_alps_restaurant.mp4"),
    ("CH_07", "1nmjwPglh4ctowhzXvdMqr-gNV4mqFQd1", "switzerland_road_mountains.mov"),
    ("CH_08", "1YqW2weOuF9-0Q1PoJexSUwUYE_yd3NbW", "switzerland_lake_town.mov"),
    ("CH_09", "1r3XQc2FfSTsWUAK1yNw3g4_nXEtLjSHy", "switzerland_snowy_night_dual1.mov"),
    ("CH_10", "1V2V21Z28d4uomKzm2j-EAt6Y9o4mToQ3", "switzerland_snowy_night_dual2.mov"),
    ("CH_11", "1t8zkaJzlqXV35BXaODSr5tLuplRQmCS4", "switzerland_walking_snow_night.mov"),
    # Japan (9)
    ("JP_01", "1m7m_arVj6j3W-DSFUkTXrE_dTQmGGHlm", "japan_bamboo_forest.mov"),
    ("JP_02", "1tv5HF-nBqZS7vrG0EvPKCyqy0ybLVibx", "japan_tokyo_shopping_street.mov"),
    ("JP_03", "1Ky3OUPrmagCZvQoLzKQmu0xA5Go39ETl", "japan_nara_deer_temple.mov"),
    ("JP_04", "11IVKIBGBokykDNpLROreKdSTSkUmtQ5r", "japan_nara_deer_closeup.mov"),
    ("JP_05", "12DCxFtsDUFPAQOXCGVlC27t9VSYb3rio", "japan_cozy_restaurant_entrance.mov"),
    ("JP_06", "1cDOfAvpx7NlVtyaHiRB7GduaNdT6yKoW", "japan_delivery_robot.mov"),
    ("JP_07", "1AevzD0vGRdg0dtJaf9gMy-XYZTC6G9gZ", "japan_nara_park_deer.mov"),
    ("JP_08", "1Il1FzXaXU2skiN2hChtoBqc_cfp3tYnp", "japan_hiking_forest_pov.mov"),
    ("JP_09", "1pj1kfCVKU689FhAjMv564OQCit6GtZZs", "japan_inside_train.mov"),
    # Nature & Scenery (10)
    ("NS_01", "1xy1TNJYXUK5qQqUEOJQhjpcplKjvdp2K", "ns_night_waterfront_bridge.mp4"),
    ("NS_02", "1OXCQ-bQUkcZlEfEVkUvMbHZqPSqTkm42", "ns_sea_sunset_balcony.mp4"),
    ("NS_03", "1JQUJ1uZI8DO8UjanUjT7U6elfxBww7Ct", "ns_black_bmw_night.mp4"),
    ("NS_04", "1yI6TinquFH-dj4X19550LYnO8wGTgTq_", "ns_man_walking_beach.mp4"),
    ("NS_05", "10-J7FOuq2H3OrgQWd9myPR1vnQdJUM0U", "ns_raindrops_window.mp4"),
    ("NS_06", "1QjHNq4wWQDg6Fj1WsXObriqSlhWERGxl", "ns_rainy_autumn_garden.mp4"),
    ("NS_07", "1ZXz2Hy3uoscBc_Jq90pC_iuRfu27mwVC", "ns_rooftop_balcony_city.mp4"),
    ("NS_08", "1D9XROp-p8_MBSQyPO6AnvV2HpzjWpvum", "ns_mountain_valley_hillside.mp4"),
    ("NS_09", "10Ez0ue1OhFYMvu9v_lRv0veUZBG9IALu", "ns_misty_foggy_heathland.mov"),
    ("NS_10", "1TqzdXSy8mYzyLCItjNNf8hLAVLYwgMe1", "ns_crowd_waving_flags.mp4"),
]


def download_all():
    for code, fid, fname in CLIPS:
        out_path = BATCH_DIR / f"{code}_{fname}"
        if out_path.exists() and out_path.stat().st_size > 10000:
            continue
        res = subprocess.run(
            ["gdrive", "readonly", "download", fid, "--out", str(out_path)],
            capture_output=True,
            text=True,
        )
        if res.returncode != 0:
            print(f"[ERR DOWNLOAD] {code}: {res.stderr.strip()}", flush=True)
        else:
            print(f"[DL OK] {code} -> {out_path.name}", flush=True)


def probe_clip(path: Path):
    cmd = [
        "ffprobe", "-v", "error", "-print_format", "json",
        "-show_format", "-show_streams", str(path),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        return None
    data = json.loads(res.stdout)
    vstream = next((s for s in data.get("streams", []) if s.get("codec_type") == "video"), None)
    astream = next((s for s in data.get("streams", []) if s.get("codec_type") == "audio"), None)
    if not vstream:
        return None
    w = int(vstream.get("width", 0))
    h = int(vstream.get("height", 0))
    # check rotation metadata
    rot = 0
    for sd in vstream.get("side_data_list", []):
        if "rotation" in sd:
            rot = abs(int(sd["rotation"]))
    if rot in (90, 270):
        w, h = h, w
    dur = float(data.get("format", {}).get("duration", 0) or 0)
    bitrate = int(data.get("format", {}).get("bit_rate", 0) or 0)
    rfr = vstream.get("r_frame_rate", "0/1")
    num, den = (int(x) for x in rfr.split("/")) if "/" in rfr else (float(rfr), 1)
    fps = round(num / den, 2) if den else 0.0
    return {
        "width": w,
        "height": h,
        "min_dim": min(w, h),
        "duration": round(dur, 2),
        "bitrate_mbps": round(bitrate / 1_000_000, 2),
        "fps": fps,
        "has_audio": astream is not None,
        "size_mb": round(path.stat().st_size / (1024 * 1024), 2),
    }


def measure_shake(path: Path):
    trf_path = path.with_suffix(".trf")
    # Escape path for ffmpeg filter on Windows
    esc_trf = str(trf_path).replace("\\", "/").replace(":", "\\:")
    cmd = [
        "ffmpeg", "-y", "-v", "error", "-t", "10", "-i", str(path),
        "-vf", f"scale=320:-2,vidstabdetect=shakiness=5:accuracy=9:result='{esc_trf}'",
        "-f", "null", "-",
    ]
    subprocess.run(cmd, capture_output=True, text=True)
    if not trf_path.exists():
        return None
    # Parse trf: each frame has motion vectors (dx, dy) in format: Frame X (List ... [dx, dy, ...])
    # Simpler: measure average magnitude of inter-frame motion vectors per frame
    dxs, dys = [], []
    with open(trf_path, "r", encoding="utf-8", errors="ignore") as f:
        for line in f:
            if line.startswith("Frame"):
                # parse pairs of numbers inside (LM ... )
                nums = re.findall(r"\((-?\d+),(-?\d+)\)", line)
                if nums:
                    xs = [int(a) for a, b in nums]
                    ys = [int(b) for a, b in nums]
                    dxs.append(sum(xs) / len(xs))
                    dys.append(sum(ys) / len(ys))
    try:
        trf_path.unlink()
    except OSError:
        pass
    if len(dxs) < 3:
        return 0.0
    # Jitter = mean frame-to-frame acceleration (second difference) — smooth pan has low accel, handheld shake has high accel!
    accels = []
    for i in range(1, len(dxs)):
        ax = dxs[i] - dxs[i - 1]
        ay = dys[i] - dys[i - 1]
        accels.append(math.hypot(ax, ay))
    return round(sum(accels) / len(accels), 2)


def main():
    download_all()
    results = []
    for code, fid, fname in CLIPS:
        p = BATCH_DIR / f"{code}_{fname}"
        if not p.exists():
            results.append({"code": code, "file": p.name, "status": "DOWNLOAD_FAILED"})
            continue
        info = probe_clip(p)
        if not info:
            results.append({"code": code, "file": p.name, "status": "NOT_VIDEO"})
            continue
        flags = []
        if info["duration"] < 3.0:
            flags.append(f"TOO_SHORT({info['duration']}s)")
        if info["min_dim"] < 720:
            flags.append(f"LOW_RES({info['width']}x{info['height']})")
        if info["bitrate_mbps"] < 1.2:
            flags.append(f"LOW_BITRATE({info['bitrate_mbps']}Mbps)")
        shake = None
        if not flags:
            shake = measure_shake(p)
            if shake is not None and shake > 6.5:
                flags.append(f"HIGH_SHAKE({shake})")
        status = "PASS" if not flags else "FAIL"
        row = {"code": code, "drive_id": fid, "file": p.name, "status": status, "flags": flags, "shake_score": shake, **info}
        results.append(row)
        print(f"[{status:4}] {code} | {info['width']}x{info['height']} | {info['duration']:5.1f}s | {info['bitrate_mbps']:5.2f}Mbps | shake={shake} | {','.join(flags)}", flush=True)

    REPORT_PATH.write_text(json.dumps(results, indent=2), encoding="utf-8")
    passed = [r for r in results if r.get("status") == "PASS"]
    failed = [r for r in results if r.get("status") != "PASS"]
    print(f"\nSUMMARY: {len(passed)} PASSED / {len(failed)} FAILED out of {len(results)}", flush=True)


if __name__ == "__main__":
    main()
