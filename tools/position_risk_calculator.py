#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Forex Position Size & Consecutive-Loss Drawdown Calculator (Zero Dependencies)
外汇仓位与连亏回撤风控计算器（零外部依赖，兼容 Python 3.7+）

Usage / 使用示例:
  CLI mode:
    python tools/position_risk_calculator.py --balance 10000 --risk 1.0 --sl 25 --pip-value 10
  Interactive mode:
    python tools/position_risk_calculator.py

免安装网页版可视化计算器见:
  https://apex-asia.cc/zh/tools/position-calculator
  https://apex-asia.cc/en/tools/position-calculator
"""

import argparse
import sys
from typing import List, Tuple

RISK_TIERS: List[Tuple[float, str]] = [
    (0.5, "Conservative / 保守稳健"),
    (1.0, "Standard / 专业标准"),
    (2.0, "Active / 积极进取"),
    (3.0, "Aggressive / 激进高波"),
    (5.0, "High Risk / 高风险警示"),
]


def parse_positive_float(prompt: str, default: float, min_val: float = 0.0001) -> float:
    while True:
        raw = input("{} [默认 {}]: ".format(prompt, default)).strip()
        if not raw:
            return default
        try:
            val = float(raw)
            if val < min_val:
                print("  请输入大于等于 {} 的有效数字。".format(min_val))
                continue
            return val
        except ValueError:
            print("  格式无效，请输入数字（例如 10000 或 1.5）。")


def calculate_position(
    balance: float, risk_pct: float, stop_loss_pips: float, pip_value_per_lot: float
) -> Tuple[float, float, float, float]:
    risk_amount = balance * (risk_pct / 100.0)
    standard_lots = risk_amount / (stop_loss_pips * pip_value_per_lot)
    mini_lots = standard_lots * 10.0
    micro_lots = standard_lots * 100.0
    return risk_amount, standard_lots, mini_lots, micro_lots


def build_drawdown_schedule(
    balance: float, risk_pct: float, max_losses: int
) -> List[Tuple[int, float, float, float]]:
    """
    Simulate consecutive full stop-loss trades using fixed fractional risk (% of remaining equity).
    Returns: [(loss_count, remaining_equity, drawdown_pct, recovery_needed_pct), ...]
    """
    rows = []
    equity = balance
    factor = 1.0 - (risk_pct / 100.0)

    for count in range(1, max_losses + 1):
        equity = equity * factor
        drawdown_pct = ((balance - equity) / balance) * 100.0
        recovery_pct = ((balance / equity) - 1.0) * 100.0 if equity > 0 else float("inf")
        rows.append((count, equity, drawdown_pct, recovery_pct))
    return rows


def render_report(
    balance: float,
    risk_pct: float,
    stop_loss_pips: float,
    pip_value_per_lot: float,
    max_losses: int,
) -> None:
    risk_amount, std_lots, mini_lots, micro_lots = calculate_position(
        balance, risk_pct, stop_loss_pips, pip_value_per_lot
    )

    line = "=" * 72
    subline = "-" * 72

    print("\n" + line)
    print(" Forex Position Size & Drawdown Risk Report / 外汇仓位与连亏回撤测算")
    print(line)
    print("  Account Balance (账户本金):       ${:,.2f} USD".format(balance))
    print("  Max Risk / Trade (单笔风险比例):  {:.2f}%".format(risk_pct))
    print("  Stop Loss (止损点数):             {:.1f} Pips".format(stop_loss_pips))
    print("  Pip Value / Lot (每手每点价值):   ${:.2f} USD".format(pip_value_per_lot))
    print(subline)
    print("  Max Risk Amount (最大可承受风险): ${:,.2f} USD".format(risk_amount))
    print("  Recommended Lots (建议标准手):    {:.2f} Standard Lots".format(std_lots))
    print("  Mini / Micro Lots (迷你/微型手):  {:.2f} Mini  |  {:.1f} Micro".format(mini_lots, micro_lots))

    print("\n" + subline)
    print(" Risk Tier Comparison / 不同风险档位手数对比")
    print(subline)
    print("  {:<26} {:>8} {:>14} {:>12}".format("Profile / 档位", "Risk %", "Risk (USD)", "Std Lots"))
    for pct, label in RISK_TIERS:
        amt, lots, _, _ = calculate_position(balance, pct, stop_loss_pips, pip_value_per_lot)
        marker = " *" if abs(pct - risk_pct) < 0.01 else "  "
        print("{}{:<26} {:>7.2f}% {:>13,.2f} {:>12.2f}".format(marker, label, pct, amt, lots))

    print("\n" + subline)
    print(" Consecutive-Loss Drawdown Table (Fixed {:.2f}% Risk) / 连续止损回撤与回本测算".format(risk_pct))
    print(subline)
    print(
        "  {:>6}  {:>16}  {:>14}  {:>18}".format(
            "Losses", "Remaining (USD)", "Drawdown (%)", "Gain to Recover"
        )
    )
    for count, equity, dd_pct, rec_pct in build_drawdown_schedule(balance, risk_pct, max_losses):
        print(
            "  {:>6}  {:>16,.2f}  {:>13.2f}%  {:>17.2f}%".format(
                count, equity, -dd_pct, rec_pct
            )
        )

    print("\n" + line)
    print(" Disclaimer: Mathematical risk simulation only; not financial advice.")
    print(" 风险提示：仅作数学风控测算参考，外汇杠杆交易存在波动及本金亏损风险。")
    print(" 网页免安装版计算器见: https://apex-asia.cc")
    print("   - 中文版: https://apex-asia.cc/zh/tools/position-calculator")
    print("   - English: https://apex-asia.cc/en/tools/position-calculator")
    print(line + "\n")


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Zero-dependency Forex Position Size & Drawdown Risk Calculator"
    )
    parser.add_argument("--balance", type=float, help="Account balance in USD (e.g. 10000)")
    parser.add_argument("--risk", type=float, help="Max risk percentage per trade (e.g. 1.0)")
    parser.add_argument("--sl", type=float, help="Stop-loss distance in pips (e.g. 25)")
    parser.add_argument(
        "--pip-value",
        type=float,
        default=10.0,
        help="Pip value per 1.0 standard lot in USD (default: 10.0)",
    )
    parser.add_argument(
        "--losses",
        type=int,
        default=10,
        help="Number of consecutive losses to simulate (default: 10)",
    )

    args = parser.parse_args()

    if args.balance is None or args.risk is None or args.sl is None:
        print("\n=== Forex Position Size & Risk Calculator (Interactive Mode) ===")
        balance = args.balance if args.balance is not None else parse_positive_float("请输入账户本金 (USD)", 10000.0, 10.0)
        risk_pct = args.risk if args.risk is not None else parse_positive_float("请输入单笔最大风险比例 (%)", 1.0, 0.05)
        stop_loss = args.sl if args.sl is not None else parse_positive_float("请输入止损点数 (Pips)", 25.0, 0.5)
        pip_val = parse_positive_float("请输入标准每手每点价值 (USD)", args.pip_value, 0.1)
    else:
        balance = args.balance
        risk_pct = args.risk
        stop_loss = args.sl
        pip_val = args.pip_value

    if balance <= 0 or risk_pct <= 0 or risk_pct >= 100 or stop_loss <= 0 or pip_val <= 0:
        print("Error: balance, risk (0 < risk < 100), sl, and pip-value must be positive numbers.", file=sys.stderr)
        return 1

    max_losses = max(1, min(30, args.losses))
    render_report(balance, risk_pct, stop_loss, pip_val, max_losses)
    return 0


if __name__ == "__main__":
    sys.exit(main())
