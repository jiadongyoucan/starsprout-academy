# 28 · Product User Review · Round 2

**Verdict: CONDITIONAL.**

Scope: parent iPhone/Mac + child Huawei tablet; zh-CN; 2–6 岁. Round-1 fixes verified in place: login hero 示例 caption, friendlyError map, 44px creation targets, model/sandbox removed from the new-session + tools drawer, home pet bars gone, plans gradient gone, confirmDialog on destructive flows, consent chips → `#/devices`, child today-only filter + merged greeting. Those are correct and not re-flagged.

What still reads as AI-generated is **voice and jargon, not pixels**. The paper palette holds; the tell is words a parent can't parse and copy a human wouldn't write.

## Findings

1. **[Major · human feel · 学习计划 / 创作中心 / 账户] "本地规则引擎 / 本地规则 / 沙箱" still leaks to parents.** `plans.js` engine pill「本地规则生成」+「AI 能力说明」body + generate-modal note + detail「本地规则」; `agent.js` composer hint「未配置 AI 时使用本地规则引擎」; `account.js`「清除全部 AI 记忆与沙箱记录」. A parent can't parse 引擎/沙箱. Fix: one alias — no-AI =「内置排课」, AI =「AI 辅助」;「清除 AI 记忆与运行记录」.

2. **[Major · human feel · 计划 / 账户] 24px slogan headlines unaddressed.** 「把一周排明白，就不用每天纠结」「你们的数据，只属于你们」still open the page. Marketing voice pushes content below fold. Fix: noun titles（「学习计划」「家庭与隐私」）+ the line as a 14px subtitle.

3. **[Major · trust/a11y · 账户]「导出…学习数据（JSON）」** with a ⬇️ emoji. "JSON" is a format a parent won't open or trust. Fix: 「导出…学习数据」+ hint「一份可读、可打印的文件」.

4. **[Major · info density · 计划卡片] Three competing completion numbers.** 「完成度 63%」+「12/28 项已完成」+「到期完成率 87%」+「已投入 214 分钟」on one card. A parent can't tell which to trust. Fix: keep「12/28 项」+ one bar; move adherence to detail view.

5. **[Minor · child voice · 儿童空间]「今天/今日」×6 on one screen**（今日小冒险 badge、eyebrow 今天、h1、今天的小站、今天的三个小站、今天的地图）. Reads templated. Fix: badge→「小小冒险」, section→「三个小站」, keep one 今天 in the h1.

6. **[Minor · consistency · 家长端] Decorative emoji remain.** plans「✨ 生成计划」button and a pill containing only「✨」; account ⬇️; app menu ↩️/➕. Fix: strip the glyphs, keep the verb.

7. **[Minor · a11y] 11–12.5px text below the 14px floor.** account consent chips 11px; insights/reminder 12.5px. Hard on iPhone. Fix: raise to 13–14px or drop the labels.

8. **[Minor · residual] home.js:37 error state still `esc(error.message)`**, not `friendlyError` — fix #2 missed the main catch. And `emptyState('')` renders a blank `.big` icon box on every parent empty state. Fix: `friendlyError(error)`; give each empty state a real icon.

## Next priorities

1. One jargon-alias pass（本地规则引擎 / 沙箱 / JSON）— trust, touches plans + agent + account.
2. Slogan → noun headlines on plans/account（finish round-1 #6）.
3. Collapse plan-card completion metrics to one number.
4. Parent emoji sweep（✨⬇️↩️➕）+ 11px → 14px text.
5. Child-screen「今天」dedupe + real empty-state icons.
