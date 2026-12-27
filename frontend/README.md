# DAO Watch — Frontend

This directory contains the React and Vite frontend for DAO Watch, a Stellar governance analytics dashboard.

For the full project overview, architecture, monitored contract details, screenshots, and analytics methodology, see the [root README](../README.md).

## Requirements

- Node.js
- npm

## Installation

From this directory, install the dependencies:

```bash
npm install
```

## Development

Start the local development server:

```bash
npm run dev
```

## Production Build

Create an optimized production build:

```bash
npm run build
```

The generated files are placed in `dist/`.

## Application Components

- `src/App.jsx` — Main dashboard and governance analytics interface.
- `src/StellarPanel.jsx` — Stellar Testnet connectivity and Soroban contract inspection panel.
- `src/App.css` — Dashboard component styles.
- `src/index.css` — Global styles.
- `src/main.jsx` — Application entry point.

## Public Assets

The `public/` directory contains the dashboard screenshots and application icons.

## Data Sources

The governance analytics dashboard reads proposal data from the Tansu Soroban contract on Stellar Mainnet.

The separate network inspection panel connects to Stellar Testnet. It does not supply the Mainnet governance analytics.

See the root README for contract details, observed findings, and data limitations.