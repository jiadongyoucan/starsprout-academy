import { currentChild, childClassLabel, request, session } from '../api.js';
import { friendlyError,
  barChart, emptyState, esc, fmtDate, fmtDateTime, loading, localToday, openModal, subjectMeta, toast,
} from '../ui.js';
import { moodLine, petSvg, petLabel } from '../assets.js';
import { openChildModal } from './childModal.js';

export async function renderHome(root, ctx) {
  const child = currentChild();
  if (!child) {
    root.innerHTML = `<div class="card" style="text-align:center;padding:54px 24px;max-width:620px;margin:40px auto">
      <h2 class="home-title" style="font-size:28px;margin-top:10px">先为孩子建一份成长档案</h2>
      <p class="muted" style="max-width:34em;margin:10px auto 22px">选择学段，课程体系和计划就会自动适配；孩子还会遇到一位会陪他学习的小伙伴。</p>
      <button class="btn large" id="onboardChild" type="button">添加孩子档案</button>
      <p class="tiny muted" style="margin-top:14px">摄像头授权默认关闭，只在你们需要时开启。</p>
    </div>`;
    root.querySelector('#onboardChild').addEventListener('click', () => openChildModal());
    return;
  }

  root.innerHTML = loading('正在准备今天的冒险…');
  let dashboard;
  let reports = [];
  let petState = null;
  let warmth = null;
  try {
    [dashboard, reports, petState] = await Promise.all([
      request(`/api/analytics/dashboard?childId=${encodeURIComponent(child.id)}&range=week`),
      request(`/api/analytics/reports?childId=${encodeURIComponent(child.id)}`).catch(() => []),
      request(`/api/pet?childId=${encodeURIComponent(child.id)}`).catch(() => null),
    ]);
  } catch (error) {
    const needsConsent = error.code === 'CONSENT_REQUIRED';
    root.innerHTML = `<div class="card" style="max-width:560px;margin:40px auto;text-align:center">
      <div style="font-size:20px;color:var(--muted)">${needsConsent ? '需要家长授权' : '暂时打不开'}</div>
      <h2 style="font-size:21px;margin-top:8px">${needsConsent ? '需要监护人授权学习分析' : '暂时加载失败'}</h2>
      <p class="muted" style="margin:8px 0 16px">${esc(friendlyError(error))}</p>
      <div class="row" style="justify-content:center">
        ${needsConsent ? '<a class="btn" href="#/devices">去开启授权</a>' : '<button class="btn small ghost" id="retry">重试</button>'}
      </div></div>`;
    root.querySelector('#retry')?.addEventListener('click', () => renderHome(root, ctx));
    return;
  }

  const metrics = dashboard.metrics;
  const okForWarmth = metrics.completed >= 2 ? 1 : 0;
  const warmthHistory = readWarmthHistory(child.id);
  warmth = await request(`/api/warmth?audience=parent&context=home&childId=${encodeURIComponent(child.id)}&ok=${okForWarmth}&exclude=${encodeURIComponent(warmthHistory.slice(-6).join('|'))}`).catch(() => null);
  const todayItems = dashboard.todayPlan?.items || [];
  const pendingToday = todayItems.filter(item => item.status === 'pending');
  const doneToday = todayItems.filter(item => item.status === 'done').length;
  const firstPending = pendingToday[0];
  const next = firstPending || (dashboard.nextLesson ? { lesson_id: dashboard.nextLesson.id, title: dashboard.nextLesson.title, minutes: dashboard.nextLesson.minutes } : null);
  const startHref = next?.lesson_id
    ? `#/learn/${encodeURIComponent(next.lesson_id)}${firstPending ? `?planItem=${encodeURIComponent(firstPending.id)}` : ''}`
    : '#/curriculum';
  const latestReport = reports[0];
  const pet = petState?.pet || null;
  const wallet = petState?.wallet || { coins: 0 };
  const petGreeting = pet ? moodLine(pet.mood, pet.name) : '还没有小伙伴，领养一只陪你一起学习吧';
  const greeting = greetingForChild(child.name);
  const todayStr = localToday();
  const quests = petState?.quests || [];
  const todaySummary = todayItems.length
    ? (pendingToday.length ? `接下来是「${esc(pendingToday[0].title)}」。` : '今天的安排都完成了。')
    : '今天还没有安排，先生成一份两周计划。';
  const warmthKindLabel = warmth ? ({ parent_warm: '给你的一句话', parent_humor: '轻松一下', parent_selfcare: '照顾自己' }[warmth.kind] || '给你的一句话') : '给你的一句话';

  root.innerHTML = `

    <section class="home-hero home-hero-v2">
      <div class="home-hero-copy">
        <div class="hero-eyebrow">今天</div>
        <h1 class="home-title">${esc(greeting)}，<br>今天做一件小事就好。</h1>
        <p class="home-sub">${todaySummary}</p>
        <div class="hero-actions">
          <a class="btn" href="${startHref}">${next ? '开始今天的学习' : '挑一节课'}</a>
          <a class="btn ghost" href="#/plans">${todayItems.length ? '查看计划' : '生成计划'}</a>
        </div>
      </div>
      <aside class="today-card">
        <div class="card-title"><div><h3>今天</h3></div>${todayItems.length ? `<span class="pill">${doneToday}/${todayItems.length}</span>` : ''}</div>
        ${todayItems.length ? `<ul class="today-list">${todayItems.slice(0, 3).map(item => `
          <li class="today-row ${item.status === 'done' ? 'done' : ''}">
            <a href="#/learn/${encodeURIComponent(item.lesson_id)}?planItem=${encodeURIComponent(item.id)}">
              <strong>${esc(item.title)}</strong>
              <span>${esc(item.subject_name)} · ${item.minutes} 分钟 · ${statusLabel(item.status)}</span>
            </a>
          </li>`).join('')}</ul>`
          : `<div class="today-empty">今天还没有安排。<a href="#/plans">花一分钟生成计划</a></div>`}
      </aside>
    </section>

    <div class="home-grid-v2">
      <section class="card week-card">
        <div class="card-title"><div><h3>这一周</h3><span class="hint">${metrics.activeDays} / 7 天有学习</span></div></div>
        ${barChart(dashboard.series, { todayStr })}
      </section>
      <div class="home-aside-v2">
        <section class="warm-card" id="warmCard">
          <div class="warm-kicker">${warmthKindLabel}</div>
          <p class="warm-text" aria-live="polite">${esc(warmth?.text || '今天不必做满分父母。你在场，就已经很重要。')}</p>
          <div class="warm-foot"><span>星芽树洞</span><button class="warm-refresh" id="refreshWarmth" type="button">换一句</button></div>
        </section>
        <div class="home-mini">
          <span>本周完成 ${metrics.completed} 个活动 · ${metrics.minutes} 分钟</span>
          <a class="text-link" href="#/account">查看汇报</a>
        </div>
      </div>
    </div>`;

  if (warmth?.text) localStorage.setItem(warmthHistoryKey(child.id), JSON.stringify([...warmthHistory, warmth.text].slice(-7)));
  const petLink = () => ctx.navigate('#/pet');
  root.querySelector('#petSpotlight')?.addEventListener('click', petLink);
  root.querySelector('#petSpotlight')?.addEventListener('keydown', (event) => { if (event.key === 'Enter') petLink(); });

  root.querySelector('#refreshWarmth')?.addEventListener('click', async (event) => {
    const button = event.currentTarget;
    const today = localToday();
    const capKey = `starsprout.warmth.refresh.${today}.${child.id}`;
    const used = Number(localStorage.getItem(capKey) || 0);
    if (used >= 2) { toast('今天先留一点期待，明天再换一句。', 'success'); button.textContent = '明天再换'; button.disabled = true; return; }
    button.disabled = true;
    try {
      const history = readWarmthHistory(child.id);
      const next = await request(`/api/warmth?audience=parent&context=home&childId=${encodeURIComponent(child.id)}&ok=${okForWarmth}&fresh=1&exclude=${encodeURIComponent(history.slice(-6).join('|'))}`);
      const card = root.querySelector('#warmCard');
      card.querySelector('.warm-text').textContent = next.text;
      card.querySelector('.warm-kicker').textContent = { parent_warm: '给你的一句话', parent_humor: '轻松一下', parent_selfcare: '照顾自己' }[next.kind] || '给你的一句话';
      localStorage.setItem(warmthHistoryKey(child.id), JSON.stringify([...history, next.text].slice(-7)));
      localStorage.setItem(capKey, String(used + 1));
      if (used + 1 >= 2) { button.textContent = '明天再换'; button.disabled = true; }
      else button.disabled = false;
    } catch (error) { toast(error.message, 'error'); button.disabled = false; }
  });


  root.querySelector('#genReport')?.addEventListener('click', async (event) => {
    const btn = event.currentTarget;
    btn.disabled = true; btn.textContent = '正在生成…';
    try {
      const report = await request('/api/analytics/reports', { method: 'POST', body: { childId: child.id, period: 'weekly' } });
      openModal({
        title: '本周学习汇报', subtitle: `${report.start} ~ ${report.end}`,
        body: `<div class="ai-note">${esc(report.summary)}</div>
          <h4 style="margin:16px 0 8px;font-size:13px">三个亮点</h4>
          ${report.highlights.map(h => `<div class="insight"><span class="ico" aria-hidden="true"></span><div><p>${esc(h)}</p></div></div>`).join('')}
          <h4 style="margin:16px 0 8px;font-size:13px">下周期建议</h4>
          ${report.suggestions.map(s => `<div class="insight"><span class="ico" aria-hidden="true"></span><div><p>${esc(s)}</p></div></div>`).join('')}
          <p class="tiny muted" style="margin-top:10px">${report.engine === 'llm-assisted' ? '本次由 AI 结合真实学习数据生成。' : '本次由平台基于真实学习数据生成（未配置 AI 或未授权）。'}</p>`,
        footer: '<button class="btn" data-close type="button">知道了</button>',
        onMount(modal, close) { modal.querySelector('[data-close]').addEventListener('click', close); },
      });
      btn.textContent = '已生成';
      setTimeout(() => { btn.disabled = false; btn.textContent = '再次生成'; }, 600);
    } catch (error) {
      toast(error.message, 'error');
      btn.disabled = false; btn.textContent = '生成本周汇报';
    }
  });
}

function greetingForChild(name) {
  const hour = new Date().getHours();
  const time = hour < 11 ? '早上好' : hour < 14 ? '中午好' : hour < 18 ? '下午好' : '晚上好';
  return `${time}，${name}`;
}



function statusLabel(status) {
  return { pending: '待开始', done: '已完成', missed: '逾期', skipped: '已跳过', moved: '已顺延' }[status] || status;
}

function warmthHistoryKey(childId) { return `starsprout.warmth.history.${childId}`; }

function readWarmthHistory(childId) {
  try {
    const parsed = JSON.parse(localStorage.getItem(warmthHistoryKey(childId)) || '[]');
    return Array.isArray(parsed) ? parsed.filter(item => typeof item === 'string').slice(-7) : [];
  } catch { return []; }
}
