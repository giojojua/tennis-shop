"""Adds the language switch and the account link to the English canvas boards and builds the Georgian (Ka-*) boards from them.

Run: python3 ka_boards.py <canvas/project dir>
Reads every file fully before writing it.
"""
import re
import sys

D = sys.argv[1]
BASE = ["Main", "Shop", "Product", "Cart", "Search", "Mobile-Home", "Mobile-Shop", "Mobile-Product", "Mobile-Cart", "Mobile-Search", "Shoe", "Mobile-Shoe"]
FONT_LINK_OLD = "family=Unbounded:wght@500;700;800;900&amp;family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700;9..40,800&amp;display=swap"
FONT_LINK_NEW = "family=Unbounded:wght@500;700;800;900&amp;family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700;9..40,800&amp;family=Noto+Sans+Georgian:wght@400;500;700;800;900&amp;display=swap"

SWITCH = ('<a href="{href}" hreflang="{lang}" lang="{lang}" aria-label="{label}" title="{title}" '
          'style="min-width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; padding: 0 10px; '
          'border: 1.5px solid rgba(255,255,255,0.22); border-radius: 999px; color: #FFFFFF; font-size: 14px; font-weight: 800; '
          "font-family: 'DM Sans', 'Noto Sans Georgian', system-ui, sans-serif\">{text}</a>\n")
TOGGLE = '<button type="button" onClick="{{toggleTheme}}"'

# Account link: a 44px person icon between the theme toggle and the cart (src/components/AccountLink.tsx)
ACCOUNT = ('<a href="{href}" aria-label="Account" class="navl" style="width: 44px; height: 44px; display: flex; align-items: center; '
           'justify-content: center; border-radius: 999px; color: #FFFFFF"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" '
           'stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
           '<circle cx="12" cy="8" r="4"></circle><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"></path></svg></a>\n')
CART_LINK = re.compile(r'<a href="(?:Mobile-)?Cart\.dc\.html" aria-label="Cart, ')
# Phones: the cart is a 44px lime circle with its count as a corner badge, so four controls fit beside the logo
PHONE_CART_OLD = ('aria-label="Cart, {{cartCount}} items" style="display: flex; align-items: center; gap: 8px; height: 44px; padding: 0 14px; '
                  'border-radius: 999px; background: {{accent}}; color: #0B0F0D; font-weight: 800">')
PHONE_CART_NEW = ('aria-label="Cart, {{cartCount}} items" style="position: relative; display: flex; align-items: center; justify-content: center; '
                  'width: 44px; height: 44px; border-radius: 999px; background: {{accent}}; color: #0B0F0D; font-weight: 800">')
PHONE_COUNT_OLD = ('<span style="min-width: 22px; height: 22px; padding: 0 6px; display: flex; align-items: center; justify-content: center; '
                   'border-radius: 999px; background: #0B0F0D; color: {{accent}}; font-size: 12px">{{cartCount}}</span>')
PHONE_COUNT_NEW = ('<span style="position: absolute; top: -4px; right: -4px; min-width: 20px; height: 20px; padding: 0 5px; display: flex; '
                   'align-items: center; justify-content: center; border-radius: 999px; background: #0B0F0D; color: {{accent}}; font-size: 11px; '
                   'box-shadow: 0 0 0 2px {{accent}}">{{cartCount}}</span>')
PHONE_ROW_OLD = '<div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-left: 10px">'
PHONE_ROW_NEW = '<div style="display: flex; align-items: center; justify-content: space-between; gap: 6px; padding-left: 10px">'
PHONE_ACTIONS = ('<div style="display: flex; align-items: center; gap: 4px">', '<div style="display: flex; align-items: center; gap: 2px">')


def account(name, s):
    phone = name.startswith("Mobile-")
    assert len(CART_LINK.findall(s)) == 1, name
    s = CART_LINK.sub(lambda m: ACCOUNT.format(href="Mobile-Account.dc.html" if phone else "Account.dc.html") + m.group(0), s)
    if phone:
        for old, new in [(PHONE_CART_OLD, PHONE_CART_NEW), (PHONE_COUNT_OLD, PHONE_COUNT_NEW), (PHONE_ROW_OLD, PHONE_ROW_NEW), PHONE_ACTIONS]:
            assert s.count(old) == 1, (name, old[:40])
            s = s.replace(old, new)
    return s


def read(name):
    with open(f"{D}/{name}.dc.html", encoding="utf-8") as f:
        return f.read()


def write(name, text):
    with open(f"{D}/{name}.dc.html", "w", encoding="utf-8") as f:
        f.write(text)


def fonts(s):
    s = s.replace(FONT_LINK_OLD, FONT_LINK_NEW)
    s = s.replace("'Unbounded', sans-serif", "'Unbounded', 'Noto Sans Georgian', sans-serif")
    s = s.replace("'DM Sans',system-ui,sans-serif", "'DM Sans','Noto Sans Georgian',system-ui,sans-serif")
    return s


# Whole text nodes, attribute values and JS string literals: English → Georgian
WHOLE = {
    "Rackets": "ჩოგნები", "Shoes": "ფეხსაცმელი", "Balls": "ბურთები", "Strings": "სიმები", "Bags": "ჩანთები", "Sale": "ფასდაკლება",
    "Search rackets, shoes, strings…": "მოძებნე პროდუქტი…",
    "Cart": "კალათა", "NEW": "ახალი", "Autumn ’26 racket drop is live": "შემოდგომის ’26 ჩოგნები უკვე მაღაზიაშია",
    "Own the": "დაეუფლე", "court.": "კორტს.",
    "Rackets, shoes, strings, balls and bags picked by people who play every week.": "ჩოგნები, ფეხსაცმელი, სიმები, ბურთები და ჩანთები — შერჩეული მათ მიერ, ვინც ყოველ კვირა თამაშობს.",
    "Shop rackets →": "ჩოგნების ყიდვა →", "Find my racket": "იპოვე ჩემი ჩოგანი",
    "Strung to order": "იჭიმება შეკვეთით", "Any tension": "ნებისმიერი დაჭიმულობა", "Order today": "შეუკვეთე დღეს",
    "Next-day dispatch": "გაგზავნა მეორე დღეს", "Grip size help": "დახმარება სახელურის ზომაში", "11 top brands": "11 წამყვანი ბრენდი",
    "Gear up.": "აღიჭურვე.", "Shop everything →": "ყველა პროდუქტი →", "Shop all →": "ყველა →",
    "370 rackets from 6 brands": "370 ჩოგანი 6 ბრენდისგან", "350 shoes from 4 brands": "350 წყვილი ფეხსაცმელი 4 ბრენდისგან",
    "65 ball packs from 3 brands": "65 შეკვრა ბურთი 3 ბრენდისგან", "335 strings from 7 brands": "335 სიმი 7 ბრენდისგან",
    "226 bags from 6 brands": "226 ჩანთა 6 ბრენდისგან", "Last season, less": "გასული სეზონი, ნაკლებ ფასად",
    "350 from 4 brands": "350 · 4 ბრენდი", "65 packs": "65 შეკვრა", "335 from 7 brands": "335 · 7 ბრენდი", "226 from 6 brands": "226 · 6 ბრენდი",
    "Trending now": "ახლა პოპულარული", "View all →": "ყველას ნახვა →", "Shop by brand": "ბრენდების მიხედვით",
    "What do you play on?": "რა საფარზე თამაშობ?", "Court surface": "კორტის საფარი",
    "Clay": "გრუნტი", "Hard court": "მყარი კორტი", "Hard": "მყარი", "Grass": "ბალახი",
    "Long rallies, big slides. Herringbone soles that grip loose clay, and strings that hold spin.": "ხანგრძლივი გათამაშებები და სრიალი. ნაძვისებრი ძირი, რომელიც ფხვიერ გრუნტზე კარგად ეჭიდება, და სიმები, რომლებიც ბრუნს ინარჩუნებენ.",
    "Fast and abrasive. Cushioned shoes with tough outsoles and extra-duty balls that last.": "სწრაფი და ცვეთადი საფარი. რბილი ფეხსაცმელი გამძლე ძირით და ბურთები, რომლებიც დიდხანს ძლებს.",
    "Low bounce, quick points. Light frames and soft strings for touch at the net.": "დაბალი ასხლეტა, სწრაფი ქულები. მსუბუქი ჩოგნები და რბილი სიმები ბადესთან ზუსტი თამაშისთვის.",
    "Racket finder · 60 seconds": "ჩოგნის შერჩევა · 60 წამი", "Find a racket that fits your game.": "იპოვე ჩოგანი, რომელიც შენს თამაშს მოერგება.",
    "Four questions. Three matches.": "ოთხი კითხვა. სამი შესაფერისი ჩოგანი.", "How would you describe your level?": "როგორ შეაფასებდი შენს დონეს?",
    "Your level": "შენი დონე", "Next →": "შემდეგი →",
    "Just starting": "დამწყები", "Learning the strokes": "ვსწავლობ დარტყმებს", "Improver": "პროგრესში", "Rallying with control": "ვთამაშობ კონტროლით",
    "Club player": "კლუბის მოთამაშე", "League & matches": "ლიგა და მატჩები", "Competitive": "შეჯიბრებითი", "Tournaments": "ტურნირები",
    "Stay on the ball.": "იყავი თამაშში.",
    "Drops, restocks and member-only offers. No spam, just tennis.": "სიახლეები, მარაგის განახლება და შეთავაზებები მხოლოდ წევრებისთვის. სპამის გარეშე, მხოლოდ ჩოგბურთი.",
    "Email address": "ელფოსტა", "Subscribe": "გამოწერა", "Shop": "მაღაზია", "Help": "დახმარება", "Shipping &amp; returns": "მიწოდება და დაბრუნება",
    "Grip size guide": "სახელურის ზომის გზამკვლევი", "Size guide": "ზომების გზამკვლევი",
    "Privacy": "კონფიდენციალურობა", "Terms": "წესები და პირობები",
    "Size (EU)": "ზომა (EU)", "Choose your size first.": "ჯერ აირჩიე ზომა.", "Nike · Hard court": "Nike · მყარი კორტი", "Contact us": "კონტაქტი", "© 2026 Baseline Tennis Shop": "© 2026 Baseline ჩოგბურთის მაღაზია",
    "Privacy · Terms": "კონფიდენციალურობა · პირობები", "Main": "მთავარი მენიუ", "Search products": "პროდუქტების ძიება",
    "Toggle dark mode": "მუქი რეჟიმის გადართვა", "Added": "დაემატა", "Account": "ანგარიში",
    "Home": "მთავარი", "/ Rackets": "/ ჩოგნები", "All": "ყველა", "Sort": "დალაგება", "Featured": "რეკომენდებული",
    "Price: low to high": "ფასი: ზრდადობით", "Price: high to low": "ფასი: კლებადობით", "Name": "სახელი",
    "Breadcrumb": "ნავიგაციის ბილიკი", "Categories": "კატეგორიები", "Brand": "ბრენდი", "Age": "ასაკი", "Gender": "სქესი",
    "All brands": "ყველა ბრენდი", "Adult": "ზრდასრული", "Junior": "იუნიორი", "Player": "მოთამაშე", "Filters": "ფილტრები",
    "Clear": "გასუფთავება", "Close filters": "ფილტრების დახურვა",
    "Wilson · Holds 6 rackets": "Wilson · ეტევა 6 ჩოგანი", "Wilson · Holds 15 rackets": "Wilson · ეტევა 15 ჩოგანი",
    "Carries up to 6 rackets, with room for shoes, balls and the rest of your kit.": "ეტევა 6-მდე ჩოგანი, ადგილით ფეხსაცმლის, ბურთებისა და დანარჩენი აღჭურვილობისთვის.",
    "Colour": "ფერი", "Colours": "ფერები", "Added to your cart.": "დაემატა კალათაში.", "View cart →": "კალათის ნახვა →",
    "✓ Strung by hand to your tension": "✓ ხელით დაჭიმვა შენთვის სასურველ დაჭიმულობაზე", "✓ Next-day dispatch": "✓ გაგზავნა მეორე დღეს",
    "Complete the kit": "შეავსე აღჭურვილობა", "Previous photo": "წინა ფოტო", "Next photo": "შემდეგი ფოტო", "Photos": "ფოტოები",
    "Quantity": "რაოდენობა", "Decrease quantity": "რაოდენობის შემცირება", "Increase quantity": "რაოდენობის გაზრდა", "Close": "დახურვა",
    "Zoom in": "გადიდება", "Zoom out": "დაპატარავება", "Specifications": "მახასიათებლები",
    "Your cart": "შენი კალათა", "Your cart is empty": "კალათა ცარიელია", "Start shopping": "დაიწყე შოპინგი", "Remove": "წაშლა",
    "Order summary": "შეკვეთის შეჯამება", "Subtotal": "ჯამი", "Shipping": "მიწოდება", "Total": "სულ", "Checkout securely": "უსაფრთხო გადახდა",
    "Including VAT": "დღგ-ს ჩათვლით", "Items": "ნივთები", "Grip L2": "სახელური L2", "Grip L3": "სახელური L3",
    "Search": "ძიება", "Try a brand, a model or a category:": "სცადე ბრენდი, მოდელი ან კატეგორია:", "Popular searches": "პოპულარული ძიებები",
    "Clear search": "ძიების გასუფთავება", "Suggestions": "შემოთავაზებები", "Filter results": "შედეგების ფილტრი",
    "Dunlop · 4 balls": "Dunlop · 4 ბურთი", "Nike · Hard court": "Nike · მყარი კორტი", "On · All court": "On · ყველა საფარი",
    "Babolat · Set": "Babolat · კომპლექტი", "Luxilon · Set": "Luxilon · კომპლექტი", "Asics · Clay": "Asics · გრუნტი", "Adidas · Grass": "Adidas · ბალახი",
    "Luxilon · 16 / 1.30mm · Set": "Luxilon · 16 / 1.30mm · კომპლექტი", "Babolat · 16 / 1.30mm · Set": "Babolat · 16 / 1.30mm · კომპლექტი",
}

# Text with holes, matched anywhere
PARTS = [
    ("Cart, {{cartCount}} items", "კალათა, {{cartCount}} ნივთი"),
    ("Cart, {{count}} items", "კალათა, {{count}} ნივთი"),
    ("Add {{p.name}} to cart", "{{p.name}} — კალათაში დამატება"),
    ("Show more ({{left}} left)", "მეტის ჩვენება (დარჩა {{left}})"),
    ("{{count}} products<", "{{count}} პროდუქტი<"),
    ("{{b.count}} products<", "{{b.count}} პროდუქტი<"),
    ("{{b.count}} items<", "{{b.count}} პროდუქტი<"),
    ("Show {{count}} rackets", "{{count}} ჩოგნის ჩვენება"),
    ("Add to cart · {{lineTotal}}", "კალათაში დამატება · {{lineTotal}}"),
    ("Add · {{lineTotal}}", "დამატება · {{lineTotal}}"),
    ("Added Team 6 Pack {{colour}}. ", "დაემატა: Team 6 Pack {{colour}}. "),
    ("Zoom: Wilson Team 6 Pack {{colour}}, photo {{photoNo}} of {{photoCount}}", "გადიდება: Wilson Team 6 Pack {{colour}}, ფოტო {{photoNo}} / {{photoCount}}"),
    ("Wilson Team 6 Pack {{colour}}, photo {{photoNo}} of {{photoCount}}", "Wilson Team 6 Pack {{colour}}, ფოტო {{photoNo}} / {{photoCount}}"),
    ("Show photo {{t.no}} of {{photoCount}}", "ფოტო {{t.no}} / {{photoCount}}"),
    ("Wilson Team 6 Pack {{colour}} photos", "Wilson Team 6 Pack {{colour}} — ფოტოები"),
    ("'See all ' + hits.length + ' results →'", "'ყველა შედეგი (' + hits.length + ') →'"),
    ("'No matches for “' + q.trim() + '”'", "'„' + q.trim() + '“ — შედეგი ვერ მოიძებნა'"),
    ("'Results for “' + q.trim() + '”'", "'შედეგები: „' + q.trim() + '“'"),
    ("'Nothing matches “' + q.trim() + '”'", "'„' + q.trim() + '“ — ვერაფერი მოიძებნა'"),
    ("const label = { racket: 'Racket', shoe: 'Shoe', ball: 'Ball', string: 'String', bag: 'Bag' };",
     "const label = { racket: 'ჩოგანი', shoe: 'ფეხსაცმელი', ball: 'ბურთი', string: 'სიმი', bag: 'ჩანთა' };"),
    ("Nike Zoom Vapor 12 for men, with a hard court outsole. Colour: {{colour}}.", "Nike Zoom Vapor 12 მამაკაცებისთვის, მყარი კორტის ძირით. ფერი: {{colour}}."),
    ("Added Zoom Vapor 12 · EU {{size}}. ", "დაემატა: Zoom Vapor 12 · EU {{size}}. "),
    ("{ k: 'Model', v: 'Zoom Vapor 12' }, { k: 'For', v: 'Men' }, { k: 'Court', v: 'Hard court' }", "{ k: 'მოდელი', v: 'Zoom Vapor 12' }, { k: 'ვისთვის', v: 'მამაკაცი' }, { k: 'კორტი', v: 'მყარი კორტი' }"),
    ("label: o ?? 'All',", "label: o ? (({ Men: 'მამაკაცი', Women: 'ქალი' })[o] || o) : 'ყველა',"),
    ("spec: p.brand + ' · ' + p.kind,", "spec: p.brand + ' · ' + KINDS[p.kind],"),
    ("meta: p.brand + ' · ' + p.kind,", "meta: p.brand + ' · ' + KINDS[p.kind],"),
]

# The search boards show shoe filters as Men / Women: translate the label only, keep the filter value
GENDER = "({ Men: 'მამაკაცი', Women: 'ქალი' })[g] || g"
KINDS = "const KINDS = { Racket: 'ჩოგანი', Shoe: 'ფეხსაცმელი', Ball: 'ბურთი', String: 'სიმი', Bag: 'ჩანთა' };\n"


def switch(s, href, lang, label, title, text):
    assert s.count(TOGGLE) == 1, "toggle"
    return s.replace(TOGGLE, SWITCH.format(href=href, lang=lang, label=label, title=title, text=text) + TOGGLE)


def georgian(name, s):
    # Links between boards go to the Georgian boards
    for b in BASE + ["Info", "Mobile-Info", "Account", "Mobile-Account"]:
        s = s.replace(f'href="{b}.dc.html"', f'href="Ka-{b}.dc.html"')
    s = s.replace('<html lang="en">', '<html lang="ka">')
    # Lari the Georgian way: "815 ₾" (English boards write "₾815")
    s = s.replace("'₾' + Math.round(n * 2.91).toLocaleString('en-GB')", "Math.round(n * 2.91).toLocaleString('ka-GE') + ' ₾'")
    s = s.replace("lineTotal: '₾' + Math.round(75 * 2.91 * qty).toLocaleString('en-GB'),", "lineTotal: Math.round(75 * 2.91 * qty).toLocaleString('ka-GE') + ' ₾',")
    s = re.sub(r"₾(\d{1,3}(?:,\d{3})*)", lambda m: m.group(1).replace(",", " ") + " ₾", s)
    # Georgian words run longer: tighter menu and a search box that starts narrower, so the header stays on one row
    s = s.replace('class="nav" style="display: flex; gap: 2px; font-weight: 500; font-size: 15px"', 'class="nav" style="display: flex; gap: 2px; font-weight: 500; font-size: 14px"')
    s = s.replace('class="navl" style="color: #D9DED9; padding: 11px 16px;', 'class="navl" style="color: #D9DED9; padding: 11px 10px;')
    s = s.replace('class="navl" style="color: #FF8A5C; padding: 11px 16px;', 'class="navl" style="color: #FF8A5C; padding: 11px 10px;')
    s = s.replace('style="flex: 1 1 220px; min-width: 0; max-width: 320px;', 'style="flex: 1 1 140px; min-width: 0; max-width: 320px;')
    s = s.replace('<div style="position: relative; flex: 1 1 220px; min-width: 0; max-width: 320px">', '<div style="position: relative; flex: 1 1 140px; min-width: 0; max-width: 320px">')
    s = re.sub(r"<title>(.*?)</title>", lambda m: f"<title>{m.group(1)} · ქართული</title>", s, count=1)
    for a, b in PARTS:
        s = s.replace(a, b)
    if "KINDS[p.kind]" in s:
        s = s.replace("class Component extends DCLogic {", KINDS + "class Component extends DCLogic {", 1)
    s = re.sub(r"label: g, \.\.\.", f"label: {GENDER}, ...", s)
    head, x = s.split("<x-dc>", 1)
    body, tail = x.split("</x-dc>", 1)
    body = re.sub(r"<style>.*?</style>", lambda m: m.group(0).replace(">", "\0"), body, flags=re.S)  # protect CSS
    for en, ka in sorted(WHOLE.items(), key=lambda kv: -len(kv[0])):
        body = re.sub(r">(\s*)" + re.escape(en) + r"(\s*)<", lambda m: f">{m.group(1)}{ka}{m.group(2)}<", body)
        body = re.sub(r'((?:aria-label|placeholder|title|alt)=")' + re.escape(en) + '"', lambda m: f'{m.group(1)}{ka}"', body)
    body = body.replace("\0", ">")
    for en, ka in WHOLE.items():
        tail = tail.replace(f"'{en}'", f"'{ka}'")
    return head + "<x-dc>" + body + "</x-dc>" + tail


for name in BASE:
    en = read(name)
    if 'hreflang="ka"' not in en:
        en = fonts(en)
        en = switch(en, f"Ka-{name}.dc.html", "ka", "ქართულად", "ქართული", "ქა")
        write(name, en)
    if 'aria-label="Account"' not in en:
        en = account(name, en)
        write(name, en)
    # Georgian board: from the English one, with the switch pointing back to English
    ka = en.replace(SWITCH.format(href=f"Ka-{name}.dc.html", lang="ka", label="ქართულად", title="ქართული", text="ქა"),
                    SWITCH.format(href=f"{name}.dc.html", lang="en", label="Switch to English", title="English", text="EN"))
    assert 'hreflang="en"' in ka, name
    ka = georgian(name, ka)
    # georgian() points every board link at the Ka- boards; the EN switch must still open the English board
    ka = ka.replace(f'href="Ka-{name}.dc.html" hreflang="en"', f'href="{name}.dc.html" hreflang="en"')
    write(f"Ka-{name}", ka)

# Dark / tablet wrappers import the Georgian boards
WRAP = {"Desktop-Dark": (None, True), "Tablet": (None, False), "Tablet-Dark": (None, True), "Mobile-Dark": (None, True)}
pages = {"Home": "Main", "Shop": "Shop", "Product": "Product", "Cart": "Cart", "Search": "Search", "Shoe": "Shoe"}
for prefix in WRAP:
    for page, board in pages.items():
        src = read(f"{prefix}-{page}")
        target = f"Mobile-{page}" if prefix == "Mobile-Dark" else board
        out = src.replace(f'<dc-import name="{target}"', f'<dc-import name="Ka-{target}"')
        assert out != src, (prefix, page)
        out = re.sub(r"<title>(.*?)</title>", lambda m: f"<title>{m.group(1)} · ქართული</title>", out, count=1)
        write(f"Ka-{prefix}-{page}", out)
print("ok")
