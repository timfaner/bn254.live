# Rollup、Validium 与应用链的 BN254 依赖

调研日期为 2026-12-09。按结算时实际验证的证明区分体系结构、历史实现和生产部署。一个项目可以同时使用 STARK 递归和 BN254 最终封装。下文的“已核实”仅覆盖各行明确列出的证据范围。

以下均为**链上证明验证**。除表内特别说明，结算链为 Ethereum，各条目的对应资金规模均为**未知**。TVS 是整链资产指标，有共享桥或多重验证时，不能直接当作依赖单个验证器的金额。表中“归档”沿用 L2BEAT 的追踪状态，剩余余额及退出是否完成须分别核对。

| 项目 / 组件 | 最终证明、上游与设置 | 证明失去可靠性时的影响范围 | 独立检查或处置能力 | 状态与版本 | 可信度 | 证据 |
|---|---|---|---|---|---|---|
| Polygon zkEVM 批次验证 | Polygon zkProver → snarkjs FFLONK；Polygon zkEVM 设置 | L1 对批次状态根及其派生提款的完整性保证下降 | 退场期间的专用领取流程须单独评估 | 2026-07-03 归档 | 已核实 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/polygonzkevm/polygonzkevm.ts) [FFLONK 合约](https://github.com/0xPolygonHermez/zkevm-contracts/blob/110bda5a03e70ee7331bc06407a8e79226d3e520/contracts/verifiers/FflonkVerifier_13.sol) [证明器目录](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkprover/zkprover.ts) |
| Loopring DEX 3.x | EthSnarks Groth16；Powers of Tau + 电路专用第二阶段 | L1 对批次状态根及其派生提款的完整性保证下降 | 已停止新存款，官方安排资产返还 | 2026-06-29 归档 | 已核实 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/loopring/loopring.ts) [曲线与验证器](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/loopringprover/loopringprover.ts) |
| DeGate Orderbook | Groth16；Powers of Tau + 自有第二阶段 | L1 对批次状态根及其派生提款的完整性保证下降 | 最终状态冻结；另有 Merkle 退出 | 2025-06-26 shutdown；早期版本亦已归档 | 已核实 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/degate3/degate3.ts) [配对方程](https://github.com/degatedev/protocols/blob/5b6ceefffa6b8636fbdbaa22e1680026ffa6e692/packages/loopring_v3/contracts/thirdparty/verifiers/Verifier.sol) |
| Hermez v1 | Groth16；固定电路 VK，ceremony 批次未核 | L1 对批次状态根及其派生提款的完整性保证下降 | 历史退出控制未核 | 2023-03-29 归档 | 已核实 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/hermez/hermez.ts) [旧验证器](https://github.com/hermeznetwork/contracts/blob/72adae2c0b00eee8da1298ec192756a7daec18d3/contracts/hermez/lib/verifier2048.sol) |
| ZKsync Lite | Matter Labs PLONK；Aztec Ignition | L1 对批次状态根及其派生提款的完整性保证下降 | 停止出块；退场余额未知 | 2026-05-05 停止出块 | 已核实 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zksync/zksync.ts) [验证器目录](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zksyncprover/zksyncprover.ts) |
| Aztec Connect | Barretenberg PLONK；具体版本的 SRS 未复核 | L1 对批次状态根及其派生提款的完整性保证下降 | 运营方已退出，历史提款可自行运行 rollup | 2023-10 归档 | 已核实 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/aztecconnect/aztecconnect.ts) |
| INTMAX2 旧版提款 | Plonky2 → gnark PLONK；Aztec Ignition | 提款凭证和 L1 流动性账本之间的保证下降 | 旧验证途径暂停；新退出流程另计 | 旧版提款已停 | 已核实 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/intmax/intmax.ts) [证明目录](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/intmaxprover/intmaxprover.ts) [项目源码](https://github.com/InternetMaximalism/intmax2-zkp) |
| Agglayer pessimistic proof | SP1（BN254 PLONK 或 Groth16）；所选分支和 SRS 待查 | 跨链转出与各链资产记账的完整性；执行状态是否覆盖取决于 aggchain 程序 | 不同连接模式有不同证书和提交条件 | 组件源码已核，各链启用状态单列 | 已核实 | [SP1 程序](https://github.com/agglayer/agglayer/blob/9b72e8ed1876a06553a5a461fedd9b46d9addb7d/crates/pessimistic-proof-program/src/main.rs) [Manager](https://github.com/0xPolygonHermez/zkevm-contracts/blob/110bda5a03e70ee7331bc06407a8e79226d3e520/contracts/AgglayerManager.sol) |
| Katana 执行与桥记账 | SP1（BN254 PLONK 或 Groth16）；所选分支和 SRS 待查 | 嵌套证明同时覆盖 OP 执行及共享桥记账 | 提交权限与桥治理另行约束 | 运行中；OP Succinct validity | 已核实 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/katana/katana.ts) [SP1 Turbo](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/sp1turbo/sp1turbo.ts) |
| X Layer 挑战裁决 | SP1（BN254 PLONK 或 Groth16）；所选分支和 SRS 待查 | 争议输出的裁决可靠性下降 | 挑战期；与 Agglayer 桥配置分别计算 | 目录记录 OP Succinct Lite 争议模式 | 已核实 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/xlayer/xlayer.ts) |
| Morph 争议验证 | SP1 Hypercube；最终封装与 SRS 分支待核 | 被挑战的状态输出验证失去保证 | 挑战者、常规提交者有权限控制 | 运行中；单步争议 | 已核实 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/morph/morph.ts) [SP1 证明目录](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/sp1hypercube/sp1hypercube.ts) |
| Kroma 旧争议证明 | 历史 Scroll zkEVM / SP1 路线；SRS 未核 | 历史争议裁决可靠性下降 | 历史 Security Council 可干预 | 2025-07 归档 | 已核实 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/kroma/kroma.ts) |
| ZKFair Validium 验证器 | FFLONK；具体 SRS 未核 | 影响其证明状态与 exit root；现有代币托管释放并不读取该验证结果 | 当前代币桥另有授权机制 | 目录保留 Validium 合约，当前托管另计 | 已核实 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkfair/zkfair.ts) |
| Astar zkEVM 历史证明 | Polygon zkProver → snarkjs FFLONK；Polygon zkEVM 设置 | 适用于目录所列历史版本的批次或退出根 | 历史 DAC、提交权限和退出安排按链配置；独立有效性复核未确认 | 2025-04 归档 | 已核实 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/astarzkevm/astarzkevm.ts) [zkProver 历史使用者](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkprover/zkprover.ts) |
| GPT Protocol 历史证明 | Polygon zkProver → snarkjs FFLONK；Polygon zkEVM 设置 | 适用于目录所列历史版本的批次或退出根 | 历史 DAC、提交权限和退出安排按链配置；独立有效性复核未确认 | 2025-01 归档 | 已核实 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/gpt/gpt.ts) [zkProver 历史使用者](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkprover/zkprover.ts) |
| Witness Chain 历史证明 | Polygon zkProver → snarkjs FFLONK；Polygon zkEVM 设置 | 适用于目录所列历史版本的批次或退出根 | 历史 DAC、提交权限和退出安排按链配置；独立有效性复核未确认 | 2025-01 归档 | 已核实 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/witness/witness.ts) [zkProver 历史使用者](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkprover/zkprover.ts) |
| Wirex Pay 历史证明 | Polygon zkProver → snarkjs FFLONK；Polygon zkEVM 设置 | 适用于目录所列历史版本的批次或退出根 | 历史 DAC、提交权限和退出安排按链配置；独立有效性复核未确认 | 2026-10 归档 | 已核实 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/wirex/wirex.ts) [zkProver 历史使用者](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkprover/zkprover.ts) |
| Ternoa 历史证明 | Polygon zkProver → snarkjs FFLONK；Polygon zkEVM 设置 | 适用于目录所列历史版本的批次或退出根 | 历史 DAC、提交权限和退出安排按链配置；独立有效性复核未确认 | 2026-07 归档 | 已核实 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/ternoa/ternoa.ts) [zkProver 历史使用者](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkprover/zkprover.ts) |
| Silicon 历史证明 | Polygon zkProver → snarkjs FFLONK；Polygon zkEVM 设置 | 适用于目录所列历史版本的批次或退出根 | 历史 DAC、提交权限和退出安排按链配置；独立有效性复核未确认 | 已迁至 pessimistic proofs，2026-11 归档，计划 12-31 关网 | 已核实 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/silicon/silicon.ts) [zkProver 历史使用者](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkprover/zkprover.ts) |
| Pentagon Chain 历史证明 | Polygon zkProver → snarkjs FFLONK；Polygon zkEVM 设置 | 适用于目录所列历史版本的批次或退出根 | 历史 DAC、提交权限和退出安排按链配置；独立有效性复核未确认 | FFLONK 历史期间结束；目录现标多签验证 | 已核实 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/penchain/penchain.ts) [zkProver 历史使用者](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkprover/zkprover.ts) |
| Abstract 批次验证 | Boojum → PLONK 或 FFLONK；Aztec Ignition，具体分支待查 | L1 对批次状态根及其派生提款的完整性保证下降 | 需逐链确认验证者权限、延时及升级治理；未证实独立证明 | 目录在追踪 | 已核实 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/abstract/abstract.ts) [Boojum 项目映射](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts) |
| GRVT 批次验证 | Boojum → PLONK 或 FFLONK；Aztec Ignition，具体分支待查 | L1 对批次状态根及其派生提款的完整性保证下降 | 需逐链确认验证者权限、延时及升级治理；未证实独立证明 | 目录在追踪 | 已核实 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/grvt/grvt.ts) [Boojum 项目映射](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts) |
| Lens 批次验证 | Boojum → PLONK 或 FFLONK；Aztec Ignition，具体分支待查 | L1 对批次状态根及其派生提款的完整性保证下降 | 需逐链确认验证者权限、延时及升级治理；未证实独立证明 | 目录在追踪 | 已核实 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/lens/lens.ts) [Boojum 项目映射](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts) |
| Sophon 批次验证 | Boojum → PLONK 或 FFLONK；Aztec Ignition，具体分支待查 | L1 对批次状态根及其派生提款的完整性保证下降 | 需逐链确认验证者权限、延时及升级治理；未证实独立证明 | 2026-11-30 停网 | 已核实 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/sophon/sophon.ts) [Boojum 项目映射](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts) |
| Cronos zkEVM 批次验证 | Boojum → PLONK 或 FFLONK；Aztec Ignition，具体分支待查 | L1 对批次状态根及其派生提款的完整性保证下降 | 需逐链确认验证者权限、延时及升级治理；未证实独立证明 | 退出期，官方桥窗口至 2027-06-03 | 已核实 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/cronoszkevm/cronoszkevm.ts) [Boojum 项目映射](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts) |
| ZERO Network 批次验证 | Boojum → PLONK 或 FFLONK；Aztec Ignition，具体分支待查 | L1 对批次状态根及其派生提款的完整性保证下降 | 需逐链确认验证者权限、延时及升级治理；未证实独立证明 | 2026-08 归档 | 已核实 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zeronetwork/zeronetwork.ts) [Boojum 项目映射](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts) |
| Wonder 批次验证 | Boojum → PLONK 或 FFLONK；Aztec Ignition，具体分支待查 | L1 对批次状态根及其派生提款的完整性保证下降 | 需逐链确认验证者权限、延时及升级治理；未证实独立证明 | 2025-11 归档 | 已核实 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/wonder/wonder.ts) [Boojum 项目映射](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts) |
| ZKcandy 批次验证 | Boojum → PLONK 或 FFLONK；Aztec Ignition，具体分支待查 | L1 对批次状态根及其派生提款的完整性保证下降 | 需逐链确认验证者权限、延时及升级治理；未证实独立证明 | 2026-08 归档 | 已核实 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkcandy/zkcandy.ts) [Boojum 项目映射](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts) |
| LaChain 批次验证 | Boojum → PLONK 或 FFLONK；Aztec Ignition，具体分支待查 | L1 对批次状态根及其派生提款的完整性保证下降 | 需逐链确认验证者权限、延时及升级治理；未证实独立证明 | 2025-10 归档 | 已核实 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/lachain/lachain.ts) [Boojum 项目映射](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts) |
| zkLink Nova（L3） | Boojum → Bellman PLONK；Aztec Ignition | 多链结算中的状态确认及相应提款受影响 | 目录记录停网并暂停提款 | 2026-10 归档；既往事件不归因为曲线破解 | 已核实 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zklinknova/zklinknova.ts) [登记的专用验证器](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts) |
| Base | SP1 PLONK；Aztec Ignition | 争议结果 | TEE 分支及争议延时 | 现有登记；具体版本见来源 | 沿用已有登记，未独立复核全部字段 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/base/base.ts) [本地登记](../../registry/projects/base.yaml) |
| Linea | gnark PLONK；Aztec Ignition | 批次最终性 | 获准运营者提交 | 现有登记；具体版本见来源 | 沿用已有登记，未独立复核全部字段 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/linea/linea.ts) [本地登记](../../registry/projects/linea.yaml) |
| Mantle | OP Succinct / SP1 PLONK；Aztec Ignition | 有效性模式状态根 | 许可提议者及延时 | 现有登记；具体版本见来源 | 沿用已有登记，未独立复核全部字段 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/mantle/mantle.ts) [本地登记](../../registry/projects/mantle.yaml) |
| Scroll | OpenVM → Halo2 KZG；本轮未核 SRS | 批次最终性 | 普通模式由运营者提交 | 现有登记；具体版本见来源 | 沿用已有登记，未独立复核全部字段 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/scroll/scroll.ts) [本地登记](../../registry/projects/scroll.yaml) |
| Taiko Alethia | SP1 PLONK / RISC Zero Groth16；按版本设置 | 范围证明 | 多证明策略，两种 SNARK 路线均需评估底层曲线 | 现有登记；具体版本见来源 | 沿用已有登记，未独立复核全部字段 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/taiko/taiko.ts) [本地登记](../../registry/projects/taiko.yaml) |
| ZKsync Era | Boojum → PLONK 或 FFLONK；Aztec Ignition，具体分支待查 | 批次最终性 | 12 月 8 日公布双证明设计，适用于选择升级的链；本次未确认 Era 首个强制同时验证两份证明的主网批次 | 现有登记；具体版本见来源 | 沿用已有登记，未独立复核全部字段 | [本地登记](../../registry/projects/zksync-era.yaml) [项目更新](https://www.zksync.io/blog/beyond-bn254-airbender-prime) |
| Lighter | Plonky2 → gnark PLONK；Aztec Ignition | 交易状态与退出证明 | 许可验证者、紧急模式 | 现有登记；具体版本见来源 | 沿用已有登记，未独立复核全部字段 | [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/lighter/lighter.ts) [本地登记](../../registry/projects/lighter.yaml) |
| Aztec Network | UltraHonk / BN254 KZG；具体 SRS 未复核 | rollup 最终性和特定 portal 的提款条件 | zk.money portal 另有 enclave 签名 | 现有登记；具体版本见来源 | 沿用已有登记，未独立复核全部字段 | [本地登记](../../registry/projects/aztec.yaml) |

上表保留项目目录记录的体系结构；近期生产交易采用的具体分支见下方「主网验证器逐项复核」。

已有登记的规模取自 2026-12-09 13:08 UTC 的仓库采集快照，按原收集器的范围列示。Aztec zk.money portals 约 0.12 百万美元，Base 约 2,125.18 百万美元，Linea 约 80.80 百万美元，Lighter 约 724.84 百万美元，Mantle 约 370.41 百万美元，Scroll 约 17.99 百万美元，Taiko 约 7.35 百万美元，ZKsync Era 约 74.26 百万美元。Aztec 为协议口径，其余为仓库 L2BEAT 收集器口径，未复算原始托管余额。[金额快照](../../snapshots/history/2026-12-09T13-08-44Z.json)

## 主网验证器逐项复核（2026-12-09）

Ethereum 配置读数统一固定于 **26,593,662**（15:57:11 UTC、柏林 16:57:11）。交易行另列实际发生的 L1 高度。ZK Stack 从链 RPC 的 `zks_getL1BatchDetails` 取 `proveTxHash`，或从结算合约的批次验证事件定位交易；随后核对成功回执、调用树和终端验证器源码。SP1 路径按被调用的实现地址与官方固定版本部署清单对应。下表区分已执行的交易、可用配置和升级承诺。一次交易的高度只能作为该版本已使用的证据，首次启用高度须另有升级回执。[固定区块](https://etherscan.io/block/26593662) · [SP1 部署清单](https://github.com/succinctlabs/sp1-contracts/blob/d3629729c3216eb51bd4859d027a8eb729399fa4/contracts/deployments/1.json)

### ZKsync Era 与 ZK Stack 下游

12 月 8 日公告给出的目标是年底前完成 Airbender Prime 并提交提案，升级后的链将额外验证哈希证明。在下表所列链，本轮没有确认首个强制 Prime 的主网批次。已观察到的 BN254 调用能确认旧路径在该笔交易中仍被使用；它单独无法排除另一层同时检查。ZIP-20 多证明接口及早期使用 PLONK 包装的 Airbender 与 Prime 有不同的密码依赖。[ZKsync 原公告](https://www.zksync.io/blog/beyond-bn254-airbender-prime)

| 链 | 主网批次或结算事件 | 成功交易到达的最终验证器 | 证据 |
|---|---|---|---|
| ZKsync Era | 521,363，Ethereum **26,593,142** | [EraVerifierFflonk](https://eth.blockscout.com/address/0x870c0a2bd4f253dd867b2239a0d8d86f87d64128?tab=contract)，源码含 BN254 参数 | [交易](https://etherscan.io/tx/0x5df4635350fc74a6523c55ba97349d47595ff22bbca38dfcb0be529f567aad6d) · [调用记录](https://eth.blockscout.com/api/v2/transactions/0x5df4635350fc74a6523c55ba97349d47595ff22bbca38dfcb0be529f567aad6d/raw-trace) |
| Abstract | 94,872，Ethereum **26,592,411** | [EraVerifierFflonk](https://eth.blockscout.com/address/0x870c0a2bd4f253dd867b2239a0d8d86f87d64128?tab=contract)，源码含 BN254 参数 | [交易](https://etherscan.io/tx/0x50b832c3ec4c07cf2b3efa5532d6178eb12315d33a2d2c0833f7687f114ad36b) · [调用记录](https://eth.blockscout.com/api/v2/transactions/0x50b832c3ec4c07cf2b3efa5532d6178eb12315d33a2d2c0833f7687f114ad36b/raw-trace) |
| Lens | 9,412，Ethereum **26,593,457** | [EraVerifierFflonk](https://eth.blockscout.com/address/0x870c0a2bd4f253dd867b2239a0d8d86f87d64128?tab=contract)，源码含 BN254 参数 | [交易](https://etherscan.io/tx/0xfb3ff6223ea79c63e51dacebeed2cf888cd204b8742a514ac008e13fe607514c) · [调用记录](https://eth.blockscout.com/api/v2/transactions/0xfb3ff6223ea79c63e51dacebeed2cf888cd204b8742a514ac008e13fe607514c/raw-trace) |
| Cronos zkEVM | 1,036，Ethereum **26,591,783** | [EraVerifierFflonk](https://eth.blockscout.com/address/0x870c0a2bd4f253dd867b2239a0d8d86f87d64128?tab=contract)，源码含 BN254 参数 | [交易](https://etherscan.io/tx/0xbb1e993f6fa63b7a12faa08dcd7a71bccd38e199dca1340070f3419028366b25) · [调用记录](https://eth.blockscout.com/api/v2/transactions/0xbb1e993f6fa63b7a12faa08dcd7a71bccd38e199dca1340070f3419028366b25/raw-trace) |
| GRVT | BlocksVerification 事件，Ethereum **26,593,648** | [EraVerifierPlonk](https://eth.blockscout.com/address/0x71ef07eb0bafe5342f7d9513fe7a544dc90b8001?tab=contract)，源码含 BN254 参数 | [交易](https://etherscan.io/tx/0x4129f56925d12171d83ac8d6dc94c6601381e790d52b5d950732d4bb1766b711) · [调用记录](https://eth.blockscout.com/api/v2/transactions/0x4129f56925d12171d83ac8d6dc94c6601381e790d52b5d950732d4bb1766b711/raw-trace) |

Cronos 样本确认退出期仍有 L1 验证交易。Sophon、ZERO、Wonder、ZKcandy、LaChain、zkLink Nova、Treasure 和 ZKsync Lite 的停网、归档或退出状态见上方逐项记录，本次未取得它们启用 Prime 的生产交易。

### SP1 在下游的实际使用

| 项目或路径 | 已核到的最高证据层级 | 证据 |
|---|---|---|
| Mantle | Ethereum **26,593,468** 的 OutputProposed 经 SP1 公共 PLONK 网关到 v6.1.0，调用 BN254 配对；快照时 optimisticMode=false | [交易](https://etherscan.io/tx/0xb5fe7a1d78b10f089908f38eb0b320837f2a927215e84140493f0ec184274477) · [调用记录](https://eth.blockscout.com/api/v2/transactions/0xb5fe7a1d78b10f089908f38eb0b320837f2a927215e84140493f0ec184274477/raw-trace) |
| Taiko Alethia | Ethereum **26,593,620** 的 Proved 交易选用 SP1 PLONK v6.1.0 并调用 BN254 配对；此结论限该笔选择的多证明分支 | [交易](https://etherscan.io/tx/0xa3b28b9f8be2a485422578c4e27717258e0820f227c0d5ab18d7455abefa6488) · [调用记录](https://eth.blockscout.com/api/v2/transactions/0xa3b28b9f8be2a485422578c4e27717258e0820f227c0d5ab18d7455abefa6488/raw-trace) |
| Katana / Agglayer | Ethereum **26,593,586** 的 VerifyPessimisticStateTransition 对应 rollupID 20；由 Manager 的 rollupAddressToID 确认归属。调用树直接到 SP1 PLONK v6.1.0 并执行 BN254 配对 | [交易](https://etherscan.io/tx/0x2a45620adf9f188001ec52c4234b38324b93573f84d22bcb9d36f26ecf0742c8) · [调用记录](https://eth.blockscout.com/api/v2/transactions/0x2a45620adf9f188001ec52c4234b38324b93573f84d22bcb9d36f26ecf0742c8/raw-trace) |
| Base | 专用网关在 Ethereum **25,625,906** 注册 SP1 v6.1.0。到 **26,593,662**，ZkVerifier 的 SP1_VERIFIER 仍指向该网关，PLONK v6.1.0 路由可用。此前注册交易的高度不代表首次选用该分支的争议高度 | [交易](https://etherscan.io/tx/0xa9ff84a22c4de540be566f561f4ee2a0c890732b19251871b90bfe8941d9be71) · [调用记录](https://eth.blockscout.com/api/v2/transactions/0xa9ff84a22c4de540be566f561f4ee2a0c890732b19251871b90bfe8941d9be71/raw-trace) · [部署索引](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/base/discovered.json) |
| Morph | Ethereum **26,593,662** 读取版本 2，返回起始 L2 批次 **64,600**；该验证器的 VERIFIER_HASH 与 SP1 v6.1.0 PLONK 相同。未取得实际裁决交易 | [版本路由](https://etherscan.io/address/0x5d1584c27b4aD233283c6da1ca1B825d6f220EC1#readContract) · [部署索引](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/morph/discovered.json) |
| X Layer | Ethereum **26,593,662** 确认工厂的类型 42 映射至 OP Succinct 争议实现，sp1Verifier() 指向公共 Groth16 网关。**26,593,453** 的一笔交易调用了争议实现，但调用树未进入公共证明网关，不能认定该笔使用了某条曲线 | [交易](https://etherscan.io/tx/0xd60b33b9f672a8b95cbe05c65f21e8ae0aad07989dcab32bbab478f356a4524f) · [调用记录](https://eth.blockscout.com/api/v2/transactions/0xd60b33b9f672a8b95cbe05c65f21e8ae0aad07989dcab32bbab478f356a4524f/raw-trace) · [部署索引](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/xlayer/discovered.json) |
| Kroma | 历史争议系统已归档；未查到恢复生产并改走 SP1 新外层的证据 | [部署索引](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/kroma/discovered.json) |

### 交叉核查的其他生产路径

下列 Ethereum 成功交易的调用树均观察到 BN254 配对（0x08）。其中 Aztec 同时使用 0x0a，属于另一个预编译。范围仅为该协议组件在对应交易中的验证路径。

| 项目 | Ethereum 高度 | 验证路径 | 证据 |
|---|---:|---|---|
| Linea | 26,593,219 | DataFinalizedV3 → PlonkVerifierFull | [交易](https://etherscan.io/tx/0x635cff550cb81aa5589cbf2cee4ce37019fac088ed2e8b257c678d4d420afa04) · [调用记录](https://eth.blockscout.com/api/v2/transactions/0x635cff550cb81aa5589cbf2cee4ce37019fac088ed2e8b257c678d4d420afa04/raw-trace) |
| Scroll | 26,593,399 | FinalizeBatch → PostFeynman → PlonkVerifierOpenVMv2 | [交易](https://etherscan.io/tx/0xfaabf40e14631141716dcafa508d7f05012a9d2cec0c420d273808473733c138) · [调用记录](https://eth.blockscout.com/api/v2/transactions/0xfaabf40e14631141716dcafa508d7f05012a9d2cec0c420d273808473733c138/raw-trace) |
| Lighter | 26,593,647 | 调用已登记的 ZkLighterVerifier | [交易](https://etherscan.io/tx/0xe7daca18b7fda1ed68f2e18ff20d04851b998fdcce6428fb45f744bb3a06c2a8) · [调用记录](https://eth.blockscout.com/api/v2/transactions/0xe7daca18b7fda1ed68f2e18ff20d04851b998fdcce6428fb45f744bb3a06c2a8/raw-trace) |
| Aztec Network | 26,593,649 | 调用现网 HonkVerifier；历史 zk.money 另计 | [交易](https://etherscan.io/tx/0x4f20f5dfa2b7f2ad3751ec54dca7ac746be05e30dbfe4a80f6a7644017c8fb2f) · [调用记录](https://eth.blockscout.com/api/v2/transactions/0x4f20f5dfa2b7f2ad3751ec54dca7ac746be05e30dbfe4a80f6a7644017c8fb2f/raw-trace) |

## 没查清的线索

- **OP Succinct、Kailua 与 Arbitrum Orbit。** OP Succinct 的参考实现明确以 SP1 为后端；Kailua 源码中争议程序调用 RISC Zero verifier 接口。接口可以路由多个实现。本轮没有取得 Orbit 具体实例启用 BN254 裁决的配置，也未确认 Kailua 各部署选择的 receipt 版本。[OP Succinct](https://github.com/succinctlabs/op-succinct/blob/d0545f8fb531b599bebea545e8378c5c39134169/README.md) · [KailuaVerifier](https://github.com/boundless-xyz/kailua/blob/beeeb1391ff570051242b6aa54240e6b19889be6/crates/contracts/foundry/src/KailuaVerifier.sol)
- **Starknet、StarkEx、Paradex、edgeX。** StarkWare 发布了 Ethereum 上的 Cairo STARK/FRI 验证器，目录中的 Paradex 和 edgeX 都连接 SHARP。edgeX 于 2026-08 归档。未找到这些结算路径中的 BN254 包装。Immutable 的 StarkEx 产品与 Immutable zkEVM 需要分别判断。[StarkWare 验证器](https://github.com/starkware-libs/starkex-contracts/blob/f3b250690c5d927a6e398e9c1735d9193a643034/evm-verifier/README.md) · [paradex](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/paradex/paradex.ts) · [edgex](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/edgex/edgex.ts)
- **Immutable zkEVM、Manta Pacific、Ink、Zircuit。** Immutable zkEVM 配置未登记结算证明系统；Manta Pacific 与 Ink 属 OP Stack，当前所查配置不足以确认 BN254 输出路径。Zircuit 的现行配置也未登记有效性证明系统。以上均未计入主表。[immutablezkevm](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/immutablezkevm/immutablezkevm.ts) · [mantapacific](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/mantapacific/mantapacific.ts) · [ink](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/ink/ink.ts) · [zircuit](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zircuit/zircuit.ts)
- **ZKSwap v1/v2、Treasure。** 前两个版本 2023-02 归档，v2 标注 PLONK；未确认具体曲线、SRS 与旧版提款条件。Treasure 在 2025-07 归档，虽使用 ZK Stack 模板，尚缺其专用 VK 或明确的 Boojum 项目映射。[zkswap](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkswap/zkswap.ts) · [zkswap2](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkswap2/zkswap2.ts) · [treasure](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/treasure/treasure.ts)
- **运行与退出。** 报告使用项目源代码、证明目录以及按提交固定的部署配置。停网链剩余余额、当前可执行的专用退出流程、共享验证器在每条链上实际选中的电路版本，仍需读取相应部署的最新状态；归档日期不能替代余额核验。


## 按新结构补充

复核日期 2026-12-09。状态“未核实”和“共用组件”为证据标记，不能直接作为注册表 status。归档时，旧证明验证、当前资产归属和退场领取分开判断。下文的“初评”表示依据所列范围作出的判断；证据不足处保留未知。[结构 §3–4](../structure.md) · [枚举](../../schema/registry.ts)

### Polygon zkEVM 批次验证

状态：legacy

已核实历史记录：2026-07-03 归档。现存余额与授权分开查证。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/polygonzkevm/polygonzkevm.ts) · [FFLONK 合约](https://github.com/0xPolygonHermez/zkevm-contracts/blob/110bda5a03e70ee7331bc06407a8e79226d3e520/contracts/verifiers/FflonkVerifier_13.sol) · [证明器目录](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkprover/zkprover.ts)

- 损失 历史托管用户，`custody-funds` / `project-custody`。2026-12-09 19:00 UTC，canonical 列 123,943.97 美元；只代表该链的规范桥统计。[canonical 桥统计](https://ethbeat.org/api/scaling/tvs/polygonzkevm?range=7d) 用户尚未领回的全部负债、逐币种可领取额未核实。
- 验证 历史检查 `proof`，角色 `sole-gate`（按历史用途初评）。L1 对批次状态根及其派生提款的完整性保证下降。具体历史终端地址未核实。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/polygonzkevm/discovered.json)
- 提交者 `unknown`。旧批次配置与退场后仍可使用的权限尚未逐一对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/polygonzkevm/discovered.json)
- 防线 专用认领以最终状态办理。无法由旧批次证明的存在推断认领流程的授权与强制等待期。 [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/polygonzkevm/polygonzkevm.ts) · [FFLONK 合约](https://github.com/0xPolygonHermez/zkevm-contracts/blob/110bda5a03e70ee7331bc06407a8e79226d3e520/contracts/verifiers/FflonkVerifier_13.sol) · [证明器目录](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkprover/zkprover.ts)
- 升级 未知。检查项目治理描述与部署清单，历史角色、当前可升级对象、正常及紧急时延未形成完整对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/polygonzkevm/discovered.json)
- 迁移与共用 已核实历史证明目录：Polygon zkProver → snarkjs FFLONK；Polygon zkEVM 设置。退场不自动构成 `completed`；现网曲线替换阶段未知。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/polygonzkevm/polygonzkevm.ts) · [FFLONK 合约](https://github.com/0xPolygonHermez/zkevm-contracts/blob/110bda5a03e70ee7331bc06407a8e79226d3e520/contracts/verifiers/FflonkVerifier_13.sol) · [证明器目录](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkprover/zkprover.ts)
- 初评 未核实。现行领取或退场权限与旧证明的关系尚不够确定；不把归档余额径直归为某一级。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/polygonzkevm/discovered.json)

### Loopring DEX 3.x

状态：legacy

已核实历史记录：2026-06-29 归档。现存余额与授权分开查证。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/loopring/loopring.ts) · [曲线与验证器](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/loopringprover/loopringprover.ts)

- 损失 历史托管用户，`custody-funds` / `project-custody`。2026-12-09 19:00 UTC，canonical 列 2,001.48 美元；只代表该链的规范桥统计。[canonical 桥统计](https://ethbeat.org/api/scaling/tvs/loopring?range=7d) Ethereum 26,595,111，该托管地址抽查 0 ETH, 0 USDC, 0 DAI, 0 USDT。[托管地址](https://etherscan.io/address/0x674bdf20A0F284D710BC40872100128e2d66Bd3f) · [区块](https://etherscan.io/block/26595111) 用户尚未领回的全部负债、逐币种可领取额未核实。
- 验证 历史检查 `proof`，角色 `sole-gate`（按历史用途初评）。L1 对批次状态根及其派生提款的完整性保证下降。配置高度 ethereum 25,501,608；BlockVerifier `eth:0x6150343E0F43A17519c0327c41eDd9eBE88D01ef`。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/loopring/discovered.json)
- 提交者 `unknown`。旧批次配置与退场后仍可使用的权限尚未逐一对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/loopring/discovered.json)
- 防线 已停止新存款，资产返还另行处理；历史证明与现行返还之间的授权关联未知。 [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/loopring/loopring.ts) · [曲线与验证器](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/loopringprover/loopringprover.ts)
- 升级 历史配置记载 LoopringMultisig 可即时升级；退场合约治理未核实。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/loopring/discovered.json)
- 迁移与共用 已核实历史证明目录：EthSnarks Groth16；Powers of Tau + 电路专用第二阶段。退场不自动构成 `completed`；现网曲线替换阶段未知。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/loopring/loopring.ts) · [曲线与验证器](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/loopringprover/loopringprover.ts)
- 初评 未核实。现行领取或退场权限与旧证明的关系尚不够确定；不把归档余额径直归为某一级。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/loopring/discovered.json)

### DeGate Orderbook

状态：legacy

已核实历史记录：2025-06-26 shutdown；早期版本亦已归档。现存余额与授权分开查证。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/degate3/degate3.ts) · [配对方程](https://github.com/degatedev/protocols/blob/5b6ceefffa6b8636fbdbaa22e1680026ffa6e692/packages/loopring_v3/contracts/thirdparty/verifiers/Verifier.sol)

- 损失 历史托管用户，`custody-funds` / `project-custody`。2026-12-09 19:00 UTC，canonical 列 159.15 美元；只代表该链的规范桥统计。[canonical 桥统计](https://ethbeat.org/api/scaling/tvs/degate3?range=7d) Ethereum 26,595,111，该托管地址抽查 9.283412E-7 ETH, 147.900387 USDC, 0 DAI, 10 USDT。[托管地址](https://etherscan.io/address/0x54D7aE423Edb07282645e740C046B9373970a168) · [区块](https://etherscan.io/block/26595111) 用户尚未领回的全部负债、逐币种可领取额未核实。
- 验证 历史检查 `proof`，角色 `sole-gate`（按历史用途初评）。L1 对批次状态根及其派生提款的完整性保证下降。配置高度 ethereum 22,796,394；BlockVerifier `eth:0xE3B7fE3ce0fa54C5AC7F48E7ED9E52dA045bE4d6`。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/degate3/discovered.json)
- 提交者 旧批次路径已冻结；提现旧状态的 Merkle 证明不属于 BN254 批次提交。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/degate3/discovered.json)
- 防线 shutdown 冻结最终状态，余额可按预先确定的状态树退出；冻结独立于 BN254 且在后续提款前已生效。不能按历史批次验证器给现行退出定 direct。 [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/degate3/degate3.ts) · [配对方程](https://github.com/degatedev/protocols/blob/5b6ceefffa6b8636fbdbaa22e1680026ffa6e692/packages/loopring_v3/contracts/thirdparty/verifiers/Verifier.sol)
- 升级 已核实历史配置的 TimeLock1 和 TimeLock2 均为 45 天；冻结以后，哪些升级仍影响既定退出根与是否有紧急通道未知。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/degate3/discovered.json)
- 迁移与共用 已核实历史证明目录：Groth16；Powers of Tau + 自有第二阶段。退场不自动构成 `completed`；现网曲线替换阶段未知。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/degate3/degate3.ts) · [配对方程](https://github.com/degatedev/protocols/blob/5b6ceefffa6b8636fbdbaa22e1680026ffa6e692/packages/loopring_v3/contracts/thirdparty/verifiers/Verifier.sol)
- 初评 未核实。现行领取或退场权限与旧证明的关系尚不够确定；不把归档余额径直归为某一级。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/degate3/discovered.json)

### Hermez v1

状态：legacy

已核实历史记录：2023-03-29 归档。现存余额与授权分开查证。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/hermez/hermez.ts) · [旧验证器](https://github.com/hermeznetwork/contracts/blob/72adae2c0b00eee8da1298ec192756a7daec18d3/contracts/hermez/lib/verifier2048.sol)

- 损失 历史托管用户，`custody-funds` / `project-custody`。2026-12-09 19:00 UTC，canonical 列 214,190.97 美元；只代表该链的规范桥统计。[canonical 桥统计](https://ethbeat.org/api/scaling/tvs/hermez?range=7d) Ethereum 26,595,111，该托管地址抽查 27.776113010622327 ETH, 3682.090945 USDC, 3864.8364506721 DAI, 21908.472108 USDT。[托管地址](https://etherscan.io/address/0xA68D85dF56E733A06443306A095646317B5Fa633) · [区块](https://etherscan.io/block/26595111) 用户尚未领回的全部负债、逐币种可领取额未核实。
- 验证 历史检查 `proof`，角色 `sole-gate`（按历史用途初评）。L1 对批次状态根及其派生提款的完整性保证下降。配置高度 ethereum 24,016,547；Verifier2048 `eth:0x1DC4b451DFcD0e848881eDE8c7A99978F00b1342`；Verifier400 `eth:0x3DAa0B2a994b1BC60dB9e312aD0a8d87a1Bb16D2`；VerifierWithdraw `eth:0x4464A1E499cf5443541da6728871af1D5C4920ca`。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/hermez/discovered.json)
- 提交者 `operator`（历史轮次由拍卖选定）；现存提款路径未知。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/hermez/discovered.json)
- 防线 历史 WithdrawalDelayer 有金额门槛，达到门槛的提款才触发延迟，紧急模式由治理处理；独立＝是、仅在受覆盖提款的损失前生效。Ethereum 24,016,547 的 WithdrawalDelayer 参数是 3,600 秒；12 月是否仍沿用该配置以及对应金额门槛未知。 [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/hermez/hermez.ts) · [旧验证器](https://github.com/hermeznetwork/contracts/blob/72adae2c0b00eee8da1298ec192756a7daec18d3/contracts/hermez/lib/verifier2048.sol)
- 升级 已核实历史 HermezGovernance 受 7 天 Timelock 约束；紧急权限能否更改退场提款的验证条件未知。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/hermez/discovered.json)
- 迁移与共用 已核实历史证明目录：Groth16；固定电路 VK，ceremony 批次未核。退场不自动构成 `completed`；现网曲线替换阶段未知。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/hermez/hermez.ts) · [旧验证器](https://github.com/hermeznetwork/contracts/blob/72adae2c0b00eee8da1298ec192756a7daec18d3/contracts/hermez/lib/verifier2048.sol)
- 初评 未核实。现行领取或退场权限与旧证明的关系尚不够确定；不把归档余额径直归为某一级。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/hermez/discovered.json)

### ZKsync Lite

状态：legacy

已核实历史记录：2026-05-05 停止出块。现存余额与授权分开查证。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zksync/zksync.ts) · [验证器目录](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zksyncprover/zksyncprover.ts)

- 损失 历史托管用户，`custody-funds` / `project-custody`。Ethereum 26,595,111，该托管地址抽查 0 ETH, 0 USDC, 0 DAI, 0.038 USDT。[托管地址](https://etherscan.io/address/0xaBEA9132b05A70803a4E85094fD0e1800777fBEF) · [区块](https://etherscan.io/block/26595111) 用户尚未领回的全部负债、逐币种可领取额未核实。
- 验证 历史检查 `proof`，角色 `sole-gate`（按历史用途初评）。L1 对批次状态根及其派生提款的完整性保证下降。配置高度 ethereum 25,595,172；Verifier `eth:0x5290E9582B4FB706EaDf87BB1c129e897e04d06D`。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zksync/discovered.json)
- 提交者 `unknown`。旧批次配置与退场后仍可使用的权限尚未逐一对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zksync/discovered.json)
- 防线 退场用 claim root，历史批次证明与专用领取需分别认定。 [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zksync/zksync.ts) · [验证器目录](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zksyncprover/zksyncprover.ts)
- 升级 历史常规升级有延迟，Security Council 可将其缩至 0；当前领取流程的治理未核实。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zksync/discovered.json)
- 迁移与共用 已核实历史证明目录：Matter Labs PLONK；Aztec Ignition。退场不自动构成 `completed`；现网曲线替换阶段未知。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zksync/zksync.ts) · [验证器目录](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zksyncprover/zksyncprover.ts)
- 初评 未核实。现行领取或退场权限与旧证明的关系尚不够确定；不把归档余额径直归为某一级。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zksync/discovered.json)

### Aztec Connect

状态：未核实

已核实历史记录：2023-10 归档。现存余额与授权分开查证。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/aztecconnect/aztecconnect.ts)

- 损失 历史托管用户，`custody-funds` / `project-custody`。Ethereum 26,595,111，该托管地址抽查 0 ETH, 0 USDC, 0 DAI, 0 USDT，wstETH 为 0。[托管地址](https://etherscan.io/address/0xFF1F2B4ADb9dF6FC8eAFecDcbF96A2B351680455) · [区块](https://etherscan.io/block/26595111) 用户尚未领回的全部负债、逐币种可领取额未核实。
- 验证 历史检查 `proof`，角色 `sole-gate`（按历史用途初评）。L1 对批次状态根及其派生提款的完整性保证下降。配置高度 ethereum 21,041,827；Verifier28x32 `eth:0xb7baA1420f88b7758E341c93463426A2b7651CFB`。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/aztecconnect/discovered.json)
- 提交者 `anyone`，官方明确退场后可自行发布区块。 [官方退场说明](https://docs.aztec.network/aztec_connect_sunset) [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/aztecconnect/discovered.json)
- 防线 已核实终止官方运营、停止存款及放弃 Rollup 合约所有权；独立的事前支出约束未知。 [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/aztecconnect/aztecconnect.ts)
- 升级 `immutable` 就已放弃所有权的 Rollup 合约而言；退出工具无独立升级此合约的权限。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/aztecconnect/discovered.json)
- 迁移与共用 已核实历史证明目录：Barretenberg PLONK；具体版本的 SRS 未复核。退场不自动构成 `completed`；现网曲线替换阶段未知。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/aztecconnect/aztecconnect.ts)
- 初评 未核实。现行领取或退场权限与旧证明的关系尚不够确定；不把归档余额径直归为某一级。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/aztecconnect/discovered.json)

### INTMAX2 旧版提款

状态：legacy

已核实历史记录：旧版提款已停。现存余额与授权分开查证。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/intmax/intmax.ts) · [证明目录](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/intmaxprover/intmaxprover.ts) · [项目源码](https://github.com/InternetMaximalism/intmax2-zkp)

- 损失 历史托管用户，`custody-funds` / `project-custody`。2026-12-09 19:00 UTC，canonical 列 65,900.15 美元；只代表该链的规范桥统计。[canonical 桥统计](https://ethbeat.org/api/scaling/tvs/intmax?range=7d) Ethereum 26,595,111，该托管地址抽查 43.243620293232168871 ETH, 381.758402 USDC, 0 DAI, 106.005817 USDT。[托管地址](https://etherscan.io/address/0xF65e73aAc9182e353600a916a6c7681F810f79C3) · [区块](https://etherscan.io/block/26595111) 用户尚未领回的全部负债、逐币种可领取额未核实。
- 验证 历史检查 `proof`，角色 `sole-gate`（按历史用途初评）。提款凭证和 L1 流动性账本之间的保证下降。配置高度 ethereum 25,796,469, scroll 34,702,306；PlonkVerifier `scr:0x1d38545a33740Ab3480d9035bB3126914404423d`。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/intmax/discovered.json)
- 提交者 `unknown`。旧批次配置与退场后仍可使用的权限尚未逐一对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/intmax/discovered.json)
- 防线 旧提款已暂停；历史证明部署在 Scroll，Ethereum Liquidity 托管余额不能直接算给旧提款电路。 [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/intmax/intmax.ts) · [证明目录](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/intmaxprover/intmaxprover.ts) · [项目源码](https://github.com/InternetMaximalism/intmax2-zkp)
- 升级 未知。检查项目治理描述与部署清单，历史角色、当前可升级对象、正常及紧急时延未形成完整对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/intmax/discovered.json)
- 迁移与共用 已核实历史证明目录：Plonky2 → gnark PLONK；Aztec Ignition。退场不自动构成 `completed`；现网曲线替换阶段未知。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/intmax/intmax.ts) · [证明目录](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/intmaxprover/intmaxprover.ts) · [项目源码](https://github.com/InternetMaximalism/intmax2-zkp)
- 初评 未核实。现行领取或退场权限与旧证明的关系尚不够确定；不把归档余额径直归为某一级。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/intmax/discovered.json)

### Agglayer pessimistic proof

状态：共用组件

已核实 Katana 的 Ethereum 26,593,586 使用此结算路径；按下游计量。Ethereum **26,593,586** 的 VerifyPessimisticStateTransition 对应 rollupID 20；由 Manager 的 rollupAddressToID 确认归属。调用树直接到 SP1 PLONK v6.1.0 并执行 BN254 配对。[交易](https://etherscan.io/tx/0x2a45620adf9f188001ec52c4234b38324b93573f84d22bcb9d36f26ecf0742c8) · [调用记录](https://eth.blockscout.com/api/v2/transactions/0x2a45620adf9f188001ec52c4234b38324b93573f84d22bcb9d36f26ecf0742c8/raw-trace)

### Katana 执行与桥记账

状态：live

- 已核实主网 Ethereum **26,593,586** 的 VerifyPessimisticStateTransition 对应 rollupID 20；由 Manager 的 rollupAddressToID 确认归属。调用树直接到 SP1 PLONK v6.1.0 并执行 BN254 配对。[交易](https://etherscan.io/tx/0x2a45620adf9f188001ec52c4234b38324b93573f84d22bcb9d36f26ecf0742c8) · [调用记录](https://eth.blockscout.com/api/v2/transactions/0x2a45620adf9f188001ec52c4234b38324b93573f84d22bcb9d36f26ecf0742c8/raw-trace)
- 损失 `custody-funds`，`project-custody`，规范桥存款人。2026-12-09 19:00 UTC，canonical 列 25,165,792.97 美元；只代表该链的规范桥统计。[canonical 桥统计](https://ethbeat.org/api/scaling/tvs/katana?range=7d) 用户尚未领回的全部负债、逐币种可领取额未核实。
- 验证 `evm-contract`，Ethereum 检查 `proof`；普通批次属于 `sole-gate`（仅在已观察到的有效性路径范围内）。 Manager 历史部署及 SP1 终端可从上方交易调用树复核。 [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/katana/katana.ts) · [SP1 Turbo](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/sp1turbo/sp1turbo.ts)
- 提交与防线 已核实 `allowlist`。Katana 的可信 proposer 提交状态，Agglayer Manager 限定可信聚合者；`permissioned-prover` 独立于 BN254，状态确认前生效。批次证明单独计作 `sole-gate`。初评 `guarded`。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/katana/katana.ts)
- 升级 普通升级有 timelock；Security Council 可取消等待，当前验证依赖的全部普通时长未核实。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/katana/katana.ts)
- 共用 SP1 PLONK v6.1.0，与 Taiko 和 Mantle 实测同版；SRS 见 SP1 组件。 [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/katana/katana.ts) · [SP1 Turbo](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/sp1turbo/sp1turbo.ts)
- 迁移 本链替换阶段未知。上游新证明公告与已启用的版本分别见本篇主网复核；首个强制新曲线的批次未知。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/katana/katana.ts)

### X Layer 挑战裁决

状态：未核实

已核实主网部署与路由；BN254 裁决的成功消费交易未知。Ethereum **26,593,662** 确认工厂的类型 42 映射至 OP Succinct 争议实现，sp1Verifier() 指向公共 Groth16 网关。**26,593,453** 的一笔交易调用了争议实现，但调用树未进入公共证明网关，不能认定该笔使用了某条曲线。[交易](https://etherscan.io/tx/0xd60b33b9f672a8b95cbe05c65f21e8ae0aad07989dcab32bbab478f356a4524f) · [调用记录](https://eth.blockscout.com/api/v2/transactions/0xd60b33b9f672a8b95cbe05c65f21e8ae0aad07989dcab32bbab478f356a4524f/raw-trace) · [部署索引](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/xlayer/discovered.json) [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/xlayer/xlayer.ts)

### Morph 争议验证

状态：未核实

已核实主网部署与路由；BN254 裁决的成功消费交易未知。Ethereum **26,593,662** 读取版本 2，返回起始 L2 批次 **64,600**；该验证器的 VERIFIER_HASH 与 SP1 v6.1.0 PLONK 相同。未取得实际裁决交易。[版本路由](https://etherscan.io/address/0x5d1584c27b4aD233283c6da1ca1B825d6f220EC1#readContract) · [部署索引](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/morph/discovered.json) [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/morph/morph.ts) · [SP1 证明目录](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/sp1hypercube/sp1hypercube.ts)

### Kroma 旧争议证明

状态：legacy

已核实历史记录：2025-07 归档。现存余额与授权分开查证。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/kroma/kroma.ts)

- 损失 历史托管用户，`custody-funds` / `project-custody`。Ethereum 26,595,111，该托管地址抽查 0.840977259367606088 ETH, 0 USDC, 0 DAI, 0 USDT。[托管地址](https://etherscan.io/address/0x31F648572b67e60Ec6eb8E197E1848CC5F5558de) · [区块](https://etherscan.io/block/26595111) 用户尚未领回的全部负债、逐币种可领取额未核实。
- 验证 历史检查 `proof`，角色 `dispute-only`（按历史用途初评）。历史争议裁决可靠性下降。配置高度 ethereum 22,924,020；ZKProofVerifier `eth:0x005DDC466C804c79adB079c120347dDE48132105`；SP1VerifierGateway `eth:0x3B6041173B80E77f038f3F2C0f9744f04837185e`；ZkVerifier `eth:0x6deb6a630D7b486c1C08d4016AEe3835a2F52Fa7`。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/kroma/discovered.json)
- 提交者 `unknown`。旧批次配置与退场后仍可使用的权限尚未逐一对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/kroma/discovered.json)
- 防线 历史 Security Council 可干预；正常的挑战机制归入 challenger，单靠重新验证同一证明不满足独立性。 [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/kroma/kroma.ts)
- 升级 未知。检查项目治理描述与部署清单，历史角色、当前可升级对象、正常及紧急时延未形成完整对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/kroma/discovered.json)
- 迁移与共用 已核实历史证明目录：历史 Scroll zkEVM / SP1 路线；SRS 未核。退场不自动构成 `completed`；现网曲线替换阶段未知。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/kroma/kroma.ts)
- 初评 未核实。现行领取或退场权限与旧证明的关系尚不够确定；不把归档余额径直归为某一级。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/kroma/discovered.json)

### ZKFair Validium 验证器

状态：未核实

已核实 Validium 代码与目录；当前代币释放另有授权，未取得现行直接消费该证明的交易。 [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkfair/zkfair.ts)

### Astar zkEVM 历史证明

状态：未核实

已核实历史记录：2025-04 归档。现存余额与授权分开查证。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/astarzkevm/astarzkevm.ts) · [zkProver 历史使用者](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkprover/zkprover.ts)

- 损失 历史托管用户，`custody-funds` / `project-custody`。未知。检查了项目固定部署清单及 ETHBEAT TVS 接口，未取得可归属于该版本的余额。[canonical 桥统计](https://ethbeat.org/api/scaling/tvs/astarzkevm?range=7d)
- 验证 历史检查 `proof`，角色 `sole-gate`（按历史用途初评）。适用于目录所列历史版本的批次或退出根。配置高度 ethereum 23,726,378；Verifier `eth:0x0775e11309d75aA6b0967917fB0213C5673eDf81`。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/astarzkevm/discovered.json)
- 提交者 `unknown`。旧批次配置与退场后仍可使用的权限尚未逐一对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/astarzkevm/discovered.json)
- 防线 历史 DAC、提交权限和退出安排按链配置；独立有效性复核未确认。独立性、在损失之前生效、时长与可触发主体均未核实。 [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/astarzkevm/astarzkevm.ts) · [zkProver 历史使用者](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkprover/zkprover.ts)
- 升级 未知。检查项目治理描述与部署清单，历史角色、当前可升级对象、正常及紧急时延未形成完整对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/astarzkevm/discovered.json)
- 迁移与共用 已核实历史证明目录：Polygon zkProver → snarkjs FFLONK；Polygon zkEVM 设置。退场不自动构成 `completed`；现网曲线替换阶段未知。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/astarzkevm/astarzkevm.ts) · [zkProver 历史使用者](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkprover/zkprover.ts)
- 初评 未核实。现行领取或退场权限与旧证明的关系尚不够确定；不把归档余额径直归为某一级。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/astarzkevm/discovered.json)

### GPT Protocol 历史证明

状态：未核实

已核实历史记录：2025-01 归档。现存余额与授权分开查证。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/gpt/gpt.ts) · [zkProver 历史使用者](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkprover/zkprover.ts)

- 损失 历史托管用户，`custody-funds` / `project-custody`。未知。检查了项目固定部署清单及 ETHBEAT TVS 接口，未取得可归属于该版本的余额。[canonical 桥统计](https://ethbeat.org/api/scaling/tvs/gpt?range=7d)
- 验证 历史检查 `proof`，角色 `sole-gate`（按历史用途初评）。适用于目录所列历史版本的批次或退出根。配置高度 ethereum 23,726,375；Verifier `eth:0x0775e11309d75aA6b0967917fB0213C5673eDf81`。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/gpt/discovered.json)
- 提交者 `unknown`。旧批次配置与退场后仍可使用的权限尚未逐一对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/gpt/discovered.json)
- 防线 历史 DAC、提交权限和退出安排按链配置；独立有效性复核未确认。独立性、在损失之前生效、时长与可触发主体均未核实。 [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/gpt/gpt.ts) · [zkProver 历史使用者](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkprover/zkprover.ts)
- 升级 未知。检查项目治理描述与部署清单，历史角色、当前可升级对象、正常及紧急时延未形成完整对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/gpt/discovered.json)
- 迁移与共用 已核实历史证明目录：Polygon zkProver → snarkjs FFLONK；Polygon zkEVM 设置。退场不自动构成 `completed`；现网曲线替换阶段未知。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/gpt/gpt.ts) · [zkProver 历史使用者](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkprover/zkprover.ts)
- 初评 未核实。现行领取或退场权限与旧证明的关系尚不够确定；不把归档余额径直归为某一级。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/gpt/discovered.json)

### Witness Chain 历史证明

状态：未核实

已核实历史记录：2025-01 归档。现存余额与授权分开查证。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/witness/witness.ts) · [zkProver 历史使用者](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkprover/zkprover.ts)

- 损失 历史托管用户，`custody-funds` / `project-custody`。未知。检查了项目固定部署清单及 ETHBEAT TVS 接口，未取得可归属于该版本的余额。[canonical 桥统计](https://ethbeat.org/api/scaling/tvs/witness?range=7d)
- 验证 历史检查 `proof`，角色 `sole-gate`（按历史用途初评）。适用于目录所列历史版本的批次或退出根。配置高度 ethereum 23,726,377；Verifier `eth:0x0775e11309d75aA6b0967917fB0213C5673eDf81`。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/witness/discovered.json)
- 提交者 `unknown`。旧批次配置与退场后仍可使用的权限尚未逐一对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/witness/discovered.json)
- 防线 历史 DAC、提交权限和退出安排按链配置；独立有效性复核未确认。独立性、在损失之前生效、时长与可触发主体均未核实。 [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/witness/witness.ts) · [zkProver 历史使用者](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkprover/zkprover.ts)
- 升级 未知。检查项目治理描述与部署清单，历史角色、当前可升级对象、正常及紧急时延未形成完整对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/witness/discovered.json)
- 迁移与共用 已核实历史证明目录：Polygon zkProver → snarkjs FFLONK；Polygon zkEVM 设置。退场不自动构成 `completed`；现网曲线替换阶段未知。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/witness/witness.ts) · [zkProver 历史使用者](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkprover/zkprover.ts)
- 初评 未核实。现行领取或退场权限与旧证明的关系尚不够确定；不把归档余额径直归为某一级。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/witness/discovered.json)

### Wirex Pay 历史证明

状态：未核实

已核实历史记录：2026-10 归档。现存余额与授权分开查证。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/wirex/wirex.ts) · [zkProver 历史使用者](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkprover/zkprover.ts)

- 损失 历史托管用户，`custody-funds` / `project-custody`。未知。检查了项目固定部署清单及 ETHBEAT TVS 接口，未取得可归属于该版本的余额。[canonical 桥统计](https://ethbeat.org/api/scaling/tvs/wirex?range=7d)
- 验证 历史检查 `proof`，角色 `sole-gate`（按历史用途初评）。适用于目录所列历史版本的批次或退出根。配置高度 ethereum 25,830,960；Verifier `eth:0x0775e11309d75aA6b0967917fB0213C5673eDf81`。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/wirex/discovered.json)
- 提交者 `unknown`。旧批次配置与退场后仍可使用的权限尚未逐一对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/wirex/discovered.json)
- 防线 历史 DAC、提交权限和退出安排按链配置；独立有效性复核未确认。独立性、在损失之前生效、时长与可触发主体均未核实。 [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/wirex/wirex.ts) · [zkProver 历史使用者](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkprover/zkprover.ts)
- 升级 未知。检查项目治理描述与部署清单，历史角色、当前可升级对象、正常及紧急时延未形成完整对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/wirex/discovered.json)
- 迁移与共用 已核实历史证明目录：Polygon zkProver → snarkjs FFLONK；Polygon zkEVM 设置。退场不自动构成 `completed`；现网曲线替换阶段未知。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/wirex/wirex.ts) · [zkProver 历史使用者](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkprover/zkprover.ts)
- 初评 未核实。现行领取或退场权限与旧证明的关系尚不够确定；不把归档余额径直归为某一级。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/wirex/discovered.json)

### Ternoa 历史证明

状态：legacy

已核实历史记录：2026-07 归档。现存余额与授权分开查证。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/ternoa/ternoa.ts) · [zkProver 历史使用者](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkprover/zkprover.ts)

- 损失 历史托管用户，`custody-funds` / `project-custody`。2026-12-09 19:00 UTC，canonical 列 22,147.81 美元；只代表该链的规范桥统计。[canonical 桥统计](https://ethbeat.org/api/scaling/tvs/ternoa?range=7d) 用户尚未领回的全部负债、逐币种可领取额未核实。
- 验证 历史检查 `proof`，角色 `sole-gate`（按历史用途初评）。适用于目录所列历史版本的批次或退出根。配置高度 ethereum 24,268,056；Verifier `eth:0x9B9671dB83CfcB4508bF361942488C5cA2b1286D`。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/ternoa/discovered.json)
- 提交者 `unknown`。旧批次配置与退场后仍可使用的权限尚未逐一对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/ternoa/discovered.json)
- 防线 历史 DAC、提交权限和退出安排按链配置；独立有效性复核未确认。独立性、在损失之前生效、时长与可触发主体均未核实。 [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/ternoa/ternoa.ts) · [zkProver 历史使用者](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkprover/zkprover.ts)
- 升级 未知。检查项目治理描述与部署清单，历史角色、当前可升级对象、正常及紧急时延未形成完整对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/ternoa/discovered.json)
- 迁移与共用 已核实历史证明目录：Polygon zkProver → snarkjs FFLONK；Polygon zkEVM 设置。退场不自动构成 `completed`；现网曲线替换阶段未知。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/ternoa/ternoa.ts) · [zkProver 历史使用者](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkprover/zkprover.ts)
- 初评 未核实。现行领取或退场权限与旧证明的关系尚不够确定；不把归档余额径直归为某一级。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/ternoa/discovered.json)

### Silicon 历史证明

状态：未核实

已核实历史记录：已迁至 pessimistic proofs，2026-11 归档，计划 12-31 关网。现存余额与授权分开查证。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/silicon/silicon.ts) · [zkProver 历史使用者](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkprover/zkprover.ts)

- 损失 历史托管用户，`custody-funds` / `project-custody`。未知。检查了项目固定部署清单及 ETHBEAT TVS 接口，未取得可归属于该版本的余额。[canonical 桥统计](https://ethbeat.org/api/scaling/tvs/silicon?range=7d)
- 验证 历史检查 `proof`，角色 `sole-gate`（按历史用途初评）。适用于目录所列历史版本的批次或退出根。具体历史终端地址未核实。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/silicon/discovered.json)
- 提交者 `unknown`。旧批次配置与退场后仍可使用的权限尚未逐一对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/silicon/discovered.json)
- 防线 历史 DAC、提交权限和退出安排按链配置；独立有效性复核未确认。独立性、在损失之前生效、时长与可触发主体均未核实。 [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/silicon/silicon.ts) · [zkProver 历史使用者](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkprover/zkprover.ts)
- 升级 未知。检查项目治理描述与部署清单，历史角色、当前可升级对象、正常及紧急时延未形成完整对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/silicon/discovered.json)
- 迁移与共用 已核实历史证明目录：Polygon zkProver → snarkjs FFLONK；Polygon zkEVM 设置。退场不自动构成 `completed`；现网曲线替换阶段未知。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/silicon/silicon.ts) · [zkProver 历史使用者](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkprover/zkprover.ts)
- 初评 未核实。现行领取或退场权限与旧证明的关系尚不够确定；不把归档余额径直归为某一级。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/silicon/discovered.json)

### Pentagon Chain 历史证明

状态：legacy

已核实历史记录：FFLONK 历史期间结束；目录现标多签验证。现存余额与授权分开查证。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/penchain/penchain.ts) · [zkProver 历史使用者](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkprover/zkprover.ts)

- 损失 历史托管用户，`custody-funds` / `project-custody`。2026-12-09 19:00 UTC，canonical 列 1,903,238.11 美元；只代表该链的规范桥统计。[canonical 桥统计](https://ethbeat.org/api/scaling/tvs/penchain?range=7d) 用户尚未领回的全部负债、逐币种可领取额未核实。
- 验证 历史检查 `proof`，角色 `sole-gate`（按历史用途初评）。适用于目录所列历史版本的批次或退出根。具体历史终端地址未核实。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/penchain/discovered.json)
- 提交者 `unknown`。旧批次配置与退场后仍可使用的权限尚未逐一对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/penchain/discovered.json)
- 防线 历史 DAC、提交权限和退出安排按链配置；独立有效性复核未确认。独立性、在损失之前生效、时长与可触发主体均未核实。 [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/penchain/penchain.ts) · [zkProver 历史使用者](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkprover/zkprover.ts)
- 升级 未知。检查项目治理描述与部署清单，历史角色、当前可升级对象、正常及紧急时延未形成完整对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/penchain/discovered.json)
- 迁移与共用 已核实历史证明目录：Polygon zkProver → snarkjs FFLONK；Polygon zkEVM 设置。退场不自动构成 `completed`；现网曲线替换阶段未知。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/penchain/penchain.ts) · [zkProver 历史使用者](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkprover/zkprover.ts)
- 初评 未核实。现行领取或退场权限与旧证明的关系尚不够确定；不把归档余额径直归为某一级。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/penchain/discovered.json)

### Abstract 批次验证

状态：live

- 已核实主网 94,872，Ethereum **26,592,411**；[EraVerifierFflonk](https://eth.blockscout.com/address/0x870c0a2bd4f253dd867b2239a0d8d86f87d64128?tab=contract)，源码含 BN254 参数。[交易](https://etherscan.io/tx/0x50b832c3ec4c07cf2b3efa5532d6178eb12315d33a2d2c0833f7687f114ad36b) · [调用记录](https://eth.blockscout.com/api/v2/transactions/0x50b832c3ec4c07cf2b3efa5532d6178eb12315d33a2d2c0833f7687f114ad36b/raw-trace)
- 损失 `custody-funds`，`project-custody`，规范桥存款人。2026-12-09 19:00 UTC，canonical 列 6,619,695.31 美元；只代表该链的规范桥统计。[canonical 桥统计](https://ethbeat.org/api/scaling/tvs/abstract?range=7d) 用户尚未领回的全部负债、逐币种可领取额未核实。
- 验证 `evm-contract`，Ethereum 检查 `proof`；普通批次属于 `sole-gate`（仅在已观察到的有效性路径范围内）。 [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/abstract/abstract.ts) · [Boojum 项目映射](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts)
- 提交与防线 已核实快照，Ethereum 26,405,636 的 Diamond 配置 1 个 validators；`allowlist`、`permissioned-prover`，签名地址权限独立于 BN254、在普通批次接受前生效。初评 `guarded` 限此批次路径。ValidatorTimelock 的逐链执行延迟为 1d，暂停窗口及具体触发方未复核，延时单独不计防线。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/abstract/discovered.json)
- 升级 该快照的 Diamond.getAdmin 指向 ChainAdmin；各链还共用 ChainTypeManager。未核实从该管理员到最终治理主体的全部权限、普通等待期和紧急通道。执行批次的延时不能代填升级延时。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/abstract/discovered.json)
- 共用 此交易的 Boojum 外层与 ZKsync Era 的版本关系见本篇主网复核；验证目录标注 Aztec Ignition。 [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/abstract/abstract.ts) · [Boojum 项目映射](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts)
- 迁移 本链替换阶段未知。上游新证明公告与已启用的版本分别见本篇主网复核；首个强制新曲线的批次未知。[Prime 公告](https://www.zksync.io/blog/beyond-bn254-airbender-prime)

### GRVT 批次验证

状态：live

- 已核实主网 BlocksVerification 事件，Ethereum **26,593,648**；[EraVerifierPlonk](https://eth.blockscout.com/address/0x71ef07eb0bafe5342f7d9513fe7a544dc90b8001?tab=contract)，源码含 BN254 参数。[交易](https://etherscan.io/tx/0x4129f56925d12171d83ac8d6dc94c6601381e790d52b5d950732d4bb1766b711) · [调用记录](https://eth.blockscout.com/api/v2/transactions/0x4129f56925d12171d83ac8d6dc94c6601381e790d52b5d950732d4bb1766b711/raw-trace)
- 损失 `custody-funds`，`project-custody`，规范桥存款人。未知。检查了项目固定部署清单及 ETHBEAT TVS 接口，未取得可归属于该版本的余额。[canonical 桥统计](https://ethbeat.org/api/scaling/tvs/grvt?range=7d)
- 验证 `evm-contract`，Ethereum 检查 `proof`；普通批次属于 `sole-gate`（仅在已观察到的有效性路径范围内）。 [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/grvt/grvt.ts) · [Boojum 项目映射](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts)
- 提交与防线 已核实快照，Ethereum 26,499,017 的 Diamond 配置 1 个 validators；`allowlist`、`permissioned-prover`，签名地址权限独立于 BN254、在普通批次接受前生效。初评 `guarded` 限此批次路径。ValidatorTimelock 的逐链执行延迟为 3h，暂停窗口及具体触发方未复核，延时单独不计防线。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/grvt/discovered.json)
- 升级 该快照的 Diamond.getAdmin 指向 GrvtZkEvmAdmin；各链还共用 ChainTypeManager。未核实从该管理员到最终治理主体的全部权限、普通等待期和紧急通道。执行批次的延时不能代填升级延时。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/grvt/discovered.json)
- 共用 此交易的 Boojum 外层与 ZKsync Era 的版本关系见本篇主网复核；验证目录标注 Aztec Ignition。 [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/grvt/grvt.ts) · [Boojum 项目映射](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts)
- 迁移 本链替换阶段未知。上游新证明公告与已启用的版本分别见本篇主网复核；首个强制新曲线的批次未知。[Prime 公告](https://www.zksync.io/blog/beyond-bn254-airbender-prime)

### Lens 批次验证

状态：live

- 已核实主网 9,412，Ethereum **26,593,457**；[EraVerifierFflonk](https://eth.blockscout.com/address/0x870c0a2bd4f253dd867b2239a0d8d86f87d64128?tab=contract)，源码含 BN254 参数。[交易](https://etherscan.io/tx/0xfb3ff6223ea79c63e51dacebeed2cf888cd204b8742a514ac008e13fe607514c) · [调用记录](https://eth.blockscout.com/api/v2/transactions/0xfb3ff6223ea79c63e51dacebeed2cf888cd204b8742a514ac008e13fe607514c/raw-trace)
- 损失 `custody-funds`，`project-custody`，规范桥存款人。2026-12-09 19:00 UTC，canonical 列 295,024.07 美元；只代表该链的规范桥统计。[canonical 桥统计](https://ethbeat.org/api/scaling/tvs/lens?range=7d) 用户尚未领回的全部负债、逐币种可领取额未核实。
- 验证 `evm-contract`，Ethereum 检查 `proof`；普通批次属于 `sole-gate`（仅在已观察到的有效性路径范围内）。 [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/lens/lens.ts) · [Boojum 项目映射](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts)
- 提交与防线 已核实快照，Ethereum 26,526,856 的 Diamond 配置 2 个 validators；`allowlist`、`permissioned-prover`，签名地址权限独立于 BN254、在普通批次接受前生效。初评 `guarded` 限此批次路径。ValidatorTimelock 的逐链执行延迟为 1d，暂停窗口及具体触发方未复核，延时单独不计防线。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/lens/discovered.json)
- 升级 该快照的 Diamond.getAdmin 指向 LensZkEvmAdmin；各链还共用 ChainTypeManager。未核实从该管理员到最终治理主体的全部权限、普通等待期和紧急通道。执行批次的延时不能代填升级延时。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/lens/discovered.json)
- 共用 此交易的 Boojum 外层与 ZKsync Era 的版本关系见本篇主网复核；验证目录标注 Aztec Ignition。 [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/lens/lens.ts) · [Boojum 项目映射](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts)
- 迁移 本链替换阶段未知。上游新证明公告与已启用的版本分别见本篇主网复核；首个强制新曲线的批次未知。[Prime 公告](https://www.zksync.io/blog/beyond-bn254-airbender-prime)

### Sophon 批次验证

状态：legacy

已核实历史记录：2026-11-30 停网。现存余额与授权分开查证。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/sophon/sophon.ts) · [Boojum 项目映射](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts)

- 损失 历史托管用户，`custody-funds` / `project-custody`。2026-12-09 19:00 UTC，canonical 列 86,329.47 美元；只代表该链的规范桥统计。[canonical 桥统计](https://ethbeat.org/api/scaling/tvs/sophon?range=7d) 用户尚未领回的全部负债、逐币种可领取额未核实。
- 验证 历史检查 `proof`，角色 `sole-gate`（按历史用途初评）。L1 对批次状态根及其派生提款的完整性保证下降。配置高度 ethereum 26,549,011；EraDualVerifier_v33 `eth:0x5D5d33B16D9e79d9d9b8196ec760e70a31A44711`。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/sophon/discovered.json)
- 提交者 `unknown`。旧批次配置与退场后仍可使用的权限尚未逐一对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/sophon/discovered.json)
- 防线 配置在 Ethereum 26,543,095 记录撤销 validator 角色；最后一次提交为 26,528,732。 [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/sophon/sophon.ts) · [Boojum 项目映射](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts)
- 升级 未知。检查项目治理描述与部署清单，历史角色、当前可升级对象、正常及紧急时延未形成完整对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/sophon/discovered.json)
- 迁移与共用 已核实历史证明目录：Boojum → PLONK 或 FFLONK；Aztec Ignition，具体分支待查。退场不自动构成 `completed`；现网曲线替换阶段未知。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/sophon/sophon.ts) · [Boojum 项目映射](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts)
- 初评 未核实。现行领取或退场权限与旧证明的关系尚不够确定；不把归档余额径直归为某一级。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/sophon/discovered.json)

### Cronos zkEVM 批次验证

状态：live

- 已核实主网 1,036，Ethereum **26,591,783**；[EraVerifierFflonk](https://eth.blockscout.com/address/0x870c0a2bd4f253dd867b2239a0d8d86f87d64128?tab=contract)，源码含 BN254 参数。[交易](https://etherscan.io/tx/0xbb1e993f6fa63b7a12faa08dcd7a71bccd38e199dca1340070f3419028366b25) · [调用记录](https://eth.blockscout.com/api/v2/transactions/0xbb1e993f6fa63b7a12faa08dcd7a71bccd38e199dca1340070f3419028366b25/raw-trace)
- 损失 `custody-funds`，`project-custody`，规范桥存款人。2026-12-09 19:00 UTC，canonical 列 6,301,868.07 美元；只代表该链的规范桥统计。[canonical 桥统计](https://ethbeat.org/api/scaling/tvs/cronoszkevm?range=7d) 用户尚未领回的全部负债、逐币种可领取额未核实。
- 验证 `evm-contract`，Ethereum 检查 `proof`；普通批次属于 `sole-gate`（仅在已观察到的有效性路径范围内）。 [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/cronoszkevm/cronoszkevm.ts) · [Boojum 项目映射](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts)
- 提交与防线 已核实快照，Ethereum 26,556,145 的 Diamond 配置 1 个 validators；`allowlist`、`permissioned-prover`，签名地址权限独立于 BN254、在普通批次接受前生效。初评 `guarded` 限此批次路径。ValidatorTimelock 的逐链执行延迟为 1d，暂停窗口及具体触发方未复核，延时单独不计防线。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/cronoszkevm/discovered.json)
- 升级 该快照的 Diamond.getAdmin 指向 CronosZkEVMAdmin；各链还共用 ChainTypeManager。未核实从该管理员到最终治理主体的全部权限、普通等待期和紧急通道。执行批次的延时不能代填升级延时。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/cronoszkevm/discovered.json)
- 共用 此交易的 Boojum 外层与 ZKsync Era 的版本关系见本篇主网复核；验证目录标注 Aztec Ignition。 [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/cronoszkevm/cronoszkevm.ts) · [Boojum 项目映射](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts)
- 迁移 本链替换阶段未知。上游新证明公告与已启用的版本分别见本篇主网复核；首个强制新曲线的批次未知。[Prime 公告](https://www.zksync.io/blog/beyond-bn254-airbender-prime)

### ZERO Network 批次验证

状态：未核实

已核实历史记录：2026-08 归档。现存余额与授权分开查证。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zeronetwork/zeronetwork.ts) · [Boojum 项目映射](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts)

- 损失 历史托管用户，`custody-funds` / `project-custody`。未知。检查了项目固定部署清单及 ETHBEAT TVS 接口，未取得可归属于该版本的余额。[canonical 桥统计](https://ethbeat.org/api/scaling/tvs/zeronetwork?range=7d)
- 验证 历史检查 `proof`，角色 `sole-gate`（按历史用途初评）。L1 对批次状态根及其派生提款的完整性保证下降。配置高度 ethereum 26,334,854；DualVerifier `eth:0x47fC5273145E053A18C0BBF6d88F8d6d573C3d0e`；L1VerifierFflonk `eth:0x9f5C39a2790f38542065E7854b90407371923375`；L1VerifierPlonk `eth:0xd22cA89e8991FCE568456914c616d303e3142395`。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zeronetwork/discovered.json)
- 提交者 `unknown`。旧批次配置与退场后仍可使用的权限尚未逐一对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zeronetwork/discovered.json)
- 防线 需逐链确认验证者权限、延时及升级治理；未证实独立证明。独立性、在损失之前生效、时长与可触发主体均未核实。 [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zeronetwork/zeronetwork.ts) · [Boojum 项目映射](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts)
- 升级 未知。检查项目治理描述与部署清单，历史角色、当前可升级对象、正常及紧急时延未形成完整对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zeronetwork/discovered.json)
- 迁移与共用 已核实历史证明目录：Boojum → PLONK 或 FFLONK；Aztec Ignition，具体分支待查。退场不自动构成 `completed`；现网曲线替换阶段未知。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zeronetwork/zeronetwork.ts) · [Boojum 项目映射](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts)
- 初评 未核实。现行领取或退场权限与旧证明的关系尚不够确定；不把归档余额径直归为某一级。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zeronetwork/discovered.json)

### Wonder 批次验证

状态：未核实

已核实历史记录：2025-11 归档。现存余额与授权分开查证。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/wonder/wonder.ts) · [Boojum 项目映射](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts)

- 损失 历史托管用户，`custody-funds` / `project-custody`。未知。检查了项目固定部署清单及 ETHBEAT TVS 接口，未取得可归属于该版本的余额。[canonical 桥统计](https://ethbeat.org/api/scaling/tvs/wonder?range=7d)
- 验证 历史检查 `proof`，角色 `sole-gate`（按历史用途初评）。L1 对批次状态根及其派生提款的完整性保证下降。配置高度 ethereum 26,334,854；DualVerifier `eth:0x53F5DE9De3B2DA90633a2c74BEb3b9912cdd1579`；L1VerifierPlonk `eth:0x5BAfEF6729228add8775aF4Cecd2E68a51424Ee1`；L1VerifierFflonk `eth:0xD5dBE903F5382B052317D326FA1a7B63710C6a5b`。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/wonder/discovered.json)
- 提交者 `unknown`。旧批次配置与退场后仍可使用的权限尚未逐一对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/wonder/discovered.json)
- 防线 需逐链确认验证者权限、延时及升级治理；未证实独立证明。独立性、在损失之前生效、时长与可触发主体均未核实。 [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/wonder/wonder.ts) · [Boojum 项目映射](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts)
- 升级 未知。检查项目治理描述与部署清单，历史角色、当前可升级对象、正常及紧急时延未形成完整对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/wonder/discovered.json)
- 迁移与共用 已核实历史证明目录：Boojum → PLONK 或 FFLONK；Aztec Ignition，具体分支待查。退场不自动构成 `completed`；现网曲线替换阶段未知。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/wonder/wonder.ts) · [Boojum 项目映射](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts)
- 初评 未核实。现行领取或退场权限与旧证明的关系尚不够确定；不把归档余额径直归为某一级。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/wonder/discovered.json)

### ZKcandy 批次验证

状态：未核实

已核实历史记录：2026-08 归档。现存余额与授权分开查证。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkcandy/zkcandy.ts) · [Boojum 项目映射](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts)

- 损失 历史托管用户，`custody-funds` / `project-custody`。未知。检查了项目固定部署清单及 ETHBEAT TVS 接口，未取得可归属于该版本的余额。[canonical 桥统计](https://ethbeat.org/api/scaling/tvs/zkcandy?range=7d)
- 验证 历史检查 `proof`，角色 `sole-gate`（按历史用途初评）。L1 对批次状态根及其派生提款的完整性保证下降。配置高度 ethereum 26,334,855；DualVerifier `eth:0x47fC5273145E053A18C0BBF6d88F8d6d573C3d0e`；L1VerifierFflonk `eth:0x9f5C39a2790f38542065E7854b90407371923375`；L1VerifierPlonk `eth:0xd22cA89e8991FCE568456914c616d303e3142395`。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkcandy/discovered.json)
- 提交者 `unknown`。旧批次配置与退场后仍可使用的权限尚未逐一对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkcandy/discovered.json)
- 防线 需逐链确认验证者权限、延时及升级治理；未证实独立证明。独立性、在损失之前生效、时长与可触发主体均未核实。 [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkcandy/zkcandy.ts) · [Boojum 项目映射](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts)
- 升级 未知。检查项目治理描述与部署清单，历史角色、当前可升级对象、正常及紧急时延未形成完整对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkcandy/discovered.json)
- 迁移与共用 已核实历史证明目录：Boojum → PLONK 或 FFLONK；Aztec Ignition，具体分支待查。退场不自动构成 `completed`；现网曲线替换阶段未知。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkcandy/zkcandy.ts) · [Boojum 项目映射](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts)
- 初评 未核实。现行领取或退场权限与旧证明的关系尚不够确定；不把归档余额径直归为某一级。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkcandy/discovered.json)

### LaChain 批次验证

状态：未核实

已核实历史记录：2025-10 归档。现存余额与授权分开查证。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/lachain/lachain.ts) · [Boojum 项目映射](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts)

- 损失 历史托管用户，`custody-funds` / `project-custody`。未知。检查了项目固定部署清单及 ETHBEAT TVS 接口，未取得可归属于该版本的余额。[canonical 桥统计](https://ethbeat.org/api/scaling/tvs/lachain?range=7d)
- 验证 历史检查 `proof`，角色 `sole-gate`（按历史用途初评）。L1 对批次状态根及其派生提款的完整性保证下降。配置高度 ethereum 26,334,852；DualVerifier `eth:0x53F5DE9De3B2DA90633a2c74BEb3b9912cdd1579`；L1VerifierPlonk `eth:0x5BAfEF6729228add8775aF4Cecd2E68a51424Ee1`；L1VerifierFflonk `eth:0xD5dBE903F5382B052317D326FA1a7B63710C6a5b`。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/lachain/discovered.json)
- 提交者 `unknown`。旧批次配置与退场后仍可使用的权限尚未逐一对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/lachain/discovered.json)
- 防线 需逐链确认验证者权限、延时及升级治理；未证实独立证明。独立性、在损失之前生效、时长与可触发主体均未核实。 [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/lachain/lachain.ts) · [Boojum 项目映射](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts)
- 升级 未知。检查项目治理描述与部署清单，历史角色、当前可升级对象、正常及紧急时延未形成完整对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/lachain/discovered.json)
- 迁移与共用 已核实历史证明目录：Boojum → PLONK 或 FFLONK；Aztec Ignition，具体分支待查。退场不自动构成 `completed`；现网曲线替换阶段未知。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/lachain/lachain.ts) · [Boojum 项目映射](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts)
- 初评 未核实。现行领取或退场权限与旧证明的关系尚不够确定；不把归档余额径直归为某一级。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/lachain/discovered.json)

### zkLink Nova（L3）

状态：legacy

已核实历史记录：2026-10 归档；既往事件不归因为曲线破解。现存余额与授权分开查证。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zklinknova/zklinknova.ts) · [登记的专用验证器](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts)

- 损失 历史托管用户，`custody-funds` / `project-custody`。2026-12-09 19:00 UTC，canonical 列 995,182.64 美元；只代表该链的规范桥统计。[canonical 桥统计](https://ethbeat.org/api/scaling/tvs/zklinknova?range=7d) 用户尚未领回的全部负债、逐币种可领取额未核实。
- 验证 历史检查 `proof`，角色 `sole-gate`（按历史用途初评）。多链结算中的状态确认及相应提款受影响。配置高度 arbitrum 362,382,003, base 33,449,226, blast 22,438,992, ethereum 23,016,163, linea 21,375,252, mantapacific 5,946,384, mantle 82,778,743, optimism 139,044,511, scroll 17,695,863, zksync2 63,447,251；Verifier `linea:0x902C3806A84f4e855a8746e92d7F1C9a51400458`。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zklinknova/discovered.json)
- 提交者 `unknown`。旧批次配置与退场后仍可使用的权限尚未逐一对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zklinknova/discovered.json)
- 防线 目录记录停网并暂停提款。独立性、在损失之前生效、时长与可触发主体均未核实。 [项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zklinknova/zklinknova.ts) · [登记的专用验证器](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts)
- 升级 未知。检查项目治理描述与部署清单，历史角色、当前可升级对象、正常及紧急时延未形成完整对应。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zklinknova/discovered.json)
- 迁移与共用 已核实历史证明目录：Boojum → Bellman PLONK；Aztec Ignition。退场不自动构成 `completed`；现网曲线替换阶段未知。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zklinknova/zklinknova.ts) · [登记的专用验证器](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/boojum/boojum.ts)
- 初评 未核实。现行领取或退场权限与旧证明的关系尚不够确定；不把归档余额径直归为某一级。[固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zklinknova/discovered.json)

### Base

状态：live

已核实的生产范围见[ETHBEAT 1](https://ethbeat.org/layer2s/projects/base)。 专用网关在 Ethereum **25,625,906** 注册 SP1 v6.1.0。到 **26,593,662**，ZkVerifier 的 SP1_VERIFIER 仍指向该网关，PLONK v6.1.0 路由可用。此前注册交易的高度不代表首次选用该分支的争议高度。[交易](https://etherscan.io/tx/0xa9ff84a22c4de540be566f561f4ee2a0c890732b19251871b90bfe8941d9be71) · [调用记录](https://eth.blockscout.com/api/v2/transactions/0xa9ff84a22c4de540be566f561f4ee2a0c890732b19251871b90bfe8941d9be71/raw-trace) · [部署索引](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/base/discovered.json)

12 月 9 日再次取样。Ethereum **26,595,008** 的成功调用从 Base DisputeGameFactory 到达现行 AggregateVerifier 实现 `0x25bc6cc6b8731d038d87c5ca1cb707f16f927f46`，Proved 事件记录 TEE（类型 0）。**26,595,181** 读取该实现的 ZK_VERIFIER 指向已登记分支，后者 SP1_VERIFIER 指向 Base 专用网关。对 Blockscout 在 25,625,906–26,595,173 间索引的 Proved 事件筛选类型 1 返回空；这项有限检索仍不能给出首次 SP1 争议高度。[主网调用树](https://eth.blockscout.com/api/v2/transactions/0xf4ca9327389952ce65b7ee31c323156f8f2606a64b9fd4d12b338523b845af5f/raw-trace) · [验证实现](https://eth.blockscout.com/address/0x25bc6cc6b8731d038d87c5ca1cb707f16f927f46?tab=contract) · [固定高度](https://etherscan.io/block/26595181) · [事件查询](https://eth.blockscout.com/api?module=logs&action=getLogs&fromBlock=25625906&toBlock=26595173&topic0=0x62f393acfb3d3425116fe9be7a6509a4b652bda54fdac2df2b7273135ecd58e7&topic2=0x0000000000000000000000000000000000000000000000000000000000000001&topic0_2_opr=and)

- 损失 `custody-funds`，承担者 `project-custody`。数额见本节末尾的金额口径。 [登记证据索引](../../registry/projects/base.yaml)
- 验证（已核实目录） evm-contract，检查 `proof`；角色 `any-of`。ethereum `0xc3c6dDDAc8829b233Dc6536Ec024775a57b0AF2A`。[ETHBEAT 1](https://ethbeat.org/layer2s/projects/base)
- 提交者 已核实 `anyone`，限进行中游戏的 ZK 提案补证。已验证源码 verifyProposalProof 接受外部调用，调用者绑定到证明公开输入；ZkVerifier 调用 SP1，无提交者白名单。与登记的 `unknown` 不一致。[游戏合约](https://eth.blockscout.com/address/0x25bc6cc6b8731d038d87c5ca1cb707f16f927f46?tab=contract) · [ZK 分支](https://eth.blockscout.com/address/0xB88D95bDf6972508942d184866890c1834219B75?tab=contract)。 [ETHBEAT 1](https://ethbeat.org/layer2s/projects/base)
- 初评 `guarded`。`multi-proof` 是候选分支，TEE 独立＝是、必经＝否。`exit-delay` 与 `pausable` 组合独立＝是、损失前＝是；单类证明的根等 5 日，两类一致等 1 日，Guardian 与 Incident Responder 可在窗口内暂停。 针对只在链上验证外层包装的情况，内层证明归入 `inner-stark`，详见 08。 [ETHBEAT 1](https://ethbeat.org/layer2s/projects/base)
- 升级 `upgradeable`。Base Coordinator Multisig 与 Base Security Council 组成 2/2，普通路径无延时，无另设更短的紧急升级。 [ETHBEAT 1](https://ethbeat.org/layer2s/projects/base)
- 迁移 `plan-announced`，目标 post-quantum proof system (proving and settlement upgrade, H1 2027)。按公告进展记录，替换首次生效高度未知。 [ETHBEAT 1](https://ethbeat.org/layer2s/projects/base) · [ETHBEAT ZK catalog 2](https://ethbeat.org/zk-catalog/sp1hypercube) · [Base 3](https://www.base.org/blog/multiproofs-on-base) · [Base 4](https://www.base.org/blog/secured-in-layers) · [Base 5](https://www.base.org/blog/post-quantum-roadmap) · [Base statement on BN254 (thread) 6](https://x.com/buildonbase/status/2129651589443105279)
- 共用 已核实目录标注 `plonk`、设置 `aztec-ignition`。依赖 succinct-sp1。[登记证据索引](../../registry/projects/base.yaml)

### Linea

状态：live

已核实的生产范围见[ETHBEAT 1](https://ethbeat.org/layer2s/projects/linea)。 26,593,219；DataFinalizedV3 → PlonkVerifierFull。[交易](https://etherscan.io/tx/0x635cff550cb81aa5589cbf2cee4ce37019fac088ed2e8b257c678d4d420afa04) · [调用记录](https://eth.blockscout.com/api/v2/transactions/0x635cff550cb81aa5589cbf2cee4ce37019fac088ed2e8b257c678d4d420afa04/raw-trace)

- 损失 `custody-funds`，承担者 `project-custody`。数额见本节末尾的金额口径。 [登记证据索引](../../registry/projects/linea.yaml)
- 验证（已核实目录） evm-contract，检查 `proof`；角色 `sole-gate`。ethereum `0x0B3943f4B1397C7a9f268D8b84f127A78C66414C`、ethereum `0x1d930e3Fac9fbc7026eC17962d2F57d558d37532`。[ETHBEAT 1](https://ethbeat.org/layer2s/projects/linea)
- 提交者 已核实协议或目录 `allowlist`。状态最终化的运营者角色；实测 DataFinalizedV3。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/linea/discovered.json)
- 初评 `guarded`。`permissioned-prover` 独立＝是、损失前＝是；最终化检查运营者角色。事后替换验证器不计作提款防线。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/linea/discovered.json)
- 升级 `upgradeable`。部署清单的 L1 Timelock 最短延迟 0；Security Council 与具体权限可见清单；逐 selector 的紧急路径未核实。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/linea/discovered.json)
- 迁移 `acknowledged`。按公告进展记录，替换首次生效高度未知。 [ETHBEAT 1](https://ethbeat.org/layer2s/projects/linea) · [ETHBEAT ZK catalog 2](https://ethbeat.org/zk-catalog/lineaprover) · [Linea statement on BN254 3](https://x.com/LineaBuild/status/2129588252923277581) · [Linea executive director on hash-based proofs 4](https://x.com/0xcyp/status/2129591316740821283)
- 共用 已核实目录标注 `plonk`、设置 `aztec-ignition`。[登记证据索引](../../registry/projects/linea.yaml)

### Mantle

状态：live

已核实的生产范围见[ETHBEAT 1](https://ethbeat.org/layer2s/projects/mantle)。 Ethereum **26,593,468** 的 OutputProposed 经 SP1 公共 PLONK 网关到 v6.1.0，调用 BN254 配对；快照时 optimisticMode=false。[交易](https://etherscan.io/tx/0xb5fe7a1d78b10f089908f38eb0b320837f2a927215e84140493f0ec184274477) · [调用记录](https://eth.blockscout.com/api/v2/transactions/0xb5fe7a1d78b10f089908f38eb0b320837f2a927215e84140493f0ec184274477/raw-trace)

- 损失 `custody-funds`，承担者 `project-custody`。数额见本节末尾的金额口径。 [登记证据索引](../../registry/projects/mantle.yaml)
- 验证（已核实目录） evm-contract，检查 `proof`；角色 `sole-gate`。ethereum `0xc3c6dDDAc8829b233Dc6536Ec024775a57b0AF2A`。[ETHBEAT 1](https://ethbeat.org/layer2s/projects/mantle)
- 提交者 已核实协议或目录 `allowlist`。L2OutputOracle 只接受获准 proposers 的输出根。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/mantle/discovered.json)
- 初评 `guarded`。`permissioned-prover` 对常规提案独立＝是、损失前＝是；`exit-delay` 与工程多签的 `pausable` 在 12 小时最终化期内生效。12 月公布的延长窗口另等生效证据。可选 optimistic 模式不能算当前批次必经检查。 针对只在链上验证外层包装的情况，内层证明归入 `inner-stark`，详见 08。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/mantle/discovered.json)
- 升级 `upgradeable`。桥、Oracle 及 SP1 公共网关的治理域不同；发现的 TimelockController 最短 1 日，未核实所有替换入口都经它。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/mantle/discovered.json)
- 迁移 `plan-announced`，目标 proof path without elliptic curves, with Succinct。按公告进展记录，替换首次生效高度未知。 [ETHBEAT 1](https://ethbeat.org/layer2s/projects/mantle) · [ETHBEAT ZK catalog 2](https://ethbeat.org/zk-catalog/sp1hypercube) · [Mantle 3](https://x.com/Mantle_Official/status/2128505666126147973) · [Mantle statement on BN254 (thread) 4](https://x.com/Mantle_Official/status/2129916386462069002) · [Mantle on its post-quantum plan after the advisory 5](https://x.com/Mantle_Official/status/2130324047867384097)
- 共用 已核实目录标注 `plonk`、设置 `aztec-ignition`。依赖 succinct-sp1。[登记证据索引](../../registry/projects/mantle.yaml)

### Scroll

状态：live

已核实的生产范围见[ETHBEAT 1](https://ethbeat.org/layer2s/projects/scroll)。 26,593,399；FinalizeBatch → PostFeynman → PlonkVerifierOpenVMv2。[交易](https://etherscan.io/tx/0xfaabf40e14631141716dcafa508d7f05012a9d2cec0c420d273808473733c138) · [调用记录](https://eth.blockscout.com/api/v2/transactions/0xfaabf40e14631141716dcafa508d7f05012a9d2cec0c420d273808473733c138/raw-trace)

- 损失 `custody-funds`，承担者 `project-custody`。数额见本节末尾的金额口径。 [登记证据索引](../../registry/projects/scroll.yaml)
- 验证（已核实目录） evm-contract，检查 `proof`；角色 `sole-gate`。ethereum `0x4CEA3E866e7c57fD75CB0CA3E9F5f1151D4Ead3F`、ethereum `0x0d2A59fd7060460F07c30C2817b4E79576da01C6`、ethereum `0x39854DF30b3482Ef546F68B8981Fae5A2C426eA4`、ethereum `0x749fC77A1a131632a8b88e8703E489557660C75e`。[ETHBEAT 1](https://ethbeat.org/layer2s/projects/scroll)
- 提交者 已核实协议或目录 `allowlist`。常规批次只允许登记运营者最终化。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/scroll/discovered.json)
- 初评 `guarded`。`permissioned-prover` 对普通最终化独立＝是、损失前＝是。超过 7 天的 enforced batch 分支有不同权限；不能将该结论统一写入全部模式。`pausable` 控制独立，是否有覆盖各模式的固定事前窗口未知。 针对只在链上验证外层包装的情况，内层证明归入 `inner-stark`，详见 08。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/scroll/discovered.json)
- 升级 `upgradeable`。清单区分快速 1 日、Security Council 常规 3 日及紧急 0；验证器替换所需具体权限组合见部署清单。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/scroll/discovered.json)
- 迁移 `no-response`。截至 12 月 9 日，列出的项目公开渠道未见明确迁移方案（限定检索范围）。 [ETHBEAT 1](https://ethbeat.org/layer2s/projects/scroll) · [ETHBEAT ZK catalog 2](https://ethbeat.org/zk-catalog/openvmprover) · [Bankless 3](https://www.bankless.com/read/news/zk-teams-scramble-after-ethereum-foundation-declares-bn254-insecure)
- 共用 已核实目录标注 `halo2-kzg`、设置 `halo2-kzg-ppot`。依赖 openvm。[登记证据索引](../../registry/projects/scroll.yaml)

### Taiko Alethia

状态：live

已核实的生产范围见[ETHBEAT 1](https://ethbeat.org/layer2s/projects/taiko)。 Ethereum **26,593,620** 的 Proved 交易选用 SP1 PLONK v6.1.0 并调用 BN254 配对；此结论限该笔选择的多证明分支。[交易](https://etherscan.io/tx/0xa3b28b9f8be2a485422578c4e27717258e0820f227c0d5ab18d7455abefa6488) · [调用记录](https://eth.blockscout.com/api/v2/transactions/0xa3b28b9f8be2a485422578c4e27717258e0820f227c0d5ab18d7455abefa6488/raw-trace)

- 损失 `custody-funds`，承担者 `project-custody`。数额见本节末尾的金额口径。 [登记证据索引](../../registry/projects/taiko.yaml)
- 验证（已核实目录） evm-contract，检查 `proof`；登记角色为 `any-of`；主网 ZkRequiredVerifier 要求恰好两份兼容的子证明，且至少一份属于 ZK。这是一个对多个可选组合的检查；单一 `any-of` 丢失组内 `all-of` 语义。已核实部署与源代码。[组合规则](https://eth.blockscout.com/address/0x7284aaC05555Ae6559bdAd8B4221eC9584254Eec?tab=contract)。ethereum `0xc3c6dDDAc8829b233Dc6536Ec024775a57b0AF2A`、ethereum `0x8c915b5071206C6E328BC18529586c513408aB3b`。[ETHBEAT 1](https://ethbeat.org/layer2s/projects/taiko)
- 提交者 已核实协议或目录 `allowlist`。ProverWhitelist 控制生产提交流程。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/taiko/discovered.json)
- 初评 `guarded`。`permissioned-prover` 独立＝是、损失前＝是，由 ProverWhitelist 限制；`rate-limit` 为每日提款上限，限制规模，不能单独保证每笔损失前停付。逐分支的证书组合应保留在说明字段。 针对只在链上验证外层包装的情况，内层证明归入 `inner-stark`，详见 08。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/taiko/discovered.json)
- 升级 `upgradeable`。Security Council 通过提案，常规有持币者否决期和 3 日 timelock；紧急提案可即时执行。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/taiko/discovered.json)
- 迁移 `plan-announced`，目标 on-chain verifier that does not rely on BN254, with Succinct。按公告进展记录，替换首次生效高度未知。 [ETHBEAT 1](https://ethbeat.org/layer2s/projects/taiko) · [ETHBEAT ZK catalog 2](https://ethbeat.org/zk-catalog/risc0) · [Taiko statement on BN254 (thread) 3](https://x.com/taikoxyz/status/2129950176689148061)
- 共用 已核实目录标注 `plonk (SP1), groth16 (RISC Zero)`、设置 `aztec-ignition`。依赖 succinct-sp1, risc-zero。Taiko 的不同包装不可据单个 setup 字段认定为同一仪式。[登记证据索引](../../registry/projects/taiko.yaml)

### ZKsync Era

状态：live

已核实的生产范围见[ETHBEAT 1](https://ethbeat.org/layer2s/projects/zksync-era)。 521,363，Ethereum **26,593,142**；[EraVerifierFflonk](https://eth.blockscout.com/address/0x870c0a2bd4f253dd867b2239a0d8d86f87d64128?tab=contract)，源码含 BN254 参数。[交易](https://etherscan.io/tx/0x5df4635350fc74a6523c55ba97349d47595ff22bbca38dfcb0be529f567aad6d) · [调用记录](https://eth.blockscout.com/api/v2/transactions/0x5df4635350fc74a6523c55ba97349d47595ff22bbca38dfcb0be529f567aad6d/raw-trace)

- 损失 `custody-funds`，承担者 `project-custody`。数额见本节末尾的金额口径。 [登记证据索引](../../registry/projects/zksync-era.yaml)
- 验证（已核实目录） evm-contract，检查 `proof`；角色 `any-of`。ethereum `0x71ef07eB0BaFE5342f7d9513Fe7A544Dc90B8001`、ethereum `0x870C0A2bd4f253dd867b2239a0d8d86f87D64128`。[ETHBEAT 1](https://ethbeat.org/layer2s/projects/zksync-era)
- 提交者 已核实协议或目录 `allowlist`。ValidatorTimelock / Executor 中的生产者权限。 [ETHBEAT 1](https://ethbeat.org/layer2s/projects/zksync-era)
- 初评 `guarded`。`permissioned-prover` 独立＝是、损失前＝是。登记所述 24 小时 `exit-delay` 与 Security Council 12 小时软冻结 / 7 日硬冻结可在执行前生效。链下复核如只重做同一密码检查（`offchain-recheck`）不得重复计入。 针对只在链上验证外层包装的情况，内层证明归入 `inner-stark`，详见 08。 [ETHBEAT 1](https://ethbeat.org/layer2s/projects/zksync-era)
- 升级 `timelocked-upgradeable`。标准治理有多日延时，紧急升级委员会可即时执行；未在本条复核每条普通提案的总时长。 [ETHBEAT 1](https://ethbeat.org/layer2s/projects/zksync-era)
- 迁移 `plan-announced`，目标 hash-based second proof (Airbender Prime) alongside the BN254 proof。按公告进展记录，替换首次生效高度未知。 [ETHBEAT 1](https://ethbeat.org/layer2s/projects/zksync-era) · [ETHBEAT ZK catalog 2](https://ethbeat.org/zk-catalog/boojum) · [Alex Gluchowski on moving ZKsync chains to Airbender Prime 3](https://x.com/gluk64/status/2129624726708335100) · [ZKsync statement on BN254 (thread) 4](https://x.com/zksync/status/2130016957290443019) · [ZKsync 5](https://www.zksync.io/blog/beyond-bn254-airbender-prime)
- 共用 已核实目录标注 `plonk, fflonk (wrapping Boojum)`、设置 `aztec-ignition`。[登记证据索引](../../registry/projects/zksync-era.yaml)

### Lighter

状态：live

已核实的生产范围见[ETHBEAT 1](https://ethbeat.org/layer2s/projects/lighter)。 26,593,647；调用已登记的 ZkLighterVerifier。[交易](https://etherscan.io/tx/0xe7daca18b7fda1ed68f2e18ff20d04851b998fdcce6428fb45f744bb3a06c2a8) · [调用记录](https://eth.blockscout.com/api/v2/transactions/0xe7daca18b7fda1ed68f2e18ff20d04851b998fdcce6428fb45f744bb3a06c2a8/raw-trace)

- 损失 `custody-funds`，承担者 `project-custody`。数额见本节末尾的金额口径。 [登记证据索引](../../registry/projects/lighter.yaml)
- 验证（已核实目录） evm-contract，检查 `proof`；角色 `sole-gate`。ethereum `0x701bD48e94d17f64B6C50d6aF12635be9FaB8B1B`、ethereum `0xEC6B495B02F506FD3027E9235465f3d163C06FDc`。[ETHBEAT 1](https://ethbeat.org/layer2s/projects/lighter)
- 提交者 已核实协议或目录 `allowlist`。常规状态批次只接受 governor 加入的 validators；Desert 退出另核。 [ETHBEAT 1](https://ethbeat.org/layer2s/projects/lighter)
- 初评 `guarded`。`permissioned-prover` 在常规批次路径上独立＝是、损失前＝是。`pausable` 有 24 / 72 小时两种 guardian 权限，DesertVerifier 是独立退出路径，常规暂停及提交限制能否保护该路径未核实。 针对只在链上验证外层包装的情况，内层证明归入 `inner-stark`，详见 08。 [ETHBEAT 1](https://ethbeat.org/layer2s/projects/lighter)
- 升级 `upgradeable`。Network governor 发起，常规 21 日；Security Council 紧急可缩至 0。 [ETHBEAT 1](https://ethbeat.org/layer2s/projects/lighter)
- 迁移 `plan-announced`，目标 verify the hash-based proof directly on Ethereum, retiring the BN254 wrapper。按公告进展记录，替换首次生效高度未知。 [ETHBEAT 1](https://ethbeat.org/layer2s/projects/lighter) · [ETHBEAT ZK catalog 2](https://ethbeat.org/zk-catalog/lighterprover) · [Lighter roadmap (X article) 3](https://x.com/Lighter_xyz/status/2128639083140583875)
- 共用 已核实目录标注 `plonk`、设置 `aztec-ignition`。[登记证据索引](../../registry/projects/lighter.yaml)

### Aztec Network

状态：live

已核实的生产范围见[ETHBEAT 1](https://ethbeat.org/layer2s/projects/aztecnetworkv6)。 26,593,649；调用现网 HonkVerifier；历史 zk.money 另计。[交易](https://etherscan.io/tx/0x4f20f5dfa2b7f2ad3751ec54dca7ac746be05e30dbfe4a80f6a7644017c8fb2f) · [调用记录](https://eth.blockscout.com/api/v2/transactions/0x4f20f5dfa2b7f2ad3751ec54dca7ac746be05e30dbfe4a80f6a7644017c8fb2f/raw-trace)

- 损失 `downstream-funds`，承担者 `downstream-apps`。下游 portal 分别计量；该层独立金额未知。 [登记证据索引](../../registry/projects/aztec.yaml)
- 验证（已核实目录） evm-contract，检查 `proof`；角色 `sole-gate`。ethereum `0x09ae3B0362bCce6E447ce4130c4963630b5a67db`。[ETHBEAT 1](https://ethbeat.org/layer2s/projects/aztecnetworkv6)
- 提交者 已核实协议或目录 `anyone`。epoch proof 公开提交。 [ETHBEAT 1](https://ethbeat.org/layer2s/projects/aztecnetworkv6)
- 初评 `direct`。没有列出强制的独立第二证明。协议级输出依赖 epoch proof；单个应用（如 zk.money）的附加检查另计。 [ETHBEAT 1](https://ethbeat.org/layer2s/projects/aztecnetworkv6)
- 升级 `immutable`。现部署不可变；新协议版本另经治理注册。 [ETHBEAT 1](https://ethbeat.org/layer2s/projects/aztecnetworkv6)
- 迁移 `no-response`。截至 12 月 9 日，列出的项目公开渠道未见明确迁移方案（限定检索范围）。 [ETHBEAT 1](https://ethbeat.org/layer2s/projects/aztecnetworkv6) · [ETHBEAT ZK catalog 2](https://ethbeat.org/zk-catalog/barretenberg)
- 共用 已核实目录标注 `ultrahonk`、设置 `aztec-ignition`。[登记证据索引](../../registry/projects/aztec.yaml)

### zk.money v6 portals

状态：live

已核实的生产范围见[ETHBEAT 1](https://ethbeat.org/privacy/projects/zkmoneyv6)。

- 损失 `custody-funds`，承担者 `project-custody`。数额见本节末尾的金额口径。 [登记证据索引](../../registry/projects/aztec.yaml)
- 验证（已核实目录） evm-contract，检查 `proof`；角色 `all-of`。ethereum `0x880F3C8356A930522896A7c539157D4c87F95377`、ethereum `0xa460C3130D1701a94f76d1122362C0D127f1C6A3`、ethereum `0xF15780eB45c49a7cB4FB0BF178D3DaF0F1D68c8a`、ethereum `0xE80d96eB67c620b0708E1949fd2a79fdACa553aE`。[ETHBEAT 1](https://ethbeat.org/privacy/projects/zkmoneyv6)
- 提交者 未核实 `unknown`。需 enclave 联署与发交易者身份是两个字段；实际提交者未知。 [ETHBEAT 1](https://ethbeat.org/privacy/projects/zkmoneyv6)
- 初评 `guarded`。`co-signature` 独立性＝是，损失前＝是。Portal 释放资产前同时要求经注册 Nitro enclave 的 secp256k1 签名；Oxide 检查交易平衡。永久合约没有常规或紧急替换流程。 [ETHBEAT 1](https://ethbeat.org/privacy/projects/zkmoneyv6)
- 升级 `immutable`。登记四个电路验证器为不可变；入口的治理与证明实现应分开。 [ETHBEAT 1](https://ethbeat.org/privacy/projects/zkmoneyv6)
- 迁移 `acknowledged`。按公告进展记录，替换首次生效高度未知。 [ETHBEAT 1](https://ethbeat.org/privacy/projects/zkmoneyv6) · [ETHBEAT ZK catalog 2](https://ethbeat.org/zk-catalog/barretenberg) · [Aztec Labs 3](https://aztec-labs.com/blog/oxide.html) · [Aztec Labs statement on BN254 (thread) 4](https://x.com/AztecLabs_/status/2129661069895336125)
- 共用 已核实目录标注 `ultrahonk`、设置 `aztec-ignition`。依赖 aztec/rollup-verifier。[登记证据索引](../../registry/projects/aztec.yaml)

### OP Succinct（参考实现）

状态：未核实

框架或接口有多个使用方式；具体生产 BN254 消费实例以本篇已核实的各下游为准。[OP Succinct](https://github.com/succinctlabs/op-succinct/blob/d0545f8fb531b599bebea545e8378c5c39134169/README.md) · [KailuaVerifier](https://github.com/boundless-xyz/kailua/blob/beeeb1391ff570051242b6aa54240e6b19889be6/crates/contracts/foundry/src/KailuaVerifier.sol)

### Kailua

状态：未核实

框架或接口有多个使用方式；具体生产 BN254 消费实例以本篇已核实的各下游为准。[OP Succinct](https://github.com/succinctlabs/op-succinct/blob/d0545f8fb531b599bebea545e8378c5c39134169/README.md) · [KailuaVerifier](https://github.com/boundless-xyz/kailua/blob/beeeb1391ff570051242b6aa54240e6b19889be6/crates/contracts/foundry/src/KailuaVerifier.sol)

### Arbitrum Orbit

状态：未核实

框架或接口有多个使用方式；具体生产 BN254 消费实例以本篇已核实的各下游为准。[OP Succinct](https://github.com/succinctlabs/op-succinct/blob/d0545f8fb531b599bebea545e8378c5c39134169/README.md) · [KailuaVerifier](https://github.com/boundless-xyz/kailua/blob/beeeb1391ff570051242b6aa54240e6b19889be6/crates/contracts/foundry/src/KailuaVerifier.sol)

### Starknet

状态：未核实

未取得生产结算使用 BN254 包装的凭证；目录所列路径见原条。[StarkWare 验证器](https://github.com/starkware-libs/starkex-contracts/blob/f3b250690c5d927a6e398e9c1735d9193a643034/evm-verifier/README.md) · [paradex](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/paradex/paradex.ts) · [edgex](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/edgex/edgex.ts)

### StarkEx

状态：未核实

未取得生产结算使用 BN254 包装的凭证；目录所列路径见原条。[StarkWare 验证器](https://github.com/starkware-libs/starkex-contracts/blob/f3b250690c5d927a6e398e9c1735d9193a643034/evm-verifier/README.md) · [paradex](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/paradex/paradex.ts) · [edgex](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/edgex/edgex.ts)

### Paradex

状态：未核实

未取得生产结算使用 BN254 包装的凭证；目录所列路径见原条。[StarkWare 验证器](https://github.com/starkware-libs/starkex-contracts/blob/f3b250690c5d927a6e398e9c1735d9193a643034/evm-verifier/README.md) · [paradex](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/paradex/paradex.ts) · [edgex](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/edgex/edgex.ts)

### edgeX

状态：未核实

未取得生产结算使用 BN254 包装的凭证；目录所列路径见原条。[StarkWare 验证器](https://github.com/starkware-libs/starkex-contracts/blob/f3b250690c5d927a6e398e9c1735d9193a643034/evm-verifier/README.md) · [paradex](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/paradex/paradex.ts) · [edgex](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/edgex/edgex.ts)

### Immutable zkEVM

状态：未核实

未取得生产结算使用 BN254 包装的凭证；目录所列路径见原条。[immutablezkevm](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/immutablezkevm/immutablezkevm.ts) · [mantapacific](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/mantapacific/mantapacific.ts) · [ink](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/ink/ink.ts) · [zircuit](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zircuit/zircuit.ts)

### Manta Pacific

状态：未核实

未取得生产结算使用 BN254 包装的凭证；目录所列路径见原条。[immutablezkevm](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/immutablezkevm/immutablezkevm.ts) · [mantapacific](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/mantapacific/mantapacific.ts) · [ink](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/ink/ink.ts) · [zircuit](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zircuit/zircuit.ts)

### Ink

状态：未核实

未取得生产结算使用 BN254 包装的凭证；目录所列路径见原条。[immutablezkevm](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/immutablezkevm/immutablezkevm.ts) · [mantapacific](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/mantapacific/mantapacific.ts) · [ink](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/ink/ink.ts) · [zircuit](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zircuit/zircuit.ts)

### Zircuit

状态：未核实

未取得生产结算使用 BN254 包装的凭证；目录所列路径见原条。[immutablezkevm](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/immutablezkevm/immutablezkevm.ts) · [mantapacific](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/mantapacific/mantapacific.ts) · [ink](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/ink/ink.ts) · [zircuit](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zircuit/zircuit.ts)

### ZKSwap v1

状态：未核实

已核实退场记录；现存负债是否由 BN254 验证器控制未知。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkswap/zkswap.ts) Ethereum 26,595,111，该托管地址抽查 0 ETH, 0 USDC, 0 DAI, 0 USDT。[托管地址](https://etherscan.io/address/0x8ECa806Aecc86CE90Da803b080Ca4E3A9b8097ad) · [区块](https://etherscan.io/block/26595111) 用户尚未领回的全部负债、逐币种可领取额未核实。

### ZKSwap v2

状态：未核实

已核实退场记录；现存负债是否由 BN254 验证器控制未知。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/zkswap2/zkswap2.ts) Ethereum 26,595,111，该托管地址抽查 33.556082661353123362 ETH, 13068.175816 USDC, 500 DAI, 58150.944914 USDT。[托管地址](https://etherscan.io/address/0x6dE5bDC580f55Bc9dAcaFCB67b91674040A247e3) · [区块](https://etherscan.io/block/26595111) 用户尚未领回的全部负债、逐币种可领取额未核实。

### Treasure

状态：未核实

已核实退场记录；现存负债是否由 BN254 验证器控制未知。[项目配置](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/treasure/treasure.ts)

#### 已登记项目的金额口径

2026-12-09 13:08 UTC 仓库采集快照，单位美元。托管池的币种覆盖与验证器覆盖可能不同；多链、共享桥、用户负债与单合约余额分别记录，表格只用于核对采集口径。[固定采集记录](../../snapshots/history/2026-12-09T13-08-44Z.json)

| 记录 | 美元 | 口径 | 来源 |
|---|---:|---|---|
| aztec/zk-money-portals | 123,881 | DefiLlama 协议/版本池 | [采集源](https://api.llama.fi/protocol/zk.money) |
| base/sp1-zk-proof | 2,125,183,544 | 规范桥存款 | [采集源](https://ethbeat.org/api/scaling/tvs/base?range=7d) |
| lighter/rollup-verifier | 724,842,660 | 规范桥存款 | [采集源](https://ethbeat.org/api/scaling/tvs/lighter?range=7d) |
| linea/l1-verifier | 80,799,362 | 规范桥存款 | [采集源](https://ethbeat.org/api/scaling/tvs/linea?range=7d) |
| mantle/op-succinct-verifier | 370,409,339 | 规范桥存款 | [采集源](https://ethbeat.org/api/scaling/tvs/mantle?range=7d) |
| scroll/l1-verifier | 17,986,769 | 规范桥存款 | [采集源](https://ethbeat.org/api/scaling/tvs/scroll?range=7d) |
| taiko/zk-proof-verifiers | 7,347,832 | 规范桥存款 | [采集源](https://ethbeat.org/api/scaling/tvs/taiko?range=7d) |
| zksync-era/l1-verifier | 74,261,838 | 规范桥存款 | [采集源](https://ethbeat.org/api/scaling/tvs/zksync-era?range=7d) |
