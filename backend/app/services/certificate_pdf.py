import io
import textwrap
from datetime import datetime
from typing import List
import qrcode
from reportlab.lib import colors
from reportlab.lib.pagesizes import landscape, A4
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen import canvas


def _draw_eye_star_logo(c: canvas.Canvas, cx: float, cy: float, scale: float = 1.0) -> None:
    """Draws the minimal ASTRALENS eye-star observatory emblem in vector graphics."""
    c.saveState()
    c.translate(cx, cy)
    c.scale(scale, scale)

    c.setStrokeColor(colors.HexColor("#F59E0B"))
    c.setLineWidth(2.2)
    path = c.beginPath()
    path.moveTo(-26, 0)
    path.curveTo(-12, 16, 12, 16, 26, 0)
    path.curveTo(12, -16, -12, -16, -26, 0)
    path.close()
    c.drawPath(path, stroke=1, fill=0)

    c.setStrokeColor(colors.HexColor("#14B8A6"))
    c.setLineWidth(1.5)
    c.circle(0, 0, 10, stroke=1, fill=0)

    c.setFillColor(colors.HexColor("#F59E0B"))
    star = c.beginPath()
    star.moveTo(0, 8.5)
    star.curveTo(1.8, 1.8, 1.8, 1.8, 8.5, 0)
    star.curveTo(1.8, -1.8, 1.8, -1.8, 0, -8.5)
    star.curveTo(-1.8, -1.8, -1.8, -1.8, -8.5, 0)
    star.curveTo(-1.8, 1.8, -1.8, 1.8, 0, 8.5)
    star.close()
    c.drawPath(star, stroke=0, fill=1)
    c.restoreState()


def generate_certificate_pdf(
    certificate_code: str,
    student_name: str,
    college: str,
    college_id: str,
    course_title: str,
    course_category: str,
    course_level: str,
    course_duration: str,
    constellation_name: str,
    skills_verified: List[str],
    mastery_summary: str,
    final_score: float,
    issued_at: datetime,
    verify_url: str,
) -> bytes:
    buffer = io.BytesIO()
    width, height = landscape(A4)
    c = canvas.Canvas(buffer, pagesize=landscape(A4))
    c.setTitle(f"ASTRALENS Certificate - {certificate_code}")

    # Deep midnight navy background
    c.setFillColor(colors.HexColor("#070B1E"))
    c.rect(0, 0, width, height, stroke=0, fill=1)

    # Aurora ambient glows
    c.setFillColor(colors.Color(0.545, 0.361, 0.965, alpha=0.14))
    c.circle(width * 0.16, height * 0.82, 180, stroke=0, fill=1)
    c.setFillColor(colors.Color(0.078, 0.722, 0.651, alpha=0.12))
    c.circle(width * 0.85, height * 0.22, 170, stroke=0, fill=1)

    # Decorative stars
    c.setFillColor(colors.Color(1, 1, 1, alpha=0.35))
    for sx, sy, sr in [
        (72, 510, 1.2), (140, 460, 1.6), (240, 520, 1.0), (620, 505, 1.4),
        (740, 470, 1.8), (780, 130, 1.2), (95, 115, 1.5), (410, 540, 1.3),
    ]:
        c.circle(sx, sy, sr, stroke=0, fill=1)

    # Outer gold border + inner teal hairline
    c.setStrokeColor(colors.HexColor("#F59E0B"))
    c.setLineWidth(2.4)
    c.roundRect(24, 24, width - 48, height - 48, 16, stroke=1, fill=0)

    c.setStrokeColor(colors.Color(0.078, 0.722, 0.651, alpha=0.55))
    c.setLineWidth(1)
    c.roundRect(34, 34, width - 68, height - 68, 12, stroke=1, fill=0)

    # Logo & Brand Header
    _draw_eye_star_logo(c, width / 2, height - 74, scale=0.95)
    c.setFillColor(colors.HexColor("#F8FAFC"))
    c.setFont("Helvetica-Bold", 17)
    c.drawCentredString(width / 2, height - 106, "ASTRALENS")
    c.setFillColor(colors.HexColor("#94A3B8"))
    c.setFont("Helvetica", 8.5)
    c.drawCentredString(
        width / 2,
        height - 120,
        "OBSERVATORY OF VERIFIED MASTERY  ·  SEE CLEARLY. LEARN DEEPLY. RISE WITH PROOF.",
    )

    # Title
    c.setFillColor(colors.HexColor("#F59E0B"))
    c.setFont("Helvetica-Bold", 11.5)
    c.drawCentredString(width / 2, height - 150, "OFFICIAL CERTIFICATE OF CONSTELLATION MASTERY & ASSESSMENT")

    c.setFillColor(colors.HexColor("#CBD5E1"))
    c.setFont("Helvetica", 11)
    c.drawCentredString(width / 2, height - 172, "This credential proudly certifies that")

    # Student Name + College ID
    c.setFillColor(colors.HexColor("#FFFFFF"))
    c.setFont("Helvetica-Bold", 28)
    c.drawCentredString(width / 2, height - 205, student_name)

    id_line = " · ".join(p for p in [college, f"ID: {college_id}" if college_id else ""] if p)
    if id_line:
        c.setFillColor(colors.HexColor("#A78BFA"))
        c.setFont("Helvetica-Bold", 10)
        c.drawCentredString(width / 2, height - 223, id_line)

    c.setStrokeColor(colors.HexColor("#F59E0B"))
    c.setLineWidth(1.2)
    c.line(width / 2 - 190, height - 234, width / 2 + 190, height - 234)

    # Course Title & Track Details
    c.setFillColor(colors.HexColor("#5EEAD4"))
    c.setFont("Helvetica-Bold", 18)
    c.drawCentredString(width / 2, height - 260, course_title)

    meta_line = f"{course_category}  |  {course_level} Level  |  {course_duration}  |  {constellation_name} Constellation"
    c.setFillColor(colors.HexColor("#94A3B8"))
    c.setFont("Helvetica", 9.5)
    c.drawCentredString(width / 2, height - 277, meta_line)

    # Detailed Explanatory Mastery Citation Box
    c.setFillColor(colors.Color(0.06, 0.10, 0.23, alpha=0.85))
    c.setStrokeColor(colors.Color(0.545, 0.361, 0.965, alpha=0.35))
    c.roundRect(70, height - 365, width - 140, 76, 8, stroke=1, fill=1)

    c.setFillColor(colors.HexColor("#E2E8F0"))
    c.setFont("Helvetica", 9.5)
    wrapped = textwrap.wrap(mastery_summary, width=108)[:3]
    text_y = height - 306
    for line in wrapped:
        c.drawCentredString(width / 2, text_y, line)
        text_y -= 13

    # Verified Curriculum Topics Line
    if skills_verified:
        topics_text = "Verified Competencies: " + "  •  ".join(skills_verified[:5])
        c.setFillColor(colors.HexColor("#FDE68A"))
        c.setFont("Helvetica-Bold", 8.5)
        c.drawCentredString(width / 2, height - 355, topics_text[:118])

    # Score & Date Badges
    issued_str = issued_at.strftime("%B %d, %Y")
    c.setFillColor(colors.HexColor("#F8FAFC"))
    c.setFont("Helvetica-Bold", 11)
    c.drawCentredString(
        width / 2,
        height - 392,
        f"Mastery Score: {final_score:.1f}%   |   100% Curriculum Completed   |   Issued {issued_str}",
    )

    # Dual Signatures Bottom Left & Center
    c.setStrokeColor(colors.HexColor("#475569"))
    c.line(64, 102, 230, 102)
    c.setFillColor(colors.HexColor("#F8FAFC"))
    c.setFont("Helvetica-Bold", 10.5)
    c.drawString(64, 108, "Dr. Aria Sen")
    c.setFillColor(colors.HexColor("#94A3B8"))
    c.setFont("Helvetica", 8.5)
    c.drawString(64, 88, "Academic Director, ASTRALENS")

    c.line(270, 102, 445, 102)
    c.setFillColor(colors.HexColor("#F8FAFC"))
    c.setFont("Helvetica-Bold", 10.5)
    c.drawString(270, 108, "Prof. Aarav Mehta")
    c.setFillColor(colors.HexColor("#94A3B8"))
    c.setFont("Helvetica", 8.5)
    c.drawString(270, 88, "Lead Constellation Mentor")

    c.setFillColor(colors.HexColor("#94A3B8"))
    c.setFont("Helvetica", 8.5)
    c.drawString(64, 62, f"Credential ID: {certificate_code}")
    c.drawString(64, 49, f"Public Verification URL: {verify_url}")

    # QR Code bottom right
    qr = qrcode.QRCode(box_size=4, border=1)
    qr.add_data(verify_url)
    qr.make(fit=True)
    qr_img = qr.make_image(fill_color="#070B1E", back_color="#FFFFFF").convert("RGB")
    qr_buf = io.BytesIO()
    qr_img.save(qr_buf, format="PNG")
    qr_buf.seek(0)

    qr_size = 86
    qr_x = width - 64 - qr_size
    qr_y = 54
    c.setFillColor(colors.white)
    c.roundRect(qr_x - 5, qr_y - 5, qr_size + 10, qr_size + 10, 8, stroke=0, fill=1)
    c.drawImage(ImageReader(qr_buf), qr_x, qr_y, width=qr_size, height=qr_size)

    c.setFillColor(colors.HexColor("#94A3B8"))
    c.setFont("Helvetica", 8)
    c.drawCentredString(qr_x + qr_size / 2, 42, "Scan to verify")

    c.showPage()
    c.save()
    return buffer.getvalue()
