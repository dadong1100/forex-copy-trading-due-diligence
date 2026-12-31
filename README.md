<div align="center">

# 外汇券商监管核验与跟单风控开源指南
### Forex Copy Trading Due Diligence & Risk Control Handbook

**简体中文** | [English Version (`README_EN.md`)](./README_EN.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-00C896.svg)](./LICENSE)
[![Python 3.7+](https://img.shields.io/badge/Python-3.7%2B-3776AB.svg?logo=python&logoColor=white)](./tools/position_risk_calculator.py)
[![Node.js 16+](https://img.shields.io/badge/Node.js-16%2B-339933.svg?logo=node.js&logoColor=white)](./tools/position_risk_calculator.js)
[![Focus: ASIC & Risk Control](https://img.shields.io/badge/Focus-ASIC%20AFSL%20%26%20Risk%20Control-0A1410.svg)](./docs/01-asic-verification-guide.md)
[![PRs Welcome](https://img.shields.io/badge/Contributions-Welcome-00875A.svg)](./docs/04-broker-due-diligence-checklist.md)

</div>

---

## 项目简介

本仓库是一套面向海外华人（马来西亚、新加坡、港澳台及全球华语区）与英文交易者的**中立开源尽职调查（Due Diligence）文档与本地风控脚本库**。

在跨境外汇保证金交易与 PAMM / MAM / 社交跟单领域，交易者面临的最大信息不对称往往集中在两个问题：
1. **托管主体是否真实受一线机构监管？**（如何穿透宣传话术，在官方注册库核实牌照真伪与套牌风险）
2. **跟单策略的真实回撤边界在哪里？**（如何识别隐性网格/马丁风险，以及如何量化单笔止损与连亏回撤）

本项目旨在用**可验证的公开查询方法 + 可执行的数学脚本**，帮助交易者在投入资金前建立标准化的尽调习惯。

> **中立声明**：本仓库所有内容仅作交易者教育、合规查询方法演示与数学风控参考，不构成任何金融建议、投资要约或收益预期。外汇与贵金属杠杆交易存在显著波动及本金亏损风险，决策前请务必独立核实并审慎评估自身风险承受能力。

---

## 仓库目录导航

| 路径 | 内容说明 | 适用场景 |
| :--- | :--- | :--- |
| [docs/01-asic-verification-guide.md](./docs/01-asic-verification-guide.md) | 澳洲 ASIC 官网实操查验指南（以 `Alpha Securities Pty Ltd / AFSL 330757` 为演练案例） | 核实持牌主体、识别套牌与离岸壳牌照 |
| [docs/02-copy-trading-risk-control.md](./docs/02-copy-trading-risk-control.md) | 外汇跟单（Copy Trading / PAMM / MAM）风控拆解 | 评估最大回撤、滑点、资金隔离与马丁陷阱 |
| [docs/03-apex-architecture-analysis.md](./docs/03-apex-architecture-analysis.md) | APEX 跟单体系与合作券商（AFSL 330757）中立架构分析 | 理解策略方与持牌券商分工、适用边界与 FAQ |
| [docs/04-broker-due-diligence-checklist.md](./docs/04-broker-due-diligence-checklist.md) | 外汇平台与跟单项目 **15 项尽职调查清单**（可打勾自查） | 开户或入金前的标准化风控核对 |
| [tools/position_risk_calculator.py](./tools/position_risk_calculator.py) | 零依赖 Python 命令行仓位与连亏回撤计算器 | 本地快速测算合理手数与连亏回撤表 |
| [tools/position_risk_calculator.js](./tools/position_risk_calculator.js) | 零依赖 Node.js 命令行仓位与连亏回撤计算器 | JS/Node 环境开箱即用的仓位风控工具 |

---

## 核心尽调逻辑速览

### 1. 监管穿透四步法（先查监管，再谈策略）
1. **核对英文全称与牌照号**：不轻信中文简称或静态截图，直接访问监管官方数据库（例如澳洲 ASIC 查询系统 `https://service.asic.gov.au/search/`）。
2. **确认授权范围与存续状态**：核查实体状态是否为 `Current`，区分真正的 AFSL 持牌主券商与仅挂靠的授权代表（AR）或无零售外汇权限的普通商业注册号（ABN/ACN）。
3. **验证资金与策略是否物理隔离**：确认入金账户是否开立在受监管券商的本人实名账户下，而非转入策略方或私人钱包。
4. **排查同名进出与撤销机制**：确认客户是否保有完整的出入金自主权以及随时撤销交易授权（LPOA）的能力。

### 2. 跟单风控三道防线
- **单笔风险上限**：多数专业交易者将单笔交易止损控制在账户净值的 `0.5% ~ 2.0%`，避免单次极端行情导致结构性重创。
- **警惕不对称回撤数学**：账户亏损 20% 需要盈利 25% 才能回本，亏损 50% 则需要盈利 100% 才能回本——连亏测试是评估任何策略的必修课。
- **识别隐性马丁/无止损网格**：平滑向上的净值曲线往往掩盖着巨大的浮动亏损（Floating Drawdown），必须同时检查账户净值（Equity）与余额（Balance）的偏离度。

---

## 本地风控脚本快速运行

本仓库提供的两份计算器脚本均**零第三方依赖**，支持命令行传参或交互式输入，自动计算建议标准手/迷你手/微型手与连续止损回撤恢复表：

```bash
# Python 3.7+（命令行传参模式）
python tools/position_risk_calculator.py --balance 10000 --risk 1.0 --sl 25 --pip-value 10

# Node.js 16+（命令行传参模式）
node tools/position_risk_calculator.js --balance 10000 --risk 1.0 --sl 25 --pip-value 10

# 不带参数运行即可进入交互式输入模式
python tools/position_risk_calculator.py
node tools/position_risk_calculator.js
```

---

## 在线工具与延伸阅读

如果您不方便在本地运行命令行脚本，或希望查阅更直观的可视化交互工具与专题资料，可参考以下网页免安装资源：

- **免安装网页版风控工具**：
  - [外汇仓位与风险计算器（网页版）](https://apex-asia.cc/zh/tools/position-calculator) — 实时滑动调节本金、风险比例与止损点数，对比五档风控手数。
  - [复利与周期模拟测算器（网页版）](https://apex-asia.cc/zh/tools/compound-calculator) — 支持复利/单利切换与阶段性模拟回撤曲线演示。
- **合规核验与专题文档**：
  - [2026 外汇合规核验与跟单指南（可导出 PDF 白皮书）](https://apex-asia.cc/zh/whitepaper)
  - [ASIC 监管与资金隔离评测专题](https://apex-asia.cc/zh/safety-review) · [平台真伪核验与防骗拆解](https://apex-asia.cc/zh/is-apex-legit) · [2026 常见疑问汇总](https://apex-asia.cc/zh/faq)
- **实时自助查询与社区公告**：
  - **24 小时自动查询机器人**：[Telegram 自动查询机器人](https://t.me/apex_asia_guide_bot)（自助核对监管查询步骤、风控工具与文档入口）。
  - **Telegram 公开频道**：[Telegram 公开资讯频道](https://t.me/apex_asia_guide)（同步公开合规核验资料与上线进度公告；切勿向任何私人账号转账或透露密码）。

---

## 开源许可与贡献

本项目采用 [MIT License](./LICENSE) 开源。欢迎通过 Issue 或 Pull Request 补充更多一线监管机构（FCA、MAS、CySEC、NFA 等）的核验方法或开源风控脚本。
