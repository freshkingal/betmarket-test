// ── PREDMARKET STORE ──
// All data is persisted in localStorage

const STORE_KEY = 'predmarket_v1';
const ADMIN_PASSWORD = 'admin1234'; // change this!

const DEFAULT_STATE = {
  users: [
    { id: 'u_admin', username: 'admin', password: 'admin1234', credits: 0, isAdmin: true, joinedAt: Date.now() - 864e6 * 30 },
    { id: 'u1', username: 'alice', password: 'alice123', credits: 1240, isAdmin: false, joinedAt: Date.now() - 864e6 * 14 },
    { id: 'u2', username: 'bob', password: 'bob123', credits: 980, isAdmin: false, joinedAt: Date.now() - 864e6 * 10 },
    { id: 'u3', username: 'carol', password: 'carol123', credits: 2100, isAdmin: false, joinedAt: Date.now() - 864e6 * 7 },
  ],
  markets: [
    {
      id: 'm1', title: 'Will Bitcoin exceed $100,000 by end of 2025?',
      category: 'Crypto', description: 'Bitcoin price based on CoinGecko closing price on Dec 31, 2025.',
      yesProb: 62, status: 'open', createdAt: Date.now() - 864e6 * 5,
      closesAt: new Date('2025-12-31').getTime(), volume: 8400,
      history: [45, 48, 50, 55, 58, 60, 62]
    },
    {
      id: 'm2', title: 'Will Switzerland win Eurovision 2026?',
      category: 'Entertainment', description: 'Switzerland is the host nation of Eurovision 2026. Will they also win?',
      yesProb: 28, status: 'open', createdAt: Date.now() - 864e6 * 3,
      closesAt: new Date('2026-05-16').getTime(), volume: 3200,
      history: [20, 22, 25, 27, 28, 28, 28]
    },
    {
      id: 'm3', title: 'Will the S&P 500 close above 6000 on July 1, 2026?',
      category: 'Finance', description: 'Based on the official S&P 500 closing value on July 1, 2026.',
      yesProb: 74, status: 'open', createdAt: Date.now() - 864e6 * 2,
      closesAt: new Date('2026-07-01').getTime(), volume: 12600,
      history: [60, 62, 65, 68, 70, 72, 74]
    },
    {
      id: 'm4', title: 'Will Claude AI pass the bar exam in 2026?',
      category: 'AI', description: 'Anthropic\'s Claude model achieves a passing score (>= 266/400 MBE) on a full bar exam.',
      yesProb: 85, status: 'open', createdAt: Date.now() - 864e6 * 1,
      closesAt: new Date('2026-12-31').getTime(), volume: 5700,
      history: [55, 62, 68, 74, 79, 83, 85]
    },
    {
      id: 'm5', title: 'Will Apple release AR glasses in 2025?',
      category: 'Tech', description: 'Apple announces a consumer AR glasses product (not Vision Pro) in 2025.',
      yesProb: 100, status: 'resolved', outcome: 'NO', createdAt: Date.now() - 864e6 * 20,
      closesAt: new Date('2025-12-31').getTime(), volume: 9200,
      history: [60, 55, 45, 35, 25, 15, 10]
    },
  ],
  bets: [
    { id: 'b1', userId: 'u1', marketId: 'm1', side: 'YES', amount: 200, prob: 60, createdAt: Date.now() - 864e6 * 4 },
    { id: 'b2', userId: 'u2', marketId: 'm1', side: 'NO', amount: 150, prob: 60, createdAt: Date.now() - 864e6 * 3 },
    { id: 'b3', userId: 'u3', marketId: 'm3', side: 'YES', amount: 500, prob: 70, createdAt: Date.now() - 864e6 * 2 },
    { id: 'b4', userId: 'u1', marketId: 'm4', side: 'YES', amount: 100, prob: 82, createdAt: Date.now() - 864e6 * 1 },
  ],
  currentUserId: null,
};

// ── LOAD / SAVE ──
function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch(e) {}
  return JSON.parse(JSON.stringify(DEFAULT_STATE));
}

function saveState(state) {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
}

// ── STORE OBJECT ──
const Store = {
  _state: loadState(),

  get state() { return this._state; },

  save() { saveState(this._state); },

  // Users
  getCurrentUser() {
    if (!this._state.currentUserId) return null;
    return this._state.users.find(u => u.id === this._state.currentUserId) || null;
  },

  login(username, password) {
    const user = this._state.users.find(u => u.username === username && u.password === password);
    if (!user) return { ok: false, error: 'Invalid username or password.' };
    this._state.currentUserId = user.id;
    this.save();
    return { ok: true, user };
  },

  register(username, password) {
    if (this._state.users.find(u => u.username === username)) {
      return { ok: false, error: 'Username already taken.' };
    }
    if (username.length < 3) return { ok: false, error: 'Username must be at least 3 characters.' };
    if (password.length < 6) return { ok: false, error: 'Password must be at least 6 characters.' };
    const user = {
      id: 'u_' + Date.now(),
      username, password,
      credits: 1000, // starting credits
      isAdmin: false,
      joinedAt: Date.now()
    };
    this._state.users.push(user);
    this._state.currentUserId = user.id;
    this.save();
    return { ok: true, user };
  },

  logout() {
    this._state.currentUserId = null;
    this.save();
  },

  // Markets
  getMarkets(filter) {
    let m = [...this._state.markets].sort((a, b) => b.createdAt - a.createdAt);
    if (filter && filter !== 'all') m = m.filter(x => x.status === filter || x.category.toLowerCase() === filter.toLowerCase());
    return m;
  },

  getMarket(id) {
    return this._state.markets.find(m => m.id === id);
  },

  createMarket(data) {
    const market = {
      id: 'm_' + Date.now(),
      title: data.title,
      category: data.category,
      description: data.description,
      yesProb: 50,
      status: 'open',
      createdAt: Date.now(),
      closesAt: new Date(data.closesAt).getTime(),
      volume: 0,
      history: [50]
    };
    this._state.markets.unshift(market);
    this.save();
    return market;
  },

  resolveMarket(marketId, outcome) {
    const market = this._state.markets.find(m => m.id === marketId);
    if (!market || market.status !== 'open') return { ok: false, error: 'Market not open.' };

    market.status = 'resolved';
    market.outcome = outcome; // 'YES' or 'NO'

    // Pay out winners
    const bets = this._state.bets.filter(b => b.marketId === marketId);
    let payoutCount = 0;
    bets.forEach(bet => {
      if (bet.side === outcome) {
        const user = this._state.users.find(u => u.id === bet.userId);
        if (user) {
          // Simple payout: return bet + profit based on odds
          const prob = bet.prob / 100;
          const payout = outcome === 'YES'
            ? Math.round(bet.amount / prob)
            : Math.round(bet.amount / (1 - prob));
          user.credits += payout;
          payoutCount++;
        }
      }
    });

    this.save();
    return { ok: true, payoutCount };
  },

  deleteMarket(marketId) {
    this._state.markets = this._state.markets.filter(m => m.id !== marketId);
    this._state.bets = this._state.bets.filter(b => b.marketId !== marketId);
    this.save();
  },

  // Bets
  placeBet(marketId, side, amount) {
    const user = this.getCurrentUser();
    if (!user) return { ok: false, error: 'Not logged in.' };
    if (amount < 10) return { ok: false, error: 'Minimum bet is 10 credits.' };
    if (user.credits < amount) return { ok: false, error: 'Not enough credits.' };

    const market = this._state.markets.find(m => m.id === marketId);
    if (!market || market.status !== 'open') return { ok: false, error: 'Market is not open.' };

    // Deduct credits
    const userInState = this._state.users.find(u => u.id === user.id);
    userInState.credits -= amount;

    // Update market probability (simple market maker)
    const impact = Math.min(amount / 500, 0.08); // max 8% swing per bet
    if (side === 'YES') {
      market.yesProb = Math.min(97, Math.round(market.yesProb + impact * 100));
    } else {
      market.yesProb = Math.max(3, Math.round(market.yesProb - impact * 100));
    }
    market.volume += amount;
    market.history = [...(market.history || []), market.yesProb].slice(-20);

    const bet = {
      id: 'b_' + Date.now(),
      userId: user.id,
      marketId, side, amount,
      prob: market.yesProb,
      createdAt: Date.now()
    };
    this._state.bets.push(bet);
    this.save();
    return { ok: true, bet };
  },

  getBetsForMarket(marketId) {
    return this._state.bets
      .filter(b => b.marketId === marketId)
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 20)
      .map(b => {
        const user = this._state.users.find(u => u.id === b.userId);
        return { ...b, username: user ? user.username : 'anonymous' };
      });
  },

  getUserBets(userId) {
    return this._state.bets
      .filter(b => b.userId === userId)
      .map(b => {
        const market = this._state.markets.find(m => m.id === b.marketId);
        return { ...b, market };
      });
  },

  // Leaderboard
  getLeaderboard() {
    return this._state.users
      .filter(u => !u.isAdmin)
      .sort((a, b) => b.credits - a.credits)
      .map((u, i) => ({ ...u, rank: i + 1 }));
  },

  // Admin stats
  getStats() {
    const m = this._state.markets;
    return {
      totalMarkets: m.length,
      openMarkets: m.filter(x => x.status === 'open').length,
      totalBets: this._state.bets.length,
      totalUsers: this._state.users.filter(u => !u.isAdmin).length,
      totalVolume: this._state.bets.reduce((s, b) => s + b.amount, 0),
    };
  }
};
