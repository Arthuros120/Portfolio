"""Brand kit of the portfolio: composes the visuals from the shapes of the boat scene.

Usage: python3 build.py <chewy.woff2> <figtree-500.woff2> <output folder>, then node render.cjs <output folder>.
Needs fonttools, brotli, pyyaml and segno (QR code). Texts are written as outlines, so the SVG files need no font installed.
The drawings (boat, sailor, lighthouse, buoy) are copied from assets/illustrations.
"""
import json
import math
import os
import random
import re
import shutil
import sys
from html import escape
from pathlib import Path

import segno
import yaml
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

CHEWY, FIGTREE = TTFont(sys.argv[1]), TTFont(sys.argv[2])  # titles; contact lines of the business card
OUT = Path(sys.argv[3])
CONTENT = Path(__file__).parents[2] / 'content'

# What render.cjs drew from earlier shapes goes: a card printed with the phone number must not be left beside new files.
for stale in ('png', 'pdf', 'apercus'):
    shutil.rmtree(OUT / stale, ignore_errors=True)

DAY = dict(
    sky=('#f9fcff', '#f0f8ff', '#dcf0ff'), cloud='#e3f1fd', far='#bdd1e3', near='#97b0c9', bird='#62748e',
    ink='#0f172b', soft='#0069a8', body='#314158', sail='#00a6f4', jib='#9dd4fc', port='#b1ddfd', hatch='#0f172b',
    tower='#506177', ring='#ffffff', buoy='#ffffff', buoyTop='#cad5e2', foam=1, streak=1,
    sea=(('#d8eefe', '#e6f4ff'), ('#c7e6fe', '#d8eefe'), ('#b3defd', '#c9e7fe'), ('#9fd5fc', '#b7dffd'), ('#88cbfb', '#5fbbf8')))
NIGHT = dict(
    sky=('#101b30', '#122138', '#152b45'), cloud='#1a2f4b', far='#22364f', near='#35506e', bird='#90a1b9',
    ink='#ffffff', soft='#9dd4fc', body='#e2e8f0', sail='#00bcff', jib='#1d638d', port='#00bcff', hatch='#ffffff',
    tower='#cad5e2', ring='#45556c', buoy='#0f172b', buoyTop='#45556c', foam=.45, streak=.5,
    sea=(('#162e48', '#14263f'), ('#183a58', '#162f4a'), ('#1b486a', '#183a58'), ('#1c567c', '#1a4466'), ('#1e6593', '#1c4f75')))
LIGHT = '#ffc233'
POOL = '#ffe9b3'  # the same light, spread: pale enough for a QR code


def text(string, pos_x, pos_y, size, fill, anchor='start', font=CHEWY):
    """Writes a line as one outlined path, in Chewy unless told otherwise; pos_y is the baseline."""
    glyphs, characters, metrics = font.getGlyphSet(), font.getBestCmap(), font['hmtx']
    scale, cursor = size / font['head'].unitsPerEm, 0
    pen = SVGPathPen(glyphs, ntos=lambda number: f'{number:.2f}'.rstrip('0').rstrip('.') if font is FIGTREE else f'{number:.1f}'.rstrip('0').rstrip('.'))
    names = [characters[ord(letter)] for letter in string]
    width = sum(metrics[glyph][0] for glyph in names) * scale
    pos_x -= {'start': 0, 'middle': width / 2, 'end': width}[anchor]
    for name in names:
        glyphs[name].draw(TransformPen(pen, (scale, 0, 0, -scale, pos_x + cursor, pos_y)))
        cursor += metrics[name][0] * scale
    return f'<path d="{pen.getCommands()}" fill="{fill}"/>'


def fitted(string, pos_x, pos_y, sizes, room, fill):
    """Writes a line at the largest size that fits the room, from the usual one down to the floor; below it, stops."""
    if not string:
        return ''
    usual, floor = sizes
    characters, metrics = CHEWY.getBestCmap(), CHEWY['hmtx']
    width = sum(metrics[characters[ord(letter)]][0] for letter in string) / CHEWY['head'].unitsPerEm
    size = min(usual, room / width)
    if size < floor:
        sys.exit(f'"{string}" does not fit its place in the sharing image: shorten it in content/projects.yaml')
    return text(string, pos_x, pos_y, size, fill)


def boat(theme, pos_x, pos_y, scale=1, sailor=True, tilt=0):
    """The scene's sailing boat; Arthur stands at the stern with his cap."""
    man = f'''<g transform="translate(-35 -13) scale(.86)"><path d="M-1.9 -.9V-7M1.9 -.9V-7" fill="none" stroke="{theme['ink']}" stroke-width="2.7" stroke-linecap="round"/><path fill="{theme['body']}" d="M-5.1 -6.4L-4.3 -18.2Q-4 -21.6 0 -21.6Q4 -21.6 4.3 -18.2L5.1 -6.4Z"/><circle cy="-26" r="4.3" fill="{theme['ink']}"/><path d="M-4.7 -26.9A4.7 4.7 0 0 1 4.7 -26.9Z" fill="{theme['sail']}"/><path d="M3.6 -26.7L7.3 -26.1" stroke="{theme['sail']}" stroke-width="1.7" stroke-linecap="round"/></g>''' if sailor else ''
    return f'''<g transform="translate({pos_x} {pos_y}) rotate({tilt}) scale({scale})"><path d="M2 -131L2 -43.5L-44 -41.5C-37 -73 -20 -108 2 -131Z" fill="{theme['sail']}"/><path d="M8 -119L56 -23C40 -22 22 -25 9 -31C13 -60 12 -92 8 -119Z" fill="{theme['jib']}"/><rect x="3.5" y="-137" width="2.6" height="127" fill="{theme['ink']}"/><path d="M4.5 -43.2L-45.5 -41.1" stroke="{theme['ink']}" stroke-width="2.2" stroke-linecap="round"/><path d="M6.1 -137L6.1 -146Q13 -147 21 -142.5Q13 -141 6.1 -139Z" fill="{theme['sail']}"/>{man}<path d="M-20 -12L-17 -25Q-16.5 -27 -14 -27L15 -27Q18.5 -27 20 -24.5L26 -12Z" fill="{theme['ink']}"/><path d="M-52 -17C-30 -11 20 -11 58 -23C52 -8 34 8 6 10C-20 12 -42 8 -49 -4Z" fill="{theme['ink']}"/><path d="M-8 -18.1A2.5 2.5 0 0 1 -8 -23.1L11 -23.1A2.5 2.5 0 0 1 11 -18.1Z" fill="{theme['port']}"/></g>'''


def lighthouse(theme, pos_x, pos_y, scale=1):
    """The lighthouse; by night its beam sweeps to the left."""
    beam = f'<linearGradient id="beam" gradientUnits="userSpaceOnUse" x1="0" x2="-250" y1="0" y2="0"><stop stop-color="{LIGHT}" stop-opacity=".62"/><stop offset="1" stop-color="{LIGHT}" stop-opacity="0"/></linearGradient><path d="M0 -84L-250 -112V-52L0 -81Z" fill="url(#beam)"/>' if theme is NIGHT else f'<path d="M8.7 -86.4L12.3 -88M9.5 -82.5H15.5M8.7 -78.6L12.3 -77M-8.7 -78.6L-12.3 -77M-9.5 -82.5H-15.5M-8.7 -86.4L-12.3 -88" stroke="{LIGHT}" stroke-width="1.7" stroke-linecap="round"/>'
    return f'''<g transform="translate({pos_x} {pos_y}) scale({scale})">{beam}<path d="M-9 2L-6 -74L6 -74L9 2Z" fill="{theme['tower']}"/><path d="M-8.4 -16L-7.8 -30L7.8 -30L8.4 -16ZM-7.1 -46L-6.6 -60L6.6 -60L7.1 -46Z" fill="{theme['ring']}"/><path d="M-9.5 -77h19v3h-19zM-5.5 -88h11v11h-11zM-2 -8h4v10h-4zM-7.5 -88L0 -97L7.5 -88Z" fill="{theme['ink']}"/><rect x="-3.4" y="-86" width="6.8" height="7" fill="{LIGHT}"/></g>'''


def buoy(theme, pos_x, pos_y, scale=1):
    """The lit buoy, its foot on the given point."""
    return f'''<g transform="translate({pos_x} {pos_y}) scale({scale})"><path d="M-20 -1a7 7 0 0 1 7 -7h26a7 7 0 0 1 7 7a7 7 0 0 1 -7 7h-26a7 7 0 0 1 -7 -7Z" fill="{theme['ink']}"/><path d="M-12.5 -8L-9 -35.4Q-8.5 -39 -5 -39H5Q8.5 -39 9 -35.4L12.5 -8Z" fill="{theme['buoy']}"/><path d="M-9.4 -32L-9 -35.4Q-8.5 -39 -5 -39H5Q8.5 -39 9 -35.4L9.4 -32Z" fill="{theme['buoyTop']}"/><path d="M-1.1 -42.6h2.2v3.8h-2.2zM-6.2 -44.6h12.4v2.2h-12.4zM-5.6 -52.4L0 -58L5.6 -52.4Z" fill="{theme['ink']}"/><rect x="-3.6" y="-52.4" width="7.2" height="7.8" fill="{LIGHT}"/></g>'''


def isle(theme, pos_x, pos_y, width, height, name, near=False):
    """An island: a flat hill, hatched on its shaded side."""
    outline = f'M{pos_x} {pos_y}C{pos_x+width*.28:.1f} {pos_y-height*1.3:.1f} {pos_x+width*.58:.1f} {pos_y-height*1.27:.1f} {pos_x+width} {pos_y}Z'
    lines = ''.join(f'M{pos_x+width*.48+index*5:.1f} {pos_y}l{height*.6:.1f} {-height}' for index in range(int(width * .55 / 5)))
    return f'''<path d="{outline}" fill="{theme['near' if near else 'far']}"/><clipPath id="{name}"><path d="{outline}"/></clipPath><path clip-path="url(#{name})" d="{lines}" stroke="{theme['hatch']}" stroke-opacity=".13"/>'''


def cloud(theme, pos_x, pos_y, scale=1):
    """A flat cloud, from its top left corner."""
    return f'<g fill="{theme["cloud"]}" transform="translate({pos_x} {pos_y}) scale({scale})"><rect width="100" height="20" rx="10"/><circle cx="33" r="15"/><circle cx="60" cy="-2" r="20"/></g>'


def birds(theme, *points):
    """One pair of wings per (x, y) point."""
    outline = ''.join(f'M{pos_x} {pos_y}q3.6 -3 6.5 0q2.9 -3 6.5 0' for pos_x, pos_y in points)
    return f'<path d="{outline}" fill="none" stroke="{theme["bird"]}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>'


def star(theme, pos_x, pos_y, radius):
    """The sun by day, a crescent moon by night."""
    if theme is NIGHT:
        return f'<path d="M{pos_x+radius*.25:.1f} {pos_y-radius}A{radius} {radius} 0 1 0 {pos_x+radius:.1f} {pos_y+radius*.45:.1f}A{radius*.86:.1f} {radius*.86:.1f} 0 0 1 {pos_x+radius*.25:.1f} {pos_y-radius}Z" fill="#e2e8f0"/>'
    return ''.join(f'<circle cx="{pos_x}" cy="{pos_y}" r="{radius*ratio:.1f}" fill="{LIGHT}" opacity="{opacity}"/>' for ratio, opacity in ((2.15, .13), (1.5, .2), (1, 1)))


# trough height under the horizon, amplitude, half wave length, foam opacity: the five rows of the scene
ROWS = ((-5, 5.4, 31, 0), (12, 9, 44, .36), (35, 13.5, 61, .42), (72, 17, 76, .48), (115, 18.5, 92, .54))


def wave(theme, row, width, height, horizon):
    """One row of the sea: pointed crests, white caps, and a few foam strokes on the slopes."""
    depth, amplitude, half_length, opacity = ROWS[row]
    low, high, pos_x = horizon + depth, horizon + depth - amplitude, -half_length * (1 + row * .37)
    path, caps, streaks = f'M{pos_x:.1f} {height+40}V{low:.1f}', '', ''
    crest_count = 0
    while pos_x < width + half_length:
        path += f'C{pos_x+half_length*.53:.1f} {low:.1f} {pos_x+half_length*.75:.1f} {high:.1f} {pos_x+half_length:.1f} {high:.1f}C{pos_x+half_length*1.25:.1f} {high:.1f} {pos_x+half_length*1.47:.1f} {low:.1f} {pos_x+half_length*2:.1f} {low:.1f}'
        crest_x, radius = pos_x + half_length, half_length * .175
        if row and crest_count % 2:
            caps += f'M{crest_x-radius:.1f} {high+amplitude*.17:.1f}Q{crest_x:.1f} {high-amplitude*.17:.1f} {crest_x+radius:.1f} {high+amplitude*.17:.1f}Q{crest_x:.1f} {high+amplitude*.13:.1f} {crest_x-radius:.1f} {high+amplitude*.17:.1f}Z'
        if row:
            streaks += f'M{crest_x+half_length*.14:.1f} {high+amplitude*.5:.1f}q{half_length*.18:.1f} {amplitude*.2:.1f} {half_length*.37:.1f} {amplitude*.55:.1f}'
        if row and crest_count % 2 == 0:
            streaks += f'M{crest_x-half_length*.6:.1f} {low+amplitude*.3:.1f}q{half_length*.12:.1f} {-amplitude*.05:.1f} {half_length*.25:.1f} {-amplitude*.2:.1f}'
        pos_x += half_length * 2
        crest_count += 1
    top, bottom = theme['sea'][row]
    end = height if row == 4 else low + amplitude * 2.6
    return f'''<linearGradient id="sea{row}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="{high:.1f}" y2="{end:.1f}"><stop stop-color="{top}"/><stop offset="1" stop-color="{bottom}"/></linearGradient><path d="{path}V{height+40}Z" fill="url(#sea{row})"/><path d="{caps}" fill="#fff" opacity="{.95*theme['foam']}"/><path d="{streaks}" fill="none" stroke="#fff" stroke-linecap="round" stroke-width="{1+.22*row:.2f}" opacity="{opacity*theme['streak']:.2f}"/>'''


def scene(theme, out_width, out_height, horizon, scale, sky='', afloat=None, front='', quiet=(0, 0, 0, 0)):
    """The whole picture. scale enlarges the scene; every other length is in scene units (output size / scale).
    afloat maps a sea row to what floats in front of it; quiet is a box (left, top, right, bottom) without stars, for the text."""
    width, height, afloat = out_width / scale, out_height / scale, afloat or {}
    stars = ''
    if theme is NIGHT:
        randomizer = random.Random(7)
        spots = [(randomizer.uniform(0, width), randomizer.uniform(0, horizon * .8), randomizer.choice((.8, 1, 1.5))) for _ in range(int(width / 32))]
        left, top, right, bottom = quiet
        stars = '<g fill="#cad5e2">' + ''.join(f'<circle cx="{pos_x:.0f}" cy="{pos_y:.0f}" r="{radius}"/>' for pos_x, pos_y, radius in spots if not (left < pos_x < right and top < pos_y < bottom)) + '</g>'
    sky_top, sky_middle, sky_bottom = theme['sky']
    sea = ''.join(wave(theme, row, width, height, horizon) + afloat.get(row, '') for row in range(5))
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{out_width}" height="{out_height}" viewBox="0 0 {width:g} {height:g}"><linearGradient id="sky" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="{horizon}"><stop stop-color="{sky_top}"/><stop offset=".6" stop-color="{sky_middle}"/><stop offset="1" stop-color="{sky_bottom}"/></linearGradient><rect width="{width:g}" height="{height:g}" fill="url(#sky)"/>{stars}{sky}{sea}{front}</svg>'''


def save(name, svg):
    """Writes one SVG file under the output folder; name may hold a folder."""
    path = OUT / 'svg' / f'{name}.svg'
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(svg)


PROFILE = yaml.safe_load((CONTENT / 'profile.yaml').read_text(encoding='utf-8'))
ROLE = PROFILE['role']
WORDS = {
    'fr': dict(line=('Du besoin', 'à la mise en production'), job=ROLE['fr'], place=f"{ROLE['fr']} à {PROFILE['location']['fr']}"),
    'en': dict(line=('From gathering needs', 'to going live'), job=ROLE['en'], place=f"{ROLE['en']} in {PROFILE['location']['en']}"),
}
SITE = 'arthurhamelin.fr'
CARD_PATH = '/c'  # CARD_PATH of shared/visitOrigins.ts: redirects to the home page and tells Umami the visit comes from the card
EMAIL = 'arthur.hamelin12@icloud.com'
LINKEDIN = 'linkedin.com/in/arthur-hamelin'


def linkedin(theme, lang, site):
    """1584 x 396. LinkedIn lays the profile photo over the bottom left corner: only sun, sea and island there."""
    words = WORDS[lang]
    place = words['place'] + (f', {SITE}' if site else '')
    sky = (star(theme, 205, 62, 25) + cloud(theme, 60, 108) + cloud(theme, 1080, 48, .8) + cloud(theme, 1245, 112, .9)
           + isle(theme, -40, 178, 360, 32, 'i1') + isle(theme, 1085, 178, 270, 28, 'i2', True)
           + lighthouse(theme, 1225, 162, 1.05) + birds(theme, (330, 60), (405, 92), (958, 60))
           + text(words['line'][0], 500, 64, 48, theme['ink']) + text(words['line'][1], 500, 111, 48, theme['ink'])
           + text(place, 501, 145, 23, theme['soft']))
    return scene(theme, 1584, 396, 180, 1.2, sky, {2: boat(theme, 1055, 233, 1.12, tilt=-2), 3: buoy(theme, 770, 272, .95)}, quiet=(480, 0, 1010, 160))


def share(theme, name, line, signature='', size=(1200, 630, 1.5)):
    """1200 x 630 unless told otherwise: the picture LinkedIn, Slack and others show for a link to the site, or to a project,
    which the name signs. size is the width, the height and the scale of the scene."""
    # Left of the sail; the sizes are those of Spec 29, 102 down to 66 px and 50 down to 36 px, at 1.5 px per unit.
    room = 424
    # The tail of a g or a p would run into the line under it.
    raised = 11 if set(name) & set('gjpqy') else 0
    sky = (star(theme, 98, 58, 22) + cloud(theme, 640, 62, .9) + isle(theme, -60, 252, 330, 32, 'i1') + isle(theme, 590, 252, 250, 28, 'i2', True)
           + lighthouse(theme, 728, 236, 1.05) + birds(theme, (400, 60), (426, 78))
           + fitted(name, 60, 172 - raised, (68, 44), room, theme['ink']) + fitted(line, 61, 212, (33, 24), room, theme['soft']))
    width, height, scale = size
    return scene(theme, width, height, 254, scale, sky, {2: boat(theme, 560, 309, 1.35, tilt=-2), 3: buoy(theme, 235, 346)},
                 text(signature, 40, 404, 20, theme['ink']) if signature else '', quiet=(40, 100, 480, 230))


def avatar(theme):
    """800 x 800, drawn to be cropped as a circle."""
    return scene(theme, 800, 800, 128, 4, star(theme, 48, 60, 13), {2: boat(theme, 100, 166, .98, tilt=-2)})


def post(theme):
    """1080 x 1350, the upper half left free for the text of the post."""
    sky = (star(theme, 455, 78, 27) + cloud(theme, 330, 130) + isle(theme, -40, 452, 300, 32, 'i1') + isle(theme, 330, 452, 260, 28, 'i2', True)
           + lighthouse(theme, 470, 436, 1.05) + birds(theme, (300, 330), (326, 348)))
    return scene(theme, 1080, 1350, 454, 2, sky, {2: boat(theme, 200, 509, 1.35, tilt=-2), 3: buoy(theme, 400, 542)},
                 text('Arthur Hamelin', 40, 640, 28, theme['ink']))


def call(theme):
    """1920 x 1080 for video calls: the middle stays quiet, the person sits there."""
    sky = (star(theme, 1090, 92, 30) + cloud(theme, 930, 170, 1.1) + cloud(theme, 420, 150) + isle(theme, -60, 478, 380, 32, 'i1') + isle(theme, 990, 478, 300, 30, 'i2', True)
           + lighthouse(theme, 1150, 462, 1.5) + birds(theme, (240, 230), (268, 250), (900, 120))
           + text('Arthur Hamelin', 60, 96, 46, theme['ink']) + text(WORDS['fr']['job'], 61, 126, 24, theme['soft']))
    return scene(theme, 1920, 1080, 480, 1.5, sky, {2: boat(theme, 200, 537, 1.6, tilt=-2), 3: buoy(theme, 1090, 572, 1.2)}, quiet=(40, 40, 400, 140))


def logo(theme):
    """The name beside the boat, on a transparent ground."""
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="1240" height="360" viewBox="0 0 620 180">{boat(theme, 70, 162, sailor=False)}{text("Arthur Hamelin", 150, 128, 76, theme["ink"])}</svg>'


def mark(theme):
    """The boat alone, square, on a transparent ground."""
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="-92 -161 190 190">{boat(theme, 0, 0, sailor=False)}</svg>'


def frame(theme):
    """800 x 800: the ground of the avatar around a round hole, for a photo that LinkedIn or GitHub crops as a circle."""
    ground = scene(theme, 800, 800, 128, 4, star(theme, 48, 34, 9))
    ring = '<mask id="ring"><rect width="200" height="200" fill="#fff"/><circle cx="100" cy="100" r="82" fill="#000"/></mask><g mask="url(#ring)">'
    return re.sub(r'(<svg[^>]*>)(.*)</svg>', lambda parts: f'{parts[1]}{ring}{parts[2]}</g></svg>', ground, flags=re.S)


def plain(theme):
    """The same drawing in one colour, the ink of the theme: for a stamp, an engraving or a page printed in black."""
    return {name: theme['ink'] if isinstance(value, str) else value for name, value in theme.items()}


def qr_code(address, pos_x, pos_y, size):
    """The QR code of an address, dark modules only: it needs a light ground at least three modules wider all round."""
    modules = [list(line) for line in segno.make(address, error='m', micro=False).matrix]
    step = size / len(modules)
    squares = ''.join(f'M{pos_x+column*step:.2f} {pos_y+line*step:.2f}h{step+.02:.2f}v{step+.02:.2f}h-{step+.02:.2f}z'
                      for line, cells in enumerate(modules) for column, dark in enumerate(cells) if dark)
    return f'<path d="{squares}" fill="{DAY["ink"]}"/>'


def dots(*points):
    """Stars placed by hand, as (x, y, radius): one on the cut or behind the text would look like a printing flaw."""
    return ''.join(f'<circle cx="{pos_x}" cy="{pos_y}" r="{radius}" fill="#cad5e2"/>' for pos_x, pos_y, radius in points)


def spotlight(lamp_x, lamp_y, centre_x, centre_y, radius):
    """The light of the lighthouse thrown on the sky: a cone that touches a round pool of light."""
    direction = math.atan2(centre_y - lamp_y, centre_x - lamp_x) + math.pi
    spread = math.acos(radius / math.hypot(centre_x - lamp_x, centre_y - lamp_y))
    (first_x, first_y), (last_x, last_y) = ((centre_x + radius * math.cos(angle), centre_y + radius * math.sin(angle)) for angle in (direction + spread, direction - spread))
    return (f'<linearGradient id="ray" gradientUnits="userSpaceOnUse" x1="{lamp_x}" y1="{lamp_y}" x2="{centre_x}" y2="{centre_y}"><stop stop-color="{LIGHT}"/><stop offset="1" stop-color="{POOL}"/></linearGradient>'
            f'<circle cx="{centre_x}" cy="{centre_y}" r="{radius+5}" fill="{LIGHT}" opacity=".14"/>'
            f'<path d="M{lamp_x} {lamp_y}L{first_x:.1f} {first_y:.1f}L{centre_x} {centre_y}L{last_x:.1f} {last_y:.1f}Z" fill="url(#ray)" opacity=".95"/>'
            f'<circle cx="{centre_x}" cy="{centre_y}" r="{radius}" fill="{POOL}"/>')


# Business card: 85 x 55 mm, plus 3 mm to cut off on each side; 4 scene units per millimetre. Both sides show the same
# night, on the same horizon. The texts and the QR code stand at least 4 mm inside the cut.
CARD = dict(out_width=1092, out_height=732, horizon=174, scale=3, quiet=(-1, -1, 400, 174))


def card_front(theme):
    """The front of the card: the name, the job in French and in English, the boat."""
    sky = (dots((30, 30, 1), (96, 26, 1.5), (150, 44, .8), (196, 24, 1.2), (262, 58, .8), (338, 40, 1.4), (330, 104, .8), (214, 128, .8))
           + star(theme, 232, 44, 9) + isle(theme, -40, 174, 210, 20, 'i1') + text('Arthur Hamelin', 31.7, 88.8, 34.9, theme['ink'])
           + text(WORDS['fr']['job'], 32.8, 116.5, 15.9, theme['soft']) + text(WORDS['en']['job'], 32.8, 136.6, 15.9, theme['soft']))
    return scene(theme, sky=sky, afloat={2: boat(theme, 284, 216, 1.02, tilt=-2)}, **CARD)


def card_back(theme, phone=''):
    """The back of the card: the lighthouse throws the site's QR code on the sky. The phone takes a line only when given."""
    lines = [line for line in (phone, EMAIL, LINKEDIN) if line]
    contacts = ''.join(text(line, 31.7, 79.8 + 18 * index, 11.64, theme['ink'], font=FIGTREE) for index, line in enumerate(lines))
    tower = re.sub('<linearGradient.*?</linearGradient><path.*?/>', '', lighthouse(theme, 224, 167, .7))  # its usual beam gives way to the cone
    sky = (dots((24, 28, 1), (172, 24, 1.4), (206, 40, .8), (196, 76, 1), (20, 150, .8), (338, 150, 1), (262, 150, .8), (150, 150, .8))
           + isle(theme, 156, 175, 170, 22, 'i1', True) + spotlight(224, 109.25, 288, 75, 51) + tower + qr_code(f'https://{SITE}{CARD_PATH}', 256, 43, 64)
           + text(SITE, 31.7, 51.7, 20.1, theme['ink']) + contacts + text('Nantes, France', 31.7, 79.8 + 18 * len(lines), 11.64, theme['soft'], font=FIGTREE))
    return scene(theme, sky=sky, afloat={1: boat(theme, 140, 198, .4, tilt=-2)}, **CARD)


def both_sides(*sides):
    """The two sides of the card in one drawing, one above the other; each keeps its own gradients."""
    width, height, gap = 1092, 732, 48
    drawings = ''.join(re.sub(r'(id="|url\(#)', rf'\g<1>s{index}-', side).replace('<svg ', f'<svg y="{index*(height+gap)}" ', 1) for index, side in enumerate(sides))
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height*2+gap}">{drawings}</svg>'


for name_suffix, colours in (('clair', DAY), ('sombre', NIGHT)):
    for lang in WORDS:
        save(f'linkedin/banniere-{lang}-{name_suffix}', linkedin(colours, lang, False))
        save(f'linkedin/banniere-{lang}-{name_suffix}-avec-adresse', linkedin(colours, lang, True))
        save(f'partage/partage-{lang}-{name_suffix}', share(colours, 'Arthur Hamelin', WORDS[lang]['job']))
    save(f'avatar/avatar-{name_suffix}', avatar(colours))
    save(f'linkedin/fond-post-{name_suffix}', post(colours))
    save(f'visio/fond-visio-{name_suffix}', call(colours))
    save(f'logo/logo-{name_suffix}', logo(colours))
    save(f'logo/voilier-{name_suffix}', mark(colours))
    save(f'logo/logo-une-couleur-{name_suffix}', logo(plain(colours)))
    save(f'logo/voilier-une-couleur-{name_suffix}', mark(plain(colours)))
    save(f'avatar/cadre-photo-{name_suffix}', frame(colours))
    save(f'linkedin/image-post-{name_suffix}', share(colours, '', '', size=(1200, 627, 1.5)))
    for lang in WORDS:
        save(f'linkedin/exemple-post-{lang}-{name_suffix}', share(colours, WORDS[lang]['line'][0], WORDS[lang]['line'][1], 'Arthur Hamelin', size=(1200, 627, 1.5)))
        save(f'github/github-{lang}-{name_suffix}', share(colours, 'Arthur Hamelin', WORDS[lang]['job'], size=(1280, 640, 1.6)))

# One per project and per language, by day only. The title of the drawing goes with it into the PNG: the build compares it
# with the content, and stops when the image no longer says the same (modules/content-guard/shareImages.ts).
for project in yaml.safe_load((CONTENT / 'projects.yaml').read_text(encoding='utf-8'))['projects']:
    for lang in WORDS:
        name, kind = project['title'][lang], project.get('kind', {}).get(lang, '')
        drawing = share(DAY, name, kind, 'Arthur Hamelin').replace('><', f'><title>{escape(f"{name} — {kind}" if kind else name)}</title><', 1)
        save(f'og/project-{project["id"]}-{lang}', drawing)

# One card for both languages. The repository is public: the phone number is never written here, it comes from the
# CARD_PHONE variable when the files for the printer are made.
front, back = card_front(NIGHT), card_back(NIGHT, os.environ.get('CARD_PHONE', ''))
save('carte/carte-recto', front)
save('carte/carte-verso', back)
save('carte/carte-de-visite', both_sides(front, back))


def signature(lang):
    """The signature of an e-mail, for a table layout that every mail app reads; no picture, which many of them block."""
    words = WORDS[lang]
    # The tag Umami counts (Spec 17), the same in every e-mail; the text version keeps the bare address.
    tag = '?utm_source=signature&amp;utm_medium=email&amp;utm_campaign=profile'
    links = f'<a href="https://{SITE}/{tag}" style="color:#0069a8;text-decoration:none">{SITE}</a> &nbsp;·&nbsp; <a href="https://www.{LINKEDIN}" style="color:#0069a8;text-decoration:none">LinkedIn</a>'
    return (f'<table cellpadding="0" cellspacing="0" border="0" style="max-width:600px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:20px;color:#314158"><tr>'
            f'<td style="padding:2px 0 2px 14px;border-left:3px solid #00a6f4"><strong style="font-size:16px;color:#0f172b">Arthur Hamelin</strong><br>{words["place"]}<br>{links}</td></tr></table>\n')


texts = OUT / 'texte'
texts.mkdir(parents=True, exist_ok=True)
for lang in WORDS:
    (texts / f'signature-{lang}.html').write_text(signature(lang), encoding='utf-8')
    (texts / f'signature-{lang}.txt').write_text(f"-- \nArthur Hamelin\n{WORDS[lang]['place']}\nhttps://{SITE}\nhttps://www.{LINKEDIN}\n", encoding='utf-8')

# What the drawings say: a test compares it with the content, and fails once the kit has to be
# drawn again, or when it was drawn with the phone number, which stays out of the repository.
(OUT / 'textes.json').write_text(json.dumps(dict(role=ROLE, location=PROFILE['location'], hasPhone='CARD_PHONE' in os.environ), ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
