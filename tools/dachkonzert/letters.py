"""Build the original all-caps platform display face from a hand-drawn dot alphabet."""

from pathlib import Path
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

# Seven columns. A row is a bit mask, leftmost pixel in bit six.
LETTERS = {
    "A":"1c3663637f6363", "B":"7e63637e63637e", "C":"3e63606060633e",
    "D":"7c66636363667c", "E":"7f60607e60607f", "F":"7f60607e606060",
    "G":"3e63606f63633e", "H":"6363637f636363", "I":"7e18181818187e",
    "J":"1f06060666663c", "K":"63666c786c6663", "L":"6060606060607f",
    "M":"63777f6b636363", "N":"63737b6f676363", "O":"3e63636363633e",
    "P":"7e63637e606060", "Q":"3e6363636b663d", "R":"7e63637e6c6663",
    "S":"3e63603e03633e", "T":"7f181818181818", "U":"6363636363633e",
    "V":"63636363361c08", "W":"6363636b7f7763", "X":"6363361c366363",
    "Y":"6363361c181818", "Z":"7f03060c18307f",
    "0":"3e7f63636363637f3e", "1":"0c1c3c0c0c0c0c3f3f",
    "2":"3e7f6303060c387f7f", "3":"7e7f03061e03637f3e",
    "4":"060e1e3666667f0606", "5":"7f7f607e7f03637f3e",
    "6":"1e3c607e7f63637f3e", "7":"7f7f6303060c181818",
    "8":"3e7f63633e63637f3e", "9":"3e7f63637f3f03061c",
    "×":"0063361c366300", "+":"0018187e181800", "-":"0000007e000000",
    "–":"0000007e000000", "!":"18181818180018", ".":"00000000001818",
    "·":"00001818000000", "/":"0303060c183060", " ":"00",
}
LETTERS.update({"Ä":"36001c3663637f6363","Ö":"36003e63636363633e","Ü":"36006363636363633e"})


def glyph(rows):
    """Trace the exposed boundaries of contiguous pixels and keep counters hollow."""
    edges = set()
    for y, row in enumerate(reversed(bytes.fromhex(rows))):
        for x in range(7):
            if row & (64 >> x):
                square = [(x,y),(x,y+1),(x+1,y+1),(x+1,y),(x,y)]
                for a,b in zip(square,square[1:]):
                    if (b,a) in edges:
                        edges.remove((b,a))
                    else:
                        edges.add((a,b))
    pen = TTGlyphPen(None)
    while edges:
        start, end = min(edges)
        pen.moveTo((start[0]*100,start[1]*100))
        prev = start
        while True:
            edges.remove((prev,end))
            if end == start:
                break
            pen.lineTo((end[0]*100,end[1]*100))
            dx,dy = end[0]-prev[0],end[1]-prev[1]
            # At diagonal corners keep the interiors to the right of the outline.
            prev,end = next((end,b) for b in [(end[0]+dy,end[1]-dx),(end[0]+dx,end[1]+dy),
                                               (end[0]-dy,end[1]+dx)] if (end,b) in edges)
        pen.closePath()
    return pen.glyph()


def build():
    """Package one reproducible TrueType face for offline rendering in the browser."""
    font = FontBuilder(1000,isTTF=True)
    names = {c:'uni%04X'%ord(c) for c in LETTERS}
    shapes = {'.notdef':glyph('7f41414141417f')}
    shapes.update({names[c]:glyph(rows) for c,rows in LETTERS.items()})
    font.setupGlyphOrder(list(shapes))
    font.setupCharacterMap({ord(c):v for c,v in names.items()})
    font.setupGlyf(shapes)
    metrics = {name:(800,getattr(g,'xMin',0)) for name,g in shapes.items()}
    for char,advance in [(' ',420),('I',700),('!',400),('.',400),('·',400)]:
        metrics[names[char]]=(advance,0)
    font.setupHorizontalMetrics(metrics)
    font.setupHorizontalHeader(ascent=900,descent=-100,lineGap=0)
    font.setupNameTable({'familyName':'Fensterlicht','styleName':'Regular',
                         'fullName':'Fensterlicht Regular','psName':'Fensterlicht-Regular'})
    font.setupOS2(sTypoAscender=900,sTypoDescender=-100,sTypoLineGap=0,usWinAscent=900,
                  usWinDescent=100,sCapHeight=700,sxHeight=700)
    font.setupPost()
    font.font.recalcTimestamp=False
    font.font['head'].created=font.font['head'].modified=3850000000
    out = Path(__file__).resolve().parents[2] / 'packages/web/public/fonts'
    out.mkdir(parents=True, exist_ok=True)
    font.save(out / 'Fensterlicht.ttf')


if __name__ == '__main__':
    build()
