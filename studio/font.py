"""Subset the Simplified Chinese Ark Pixel 12px proportional TTF for this site."""
from pathlib import Path
import sys
from fontTools import subset
from fontTools.ttLib import TTFont

font = TTFont(sys.argv[1])
# Fill gaps in the upstream 12px set with original grid drawings.
from fontTools.pens.ttGlyphPen import TTGlyphPen
patterns = {
    '✕': '##.....##/.##...##./..##.##../...###.../....#..../...###.../..##.##../.##...##./##.....##',
    '輩': '...#...#.../####...####/...#...#.../.###...###./...#...#.../#####.#####/.....#...../..#######../..#..#..#../..#######../###########/.....#.....',
    '廊': '.....#...../.##########/.#..#....../.#.####.###/.#.#..#.#.#/.#.####.#.#/.#.#..#.##./.#.####.#.#/.#.#.#..#.#/#..#..#.#.#/#..##..##../........#..',
    '蘑': '...#...#.../###########/...#.#.#.../.##########/.#..#...#../.#.###.###./.#.#.#.#.#./.#.#######./.#..#....../.#.#######./#.#.#....#./....######.',
    '‹': '...../...../...#./..#../.#.../#..../.#.../..#../...#.',
    '›': '...../...../.#.../..#../...#./....#/...#./..#../.#...',
    '−': '......./......./......./......./......./#######',
    '拖': '..#...#..../..#..######/..#..#..#../#####.#.#../..#...#.###/..#..####.#/..##..#.#.#/.##...#.#.#/#.#...#.#../..#...#...#/.##....####',
    '旋': '.#....#..../..#..######/#####.#..../.#..#....../.#...######/.###...#..#/.#.#.#.#.../.#.#.#.####/.#.#.#.#.../#..#.#.#.../#.##.#.####',
    '执': '..#....#.../..#....#.../..#....#.../#####.####./..#....#.#./..##.#.#.#./.##...##.#./#.#....#.#./..#...#..#./..#...#..#./.##..#...##',
    '然': '..#...#.#../.####.#..#./#...#.#..../.#.########/..#...#.#../.#.#.#...#./#...#.....#/.........../.#..#..#.#./.#..#..#..#/#...#..#..#',
    '缘': '..#..#####./.#.......#./#.#...####./##....#..../..#.#######/.#...##..#./#.#.#..##../###..##.#.#/..#.#..##../##...##.#.#/....#..##..',
    '窗': '.....#...../###########/#..#...#..#/.#...#..##./.#########./.#..#....#./.#.#####.#./.#..#.#..#./.#...#...#./.#.##.##.#./.#########.',
    '滚': '.....#...../#..########/.#...#..#../....#.#..#./#....#...../.#..#####../......#..#./..#..###.#./.#..#.#.#../.#.#..#..#./#....##...#',
    '即': '#####.#####/#...#.#...#/#...#.#...#/#####.#...#/#...#.#...#/#...#.#...#/#####.#...#/#..#..#.##./#...#.#..../#.##..#..../##....#....',
    '雾': '.#########./.....#...../###########/#.##.#.##.#/...#####.../..#..##..../...##..###./###..#...../..########./....#....#./..##...###.',
}
for char, grid in patterns.items():
    code = ord(char)
    if code in font.getBestCmap():
        continue
    pen = TTGlyphPen(None)
    rows = grid.split('/')
    for j, row in enumerate(rows):
        for i, pixel in enumerate(row):
            if pixel != '#':
                continue
            x, y = 100*i, 900-100*j
            pen.moveTo((x,y))
            for pt in [(x,y+100),(x+100,y+100),(x+100,y)]:
                pen.lineTo(pt)
            pen.closePath()
    name = f'pixel{code:X}'
    glyph = pen.glyph()
    font['glyf'][name] = glyph
    font['hmtx'][name] = ((max(map(len,rows))+1)*100, 0)
    if 'vmtx' in font:
        font['vmtx'][name] = (1200, 0)
    for table in font['cmap'].tables:
        if table.isUnicode() and table.format in (4,12):
            table.cmap[code] = name
sources = [Path('index.html'), Path('assets/midi/catalog.json'), *Path('src').glob('*.js')]
chars = set(''.join(f.read_text(encoding='utf-8-sig') for f in sources))
chars.update(chr(i) for i in range(32, 127))
missing = [c for c in chars if ord(c) not in font.getBestCmap() and not c.isspace()]
if missing:
    raise ValueError(f'No glyphs for {missing}')
sub = subset.Subsetter()
sub.populate(text=''.join(sorted(chars)))
sub.subset(font)
font.flavor = 'woff2'
font.save('assets/academy.woff2')
print('Glyphs:', len(font.getBestCmap()))
