"""Marks where the printer cuts the business cards: 3 mm inside each page of the PDF of the business card.

Usage: python3 trim.py <output folder>/pdf. Needs pypdf.
"""
import sys
from pathlib import Path

from pypdf import PdfReader, PdfWriter
from pypdf.generic import RectangleObject

BLEED = 3 * 72 / 25.4  # 3 mm in points

for path in Path(sys.argv[1]).glob('carte*.pdf'):
    writer = PdfWriter(clone_from=PdfReader(path))
    for page in writer.pages:
        page.bleedbox = page.mediabox
        page.trimbox = RectangleObject((BLEED, BLEED, float(page.mediabox.width) - BLEED, float(page.mediabox.height) - BLEED))
    writer.write(path)
