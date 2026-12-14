#!/usr/bin/env python3
"""Render KEEPERS OF THE NINTH LIGHT screenshots with a stdlib rasterizer.
Mirrors game/src/art.js scenes: ?shot=hero, ?shot=campaign, ?shot=boss.
No PIL, no browser: polygons/ellipses/gradients painted pixel by pixel."""
import math, os, struct, zlib

W, H = 1024, 640
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "screenshots")

FONT = {
"A":".###.#...##...#######...##...##...#","B":"####.#...##...#####.#...##...#####.",
"C":".#####....#....#....#....#.....####","D":"####.#...##...##...##...##...#####.",
"E":"######....#....####.#....#....#####","F":"######....#....####.#....#....#....",
"G":".#####....#....#.####...##...#.###.","H":"#...##...##...#######...##...##...#",
"I":".###...#....#....#....#....#...###.","J":"..###....#....#....#....##..#..##..",
"K":"#...##..#.#.#..##...#.#..#..#.#...#","L":"#....#....#....#....#....#....#####",
"M":"#...###.###.#.##.#.##...##...##...#","N":"#...###..###..##.#.##..###..###...#",
"O":".###.#...##...##...##...##...#.###.","P":"####.#...##...#####.#....#....#....",
"Q":".###.#...##...##...##.#.##..#..##.#","R":"####.#...##...#####.#.#..#..#.#...#",
"S":".#####....#.....###.....#....#####.","T":"#####..#....#....#....#....#....#..",
"U":"#...##...##...##...##...##...#.###.","V":"#...##...##...##...##...#.#.#...#..",
"W":"#...##...##...##.#.##.#.###.###...#","X":"#...#.#.#...#....#....#...#.#.#...#",
"Y":"#...##...#.#.#...#....#....#....#..","Z":"#####....#...#...#...#...#....#####",
"0":".###.#..###.#.###..##...##...#.###.","1":"..#...##....#....#....#....#...###.",
"2":".###.#...#....#...#...#...#...#####","3":"#####...#...#....###......#....###.",
"4":"...#....##...#.#..#.#####...#....#.","5":"######....####.....#....##...#.###.",
"6":".###.#....#....####.#...##...#.###.","7":"#####....#...#...#....#....#....#..",
"8":".###.#...##...#.###.#...##...#.###.","9":".###.#...##...#.####....#....#.###.",
" ":"...................................","-":"...............#####...............",
":":"......##....##..........##....##...",".":"............................##..##.",
",":"............................##..#..","/":"....#....#...#....#...#....#....#..",
"+":".......#....#..#####..#....#.......","'":"..#...#............................",
"!":"..#....#....#....#....#.........#..","(": "...#...#...#....#....#.....#.....#.",
")":"..#.....#.....#....#....#...#...#..","&":".##..#..#.#.#...#...#.#.##..#..##.#",
}

def lerp(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))
def hx(s): return tuple(int(s[i:i+2], 16) for i in (1, 3, 5))

class Canvas:
    def __init__(self):
        self.px = bytearray(W * H * 3)
    def set(self, x, y, col, a=1.0):
        if 0 <= x < W and 0 <= y < H:
            i = (y * W + x) * 3
            if a >= 1: self.px[i:i+3] = bytes(col)
            else:
                for k in range(3):
                    self.px[i+k] = int(self.px[i+k] * (1-a) + col[k] * a)
    def rect(self, x0, y0, x1, y1, col, a=1.0):
        for y in range(max(0,int(y0)), min(H,int(y1))):
            for x in range(max(0,int(x0)), min(W,int(x1))):
                self.set(x, y, col, a)
    def vgrad(self, y0, y1, stops):
        for y in range(int(y0), int(y1)):
            t = (y - y0) / max(1, y1 - y0)
            for (t0,c0),(t1,c1) in zip(stops, stops[1:]):
                if t0 <= t <= t1:
                    col = lerp(c0, c1, (t-t0)/max(1e-9,t1-t0)); break
            else: col = stops[-1][1]
            self.rect(0, y, W, y+1, col)
    def poly(self, pts, col, a=1.0):
        ys = [p[1] for p in pts]
        for y in range(max(0,int(min(ys))), min(H,int(max(ys))+1)):
            nodes = []
            for (x0,y0),(x1,y1) in zip(pts, pts[1:]+pts[:1]):
                if (y0 <= y < y1) or (y1 <= y < y0):
                    nodes.append(x0 + (y-y0)*(x1-x0)/(y1-y0))
            nodes.sort()
            for i in range(0, len(nodes)-1, 2):
                for x in range(max(0,int(nodes[i])), min(W,int(nodes[i+1])+1)):
                    self.set(x, y, col, a)
    def ellipse(self, cx, cy, rx, ry, col, a=1.0):
        for y in range(max(0,int(cy-ry)), min(H,int(cy+ry)+1)):
            t = 1 - ((y-cy)/ry)**2
            if t < 0: continue
            dx = rx * math.sqrt(t)
            for x in range(max(0,int(cx-dx)), min(W,int(cx+dx)+1)):
                self.set(x, y, col, a)
    def circle(self, cx, cy, r, col, a=1.0): self.ellipse(cx, cy, r, r, col, a)
    def line(self, x0, y0, x1, y1, col, w=3, a=1.0):
        n = max(2, int(math.hypot(x1-x0, y1-y0)))
        for i in range(n+1):
            t = i/n
            self.circle(x0+(x1-x0)*t, y0+(y1-y0)*t, w/2, col, a)
    def text(self, s, x, y, scale=3, col=(255,233,184), shadow=True):
        cx = x
        for ch in s.upper():
            glyph = FONT.get(ch, FONT[" "]).ljust(35, ".")[:35]
            for row in range(7):
                for c in range(5):
                    if glyph[row*5+c] == "#":
                        if shadow:
                            self.rect(cx+c*scale+2, y+row*scale+2,
                                      cx+(c+1)*scale+2, y+(row+1)*scale+2, (10,12,28), .8)
                        self.rect(cx+c*scale, y+row*scale,
                                  cx+(c+1)*scale, y+(row+1)*scale, col)
            cx += 6*scale
        return cx - x
    def save(self, name):
        raw = bytearray()
        for y in range(H):
            raw.append(1)  # Sub filter
            row = self.px[y*W*3:(y+1)*W*3]
            prev = bytes(3)
            out = bytearray()
            for i in range(0, len(row), 3):
                px = row[i:i+3]
                out += bytes((px[k]-prev[k]) & 255 for k in range(3))
                prev = bytes(px)
            raw += out
        def chunk(tag, data):
            c = struct.pack(">I", len(data)) + tag + data
            return c + struct.pack(">I", zlib.crc32(tag+data) & 0xffffffff)
        png = (b"\x89PNG\r\n\x1a\n"
               + chunk(b"IHDR", struct.pack(">IIBBBBB", W, H, 8, 2, 0, 0, 0))
               + chunk(b"IDAT", zlib.compress(bytes(raw), 9))
               + chunk(b"IEND", b""))
        os.makedirs(OUT, exist_ok=True)
        with open(os.path.join(OUT, name), "wb") as f: f.write(png)
        print(name, len(png), "bytes")

def sky(c, storm=False):
    if storm:
        c.vgrad(0, H, [(0,hx("#0d1430")),(0.45,hx("#2c2a52")),(0.72,hx("#6e4460")),
                       (0.85,hx("#c97a52")),(1,hx("#1c344e"))])
    else:
        c.vgrad(0, H, [(0,hx("#1b2340")),(0.42,hx("#4a3a63")),(0.68,hx("#c96a4e")),
                       (0.82,hx("#f2b06a")),(1,hx("#2a4a63"))])
    c.circle(W*.80, H*.28, 62, hx("#ffe9b8"), .18)
    c.circle(W*.80, H*.28, 36, hx("#ffe9b8"))
    c.circle(W*.80-14, H*.28-8, 30, hx("#f7d9a0"), .55)
    for i in range(90):
        c.rect((i*137.5) % W, (i*89.3) % (H*.42), (i*137.5) % W+2,
               (i*89.3) % (H*.42)+2, (255,255,255), .3+.5*((i*7) % 10)/10)
    for base, amp, col, ph, a in [(H*.60,26,hx("#3a3056"),1.7,.8),(H*.71,20,hx("#262c48"),4.1,.95)]:
        pts = [(0,H)] + [(x, base+math.sin(x*.008+ph)*amp+math.sin(x*.021+ph*2)*amp*.4)
                         for x in range(0, W+24, 24)] + [(W,H)]
        c.poly(pts, col, a)
    c.vgrad(H*.74, H, [(0,hx("#35607e")),(1,hx("#12283e"))])
    for i in range(110):
        y = H*.76 + ((i*53) % int(H*.22)); x = (i*197.3) % W
        c.line(x, y, x+18+((i*11) % 30), y, hx("#ffcd8c"), 2, .15+.3*((i*3) % 7)/7)
    for i in range(7):  # gulls
        x, y, s = W*(.14+i*.11), H*(.13+((i*29) % 12)/100), 10+((i*7) % 6)
        c.line(x-s, y, x, y-s*.6, hx("#14182c"), 3, .85)
        c.line(x, y-s*.6, x+s, y, hx("#14182c"), 3, .85)

def rocks(c, seed=1):
    for i in range(14):
        x = (i*173+seed*61) % W; y = H*.82+((i*97) % int(H*.15)); s = 30+((i*41) % 60)
        c.poly([(x-s,y),(x-s*.4,y-s*.55),(x+s*.25,y-s*.72),(x+s,y)], hx("#2c3247"))
        c.poly([(x-s*.4,y-s*.55),(x+s*.25,y-s*.72),(x+s*.1,y-s*.2),(x-s*.15,y-s*.25)],
               hx("#ffbe82"), .22)
        c.line(x-s*1.05, y+4, x, y+10, hx("#e1f5fa"), 3, .6)
        c.line(x, y+10, x+s*1.05, y+4, hx("#e1f5fa"), 3, .6)

def lighthouse(c, x, base, h, beam_to=None):
    w = h*.20
    c.ellipse(x, base+8, w*1.8, 15, hx("#0a0e1c"), .5)
    for i in range(6):
        y0, y1 = base-h*i/6, base-h*(i+1)/6
        w0, w1 = w*(1-i*.07), w*(1-(i+1)*.07)
        c.poly([(x-w0/2,y0),(x+w0/2,y0),(x+w1/2,y1),(x-w1/2,y1)],
               hx("#b8433a") if i % 2 else hx("#f0e4cc"))
        c.poly([(x,y0),(x+w0/2,y0),(x+w1/2,y1),(x,y1)], hx("#1e1432"), .30)
        c.poly([(x-w0/2,y0),(x-w0*.28,y0),(x-w1*.28,y1),(x-w1/2,y1)], (255,255,255), .18)
    top = base - h
    c.rect(x-w*.44, top-10, x+w*.44, top+2, hx("#26304a"))
    for r, a in [(70,.14),(48,.22),(30,.35)]:
        c.circle(x, top-30, r, hx("#ffd98a"), a)
    c.rect(x-w*.27, top-48, x+w*.27, top-12, hx("#ffe9a8"))
    c.rect(x-w*.27, top-48, x-w*.27+4, top-12, hx("#26304a"))
    c.rect(x+w*.27-4, top-48, x+w*.27, top-12, hx("#26304a"))
    c.poly([(x-w*.42,top-48),(x,top-48-h*.12),(x+w*.42,top-48)], hx("#8c332c"))
    c.circle(x, top-48-h*.12, 5, hx("#ffd98a"))
    for f in (.28,.52,.76):
        c.rect(x-5, base-h*f, x+5, base-h*f+15, hx("#ffe9a8"))
    c.poly([(x-10,base),(x-10,base-28),(x,base-42),(x+10,base-28),(x+10,base)], hx("#26304a"))
    if beam_to:
        bx, by = beam_to
        dx, dy = bx-x, by-(top-30); L = math.hypot(dx,dy)
        px, py = -dy/L, dx/L; spread = L*.17
        for k, a in [(1.0,.16),(.72,.20),(.45,.26),(.22,.34)]:
            c.poly([(x,top-30),(bx+px*spread*k,by+py*spread*k),
                    (bx-px*spread*k,by-py*spread*k)], hx("#ffecaa"), a)
        c.circle(bx, by, 90, hx("#ffe9a8"), .16)
        c.circle(bx, by, 48, hx("#ffe9a8"), .20)
    return x, top-30

def keeper(c, x, y, s, color, weapon="lantern", lit=True, face=1):
    c.ellipse(x, y+3, s*.64, s*.17, hx("#080c18"), .5)
    col = hx(color)
    c.poly([(x-s*.36,y),(x-s*.21,y-s*.98),(x+s*.21,y-s*.98),(x+s*.40,y)], col)
    c.poly([(x,y),(x,y-s*.98),(x+s*.21,y-s*.98),(x+s*.40,y)], (0,0,0), .26)
    c.poly([(x-s*.36,y),(x-s*.21,y-s*.98),(x-s*.08,y-s*.98),(x-s*.14,y)], (255,255,255), .20)
    c.rect(x-s*.31, y-s*.44, x+s*.33, y-s*.33, hx("#3a2c20"))
    c.rect(x-s*.05, y-s*.44, x+s*.07, y-s*.33, hx("#d8a83a"))
    c.rect(x-s*.36, y-s*.08, x-s*.08, y, hx("#2c2018"))
    c.rect(x+s*.10, y-s*.08, x+s*.38, y, hx("#2c2018"))
    c.circle(x, y-s*1.14, s*.22, hx("#e8b48c"))
    c.ellipse(x+face*s*.05, y-s*1.00, s*.17, s*.14, hx("#e8e2d4"))
    c.ellipse(x, y-s*1.30, s*.36, s*.11, hx("#c9a227"))
    c.ellipse(x, y-s*1.32, s*.21, s*.17, hx("#d8b437"))
    c.circle(x+face*s*.11, y-s*1.16, max(2,s*.038), hx("#181818"))
    c.line(x+face*s*.17, y-s*.84, x+face*s*.50, y-s*.56, col, s*.16)
    hx_, hy = x+face*s*.50, y-s*.56
    if weapon == "harpoon":
        c.line(hx_-face*s*.12, hy+s*.38, hx_+face*s*.38, hy-s*.80, hx("#7a5a38"), s*.07)
        c.poly([(hx_+face*s*.38,hy-s*.80),(hx_+face*s*.23,hy-s*.54),
                (hx_+face*s*.52,hy-s*.57)], hx("#cfd8e2"))
    elif weapon == "bell":
        c.ellipse(hx_, hy+s*.06, s*.19, s*.17, hx("#d8a83a"))
        c.rect(hx_-s*.21, hy+s*.04, hx_+s*.21, hy+s*.12, hx("#b8892a"))
    elif weapon == "net":
        for i in range(-2,3):
            c.line(hx_, hy, hx_+face*s*.55, hy+s*.38+i*s*.14, hx("#e6e1cd"), 2, .9)
        c.line(hx_+face*s*.55, hy+s*.10, hx_+face*s*.55, hy+s*.66, hx("#e6e1cd"), 2, .9)
    else:
        if lit:
            for r,a in [(s*.95,.15),(s*.6,.22),(s*.34,.3)]:
                c.circle(hx_, hy+s*.12, r, hx("#ffe9a8"), a)
        c.rect(hx_-s*.12, hy-s*.07, hx_+s*.12, hy+s*.30, hx("#26304a"))
        c.rect(hx_-s*.075, hy, hx_+s*.075, hy+s*.23, hx("#ffe9a8") if lit else hx("#5a6474"))
    if not lit:
        c.ellipse(x, y-s*.64, s*.58, s*.82, hx("#10162c"), .48)

def leviathan(c, x, y, s, hue_shift=0, face=-1):
    c.ellipse(x, y+s*.12, s*1.7, s*.24, hx("#08101e"), .55)
    body, belly, fin = hx("#1e5a66"), hx("#4f9e9a"), hx("#2e8e7e")
    if hue_shift: body, belly, fin = hx("#3a3a6e"), hx("#7a6ec9"), hx("#5a4e9e")
    for i in range(5):
        bx, by, r = x+face*i*s*.54, y-math.sin(i*.9)*s*.58, s*(.66-i*.07)
        c.circle(bx, by, r, body)
        c.circle(bx-r*.28, by-r*.34, r*.72, belly, .75)
        c.circle(bx-r*.42, by-r*.48, r*.34, (255,255,255), .20)
        c.poly([(bx,by-r*.82),(bx-face*r*.6,by-r*1.5),(bx+face*r*.38,by-r*.66)], fin)
        c.poly([(bx,by-r*.82),(bx-face*r*.6,by-r*1.5),(bx-face*r*.18,by-r*.78)], (255,255,255), .18)
    hx_, hy = x+face*s*2.45, y-s*1.32
    c.ellipse(hx_, hy, s*.82, s*.55, body)
    c.ellipse(hx_-s*.2, hy-s*.24, s*.55, s*.34, belly, .8)
    c.ellipse(hx_+face*s*.45, hy+s*.36, s*.55, s*.21, body)
    c.ellipse(hx_+face*s*.30, hy+s*.20, s*.42, s*.13, hx("#7e2e3a"))
    for i in range(6):
        tx = hx_+face*(s*.02+i*s*.16)
        c.poly([(tx,hy+s*.20),(tx+face*s*.07,hy+s*.50),(tx+face*s*.14,hy+s*.18)], hx("#f4ecd8"))
    for r,a in [(s*.30,.25),(s*.20,.4)]:
        c.circle(hx_-face*s*.20, hy-s*.22, r, hx("#ffd23a"), a)
    c.circle(hx_-face*s*.20, hy-s*.22, s*.14, hx("#ffd23a"))
    c.ellipse(hx_-face*s*.20, hy-s*.22, s*.05, s*.12, hx("#141824"))
    for i in range(5):
        c.circle(hx_-s*.42+i*s*.21, hy-s*.52-math.sin(i)*s*.07, s*.075, hx("#f0ebdc"), .9)
    for i in range(30):
        a, r = i*2.4, s*(.75+((i*37) % 40)/40)
        c.circle(x+math.cos(a)*r*1.7, y+math.sin(a)*r*.24, s*.05, hx("#dcf0fa"), .8)

def banner(c, title, sub):
    c.rect(0, 0, W, 78, hx("#0c1022"), .86)
    c.rect(0, 78, W, 82, hx("#c9a227"))
    c.text(title, 26, 14, 4, hx("#ffd98a"))
    c.text(sub, 28, 50, 2, hx("#e8e2d4"))

def hero():
    c = Canvas(); sky(c); rocks(c, 5)
    leviathan(c, 800, 470, 105)
    lighthouse(c, 150, 585, 440, beam_to=(640, 330))
    keeper(c, 420, 610, 118, "#c9432e", "harpoon", True)
    keeper(c, 545, 622, 96, "#2e6e8e", "lantern", True)
    keeper(c, 320, 628, 82, "#3a7a4a", "bell", True)
    keeper(c, 905, 618, 78, "#6e4a8e", "net", False, face=-1)
    banner(c, "KEEPERS OF THE NINTH LIGHT",
           "ONLY KEEPERS IN THE BEAM CAN STRIKE - IT ROTATES EVERY TURN")
    c.save("1-hero-beam.png")

def campaign():
    c = Canvas(); sky(c); rocks(c, 3)
    lighthouse(c, 105, 600, 400, beam_to=(560, 300))
    modes = [("THE LONG WATCH","120 CHARTS",42),("HARBOUR SKIRMISH","ANY CHART",205),
             ("STORM SIEGE","HOLD THE LAMP",265),("KEEPER'S DUEL","ONE BEAM",350),
             ("SPRING TIDE","ENDLESS WAVES",160),("OIL RACE","HAUL THE CASKS",185),
             ("LEVIATHAN RUSH","36 BOSSES",20)]
    for i,(name,sub,hue) in enumerate(modes):
        x, y = 205+i*114, 100
        import colorsys
        col = tuple(int(v*255) for v in colorsys.hsv_to_rgb(hue/360,.55,.42))
        edge = tuple(int(v*255) for v in colorsys.hsv_to_rgb(hue/360,.75,.85))
        c.rect(x, y, x+104, y+92, col, .94)
        c.rect(x, y, x+104, y+4, edge); c.rect(x, y+88, x+104, y+92, edge)
        c.circle(x+52, y+30, 17, edge, .9)
        c.circle(x+52, y+30, 9, hx("#ffe9a8"))
        words = name.split(); lines, cur = [], ""
        for wd in words:
            if len(cur+" "+wd) > 8: lines.append(cur); cur = wd
            else: cur = (cur+" "+wd).strip()
        lines.append(cur)
        for j,ln in enumerate(lines[:3]):
            sc = 2 if len(ln) <= 8 else 1
            c.text(ln, x+52-len(ln)*3*sc, y+52+j*14, sc, hx("#ffe9b8"), shadow=False)
    import colorsys
    for i in range(120):
        col_i, row = i % 20, i//20
        x, y = 232+col_i*38, 248+row*54
        realm, stage = i//10, i%10
        boss = stage == 9
        col = hx("#ffd98a") if boss else tuple(
            int(v*255) for v in colorsys.hsv_to_rgb((realm*30 % 360)/360,.5,.32+stage*.035))
        c.poly([(x,y-17),(x+17,y),(x,y+17),(x-17,y)], col)
        c.poly([(x,y-17),(x+17,y),(x,y)], (255,255,255), .18)
        if boss: c.circle(x, y, 5, hx("#8c332c"))
    c.rect(0, H-52, W, H, hx("#0c1022"), .88)
    c.text("7 MODES - 120 MAPS - 128 KEEPERS - 64 ABILITIES - 48 RELICS - 36 LEVIATHANS",
           36, H-36, 2, hx("#ffe9b8"))
    banner(c, "THE LONG WATCH", "12 DROWNING COASTS X 10 CHARTS - GOLD LANTERN = LEVIATHAN")
    c.save("2-campaign-chart.png")

def boss():
    c = Canvas(); sky(c, storm=True); rocks(c, 9)
    leviathan(c, 660, 500, 150, hue_shift=1)
    lighthouse(c, 130, 590, 460, beam_to=(430, 300))
    keeper(c, 330, 620, 105, "#c9432e", "harpoon", True)
    keeper(c, 465, 632, 88, "#2e6e8e", "lantern", True)
    keeper(c, 920, 624, 80, "#3a7a4a", "bell", False, face=-1)
    c.rect(0, H-64, W, H, hx("#0c1022"), .9)
    c.text("MORVAIN, WHO DROWNS LAMPS", 26, H-50, 3, hx("#ffd98a"))
    c.rect(560, H-46, 990, H-28, hx("#3a1420"))
    c.rect(562, H-44, 562+300, H-30, hx("#e05a4e"))
    c.text("HP 342", 920, H-22, 2, hx("#e8e2d4"))
    banner(c, "THE TIDE THAT TOOK EIGHT LIGHTS",
           "36 LEVIATHANS - IN DARKNESS THEY HIT HARDER")
    c.save("3-leviathan.png")

if __name__ == "__main__":
    hero(); campaign(); boss()
