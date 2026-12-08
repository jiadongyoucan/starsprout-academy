# 26 · v1.7 Visual Redesign Review

**Verdict: CONDITIONAL.** The "paper · ink · sprout" direction is coherent and deliberate — not a templated default. Approve the direction, but do not ship as "done" until the three fixes below land.

## Still sloppy / AI-generated

1. **Emoji removed by hiding, not deleting.** `app.js` NAV/BOTTOM still emit `.ni` emoji (🏡✨🗓️📚🐾) that CSS merely hides; the mobile/user menus still show ⚙️📱🧑🏫🛡️🧭↩️➕. `agent.js` keeps 🔧📄✅⏱️⚠️🌱; `home.js` empty/error states keep 🗓️🔐😥🌱. Dead markup that reappears if the cascade changes.
2. **Vestigial code.** `KIND_ICON` is all-empty; `detail ? '创' : '创'` is an identical-branch ternary; an empty `.agent-panel` footer `<div>` and an empty `<p class="tiny muted">` ship; `#reportMore` binds a listener to an id that doesn't exist; `.stat-strip{display:none}` targets a class no view renders; `.insight .ico`/`.next-card .big` are hidden yet still emitted.
3. **Off-palette + off-token.** Pet bars use inline hex `#f0a94a/#ef7d84/#8bb89a` and are color-only (no hunger/happiness/energy labels). `--mint`/`--accent`/`--primary` are three aliases for one green; `--rose/--sun/--violet-soft` are vestigial. Radii still mix 16/14/12/10/8px. The auth hero keeps the italic accent `<em>长成自己的样子</em>` + emoji glass-cards — inconsistent with the de-slopped home.

## Contrast / a11y regressions

- `--muted #667080` on `--bg #f7f5f1` ≈ **4.6:1** — passes AA but razor-thin for the 12px `.tiny/.small/.hint/.insight p` text.
- Icon buttons at **30×30 / 34×34px** and `.nav-link` ~34px tall fall below the 48px parent touch target.
- File delete in `agent.js` has **no confirmation**; session delete uses native `confirm()` instead of the in-app two-step.

## 3 highest-value fixes

1. **Delete, don't hide.** Strip `.ni` emoji from NAV/BOTTOM + menu strings; replace agent.js emoji with inline SVG/text; remove dead code (`KIND_ICON`, duplicate ternary, empty divs, `#reportMore`, empty `.ico`).
2. **Targets + contrast.** Raise icon-btns/nav-links to ≥44–48px; darken `--muted` (→ ~#59636f); label pet bars with words.
3. **Unify tokens/radii.** Fold `--mint/--accent` into `--primary`, drop `--rose/--sun/--violet-soft`, replace inline hex with tokens, converge radii, and de-italicize the auth `<em>`.

## 复核（同轮）
三项最高价值修复均已落地：NAV/BOTTOM/菜单/auth 的 emoji 改为纯文字或内联 SVG；`--muted` 加深到 `#59636f`、icon-btn 44px、nav-link 44px；伙伴条改为文字标签并使用 `--stat-*` 令牌；radius 收敛 14/12/10/8；auth `<em>` 去斜体。93/93 测试、tsc、36 项 E2E 通过。方向批准，可交付。
