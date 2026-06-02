# 📊 PredMarket

A fully self-contained prediction market web app using virtual credits.
No server-side code required — just upload the files to any static web host.

---

## 🚀 Quick Start

1. **Upload all files** to your web server (or open `index.html` in a browser locally).
2. Done. No installation, no database, no backend needed.

Data is stored in the browser's **localStorage** — every user's data stays in their own browser.

---

## 👤 Default Accounts

| Username | Password   | Role  | Starting Credits |
|----------|------------|-------|-----------------|
| admin    | admin1234  | Admin | —               |
| alice    | alice123   | User  | 1,240 ¢         |
| bob      | bob123     | User  | 980 ¢           |
| carol    | carol123   | User  | 2,100 ¢         |

**New users** who sign up get **1,000 ¢** to start.

---

## 🔐 Changing the Admin Password

Open `js/store.js` and change line 5:
```js
const ADMIN_PASSWORD = 'admin1234'; // ← change this
```
Also update the admin user entry in `DEFAULT_STATE.users`:
```js
{ id: 'u_admin', username: 'admin', password: 'YOUR_NEW_PASSWORD', ... }
```

---

## ✨ Features

- **Markets** — browse open and resolved prediction markets
- **Betting** — place YES/NO bets with virtual credits
- **Live odds** — probability updates as bets come in
- **Leaderboard** — ranking by credit balance
- **Profile** — view your bet history
- **Admin panel** — create markets, resolve outcomes, adjust credits

---

## ⚠️ Limitations

Since this is a pure frontend app:
- Data is stored per-browser (different users on different devices won't share a leaderboard)
- Clearing browser storage resets all data to defaults
- Passwords are stored in plain text in localStorage (fine for a fun/demo app, not for production)

For a multi-user production app, you would need a backend server + database.

---

## 🛠 Tech Stack

- Vanilla HTML, CSS, JavaScript — zero dependencies
- Google Fonts (Syne + DM Mono)
- localStorage for persistence

---

## 📁 File Structure

```
predmarket/
├── index.html          ← Main entry point
├── css/
│   └── style.css       ← All styles
├── js/
│   ├── store.js        ← Data layer + business logic
│   ├── utils.js        ← Helper functions
│   └── app.js          ← UI rendering + routing
└── README.md
```
