"""Builds the English shoe boards (Shoe, Mobile-Shoe and their dark/tablet wrappers) from the Product boards.

The shoe: Nike Men's Zoom Vapor 12 HC, its seven colourways and EU sizes (shoe.json, exported from the catalogue).
Run before ka_boards.py: python3 shoe_boards.py <canvas/project dir> <shoe.json>
Also drops the stringing perk from the bag Product boards (the site shows it on rackets only).
"""
import json
import re
import sys

D, SHOE = sys.argv[1], sys.argv[2]
shoe = json.load(open(SHOE, encoding="utf-8"))
EUR = {o["name"]: round(o["price"] / 2.91, 2) for o in shoe["colours"]}  # the boards keep euro sources, like the site


def read(name):
    with open(f"{D}/{name}.dc.html", encoding="utf-8") as f:
        return f.read()


def write(name, text):
    with open(f"{D}/{name}.dc.html", "w", encoding="utf-8") as f:
        f.write(text)


SHOE_SVG = ('<svg viewBox="0 0 160 100" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" style="width: 72%; transform: rotate(-10deg)">'
            '<path d="M12 72c0-18 16-28 36-32l24-10c12 16 34 22 60 26 14 2 18 10 16 20H12z" fill="{{paint}}"></path>'
            '<path d="M12 76h136l-2 10H14z" fill="currentColor"></path><path d="M66 38l8 12M76 34l8 14M86 36l6 14" stroke-width="3.5"></path></svg>')

COLOURS = """<div style="display: flex; flex-direction: column; gap: 12px">
<p style="margin: 0"><strong>Colour</strong> <span style="color: var(--muted)">{{colour}}</span></p>
<ul aria-label="Colours" %(railAttr)s style="display: flex; %(wrap)s gap: %(gap)s; margin: %(ulMargin)s; padding: %(ulPad)s; list-style: none%(scroll)s">
<sc-for list="{{colourOptions}}" as="c" hint-placeholder-count="7"><li style="flex: none"><a href="%(self)s" onClick="{{c.pick}}" aria-label="{{c.name}}" aria-current="{{c.current}}" title="{{c.name}}" style="display: flex; align-items: center; justify-content: center; width: %(tile)s; height: %(tile)s; border: 2px solid {{c.border}}; border-radius: %(radius)s; background: var(--surface); box-shadow: inset 0 0 0 2px var(--surface)"><span style="width: 30px; height: 30px; border: 1px solid rgba(0,0,0,0.15); border-radius: 999px; background: {{c.swatch}}"></span></a></li></sc-for>
</ul>
</div>
"""

SIZES = """<div style="display: flex; flex-direction: column; gap: 12px">
<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px"><strong id="size-label">Size (EU)</strong><a href="%(guide)s" style="display: flex; align-items: center; min-height: 44px; font-size: 14px; font-weight: 700; text-decoration: underline">Size guide</a></div>
<div role="group" aria-labelledby="size-label" style="display: grid; grid-template-columns: %(cols)s; gap: 8px">
<sc-for list="{{sizes}}" as="s" hint-placeholder-count="11"><button type="button" class="chip" aria-pressed="{{s.pressed}}" onClick="{{s.pick}}" style="justify-content: center; padding: 0; background: {{s.bg}}; color: {{s.fg}}; border-color: {{s.border}}">{{s.label}}</button></sc-for>
</div>
<sc-if value="{{needSize}}" hint-placeholder-val="{{ false }}"><p role="alert" style="margin: 0; color: var(--sale); font-weight: 700">Choose your size first.</p></sc-if>
</div>
"""

DESKTOP_TOP = """<nav aria-label="Breadcrumb" style="margin-bottom: 28px; font-size: 14px; color: var(--muted)"><a href="Main.dc.html" style="color: var(--muted)">Home</a> / <a href="Shop.dc.html" style="color: var(--muted)">Shop</a> / <a href="Shop.dc.html" style="color: var(--muted)">Nike</a> / Men's Zoom Vapor 12 HC {{colour}}</nav>

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 56px; align-items: start">
<div style="position: relative; aspect-ratio: 1; display: flex; align-items: center; justify-content: center; border-radius: 32px; background: #161C19; color: #FFFFFF">%(svg)s</div>

<div style="display: flex; flex-direction: column; gap: 20px">
<span style="color: var(--muted)">Nike · Hard court</span>
<h1 style="margin: 0; font-family: 'Unbounded', 'Noto Sans Georgian', sans-serif; font-weight: 900; font-size: clamp(34px, 4.2vw, 56px); line-height: 1; letter-spacing: -0.04em">Men's Zoom Vapor 12 HC {{colour}}</h1>
<p style="margin: 0; font-size: 28px; font-weight: 800">{{price}}</p>
<p style="max-width: 540px; margin: 0; color: var(--muted); font-size: 17px; line-height: 1.6">Nike Zoom Vapor 12 for men, with a hard court outsole. Colour: {{colour}}.</p>

%(colours)s
%(sizes)s
<div style="display: flex; flex-direction: column; gap: 16px">
<div style="display: flex; flex-wrap: wrap; gap: 12px">
<div role="group" aria-label="Quantity" style="display: flex; align-items: center; height: 54px; border: 1.5px solid var(--line); border-radius: 999px">
<button type="button" aria-label="Decrease quantity" onClick="{{dec}}" style="width: 48px; height: 100%%; border: 0; background: none; color: var(--text); font: inherit; font-size: 20px; font-weight: 700; cursor: pointer">−</button>
<span aria-live="polite" style="min-width: 24px; text-align: center; font-weight: 800">{{qty}}</span>
<button type="button" aria-label="Increase quantity" onClick="{{inc}}" style="width: 48px; height: 100%%; border: 0; background: none; color: var(--text); font: inherit; font-size: 20px; font-weight: 700; cursor: pointer">+</button>
</div>
<button type="button" onClick="{{add}}" style="flex: 1 1 240px; min-height: 54px; padding: 0 28px; border: 0; border-radius: 999px; background: var(--text); color: var(--bg); font: inherit; font-weight: 800; font-size: 16px; cursor: pointer">Add to cart · {{lineTotal}}</button>
</div>
<sc-if value="{{added}}" hint-placeholder-val="{{ false }}"><p role="status" style="margin: 0">Added to your cart. <a href="Cart.dc.html" style="font-weight: 800; text-decoration: underline">View cart →</a></p></sc-if>
</div>

<ul style="display: flex; flex-direction: column; gap: 12px; margin: 0; padding: 20px; list-style: none; border-radius: 28px; border: 1px solid var(--line); background: var(--surface)">
<li>✓ Next-day dispatch</li>
</ul>

<dl style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 24px; margin: 0">
<sc-for list="{{specs}}" as="s" hint-placeholder-count="5"><div style="display: flex; justify-content: space-between; padding-bottom: 10px; border-bottom: 1px dashed var(--line)"><dt style="color: var(--muted)">{{s.k}}</dt><dd style="margin: 0; font-weight: 700">{{s.v}}</dd></div></sc-for>
</dl>
</div>
</div>

"""

MOBILE_TOP = """<nav aria-label="Breadcrumb" style="padding: 0 16px; font-size: 13px; color: var(--muted)"><a href="Mobile-Home.dc.html" style="color: var(--muted)">Home</a> / <a href="Mobile-Shop.dc.html" style="color: var(--muted)">Nike</a> / Men's Zoom Vapor 12 HC {{colour}}</nav>
<div style="position: relative; margin: 14px 16px 0; aspect-ratio: 1; display: flex; align-items: center; justify-content: center; border-radius: 28px; background: #161C19; color: #FFFFFF">%(svg)s</div>

<div style="display: flex; flex-direction: column; gap: 16px; padding: 22px 16px 0">
<div style="display: flex; flex-direction: column; gap: 8px">
<span style="color: var(--muted)">Nike · Hard court</span>
<h1 style="margin: 0; font-family: 'Unbounded', 'Noto Sans Georgian', sans-serif; font-weight: 900; font-size: 34px; line-height: 1; letter-spacing: -0.04em">Men's Zoom Vapor 12 HC {{colour}}</h1>
<p style="margin: 0; font-size: 24px; font-weight: 800">{{price}}</p>
</div>
<p style="margin: 0; color: var(--muted); font-size: 16px; line-height: 1.6">Nike Zoom Vapor 12 for men, with a hard court outsole. Colour: {{colour}}.</p>
%(colours)s
%(sizes)s
<ul style="display: flex; flex-direction: column; gap: 10px; margin: 0; padding: 18px; list-style: none; border-radius: 22px; border: 1px solid var(--line); background: var(--surface)">
<li>✓ Next-day dispatch</li>
</ul>
<details open style="border-top: 1px solid var(--line)">
<summary style="display: flex; align-items: center; min-height: 56px; font-weight: 800; cursor: pointer">Specifications</summary>
<dl style="display: flex; flex-direction: column; gap: 10px; margin: 0 0 16px">
<sc-for list="{{specs}}" as="s" hint-placeholder-count="5"><div style="display: flex; justify-content: space-between; gap: 12px; padding-bottom: 10px; border-bottom: 1px dashed var(--line)"><dt style="color: var(--muted)">{{s.k}}</dt><dd style="margin: 0; font-weight: 700; text-align: right">{{s.v}}</dd></div></sc-for>
</dl>
</details>
</div>

"""

COLOUR_DATA = json.dumps([{"name": o["name"], "swatch": o["swatch"], "price": EUR[o["name"]]} for o in shoe["colours"]])
SIZE_DATA = json.dumps(shoe["sizes"])

STATE_AND_VALS = """    const shoe = %(colours)s;
    const sizeList = %(sizes)s;
    const current = shoe.find((c) => c.name === this.state.colour) || shoe[0];
    const pick = (name) => (e) => { if (e && e.preventDefault) e.preventDefault(); this.setState({ colour: name }); };
    const shoeVals = {
      colour: current.name,
      paint: current.swatch[0],
      price: money(current.price),
      lineTotal: money(current.price * this.state.qty),
      colourOptions: shoe.map((c) => ({
        name: c.name, pick: pick(c.name), current: c.name === current.name ? 'true' : 'false', border: c.name === current.name ? 'var(--text)' : 'var(--line)',
        swatch: c.swatch.length > 1 ? 'linear-gradient(135deg, ' + c.swatch[0] + ' 50%%, ' + c.swatch[1] + ' 50%%)' : c.swatch[0]
      })),
      sizes: sizeList.map((s) => {
        const on = s === this.state.size;
        return {
          label: s, pressed: on ? 'true' : 'false', bg: on ? 'var(--text)' : 'var(--surface)', fg: on ? 'var(--bg)' : 'var(--text)',
          border: on ? 'var(--text)' : this.state.needSize ? 'var(--sale)' : 'var(--line)',
          pick: () => this.setState({ size: s, needSize: false })
        };
      }),
      size: this.state.size || '',
      needSize: this.state.needSize,
      specs: [{ k: 'Brand', v: 'Nike' }, { k: 'Model', v: 'Zoom Vapor 12' }, { k: 'For', v: 'Men' }, { k: 'Court', v: 'Hard court' }, { k: 'Colour', v: current.name }]
    };
"""


def build(src_name, out_name, kind):
    s = read(src_name)
    self_href = f"{out_name}.dc.html"
    guide = "Mobile-Info.dc.html" if kind == "mobile" else "Info.dc.html"
    if kind == "mobile":
        colours = COLOURS % {"railAttr": 'class="rail"', "wrap": "", "gap": "8px", "ulMargin": "0 -16px", "ulPad": "2px 16px 4px", "scroll": "; overflow-x: auto", "self": self_href, "tile": "52px", "radius": "14px"}
        top = MOBILE_TOP % {"svg": SHOE_SVG, "colours": colours, "sizes": SIZES % {"guide": guide, "cols": "repeat(5, minmax(0, 1fr))"}}
    else:
        colours = COLOURS % {"railAttr": "", "wrap": "flex-wrap: wrap;", "gap": "10px", "ulMargin": "0", "ulPad": "0", "scroll": "", "self": self_href, "tile": "60px", "radius": "16px"}
        top = DESKTOP_TOP % {"svg": SHOE_SVG, "colours": colours, "sizes": SIZES % {"guide": guide, "cols": "repeat(auto-fill, minmax(72px, 1fr))"}}
    a = s.index('<nav aria-label="Breadcrumb"')
    b = s.index('<section aria-labelledby="related"')
    s = s[:a] + top + s[b:]
    s = re.sub(r'<sc-if value="\{\{viewerOpen\}\}".*?</sc-if>\n', "", s, count=1, flags=re.S)
    assert "viewer" not in s.split("<script")[0], out_name
    s = s.replace("Added Team 6 Pack {{colour}}. ", "Added Zoom Vapor 12 · EU {{size}}. ")
    s = re.sub(r"<title>.*?</title>", f"<title>Baseline — Nike Men's Zoom Vapor 12 HC{' (mobile)' if kind == 'mobile' else ''}</title>", s, count=1)
    s = s.replace('href="Ka-Product.dc.html" hreflang', 'href="Ka-Shoe.dc.html" hreflang').replace('href="Ka-Mobile-Product.dc.html" hreflang', 'href="Ka-Mobile-Shoe.dc.html" hreflang')
    # Drop the photo/viewer values and the bag's specs; spread the shoe values in
    s = s.replace("...b, qty, related, colour,\n      photo: list[photo],", "...b, qty, related,\n      colour, photo: list[photo],")
    s = re.sub(r"\n      colour(, photo: list\[photo\])?.*?zoomCursor: zoomed \? 'zoom-out' : 'zoom-in',\n", "\n      ...shoeVals,\n", s, count=1, flags=re.S)
    s = re.sub(r"\n      specs: \[\{ k: 'Brand', v: 'Wilson' \}, \{ k: 'Rackets', v: '6' \}\],?", "", s, count=1)
    s = re.sub(r"\n      lineTotal: [^\n]*\n", "\n", s, count=1)
    # Script: shoe state, sizes and an add that asks for a size first
    s = s.replace("colour: 'Navy', photo: 0, viewer: false, zoomed: false, qty: 1,", "colour: 'Magnolia', size: null, needSize: false, qty: 1,")
    s = re.sub(r"\n    const \{ colour, photo, viewer, zoomed, qty \} = this\.state;.*?const go = \(i\) => this\.setState\(\{ photo: \(i \+ list\.length\) % list\.length, zoomed: false \}\);\n",
               lambda m: "\n    const { qty } = this.state;\n    const money = (n) => " + ("this.eur(n)" if kind == "mobile" else "'₾' + Math.round(n * 2.91).toLocaleString('en-GB')") + ";\n" + STATE_AND_VALS % {"colours": COLOUR_DATA, "sizes": SIZE_DATA},
               s, count=1, flags=re.S)
    assert "shoeVals" in s, ("script", out_name)
    s = s.replace("add: () => this.setState({ added: true, inCart: this.state.inCart + qty }),",
                  "add: () => (this.state.size ? this.setState({ added: true, needSize: false, inCart: this.state.inCart + qty }) : this.setState({ needSize: true, added: false })),")
    s = s.replace("add: () => this.setState({ justAdded: true, inCart: this.state.inCart + qty }),",
                  "add: () => (this.state.size ? this.setState({ justAdded: true, needSize: false, inCart: this.state.inCart + qty }) : this.setState({ needSize: true, justAdded: false })),")
    for gone in ("photos[", "zoomScale", "openViewer", "Wilson Team"):
        assert gone not in s, (out_name, gone)
    s = re.sub(r'("\$preview":\{"width":\d+,"height":)\d+', lambda m: m.group(1) + ("2600" if kind == "mobile" else "2400"), s)
    write(out_name, s)


build("Product", "Shoe", "desktop")
build("Mobile-Product", "Mobile-Shoe", "mobile")

# Dark and tablet wrappers import the boards above
for prefix, target, size in [("Desktop-Dark", "Shoe", "100%,2400px"), ("Tablet", "Shoe", "1024px,2500px"), ("Tablet-Dark", "Shoe", "1024px,2500px"), ("Mobile-Dark", "Mobile-Shoe", "390px,2600px")]:
    src = read(f"{prefix}-Product")
    out = re.sub(r'<dc-import name="[^"]+"', f'<dc-import name="{target}"', src, count=1)
    out = re.sub(r'hint-size="[^"]+"', f'hint-size="{size}"', out, count=1)
    w, h = size.replace("px", "").split(",")
    out = re.sub(r'("\$preview":\{"width":\d+,"height":)\d+', lambda m: m.group(1) + h, out)
    out = re.sub(r"min-height: \d+px", f"min-height: {h}px", out, count=1)
    out = re.sub(r"<title>(.*?)</title>", lambda m: f"<title>{m.group(1).replace('Product', 'Shoe')}</title>", out, count=1)
    write(f"{prefix}-Shoe", out)

# The site shows the stringing perk on rackets only
for name in ("Product", "Mobile-Product"):
    s = read(name)
    s = s.replace("<li>✓ Strung by hand to your tension</li>\n", "")
    write(name, s)
print("ok")
