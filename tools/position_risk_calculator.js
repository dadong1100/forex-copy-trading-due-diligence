#!/usr/bin/env node
/**
 * Forex Position Size & Consecutive-Loss Drawdown Calculator (Zero Dependencies)
 * 外汇仓位与连亏回撤风控计算器（零外部依赖，兼容 Node.js 16+）
 *
 * Usage / 使用示例:
 *   CLI mode:
 *     node tools/position_risk_calculator.js --balance 10000 --risk 1.0 --sl 25 --pip-value 10
 *   Interactive mode:
 *     node tools/position_risk_calculator.js
 *
 * 网页免安装版计算器见:
 *   https://apex-asia.cc/zh/tools/position-calculator
 *   https://apex-asia.cc/en/tools/position-calculator
 */

"use strict";

const readline = require("readline");

const RISK_TIERS = [
  { pct: 0.5, label: "Conservative / 保守稳健" },
  { pct: 1.0, label: "Standard / 专业标准" },
  { pct: 2.0, label: "Active / 积极进取" },
  { pct: 3.0, label: "Aggressive / 激进高波" },
  { pct: 5.0, label: "High Risk / 高风险警示" },
];

function parseCliArgs(argv) {
  const result = {
    balance: null,
    risk: null,
    sl: null,
    pipValue: 10.0,
    losses: 10,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      result.help = true;
    } else if (arg === "--balance" && argv[i + 1]) {
      result.balance = Number(argv[++i]);
    } else if (arg === "--risk" && argv[i + 1]) {
      result.risk = Number(argv[++i]);
    } else if (arg === "--sl" && argv[i + 1]) {
      result.sl = Number(argv[++i]);
    } else if (arg === "--pip-value" && argv[i + 1]) {
      result.pipValue = Number(argv[++i]);
    } else if (arg === "--losses" && argv[i + 1]) {
      result.losses = Math.round(Number(argv[++i]));
    }
  }
  return result;
}

function fmtMoney(n) {
  return n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function calculatePosition(balance, riskPct, stopLossPips, pipValuePerLot) {
  const riskAmount = balance * (riskPct / 100);
  const standardLots = riskAmount / (stopLossPips * pipValuePerLot);
  return {
    riskAmount,
    standardLots,
    miniLots: standardLots * 10,
    microLots: standardLots * 100,
  };
}

function buildDrawdownSchedule(balance, riskPct, maxLosses) {
  const rows = [];
  let equity = balance;
  const factor = 1 - riskPct / 100;

  for (let count = 1; count <= maxLosses; count++) {
    equity = equity * factor;
    const drawdownPct = ((balance - equity) / balance) * 100;
    const recoveryPct = equity > 0 ? (balance / equity - 1) * 100 : Infinity;
    rows.push({ count, equity, drawdownPct, recoveryPct });
  }
  return rows;
}

function renderReport(balance, riskPct, stopLossPips, pipValuePerLot, maxLosses) {
  const pos = calculatePosition(balance, riskPct, stopLossPips, pipValuePerLot);
  const line = "=".repeat(72);
  const subline = "-".repeat(72);

  console.log("\n" + line);
  console.log(" Forex Position Size & Drawdown Risk Report / 外汇仓位与连亏回撤测算");
  console.log(line);
  console.log(`  Account Balance (账户本金):       $${fmtMoney(balance)} USD`);
  console.log(`  Max Risk / Trade (单笔风险比例):  ${riskPct.toFixed(2)}%`);
  console.log(`  Stop Loss (止损点数):             ${stopLossPips.toFixed(1)} Pips`);
  console.log(`  Pip Value / Lot (每手每点价值):   $${pipValuePerLot.toFixed(2)} USD`);
  console.log(subline);
  console.log(`  Max Risk Amount (最大可承受风险): $${fmtMoney(pos.riskAmount)} USD`);
  console.log(`  Recommended Lots (建议标准手):    ${pos.standardLots.toFixed(2)} Standard Lots`);
  console.log(
    `  Mini / Micro Lots (迷你/微型手):  ${pos.miniLots.toFixed(2)} Mini  |  ${pos.microLots.toFixed(1)} Micro`
  );

  console.log("\n" + subline);
  console.log(" Risk Tier Comparison / 不同风险档位手数对比");
  console.log(subline);
  console.log(
    "  " +
      "Profile / 档位".padEnd(26) +
      "Risk %".padStart(8) +
      "Risk (USD)".padStart(15) +
      "Std Lots".padStart(13)
  );
  for (const tier of RISK_TIERS) {
    const tPos = calculatePosition(balance, tier.pct, stopLossPips, pipValuePerLot);
    const marker = Math.abs(tier.pct - riskPct) < 0.01 ? " *" : "  ";
    console.log(
      marker +
        tier.label.padEnd(26) +
        `${tier.pct.toFixed(2)}%`.padStart(8) +
        fmtMoney(tPos.riskAmount).padStart(15) +
        tPos.standardLots.toFixed(2).padStart(13)
    );
  }

  console.log("\n" + subline);
  console.log(
    ` Consecutive-Loss Drawdown Table (Fixed ${riskPct.toFixed(2)}% Risk) / 连续止损回撤与回本测算`
  );
  console.log(subline);
  console.log(
    "  " +
      "Losses".padStart(6) +
      "Remaining (USD)".padStart(18) +
      "Drawdown (%)".padStart(16) +
      "Gain to Recover".padStart(20)
  );
  for (const row of buildDrawdownSchedule(balance, riskPct, maxLosses)) {
    console.log(
      "  " +
        String(row.count).padStart(6) +
        fmtMoney(row.equity).padStart(18) +
        `${(-row.drawdownPct).toFixed(2)}%`.padStart(16) +
        `${row.recoveryPct.toFixed(2)}%`.padStart(20)
    );
  }

  console.log("\n" + line);
  console.log(" Disclaimer: Mathematical risk simulation only; not financial advice.");
  console.log(" 风险提示：仅作数学风控测算参考，外汇杠杆交易存在波动及本金亏损风险。");
  console.log(" 网页免安装版计算器见: https://apex-asia.cc");
  console.log("   - 中文版: https://apex-asia.cc/zh/tools/position-calculator");
  console.log("   - English: https://apex-asia.cc/en/tools/position-calculator");
  console.log(line + "\n");
}

function askNumber(rl, label, defaultVal, minVal) {
  return new Promise((resolve) => {
    const prompt = () => {
      rl.question(`${label} [默认 ${defaultVal}]: `, (answer) => {
        const trimmed = answer.trim();
        if (!trimmed) {
          resolve(defaultVal);
          return;
        }
        const num = Number(trimmed);
        if (!Number.isFinite(num) || num < minVal) {
          console.log(`  请输入大于等于 ${minVal} 的有效数字。`);
          prompt();
          return;
        }
        resolve(num);
      });
    };
    prompt();
  });
}

async function main() {
  const args = parseCliArgs(process.argv.slice(2));

  if (args.help) {
    console.log(
      "Usage: node tools/position_risk_calculator.js --balance 10000 --risk 1.0 --sl 25 --pip-value 10 --losses 10"
    );
    process.exit(0);
  }

  let balance = args.balance;
  let riskPct = args.risk;
  let stopLoss = args.sl;
  let pipValue = args.pipValue;

  if (balance === null || riskPct === null || stopLoss === null) {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    console.log("\n=== Forex Position Size & Risk Calculator (Interactive Mode) ===");
    if (balance === null) {
      balance = await askNumber(rl, "请输入账户本金 (USD)", 10000, 10);
    }
    if (riskPct === null) {
      riskPct = await askNumber(rl, "请输入单笔最大风险比例 (%)", 1.0, 0.05);
    }
    if (stopLoss === null) {
      stopLoss = await askNumber(rl, "请输入止损点数 (Pips)", 25, 0.5);
    }
    pipValue = await askNumber(rl, "请输入标准每手每点价值 (USD)", pipValue, 0.1);
    rl.close();
  }

  if (
    !Number.isFinite(balance) ||
    !Number.isFinite(riskPct) ||
    !Number.isFinite(stopLoss) ||
    !Number.isFinite(pipValue) ||
    balance <= 0 ||
    riskPct <= 0 ||
    riskPct >= 100 ||
    stopLoss <= 0 ||
    pipValue <= 0
  ) {
    console.error(
      "Error: balance, risk (0 < risk < 100), sl, and pip-value must be positive numbers."
    );
    process.exit(1);
  }

  const maxLosses = Math.max(1, Math.min(30, Number.isFinite(args.losses) ? args.losses : 10));
  renderReport(balance, riskPct, stopLoss, pipValue, maxLosses);
}

main();
