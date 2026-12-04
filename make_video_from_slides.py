import asyncio
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import edge_tts
from moviepy import AudioFileClip, VideoClip, concatenate_videoclips

SLIDES_DIR = Path("capcut_slides")
AUDIO_DIR = Path("capcut_audio")
AUDIO_DIR.mkdir(exist_ok=True)

OUT_FILE = Path("mini_inventory_voice_demo.mp4")

# Монгол эрэгтэй хоолой (Edge TTS)
MALE_VOICE = "mn-MN-BataaNeural"

TARGET_W, TARGET_H = 1080, 1920
FPS = 30

items = [
    {
        "slide": "01_intro.png",
        "narration": "Mini Inventory болон AI захиалгын агентын танилцуулга. Барааны үлдэгдэл ба захиалгыг нэг дороос хянана.",
        "subtitle": "Mini Inventory & AI Agent — Үлдэгдэл ба захиалгын хяналт",
    },
    {
        "slide": "02_ai_parser.png",
        "narration": "Чөлөөт текстээс бараа, тоо ширхэг, харилцагчийн нэрийг таньж, үлдэгдлийг автоматаар шалгана.",
        "subtitle": 'Текстээс захиалга таних: "Батаа 2 ш Torque Wrench Set"',
    },
    {
        "slide": "03_database.png",
        "narration": "Захиалга бүртгэгдэхэд MongoDB санд хадгалагдаж, барааны үлдэгдэл автоматаар хасагдана.",
        "subtitle": "MongoDB Atlas холболт — Үлдэгдэл ба захиалга шууд шинэчлэгдэнэ",
    },
    {
        "slide": "04_outro.png",
        "narration": "Системийн эхний хувилбар амжилттай ажиллаж байна. Дараагийн алхамд илүү ухаалаг болгож өргөтгөнө.",
        "subtitle": "v1 ажиллаж байна — Дараагийн шат: өргөтгөл ба CapCut эвлүүлэг",
    },
]


def load_font(size: int, bold: bool = True):
    candidates = (
        [
            r"C:\Windows\Fonts\arialbd.ttf",
            r"C:\Windows\Fonts\calibrib.ttf",
            r"C:\Windows\Fonts\segoeuib.ttf",
        ]
        if bold
        else [
            r"C:\Windows\Fonts\arial.ttf",
            r"C:\Windows\Fonts\calibri.ttf",
            r"C:\Windows\Fonts\segoeui.ttf",
        ]
    )
    for path in candidates:
        if Path(path).exists():
            return ImageFont.truetype(path, size=size)
    return ImageFont.load_default()


async def generate_all_audio():
    audio_paths = []
    for idx, item in enumerate(items, start=1):
        mp3_path = AUDIO_DIR / f"voice_{idx:02d}.mp3"
        communicate = edge_tts.Communicate(text=item["narration"], voice=MALE_VOICE)
        await communicate.save(str(mp3_path))
        audio_paths.append(mp3_path)
    return audio_paths


def render_frame(
    base_img: Image.Image,
    subtitle_text: str,
    progress: float,
    font_sub,
) -> np.ndarray:
    # Зөөлөн zoom (1.00x -> 1.05x)
    scale = 1.0 + 0.05 * progress
    zw = int(TARGET_W * scale)
    zh = int(TARGET_H * scale)
    resized = base_img.resize((zw, zh), Image.Resampling.LANCZOS)
    left = (zw - TARGET_W) // 2
    top = (zh - TARGET_H) // 2
    frame_img = resized.crop((left, top, left + TARGET_W, top + TARGET_H)).copy()

    draw = ImageDraw.Draw(frame_img, "RGBA")

    # Доод хэсэгт харанхуй зурвас (хадмал/гүйлгэх текст тод харагдахаар)
    bar_top = TARGET_H - 330
    bar_bottom = TARGET_H - 180
    draw.rectangle([0, bar_top, TARGET_W, bar_bottom], fill=(2, 6, 23, 225))
    draw.rectangle([0, bar_top, TARGET_W, bar_top + 4], fill=(56, 189, 248, 255))

    # Текст зүүнээс баруун руу зөөлөн гүйх хөдөлгөөн
    bbox = draw.textbbox((0, 0), subtitle_text, font=font_sub)
    text_w = bbox[2] - bbox[0]
    text_h = bbox[3] - bbox[1]
    y_pos = bar_top + ((bar_bottom - bar_top) - text_h) // 2

    if text_w > TARGET_W - 80:
        # Урт текстийг зүүн тийш гүйлгэнэ
        travel = text_w - (TARGET_W - 100)
        x_pos = int(50 - travel * progress)
    else:
        # Богино текстийг зүүнээс төв рүү зөөлөн гулсуулна
        target_x = (TARGET_W - text_w) // 2
        start_x = 60
        x_pos = int(start_x + (target_x - start_x) * min(progress * 2.0, 1.0))

    # Сүүдэр + текст
    draw.text((x_pos + 2, y_pos + 2), subtitle_text, font=font_sub, fill=(0, 0, 0, 220))
    draw.text((x_pos, y_pos), subtitle_text, font=font_sub, fill=(255, 255, 255, 255))

    return np.array(frame_img)


def main():
    audio_paths = asyncio.run(generate_all_audio())
    font_sub = load_font(34, bold=True)

    clips = []
    for item, mp3_path in zip(items, audio_paths):
        img_path = SLIDES_DIR / item["slide"]
        if not img_path.exists():
            raise FileNotFoundError(f"Зураг олдсонгүй: {img_path}")

        base_img = (
            Image.open(img_path)
            .convert("RGB")
            .resize((TARGET_W, TARGET_H), Image.Resampling.LANCZOS)
        )
        audio_clip = AudioFileClip(str(mp3_path))
        duration = max(audio_clip.duration + 0.4, 3.0)

        def make_fn(img=base_img, sub=item["subtitle"], dur=duration):
            def _get_frame(t: float) -> np.ndarray:
                p = min(max(t / dur, 0.0), 1.0)
                return render_frame(img, sub, p, font_sub)

            return _get_frame

        v_clip = VideoClip(make_fn(), duration=duration).with_audio(audio_clip)
        clips.append(v_clip)

    final_video = concatenate_videoclips(clips, method="compose")
    final_video.write_videofile(
        str(OUT_FILE),
        fps=FPS,
        codec="libx264",
        audio_codec="aac",
    )
    print(f"Дуутай, хадмалтай видео бэлэн боллоо: {OUT_FILE.resolve()}")


if __name__ == "__main__":
    main()