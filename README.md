
# DAO Watch — Dictator Detector

**Governance transparency for everyone.**

DAO Watch is a Stellar-based governance analytics dashboard designed to make proposal-submission patterns easier to understand and inspect.

It connects to a deployed Soroban governance contract on Stellar Mainnet, retrieves proposal records, and analyzes how proposal submissions are distributed across addresses.

The goal is to make governance concentration more visible while clearly distinguishing proposal activity from voting power and overall governance control.

## Live Demo

**[Open DAO Watch](https://dao-dictator-detector.vercel.app/)**

DAO Watch is deployed on Vercel and connected to live governance data from the Tansu Soroban contract on Stellar Mainnet.

## Screenshots

### Overview
![DAO Watch Overview](frontend/public/dao-watch-overview.png)

### Wallets
![DAO Watch Wallets](frontend/public/dao-watch-wallets.png)

### Proposals
![DAO Watch Proposals](frontend/public/dao-watch-proposals.png)

### Analytics
![DAO Watch Analytics](frontend/public/dao-watch-analytics.png)

## The Problem

Decentralized governance depends on transparency and meaningful participation. However, proposal activity can become concentrated among a small number of addresses.

Without accessible analytics, it can be difficult for community members to understand who is submitting proposals and how concentrated that activity is.

DAO Watch provides a dashboard for examining proposal-submitter distribution and identifying concentration patterns in returned on-chain records.

## Features

- Live proposal data retrieval from a deployed Tansu Soroban contract.
- Proposal-submitter distribution analysis.
- Proposal-Origin Herfindahl-Hirschman Index (HHI).
- Top proposer identification.
- Proposal status summaries.
- Recent proposal feed.
- Governance project and contract source links.
- Stellar Testnet connectivity check.
- Soroban contract inspection.

## Technology Stack

| Technology | Purpose |
|---|---|
| React | User interface |
| Vite | Frontend tooling and build |
| JavaScript | Application logic |
| Stellar SDK | Stellar and Soroban interaction |
| Soroban RPC | Contract data retrieval |
| Tansu | Governance data source |
| Stellar Mainnet | Live governance analytics |
| Stellar Testnet | Separate network inspection tools |

## Monitored Governance Project

**SCF Public Goods Award — Q4 2026**

| Property | Value |
|---|---|
| Network | Stellar Mainnet |
| Governance platform | Tansu |
| Project slug | `stellarpgq4` |
| Proposals returned | 24 |
| Project maintainers | 2 |

**Soroban contract address**

`CDXINK2T3P46M4LWK35FVIXXHJ2XHAS4FOVCGVPJ63YV5OVTM24IY5BI`

- [View contract on Stellar Expert](https://stellar.expert/explorer/public/contract/CDXINK2T3P46M4LWK35FVIXXHJ2XHAS4FOVCGVPJ63YV5OVTM24IY5BI)
- [View governance project on Tansu](https://app.tansu.dev/governance/?name=stellarpgq4)

## Verified On-Chain Findings

The current dashboard analyzes 24 proposal records returned by the Tansu contract.

| Metric | Observed result |
|---|---:|
| Total proposals | 24 |
| Unique proposers | 1 |
| Approved proposals | 23 |
| Cancelled proposals | 1 |
| Top proposer's proposal share | 100% |
| Proposal-Origin HHI | 10,000 |

All 24 returned proposal records were submitted by the same address.

### Understanding the Proposal-Origin HHI

The Herfindahl-Hirschman Index (HHI) is calculated by summing the squared percentage shares of each participant.

For proposal-origin concentration:

`HHI = Σ(proposer share²)`

When one address accounts for 100% of recorded proposal submissions:

`HHI = 100² = 10,000`

This indicates complete concentration of proposal origin within the returned dataset.

**Important:** This score measures who submits proposals, not who has the power to approve or reject them.

### Important Interpretation

These results measure **proposal-submitter concentration only**.

They do not prove dictatorship, malicious conduct, voting control, or control over proposal execution.

Submitting proposals and holding voting power are different things. An address that submits many proposals does not automatically have more voting power or control over governance decisions.

A broader governance assessment would require additional information about voting power, voter participation, delegation, permissions, and execution rules.

## Voting Data Limitations

The inspected contract records indicate:

- All 24 proposals are marked as non-public voting.
- The queried getter returned zero public vote records.
- Empty public vote arrays do not establish that no votes were cast.
- Anonymous voting details may not be exposed through the queried getter.

Consequently, this version does not claim to calculate voter concentration, voting-power distribution, or delegation relationships.

## Network Architecture

DAO Watch uses two separate Stellar network connections.

### Stellar Mainnet — Governance Data

The dashboard retrieves proposal records from the deployed Tansu governance contract on Stellar Mainnet.

These records power the proposal feed, proposer distribution, status summaries, and Proposal-Origin HHI calculations.

### Stellar Testnet — Contract Inspection

A separate panel allows users to:

- Check Stellar Testnet connectivity.
- Retrieve the latest ledger information.
- Inspect a Soroban contract address.

The Testnet panel is separate from the Mainnet governance analytics and is not the source of the monitored project's proposal data.

## Project Structure

The repository currently contains the following structure:

```text
dao-dictator-detector/
├── README.md
└── frontend/
    ├── public/
    │   ├── dao-watch-analytics.png
    │   ├── dao-watch-overview.png
    │   ├── dao-watch-proposals.png
    │   ├── dao-watch-wallets.png
    │   ├── favicon.svg
    │   └── icons.svg
    ├── src/
    │   ├── assets/
    │   │   ├── hero.png
    │   │   ├── react.svg
    │   │   └── vite.svg
    │   ├── services/
    │   │   ├── analytics.js
    │   │   ├── stellar.js
    │   │   └── tansu.js
    │   ├── App.css
    │   ├── App.jsx
    │   ├── index.css
    │   ├── main.jsx
    │   └── StellarPanel.jsx
    ├── .gitignore
    ├── README.md
    ├── eslint.config.js
    ├── index.html
    ├── package.json
    ├── package-lock.json
    └── vite.config.js
```

## Getting Started

### Prerequisites

- Node.js
- npm
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/gracepeterfejokwu/dao-dictator-detector.git
cd dao-dictator-detector
```

Move into the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

### Run the Development Server

```bash
npm run dev
```

Vite will provide a local development URL in the terminal.

### Build for Production

```bash
npm run build
```

The production build is generated in the frontend `dist/` directory.

## Deployment

The frontend is deployed on Vercel.

Production configuration:

| Setting | Value |
|---|---|
| Framework | Vite |
| Root directory | `frontend` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Production URL | https://dao-dictator-detector.vercel.app |

## Roadmap

Potential future improvements include:

- Voter concentration analytics.
- Voting-power distribution analysis.
- Delegation relationship analysis.
- Governance permission inspection.
- Proposal execution analysis.
- Historical governance trends.
- Support for additional Soroban governance projects.

## Disclaimer

DAO Watch is an experimental governance transparency tool.

Its analytics reflect the records returned by the inspected contract and the calculations implemented in this version. They should not be treated as proof of misconduct or as a complete assessment of a DAO's governance structure.

The project is not a security audit or certification.

---

**Built for the Stellar ecosystem.**

**POWER SHOULD BE TRANSPARENT.**
    