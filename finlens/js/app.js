// app.js — Main application logic for Finlens Finance Dashboard

(function () {
  'use strict';

  /* ============================================================
     STATE
     ============================================================ */
  const STORAGE_KEY = 'finlens_transactions';

  let transactions = [];
  let nextId       = 1;
  let role         = 'viewer';
  let filterType   = 'all';
  let sortBy       = 'date-desc';
  let searchQuery  = '';
  let chartInstances = {};

  /* ============================================================
     PERSISTENCE
     ============================================================ */
  function loadTransactions() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) { transactions = JSON.parse(raw); nextId = Math.max(...transactions.map(t => t.id), 0) + 1; return; }
    } catch (e) {}
    transactions = SEED_TRANSACTIONS.map(t => ({ ...t }));
    nextId = Math.max(...transactions.map(t => t.id), 0) + 1;
    saveTransactions();
  }

  function saveTransactions() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions)); } catch (e) {}
  }

  /* ============================================================
     HELPERS
     ============================================================ */
  function fmt(n) {
    return '\u20B9' + Math.abs(n).toLocaleString('en-IN');
  }

  function calcStats() {
    const cur = transactions.filter(t => t.date.startsWith('2026-04'));
    const inc  = cur.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const exp  = cur.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const bal  = inc - exp;
    const rate = inc > 0 ? Math.round((bal / inc) * 100) : 0;
    return { inc, exp, bal, rate };
  }

  function getCatTotals() {
    const map = {};
    transactions.filter(t => t.type === 'expense' && t.date.startsWith('2026-04'))
      .forEach(t => { map[t.cat] = (map[t.cat] || 0) + t.amount; });
    return map;
  }

  function getFilteredList() {
    let list = [...transactions];
    if (filterType === 'income' || filterType === 'expense') {
      list = list.filter(t => t.type === filterType);
    } else if (filterType !== 'all') {
      list = list.filter(t => t.cat === filterType);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(t => t.desc.toLowerCase().includes(q) || t.cat.toLowerCase().includes(q));
    }
    const [key, dir] = sortBy.split('-');
    list.sort((a, b) => {
      const va = key === 'date' ? a.date : a.amount;
      const vb = key === 'date' ? b.date : b.amount;
      return dir === 'desc' ? (vb > va ? 1 : -1) : (va > vb ? 1 : -1);
    });
    return list;
  }

  /* ============================================================
     RENDER HELPERS
     ============================================================ */
  function txRowHTML(t) {
    const sign = t.type === 'income' ? '+' : '-';
    return `<div class="tx-row">
      <div><div class="tx-name">${t.desc}</div><div class="tx-cat-label">${t.cat}</div></div>
      <div class="tx-date">${t.date}</div>
      <div class="tx-date hide-xs">${t.cat}</div>
      <div class="tx-amount ${t.type}">${sign}${fmt(t.amount)}</div>
      <div><span class="pill ${t.type}">${t.type}</span></div>
    </div>`;
  }

  function noDataHTML(msg) {
    return `<div class="no-data">${msg || 'No transactions found.'}</div>`;
  }

  /* ============================================================
     RENDER — SUMMARY CARDS
     ============================================================ */
  function renderSummary() {
    const { inc, exp, bal, rate } = calcStats();
    document.getElementById('totalBalance').textContent  = fmt(bal);
    document.getElementById('totalIncome').textContent   = fmt(inc);
    document.getElementById('totalExpenses').textContent = fmt(exp);
    document.getElementById('savingsRate').textContent   = rate + '%';
  }

  /* ============================================================
     RENDER — RECENT TRANSACTIONS
     ============================================================ */
  function renderRecent() {
    const body   = document.getElementById('recentTxBody');
    const recent = [...transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
    body.innerHTML = recent.length ? recent.map(txRowHTML).join('') : noDataHTML('No transactions yet.');
  }

  /* ============================================================
     RENDER — ALL TRANSACTIONS
     ============================================================ */
  function renderAll() {
    const body = document.getElementById('allTxBody');
    const list = getFilteredList();
    body.innerHTML = list.length ? list.map(txRowHTML).join('') : noDataHTML('No matching transactions.');
  }

  /* ============================================================
     RENDER — INSIGHTS
     ============================================================ */
  function renderInsights() {
    const { inc, exp } = calcStats();
    const totals = getCatTotals();
    const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1]);
    const topCat = sorted[0];
    const pct    = inc > 0 ? Math.round((exp / inc) * 100) : 0;
    const monthDiff = CHART_EXPENSE[4] > 0
      ? Math.round(((CHART_EXPENSE[5] - CHART_EXPENSE[4]) / CHART_EXPENSE[4]) * 100) : 0;

    document.getElementById('insightsGrid').innerHTML = `
      <div class="insight-card">
        <div class="insight-icon" style="background:rgba(255,107,107,0.12)">&#128293;</div>
        <div class="insight-title">Top Spending Category</div>
        <div class="insight-value">${topCat ? topCat[0] : 'N/A'}</div>
        <div class="insight-desc">${topCat ? fmt(topCat[1]) + ' spent this month on ' + topCat[0] : 'No expenses recorded yet.'}</div>
      </div>
      <div class="insight-card">
        <div class="insight-icon" style="background:rgba(78,205,196,0.12)">&#128202;</div>
        <div class="insight-title">Expense / Income Ratio</div>
        <div class="insight-value">${pct}%</div>
        <div class="insight-desc">Expenses are ${pct}% of income. ${pct < 60 ? 'Healthy savings pattern!' : 'Consider trimming discretionary spend.'}</div>
      </div>
      <div class="insight-card">
        <div class="insight-icon" style="background:rgba(167,139,250,0.12)">&#128197;</div>
        <div class="insight-title">Month-over-Month</div>
        <div class="insight-value">${monthDiff > 0 ? '+' : ''}${monthDiff}%</div>
        <div class="insight-desc">Expenses ${monthDiff <= 0 ? 'decreased' : 'increased'} ${Math.abs(monthDiff)}% compared to last month.</div>
      </div>`;

    /* Category bars */
    const maxVal = sorted.length ? sorted[0][1] : 1;
    document.getElementById('catBars').innerHTML = sorted.slice(0, 6).map(([cat, val]) => `
      <div class="bar-row">
        <div class="bar-label">${cat}</div>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.round((val/maxVal)*100)}%;background:${CAT_COLORS[cat]||'#8892A4'}"></div></div>
        <div class="bar-val">${fmt(val)}</div>
      </div>`).join('');
  }

  /* ============================================================
     CHARTS
     ============================================================ */
  function destroyChart(key) {
    if (chartInstances[key]) { chartInstances[key].destroy(); delete chartInstances[key]; }
  }

  const GRID  = 'rgba(255,255,255,0.04)';
  const TICK  = { color: '#8892A4', font: { size: 11, family: "'DM Mono', monospace" } };
  const TIP   = { backgroundColor: '#1F2436', borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1, titleColor: '#F0F4FF', bodyColor: '#F0F4FF', padding: 10 };

  function rupeeTick(v) {
    if (v >= 100000) return '\u20B9' + (v / 100000).toFixed(1) + 'L';
    if (v >= 1000)   return '\u20B9' + (v / 1000).toFixed(0) + 'k';
    return '\u20B9' + v;
  }

  function buildTrendChart() {
    destroyChart('trend');
    const ctx = document.getElementById('trendChart');
    if (!ctx) return;
    chartInstances.trend = new Chart(ctx, {
      type: 'line',
      data: {
        labels: CHART_MONTHS,
        datasets: [{ label: 'Balance', data: CHART_BALANCE, borderColor: '#4ECDC4', backgroundColor: 'rgba(78,205,196,0.07)', borderWidth: 2, pointBackgroundColor: '#4ECDC4', pointBorderColor: '#0D0F14', pointBorderWidth: 2, pointRadius: 5, pointHoverRadius: 7, tension: 0.4, fill: true }],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { ...TIP, callbacks: { label: c => '\u20B9' + c.raw.toLocaleString('en-IN') } } },
        scales: { x: { grid: { color: GRID }, ticks: TICK }, y: { grid: { color: GRID }, ticks: { ...TICK, callback: rupeeTick } } },
      },
    });
  }

  function buildDonutChart() {
    destroyChart('donut');
    const ctx = document.getElementById('donutChart');
    if (!ctx) return;
    const totals = getCatTotals();
    const labels = Object.keys(totals);
    const values = labels.map(k => totals[k]);
    const colors = labels.map(k => CAT_COLORS[k] || '#8892A4');
    const total  = values.reduce((a, b) => a + b, 0);

    const legend = document.getElementById('donutLegend');
    if (legend) {
      legend.innerHTML = labels.length
        ? labels.map((l, i) => `<span class="legend-item"><span class="legend-dot" style="background:${colors[i]}"></span>${l} ${total ? Math.round((values[i]/total)*100) : 0}%</span>`).join('')
        : '';
    }

    if (!labels.length) { if (ctx.parentElement) ctx.parentElement.innerHTML = '<div class="no-data">No expense data yet.</div>'; return; }

    chartInstances.donut = new Chart(ctx, {
      type: 'doughnut',
      data: { labels, datasets: [{ data: values, backgroundColor: colors, borderWidth: 2, borderColor: '#1A1E2E', hoverOffset: 8 }] },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { ...TIP, callbacks: { label: c => c.label + ': \u20B9' + c.raw.toLocaleString('en-IN') } } },
        cutout: '68%',
      },
    });
  }

  function buildCompChart() {
    destroyChart('comp');
    const ctx = document.getElementById('compChart');
    if (!ctx) return;
    chartInstances.comp = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: CHART_MONTHS,
        datasets: [
          { label: 'Income',   data: CHART_INCOME,  backgroundColor: 'rgba(78,205,196,0.75)', borderRadius: 4 },
          { label: 'Expenses', data: CHART_EXPENSE, backgroundColor: 'rgba(255,107,107,0.75)', borderRadius: 4 },
        ],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { ...TIP, callbacks: { label: c => c.dataset.label + ': \u20B9' + c.raw.toLocaleString('en-IN') } } },
        scales: { x: { grid: { color: GRID }, ticks: TICK }, y: { grid: { color: GRID }, ticks: { ...TICK, callback: rupeeTick } } },
      },
    });
  }

  function buildAllCharts() {
    buildTrendChart();
    buildDonutChart();
    buildCompChart();
  }

  /* ============================================================
     ROLE
     ============================================================ */
  function applyRole(r) {
    role = r;
    const badge   = document.getElementById('roleBadge');
    const addBtn  = document.getElementById('addTxBtn');
    const hint    = document.getElementById('roleHint');
    badge.textContent  = r === 'admin' ? 'Admin' : 'Viewer';
    badge.className    = 'badge' + (r === 'admin' ? ' admin' : '');
    addBtn.style.display = r === 'admin' ? 'inline-block' : 'none';
    if (hint) hint.textContent = r === 'admin' ? 'Can add & manage data' : 'Read-only access';
  }

  /* ============================================================
     PAGE NAVIGATION
     ============================================================ */
  function showPage(page) {
    document.querySelectorAll('.content').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    const pageEl = document.getElementById('page-' + page);
    const navEl  = document.querySelector('.nav-item[data-page="' + page + '"]');
    if (pageEl) pageEl.classList.add('active');
    if (navEl)  navEl.classList.add('active');
    const titles = { dashboard: 'Overview', transactions: 'Transactions', insights: 'Insights' };
    document.getElementById('pageTitle').textContent = titles[page] || page;

    if (page === 'dashboard') { renderSummary(); renderRecent(); setTimeout(() => { buildTrendChart(); buildDonutChart(); }, 60); }
    if (page === 'transactions') renderAll();
    if (page === 'insights') { renderInsights(); setTimeout(buildCompChart, 60); }

    /* Close mobile sidebar */
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarOverlay').classList.remove('open');
  }

  /* ============================================================
     TOAST
     ============================================================ */
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 2800);
  }

  /* ============================================================
     MODAL
     ============================================================ */
  function openModal() {
    document.getElementById('txDate').value = new Date().toISOString().slice(0, 10);
    document.getElementById('txDesc').value = '';
    document.getElementById('txAmount').value = '';
    document.getElementById('modalOverlay').classList.add('open');
    setTimeout(() => document.getElementById('txDesc').focus(), 100);
  }

  function closeModal() {
    document.getElementById('modalOverlay').classList.remove('open');
  }

  function saveTransaction() {
    const desc   = document.getElementById('txDesc').value.trim();
    const amount = parseFloat(document.getElementById('txAmount').value);
    const type   = document.getElementById('txType').value;
    const cat    = document.getElementById('txCat').value;
    const date   = document.getElementById('txDate').value;

    if (!desc)   { showToast('Please enter a description.'); return; }
    if (!amount || amount <= 0) { showToast('Please enter a valid amount.'); return; }
    if (!date)   { showToast('Please select a date.'); return; }

    transactions.unshift({ id: nextId++, desc, cat, type, amount, date });
    saveTransactions();
    closeModal();
    showToast('Transaction added successfully!');
    renderSummary(); renderRecent(); renderAll(); renderInsights();
    setTimeout(() => { buildDonutChart(); }, 80);
  }

  /* ============================================================
     EVENT LISTENERS
     ============================================================ */
  function bindEvents() {
    /* Nav */
    document.querySelectorAll('.nav-item').forEach(el => {
      el.addEventListener('click', () => showPage(el.dataset.page));
    });

    /* Role */
    document.getElementById('roleSelect').addEventListener('change', e => applyRole(e.target.value));

    /* Search */
    document.getElementById('searchBox').addEventListener('input', e => {
      searchQuery = e.target.value.toLowerCase();
      renderAll();
    });

    /* Filters */
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        filterType = btn.dataset.filter;
        renderAll();
      });
    });

    /* Sort */
    document.getElementById('sortSelect').addEventListener('change', e => {
      sortBy = e.target.value;
      renderAll();
    });

    /* Modal open */
    document.getElementById('addTxBtn').addEventListener('click', openModal);
    document.getElementById('cancelBtn').addEventListener('click', closeModal);
    document.getElementById('saveBtn').addEventListener('click', saveTransaction);

    /* Close modal on overlay click */
    document.getElementById('modalOverlay').addEventListener('click', e => {
      if (e.target === document.getElementById('modalOverlay')) closeModal();
    });

    /* Mobile menu */
    document.getElementById('menuBtn').addEventListener('click', () => {
      document.getElementById('sidebar').classList.toggle('open');
      document.getElementById('sidebarOverlay').classList.toggle('open');
    });
    document.getElementById('sidebarOverlay').addEventListener('click', () => {
      document.getElementById('sidebar').classList.remove('open');
      document.getElementById('sidebarOverlay').classList.remove('open');
    });

    /* Keyboard close modal */
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeModal();
    });
  }

  /* ============================================================
     INIT
     ============================================================ */
  function init() {
    loadTransactions();
    applyRole('viewer');
    bindEvents();
    showPage('dashboard');
  }

  document.addEventListener('DOMContentLoaded', init);

})();
