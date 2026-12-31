<div align="center">

# Forex Copy Trading Due Diligence & Risk Control Handbook
### Open-Source Guide to ASIC AFSL Verification, PAMM Audits & Position Sizing

[简体中文 (`README.md`)](./README.md) | **English**

[![License: MIT](https://img.shields.io/badge/License-MIT-00C896.svg)](./LICENSE)
[![Python 3.7+](https://img.shields.io/badge/Python-3.7%2B-3776AB.svg?logo=python&logoColor=white)](./tools/position_risk_calculator.py)
[![Node.js 16+](https://img.shields.io/badge/Node.js-16%2B-339933.svg?logo=node.js&logoColor=white)](./tools/position_risk_calculator.js)
[![Focus: Forex Risk Management](https://img.shields.io/badge/Focus-ASIC%20AFSL%20%26%20Risk%20Management-0A1410.svg)](./docs/01-asic-verification-guide.md)
[![PRs Welcome](https://img.shields.io/badge/Contributions-Welcome-00875A.svg)](./docs/04-broker-due-diligence-checklist.md)

</div>

---

## Overview

`forex-copy-trading-due-diligence` is a neutral, open-source documentation library and zero-dependency CLI toolkit built for retail and institutional forex traders across **Malaysia, Singapore, Asia-Pacific, and global markets**.

Before connecting capital to any **Forex Copy Trading, PAMM, or MAM** service, traders should independently verify two foundational pillars:
1. **Regulatory & Custody Verification** — Confirming whether the partner brokerage actually holds an active Tier-1 license (such as an Australian **ASIC AFSL**) and keeps client deposits segregated from strategy operators.
2. **Quantitative Risk Control** — Understanding maximum drawdown asymmetry, execution slippage, hidden Martingale/grid exposure, and disciplined per-trade position sizing.

> **Neutrality & Risk Disclaimer**: This repository is strictly for educational due diligence, regulatory lookup tutorials, and mathematical risk modeling. Nothing here constitutes financial advice, an endorsement, or a performance expectation. Leveraged foreign exchange and precious metals trading carry substantial risk of capital loss.

---

## Repository Structure

| File | Description |
| :--- | :--- |
| [docs/01-asic-verification-guide.md](./docs/01-asic-verification-guide.md) | Step-by-step **ASIC AFSL Verification** walkthrough (`service.asic.gov.au`), clone-broker detection, and real case exercise using `Alpha Securities Pty Ltd (AFSL 330757)` (Chinese with English registry terminology). |
| [docs/02-copy-trading-risk-control.md](./docs/02-copy-trading-risk-control.md) | Objective risk breakdown for **Forex Copy Trading / PAMM / MAM**: drawdown math, slippage, fund segregation, Martingale traps, and position sizing discipline. |
| [docs/03-apex-architecture-analysis.md](./docs/03-apex-architecture-analysis.md) | Neutral structural analysis of the APEX PAMM model & partner broker (`Alpha Securities / AFSL 330757`), suitability boundaries, potential risks, and FAQ. |
| [docs/04-broker-due-diligence-checklist.md](./docs/04-broker-due-diligence-checklist.md) | Interactive 15-point Markdown **Forex Broker & Copy Trading Due Diligence Checklist** (`- [ ]` checkboxes). |
| [tools/position_risk_calculator.py](./tools/position_risk_calculator.py) | Zero-dependency **Python** CLI position size & consecutive-loss drawdown calculator. |
| [tools/position_risk_calculator.js](./tools/position_risk_calculator.js) | Zero-dependency **Node.js** CLI position size & consecutive-loss drawdown calculator. |

---

## Quick Start: Local Risk Control Calculators

Both CLI tools require **zero external packages** and support direct flags or interactive prompts. They calculate maximum risk dollars, recommended Standard/Mini/Micro lot sizes, risk-tier comparisons, and a consecutive-loss drawdown & recovery table:

```bash
# Python 3.7+ (CLI arguments)
python tools/position_risk_calculator.py --balance 10000 --risk 1.0 --sl 25 --pip-value 10

# Node.js 16+ (CLI arguments)
node tools/position_risk_calculator.js --balance 10000 --risk 1.0 --sl 25 --pip-value 10

# Interactive prompt mode
python tools/position_risk_calculator.py
node tools/position_risk_calculator.js
```

---

## Key Due Diligence Takeaways

### 1. ASIC AFSL Verification Essentials
- Always verify directly on the official Australian regulator database (`https://service.asic.gov.au/search/`), never via third-party screenshots.
- Match the **exact legal entity name**, confirm the **AFSL number** (not merely an ABN or ACN), and verify that status shows **Current**.
- Confirm whether client funds stay inside an individual segregated brokerage account while any PAMM strategy provider holds execution-only **Limited Power of Attorney (LPOA)**.

### 2. Core Copy Trading Risk Controls
- Keep per-trade risk conservative (`0.5% – 2.0%` of equity) to survive normal losing streaks without emotional intervention.
- Audit **Equity vs. Balance** curves to detect unhedged grid or Martingale averaging strategies that mask deep floating drawdowns.
- Account for the mathematical asymmetry of drawdowns: recovering from a `-30%` drawdown requires `+42.86%`; recovering from `-50%` requires `+100%`.

---

## Web Calculators & Extended Resources

Prefer browser-based visual tools without running local scripts? Explore the following web references:

- **Browser-Based Risk Calculators**:
  - [Forex Position Size & Risk Calculator (Web)](https://apex-asia.cc/en/tools/position-calculator) — Interactive lot sizing and 5-tier risk exposure comparison.
  - [Compound & Multi-Period Return Simulator (Web)](https://apex-asia.cc/en/tools/compound-calculator) — Equity curve simulator with compounding toggles and periodic drawdown stress testing.
- **Compliance Guides & Printable Documentation**:
  - [2026 Compliance Verification & Copy Trading Whitepaper (Printable PDF)](https://apex-asia.cc/en/whitepaper)
  - [ASIC Regulation & Custody Audit](https://apex-asia.cc/en/safety-review) · [Objective Legitimacy Due Diligence](https://apex-asia.cc/en/is-apex-legit) · [2026 Complete FAQ](https://apex-asia.cc/en/faq)
- **24/7 Lookup Bot & Public Channel**:
  - **24/7 Automated Lookup Bot**: [Telegram Lookup Bot](https://t.me/apex_asia_guide_bot) (Self-service regulatory lookup guides, calculator links, and documentation references).
  - **Public Telegram Channel**: [Telegram Public Channel](https://t.me/apex_asia_guide) (Public compliance notes and launch updates; never transfer funds to private accounts or share credentials).

---

## License

Released under the [MIT License](./LICENSE). Community contributions covering additional Tier-1 regulatory verification guides (FCA, MAS, CySEC, NFA) and open-source risk scripts are welcome.
