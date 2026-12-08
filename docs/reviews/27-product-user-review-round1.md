# 27 · Product User Review · Round 1

**Verdict: CONDITIONAL.**

Scope: parent on iPhone + Mac, child on a Huawei tablet; zh-CN; ages 2–6; surfaces walked: login/first run, home, today's plan, creation center, pet, child space, account. (Paired `/device` surface not in this round's file list.) Six-axis scores (0–3): audience fit 2, accessibility 2, safety/trust 2, comfort 3, consistency 1, human feel 2.

The v1.7 「纸 · 墨 · 新芽」direction holds on home and pet, and the parent gate on 儿童空间 (password unlock) is genuinely right. But a real parent hits prototype tells within five minutes: fake stats at login, raw error text, developer jargon, per-page slogans. No blockers; all are small fixes.

## Top issues

1. **[Major · trust] Login hero glass cards (`app.js` `.auth-float`).** 「本周计划完成 86% · 比上周多 12%」presents invented metrics as product data; the family's real dashboard then reads 0%. Fix: delete the percentage card or caption it 「示例」.

2. **[Major · trust] Error states everywhere.** home / plans / pet / agent / account / child render `😥 ${error.message}` — raw server strings under a sad emoji; the strongest "AI prototype" smell. Fix: map error codes to one human sentence + 重试.

3. **[Major · audience fit] Creation center asks parents to configure AI plumbing.** New-session modal: pick 模型（「仅本地规则引擎」）; tools drawer: 沙箱 tab showing `ENABLE_SANDBOX=true` and a JS textarea. Developer furniture in a family product. Fix: hide model behind 「高级」; hide sandbox/files for the parent role.

4. **[Major · consistency] Pet state renders two ways.** Pet page: labeled stat bars. Home spotlight: color-only bars with inline hex `#f0a94a/#ef7d84/#8bb89a` — the v17 fix never landed here. Fix: reuse the labeled component, or drop the bars on home.

5. **[Major · consistency] Plans detail hero keeps `linear-gradient(135deg,#eef0ff,#fffdf9 65%)`** — the app's last purple gradient, off the paper palette. Fix: `var(--surface)`.

6. **[Major · human feel] Every parent page opens with a 24px slogan**（「把一周排明白，就不用每天纠结」「你们的数据，只属于你们」）. Marketing voice pushes real content below the fold and reads templated. Fix: noun titles; keep the warm line as a small subtitle.

7. **[Major · a11y] Inline sizes defeat the 44px touch rule.** `agent.js` `#newSession` (30px) and `[data-sessions-open]` (34px) override brand.css; the creation center's main action is a 30px phone target. Fix: delete the inline styles.

8. **[Major · consistency] Destructive actions disagree.** Pet shop: in-app two-step dialog. Agent session delete: native `confirm()`. Account 彻底删除: double native `confirm()` plus `alert()`. Feels broken inside a PWA. Fix: one in-app component everywhere.

9. **[Minor · trust] Account consent chips are dead ends.** 「AI 未授权」chips aren't tappable; the real toggle is two navigations away (多端联动 → 监护人授权). Fix: link each chip to `#/devices`.

10. **[Minor · child surface] 「今天的三个小站」can show future lessons** — `child.js` filters `date >= today`, so Thursday's lesson appears on Monday, breaking the only-today promise; 「你好，米粒」+「早上好，米粒」double-greets. Fix: filter `date === today` with a graceful fallback; merge the greetings.

Minor batch: parent-home loading says 「正在准备今天的冒险…」(kid voice on a parent screen); home hero pills carry filler (「今天也在，就很好」、金币) that adds density, not information; empty-state icons mix `'' / 🧒 / 🗓️`; insights still emit hidden emoji markup — delete, don't hide (v17's own note).

## Next iteration priorities

1. Human error copy app-wide — first trust break, touches every surface.
2. De-jargon the creation center for parents.
3. Consistency pass: pet bars, plans gradient, parent-surface emoji, slogan headlines (one PR).
4. Child-space "today" filtering fix + greeting merge.
5. One destructive-action component; link consent chips to the real toggles.
