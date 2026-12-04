from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

# Босоо видео (CapCut / Reels / Shorts) хэмжээ: 1080x1920
WIDTH, HEIGHT = 1080, 1920
OUT_DIR = Path("capcut_slides")
OUT_DIR.mkdir(exist_ok=True)


def load_font(size: int, bold: bool = False):
    """Windows болон бусад систем дээр Монгол үсэг дэмжих фонт ачаалах"""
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


slides = [
    {
        "filename": "01_intro.png",
        "badge": "01 / 04  •  ТАНИЛЦУУЛГА",
        "title": "Mini Inventory &\nAI Order Agent",
        "subtitle": "Чөлөөт текстээс захиалга таньж,\nүлдэгдлийг автоматаар шинэчлэх систем",
        "bullets": [
            "• Next.js + TypeScript + MongoDB Atlas",
            "• Бодит цагийн барааны үлдэгдэл хяналт",
            "• Захиалгын түүх ба сувгийн бүртгэл",
        ],
        "accent": (79, 70, 229),  # Indigo
    },
    {
        "filename": "02_ai_parser.png",
        "badge": "02 / 04  •  AI ЗАХИАЛГА ТАНИХ",
        "title": "Текстээс шууд\nЗахиалга бэлтгэнэ",
        "subtitle": 'Жишээ: "Батаа 2 ш Torque Wrench Set"',
        "bullets": [
            "• Харилцагчийн нэр: Батаа",
            "• Бараа & Тоо: Torque Wrench Set × 2 ш",
            "• Үлдэгдэл шалгаж дүнг автоматаар бодно",
        ],
        "accent": (16, 185, 129),  # Emerald
    },
    {
        "filename": "03_database.png",
        "badge": "03 / 04  •  ӨГӨГДЛИЙН САН",
        "title": "MongoDB Atlas\nБүрэн холболт",
        "subtitle": "mini-inventory санд найдвартай хадгална",
        "bullets": [
            "• Захиалга үүсэхэд үлдэгдэл хасагдана",
            "• 4 ш -> 2 ш болж шууд шинэчлэгдэнэ",
            "• Сүүлийн захиалгууд хүснэгтэд орно",
        ],
        "accent": (14, 165, 233),  # Sky
    },
    {
        "filename": "04_outro.png",
        "badge": "04 / 04  •  ДҮГНЭЛТ",
        "title": "Хурдан • Энгийн\nАжиллахад бэлэн",
        "subtitle": "Гар ажиллагааг багасгаж,\nзахиалга боловсруулалтыг хурдасгана",
        "bullets": [
            "• v1 прототип амжилттай ажиллаж байна",
            "• Дараагийн шат: LLM API холболт",
            "• CapCut танилцуулга бэлэн боллоо",
        ],
        "accent": (245, 158, 11),  # Amber
    },
]

font_badge = load_font(30, bold=True)
font_title = load_font(76, bold=True)
font_subtitle = load_font(38, bold=False)
font_bullet = load_font(36, bold=False)
font_footer = load_font(26, bold=False)

for idx, item in enumerate(slides, start=1):
    # Хар бараан дэвсгэр
    img = Image.new("RGB", (WIDTH, HEIGHT), (15, 23, 42))
    draw = ImageDraw.Draw(img)

    accent = item["accent"]

    # Дээд өнгөт зурвас ба гоёл
    draw.rectangle([0, 0, WIDTH, 28], fill=accent)
    draw.rounded_rectangle(
        [70, 140, 560, 210],
        radius=35,
        fill=(30, 41, 59),
        outline=accent,
        width=2,
    )
    draw.text((100, 157), item["badge"], font=font_badge, fill=(248, 250, 252))

    # Үндсэн гарчиг
    draw.multiline_text(
        (70, 280),
        item["title"],
        font=font_title,
        fill=(255, 255, 255),
        spacing=18,
    )

    # Дэд гарчиг / жишээ
    draw.multiline_text(
        (70, 520),
        item["subtitle"],
        font=font_subtitle,
        fill=(148, 163, 184),
        spacing=12,
    )

    # Гол цэгүүдийн карт
    card_top = 700
    card_bottom = 1420
    draw.rounded_rectangle(
        [70, card_top, WIDTH - 70, card_bottom],
        radius=32,
        fill=(30, 41, 59),
        outline=(51, 65, 85),
        width=2,
    )

    y_cursor = card_top + 65
    for line in item["bullets"]:
        draw.text((115, y_cursor), line, font=font_bullet, fill=(226, 232, 240))
        y_cursor += 150

    # Доод хэсгийн тэмдэглэл
    draw.line([(70, HEIGHT - 170), (WIDTH - 70, HEIGHT - 170)], fill=(51, 65, 85), width=2)
    draw.text(
        (70, HEIGHT - 135),
        f"Mini Inventory Demo  •  Slide {idx}/4",
        font=font_footer,
        fill=(100, 116, 139),
    )

    out_path = OUT_DIR / item["filename"]
    img.save(out_path, "PNG")
    print(f"Үүсгэлээ: {out_path.resolve()}")

print("Бүх 4 зураг capcut_slides хавтсанд хадгалагдлаа.")