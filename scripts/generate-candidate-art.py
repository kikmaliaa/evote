"""
Generator ilustrasi potret kandidat bergaya Nusantara (SVG, flat, tanpa wajah realistis).
Jalankan: python3 scripts/generate-candidate-art.py  -> public/kandidat/<slug>.svg
Versi PNG (untuk preview link sosmed) di-render dari SVG ini: public/kandidat/<slug>.png
"""
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "public" / "kandidat"
EMAS, EMAS_TUA, MARUN, MARUN_TUA, KREM = "#D4A62A", "#B8860B", "#7A1F1F", "#4A1010", "#F5EBDD"

def shell(bg_top, figure, motif, label):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750" width="600" height="750" role="img" aria-label="{label}">
  <title>{label}</title>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="{bg_top}"/><stop offset="1" stop-color="{MARUN_TUA}"/>
    </linearGradient>
    <pattern id="kawung" width="48" height="48" patternUnits="userSpaceOnUse">
      <g fill="{EMAS}" fill-opacity="0.13">
        <ellipse cx="15" cy="15" rx="5" ry="10" transform="rotate(-45 15 15)"/>
        <ellipse cx="33" cy="15" rx="5" ry="10" transform="rotate(45 33 15)"/>
        <ellipse cx="15" cy="33" rx="5" ry="10" transform="rotate(45 15 33)"/>
        <ellipse cx="33" cy="33" rx="5" ry="10" transform="rotate(-45 33 33)"/>
        <circle cx="24" cy="24" r="2.5"/>
      </g>
    </pattern>
    <radialGradient id="halo" cx="0.5" cy="0.42" r="0.5">
      <stop offset="0" stop-color="{EMAS}" stop-opacity="0.55"/><stop offset="1" stop-color="{EMAS}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="600" height="750" fill="url(#bg)"/>
  <rect width="600" height="750" fill="url(#kawung)"/>
  <circle cx="300" cy="300" r="260" fill="url(#halo)"/>
  <!-- lengkung gunungan emas -->
  <path d="M300 70 C 420 190 520 330 500 470 L 500 750 L 100 750 L 100 470 C 80 330 180 190 300 70 Z" fill="none" stroke="{EMAS}" stroke-width="4" stroke-opacity="0.85"/>
  <path d="M300 96 C 405 205 492 335 474 466 L 474 750 M126 750 L 126 466 C 108 335 195 205 300 96" fill="none" stroke="{EMAS}" stroke-width="1.5" stroke-opacity="0.5"/>
{figure}
  <!-- pita motif daerah -->
  <g>{motif}</g>
  <rect x="0" y="690" width="600" height="4" fill="{EMAS}"/>
</svg>
'''

def body(attire, collar, skin, neck_extra=""):
    return f'''  <path d="M60 750 C 70 560 170 448 300 440 C 430 448 530 560 540 750 Z" fill="{attire}"/>
  <path d="M228 452 L300 580 L372 452" fill="none" stroke="{collar}" stroke-width="14" stroke-linejoin="round"/>
  <rect x="266" y="364" width="68" height="90" rx="28" fill="{skin}"/>
  {neck_extra}
  <circle cx="300" cy="300" r="80" fill="{skin}"/>'''

def motif_stripes(colors, y=694, h=56):
    w = 600 / len(colors)
    return "".join(f'<rect x="{i*w:.1f}" y="{y}" width="{w+0.5:.1f}" height="{h}" fill="{c}"/>' for i, c in enumerate(colors))

def motif_checker(a, b, y=694, size=28):
    out = []
    for r in range(2):
        for c in range(0, 22):
            out.append(f'<rect x="{c*size}" y="{y+r*size}" width="{size}" height="{size}" fill="{a if (r+c)%2==0 else b}"/>')
    return "".join(out)

def motif_tumpal(base, tri, y=694):
    tris = "".join(f'<path d="M{x} {y+56} L{x+20} {y+12} L{x+40} {y+56} Z" fill="{tri}"/>' for x in range(0, 600, 40))
    return f'<rect x="0" y="{y}" width="600" height="56" fill="{base}"/>' + tris

def motif_parang(base, line, y=694):
    lines = "".join(f'<path d="M{x} {y+56} Q{x+14} {y+28} {x+28} {y} " fill="none" stroke="{line}" stroke-width="7"/>' for x in range(-28, 620, 22))
    return f'<rect x="0" y="{y}" width="600" height="56" fill="{base}"/>' + lines

ART = {}

# 1. Alya Putri: Sunda, siger emas, kebaya hijau
skin = "#D9A37A"
ART["alya-putri"] = shell("#1F4A40", f'''  <ellipse cx="300" cy="330" rx="104" ry="120" fill="#1B120C"/>
{body("#2F5D50", EMAS, skin)}
  <path d="M220 292 Q300 214 380 292 Q300 262 220 292 Z" fill="#1B120C"/>
  <!-- siger Sunda -->
  <path d="M206 262 L236 214 L262 236 L300 168 L338 236 L364 214 L394 262 Q300 236 206 262 Z" fill="{EMAS}" stroke="{EMAS_TUA}" stroke-width="3"/>
  <circle cx="300" cy="206" r="9" fill="{MARUN}"/><circle cx="252" cy="244" r="6" fill="{MARUN}"/><circle cx="348" cy="244" r="6" fill="{MARUN}"/>
  <path d="M206 262 Q300 236 394 262" fill="none" stroke="{KREM}" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>
  <!-- bros kebaya -->
  <circle cx="300" cy="612" r="13" fill="{EMAS}"/><circle cx="300" cy="650" r="9" fill="{EMAS}"/>''',
  motif_tumpal("#1F4A40", EMAS), "Ilustrasi Alya Putri, busana Sunda dengan siger")

# 2. Raka Pratama: Jawa Timur, udeng batik, beskap hitam
skin = "#B97A50"
ART["raka-pratama"] = shell("#3A2A55", f'''{body("#1C1A1F", EMAS, skin)}
  <path d="M222 300 Q228 220 300 214 Q372 220 378 300 Q300 268 222 300 Z" fill="#2A1C12"/>
  <!-- udeng Jawa Timur -->
  <path d="M214 286 Q216 214 300 204 Q384 214 386 286 Q300 252 214 286 Z" fill="#5A3A22"/>
  <path d="M220 268 Q300 236 380 268" fill="none" stroke="{EMAS}" stroke-width="5"/>
  <path d="M224 248 Q300 216 376 248" fill="none" stroke="{EMAS}" stroke-width="2.5" stroke-dasharray="10 8"/>
  <path d="M300 206 L322 172 L340 210 Z" fill="#5A3A22" stroke="{EMAS}" stroke-width="3"/>
  <!-- kancing beskap -->
  <circle cx="300" cy="628" r="8" fill="{EMAS}"/><circle cx="300" cy="664" r="8" fill="{EMAS}"/>
  <path d="M180 540 L230 520 M420 540 L370 520" stroke="{EMAS}" stroke-width="4" stroke-linecap="round"/>''',
  motif_parang("#2A1C12", EMAS_TUA), "Ilustrasi Raka Pratama, busana Jawa Timur dengan udeng")

# 3. Nadia Safitri: Makassar, baju bodo merah, kipas Pakarena, bunga simpolong
skin = "#D59A70"
fan_ribs = "".join(f'<line x1="470" y1="640" x2="{470+130*__import__("math").cos(__import__("math").radians(a)):.1f}" y2="{640-130*__import__("math").sin(__import__("math").radians(a)):.1f}" stroke="{EMAS}" stroke-width="3"/>' for a in range(40, 141, 20))
ART["nadia-safitri"] = shell("#6E1414", f'''  <circle cx="372" cy="232" r="52" fill="#1B120C"/>
  <ellipse cx="300" cy="320" rx="96" ry="104" fill="#1B120C"/>
{body("#C0262D", EMAS, skin)}
  <path d="M222 296 Q300 212 378 296 Q300 258 222 296 Z" fill="#1B120C"/>
  <!-- bunga simpolong emas -->
  <g fill="{EMAS}">
    <circle cx="398" cy="196" r="10"/><circle cx="420" cy="214" r="8"/><circle cx="376" cy="182" r="8"/><circle cx="414" cy="182" r="7"/>
    <path d="M300 222 L300 196 M286 226 L276 204 M314 226 L324 204" stroke="{EMAS}" stroke-width="5" stroke-linecap="round"/>
  </g>
  <circle cx="300" cy="226" r="9" fill="{EMAS}"/>
  <!-- baju bodo transparan -->
  <path d="M110 750 C 130 600 200 520 300 516 C 400 520 470 600 490 750" fill="#E8434B" fill-opacity="0.45"/>
  <path d="M250 520 Q300 560 350 520" fill="none" stroke="{EMAS}" stroke-width="6"/>
  <!-- kipas Pakarena -->
  <path d="M470 640 L {470+130*0.766:.1f} {640-130*0.643:.1f} A 130 130 0 0 0 {470-130*0.766:.1f} {640-130*0.643:.1f} Z" fill="{MARUN}" stroke="{EMAS}" stroke-width="4"/>
  {fan_ribs}''',
  motif_stripes(["#C0262D", EMAS, "#6E1414", EMAS, "#C0262D", "#6E1414"]), "Ilustrasi Nadia Safitri, baju bodo Makassar dengan kipas Pakarena")

# 4. Bima Saputra: Bali, udeng putih, saput emas, poleng
skin = "#B57548"
ART["bima-saputra"] = shell("#1E3D2A", f'''{body("#F2EEE6", EMAS, skin)}
  <path d="M222 300 Q226 224 300 216 Q374 224 378 300 Q300 270 222 300 Z" fill="#1B120C"/>
  <!-- udeng Bali -->
  <path d="M212 286 Q214 212 300 202 Q386 212 388 286 Q300 250 212 286 Z" fill="#FBF8F2" stroke="#D8CFC0" stroke-width="3"/>
  <path d="M260 224 L300 150 L340 224 Z" fill="#FBF8F2" stroke="#D8CFC0" stroke-width="3"/>
  <path d="M220 262 Q300 232 380 262" fill="none" stroke="{EMAS}" stroke-width="5"/>
  <circle cx="300" cy="190" r="7" fill="{EMAS}"/>
  <!-- saput emas -->
  <path d="M96 700 C 140 610 220 590 300 640 C 380 590 460 610 504 700 L 520 750 L 80 750 Z" fill="{EMAS}"/>
  <path d="M110 712 C 160 640 230 626 300 668 C 370 626 440 640 490 712" fill="none" stroke="{MARUN}" stroke-width="4"/>''',
  motif_checker("#111111", "#F5F2EA"), "Ilustrasi Bima Saputra, busana adat Bali dengan udeng")

# 5. Sekar Ayu: Yogyakarta, sanggul, cunduk mentul, kebaya beludru
skin = "#D3A07A"
mentul = "".join(f'<line x1="{x}" y1="230" x2="{x+dx}" y2="{y}" stroke="{EMAS}" stroke-width="3"/><circle cx="{x+dx}" cy="{y}" r="8" fill="{EMAS}"/>' for x, dx, y in [(262, -14, 178), (281, -6, 166), (300, 0, 160), (319, 6, 166), (338, 14, 178)])
ART["sekar-ayu"] = shell("#4A2A12", f'''  <ellipse cx="300" cy="214" rx="72" ry="44" fill="#120B07"/>
  <ellipse cx="300" cy="318" rx="94" ry="100" fill="#120B07"/>
{body("#3A0E12", EMAS, skin)}
  <path d="M222 298 Q300 216 378 298 Q300 260 222 298 Z" fill="#120B07"/>
  {mentul}
  <path d="M232 246 Q300 226 368 246" fill="none" stroke="{EMAS}" stroke-width="4"/>
  <!-- kebaya beludru dengan bordir emas -->
  <path d="M168 560 Q200 600 196 680 M432 560 Q400 600 404 680" fill="none" stroke="{EMAS}" stroke-width="5" stroke-dasharray="3 10" stroke-linecap="round"/>
  <circle cx="300" cy="612" r="12" fill="{EMAS}"/><circle cx="300" cy="648" r="10" fill="{EMAS}"/>''',
  motif_parang("#4A2A12", EMAS), "Ilustrasi Sekar Ayu, busana Jawa Yogyakarta dengan cunduk mentul")

# 6. Daniel Situmorang: Batak, sortali & ulos
skin = "#C08257"
ulos = "".join(f'<path d="M{x} 430 L{x+320} 750" stroke="{c}" stroke-width="{w}"/>' for x, c, w in [(150, "#8B1A1A", 70), (150, "#111111", 10), (196, KREM, 6), (110, "#111111", 8), (178, EMAS, 4)])
ART["daniel-situmorang"] = shell("#3B0F12", f'''{body("#151313", EMAS, skin)}
  <path d="M222 300 Q224 222 300 214 Q376 222 378 300 Q300 272 222 300 Z" fill="#141010"/>
  <!-- sortali Batak -->
  <rect x="214" y="246" width="172" height="34" rx="12" fill="#8B1A1A"/>
  <rect x="214" y="254" width="172" height="6" fill="#111111"/><rect x="214" y="266" width="172" height="4" fill="{KREM}"/>
  <path d="M370 250 L410 236 L404 290 Z" fill="#8B1A1A" stroke="#111111" stroke-width="3"/>
  <circle cx="300" cy="262" r="10" fill="{EMAS}"/>
  <!-- selempang ulos -->
  <g clip-path="url(#torso)">{ulos}</g>
  <clipPath id="torso"><path d="M60 750 C 70 560 170 448 300 440 C 430 448 530 560 540 750 Z"/></clipPath>''',
  motif_stripes(["#8B1A1A", "#111111", KREM, "#8B1A1A", "#111111", EMAS, "#8B1A1A", "#111111"]), "Ilustrasi Daniel Situmorang, busana Batak dengan sortali dan ulos")

OUT.mkdir(parents=True, exist_ok=True)
for slug, svg in ART.items():
    (OUT / f"{slug}.svg").write_text(svg)
    print("ok", slug, len(svg), "bytes")
