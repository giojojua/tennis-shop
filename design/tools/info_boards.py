"""Builds the help-page boards (Info, Mobile-Info, Ka-Info, Ka-Mobile-Info and their dark/tablet wrappers).

Header and footer come from the Cart boards; the page texts come from pages.json (exported from src/lib/pages.ts).
Run after ka_boards.py: python3 info_boards.py <canvas/project dir> <pages.json>
"""
import json
import re
import sys

D, PAGES = sys.argv[1], sys.argv[2]
data = json.load(open(PAGES, encoding="utf-8"))


def read(name):
    with open(f"{D}/{name}.dc.html", encoding="utf-8") as f:
        return f.read()


def write(name, text):
    with open(f"{D}/{name}.dc.html", "w", encoding="utf-8") as f:
        f.write(text)


BLOCKS = """<sc-for list="{{blocks}}" as="b" hint-placeholder-count="6">
<sc-if value="{{b.isH}}" hint-placeholder-val="{{ true }}"><h2 style="margin: 22px 0 0; font-family: 'Unbounded', 'Noto Sans Georgian', sans-serif; font-weight: 800; font-size: %(h2)s; letter-spacing: -0.02em">{{b.text}}</h2></sc-if>
<sc-if value="{{b.isP}}" hint-placeholder-val="{{ false }}"><p style="margin: 0; font-size: %(body)s; line-height: 1.65">{{b.text}}</p></sc-if>
<sc-if value="{{b.isList}}" hint-placeholder-val="{{ false }}"><ul style="display: flex; flex-direction: column; gap: 10px; margin: 0; padding-left: 22px; font-size: %(body)s; line-height: 1.55"><sc-for list="{{b.items}}" as="li" hint-placeholder-count="3"><li>{{li.t}}</li></sc-for></ul></sc-if>
<sc-if value="{{b.isTable}}" hint-placeholder-val="{{ false }}"><div style="overflow-x: auto; padding: %(tablePad)s; border-radius: 28px; border: 1px solid var(--line); background: var(--surface)"><table style="width: 100%%; border-collapse: collapse; font-size: %(table)s">
<caption style="padding: 14px 0 6px; font-weight: 800; text-align: left">{{b.caption}}</caption>
<sc-if value="{{b.hasHead}}" hint-placeholder-val="{{ true }}"><thead><tr><sc-for list="{{b.head}}" as="c" hint-placeholder-count="3"><th scope="col" style="padding: 12px 16px 12px 0; border-bottom: 1px dashed var(--line); text-align: left; white-space: nowrap; color: var(--muted); font-size: 14px; font-weight: 700">{{c.t}}</th></sc-for></tr></thead></sc-if>
<tbody><sc-for list="{{b.rows}}" as="r" hint-placeholder-count="4"><tr><th scope="row" style="padding: 12px 16px 12px 0; border-bottom: {{r.border}}; text-align: left; white-space: nowrap; font-weight: 800">{{r.first}}</th><sc-for list="{{r.cells}}" as="c" hint-placeholder-count="2"><td style="padding: 12px 16px 12px 0; border-bottom: {{r.border}}; text-align: left; white-space: nowrap">{{c.t}}</td></sc-for></tr></sc-for></tbody>
</table></div></sc-if>
</sc-for>"""

DESKTOP_MAIN = """<main style="max-width: 1320px; margin: 0 auto; padding: 32px 24px 96px">
<nav aria-label="{{crumbLabel}}" style="font-size: 14px; color: var(--muted)"><a href="%(home)s" style="color: var(--muted)">{{home}}</a> / {{title}}</nav>
<div style="display: grid; grid-template-columns: 240px minmax(0, 1fr); gap: 56px; align-items: start; margin-top: 28px">
<nav aria-label="{{help}}" style="display: flex; flex-direction: column; gap: 4px">
<sc-for list="{{nav}}" as="n" hint-placeholder-count="5"><a href="%(self)s" onClick="{{n.pick}}" aria-current="{{n.current}}" style="padding: 12px 16px; border-radius: 16px; font-weight: 700; background: {{n.bg}}; color: {{n.fg}}">{{n.name}}</a></sc-for>
</nav>
<article style="display: flex; flex-direction: column; gap: 18px; max-width: 760px">
<header style="display: flex; flex-direction: column; gap: 14px; margin-bottom: 10px">
<h1 style="margin: 0; font-family: 'Unbounded', 'Noto Sans Georgian', sans-serif; font-weight: 900; font-size: clamp(40px, 6vw, 80px); line-height: 1.05; letter-spacing: {{tracking}}">{{title}}</h1>
<p style="margin: 0; color: var(--muted); font-size: 19px; line-height: 1.55">{{lead}}</p>
<sc-if value="{{hasUpdated}}" hint-placeholder-val="{{ false }}"><p style="margin: 0; color: var(--muted); font-size: 14px">{{updated}}</p></sc-if>
</header>
%(blocks)s
</article>
</div>
</main>
"""

MOBILE_MAIN = """<main style="flex: 1; padding: 12px 0 40px">
<nav aria-label="{{crumbLabel}}" style="padding: 0 16px; font-size: 13px; color: var(--muted)"><a href="%(home)s" style="color: var(--muted)">{{home}}</a> / {{title}}</nav>
<nav aria-label="{{help}}" class="rail" style="display: flex; gap: 8px; padding: 14px 16px 4px; overflow-x: auto">
<sc-for list="{{nav}}" as="n" hint-placeholder-count="5"><a href="%(self)s" onClick="{{n.pick}}" aria-current="{{n.current}}" style="flex: none; min-height: 44px; display: flex; align-items: center; padding: 0 16px; border: 1.5px solid {{n.border}}; border-radius: 999px; background: {{n.bg}}; color: {{n.fg}}; font-weight: 700; white-space: nowrap">{{n.name}}</a></sc-for>
</nav>
<article style="display: flex; flex-direction: column; gap: 16px; padding: 20px 16px 0">
<header style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 6px">
<h1 style="margin: 0; font-family: 'Unbounded', 'Noto Sans Georgian', sans-serif; font-weight: 900; font-size: 34px; line-height: 1.08; letter-spacing: {{tracking}}">{{title}}</h1>
<p style="margin: 0; color: var(--muted); font-size: 16px; line-height: 1.55">{{lead}}</p>
<sc-if value="{{hasUpdated}}" hint-placeholder-val="{{ false }}"><p style="margin: 0; color: var(--muted); font-size: 13px">{{updated}}</p></sc-if>
</header>
%(blocks)s
</article>
</main>
"""

SCRIPT = """class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { dark: null, page: 'shipping' };
  }
  renderVals() {
    const accent = this.props.accent ?? '#D7FF3A';
    const isDark = this.state.dark ?? (this.props.dark ?? false);
    const T = %(data)s;
    const page = T.pages.find((p) => p.slug === this.state.page) || T.pages[0];
    const blocks = page.blocks.map((b) => {
      if (b.table) {
        const rows = b.table.rows;
        return {
          isTable: true, caption: b.table.caption, hasHead: b.table.head.some(Boolean),
          head: b.table.head.map((t) => ({ t })),
          rows: rows.map((r, i) => ({ first: r[0], cells: r.slice(1).map((t) => ({ t })), border: i === rows.length - 1 ? '0' : '1px dashed var(--line)' }))
        };
      }
      if (b.list) return { isList: true, items: b.list.map((t) => ({ t })) };
      return b.h ? { isH: true, text: b.h } : { isP: true, text: b.p };
    });
    return {
      accent, isDark, isLight: !isDark, themeClass: isDark ? 'dark' : '',
      toggleTheme: () => this.setState({ dark: !isDark }),
      count: 0, cartCount: 0,
      home: T.home, help: T.help, crumbLabel: T.crumb, tracking: T.tracking,
      title: page.title, lead: page.lead, updated: page.updated || '', hasUpdated: !!page.updated,
      nav: T.pages.map((p) => {
        const on = p.slug === page.slug;
        return {
          name: p.name, current: on ? 'page' : 'false',
          bg: on ? 'var(--text)' : '%(navBg)s', fg: on ? 'var(--bg)' : 'var(--text)', border: on ? 'var(--text)' : 'var(--line)',
          pick: (e) => { if (e && e.preventDefault) e.preventDefault(); this.setState({ page: p.slug }); }
        };
      }),
      blocks
    };
  }
}
"""

SIZES = {
    "desktop": {"h2": "24px", "body": "17px", "table": "16px", "tablePad": "6px 20px 10px", "navBg": "transparent"},
    "mobile": {"h2": "21px", "body": "16px", "table": "15px", "tablePad": "4px 14px 8px", "navBg": "var(--surface)"},
}


def build(template_name, out_name, lang, kind):
    s = read(template_name)
    home = ("Ka-" if lang == "ka" else "") + ("Mobile-Home.dc.html" if kind == "mobile" else "Main.dc.html")
    blocks = BLOCKS % SIZES[kind]
    main = (MOBILE_MAIN if kind == "mobile" else DESKTOP_MAIN) % {"home": home, "self": f"{out_name}.dc.html", "blocks": blocks}
    s = re.sub(r"<main\b.*?</main>\n", lambda m: main, s, count=1, flags=re.S)
    if kind == "mobile":
        # The cart's pinned checkout bar doesn't belong on a help page
        s = re.sub(r'\n<sc-if value="\{\{hasItems\}\}"[^>]*>\n<div style="position: sticky; bottom: 0;.*?</sc-if>\n(?=</div>\n</x-dc>)', "\n", s, count=1, flags=re.S)
        assert "Checkout" not in s and "გადახდა" not in s, out_name
    t = dict(data[lang])
    t["crumb"] = "ნავიგაციის ბილიკი" if lang == "ka" else "Breadcrumb"
    t["tracking"] = "-0.01em" if lang == "ka" else "-0.04em"
    script = SCRIPT % {"data": json.dumps(t, ensure_ascii=False), "navBg": SIZES[kind]["navBg"]}
    s = re.sub(r"class Component extends DCLogic \{.*?\n\}\n(?=</script>)", lambda m: script, s, count=1, flags=re.S)
    s = re.sub(r"<title>.*?</title>", f"<title>Baseline — {'Help pages' if lang == 'en' else 'დახმარება'}{' (mobile)' if kind == 'mobile' else ''}</title>", s, count=1)
    # The header's language switch points at this board's twin
    twin = out_name[3:] if lang == "ka" else f"Ka-{out_name}"
    own = template_name[3:] if lang == "ka" else f"Ka-{template_name}"
    s = s.replace(f'href="{own}.dc.html" hreflang', f'href="{twin}.dc.html" hreflang')
    s = re.sub(r'("\$preview":\{"width":\d+,"height":)\d+', lambda m: m.group(1) + ("2600" if kind == "mobile" else "1800"), s)
    write(out_name, s)


build("Cart", "Info", "en", "desktop")
build("Mobile-Cart", "Mobile-Info", "en", "mobile")
build("Ka-Cart", "Ka-Info", "ka", "desktop")
build("Ka-Mobile-Cart", "Ka-Mobile-Info", "ka", "mobile")

# Dark and tablet versions import the boards above
for prefix, target, dark, size in [
    ("Desktop-Dark", "Info", True, "1440px,1800px"),
    ("Tablet", "Info", False, "1024px,2000px"),
    ("Tablet-Dark", "Info", True, "1024px,2000px"),
    ("Mobile-Dark", "Mobile-Info", True, "390px,2600px"),
]:
    for ka in (False, True):
        src = read(("Ka-" if ka else "") + f"{prefix}-Cart")
        name = ("Ka-" if ka else "") + target
        src = re.sub(r'<dc-import name="[^"]+"[^>]*></dc-import>', f'<dc-import name="{name}" dark="{{{{ {"true" if dark else "false"} }}}}" hint-size="{size}"></dc-import>', src, count=1)
        w, h = size.replace("px", "").split(",")
        src = re.sub(r'("\$preview":\{"width":)\d+,"height":\d+', lambda m: m.group(1) + f'{w},"height":{h}', src)
        src = re.sub(r"min-height: \d+px", f"min-height: {h}px", src, count=1)
        src = re.sub(r"<title>.*?</title>", f"<title>Baseline — Help pages ({prefix.lower()}){' · ქართული' if ka else ''}</title>", src, count=1)
        write(("Ka-" if ka else "") + f"{prefix}-Info", src)
print("ok")
