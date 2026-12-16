"""Builds the account boards: Account (opens on Sign in), Profile and Orders (open signed in as the sample customer),
each as desktop, mobile, Ka- versions and their dark/tablet wrappers.

One interactive board per size and language walks through the three screens of src/app/[lang]/{login,register,account}:
sign in ⇄ create account (first and last name, password typed twice, with the same field errors as the site) → signed in:
the profile (edit name and email, change password; a new email or password needs the current one, i.e. the password used
to sign in on the board), the header's account menu (Profile, Orders, Sign out) with the Orders screen → sign out.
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
%(fields:fields)s<button type="button" onClick="{{submit}}" style="min-height: 54px; padding: 0 28px; border: 0; border-radius: 999px; background: var(--text); color: var(--bg); font: inherit; font-size: 16px; font-weight: 800; cursor: pointer">{{submitLabel}}</button>
<p style="margin: 0; color: var(--muted); text-align: center">{{switchText}} <a href="%(self)s" onClick="{{switchMode}}" style="color: var(--text); font-weight: 800; text-decoration: underline">{{switchLink}}</a></p>
</div>
</div>
</sc-if>
<sc-if value="{{isAccount}}" hint-placeholder-val="{{ false }}">
<div style="display: flex; flex-direction: column; gap: 32px">
<div style="display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px 24px">
<header style="display: flex; flex-direction: column; gap: 12px">
<p style="margin: 0; color: var(--muted)">{{accountTitle}}</p>
<h1 style="margin: 0; font-family: 'Unbounded', 'Noto Sans Georgian', sans-serif; font-weight: 900; font-size: %(h1)s; line-height: {{leading}}; letter-spacing: {{tracking}}">{{hello}}</h1>
<p style="margin: 0; color: var(--muted)">{{since}}</p>
</header>
<button type="button" onClick="{{signOut}}" style="min-height: 54px; padding: 0 28px; border: 1.5px solid var(--line); border-radius: 999px; background: transparent; color: var(--text); font: inherit; font-size: 16px; font-weight: 800; cursor: pointer">{{signOutLabel}}</button>
</div>
<div style="display: grid; grid-template-columns: %(cols)s; gap: %(gap)s; align-items: start">
<section aria-label="{{details}}" style="display: flex; flex-direction: column; gap: 18px; padding: %(cardPad)s; border: 1px solid var(--line); border-radius: %(radius)s; background: var(--surface)">
<h2 style="margin: 0; font-family: 'Unbounded', 'Noto Sans Georgian', sans-serif; font-size: 24px; font-weight: 800">{{details}}</h2>
<sc-if value="{{dt.hasBanner}}" hint-placeholder-val="{{ false }}"><p role="alert" style="margin: 0; padding: 14px 16px; border-radius: 16px; background: var(--surface-2); color: var(--sale); font-weight: 700">{{dt.banner}}</p></sc-if>
%(fields:detailFields)s<sc-if value="{{dt.saved}}" hint-placeholder-val="{{ false }}"><p role="status" style="display: flex; align-items: center; gap: 10px; margin: 0; padding: 12px 16px; border-radius: 16px; background: var(--surface-2); font-weight: 700"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex: none; padding: 4px; border-radius: 50%%; background: {{accent}}; color: #0B0F0D"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>{{savedLabel}}</p></sc-if>
<div><button type="button" onClick="{{saveDetails}}" style="min-height: 54px; padding: 0 28px; border: 0; border-radius: 999px; background: var(--text); color: var(--bg); font: inherit; font-size: 16px; font-weight: 800; cursor: pointer">{{saveLabel}}</button></div>
</section>
<section aria-label="{{passwordTitle}}" style="display: flex; flex-direction: column; gap: 18px; padding: %(cardPad)s; border: 1px solid var(--line); border-radius: %(radius)s; background: var(--surface)">
<h2 style="margin: 0; font-family: 'Unbounded', 'Noto Sans Georgian', sans-serif; font-size: 24px; font-weight: 800">{{passwordTitle}}</h2>
<sc-if value="{{pw.hasBanner}}" hint-placeholder-val="{{ false }}"><p role="alert" style="margin: 0; padding: 14px 16px; border-radius: 16px; background: var(--surface-2); color: var(--sale); font-weight: 700">{{pw.banner}}</p></sc-if>
%(fields:passwordFields)s<sc-if value="{{pw.saved}}" hint-placeholder-val="{{ false }}"><p role="status" style="display: flex; align-items: center; gap: 10px; margin: 0; padding: 12px 16px; border-radius: 16px; background: var(--surface-2); font-weight: 700"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex: none; padding: 4px; border-radius: 50%%; background: {{accent}}; color: #0B0F0D"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>{{passwordChanged}}</p></sc-if>
<div><button type="button" onClick="{{savePassword}}" style="min-height: 54px; padding: 0 28px; border: 0; border-radius: 999px; background: var(--text); color: var(--bg); font: inherit; font-size: 16px; font-weight: 800; cursor: pointer">{{changePasswordLabel}}</button></div>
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

FIELDS = """<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px 12px">
<sc-for list="{{LIST}}" as="f" hint-placeholder-count="3">
<div style="grid-column: {{f.span}}; min-width: 0; display: flex; flex-direction: column; gap: 8px">
<label for="{{f.id}}" style="font-weight: 700">{{f.label}}</label>
<div style="position: relative">
<input id="{{f.id}}" type="{{f.type}}" value="{{f.value}}" placeholder="{{f.placeholder}}" onInput="{{f.onInput}}" autocomplete="{{f.auto}}" aria-invalid="{{f.invalid}}" style="width: 100%%; min-height: 48px; padding: 0 {{f.padRight}} 0 14px; border: 1px solid {{f.border}}; border-radius: 14px; background: var(--surface); color: var(--text); font: inherit; font-size: 16px">
<sc-if value="{{f.hasReveal}}" hint-placeholder-val="{{ false }}"><button type="button" onClick="{{f.onReveal}}" aria-pressed="{{f.revealPressed}}" style="position: absolute; top: 50%%; right: 6px; transform: translateY(-50%%); min-height: 44px; padding: 0 12px; border: 0; border-radius: 999px; background: none; color: var(--muted); font: inherit; font-size: 14px; font-weight: 700; cursor: pointer">{{f.revealLabel}}</button></sc-if>
</div>
<sc-if value="{{f.hasHint}}" hint-placeholder-val="{{ false }}"><small style="font-size: 14px; color: var(--muted)">{{f.hint}}</small></sc-if>
<sc-if value="{{f.hasError}}" hint-placeholder-val="{{ false }}"><small style="font-size: 14px; color: var(--sale); font-weight: 700">{{f.error}}</small></sc-if>
</div>
</sc-for>
</div>
"""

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
    this.state = {
      dark: null, mode: 'login', menu: false, user: null, secret: '',
      // sign in / create account
      firstName: '', lastName: '', email: '', password: '', confirm: '', show: false, errors: {}, banner: null,
      // profile: personal details (d*) and password (w*)
      dFirst: '', dLast: '', dEmail: '', dCurrent: '', dErrors: {}, dBanner: null, dSaved: false,
      wCurrent: '', wNew: '', wConfirm: '', wShow: false, wErrors: {}, wSaved: false
    };
    // The Profile and Orders boards open signed in as the sample customer, whose password is forehand-2026
    const start = %(start)s;
    if (start !== 'login') {
      const user = { firstName: %(sampleFirst)s, lastName: %(sampleLast)s, email: 'nino@example.ge' };
      Object.assign(this.state, { mode: start, user, secret: 'forehand-2026', dFirst: user.firstName, dLast: user.lastName, dEmail: user.email });
    }
  }
  go(mode) {
    this.setState({ mode, errors: {}, banner: null, password: '', confirm: '', show: false });
  }
  signIn(user, secret) {
    this.setState({
      mode: 'account', user, secret, errors: {}, banner: null, password: '', confirm: '',
      dFirst: user.firstName, dLast: user.lastName, dEmail: user.email, dCurrent: '', dErrors: {}, dBanner: null, dSaved: false,
      wCurrent: '', wNew: '', wConfirm: '', wErrors: {}, wSaved: false
    });
  }
  // Same rules as src/lib/validate.ts
  names(first, last, mail) {
    const errors = {};
    if (!first.trim()) errors.firstName = 'firstNameRequired'; else if (first.trim().length > 50) errors.firstName = 'nameLong';
    if (!last.trim()) errors.lastName = 'lastNameRequired'; else if (last.trim().length > 50) errors.lastName = 'nameLong';
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(mail) || mail.length > 254) errors.email = 'emailInvalid';
    return errors;
  }
  newPassword(password, confirm, errors) {
    if (password.length < 8) errors.password = 'passwordShort'; else if (password.length > 200) errors.password = 'passwordLong';
    if (!confirm) errors.confirm = 'confirmRequired'; else if (confirm !== password) errors.confirm = 'passwordsDiffer';
    return errors;
  }
  submit() {
    const { mode, firstName, lastName, email, password, confirm } = this.state;
    const mail = email.trim().toLowerCase();
    if (mode === 'register') {
      const errors = this.newPassword(password, confirm, this.names(firstName, lastName, mail));
      if (Object.keys(errors).length) return this.setState({ errors, banner: null });
      if (mail === 'taken@example.ge') return this.setState({ errors: {}, banner: 'emailTaken' });
      return this.signIn({ firstName: firstName.trim(), lastName: lastName.trim(), email: mail }, password);
    }
    if (!mail || !password) return this.setState({ errors: {}, banner: 'wrongLogin' });
    this.signIn({ firstName: %(sampleFirst)s, lastName: %(sampleLast)s, email: mail }, password);
  }
  // A new email needs the current password (the one used to sign in or register on this board)
  saveDetails() {
    const s = this.state;
    const mail = s.dEmail.trim().toLowerCase();
    const errors = this.names(s.dFirst, s.dLast, mail);
    const moved = mail !== s.user.email;
    if (!Object.keys(errors).length && moved && !s.dCurrent) errors.current = 'currentRequired';
    else if (!Object.keys(errors).length && moved && s.dCurrent !== s.secret) errors.current = 'currentWrong';
    if (Object.keys(errors).length) return this.setState({ dErrors: errors, dSaved: false, dBanner: null });
    if (moved && mail === 'taken@example.ge') return this.setState({ dErrors: {}, dSaved: false, dBanner: 'emailTaken' });
    const user = { firstName: s.dFirst.trim(), lastName: s.dLast.trim(), email: mail };
    this.setState({ user, dFirst: user.firstName, dLast: user.lastName, dEmail: mail, dCurrent: '', dErrors: {}, dBanner: null, dSaved: true });
  }
  savePassword() {
    const s = this.state;
    const errors = this.newPassword(s.wNew, s.wConfirm, s.wCurrent ? {} : { current: 'currentRequired' });
    if (!errors.current && s.wCurrent !== s.secret) errors.current = 'currentWrong';
    if (Object.keys(errors).length) return this.setState({ wErrors: errors, wSaved: false });
    this.setState({ secret: s.wNew, wCurrent: '', wNew: '', wConfirm: '', wErrors: {}, wSaved: true });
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
    // One input with its label, hint and error; `key` is the state field it edits
    const field = (o) => {
      const error = o.error ? T.errors[o.error] : '';
      const reveal = !!o.reveal;
      return {
        id: o.id, label: o.label, type: o.type, auto: o.auto, value: s[o.key], span: o.half ? 'span 1' : '1 / -1',
        onInput: (e) => this.setState({ [o.key]: e.target.value, ...(o.clear || {}) }),
        invalid: error ? 'true' : 'false', border: error ? 'var(--sale)' : 'var(--line)', padRight: reveal ? '150px' : '14px',
        hasReveal: reveal, onReveal: reveal ? o.reveal.toggle : null, revealPressed: reveal && o.reveal.on ? 'true' : 'false',
        revealLabel: reveal ? (o.reveal.on ? T.hidePassword : T.showPassword) : '',
        hasError: !!error, error, hasHint: !!o.hint && !error, hint: o.hint || '', placeholder: o.placeholder || ''
      };
    };
    const shown = (on, type) => (on ? 'text' : type);
    const authReveal = { on: s.show, toggle: () => this.setState({ show: !s.show }) };
    const fields = [
      ...(register ? [
        field({ id: 'firstName', key: 'firstName', label: T.firstName, type: 'text', auto: 'given-name', error: s.errors.firstName }),
        field({ id: 'lastName', key: 'lastName', label: T.lastName, type: 'text', auto: 'family-name', error: s.errors.lastName })
      ] : []),
      field({ id: 'email', key: 'email', label: T.email, type: 'email', auto: 'email', error: s.errors.email }),
      field({ id: 'password', key: 'password', label: T.password, type: shown(s.show, 'password'), auto: register ? 'new-password' : 'current-password', reveal: authReveal, placeholder: register ? T.passwordPlaceholder : '', error: s.errors.password }),
      ...(register ? [field({ id: 'confirm', key: 'confirm', label: T.confirm, type: shown(s.show, 'password'), auto: 'new-password', error: s.errors.confirm })] : [])
    ];
    const user = s.user || { firstName: %(sampleFirst)s, lastName: %(sampleLast)s, email: 'nino@example.ge' };
    const emailMoved = !!s.user && s.dEmail.trim().toLowerCase() !== s.user.email;
    const detailFields = [
      field({ id: 'd-firstName', key: 'dFirst', label: T.firstName, type: 'text', auto: 'given-name', error: s.dErrors.firstName, clear: { dSaved: false } }),
      field({ id: 'd-lastName', key: 'dLast', label: T.lastName, type: 'text', auto: 'family-name', error: s.dErrors.lastName, clear: { dSaved: false } }),
      field({ id: 'd-email', key: 'dEmail', label: T.email, type: 'email', auto: 'email', error: s.dErrors.email, clear: { dSaved: false } }),
      ...(emailMoved ? [field({ id: 'd-current', key: 'dCurrent', label: T.current, type: 'password', auto: 'current-password', hint: T.currentForEmail, error: s.dErrors.current })] : [])
    ];
    const pwReveal = { on: s.wShow, toggle: () => this.setState({ wShow: !s.wShow }) };
    const passwordFields = [
      field({ id: 'p-current', key: 'wCurrent', label: T.current, type: shown(s.wShow, 'password'), auto: 'current-password', reveal: pwReveal, error: s.wErrors.current, clear: { wSaved: false } }),
      field({ id: 'p-password', key: 'wNew', label: T.newPassword, type: shown(s.wShow, 'password'), auto: 'new-password', placeholder: T.passwordPlaceholder, error: s.wErrors.password }),
      field({ id: 'p-confirm', key: 'wConfirm', label: T.confirm, type: shown(s.wShow, 'password'), auto: 'new-password', error: s.wErrors.confirm })
    ];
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
      userName: user.firstName + ' ' + user.lastName, userEmail: user.email, startShopping: T.startShopping,
      title: register ? T.registerTitle : T.loginTitle, lead: register ? T.registerLead : T.loginLead,
      hasBanner: !!s.banner, banner: s.banner ? T.errors[s.banner] : '', bannerLink: s.banner === 'emailTaken' ? T.submitLogin + ' →' : '',
      toLogin: pick(() => this.go('login')),
      fields, submit: () => this.submit(), submitLabel: register ? T.submitRegister : T.submitLogin,
      switchText: register ? T.haveAccount : T.noAccount, switchLink: register ? T.submitLogin : T.registerTitle,
      switchMode: pick(() => this.go(register ? 'login' : 'register')),
      accountTitle: T.title, hello: T.hello.replace('{{x}}', user.firstName), since: T.memberSince.replace('{{x}}', T.sampleMonth),
      details: T.details, orders: T.orders, noOrders: T.noOrders, signOutLabel: T.signOut,
      detailFields, passwordFields, passwordTitle: T.passwordTitle,
      dt: { hasBanner: !!s.dBanner, banner: s.dBanner ? T.errors[s.dBanner] : '', saved: s.dSaved },
      pw: { hasBanner: false, banner: '', saved: s.wSaved },
      saveDetails: () => this.saveDetails(), savePassword: () => this.savePassword(),
      saveLabel: T.save, savedLabel: T.saved, changePasswordLabel: T.changePassword, passwordChanged: T.passwordChanged,
      signOut: () => this.setState({ mode: 'login', user: null, firstName: '', lastName: '', email: '', password: '', confirm: '', menu: false })
    };
  }
}
"""


def build(template_name, out_name, lang, kind, start="login"):
    s = read(template_name)
    shop = ("Ka-" if lang == "ka" else "") + ("Mobile-Shop" if kind == "mobile" else "Shop") + ".dc.html"
    main = MAIN
    for slot in ("fields", "detailFields", "passwordFields"):
        main = main.replace(f"%(fields:{slot})s", FIELDS.replace("{{LIST}}", "{{" + slot + "}}"))
    main = main % {**SIZES[kind], "self": f"{out_name}.dc.html", "shop": shop}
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
    first, last = ("ნინო", "ბერიძე") if lang == "ka" else ("Nino", "Beridze")
    script = SCRIPT % {"start": json.dumps(start), "data": json.dumps(t, ensure_ascii=False), "sampleFirst": json.dumps(first, ensure_ascii=False), "sampleLast": json.dumps(last, ensure_ascii=False)}
    s = re.sub(r"class Component extends DCLogic \{.*?\n\}\n(?=</script>)", lambda m: script, s, count=1, flags=re.S)
    label = {"login": ("Account", "ანგარიში"), "account": ("Profile", "პროფილი"), "orders": ("Orders", "შეკვეთები")}[start][lang == "ka"]
    s = re.sub(r"<title>.*?</title>", f"<title>Baseline — {label}{' (mobile)' if kind == 'mobile' else ''}</title>", s, count=1)
    # The header's language switch points at this board's twin
    twin = out_name[3:] if lang == "ka" else f"Ka-{out_name}"
    own = template_name[3:] if lang == "ka" else f"Ka-{template_name}"
    s = s.replace(f'href="{own}.dc.html" hreflang', f'href="{twin}.dc.html" hreflang')
    s = re.sub(r'("\$preview":\{"width":\d+,"height":)\d+', lambda m: m.group(1) + str(HEIGHTS[start][kind == "mobile" and 2 or 0]), s)
    write(out_name, s)


# Board heights per start screen: desktop, tablet, mobile
HEIGHTS = {"login": (1600, 1800, 2200), "account": (1600, 1800, 2200), "orders": (1200, 1300, 1500)}
BOARDS = {"Account": "login", "Profile": "account", "Orders": "orders"}

for board, start in BOARDS.items():
    build("Cart", board, "en", "desktop", start)
    build("Mobile-Cart", f"Mobile-{board}", "en", "mobile", start)
    build("Ka-Cart", f"Ka-{board}", "ka", "desktop", start)
    build("Ka-Mobile-Cart", f"Ka-Mobile-{board}", "ka", "mobile", start)

    # Dark and tablet versions import the boards above
    desk, tab, mob = HEIGHTS[start]
    for prefix, target, dark, size in [
        ("Desktop-Dark", board, True, f"1440px,{desk}px"),
        ("Tablet", board, False, f"1024px,{tab}px"),
        ("Tablet-Dark", board, True, f"1024px,{tab}px"),
        ("Mobile-Dark", f"Mobile-{board}", True, f"390px,{mob}px"),
    ]:
        for ka in (False, True):
            src = read(("Ka-" if ka else "") + f"{prefix}-Cart")
            name = ("Ka-" if ka else "") + target
            src = re.sub(r'<dc-import name="[^"]+"[^>]*></dc-import>', f'<dc-import name="{name}" dark="{{{{ {"true" if dark else "false"} }}}}" hint-size="{size}"></dc-import>', src, count=1)
            w, h = size.replace("px", "").split(",")
            src = re.sub(r'("\$preview":\{"width":)\d+,"height":\d+', lambda m: m.group(1) + f'{w},"height":{h}', src)
            src = re.sub(r"min-height: \d+px", f"min-height: {h}px", src, count=1)
            src = re.sub(r"<title>.*?</title>", f"<title>Baseline — {board} ({prefix.lower()}){' · ქართული' if ka else ''}</title>", src, count=1)
            write(("Ka-" if ka else "") + f"{prefix}-{board}", src)
print("ok")
