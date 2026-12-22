"""Brand kit of the portfolio: composes the visuals from the shapes of the boat scene.

Usage: python3 build.py <chewy.woff2> <output folder>, then node render.cjs <output folder>.
Needs fonttools and brotli. Titles are written as outlines, so the SVG files need no font installed.
The drawings (boat, sailor, lighthouse, buoy) are copied from assets/illustrations.
"""
import random
import sys
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

FONT = TTFont(sys.argv[1])
OUT = Path(sys.argv[2])
GLYPHS, CMAP, HMTX = FONT.getGlyphSet(), FONT.getBestCmap(), FONT['hmtx']
UNITS = FONT['head'].unitsPerEm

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


def text(string, x, y, size, fill, anchor='start'):
    """Writes a line in Chewy as one outlined path; y is the baseline."""
    k, pen, cursor = size / UNITS, SVGPathPen(GLYPHS, ntos=lambda n: f'{n:.1f}'.rstrip('0').rstrip('.')), 0
    names = [CMAP[ord(c)] for c in string]
    width = sum(HMTX[n][0] for n in names) * k
    x -= {'start': 0, 'middle': width / 2, 'end': width}[anchor]
    for name in names:
        GLYPHS[name].draw(TransformPen(pen, (k, 0, 0, -k, x + cursor, y)))
        cursor += HMTX[name][0] * k
    return f'<path d="{pen.getCommands()}" fill="{fill}"/>'


def boat(t, x, y, k=1, sailor=True, tilt=0):
    """The scene's sailing boat; Arthur stands at the stern with his cap."""
    man = f'''<g transform="translate(-35 -13) scale(.86)"><path d="M-1.9 -.9V-7M1.9 -.9V-7" fill="none" stroke="{t['ink']}" stroke-width="2.7" stroke-linecap="round"/><path fill="{t['body']}" d="M-5.1 -6.4L-4.3 -18.2Q-4 -21.6 0 -21.6Q4 -21.6 4.3 -18.2L5.1 -6.4Z"/><circle cy="-26" r="4.3" fill="{t['ink']}"/><path d="M-4.7 -26.9A4.7 4.7 0 0 1 4.7 -26.9Z" fill="{t['sail']}"/><path d="M3.6 -26.7L7.3 -26.1" stroke="{t['sail']}" stroke-width="1.7" stroke-linecap="round"/></g>''' if sailor else ''
    return f'''<g transform="translate({x} {y}) rotate({tilt}) scale({k})"><path d="M2 -131L2 -43.5L-44 -41.5C-37 -73 -20 -108 2 -131Z" fill="{t['sail']}"/><path d="M8 -119L56 -23C40 -22 22 -25 9 -31C13 -60 12 -92 8 -119Z" fill="{t['jib']}"/><rect x="3.5" y="-137" width="2.6" height="127" fill="{t['ink']}"/><path d="M4.5 -43.2L-45.5 -41.1" stroke="{t['ink']}" stroke-width="2.2" stroke-linecap="round"/><path d="M6.1 -137L6.1 -146Q13 -147 21 -142.5Q13 -141 6.1 -139Z" fill="{t['sail']}"/>{man}<path d="M-20 -12L-17 -25Q-16.5 -27 -14 -27L15 -27Q18.5 -27 20 -24.5L26 -12Z" fill="{t['ink']}"/><path d="M-52 -17C-30 -11 20 -11 58 -23C52 -8 34 8 6 10C-20 12 -42 8 -49 -4Z" fill="{t['ink']}"/><path d="M-8 -18.1A2.5 2.5 0 0 1 -8 -23.1L11 -23.1A2.5 2.5 0 0 1 11 -18.1Z" fill="{t['port']}"/></g>'''


def lighthouse(t, x, y, k=1):
    """The lighthouse; by night its beam sweeps to the left."""
    beam = f'<linearGradient id="beam" gradientUnits="userSpaceOnUse" x1="0" x2="-250" y1="0" y2="0"><stop stop-color="{LIGHT}" stop-opacity=".62"/><stop offset="1" stop-color="{LIGHT}" stop-opacity="0"/></linearGradient><path d="M0 -84L-250 -112V-52L0 -81Z" fill="url(#beam)"/>' if t is NIGHT else f'<path d="M8.7 -86.4L12.3 -88M9.5 -82.5H15.5M8.7 -78.6L12.3 -77M-8.7 -78.6L-12.3 -77M-9.5 -82.5H-15.5M-8.7 -86.4L-12.3 -88" stroke="{LIGHT}" stroke-width="1.7" stroke-linecap="round"/>'
    return f'''<g transform="translate({x} {y}) scale({k})">{beam}<path d="M-9 2L-6 -74L6 -74L9 2Z" fill="{t['tower']}"/><path d="M-8.4 -16L-7.8 -30L7.8 -30L8.4 -16ZM-7.1 -46L-6.6 -60L6.6 -60L7.1 -46Z" fill="{t['ring']}"/><path d="M-9.5 -77h19v3h-19zM-5.5 -88h11v11h-11zM-2 -8h4v10h-4zM-7.5 -88L0 -97L7.5 -88Z" fill="{t['ink']}"/><rect x="-3.4" y="-86" width="6.8" height="7" fill="{LIGHT}"/></g>'''


def buoy(t, x, y, k=1):
    return f'''<g transform="translate({x} {y}) scale({k})"><path d="M-20 -1a7 7 0 0 1 7 -7h26a7 7 0 0 1 7 7a7 7 0 0 1 -7 7h-26a7 7 0 0 1 -7 -7Z" fill="{t['ink']}"/><path d="M-12.5 -8L-9 -35.4Q-8.5 -39 -5 -39H5Q8.5 -39 9 -35.4L12.5 -8Z" fill="{t['buoy']}"/><path d="M-9.4 -32L-9 -35.4Q-8.5 -39 -5 -39H5Q8.5 -39 9 -35.4L9.4 -32Z" fill="{t['buoyTop']}"/><path d="M-1.1 -42.6h2.2v3.8h-2.2zM-6.2 -44.6h12.4v2.2h-12.4zM-5.6 -52.4L0 -58L5.6 -52.4Z" fill="{t['ink']}"/><rect x="-3.6" y="-52.4" width="7.2" height="7.8" fill="{LIGHT}"/></g>'''


def isle(t, x, y, w, h, name, near=False):
    """An island: a flat hill, hatched on its shaded side."""
    d = f'M{x} {y}C{x+w*.28:.1f} {y-h*1.3:.1f} {x+w*.58:.1f} {y-h*1.27:.1f} {x+w} {y}Z'
    lines = ''.join(f'M{x+w*.48+i*5:.1f} {y}l{h*.6:.1f} {-h}' for i in range(int(w * .55 / 5)))
    return f'''<path d="{d}" fill="{t['near' if near else 'far']}"/><clipPath id="{name}"><path d="{d}"/></clipPath><path clip-path="url(#{name})" d="{lines}" stroke="{t['hatch']}" stroke-opacity=".13"/>'''


def cloud(t, x, y, k=1):
    return f'<g fill="{t["cloud"]}" transform="translate({x} {y}) scale({k})"><rect width="100" height="20" rx="10"/><circle cx="33" r="15"/><circle cx="60" cy="-2" r="20"/></g>'


def birds(t, *points):
    d = ''.join(f'M{x} {y}q3.6 -3 6.5 0q2.9 -3 6.5 0' for x, y in points)
    return f'<path d="{d}" fill="none" stroke="{t["bird"]}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>'


def star(t, x, y, r):
    """The sun by day, a crescent moon by night."""
    if t is NIGHT:
        return f'<path d="M{x+r*.25:.1f} {y-r}A{r} {r} 0 1 0 {x+r:.1f} {y+r*.45:.1f}A{r*.86:.1f} {r*.86:.1f} 0 0 1 {x+r*.25:.1f} {y-r}Z" fill="#e2e8f0"/>'
    return ''.join(f'<circle cx="{x}" cy="{y}" r="{r*k:.1f}" fill="{LIGHT}" opacity="{o}"/>' for k, o in ((2.15, .13), (1.5, .2), (1, 1)))


# trough height under the horizon, amplitude, half wave length, foam opacity: the five rows of the scene
ROWS = ((-5, 5.4, 31, 0), (12, 9, 44, .36), (35, 13.5, 61, .42), (72, 17, 76, .48), (115, 18.5, 92, .54))


def wave(t, i, w, h, horizon):
    """One row of the sea: pointed crests, white caps, and a few foam strokes on the slopes."""
    dy, amp, half, opacity = ROWS[i]
    low, high, x = horizon + dy, horizon + dy - amp, -half * (1 + i * .37)
    path, caps, streaks = f'M{x:.1f} {h+40}V{low:.1f}', '', ''
    n = 0
    while x < w + half:
        path += f'C{x+half*.53:.1f} {low:.1f} {x+half*.75:.1f} {high:.1f} {x+half:.1f} {high:.1f}C{x+half*1.25:.1f} {high:.1f} {x+half*1.47:.1f} {low:.1f} {x+half*2:.1f} {low:.1f}'
        c, r = x + half, half * .175
        if i and n % 2:
            caps += f'M{c-r:.1f} {high+amp*.17:.1f}Q{c:.1f} {high-amp*.17:.1f} {c+r:.1f} {high+amp*.17:.1f}Q{c:.1f} {high+amp*.13:.1f} {c-r:.1f} {high+amp*.17:.1f}Z'
        if i:
            streaks += f'M{c+half*.14:.1f} {high+amp*.5:.1f}q{half*.18:.1f} {amp*.2:.1f} {half*.37:.1f} {amp*.55:.1f}'
        if i and n % 2 == 0:
            streaks += f'M{c-half*.6:.1f} {low+amp*.3:.1f}q{half*.12:.1f} {-amp*.05:.1f} {half*.25:.1f} {-amp*.2:.1f}'
        x += half * 2
        n += 1
    top, bottom = t['sea'][i]
    end = h if i == 4 else low + amp * 2.6
    return f'''<linearGradient id="sea{i}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="{high:.1f}" y2="{end:.1f}"><stop stop-color="{top}"/><stop offset="1" stop-color="{bottom}"/></linearGradient><path d="{path}V{h+40}Z" fill="url(#sea{i})"/><path d="{caps}" fill="#fff" opacity="{.95*t['foam']}"/><path d="{streaks}" fill="none" stroke="#fff" stroke-linecap="round" stroke-width="{1+.22*i:.2f}" opacity="{opacity*t['streak']:.2f}"/>'''


def scene(t, W, H, horizon, k, sky='', afloat=None, front='', quiet=(0, 0, 0, 0)):
    """The whole picture. k enlarges the scene; every other length is in scene units (output size / k).
    afloat maps a sea row to what floats in front of it; quiet is a box (left, top, right, bottom) without stars, for the text."""
    w, h, afloat = W / k, H / k, afloat or {}
    stars = ''
    if t is NIGHT:
        rnd = random.Random(7)
        spots = [(rnd.uniform(0, w), rnd.uniform(0, horizon * .8), rnd.choice((.8, 1, 1.5))) for _ in range(int(w / 32))]
        left, top, right, bottom = quiet
        stars = '<g fill="#cad5e2">' + ''.join(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r}"/>' for x, y, r in spots if not (left < x < right and top < y < bottom)) + '</g>'
    a, b, c = t['sky']
    sea = ''.join(wave(t, i, w, h, horizon) + afloat.get(i, '') for i in range(5))
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {w:g} {h:g}"><linearGradient id="sky" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="{horizon}"><stop stop-color="{a}"/><stop offset=".6" stop-color="{b}"/><stop offset="1" stop-color="{c}"/></linearGradient><rect width="{w:g}" height="{h:g}" fill="url(#sky)"/>{stars}{sky}{sea}{front}</svg>'''


def save(name, svg):
    path = OUT / 'svg' / f'{name}.svg'
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(svg)


WORDS = {
    'fr': dict(line=('Du besoin', 'à la mise en production'), job='Chef de projet IT', place='Chef de projet IT à Nantes'),
    'en': dict(line=('From gathering needs', 'to going live'), job='IT project manager', place='IT project manager in Nantes'),
}
SITE = 'arthurhamelin.fr'


def linkedin(t, lang, site):
    """1584 x 396. LinkedIn lays the profile photo over the bottom left corner: only sun, sea and island there."""
    words = WORDS[lang]
    place = words['place'] + (f', {SITE}' if site else '')
    sky = (star(t, 205, 62, 25) + cloud(t, 60, 108) + cloud(t, 1080, 48, .8) + cloud(t, 1245, 112, .9)
           + isle(t, -40, 178, 360, 32, 'i1') + isle(t, 1085, 178, 270, 28, 'i2', True)
           + lighthouse(t, 1225, 162, 1.05) + birds(t, (330, 60), (405, 92), (958, 60))
           + text(words['line'][0], 500, 64, 48, t['ink']) + text(words['line'][1], 500, 111, 48, t['ink'])
           + text(place, 501, 145, 23, t['soft']))
    return scene(t, 1584, 396, 180, 1.2, sky, {2: boat(t, 1055, 233, 1.12, tilt=-2), 3: buoy(t, 770, 272, .95)}, quiet=(480, 0, 1010, 160))


def share(t, lang):
    """1200 x 630: the picture LinkedIn, Slack and others show for a link to the site."""
    words = WORDS[lang]
    sky = (star(t, 98, 58, 22) + cloud(t, 640, 62, .9) + isle(t, -60, 252, 330, 32, 'i1') + isle(t, 590, 252, 250, 28, 'i2', True)
           + lighthouse(t, 728, 236, 1.05) + birds(t, (400, 60), (426, 78))
           + text('Arthur Hamelin', 60, 172, 68, t['ink']) + text(words['job'], 61, 212, 33, t['soft']))
    return scene(t, 1200, 630, 254, 1.5, sky, {2: boat(t, 560, 309, 1.35, tilt=-2), 3: buoy(t, 235, 346)}, quiet=(40, 100, 480, 230))


def avatar(t):
    """800 x 800, drawn to be cropped as a circle."""
    return scene(t, 800, 800, 128, 4, star(t, 48, 60, 13), {2: boat(t, 100, 166, .98, tilt=-2)})


def post(t):
    """1080 x 1350, the upper half left free for the text of the post."""
    sky = (star(t, 455, 78, 27) + cloud(t, 330, 130) + isle(t, -40, 452, 300, 32, 'i1') + isle(t, 330, 452, 260, 28, 'i2', True)
           + lighthouse(t, 470, 436, 1.05) + birds(t, (300, 330), (326, 348)))
    return scene(t, 1080, 1350, 454, 2, sky, {2: boat(t, 200, 509, 1.35, tilt=-2), 3: buoy(t, 400, 542)},
                 text('Arthur Hamelin', 40, 640, 28, t['ink']))


def call(t):
    """1920 x 1080 for video calls: the middle stays quiet, the person sits there."""
    sky = (star(t, 1090, 92, 30) + cloud(t, 930, 170, 1.1) + cloud(t, 420, 150) + isle(t, -60, 478, 380, 32, 'i1') + isle(t, 990, 478, 300, 30, 'i2', True)
           + lighthouse(t, 1150, 462, 1.5) + birds(t, (240, 230), (268, 250), (900, 120))
           + text('Arthur Hamelin', 60, 96, 46, t['ink']) + text(WORDS['fr']['job'], 61, 126, 24, t['soft']))
    return scene(t, 1920, 1080, 480, 1.5, sky, {2: boat(t, 200, 537, 1.6, tilt=-2), 3: buoy(t, 1090, 572, 1.2)}, quiet=(40, 40, 400, 140))


def logo(t):
    """The name beside the boat, on a transparent ground."""
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="1240" height="360" viewBox="0 0 620 180">{boat(t, 70, 162, sailor=False)}{text("Arthur Hamelin", 150, 128, 76, t["ink"])}</svg>'


def mark(t):
    """The boat alone, square, on a transparent ground."""
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="-92 -161 190 190">{boat(t, 0, 0, sailor=False)}</svg>'


for theme, t in (('clair', DAY), ('sombre', NIGHT)):
    for lang in WORDS:
        save(f'linkedin/banniere-{lang}-{theme}', linkedin(t, lang, False))
        save(f'linkedin/banniere-{lang}-{theme}-avec-adresse', linkedin(t, lang, True))
        save(f'partage/partage-{lang}-{theme}', share(t, lang))
    save(f'avatar/avatar-{theme}', avatar(t))
    save(f'linkedin/fond-post-{theme}', post(t))
    save(f'visio/fond-visio-{theme}', call(t))
    save(f'logo/logo-{theme}', logo(t))
    save(f'logo/voilier-{theme}', mark(t))
