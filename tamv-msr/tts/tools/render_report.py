#!/usr/bin/env python3
"""Genera el diagrama y el documento PDF del ledger híbrido TTS.

Uso (desde la raíz del repositorio):
    python tamv-msr/tts/tools/render_report.py

Requiere Pillow y PyMuPDF (ver requirements-report.txt). El PDF y el PNG son
artefactos de documentación; no se generan durante el build de Next.js.
"""

from __future__ import annotations

import json
import os
import textwrap
from pathlib import Path
from typing import Any, Iterable

from PIL import Image, ImageDraw, ImageFont

try:
    import pymupdf as fitz
except ImportError:  # pragma: no cover - compatibilidad con versiones antiguas
    import fitz  # type: ignore

ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / "docs" / "specs" / "tts-hybrid-ledger"
PNG = OUT / "diagrama_flujo.png"
PDF = OUT / "TAMV_MSR_Isabella_Documento_Final.pdf"
MEASUREMENTS = OUT / "measurements.json"

NAVY = (15, 39, 64)
TEAL = (15, 118, 110)
GOLD = (183, 121, 31)
RED = (185, 28, 28)
SLATE = (71, 85, 105)
LIGHT = (247, 244, 236)
WHITE = (255, 255, 255)
BLUE_BG = (224, 242, 254)
GREEN_BG = (220, 252, 231)
AMBER_BG = (254, 243, 199)
RED_BG = (254, 226, 226)
GRAY_BG = (241, 245, 249)


def _fc(color: tuple[int, int, int]) -> tuple[float, float, float]:
    """Convierte un color 0-255 de PIL al rango 0-1 que exige PyMuPDF."""

    return (color[0] / 255.0, color[1] / 255.0, color[2] / 255.0)


def _draw_text(
    page,
    point: tuple[float, float],
    text: str,
    font,
    size: float,
    color: tuple[int, int, int],
) -> None:
    """Dibuja texto Unicode con TextWriter para conservar acentos y símbolos."""

    writer = fitz.TextWriter(page.rect, color=_fc(color))
    writer.append(point, text, font=font, fontsize=size)
    writer.write_text(page)


def _font_path(candidates: Iterable[str]) -> str | None:
    for candidate in candidates:
        if os.path.exists(candidate):
            return candidate
    return None


FONT_REGULAR = _font_path(
    [
        r"C:\Windows\Fonts\segoeui.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
        "/System/Library/Fonts/Supplemental/Arial.ttf",
    ]
)
FONT_BOLD = _font_path(
    [
        r"C:\Windows\Fonts\segoeuib.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
    ]
)
FONT_MONO = _font_path(
    [
        r"C:\Windows\Fonts\consola.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationMono-Regular.ttf",
        "/System/Library/Fonts/Supplemental/Courier New.ttf",
    ]
)


def _pil_font(path: str | None, size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    if path:
        try:
            return ImageFont.truetype(path, size=size)
        except OSError:
            pass
    return ImageFont.load_default()


def _wrap_pil(draw: ImageDraw.ImageDraw, text: str, font, max_width: int) -> list[str]:
    words = text.split()
    lines: list[str] = []
    current = ""
    for word in words:
        candidate = word if not current else current + " " + word
        if draw.textlength(candidate, font=font) <= max_width:
            current = candidate
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def _box(
    draw: ImageDraw.ImageDraw,
    xy: tuple[int, int, int, int],
    title: str,
    lines: list[str],
    fill: tuple[int, int, int],
    outline: tuple[int, int, int],
    title_size: int = 24,
    body_size: int = 18,
) -> None:
    x0, y0, x1, y1 = xy
    draw.rounded_rectangle(xy, radius=18, fill=fill, outline=outline, width=3)
    title_font = _pil_font(FONT_BOLD, title_size)
    body_font = _pil_font(FONT_REGULAR, body_size)
    draw.text((x0 + 20, y0 + 14), title, font=title_font, fill=NAVY)
    y = y0 + 14 + title_size + 12
    for line in lines:
        for wrapped in _wrap_pil(draw, line, body_font, x1 - x0 - 40):
            draw.text((x0 + 20, y), wrapped, font=body_font, fill=SLATE)
            y += body_size + 6


def _arrow(
    draw: ImageDraw.ImageDraw,
    start: tuple[int, int],
    end: tuple[int, int],
    color: tuple[int, int, int] = NAVY,
    width: int = 4,
    dashed: bool = False,
) -> None:
    if dashed:
        # PIL no dibuja guiones nativos: segmentos cortos.
        length = max(abs(end[0] - start[0]), abs(end[1] - start[1]))
        steps = max(1, length // 14)
        for index in range(0, steps, 2):
            t0 = index / steps
            t1 = min(1.0, (index + 1) / steps)
            p0 = (
                start[0] + (end[0] - start[0]) * t0,
                start[1] + (end[1] - start[1]) * t0,
            )
            p1 = (
                start[0] + (end[0] - start[0]) * t1,
                start[1] + (end[1] - start[1]) * t1,
            )
            draw.line([p0, p1], fill=color, width=width)
    else:
        draw.line([start, end], fill=color, width=width)
    import math

    angle = math.atan2(end[1] - start[1], end[0] - start[0])
    size = 14
    left = (
        end[0] - size * math.cos(angle - math.pi / 7),
        end[1] - size * math.sin(angle - math.pi / 7),
    )
    right = (
        end[0] - size * math.cos(angle + math.pi / 7),
        end[1] - size * math.sin(angle + math.pi / 7),
    )
    draw.polygon([end, left, right], fill=color)


def build_diagram() -> None:
    width, height = 1800, 1200
    image = Image.new("RGB", (width, height), LIGHT)
    draw = ImageDraw.Draw(image)

    title = _pil_font(FONT_BOLD, 38)
    subtitle = _pil_font(FONT_REGULAR, 20)
    small = _pil_font(FONT_REGULAR, 16)

    draw.text((60, 38), "TAMV MSR — Ledger híbrido de evidencia TTS", font=title, fill=NAVY)
    draw.text(
        (60, 88),
        "Dos ramas, árbol Merkle, compromiso híbrido y umbral de firmas Ed25519. Piloto local; no es consenso distribuido.",
        font=subtitle,
        fill=SLATE,
    )

    # Fila superior: evidencia -> rama A -> cadena A.
    _box(
        draw,
        (60, 150, 400, 330),
        "Registro de evidencia TTS",
        [
            "decision: ALLOW / DENY",
            "requestId, actorId, timestamp",
            "textHash: SHA-256 del texto",
            "fftPeakBin, quarantine",
            "SIN texto, audio ni transcripción",
        ],
        BLUE_BG,
        TEAL,
    )
    _box(
        draw,
        (470, 150, 810, 330),
        "Rama A — payload canónico",
        [
            "JSON canónico restringido",
            "solo metadatos + hash",
            "índice, longitud y conteo final",
            "nunca el texto en claro",
        ],
        GREEN_BG,
        TEAL,
    )
    _box(
        draw,
        (880, 150, 1210, 330),
        "Cadena A (md_a)",
        [
            "SHA-256 encadenado",
            "etiqueta de dominio A",
            "compromete el payload",
        ],
        GREEN_BG,
        TEAL,
    )

    # Rama B.
    _box(
        draw,
        (470, 400, 810, 580),
        "Rama B — estado y política",
        [
            "policy: isabella-tts-gate:v1",
            "rules_source: owner-confirmed",
            "asset_capability: NONE",
            "retention: PENDING_OWNER_DECISION",
            "voice / TIME UP: PENDING",
        ],
        AMBER_BG,
        GOLD,
    )
    _box(
        draw,
        (880, 400, 1210, 580),
        "Cadena B (md_b)",
        [
            "SHA-256 encadenado",
            "etiqueta de dominio B",
            "compromete la gobernanza",
        ],
        AMBER_BG,
        GOLD,
    )

    # Árbol Merkle.
    _box(
        draw,
        (470, 650, 1210, 900),
        "Árbol Merkle del payload",
        [],
        WHITE,
        NAVY,
    )
    leaf_font = _pil_font(FONT_MONO, 15)
    leaves = ["L0", "L1", "L2", "L3"]
    for index, label in enumerate(leaves):
        lx = 520 + index * 150
        draw.rounded_rectangle((lx, 835, lx + 100, 880), radius=10, fill=GREEN_BG, outline=TEAL, width=2)
        draw.text((lx + 28, 844), label, font=leaf_font, fill=NAVY)
    for index in range(2):
        nx = 620 + index * 300
        draw.rounded_rectangle((nx, 755, nx + 120, 800), radius=10, fill=BLUE_BG, outline=NAVY, width=2)
        draw.text((nx + 30, 764), f"N{index}", font=leaf_font, fill=NAVY)
    draw.rounded_rectangle((800, 690, 940, 735), radius=10, fill=NAVY, outline=NAVY, width=2)
    draw.text((824, 699), "ROOT", font=leaf_font, fill=WHITE)
    draw.line([(670, 755), (620, 835)], fill=TEAL, width=2)
    draw.line([(720, 755), (720, 835)], fill=TEAL, width=2)
    draw.line([(970, 755), (920, 835)], fill=TEAL, width=2)
    draw.line([(1020, 755), (1020, 835)], fill=TEAL, width=2)
    draw.line([(680, 735), (870, 755)], fill=NAVY, width=2)
    draw.line([(980, 735), (870, 755)], fill=NAVY, width=2)

    # Compromiso híbrido.
    _box(
        draw,
        (60, 650, 400, 900),
        "Compromiso híbrido",
        [
            "H = SHA-256(",
            "  TAG_BIND || md_a || md_b ||",
            "  merkle_root || prev_hash ||",
            "  índice || timestamp_ms",
            ")",
            "firma = Ed25519(TAG_SIG || H)",
        ],
        WHITE,
        NAVY,
        body_size=16,
    )
    draw.text((80, 850), "prev_hash enlaza el bloque anterior", font=small, fill=SLATE)

    # Firmas y bloque.
    _box(
        draw,
        (1290, 150, 1740, 480),
        "Firmas Ed25519 y umbral",
        [
            "validadores autorizados V1..Vn",
            "cada firma cubre TAG_SIG || hybrid_hash",
            "cuenta solo firma válida, distinta y autorizada",
            "firma repetida cuenta una vez",
            "firmante ajeno no cuenta",
            "",
            "≥ t firmas válidas → ACEPTA",
            "< t firmas válidas → RECHAZA (fail-closed)",
        ],
        BLUE_BG,
        TEAL,
    )
    draw.rounded_rectangle((1310, 430, 1720, 465), radius=10, fill=RED_BG, outline=RED, width=2)
    draw.text((1330, 436), "Sin t firmas no hay bloque: no se simula éxito", font=small, fill=RED)

    _box(
        draw,
        (1290, 520, 1740, 780),
        "Bloque N",
        [
            "index, timestamp_ms, prev_hash",
            "payload[] (rama A)",
            "state[] (rama B)",
            "merkle_root, md_a, md_b, hybrid_hash",
            "signatures{pubkey: Ed25519}",
            "",
            "El siguiente bloque usa hybrid_hash como prev_hash",
        ],
        GRAY_BG,
        NAVY,
    )

    # Flechas principales.
    _arrow(draw, (400, 240), (470, 240))
    _arrow(draw, (810, 240), (880, 240))
    _arrow(draw, (810, 490), (880, 490))
    _arrow(draw, (1045, 330), (1045, 400), dashed=True)
    _arrow(draw, (330, 650), (330, 580), color=TEAL)
    _arrow(draw, (400, 700), (470, 760), color=TEAL)
    _arrow(draw, (1045, 580), (1045, 650), color=GOLD)
    _arrow(draw, (870, 650), (870, 735), color=NAVY)
    _arrow(draw, (1210, 780), (1290, 620), color=NAVY)

    # Banda inferior: inclusión y rechazo.
    draw.rounded_rectangle((60, 950, 1740, 1130), radius=18, fill=WHITE, outline=SLATE, width=2)
    draw.text((85, 968), "Flujo de verificación", font=_pil_font(FONT_BOLD, 22), fill=NAVY)
    steps = [
        ("1", "Recomputar payload canónico", "mismos bytes, mismo hash"),
        ("2", "Verificar Merkle", "prueba de inclusión contra merkle_root"),
        ("3", "Recomputar md_a, md_b y H", "índice, timestamp y prev_hash"),
        ("4", "Verificar firmas", "≥ t válidas, distintas y autorizadas"),
        ("5", "Aceptar o rechazar", "si falta una firma, rechazo fail-closed"),
    ]
    for index, (number, heading, detail) in enumerate(steps):
        x = 95 + index * 325
        draw.ellipse((x, 1010, x + 36, 1046), fill=TEAL, outline=TEAL)
        draw.text((x + 10, 1017), number, font=_pil_font(FONT_BOLD, 18), fill=WHITE)
        draw.text((x + 48, 1008), heading, font=_pil_font(FONT_BOLD, 16), fill=NAVY)
        for line_index, line in enumerate(_wrap_pil(draw, detail, small, 260)):
            draw.text((x + 48, 1032 + line_index * 20), line, font=small, fill=SLATE)
        if index < len(steps) - 1:
            _arrow(draw, (x + 305, 1028), (x + 320, 1028), color=TEAL, width=3)

    draw.text(
        (60, 1160),
        "Leyenda: verde = payload/rama A; ámbar = política/rama B; azul = validación; rojo = rechazo. "
        "Una prueba Merkle demuestra inclusión, no verdad, licitud ni autorización.",
        font=small,
        fill=SLATE,
    )
    draw.text(
        (60, 1180),
        "Documento de piloto local. Sin consenso distribuido, sin custodia de claves, sin auditoría externa y sin valor real.",
        font=small,
        fill=RED,
    )

    OUT.mkdir(parents=True, exist_ok=True)
    image.save(PNG, format="PNG", optimize=True)
    print(f"PNG: {PNG}")


class PDFBuilder:
    def __init__(self, path: Path, diagram: Path) -> None:
        self.doc = fitz.open()
        self.path = path
        self.diagram = diagram
        self.margin = 47
        self.width = 595
        self.height = 842
        self.bottom = 790
        self.content_width = self.width - 2 * self.margin
        self.page = None
        self.y = 0
        self._body_font = fitz.Font(fontfile=FONT_REGULAR) if FONT_REGULAR else fitz.Font("helv")
        self._bold_font = fitz.Font(fontfile=FONT_BOLD) if FONT_BOLD else fitz.Font("hebo")
        self._mono_font = fitz.Font(fontfile=FONT_MONO) if FONT_MONO else fitz.Font("cour")
        self._new_page()

    def _font(self, kind: str):
        return {
            "body": self._body_font,
            "bold": self._bold_font,
            "mono": self._mono_font,
        }[kind]

    def _new_page(self) -> None:
        self.page = self.doc.new_page(width=self.width, height=self.height)
        self.y = 58

    def page_break(self) -> None:
        self._new_page()

    def _ensure(self, height: float) -> None:
        if self.y + height > self.bottom:
            self._new_page()

    def text(
        self,
        point: tuple[float, float],
        value: str,
        kind: str = "body",
        size: float = 10,
        color: tuple[int, int, int] = NAVY,
    ) -> None:
        _draw_text(self.page, point, value, self._font(kind), size, color)

    def _write_line(
        self,
        value: str,
        kind: str = "body",
        size: float = 10,
        color: tuple[int, int, int] = NAVY,
        x: float | None = None,
        leading: float | None = None,
    ) -> None:
        self._ensure(size * 1.5)
        self.text(
            (x if x is not None else self.margin, self.y + size),
            value,
            kind=kind,
            size=size,
            color=color,
        )
        self.y += leading if leading is not None else size * 1.45

    def _wrap(self, value: str, kind: str, size: float, width: float) -> list[str]:
        font = self._font(kind)
        words = value.split()
        lines: list[str] = []
        current = ""
        for word in words:
            candidate = word if not current else current + " " + word
            if font.text_length(candidate, fontsize=size) <= width:
                current = candidate
            else:
                if current:
                    lines.append(current)
                current = word
        if current:
            lines.append(current)
        return lines or [""]

    def paragraph(
        self,
        value: str,
        size: float = 10,
        color: tuple[int, int, int] = NAVY,
        indent: float = 0,
        leading: float | None = None,
    ) -> None:
        for line in self._wrap(value, "body", size, self.content_width - indent):
            self._write_line(line, size=size, color=color, x=self.margin + indent, leading=leading)

    def bullet(self, value: str, size: float = 10) -> None:
        self._ensure(size * 1.5)
        self.text((self.margin + 2, self.y + size), "•", size=size, color=TEAL)
        for line in self._wrap(value, "body", size, self.content_width - 16):
            self._write_line(line, size=size, x=self.margin + 14)

    def heading(self, value: str, level: int = 1) -> None:
        size = {1: 18, 2: 13, 3: 11}[level]
        self._ensure(size * 2.6)
        self.y += 4 if level > 1 else 10
        if level == 1:
            self.page.draw_line(
                (self.margin, self.y + 2),
                (self.width - self.margin, self.y + 2),
                color=_fc(TEAL),
                width=1.5,
            )
            self.y += 6
        self._write_line(value, kind="bold", size=size, color=NAVY, leading=size * 1.8)
        self.y += 2

    def code(self, value: str, size: float = 7.2) -> None:
        lines: list[str] = []
        for raw in value.rstrip("\n").splitlines():
            if not raw:
                lines.append("")
                continue
            max_chars = max(20, int((self.content_width - 16) / (size * 0.6)))
            lines.extend(textwrap.wrap(raw, width=max_chars, replace_whitespace=False) or [""])
        line_height = size * 1.25
        index = 0
        while index < len(lines):
            available = self.bottom - self.y - 4
            max_lines = int((available - 12) / line_height)
            if max_lines < 2:
                self._new_page()
                continue
            chunk = lines[index : index + max_lines]
            height = len(chunk) * line_height + 12
            self.page.draw_rect(
                fitz.Rect(self.margin, self.y, self.width - self.margin, self.y + height),
                color=_fc(GRAY_BG),
                fill=_fc(GRAY_BG),
                width=0.5,
            )
            baseline = self.y + 8 + size
            for line in chunk:
                self.text((self.margin + 6, baseline), line, kind="mono", size=size, color=NAVY)
                baseline += line_height
            self.y += height + 4
            index += len(chunk)
            if index < len(lines):
                self._new_page()

    def table(self, headers: list[str], rows: list[list[str]], widths: list[float], size: float = 8) -> None:
        total = sum(widths)
        widths = [width * self.content_width / total for width in widths]
        header_lines = [self._wrap(header, "bold", size, width - 8) for header, width in zip(headers, widths)]
        row_lines = [[self._wrap(cell, "body", size, width - 8) for cell, width in zip(row, widths)] for row in rows]
        header_height = max(len(lines) for lines in header_lines) * size * 1.3 + 8
        row_heights = [max(len(lines) for lines in cells) * size * 1.3 + 8 for cells in row_lines]
        total_height = header_height + sum(row_heights)
        self._ensure(total_height + 4)
        x0 = self.margin
        top = self.y
        self.page.draw_rect(
            fitz.Rect(x0, top, self.width - self.margin, top + total_height),
            color=_fc(SLATE),
            fill=_fc(WHITE),
            width=0.7,
        )
        # Header.
        self.page.draw_rect(
            fitz.Rect(x0, top, self.width - self.margin, top + header_height),
            color=_fc(TEAL),
            fill=_fc(BLUE_BG),
            width=0.7,
        )
        x = x0
        for lines, width in zip(header_lines, widths):
            self.page.draw_line((x, top), (x, top + total_height), color=_fc(SLATE), width=0.4)
            baseline = top + 6 + size
            for line in lines:
                self.text((x + 4, baseline), line, kind="bold", size=size, color=NAVY)
                baseline += size * 1.3
            x += width
        self.page.draw_line((x, top), (x, top + total_height), color=_fc(SLATE), width=0.4)
        # Rows.
        y = top + header_height
        for cells, height in zip(row_lines, row_heights):
            self.page.draw_line((x0, y), (self.width - self.margin, y), color=_fc(SLATE), width=0.4)
            x = x0
            for lines, width in zip(cells, widths):
                baseline = y + 6 + size
                for line in lines:
                    self.text((x + 4, baseline), line, size=size, color=NAVY)
                    baseline += size * 1.3
                x += width
            y += height
        self.page.draw_line((x0, y), (self.width - self.margin, y), color=_fc(SLATE), width=0.7)
        self.y = y + 6

    def image(self, path: Path, caption: str | None = None, max_height: float = 330) -> None:
        with Image.open(path) as image:
            width, height = image.size
        ratio = height / width
        draw_width = self.content_width
        draw_height = draw_width * ratio
        if draw_height > max_height:
            draw_height = max_height
            draw_width = draw_height / ratio
        self._ensure(draw_height + (20 if caption else 4))
        x = self.margin + (self.content_width - draw_width) / 2
        rect = fitz.Rect(x, self.y, x + draw_width, self.y + draw_height)
        self.page.insert_image(rect, filename=str(path))
        self.y += draw_height + 4
        if caption:
            self._write_line(caption, size=8, color=SLATE, leading=10)
        self.y += 4

    def save(self) -> None:
        for index, page in enumerate(self.doc):
            _draw_text(
                page,
                (self.margin, 820),
                "TAMV MSR · Ledger híbrido de evidencia TTS · borrador técnico",
                self._body_font,
                7,
                SLATE,
            )
            _draw_text(
                page,
                (self.width - self.margin - 18, 820),
                str(index + 1),
                self._body_font,
                7,
                SLATE,
            )
        self.doc.set_metadata(
            {
                "title": "TAMV MSR e Isabella Cero — Ledger híbrido de evidencia TTS",
                "author": "TAMV Online Network",
                "subject": "Piloto local de doble rama, Merkle y umbral Ed25519",
                "keywords": "TAMV, MSR, TTS, Ed25519, Merkle, evidencia, piloto",
            }
        )
        self.doc.save(str(self.path), garbage=4, deflate=True)
        self.doc.close()
        print(f"PDF: {self.path}")


def _measurement_summary() -> dict[str, Any]:
    if not MEASUREMENTS.exists():
        return {}
    with MEASUREMENTS.open(encoding="utf-8") as handle:
        return json.load(handle)


def build_pdf() -> None:
    measurement = _measurement_summary()
    results = measurement.get("results", {})
    environment = measurement.get("environment", {})
    parameters = measurement.get("parameters", {})

    pdf = PDFBuilder(PDF, PNG)

    # Portada.
    pdf.page.draw_rect(fitz.Rect(0, 0, 595, 150), color=_fc(NAVY), fill=_fc(NAVY), width=0)
    pdf.text((47, 62), "TAMV MSR e Isabella Cero", kind="bold", size=22, color=WHITE)
    pdf.text((47, 92), "Ledger híbrido de evidencia TTS", kind="bold", size=28, color=WHITE)
    pdf.text((47, 124), "Documento técnico final · corte 2026-12-05", size=11, color=(219, 234, 254))
    pdf.y = 185
    pdf.paragraph(
        "Este documento reúne el posicionamiento, la arquitectura, la revisión de gobernanza, "
        "el análisis del congelamiento preventivo, el contrato del módulo TTS, el registro híbrido "
        "de evidencia, las pruebas ejecutadas, el Dockerfile y el código completo del piloto.",
        size=11,
    )
    pdf.y += 8
    pdf.page.draw_rect(fitz.Rect(47, pdf.y, 548, pdf.y + 74), color=_fc(RED), fill=_fc(RED_BG), width=1.2)
    pdf._write_line("Estado: borrador técnico para revisión.", kind="bold", size=12, color=RED, x=60)
    pdf.paragraph(
        "No es un reporte de resultados de piloto, no es producción, no ha sido auditado "
        "externamente y no debe usarse con valor real. Las cifras de rendimiento son de una "
        "sola ejecución en un solo equipo.",
        size=9.5,
        color=NAVY,
        indent=13,
    )
    pdf.y += 10
    pdf.table(
        ["Elemento", "Estado en este corte"],
        [
            ["Código del ledger híbrido", "Implementado y probado localmente (48 pruebas)."],
            ["Diagrama de flujo", "PNG separado y página de este PDF."],
            ["Prueba de estrés", "Ejecutada con 60 bloques × 50 registros; resultados abajo."],
            ["Docker", "Dockerfile incluido; no construido en este entorno."],
            ["Consenso, HSM, anclaje externo, auditoría", "Ausentes; no se reclaman."],
            ["Motor TTS, voz, TIME UP", "Fuera de este módulo; pendientes del titular."],
        ],
        widths=[2.2, 5.2],
        size=8.5,
    )
    pdf.y += 12
    pdf.heading("Resultados medidos en esta ejecución", 2)
    pdf.table(
        ["Medida", "Resultado"],
        [
            ["Registros anclados", f"{results.get('records', '—')}"],
            ["Bloques", f"{results.get('blocks_created', '—')}"],
            ["Tiempo total", f"{results.get('elapsed_seconds', '—')} s"],
            ["Registros por segundo", f"{results.get('records_per_second', '—')}"],
            ["Latencia media por bloque", f"{results.get('block_latency_ms', {}).get('mean', '—')} ms"],
            ["Verificación completa de la cadena", f"{results.get('chain_verify_seconds', '—')} s"],
            ["Manipulaciones detectadas", f"{results.get('tamper_detected', '—')}/{results.get('tamper_total', '—')}"],
        ],
        widths=[3.2, 2.2],
        size=8.5,
    )
    pdf.paragraph(
        "Medición local, una sola ejecución, registros sintéticos. No representa una red distribuida, "
        "no mide consenso ni disponibilidad y no acredita producción.",
        size=8,
        color=SLATE,
    )

    pdf.page_break()
    pdf.heading("1. Resumen ejecutivo")
    pdf.paragraph(
        "TAMV MSR se plantea como una red permissioned, multiactor y auditable para trazabilidad "
        "y para el mercado ALAMEXA. Su eje declarado no es la velocidad ni el market cap, sino la "
        "seguridad operacional: que lo registrado sea verificable, auditable y reparable sin borrar "
        "la historia. Este documento separa esa visión de lo que el repositorio realmente contiene."
    )
    pdf.paragraph(
        "En este corte se implementó un módulo Python independiente para anclar evidencia del TTS: "
        "una rama A con el payload canónico de cada registro (solo metadatos y el hash del texto), "
        "una rama B con la política vigente y la fuente declarada de las reglas, un árbol Merkle "
        "SHA-256, un compromiso híbrido y firmas Ed25519 con umbral t-de-n. El módulo incluye "
        "export/import JSON verificable, CLI, pruebas, Dockerfile y este documento."
    )
    pdf.paragraph(
        "Lo que no existe: consenso distribuido, resolución de bifurcaciones, custodia de claves, "
        "HSM, rotación o revocación, testigos independientes, anclaje externo, auditoría criptográfica "
        "externa, motor TTS, parámetros de voz, umbrales TIME UP y decisión de retención. Tampoco "
        "existe un piloto real medido. Este módulo no cambia el marcador de readiness del repositorio."
    )
    pdf.bullet("El registro no guarda texto en claro: solo el hash SHA-256 y metadatos acotados.")
    pdf.bullet("Un bloque se rechaza si no alcanza t firmas válidas, distintas y autorizadas.")
    pdf.bullet("La prueba Merkle demuestra inclusión en el conjunto comprometido; no prueba verdad ni licitud.")
    pdf.bullet("La política owner-confirmed es una declaración del titular, no una verificación independiente.")

    pdf.heading("2. Posicionamiento y arquitectura")
    pdf.paragraph(
        "La arquitectura objetivo se organiza en capas débilmente acopladas: identidad (DID/VC, "
        "datos fuera de la cadena), gobernanza (reglas versionadas), economía (trueque P2P, "
        "marketplace, reparto de ingresos, DeFi comunitario) y ejecución (motor de políticas y "
        "orquestación de riesgo). La capa diferencial declarada incluye ADN TAMV cifrado, "
        "tamvcrumbs, Firma/Huella Enterprise TAMV y guardianía multiagente coordinada por EOCT."
    )
    pdf.paragraph(
        "Eso es diseño y aspiración. La tabla siguiente distingue la capacidad real de este corte. "
        "No se presenta una comparación de consenso ni de energía porque el borrador original tenía "
        "cifras contradictorias y ninguna medición propia; repetirlas sería inflar el estado."
    )
    pdf.table(
        ["Capacidad", "Estado real en este corte"],
        [
            ["Red permissioned multiactor", "Objetivo de diseño; no desplegada."],
            ["Consenso BFT + EOCT", "No implementado en este repositorio."],
            ["DID/VC e ID-NVIDA", "Parcial en el piloto tamv-msr; fuera de este módulo TTS."],
            ["PQC (ML-DSA-65)", "Presente en el piloto tamv-msr; este ledger usa Ed25519."],
            ["Anclaje EVM / Polygon", "No implementado."],
            ["Ledger híbrido TTS", "Implementado localmente, con pruebas y export JSON."],
            ["Auditoría criptográfica externa", "Ausente."],
            ["Piloto real con KPIs", "No ejecutado; no hay resultados que reportar."],
        ],
        widths=[2.4, 5.0],
        size=8.5,
    )

    pdf.heading("3. Métricas y componentes")
    pdf.paragraph(
        "Las métricas de la visión MSR siguen siendo propuestas o metas. No se midieron en un piloto "
        "real y no deben leerse como resultados. La única medición de este documento es el rendimiento "
        "local del ledger híbrido, con registros sintéticos."
    )
    pdf.table(
        ["Componente", "Métrica propuesta", "Meta / estado"],
        [
            ["Consenso BFT", "Nakamoto coefficient mínimo; diversidad de actores", "Definir antes de un piloto; no medido."],
            ["Tamvcrumbs", "Cobertura; tasa de falsos positivos", "Por definir; no medido."],
            ["Guardianía", "% fraude detectado; tiempo de detección a retención", "Por definir; no medido."],
            ["Contratos críticos", "Propiedades verificadas formalmente; auditorías", "Sin auditoría externa en este corte."],
            ["Resiliencia", "Tiempo de recuperación ante falla de validadores", "Por definir; no medido."],
            ["Energía", "Wh por transacción", "Sin fuente unificada; no se reporta."],
            ["Piloto", "Eventos trazados; entregas completas; resolución", "No ejecutado."],
            ["Ledger TTS", "Rendimiento, latencia, verificación, tamper", "Medido localmente; ver §8."],
        ],
        widths=[1.8, 3.2, 2.8],
        size=7.8,
    )

    pdf.heading("4. Revisión de gobernanza")
    pdf.paragraph(
        "La revisión de gobernanza no es un visto bueno. Es una lista de decisiones abiertas que "
        "condicionan cualquier uso real:"
    )
    for item in [
        "Dos modelos sin conciliar: red permissioned con validadores por rol frente a asamblea y referendos comunitarios.",
        "Falta definir quién nombra, remueve y sanciona validadores.",
        "Los vetos entre cuerpos no están especificados; la resistencia a la captura depende de ellos.",
        "Los congelamientos no tienen autoridad acotada, plazo, evidencia mínima ni apelación.",
        "Hay concentración de funciones en TAMV (operador, validador y coordinador); falta separación de funciones.",
        "La guardianía es opaca: modelos, umbrales y marcas deben poder explicarse y auditarse.",
        "Las enmiendas no tienen quórums numéricos ni ruta de emergencia con revisión posterior.",
        "El registro inmutable frente al derecho de borrado exige que solo se guarden hashes; este módulo lo hace, pero no resuelve el resto.",
    ]:
        pdf.bullet(item, size=9.2)
    pdf.paragraph(
        "Modelo recomendado, no ratificado: comité de validadores con cupos por tipo de actor y tope "
        "de poder por entidad; consejo técnico-ético con auditores externos y reportes públicos; "
        "retención en dos pasos (la IA propone, una persona autoriza, con caducidad y apelación); "
        "enmiendas con simulación, consulta, votación, activación escalonada y reversión prevista."
    )

    pdf.heading("5. Conflicto sobre el congelamiento preventivo")
    pdf.paragraph(
        "La regla confirmada por el titular prohíbe retener, congelar o condicionar saldos o bienes "
        "del usuario. El flujo de fraude de MSR prevé congelamiento preventivo. Es un conflicto "
        "abierto, no resuelto por este código."
    )
    pdf.table(
        ["Opción", "Qué se retiene", "Riesgo usuario", "Eficacia antifraude"],
        [
            ["A. Sin retención", "Nada", "Ninguno", "Baja"],
            ["B. Transacción sospechosa", "Solo la transferencia en curso", "Bajo", "Media-alta"],
            ["C. Cuenta o saldo", "Todo el saldo", "Alto", "Alta"],
            ["D. Con consentimiento", "Lo que el usuario acepte", "Bajo", "Media"],
        ],
        widths=[2.2, 2.6, 1.5, 1.5],
        size=8.2,
    )
    pdf.paragraph(
        "La opción recomendada (B) es que el módulo TTS e Isabella no tengan ninguna capacidad sobre "
        "activos y que, en MSR, solo pueda pausarse la transacción sospechosa puntual, nunca el saldo, "
        "con autorización humana, plazo corto, apelación y medición de falsos positivos. La decisión "
        "final es del titular entre A y B. En el código, `retention` queda en "
        "`PENDING_OWNER_DECISION` y `asset_capability` se fuerza a `NONE`."
    )

    pdf.heading("6. Módulo TTS de Isabella Cero")
    pdf.paragraph(
        "Las reglas del módulo TTS son una declaración del titular, etiquetada `owner-confirmed`; no "
        "fueron verificadas de forma independiente. Se declaran las etapas CAPABILITY, AUTHORITY, "
        "EXECUTION, EVIDENCE, LEARNING y PRODUCTION como etapas separadas; la puerta ALLOW es el "
        "producto IDENTITY × AUTHORITY × POLICY × EVIDENCE × SAFETY, donde cualquier factor 0 produce "
        "DENY (fail-closed). La alerta TIME UP se declara al correo organizacional; la marca es "
        "ISABELLA CERO y el eslogan Time To Wake Up."
    )
    pdf.table(
        ["Capa", "Componente", "Función declarada"],
        [
            ["1 Capacidad", "CAPABILITIES", "Declara operaciones sin conceder permiso."],
            ["2 Identidad y autoridad", "GateProvider independiente", "Calcula factores; no acepta factores del solicitante."],
            ["3 Política y seguridad", "allow()", "Producto de factores; cualquier 0 es DENY."],
            ["4 Ejecución de audio", "IsabellaTts", "Tone.js + AnalyserNode FFT; voz del navegador como canal paralelo."],
            ["5 Evidencia y alerta", "Ledger + AlertSink", "Hash del texto, nunca texto en claro; TIME UP vía backend."],
            ["6 Guardianía", "GuardianPort / GuardedGate", "Solo puede bajar SAFETY, nunca autorizar."],
        ],
        widths=[1.6, 2.4, 3.8],
        size=7.8,
    )
    pdf.paragraph(
        "Límites técnicos: speechSynthesis del navegador no entrega audio a un AudioNode; el FFT solo "
        "analiza audio local (Tone.js) salvo que se use un motor TTS que devuelva buffer. Un navegador "
        "no puede enviar correo por sí solo: TIME UP requiere un endpoint backend. Este repositorio "
        "implementa el contrato de evidencia del ledger, no el motor de voz ni el envío de alertas. "
        "Faltan lang, rate, pitch y los umbrales de latencia, saturación y red para TIME UP."
    )

    pdf.heading("7. Registro híbrido de doble rama")
    pdf.paragraph(
        "El registro implementado en `tamv-msr/tts/` es independiente de MSR v2, del nodo `tamv-msr/msr/` "
        "y de Isabella. Cada registro de evidencia se canonicaliza con un subconjunto JSON restringido "
        "(sin flotantes, con claves ordenadas y UTF-8) y se ancla en la rama A. La rama B guarda la "
        "política vigente y la fuente de las reglas. El bloque compromete ambas ramas."
    )
    pdf.image(PNG, "Figura 1. Flujo de dos ramas, árbol Merkle, compromiso híbrido, firmas y rechazo fail-closed.", max_height=330)
    pdf.heading("7.1 Construcción del bloque", 2)
    for step in [
        "Canonicalizar cada EvidenceRecord; descartar cualquier campo no permitido. El payload nunca contiene texto, audio ni transcripción.",
        "Calcular merkle_root = Merkle(payload) con hojas SHA-256(0x00 || valor) y nodos SHA-256(0x01 || izquierda || derecha); el nodo impar asciende sin duplicarse.",
        "Calcular md_a = cadena(payload, TAG_A) y md_b = cadena(state, TAG_B), con índice, longitud y conteo final.",
        "Calcular hybrid_hash = SHA-256(TAG_BIND || md_a || md_b || merkle_root || prev_hash || índice || timestamp_ms).",
        "Firmar TAG_SIG || hybrid_hash con Ed25519. Contar solo firmas válidas, distintas y de validadores autorizados.",
        "Aceptar el bloque si y solo si el número de firmas válidas es >= t. Si falta una, rechazar sin agregar el bloque.",
    ]:
        pdf.bullet(step, size=9.2)
    pdf.heading("7.2 Propiedades y no-propiedades", 2)
    pdf.table(
        ["Propiedad", "Qué demuestra", "Qué no demuestra"],
        [
            ["Hash encadenado", "Integridad de los bytes anclados y enlace con prev_hash.", "Verdad del contenido, licitud o autorización."],
            ["Merkle", "Inclusión de un registro en el conjunto comprometido.", "Que el registro sea correcto o completo."],
            ["Ed25519", "Posesión de la clave que firma el compromiso.", "Identidad legal, custodia de la clave o ausencia de coerción."],
            ["Umbral t-de-n", "Al menos t validadores autorizados firmaron.", "Consenso distribuido, finalidad o resistencia a colusión."],
            ["Rama B", "Política y fuente declarada en el bloque.", "Que la política sea justa, vigente o externamente ratificada."],
            ["Export JSON", "Verificación offline de la cadena exportada.", "Persistencia durable, backup o replicación."],
        ],
        widths=[1.6, 3.0, 3.2],
        size=7.6,
    )
    pdf.paragraph(
        "No hay consenso, resolución de bifurcaciones, rotación/revocación de claves, HSM, testigos "
        "independientes, anclaje externo ni auditoría criptográfica. El operador que controla el proceso "
        "puede reescribir su copia; sin un checkpoint externo no hay detección. La marca de tiempo es "
        "local y no es una fuente de tiempo confiable."
    )

    pdf.heading("8. Pruebas y resultados")
    pdf.paragraph(
        "La suite local tiene 48 pruebas y pasó completa en este corte. Cubre cadena válida, umbral, "
        "firmante ajeno, firma repetida, alteración de payload/estado/firma/hash/cabeza, separación "
        "de dominios, pruebas Merkle pares e impares, export/import, canonicalización y el puente TTS."
    )
    pdf.paragraph("Comando ejecutado (desde `tamv-msr/tts`):")
    pdf.code(
        "python -m tts_ledger stress --blocks 60 --items 50 \\\n"
        "  --validators 5 --threshold 3 --tamper 50 --json \\\n"
        "  --out ../../docs/specs/tts-hybrid-ledger/measurements.json"
    )
    pdf.table(
        ["Medida", "Resultado de esta ejecución"],
        [
            ["Registros anclados", str(results.get("records", "—"))],
            ["Bloques creados", str(results.get("blocks_created", "—"))],
            ["Tiempo total", f"{results.get('elapsed_seconds', '—')} s"],
            ["Registros por segundo", f"{results.get('records_per_second', '—')}"],
            ["Latencia media por bloque", f"{results.get('block_latency_ms', {}).get('mean', '—')} ms"],
            ["Latencia p95", f"{results.get('block_latency_ms', {}).get('p95', '—')} ms"],
            ["Latencia máxima", f"{results.get('block_latency_ms', {}).get('max', '—')} ms"],
            ["Verificación completa", f"{results.get('chain_verify_seconds', '—')} s"],
            ["Manipulaciones detectadas", f"{results.get('tamper_detected', '—')}/{results.get('tamper_total', '—')}"],
            ["Rechazo con menos de t firmas", str(results.get("threshold_rejected_below_t", "—"))],
            ["Firmante ajeno rechazado", str(results.get("outsider_rejected", "—"))],
            ["Firma repetida cuenta una vez", str(results.get("duplicate_signer_counts_once", "—"))],
            ["Prueba Merkle válida", str(results.get("merkle_proof_valid", "—"))],
            ["Prueba Merkle alterada rechazada", str(results.get("merkle_tamper_rejected", "—"))],
        ],
        widths=[3.3, 2.3],
        size=8.2,
    )
    pdf.paragraph(
        "El borrador anterior reportaba 0,06 s, 53 800 registros/s, 0,62 ms de latencia media y 0,03 s "
        "de verificación. Esas cifras no se reprodujeron en este equipo. La diferencia es esperable "
        "entre máquinas y ejecuciones; este documento reporta la medición real de este corte y no "
        "copia la cifra anterior. Entorno: Python "
        f"{environment.get('python', '—')}, {environment.get('platform', '—')}, "
        f"{environment.get('machine', '—')}, {environment.get('processor', '—')}, "
        f"{environment.get('cpu_count', '—')} CPUs. Parámetros: {parameters}."
    )
    pdf.paragraph(
        "Los registros son sintéticos; no se midió consenso, replicación, latencia entre nodos ni "
        "disponibilidad. Una sola ejecución en un solo equipo no es un benchmark de red distribuida."
    )

    pdf.heading("9. Docker")
    pdf.paragraph(
        "Se entrega un Dockerfile multi-stage sobre python:3.12-slim, requirements.txt, "
        ".dockerignore y README. La etapa de runtime usa el usuario sin privilegios `ttsledger` "
        "(uid 10001). La etapa `test` instala pytest y ejecuta la suite durante el build."
    )
    pdf.code(
        "docker build -t tts-ledger .\n"
        "docker run --rm tts-ledger\n"
        "docker build --target test -t tts-ledger-test .\n"
        "docker run --rm tts-ledger-test"
    )
    pdf.paragraph(
        "En este entorno Docker no estaba instalado, por lo que la imagen no se construyó ni se ejecutó. "
        "El código Python sí se probó localmente. El Dockerfile queda como artefacto no verificado y "
        "no se presenta como contenedor probado."
    )

    pdf.heading("10. Limitaciones y pasos siguientes")
    for item in [
        "Consenso, resolución de bifurcaciones, rotación y revocación de claves y custodia (HSM) siguen sin definir.",
        "Se requiere una auditoría criptográfica externa antes de usar este registro con valor real.",
        "No hay persistencia durable, backup, replicación ni testigos independientes; el export manual no los sustituye.",
        "No hay anclaje externo ni EVM; la cabeza de la cadena vive en memoria y en el export.",
        "Faltan lang, rate, pitch y umbrales TIME UP; el motor TTS y el AlertSink real no están implementados aquí.",
        "La decisión de retención A/B sigue pendiente del titular.",
        "Los documentos ALAMEXAOFICIAL y ALAMEXA2 solo se mencionan por enlace; no se leyeron.",
        "No existen resultados de piloto: cualquier KPI debe medirse, no inventarse.",
        "El Dockerfile no se construyó en este entorno.",
    ]:
        pdf.bullet(item, size=9.4)
    pdf.paragraph(
        "Orden recomendado: (1) decidir custodia y ceremonia de claves; (2) definir persistencia y "
        "checkpoints externos; (3) fijar parámetros de voz y TIME UP; (4) resolver retención A/B; "
        "(5) someter el diseño a auditoría criptográfica y de gobernanza; (6) solo entonces ejecutar "
        "un piloto con métricas reales."
    )

    pdf.page_break()
    pdf.heading("Anexo A. Código completo")
    pdf.paragraph(
        "Se incluye el código del paquete `tts_ledger/`, el Dockerfile y los requirements. "
        "Las pruebas completas están en `tamv-msr/tts/tests/` y se ejecutan con `python -m pytest -q`."
    )
    files = [
        ROOT / "tamv-msr" / "tts" / "tts_ledger" / "__init__.py",
        ROOT / "tamv-msr" / "tts" / "tts_ledger" / "canonical.py",
        ROOT / "tamv-msr" / "tts" / "tts_ledger" / "merkle.py",
        ROOT / "tamv-msr" / "tts" / "tts_ledger" / "chain.py",
        ROOT / "tamv-msr" / "tts" / "tts_ledger" / "bridge.py",
        ROOT / "tamv-msr" / "tts" / "tts_ledger" / "stress.py",
        ROOT / "tamv-msr" / "tts" / "tts_ledger" / "cli.py",
        ROOT / "tamv-msr" / "tts" / "tts_ledger" / "__main__.py",
        ROOT / "tamv-msr" / "tts" / "Dockerfile",
        ROOT / "tamv-msr" / "tts" / "requirements.txt",
    ]
    for path in files:
        if not path.exists():
            continue
        pdf.heading(f"A.1 {path.relative_to(ROOT).as_posix()}", 3)
        pdf.code(path.read_text(encoding="utf-8"), size=6.8)

    pdf.heading("Anexo B. Comandos y verificación")
    pdf.code(
        "cd tamv-msr/tts\n"
        "python -m pytest -q\n"
        "python -m tts_ledger demo --out demo-bundle.json\n"
        "python -m tts_ledger verify demo-bundle.json\n"
        "python -m tts_ledger prove demo-bundle.json --block 0 --item 0 --verify\n"
        "python -m tts_ledger stress --blocks 60 --items 50 \\\n"
        "  --validators 5 --threshold 3 --tamper 50 --json"
    )
    pdf.paragraph(
        "El comando `verify` recompone la cadena exportada y comprueba firmas y umbral. `prove` "
        "genera una prueba de inclusión Merkle; con `--verify` la valida antes de imprimirla."
    )

    pdf.save()


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    if not MEASUREMENTS.exists():
        raise SystemExit(
            "Falta measurements.json. Ejecuta primero: python -m tts_ledger stress ... --out ..."
        )
    build_diagram()
    build_pdf()


if __name__ == "__main__":
    main()
