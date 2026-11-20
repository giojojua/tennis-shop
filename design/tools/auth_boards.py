"""Builds the account boards (Account, Mobile-Account, Ka-Account, Ka-Mobile-Account and their dark/tablet wrappers).

One interactive board per size and language walks through the three screens of src/app/[lang]/{login,register,account}:
sign in ⇄ create account (password typed twice, with the same field errors as the site) → signed in: the account page, and
the header's account menu (Profile, Orders, Sign out) with the Orders screen → sign out.
Header and footer come from the Cart boards; the texts come from account.json (the `account` block of src/lib/i18n.ts).
Run after ka_boards.py: python3 auth_boards.py <canvas/project dir> <account.json>
"""
import json
import re
import sys

D, TEXTS = sys.argv[1], sys.argv[2]
data = json.load(open(TEXTS, encoding="utf-8"))


def read(name):
    with open(f"{D}/{name}.dc.html", encoding="utf-8") as f:
        return f.read()


def write(name, text):
    with open(f"{D}/{name}.dc.html", "w", encoding="utf-8") as f:
        f.write(text)


MAIN = """<main style="%(mainStyle)s">
<sc-if value="{{isForm}}" hint-placeholder-val="{{ true }}">
<div style="display: flex; flex-direction: column; align-items: center; gap: 24px">
<div style="display: flex; flex-direction: column; gap: 12px; max-width: 480px; text-align: center">
<h1 style="margin: 0; font-family: 'Unbounded', 'Noto Sans Georgian', sans-serif; font-weight: 900; font-size: %(h1)s; line-height: {{leading}}; letter-spacing: {{tracking}}">{{title}}</h1>
<p style="margin: 0; color: var(--muted); font-size: %(lead)s; line-height: 1.55">{{lead}}</p>
</div>
<div style="width: 100%%; max-width: 460px; display: flex; flex-direction: column; gap: 18px; padding: %(cardPad)s; border: 1px solid var(--line); border-radius: %(radius)s; background: var(--surface)">
<sc-if value="{{hasBanner}}" hint-placeholder-val="{{ false }}"><p role="alert" style="margin: 0; padding: 14px 16px; border-radius: 16px; background: var(--surface-2); color: var(--sale); font-weight: 700">{{banner}} <a href="%(self)s" onClick="{{toLogin}}" style="color: var(--text); text-decoration: underline">{{bannerLink}}</a></p></sc-if>
<sc-for list="{{fields}}" as="f" hint-placeholder-count="3">
<div style="display: flex; flex-direction: column; gap: 8px">
<label for="{{f.id}}" style="font-weight: 700">{{f.label}}</label>
<div style="position: relative">
<input id="{{f.id}}" type="{{f.type}}" value="{{f.value}}" onInput="{{f.onInput}}" autocomplete="{{f.auto}}" aria-invalid="{{f.invalid}}" style="width: 100%%; min-height: 48px; padding: 0 {{f.padRight}} 0 14px; border: 1px solid {{f.border}}; border-radius: 14px; background: var(--surface); color: var(--text); font: inherit; font-size: 16px">
<sc-if value="{{f.isPassword}}" hint-placeholder-val="{{ false }}"><button type="button" onClick="{{toggleShow}}" aria-pressed="{{showPressed}}" style="position: absolute; top: 50%%; right: 6px; transform: translateY(-50%%); min-height: 44px; padding: 0 12px; border: 0; border-radius: 999px; background: none; color: var(--muted); font: inherit; font-size: 14px; font-weight: 700; cursor: pointer">{{showLabel}}</button></sc-if>
</div>
<sc-if value="{{f.hasHint}}" hint-placeholder-val="{{ false }}"><small style="font-size: 14px; color: var(--muted)">{{f.hint}}</small></sc-if>
<sc-if value="{{f.hasError}}" hint-placeholder-val="{{ false }}"><small style="font-size: 14px; color: var(--sale); font-weight: 700">{{f.error}}</small></sc-if>
</div>
</sc-for>
<button type="button" onClick="{{submit}}" style="min-height: 54px; padding: 0 28px; border: 0; border-radius: 999px; background: var(--text); color: var(--bg); font: inherit; font-size: 16px; font-weight: 800; cursor: pointer">{{submitLabel}}</button>
<p style="margin: 0; color: var(--muted); text-align: center">{{switchText}} <a href="%(self)s" onClick="{{switchMode}}" style="color: var(--text); font-weight: 800; text-decoration: underline">{{switchLink}}</a></p>
</div>
</div>
</sc-if>
<sc-if value="{{isAccount}}" hint-placeholder-val="{{ false }}">
<div style="display: flex; flex-direction: column; gap: 32px">
<header style="display: flex; flex-direction: column; gap: 12px">
<p style="margin: 0; color: var(--muted)">{{accountTitle}}</p>
<h1 style="margin: 0; font-family: 'Unbounded', 'Noto Sans Georgian', sans-serif; font-weight: 900; font-size: %(h1)s; line-height: {{leading}}; letter-spacing: {{tracking}}">{{hello}}</h1>
<p style="margin: 0; color: var(--muted)">{{since}}</p>
</header>
<div style="display: grid; grid-template-columns: %(cols)s; gap: %(gap)s; align-items: start">
<section aria-label="{{details}}" style="display: flex; flex-direction: column; gap: 18px; padding: %(cardPad)s; border: 1px solid var(--line); border-radius: %(radius)s; background: var(--surface)">
<h2 style="margin: 0; font-family: 'Unbounded', 'Noto Sans Georgian', sans-serif; font-size: 24px; font-weight: 800">{{details}}</h2>
<dl style="display: flex; flex-direction: column; gap: 12px; margin: 0">
<sc-for list="{{rows}}" as="r" hint-placeholder-count="2"><div style="display: flex; justify-content: space-between; gap: 16px; padding-bottom: 12px; border-bottom: 1px dashed var(--line)"><dt style="color: var(--muted)">{{r.k}}</dt><dd style="margin: 0; font-weight: 700; overflow-wrap: anywhere; text-align: right">{{r.v}}</dd></div></sc-for>
</dl>
<div><button type="button" onClick="{{signOut}}" style="min-height: 54px; padding: 0 28px; border: 1.5px solid var(--line); border-radius: 999px; background: transparent; color: var(--text); font: inherit; font-size: 16px; font-weight: 800; cursor: pointer">{{signOutLabel}}</button></div>
</section>
<section aria-label="{{orders}}" style="display: flex; flex-direction: column; gap: 18px; padding: %(cardPad)s; border: 1px solid var(--line); border-radius: %(radius)s; background: var(--surface)">
<h2 style="margin: 0; font-family: 'Unbounded', 'Noto Sans Georgian', sans-serif; font-size: 24px; font-weight: 800">{{orders}}</h2>
<p style="margin: 0; color: var(--muted)">{{noOrders}}</p>
</section>
</div>
</div>
</sc-if>
<sc-if value="{{isOrders}}" hint-placeholder-val="{{ false }}">
<div style="display: flex; flex-direction: column; gap: 32px">
<header style="display: flex; flex-direction: column; gap: 12px">
<p style="margin: 0; color: var(--muted)"><a href="%(self)s" onClick="{{toProfile}}" style="color: var(--muted)">{{accountTitle}}</a></p>
<h1 style="margin: 0; font-family: 'Unbounded', 'Noto Sans Georgian', sans-serif; font-weight: 900; font-size: %(h1)s; line-height: {{leading}}; letter-spacing: {{tracking}}">{{orders}}</h1>
</header>
<section aria-label="{{orders}}" style="max-width: 640px; display: flex; flex-direction: column; gap: 18px; padding: %(cardPad)s; border: 1px solid var(--line); border-radius: %(radius)s; background: var(--surface)">
<p style="margin: 0; color: var(--muted)">{{noOrders}}</p>
<div><a href="%(shop)s" style="display: inline-flex; align-items: center; min-height: 54px; padding: 0 28px; border-radius: 999px; background: var(--text); color: var(--bg); font-weight: 800">{{startShopping}}</a></div>
</section>
</div>
</sc-if>
</main>
"""

# Same look as src/components/AccountMenu.tsx; Header.module.css .menu, .who, .menuItem
ITEM = "display: flex; align-items: center; width: 100%; min-height: 44px; padding: 0 12px; border: 0; border-radius: 12px; color: var(--text); font: inherit; font-weight: 700; text-align: left; cursor: pointer"
MENU = ('''<div style="position: relative">
<sc-if value="{{{{signedOut}}}}" hint-placeholder-val="{{{{ true }}}}"><a href="{href}" aria-label="{label}" aria-current="page" class="navl" style="background: rgba(255,255,255,0.12); {style}">{svg}</a></sc-if>
<sc-if value="{{{{signedIn}}}}" hint-placeholder-val="{{{{ false }}}}"><button type="button" onClick="{{{{toggleMenu}}}}" aria-label="{{{{menuLabel}}}}" aria-expanded="{{{{menuExpanded}}}}" aria-controls="account-menu" class="navl" style="position: relative; {style}; border: 0; background: {{{{menuButtonBg}}}}; cursor: pointer">{svg}<span aria-hidden="true" style="position: absolute; top: 9px; right: 9px; width: 8px; height: 8px; border-radius: 50%; background: {{{{accent}}}}; box-shadow: 0 0 0 2px #101613"></span></button></sc-if>
<sc-if value="{{{{menuOpen}}}}" hint-placeholder-val="{{{{ false }}}}"><div id="account-menu" style="position: absolute; top: calc(100% + 10px); right: 0; z-index: 30; width: 248px; padding: 8px; border: 1px solid var(--line); border-radius: 20px; background: var(--surface); color: var(--text); text-align: left; box-shadow: 0 24px 48px -20px rgba(11,15,13,0.45)">
<p style="display: flex; flex-direction: column; gap: 2px; margin: 0 0 6px; padding: 8px 12px 12px; border-bottom: 1px solid var(--line)"><strong style="font-weight: 800">{{{{userName}}}}</strong><span style="color: var(--muted); font-size: 14px; overflow-wrap: anywhere">{{{{userEmail}}}}</span></p>
<ul style="margin: 0; padding: 0; list-style: none">
<li><a href="{href}" onClick="{{{{toProfile}}}}" aria-current="{{{{profileCurrent}}}}" style="{item}; background: {{{{profileBg}}}}">{{{{profileLabel}}}}</a></li>
<li><a href="{href}" onClick="{{{{toOrders}}}}" aria-current="{{{{ordersCurrent}}}}" style="{item}; background: {{{{ordersBg}}}}">{{{{orders}}}}</a></li>
</ul>
<button type="button" onClick="{{{{signOut}}}}" style="{item}; margin-top: 6px; border-top: 1px solid var(--line); border-radius: 0 0 12px 12px; background: none">{{{{signOutLabel}}}}</button>
</div></sc-if>
</div>''').replace("{item}", ITEM)

SIZES = {
    "desktop": {"mainStyle": "max-width: 1320px; margin: 0 auto; padding: 72px 24px 96px", "h1": "clamp(40px, 6vw, 80px)", "lead": "17px",
                "cardPad": "28px", "radius": "28px", "cols": "repeat(auto-fit, minmax(320px, 1fr))", "gap": "24px"},
    "mobile": {"mainStyle": "flex: 1; padding: 24px 16px 48px", "h1": "40px", "lead": "16px",
               "cardPad": "20px", "radius": "22px", "cols": "minmax(0, 1fr)", "gap": "16px"},
}

# Same rules as src/lib/validate.ts and src/lib/accounts.ts. "taken@example.ge" plays an email that already has an account.
SCRIPT = """class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { dark: null, mode: 'login', name: '', email: '', password: '', confirm: '', show: false, errors: {}, banner: null, user: null, menu: false };
  }
  go(mode) {
    this.setState({ mode, errors: {}, banner: null, password: '', confirm: '', show: false });
  }
  submit() {
    const { mode, name, email, password, confirm } = this.state;
    const mail = email.trim().toLowerCase();
    const errors = {};
    if (mode === 'register') {
      if (!name.trim()) errors.name = 'nameRequired'; else if (name.trim().length > 80) errors.name = 'nameLong';
      if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(mail) || mail.length > 254) errors.email = 'emailInvalid';
      if (password.length < 8) errors.password = 'passwordShort'; else if (password.length > 200) errors.password = 'passwordLong';
      if (!confirm) errors.confirm = 'confirmRequired'; else if (confirm !== password) errors.confirm = 'passwordsDiffer';
      if (Object.keys(errors).length) return this.setState({ errors, banner: null });
      if (mail === 'taken@example.ge') return this.setState({ errors: {}, banner: 'emailTaken' });
      return this.setState({ mode: 'account', user: { name: name.trim(), email: mail }, errors: {}, banner: null, password: '', confirm: '' });
    }
    if (!mail || !password) return this.setState({ errors: {}, banner: 'wrongLogin' });
    this.setState({ mode: 'account', user: { name: %(sample)s, email: mail }, errors: {}, banner: null, password: '' });
  }
  renderVals() {
    const accent = this.props.accent ?? '#D7FF3A';
    const isDark = this.state.dark ?? (this.props.dark ?? false);
    const T = %(data)s;
    const s = this.state;
    const register = s.mode === 'register';
    const signedIn = s.mode === 'account' || s.mode === 'orders';
    const view = (mode) => (e) => { if (e && e.preventDefault) e.preventDefault(); this.setState({ mode, menu: false }); };
    const pick = (fn) => (e) => { if (e && e.preventDefault) e.preventDefault(); fn(); };
    const field = (id, type, auto) => {
      const error = s.errors[id] ? T.errors[s.errors[id]] : '';
      const hint = id === 'password' && register ? T.passwordHint : '';
      return {
        id, label: T[id], type: (id === 'password' || id === 'confirm') && s.show ? 'text' : type, auto, value: s[id],
        onInput: (e) => this.setState({ [id]: e.target.value }),
        invalid: error ? 'true' : 'false', border: error ? 'var(--sale)' : 'var(--line)',
        isPassword: id === 'password', padRight: id === 'password' ? '150px' : '14px',
        hasError: !!error, error, hasHint: !!hint && !error, hint
      };
    };
    const fields = [
      ...(register ? [field('name', 'text', 'name')] : []),
      field('email', 'email', 'email'),
      field('password', 'password', register ? 'new-password' : 'current-password'),
      ...(register ? [field('confirm', 'password', 'new-password')] : [])
    ];
    const user = s.user || { name: %(sample)s, email: 'nino@example.ge' };
    return {
      accent, isDark, isLight: !isDark, themeClass: isDark ? 'dark' : '',
      toggleTheme: () => this.setState({ dark: !isDark }),
      count: 0, cartCount: 0, tracking: T.tracking, leading: T.leading,
      isForm: !signedIn, isAccount: s.mode === 'account', isOrders: s.mode === 'orders',
      signedIn, signedOut: !signedIn, menuOpen: signedIn && s.menu, menuExpanded: s.menu ? 'true' : 'false',
      menuButtonBg: s.menu ? 'rgba(255,255,255,0.12)' : 'transparent', menuLabel: T.menu, profileLabel: T.profile,
      toggleMenu: () => this.setState({ menu: !s.menu }), toProfile: view('account'), toOrders: view('orders'),
      profileCurrent: s.mode === 'account' ? 'page' : 'false', ordersCurrent: s.mode === 'orders' ? 'page' : 'false',
      profileBg: s.mode === 'account' ? 'var(--surface-2)' : 'none', ordersBg: s.mode === 'orders' ? 'var(--surface-2)' : 'none',
      userName: user.name, userEmail: user.email, startShopping: T.startShopping,
      title: register ? T.registerTitle : T.loginTitle, lead: register ? T.registerLead : T.loginLead,
      hasBanner: !!s.banner, banner: s.banner ? T.errors[s.banner] : '', bannerLink: s.banner === 'emailTaken' ? T.submitLogin + ' →' : '',
      toLogin: pick(() => this.go('login')),
      fields, toggleShow: () => this.setState({ show: !s.show }), showPressed: s.show ? 'true' : 'false',
      showLabel: s.show ? T.hidePassword : T.showPassword,
      submit: () => this.submit(), submitLabel: register ? T.submitRegister : T.submitLogin,
      switchText: register ? T.haveAccount : T.noAccount, switchLink: register ? T.submitLogin : T.registerTitle,
      switchMode: pick(() => this.go(register ? 'login' : 'register')),
      accountTitle: T.title, hello: T.hello.replace('{{x}}', user.name), since: T.memberSince.replace('{{x}}', T.sampleMonth),
      details: T.details, orders: T.orders, noOrders: T.noOrders, signOutLabel: T.signOut,
      rows: [{ k: T.name, v: user.name }, { k: T.email, v: user.email }],
      signOut: () => this.setState({ mode: 'login', user: null, name: '', email: '', password: '', confirm: '', menu: false })
    };
  }
}
"""


def build(template_name, out_name, lang, kind):
    s = read(template_name)
    shop = ("Ka-" if lang == "ka" else "") + ("Mobile-Shop" if kind == "mobile" else "Shop") + ".dc.html"
    main = MAIN % {**SIZES[kind], "self": f"{out_name}.dc.html", "shop": shop}
    s = re.sub(r"<main\b.*?</main>\n", lambda m: main, s, count=1, flags=re.S)
    if kind == "mobile":
        # The cart's pinned checkout bar doesn't belong on the account pages
        s = re.sub(r'\n<sc-if value="\{\{hasItems\}\}"[^>]*>\n<div style="position: sticky; bottom: 0;.*?</sc-if>\n(?=</div>\n</x-dc>)', "\n", s, count=1, flags=re.S)
        assert "Checkout" not in s and "გადახდა" not in s, out_name
    # The header's account icon: the current-page link while signed out, the account menu once signed in
    s, n = re.subn(r'<a href="((?:Ka-)?(?:Mobile-)?Account\.dc\.html)" aria-label="([^"]+)" class="navl" style="([^"]*)">(<svg.*?</svg>)</a>',
                   lambda m: MENU.format(href=m.group(1), label=m.group(2), style=m.group(3), svg=m.group(4)), s, count=1)
    assert n == 1, out_name
    t = dict(data[lang])
    t["tracking"] = "-0.01em" if lang == "ka" else "-0.04em"
    t["leading"] = "1.12" if lang == "ka" else "1"
    t["sampleMonth"] = "ნოემბერი, 2026" if lang == "ka" else "November 2026"
    sample = json.dumps("ნინო ბერიძე" if lang == "ka" else "Nino Beridze", ensure_ascii=False)
    script = SCRIPT % {"data": json.dumps(t, ensure_ascii=False), "sample": sample}
    s = re.sub(r"class Component extends DCLogic \{.*?\n\}\n(?=</script>)", lambda m: script, s, count=1, flags=re.S)
    s = re.sub(r"<title>.*?</title>", f"<title>Baseline — {'Account' if lang == 'en' else 'ანგარიში'}{' (mobile)' if kind == 'mobile' else ''}</title>", s, count=1)
    # The header's language switch points at this board's twin
    twin = out_name[3:] if lang == "ka" else f"Ka-{out_name}"
    own = template_name[3:] if lang == "ka" else f"Ka-{template_name}"
    s = s.replace(f'href="{own}.dc.html" hreflang', f'href="{twin}.dc.html" hreflang')
    s = re.sub(r'("\$preview":\{"width":\d+,"height":)\d+', lambda m: m.group(1) + ("1800" if kind == "mobile" else "1400"), s)
    write(out_name, s)


build("Cart", "Account", "en", "desktop")
build("Mobile-Cart", "Mobile-Account", "en", "mobile")
build("Ka-Cart", "Ka-Account", "ka", "desktop")
build("Ka-Mobile-Cart", "Ka-Mobile-Account", "ka", "mobile")

# Dark and tablet versions import the boards above
for prefix, target, dark, size in [
    ("Desktop-Dark", "Account", True, "1440px,1400px"),
    ("Tablet", "Account", False, "1024px,1500px"),
    ("Tablet-Dark", "Account", True, "1024px,1500px"),
    ("Mobile-Dark", "Mobile-Account", True, "390px,1800px"),
]:
    for ka in (False, True):
        src = read(("Ka-" if ka else "") + f"{prefix}-Cart")
        name = ("Ka-" if ka else "") + target
        src = re.sub(r'<dc-import name="[^"]+"[^>]*></dc-import>', f'<dc-import name="{name}" dark="{{{{ {"true" if dark else "false"} }}}}" hint-size="{size}"></dc-import>', src, count=1)
        w, h = size.replace("px", "").split(",")
        src = re.sub(r'("\$preview":\{"width":)\d+,"height":\d+', lambda m: m.group(1) + f'{w},"height":{h}', src)
        src = re.sub(r"min-height: \d+px", f"min-height: {h}px", src, count=1)
        src = re.sub(r"<title>.*?</title>", f"<title>Baseline — Account ({prefix.lower()}){' · ქართული' if ka else ''}</title>", src, count=1)
        write(("Ka-" if ka else "") + f"{prefix}-Account", src)
print("ok")
