# 30 · Parent Home Clarity Review

**Verdict: PASS.**

The rewrite fixes the core complaint. Home is now four legible zones — 今天 (hero + list card), 这一周 (chart), a one-line warm note, and 查看汇报. Hero pills, pet spotlight, insights and the second report card are gone; the primary action is unambiguous. No blockers.

## Remaining clarity issues

1. **[Parent home · hero-sub vs 今天 card] The two "today" blocks repeat each other.** `home.js:64-66`「今天有 X 件事，已完成 Y 件，接下来是「Z」」duplicates the card's `Y/X` pill and the item list sitting right beside it — so「今天」now reads 4× (eyebrow, h1, sub, card title) and the done-count is stated twice. Fix: drop the counts from the sub; keep only「接下来是「Z」」, let the card own the list.

2. **[Parent home · empty state] No-plan day shows a `0/0` pill.** `home.js:82` renders「0/0」next to「今天」above an empty card — meaningless noise. Fix: hide the pill when `todayItems.length === 0`.

3. **[Child surface · 小小选择]「看看这周安排」doesn't go to a week view.** `child.js:102` scrolls to `.kid-map-card`, which is「三个小站」= today's map, not the week; it duplicates the hero's「看看我的地图」. Fix: rename to「看看今天的小站」, or remove one of the two identical scroll buttons.

Minor:「查看汇报」(`home.js:107`) lands on the general `#/account` page, not the report; anchor it to the 学习汇报 section for a parent who clicked for one reason only.
