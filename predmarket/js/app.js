// ── PREDMARKET APP ──

let currentPage = 'home';
let currentMarketId = null;

// ────────────────────────────────────────────
// ROUTER
// ────────────────────────────────────────────
function navigate(page, param) {
  currentPage = page;
  currentMarketId = param || null;
  renderApp();
  window.scrollTo(0, 0);
}

function renderApp() {
  const user = Store.getCurrentUser();
  renderNav(user);

  const app = document.getElementById('app');
  app.innerHTML = '';

  if (currentPage === 'home') renderHome(app, user);
  else if (currentPage === 'market') renderMarketDetail(app, user);
  else if (currentPage === 'leaderboard') renderLeaderboard(app, user);
  else if (currentPage === 'admin') renderAdmin(app, user);
  else if (currentPage === 'auth') renderAuth(app);
  else if (currentPage === 'profile') renderProfile(app, user);
  else renderHome(app, user);

  setActiveNav(currentPage);
}

// ────────────────────────────────────────────
// NAV
// ────────────────────────────────────────────
function renderNav(user) {
  const nav = document.getElementById('nav');
  nav.innerHTML = `
    <a class="nav-logo" href="#" onclick="navigate('home');return false;">
      📊 <span>Pred</span>Market
    </a>
    <div class="nav-links">
      <a href="#" data-page="home" onclick="navigate('home');return false;">Markets</a>
      <a href="#" data-page="leaderboard" onclick="navigate('leaderboard');return false;">Leaderboard</a>
      ${user?.isAdmin ? `<a href="#" data-page="admin" onclick="navigate('admin');return false;">⚙ Admin</a>` : ''}
    </div>
    <div class="nav-right">
      ${user ? `
        <span class="credits-badge">💰 ${formatCredits(user.credits)}</span>
        <button class="btn btn-ghost" onclick="navigate('profile')">${user.username}</button>
        <button class="btn btn-ghost" onclick="handleLogout()">Out</button>
      ` : `
        <button class="btn btn-ghost" onclick="navigate('auth')">Login</button>
        <button class="btn btn-primary" onclick="navigate('auth')">Sign up</button>
      `}
    </div>`;
}

function handleLogout() {
  Store.logout();
  showToast('Logged out.', 'info');
  navigate('home');
}

// ────────────────────────────────────────────
// HOME
// ────────────────────────────────────────────
function renderHome(container, user) {
  const stats = Store.getStats();

  container.innerHTML = `
    <div class="hero">
      <h1>Predict the future,<br><span class="highlight">win credits.</span></h1>
      <p>Trade on real-world events with virtual credits. No real money — just knowledge and strategy.</p>
    </div>

    <div class="stats-bar">
      <div class="stat"><div class="stat-val">${stats.openMarkets}</div><div class="stat-label">Open Markets</div></div>
      <div class="stat"><div class="stat-val">${stats.totalUsers}</div><div class="stat-label">Players</div></div>
      <div class="stat"><div class="stat-val">${formatCredits(stats.totalVolume)}</div><div class="stat-label">Total Volume</div></div>
      <div class="stat"><div class="stat-val">${stats.totalBets}</div><div class="stat-label">Total Bets</div></div>
    </div>

    <div class="filters">
      <button class="filter-btn active" data-filter="all">All</button>
      <button class="filter-btn" data-filter="open">Open</button>
      <button class="filter-btn" data-filter="resolved">Resolved</button>
      <button class="filter-btn" data-filter="Crypto">Crypto</button>
      <button class="filter-btn" data-filter="Finance">Finance</button>
      <button class="filter-btn" data-filter="Tech">Tech</button>
      <button class="filter-btn" data-filter="AI">AI</button>
      <button class="filter-btn" data-filter="Politics">Politics</button>
      <button class="filter-btn" data-filter="Sports">Sports</button>
      <input class="search-input" placeholder="🔍  Search markets…" id="searchInput">
    </div>

    <div class="markets-grid" id="marketsGrid"></div>`;

  renderMarkets('all');

  // Filter buttons
  $$('.filter-btn', container).forEach(btn => {
    btn.onclick = () => {
      $$('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderMarkets(btn.dataset.filter);
    };
  });

  // Search
  const searchInput = document.getElementById('searchInput');
  searchInput.oninput = () => {
    const q = searchInput.value.toLowerCase();
    const markets = Store.getMarkets('all');
    const filtered = q ? markets.filter(m => m.title.toLowerCase().includes(q) || m.category.toLowerCase().includes(q)) : markets;
    renderMarketCards(filtered);
  };
}

function renderMarkets(filter) {
  const markets = Store.getMarkets(filter === 'all' ? null : filter);
  renderMarketCards(markets);
}

function renderMarketCards(markets) {
  const grid = document.getElementById('marketsGrid');
  if (!grid) return;

  if (!markets.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><div class="icon">🔍</div><p>No markets found.</p></div>`;
    return;
  }

  grid.innerHTML = markets.map(m => {
    const catColor = getCategoryColor(m.category);
    const noProb = 100 - m.yesProb;
    const isResolved = m.status === 'resolved';
    return `
      <div class="market-card ${isResolved ? 'resolved' : ''}" onclick="navigate('market','${m.id}')">
        <div class="card-category" style="color:${catColor}">${m.category}</div>
        <div class="card-title">${m.title}</div>
        <div class="odds-bar-wrap">
          <div class="odds-labels">
            <span class="odds-label yes">YES ${m.yesProb}%</span>
            <span class="odds-label no">NO ${noProb}%</span>
          </div>
          <div class="odds-bar">
            <div class="odds-bar-fill" style="width:${m.yesProb}%"></div>
          </div>
        </div>
        ${isResolved ? `<div class="resolved-outcome outcome-${m.outcome?.toLowerCase()}">Resolved: ${m.outcome}</div>` : ''}
        <div class="card-meta">
          <span class="card-volume">Vol: ${formatCredits(m.volume)}</span>
          <span class="card-status status-${m.status}">${m.status}</span>
        </div>
      </div>`;
  }).join('');
}

// ────────────────────────────────────────────
// MARKET DETAIL
// ────────────────────────────────────────────
let betSide = 'YES';
let betAmount = 100;

function renderMarketDetail(container, user) {
  const market = Store.getMarket(currentMarketId);
  if (!market) { navigate('home'); return; }

  const bets = Store.getBetsForMarket(market.id);
  const noProb = 100 - market.yesProb;
  const isOpen = market.status === 'open';
  const catColor = getCategoryColor(market.category);

  container.innerHTML = `
    <div class="page-wrap">
      <a class="back-link" href="#" onclick="navigate('home');return false;">← Back to Markets</a>
      <div class="market-header">
        <div class="category" style="color:${catColor}">${market.category}</div>
        <h1>${market.title}</h1>
        <div class="meta">
          <span class="meta-item">Vol: <strong>${formatCredits(market.volume)}</strong></span>
          <span class="meta-item">Closes: <strong>${formatDate(market.closesAt)}</strong></span>
          <span class="meta-item">${timeUntil(market.closesAt)}</span>
          <span class="card-status status-${market.status}">${market.status}</span>
          ${market.outcome ? `<span class="resolved-outcome outcome-${market.outcome.toLowerCase()}">Outcome: ${market.outcome}</span>` : ''}
        </div>
        ${market.description ? `<p style="margin-top:1rem;color:var(--text2);font-size:13px;">${market.description}</p>` : ''}
      </div>

      <div class="market-layout">
        <div>
          <div class="chart-card" style="margin-bottom:1rem;">
            <div class="card-heading">Probability</div>
            <div class="prob-display">
              <div class="prob-item prob-yes">
                <div class="prob-pct" id="yesPct">${market.yesProb}%</div>
                <div class="prob-lbl">YES</div>
              </div>
              <div class="prob-item prob-no">
                <div class="prob-pct">${noProb}%</div>
                <div class="prob-lbl">NO</div>
              </div>
            </div>
            <div class="mini-chart" id="miniChart"></div>
          </div>

          <div class="activity-card">
            <div class="card-heading">Recent Activity</div>
            ${bets.length === 0 ? '<div style="color:var(--text3);font-size:12px;padding:8px 0;">No bets yet — be first!</div>' :
              bets.slice(0, 10).map(b => `
                <div class="activity-item">
                  <div>
                    <span class="activity-user"><strong>${b.username}</strong></span>
                    bet <span class="activity-action ${b.side.toLowerCase()}">${b.side}</span>
                    for ${formatCredits(b.amount)}
                  </div>
                  <div class="activity-time">${timeAgo(b.createdAt)}</div>
                </div>`).join('')}
          </div>
        </div>

        <div>
          ${isOpen ? `
          <div class="bet-card">
            <div class="card-heading">Place a Bet</div>
            ${!user ? `
              <p style="color:var(--text2);font-size:13px;margin-bottom:1rem;">
                <a href="#" onclick="navigate('auth');return false;" style="color:var(--accent)">Login or sign up</a> to place bets.
              </p>` : `
            <div class="bet-tabs">
              <div class="bet-tab yes active" id="tabYes" onclick="setBetSide('YES')">YES</div>
              <div class="bet-tab no" id="tabNo" onclick="setBetSide('NO')">NO</div>
            </div>
            <div class="amount-input-wrap">
              <label>Amount</label>
              <input class="amount-input" type="number" id="betAmountInput" value="100" min="10" max="${user.credits}">
              <span class="amount-unit">¢</span>
            </div>
            <div class="quick-amounts">
              <button class="quick-btn" onclick="setQuickAmount(25)">+25</button>
              <button class="quick-btn" onclick="setQuickAmount(50)">+50</button>
              <button class="quick-btn" onclick="setQuickAmount(100)">+100</button>
              <button class="quick-btn" onclick="setQuickAmount(250)">+250</button>
              <button class="quick-btn" onclick="setQuickAmount(user.credits, true)">Max</button>
            </div>
            <div class="bet-summary" id="betSummary"></div>
            <button class="btn-bet yes" id="betBtn" onclick="submitBet('${market.id}')">Bet YES</button>
            <p style="font-size:11px;color:var(--text3);margin-top:8px;text-align:center;">
              Your balance: ${formatCredits(user.credits)}
            </p>`}
          </div>
          ` : `
          <div class="bet-card">
            <div class="card-heading">Market Resolved</div>
            <div class="resolved-outcome outcome-${market.outcome?.toLowerCase()}" style="padding:16px;text-align:center;font-size:1.1rem;font-family:'Syne',sans-serif;font-weight:700;">
              Outcome: ${market.outcome}
            </div>
            <p style="margin-top:1rem;font-size:12px;color:var(--text3);text-align:center;">Winners have been paid out automatically.</p>
          </div>`}
        </div>
      </div>
    </div>`;

  // Sparkline
  setTimeout(() => {
    const chart = document.getElementById('miniChart');
    if (chart) renderSparkline(chart, market.history);
  }, 50);

  if (user && isOpen) {
    updateBetSummary(market);
    document.getElementById('betAmountInput').oninput = () => updateBetSummary(market);
  }
}

function setBetSide(side) {
  betSide = side;
  const market = Store.getMarket(currentMarketId);
  document.getElementById('tabYes')?.classList.toggle('active', side === 'YES');
  document.getElementById('tabNo')?.classList.toggle('active', side === 'NO');
  const btn = document.getElementById('betBtn');
  if (btn) {
    btn.className = `btn-bet ${side.toLowerCase()}`;
    btn.textContent = `Bet ${side}`;
  }
  updateBetSummary(market);
}

function setQuickAmount(val, isMax) {
  const inp = document.getElementById('betAmountInput');
  if (!inp) return;
  inp.value = isMax ? val : Math.min((+inp.value || 0) + val, Store.getCurrentUser()?.credits || 9999);
  updateBetSummary(Store.getMarket(currentMarketId));
}

function updateBetSummary(market) {
  const inp = document.getElementById('betAmountInput');
  const summary = document.getElementById('betSummary');
  if (!inp || !summary) return;
  const amount = +inp.value || 0;
  const prob = betSide === 'YES' ? market.yesProb / 100 : (100 - market.yesProb) / 100;
  const payout = prob > 0 ? Math.round(amount / prob) : 0;
  const profit = payout - amount;
  summary.innerHTML = `
    <div class="bet-summary-row"><span class="label">Bet</span><span class="value">${formatCredits(amount)}</span></div>
    <div class="bet-summary-row"><span class="label">Odds</span><span class="value">${betSide === 'YES' ? market.yesProb : 100 - market.yesProb}%</span></div>
    <div class="bet-summary-row profit"><span class="label">Potential win</span><span class="value">${formatCredits(payout)} (+${formatCredits(profit)})</span></div>`;
}

function submitBet(marketId) {
  const amount = +document.getElementById('betAmountInput').value;
  const result = Store.placeBet(marketId, betSide, amount);
  if (!result.ok) { showToast(result.error, 'error'); return; }
  showToast(`Bet placed! ${betSide} for ${formatCredits(amount)}`, 'success');
  renderApp();
}

// ────────────────────────────────────────────
// LEADERBOARD
// ────────────────────────────────────────────
function renderLeaderboard(container, user) {
  const lb = Store.getLeaderboard();
  const rankClass = r => r === 1 ? 'gold' : r === 2 ? 'silver' : r === 3 ? 'bronze' : '';

  container.innerHTML = `
    <div class="leaderboard-wrap">
      <div class="leaderboard-title">🏆 Leaderboard</div>
      <div class="leaderboard-sub">Rankings by current credit balance.</div>
      ${lb.length === 0 ? '<div class="empty-state"><div class="icon">👻</div><p>No players yet.</p></div>' :
        lb.map(u => `
          <div class="lb-row ${user && u.id === user.id ? 'lb-you' : ''}">
            <div class="lb-rank ${rankClass(u.rank)}">${u.rank <= 3 ? ['🥇','🥈','🥉'][u.rank-1] : '#' + u.rank}</div>
            <div class="lb-avatar">${u.username[0].toUpperCase()}</div>
            <div class="lb-name">
              ${u.username}${user && u.id === user.id ? ' <span style="color:var(--accent);font-size:11px;">(you)</span>' : ''}
              <small>Joined ${formatDate(u.joinedAt)}</small>
            </div>
            <div class="lb-credits">${formatCredits(u.credits)}</div>
          </div>`).join('')}
    </div>`;
}

// ────────────────────────────────────────────
// PROFILE
// ────────────────────────────────────────────
function renderProfile(container, user) {
  if (!user) { navigate('auth'); return; }
  const bets = Store.getUserBets(user.id);
  const lb = Store.getLeaderboard();
  const rank = lb.find(u => u.id === user.id)?.rank || '—';

  container.innerHTML = `
    <div class="page-wrap">
      <div style="display:flex;align-items:center;gap:1rem;margin-bottom:2rem;">
        <div class="lb-avatar" style="width:56px;height:56px;font-size:1.4rem;">${user.username[0].toUpperCase()}</div>
        <div>
          <div style="font-family:'Syne',sans-serif;font-size:1.5rem;font-weight:800;">${user.username}</div>
          <div style="color:var(--text2);font-size:12px;">Rank #${rank} · Joined ${formatDate(user.joinedAt)}</div>
        </div>
        <div style="margin-left:auto;" class="credits-badge" style="font-size:1.2rem;">💰 ${formatCredits(user.credits)}</div>
      </div>

      <div style="background:var(--bg2);border:1px solid var(--border);border-radius:14px;padding:1.5rem;">
        <div class="card-heading">Your Bets (${bets.length})</div>
        ${bets.length === 0 ? '<div style="color:var(--text3);font-size:13px;">You have not placed any bets yet.</div>' :
          bets.map(b => `
            <div class="activity-item" onclick="navigate('market','${b.market?.id}')" style="cursor:pointer;">
              <div>
                <div style="font-size:12px;font-weight:500;margin-bottom:2px;">${b.market?.title || 'Unknown market'}</div>
                <span class="activity-action ${b.side.toLowerCase()}" style="font-size:11px;">${b.side}</span>
                <span style="color:var(--text2);font-size:11px;"> · ${formatCredits(b.amount)}</span>
              </div>
              <div style="text-align:right;">
                <div class="card-status status-${b.market?.status || 'open'}" style="display:inline-block;">${b.market?.status || ''}</div>
                <div class="activity-time">${timeAgo(b.createdAt)}</div>
              </div>
            </div>`).join('')}
      </div>
    </div>`;
}

// ────────────────────────────────────────────
// ADMIN
// ────────────────────────────────────────────
function renderAdmin(container, user) {
  if (!user?.isAdmin) { navigate('home'); return; }

  const markets = Store.getMarkets();
  const stats = Store.getStats();
  const openMarkets = markets.filter(m => m.status === 'open');

  container.innerHTML = `
    <div class="admin-wrap">
      <div class="admin-title">⚙ Admin Panel</div>
      <div class="admin-sub">Manage markets, resolve outcomes, oversee the platform.</div>

      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:1rem;margin-bottom:1.5rem;">
        <div class="admin-card" style="padding:1rem;text-align:center;">
          <div class="stat-val">${stats.totalMarkets}</div><div class="stat-label">Markets</div>
        </div>
        <div class="admin-card" style="padding:1rem;text-align:center;">
          <div class="stat-val">${stats.totalUsers}</div><div class="stat-label">Users</div>
        </div>
        <div class="admin-card" style="padding:1rem;text-align:center;">
          <div class="stat-val">${stats.totalBets}</div><div class="stat-label">Bets</div>
        </div>
        <div class="admin-card" style="padding:1rem;text-align:center;">
          <div class="stat-val">${formatCredits(stats.totalVolume)}</div><div class="stat-label">Volume</div>
        </div>
      </div>

      <div class="admin-grid">
        <!-- Create market -->
        <div class="admin-card">
          <h3>➕ Create New Market</h3>
          <div class="form-group">
            <label>Question</label>
            <input class="form-input" id="newTitle" placeholder="Will X happen by date Y?">
          </div>
          <div class="form-group">
            <label>Category</label>
            <select class="form-input" id="newCategory">
              <option>Crypto</option><option>Finance</option><option>Politics</option>
              <option>Sports</option><option>Tech</option><option>AI</option>
              <option>Entertainment</option><option>Science</option><option>Other</option>
            </select>
          </div>
          <div class="form-group">
            <label>Description (optional)</label>
            <input class="form-input" id="newDesc" placeholder="Resolution criteria…">
          </div>
          <div class="form-group">
            <label>Closes At</label>
            <input class="form-input" id="newCloses" type="date" min="${new Date().toISOString().split('T')[0]}">
          </div>
          <button class="btn btn-primary" style="margin-top:0.5rem;" onclick="adminCreateMarket()">Create Market</button>
        </div>

        <!-- Resolve markets -->
        <div class="admin-card">
          <h3>✅ Resolve Markets</h3>
          ${openMarkets.length === 0 ? '<div style="color:var(--text3);font-size:13px;">No open markets to resolve.</div>' :
            openMarkets.map(m => `
              <div class="admin-market-row">
                <div class="admin-market-title">
                  ${m.title}
                  <small>${m.category} · Vol: ${formatCredits(m.volume)}</small>
                </div>
                <div class="resolve-btns">
                  <button class="btn-resolve-yes" onclick="adminResolve('${m.id}','YES')">YES</button>
                  <button class="btn-resolve-no" onclick="adminResolve('${m.id}','NO')">NO</button>
                </div>
              </div>`).join('')}
        </div>

        <!-- All markets management -->
        <div class="admin-card" style="grid-column:1/-1;">
          <h3>📋 All Markets</h3>
          ${markets.map(m => `
            <div class="admin-market-row">
              <div class="admin-market-title">
                <a href="#" onclick="navigate('market','${m.id}');return false;" style="color:var(--text);">${m.title}</a>
                <small>${m.category} · <span class="card-status status-${m.status}" style="display:inline;">${m.status}</span>${m.outcome ? ' · Outcome: ' + m.outcome : ''}</small>
              </div>
              <div class="resolve-btns">
                <button class="btn-ghost btn" style="font-size:11px;padding:3px 8px;" onclick="adminDeleteMarket('${m.id}')">🗑 Delete</button>
              </div>
            </div>`).join('')}
        </div>

        <!-- Users -->
        <div class="admin-card" style="grid-column:1/-1;">
          <h3>👥 Users</h3>
          ${Store.state.users.filter(u => !u.isAdmin).map(u => `
            <div class="admin-market-row">
              <div class="admin-market-title">
                ${u.username}
                <small>Joined ${formatDate(u.joinedAt)}</small>
              </div>
              <div style="display:flex;align-items:center;gap:12px;">
                <span style="color:var(--accent);font-size:13px;">${formatCredits(u.credits)}</span>
                <input type="number" class="amount-input" style="width:100px;padding:4px 8px;" value="${u.credits}" onchange="adminSetCredits('${u.id}',this.value)">
              </div>
            </div>`).join('')}
        </div>
      </div>
    </div>`;

  // Set default date
  const closesInput = document.getElementById('newCloses');
  if (closesInput) {
    const d = new Date(); d.setMonth(d.getMonth() + 3);
    closesInput.value = d.toISOString().split('T')[0];
  }
}

function adminCreateMarket() {
  const title = document.getElementById('newTitle').value.trim();
  const category = document.getElementById('newCategory').value;
  const description = document.getElementById('newDesc').value.trim();
  const closesAt = document.getElementById('newCloses').value;

  if (!title) { showToast('Please enter a question.', 'error'); return; }
  if (!closesAt) { showToast('Please set a close date.', 'error'); return; }

  Store.createMarket({ title, category, description, closesAt });
  showToast('Market created!', 'success');
  renderApp();
}

function adminResolve(marketId, outcome) {
  const market = Store.getMarket(marketId);
  showConfirm(
    `Resolve as ${outcome}`,
    `"${market.title}" — This will pay out all winning bets. This cannot be undone.`,
    () => {
      const r = Store.resolveMarket(marketId, outcome);
      if (r.ok) showToast(`Resolved! ${r.payoutCount} winner(s) paid out.`, 'success');
      else showToast(r.error, 'error');
      renderApp();
    }
  );
}

function adminDeleteMarket(marketId) {
  const market = Store.getMarket(marketId);
  showConfirm(
    'Delete Market',
    `Delete "${market.title}"? All bets on this market will also be removed.`,
    () => {
      Store.deleteMarket(marketId);
      showToast('Market deleted.', 'info');
      renderApp();
    }
  );
}

function adminSetCredits(userId, val) {
  const user = Store.state.users.find(u => u.id === userId);
  if (user) {
    user.credits = Math.max(0, +val || 0);
    Store.save();
    showToast(`Credits updated for ${user.username}.`, 'success');
    renderNav(Store.getCurrentUser());
  }
}

// ────────────────────────────────────────────
// AUTH
// ────────────────────────────────────────────
let authTab = 'login';
function renderAuth(container) {
  container.innerHTML = `
    <div class="auth-wrap">
      <div class="auth-card">
        <div class="auth-logo">📊 PredMarket</div>
        <div class="auth-subtitle">The prediction market with virtual credits.</div>
        <div class="auth-tabs">
          <div class="auth-tab ${authTab === 'login' ? 'active' : ''}" onclick="setAuthTab('login')">Login</div>
          <div class="auth-tab ${authTab === 'register' ? 'active' : ''}" onclick="setAuthTab('register')">Sign Up</div>
        </div>

        <div id="authFormWrap">
          ${authTab === 'login' ? renderLoginForm() : renderRegisterForm()}
        </div>

        <p style="margin-top:1.5rem;font-size:11px;color:var(--text3);text-align:center;">
          Demo admin: username <strong style="color:var(--text2)">admin</strong> / password <strong style="color:var(--text2)">admin1234</strong>
        </p>
      </div>
    </div>`;
}

function renderLoginForm() {
  return `
    <div class="form-group">
      <label>Username</label>
      <input class="form-input" id="loginUser" placeholder="your_username" autocomplete="username">
    </div>
    <div class="form-group">
      <label>Password</label>
      <input class="form-input" id="loginPass" type="password" placeholder="••••••••" autocomplete="current-password">
    </div>
    <div id="authError" class="form-error" style="display:none;"></div>
    <button class="btn btn-primary btn-full" onclick="handleLogin()">Login</button>`;
}

function renderRegisterForm() {
  return `
    <div class="form-group">
      <label>Username</label>
      <input class="form-input" id="regUser" placeholder="choose_a_name" autocomplete="username">
    </div>
    <div class="form-group">
      <label>Password</label>
      <input class="form-input" id="regPass" type="password" placeholder="min. 6 characters" autocomplete="new-password">
    </div>
    <div id="authError" class="form-error" style="display:none;"></div>
    <p style="font-size:11px;color:var(--text3);margin:8px 0;">New accounts start with <strong style="color:var(--accent)">1,000 ¢</strong> free credits.</p>
    <button class="btn btn-primary btn-full" onclick="handleRegister()">Create Account</button>`;
}

function setAuthTab(tab) {
  authTab = tab;
  renderApp();
}

function handleLogin() {
  const u = document.getElementById('loginUser')?.value.trim();
  const p = document.getElementById('loginPass')?.value;
  const r = Store.login(u, p);
  if (!r.ok) {
    const el = document.getElementById('authError');
    if (el) { el.textContent = r.error; el.style.display = 'block'; }
    return;
  }
  showToast(`Welcome back, ${r.user.username}!`, 'success');
  navigate('home');
}

function handleRegister() {
  const u = document.getElementById('regUser')?.value.trim();
  const p = document.getElementById('regPass')?.value;
  const r = Store.register(u, p);
  if (!r.ok) {
    const el = document.getElementById('authError');
    if (el) { el.textContent = r.error; el.style.display = 'block'; }
    return;
  }
  showToast(`Welcome, ${r.user.username}! You have 1,000 ¢ to start.`, 'success');
  navigate('home');
}

// ────────────────────────────────────────────
// BOOT
// ────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  renderApp();
});
