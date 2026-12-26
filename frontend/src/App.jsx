
import { useMemo, useState } from "react";
import "./App.css";
import StellarPanel from "./StellarPanel";

// Illustrative data only. These are not live Stellar blockchain records.
const wallets = [
  { address: "GAB7...K9Q2", power: 32.4, votes: 184, color: "#a78bfa" },
  { address: "GCX3...P4M8", power: 21.8, votes: 156, color: "#60a5fa" },
  { address: "GDF9...W2R5", power: 14.6, votes: 121, color: "#34d399" },
  { address: "GBN2...L7T1", power: 9.2, votes: 87, color: "#fbbf24" },
  { address: "GCK5...H8N3", power: 7.1, votes: 64, color: "#fb7185" },
];

const activities = [
  {
    title: "Treasury allocation proposal",
    type: "Proposal created",
    date: "2 hours ago",
    status: "Active",
  },
  {
    title: "Protocol upgrade vote",
    type: "Voting completed",
    date: "Yesterday",
    status: "Passed",
  },
  {
    title: "Community grant program",
    type: "Proposal created",
    date: "2 days ago",
    status: "Active",
  },
];

const TOTAL_VOTING_POWER = 1_250_000;
const ACTIVE_VOTERS = 248;
const ACTIVE_PROPOSALS = 12;

function calculateConcentration(walletData) {
  const sortedWallets = [...walletData].sort(
    (a, b) => b.power - a.power
  );

  const topFiveShare = sortedWallets
    .slice(0, 5)
    .reduce((total, wallet) => total + wallet.power, 0);

  const largestWalletShare = sortedWallets[0]?.power ?? 0;
  const otherShare = Math.max(0, 100 - topFiveShare);

  // HHI uses percentage shares squared.
  // Other wallets are grouped, so this is an illustrative estimate.
  const hhi = [
    ...sortedWallets.map((wallet) => wallet.power),
    otherShare,
  ].reduce((total, share) => total + share ** 2, 0);

  return {
    sortedWallets,
    topFiveShare,
    largestWalletShare,
    otherShare,
    hhi: Math.round(hhi),
  };
}

function getRiskLevel(hhi) {
  // Illustrative dashboard bands, not universal DAO standards.
  if (hhi >= 2500) return "High";
  if (hhi >= 1500) return "Moderate";
  return "Low";
}

function App() {
  const [page, setPage] = useState("Overview");
  const [period, setPeriod] = useState("30 days");

  const analysis = useMemo(
    () => calculateConcentration(wallets),
    []
  );

  const {
    sortedWallets,
    topFiveShare,
    largestWalletShare,
    otherShare,
    hhi,
  } = analysis;

  const risk = getRiskLevel(hhi);

  const navigation = [
    { name: "Overview", icon: "▦" },
    { name: "Wallets", icon: "◉" },
    { name: "Proposals", icon: "▤" },
    { name: "Analytics", icon: "◫" },
  ];

  const donutGradient = (() => {
    let current = 0;

    const segments = sortedWallets.map((wallet) => {
      const start = current;
      current += wallet.power;
      return `${wallet.color} ${start}% ${current}%`;
    });

    segments.push(`#30394d ${current}% 100%`);

    return `conic-gradient(${segments.join(", ")})`;
  })();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">D</div>
          <div>
            <strong>DAO WATCH</strong>
            <span>DICTATOR DETECTOR</span>
          </div>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav>
          {navigation.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${
                page === item.name ? "active" : ""
              }`}
              onClick={() => setPage(item.name)}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="network-indicator">
            <span /> STELLAR TESTNET
          </div>
          <div className="sidebar-note">
            Governance transparency for everyone.
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            WORKSPACE / <strong>{page.toUpperCase()}</strong>
          </div>
          <div className="demo-badge">
            <span /> DEMO ENVIRONMENT
          </div>
        </header>

        <section className="page-heading">
          <div>
            <div className="eyebrow">GOVERNANCE INTELLIGENCE</div>
            <h1>{page === "Overview" ? "DAO Overview" : page}</h1>
            <p>
              Understand who holds power and how decisions are made.
            </p>
          </div>

          <div className="period-control">
            {["7 days", "30 days", "90 days"].map((item) => (
              <button
                key={item}
                className={period === item ? "selected" : ""}
                onClick={() => setPeriod(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </section>

        {page === "Overview" || page === "Analytics" ? (
          <>
            <section className="stats-grid">
              <Stat
                label="TOTAL VOTING POWER"
                value="1.25M"
                note="Illustrative voting units"
                icon="◈"
              />

              <Stat
                label="ACTIVE VOTERS"
                value={ACTIVE_VOTERS.toLocaleString()}
                note="Illustrative participating wallets"
                icon="◎"
              />

              <Stat
                label="ACTIVE PROPOSALS"
                value={ACTIVE_PROPOSALS.toString()}
                note="Illustrative governance decisions"
                icon="▤"
              />

              <Stat
                label="HHI CONCENTRATION"
                value={hhi.toLocaleString()}
                note="0–10,000 concentration index"
                icon="◉"
              />
            </section>

            <section className="analysis-grid">
              <div className="panel distribution-panel">
                <div className="panel-heading">
                  <div>
                    <div className="eyebrow">POWER DISTRIBUTION</div>
                    <h2>Who controls the vote?</h2>
                  </div>
                  <span className="panel-tag">DEMO DATA</span>
                </div>

                <div className="distribution-content">
                  <div className="donut-wrap">
                    <div
                      className="donut-chart"
                      style={{ background: donutGradient }}
                    >
                      <div className="donut-center">
                        <strong>{topFiveShare.toFixed(1)}%</strong>
                        <span>TOP 5 WALLETS</span>
                      </div>
                    </div>
                  </div>

                  <div className="legend">
                    {sortedWallets.map((wallet) => (
                      <div
                        className="legend-row"
                        key={wallet.address}
                      >
                        <span
                          className="legend-dot"
                          style={{ background: wallet.color }}
                        />
                        <span>{wallet.address}</span>
                        <strong>{wallet.power.toFixed(1)}%</strong>
                      </div>
                    ))}

                    <div className="legend-row">
                      <span
                        className="legend-dot"
                        style={{ background: "#30394d" }}
                      />
                      <span>Other wallets</span>
                      <strong>{otherShare.toFixed(1)}%</strong>
                    </div>
                  </div>
                </div>

                <div className="panel-footnote">
                  Illustrative voting-power distribution. Remaining voting
                  power is grouped into one category.
                </div>
              </div>

              <div className="panel risk-panel">
                <div className="panel-heading">
                  <div>
                    <div className="eyebrow">
                      CENTRALIZATION MONITOR
                    </div>
                    <h2>Governance risk</h2>
                  </div>
                  <span className="risk-icon">!</span>
                </div>

                <div className="risk-score">
                  {hhi.toLocaleString()}
                  <span>/10,000</span>
                </div>

                <div className="risk-label">
                  {risk} concentration
                </div>

                <div className="risk-track">
                  <div
                    style={{
                      width: `${Math.min((hhi / 10000) * 100, 100)}%`,
                    }}
                  />
                </div>

                <p className="risk-description">
                  The five largest wallets hold{" "}
                  <strong>{topFiveShare.toFixed(1)}%</strong> of the
                  illustrative voting power. The largest wallet alone
                  holds{" "}
                  <strong>{largestWalletShare.toFixed(1)}%</strong>.
                  High concentration can make governance more vulnerable
                  to control by a small number of holders.
                </p>

                <div className="risk-insight">
                  <strong>INSIGHT</strong>
                  <span>
                    Review large-holder voting patterns, delegation
                    relationships, and proposal outcomes before drawing
                    conclusions about governance control.
                  </span>
                </div>
              </div>
            </section>

            <section className="panel wallets-panel">
              <div className="panel-heading">
                <div>
                  <div className="eyebrow">
                    LARGEST VOTING HOLDERS
                  </div>
                  <h2>Top wallets</h2>
                </div>

                <button
                  className="text-button"
                  onClick={() => setPage("Wallets")}
                >
                  View all wallets →
                </button>
              </div>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>WALLET ADDRESS</th>
                      <th>VOTING POWER</th>
                      <th>VOTES CAST</th>
                      <th>SHARE</th>
                    </tr>
                  </thead>

                  <tbody>
                    {sortedWallets.map((wallet) => (
                      <tr key={wallet.address}>
                        <td>
                          <span
                            className="wallet-avatar"
                            style={{ background: wallet.color }}
                          >
                            {wallet.address[1]}
                          </span>
                          {wallet.address}
                        </td>

                        <td>
                          {(
                            (wallet.power / 100) *
                            TOTAL_VOTING_POWER
                          ).toLocaleString()}{" "}
                          units
                        </td>

                        <td>{wallet.votes}</td>

                        <td>
                          <div className="share-cell">
                            <div className="mini-track">
                              <span
                                style={{
                                  width: `${wallet.power}%`,
                                  background: wallet.color,
                                }}
                              />
                            </div>
                            {wallet.power.toFixed(1)}%
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="panel activity-panel">
              <div className="panel-heading">
                <div>
                  <div className="eyebrow">GOVERNANCE FEED</div>
                  <h2>Recent activity</h2>
                </div>

                <button
                  className="text-button"
                  onClick={() => setPage("Proposals")}
                >
                  Explore proposals →
                </button>
              </div>

              {activities.map((activity) => (
                <div className="activity-row" key={activity.title}>
                  <div className="activity-symbol">◈</div>

                  <div className="activity-description">
                    <strong>{activity.title}</strong>
                    <span>
                      {activity.type} · {activity.date}
                    </span>
                  </div>

                  <span
                    className={`activity-status ${activity.status.toLowerCase()}`}
                  >
                    {activity.status}
                  </span>
                </div>
              ))}
            </section>

            <StellarPanel />
          </>
        ) : page === "Wallets" ? (
          <section className="panel wallets-panel">
            <div className="panel-heading">
              <div>
                <div className="eyebrow">
                  VOTING POWER DIRECTORY
                </div>
                <h2>Wallet holders</h2>
              </div>
              <span className="panel-tag">DEMO DATA</span>
            </div>

            <p className="section-description">
              Explore the largest voting-power holders in this
              illustrative DAO dataset.
            </p>

            {sortedWallets.map((wallet) => (
              <div className="wallet-list-row" key={wallet.address}>
                <span
                  className="wallet-avatar"
                  style={{ background: wallet.color }}
                >
                  {wallet.address[1]}
                </span>

                <div className="wallet-list-info">
                  <strong>{wallet.address}</strong>
                  <span>{wallet.votes} votes cast</span>
                </div>

                <strong>{wallet.power.toFixed(1)}%</strong>
              </div>
            ))}
          </section>
        ) : (
          <section className="panel wallets-panel">
            <div className="panel-heading">
              <div>
                <div className="eyebrow">GOVERNANCE DECISIONS</div>
                <h2>Recent proposals</h2>
              </div>
              <span className="panel-tag">DEMO DATA</span>
            </div>

            {activities.map((activity) => (
              <div className="proposal-row" key={activity.title}>
                <div>
                  <strong>{activity.title}</strong>
                  <span>
                    {activity.type} · {activity.date}
                  </span>
                </div>

                <span
                  className={`activity-status ${activity.status.toLowerCase()}`}
                >
                  {activity.status}
                </span>
              </div>
            ))}
          </section>
        )}

        <footer>
          DAO WATCH © 2026
          <span>POWER SHOULD BE TRANSPARENT.</span>
        </footer>
      </main>
    </div>
  );
}

function Stat({ label, value, note, icon }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <span className="stat-icon">{icon}</span>
      </div>

      <strong>{value}</strong>
      <small>{note}</small>
    </div>
  );
}

export default App;
