
import { useEffect, useMemo, useState } from "react";
import "./App.css";
import StellarPanel from "./StellarPanel";
import { fetchTansuProposals, TANSU_CONFIG } from "./services/tansu";
import { analyzeGovernance } from "./services/analytics";

function shortAddress(address = "") {
  if (address.length <= 16) return address;
return address.slice(0, 8) + "..." + address.slice(-6);
}

function normalizeStatus(status) {
  if (Array.isArray(status)) return String(status[0] ?? "Unknown");
  if (typeof status === "string") return status;
  if (status && typeof status === "object") {
    return Object.keys(status)[0] ?? "Unknown";
  }
  return "Unknown";
}

function getRiskLevel(hhi) {
  if (hhi >= 2500) return "High";
  if (hhi >= 1500) return "Moderate";
  return "Low";
}

function App() {
  const [page, setPage] = useState("Overview");
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadProposals() {
    setLoading(true);
    setError("");

    try {
      const records = await fetchTansuProposals();

      if (!Array.isArray(records) || records.length === 0) {
        throw new Error("No proposals were returned by the Tansu contract.");
      }

      setProposals(records);
    } catch (err) {
      setError(err.message || "Unable to load Tansu governance data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProposals();
  }, []);

  const analysis = useMemo(() => {
    if (proposals.length === 0) return null;
    return analyzeGovernance(proposals);
  }, [proposals]);

  const proposerRows = analysis?.proposerDistribution ?? [];
  const topProposerShare = proposerRows[0]?.percentage ?? 0;
  const proposerCount = analysis?.uniqueProposers ?? 0;
  const risk = analysis ? getRiskLevel(analysis.proposerHHI) : "—";

  const colors = [
    "#a78bfa",
    "#60a5fa",
    "#34d399",
    "#fbbf24",
    "#fb7185",
  ];

  const donutGradient = useMemo(() => {
    if (proposerRows.length === 0) return "#30394d";

    let current = 0;

    const segments = proposerRows.map((proposer, index) => {
      const start = current;
      current += proposer.percentage;
      return `${colors[index % colors.length]} ${start}% ${current}%`;
    });

    return `conic-gradient(${segments.join(", ")})`;
  }, [proposerRows]);

  const navigation = [
    { name: "Overview", icon: "▦" },
    { name: "Wallets", icon: "◉" },
    { name: "Proposals", icon: "▤" },
    { name: "Analytics", icon: "◫" },
  ];

  const recentProposals = [...proposals]
    .sort((a, b) => Number(b.id ?? 0) - Number(a.id ?? 0))
    .slice(0, 6);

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
              className={`nav-item ${page === item.name ? "active" : ""}`}
              onClick={() => setPage(item.name)}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="network-indicator">
            <span /> TANSU MAINNET DATA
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
            <span /> LIVE CONTRACT DATA
          </div>
        </header>

        <section className="page-heading">
          <div>
            <div className="eyebrow">GOVERNANCE INTELLIGENCE</div>
            <h1>{page === "Overview" ? "DAO Overview" : page}</h1>
            <p>
              Understand who submits proposals and how governance decisions
              are recorded.
            </p>
          </div>

          <div className="period-control">
            <button className="selected" disabled>
              ALL TIME
            </button>

            <button onClick={loadProposals} disabled={loading}>
              {loading ? "Refreshing..." : "↻ Refresh"}
            </button>
          </div>
        </section>

        {loading ? (
          <section className="panel">
            <div className="eyebrow">STELLAR MAINNET</div>
            <h2>Loading governance records...</h2>
            <p className="section-description">
              Reading proposal records from the Tansu Soroban contract.
            </p>
          </section>
        ) : error ? (
          <section className="panel">
            <div className="eyebrow">DATA CONNECTION ERROR</div>
            <h2>Could not load governance records</h2>
            <p className="section-description">{error}</p>

            <button className="text-button" onClick={loadProposals}>
              Try again →
            </button>
          </section>
        ) : analysis ? (
          <>
            {(page === "Overview" || page === "Analytics") && (
              <>
                <section className="panel">
                  <div className="panel-heading">
                    <div>
                      <div className="eyebrow">
                        MONITORED GOVERNANCE PROJECT
                      </div>
                      <h2>{TANSU_CONFIG.projectName}</h2>
                    </div>

                    <span className="panel-tag">MAINNET</span>
                  </div>

                  <p className="section-description">
                    Project slug: {TANSU_CONFIG.projectSlug}
                  </p>

                  <p className="section-description">
                    Contract: {shortAddress(TANSU_CONFIG.contractId)}
                  </p>

                  <p className="section-description">
                    Project maintainers: 2 · Source: Tansu Soroban contract
                  </p>

                  <p className="section-description source-links">
                    <a
                      href={`https://stellar.expert/explorer/public/contract/${TANSU_CONFIG.contractId}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View contract on Stellar Expert ↗
                    </a>

                    {" · "}

                    <a
                      href="https://app.tansu.dev/governance/?name=stellarpgq4"
                      target="_blank"
                      rel="noreferrer"
                    >
                      View governance project ↗
                    </a>
                  </p>
                </section>

                <section className="stats-grid">
                  <Stat
                    label="TOTAL PROPOSALS"
                    value={analysis.totalProposals.toLocaleString()}
                    note="Records returned by the contract"
                    icon="▤"
                  />

                  <Stat
                    label="UNIQUE PROPOSERS"
                    value={proposerCount.toLocaleString()}
                    note="Distinct proposal submitters"
                    icon="◎"
                  />

                  <Stat
                    label="APPROVED PROPOSALS"
                    value={analysis.approvedCount.toLocaleString()}
                    note="Contract-reported status"
                    icon="✓"
                  />

                  <Stat
                    label="PROPOSER HHI"
                    value={analysis.proposerHHI.toLocaleString()}
                    note="Proposal-origin concentration"
                    icon="◉"
                  />
                </section>

                <section className="analysis-grid">
                  <div className="panel distribution-panel">
                    <div className="panel-heading">
                      <div>
                        <div className="eyebrow">PROPOSAL ORIGIN</div>
                        <h2>Who submits proposals?</h2>
                      </div>

                      <span className="panel-tag">ON-CHAIN DATA</span>
                    </div>

                    <div className="distribution-content">
                      <div className="donut-wrap">
                        <div
                          className="donut-chart"
                          style={{ background: donutGradient }}
                        >
                          <div className="donut-center">
                            <strong>
                              {topProposerShare.toFixed(1)}%
                            </strong>
                            <span>TOP PROPOSER</span>
                          </div>
                        </div>
                      </div>

                      <div className="legend">
                        {proposerRows.map((proposer, index) => (
                          <div
                            className="legend-row"
                            key={proposer.address}
                          >
                            <span
                              className="legend-dot"
                              style={{
                                background: colors[index % colors.length],
                              }}
                            />

                            <span>{shortAddress(proposer.address)}</span>

                            <strong>
                              {proposer.percentage.toFixed(1)}%
                            </strong>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="panel-footnote">
                      This shows which wallets submit proposals and how often.
                      Being able to submit a proposal does not mean a wallet
                      has voting power or can control the DAO's decisions.
                    </div>
                  </div>

                  <div className="panel risk-panel">
                    <div className="panel-heading">
                      <div>
                        <div className="eyebrow">
                          CENTRALIZATION MONITOR
                        </div>
                        <h2>Proposal-origin concentration</h2>
                      </div>

                      <span className="risk-icon">!</span>
                    </div>

                    <div className="risk-score">
                      {analysis.proposerHHI.toLocaleString()}
                      <span>/10,000</span>
                    </div>

                    <p className="risk-description">
                      This score measures who submits proposals, not who has
                      the power to approve or reject them.
                    </p>

                    <div className="risk-label">
                      {risk} concentration
                    </div>

                    <div className="risk-track">
                      <div
                        style={{
                          width: `${Math.min(
                            (analysis.proposerHHI / 10000) * 100,
                            100
                          )}%`,
                        }}
                      />
                    </div>

                    <p className="risk-description">
                      {proposerCount === 1
                        ? "All recorded proposals in this dataset were submitted by one address. This indicates complete concentration of proposal origin in the returned records."
                        : `The largest proposer accounts for ${topProposerShare.toFixed(
                            1
                          )}% of recorded proposals.`}
                    </p>

                    <div className="risk-insight">
                      <strong>IMPORTANT LIMITATION</strong>

                      <span>
                        This score only measures how concentrated proposal
                        submissions are. It does not show who has voting
                        power, who controls votes, or who can execute
                        decisions. Submitting proposals and having voting
                        power are two different things. Review voting records,
                        permissions, and governance rules before drawing
                        conclusions.
                      </span>
                    </div>
                  </div>
                </section>

                <section className="panel wallets-panel">
                  <div className="panel-heading">
                    <div>
                      <div className="eyebrow">PROPOSAL SUBMITTERS</div>
                      <h2>Top proposers</h2>
                    </div>

                    <button
                      className="text-button"
                      onClick={() => setPage("Wallets")}
                    >
                      View all proposers →
                    </button>
                  </div>

                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>WALLET ADDRESS</th>
                          <th>PROPOSALS</th>
                          <th>SHARE</th>
                        </tr>
                      </thead>

                      <tbody>
                        {proposerRows.map((proposer, index) => (
                          <tr key={proposer.address}>
                            <td>
                              <span
                                className="wallet-avatar"
                                style={{
                                  background: colors[index % colors.length],
                                }}
                              >
                                {proposer.address[1]}
                              </span>

                              {shortAddress(proposer.address)}
                            </td>

                            <td>{proposer.count}</td>

                            <td>
                              <div className="share-cell">
                                <div className="mini-track">
                                  <span
                                    style={{
                                      width: `${proposer.percentage}%`,
                                      background:
                                        colors[index % colors.length],
                                    }}
                                  />
                                </div>

                                {proposer.percentage.toFixed(1)}%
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
                      <div className="eyebrow">
                        ON-CHAIN GOVERNANCE FEED
                      </div>
                      <h2>Recent proposals</h2>
                    </div>

                    <button
                      className="text-button"
                      onClick={() => setPage("Proposals")}
                    >
                      Explore proposals →
                    </button>
                  </div>

                  {recentProposals.map((proposal) => (
                    <ProposalRow
                      key={proposal.id}
                      proposal={proposal}
                    />
                  ))}
                </section>
              </>
            )}

            {page === "Wallets" && (
              <section className="panel wallets-panel">
                <div className="panel-heading">
                  <div>
                    <div className="eyebrow">
                      PROPOSAL SUBMITTER DIRECTORY
                    </div>
                    <h2>Proposer addresses</h2>
                  </div>

                  <span className="panel-tag">ON-CHAIN DATA</span>
                </div>

                <p className="section-description">
                  Addresses are grouped by the number of proposals they
                  submitted in the monitored project. This does not tell us
                  how much voting power each address has.
                </p>

                {proposerRows.map((proposer, index) => (
                  <div
                    className="wallet-list-row"
                    key={proposer.address}
                  >
                    <span
                      className="wallet-avatar"
                      style={{
                        background: colors[index % colors.length],
                      }}
                    >
                      {proposer.address[1]}
                    </span>

                    <div className="wallet-list-info">
                      <strong>{proposer.address}</strong>
                      <span>{proposer.count} proposals submitted</span>
                    </div>

                    <strong>
                      {proposer.percentage.toFixed(1)}%
                    </strong>
                  </div>
                ))}
              </section>
            )}

            {page === "Proposals" && (
              <section className="panel wallets-panel">
                <div className="panel-heading">
                  <div>
                    <div className="eyebrow">GOVERNANCE DECISIONS</div>
                    <h2>Recorded proposals</h2>
                  </div>

                  <span className="panel-tag">ON-CHAIN DATA</span>
                </div>

                {proposals
                  .slice()
                  .sort(
                    (a, b) => Number(b.id ?? 0) - Number(a.id ?? 0)
                  )
                  .map((proposal) => (
                    <ProposalRow
                      key={proposal.id}
                      proposal={proposal}
                    />
                  ))}
              </section>
            )}

            <section className="panel">
              <div className="eyebrow">DATA INTERPRETATION</div>
              <h2>What this dataset can and cannot tell us</h2>

              <p className="section-description">
                The contract returned {analysis.totalProposals} proposals.
                {` ${analysis.anonymousVotingCount} `}
                are marked as non-public voting records. The getter returned
                {` ${analysis.publicVoteRecordCount} `}
                public vote records. Empty public vote arrays do not establish
                that no votes were cast; anonymous vote details may not be
                exposed through this getter.
              </p>

              <p className="section-description">
                This dashboard measures how concentrated proposal submissions
                are. It does not calculate voter concentration, voting-power
                distribution, or delegation relationships. A wallet submitting
                many proposals does not automatically mean it has more voting
                power or control over the DAO.
              </p>
            </section>

            <StellarPanel />
          </>
        ) : null}

        <footer>
          DAO WATCH © 2026
          <span>POWER SHOULD BE TRANSPARENT.</span>
        </footer>
      </main>
    </div>
  );
}

function ProposalRow({ proposal }) {
  const status = normalizeStatus(proposal.status);
  const title = proposal.title || `Proposal #${proposal.id}`;
  const proposer = shortAddress(
    proposal.proposer || "Unknown proposer"
  );

  return (
    <div className="proposal-row">
      <div>
        <strong>{title}</strong>
        <span>
          Proposal #{proposal.id} · {proposer}
        </span>
      </div>

      <span className={`activity-status ${status.toLowerCase()}`}>
        {status}
      </span>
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
