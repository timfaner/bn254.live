# 跨链桥、轻客户端、预言机中的 BN254

核查日期为 2026-12-09。验证器依赖按路由、版本和验证策略记录。资金规模只计有来源、可归属到具体路径的金额。表内「已核实」仅覆盖证据中明确的功能，未独立复核各链当前代理实现。

| 项目 / 组件 | 用法类型、系统与设置 | 链 / 路由 | 条件性影响 | 资金 | 第二道防线 | 状态与可信度 | 证据 |
|---|---|---|---|---|---|---|---|
| Celestia SP1 Blobstream | 链上证明验证，SP1 包装；各合约采用的证明模式与设置版本待核 | Celestia → EVM | 接收侧 DA 承诺与源链之间的绑定失去保证；影响取决于消费承诺的 rollup | 未知 | 下游可自行核对 DA，强制策略未核 | 已核实，2026-12-09 重读 Celestia 官方通知：自 2026 年 9 月起，Succinct 运维部署已停止维护且不再接收新承诺，Celenium 也已移除相关浏览器。自营部署须单独确认 | [官方组件](https://succinctlabs.github.io/sp1-blobstream/) · [官方停更通知](https://docs.celestia.org/learn/blobstream/) · [SP1 两种 BN254 包装](https://github.com/succinctlabs/sp1/blob/main/crates/prover/src/verify.rs) |
| Avail Vector / SP1 Vector | 链上证明验证，SP1 包装；设置版本待核 | Avail → Ethereum | 接收侧存储的头部与数据承诺失去可靠认证 | 未知 | 有运维恢复流程，独立验真门槛未核 | 已核实实现；官方 2026 年 9 月报告称 VectorX 已恢复运行，12 月 9 日的 Ethereum 主网样本已核实为 SP1 PLONK v6.1.0，见下方交易 | [SP1 Vector](https://succinctlabs.github.io/sp1-vector/components.html) · [Avail 事件报告](https://github.com/availproject/governance/blob/main/incidents/incident-report-001-mainnet-liveness-and-finality.md) |
| IBC Eureka 的 SP1 ICS-07 客户端 | 链上证明验证，SP1 Tendermint；上游包装，部署设置待核 | Cosmos SDK → Ethereum | 接收端对 IBC 状态承诺的信任受损，会影响依赖该客户端的 ICS-20 转账及通用消息 | 未知 | 客户端冻结与带时间锁的安全委员会重启机制；按连接核查限额 | 已核实实现，仅适用于选择此客户端的连接 | [协议及安全假设](https://github.com/lfdt-ibc/ibc-contracts) · [SP1 外层](https://github.com/succinctlabs/sp1/blob/main/crates/prover/src/verify.rs) |
| SP1 Helios / Hashi oracle | 链上证明验证，Hashi 列 SP1 Groth16 4.0.0-rc.3，电路专属设置来自 SP1 | Ethereum → Gnosis 等接收链 | 消费该 oracle 的合约可能依赖错误执行层区块头 | 未知 | Hashi 可聚合多个独立 oracle；由消费应用选择阈值 | 已核实部署资料并复读两条链的网关配置，见下表；活跃消费者待核 | [客户端](https://github.com/succinctlabs/sp1-helios) · [Hashi 部署](https://crosschain-alliance.gitbook.io/hashi/deployments/oracles) |
| Espresso HotShot 轻客户端 | 链上证明验证，TurboPLONK；公开接口采用 BN254 标量，证明仲裁人数的 Schnorr 签名；SRS 来源待核 | Espresso → Ethereum | 依赖合约可能接受错误的最终性承诺；资产影响由下游授权决定 | 未知 | 主网共识另有 BLS 投票；已审计电路验证单独生成的 Schnorr 签名 | 已核实合约及历史审计，按版本复核 | [接口](https://espresso-network.docs.espressosys.com/hotshot_contract_adapter/sol_types/LightClientV3/index.html) · [审计](https://www.commonprefix.com/static/clients/espresso/espresso_hotshot_light_client_audit.pdf) · [项目](https://github.com/EspressoSystems/espresso-network) |
| eOracle EOFeedVerifier v2 | BLS签名，BN254 聚合签名，无 SNARK 设置 | eOracle → 已配置的 EVM 目标链 | 报价的验证者认证失效；下游金融后果取决于各应用其他价格检查 | 未知 | 验证器集合、FeedManager 与业务侧更新权限需按部署复核 | 已核实被审计版本；当前每个资产 feed 的依赖待核 | [目标合约审计](https://dedaub.com/audits/eoracle/eoracle-target-contracts-v2-delta-jan-24-2025/) |
| Union CometBLS | BLS签名，CometBFT BN254 聚合验证，无 SRS | Union 主网及依赖其头部的对端 | 共识签名的认证保证受损，影响所有直接信任该签名集的路径 | 未知 | 远端独立检查与治理权限按连接核查 | 已核实，主网 union-1 运行 | [签名设计](https://docs.union.build/architecture/cometbls/) · [签名电路源码](https://github.com/unionlabs/union/blob/031785bb6dc6b957c624e62bc64c184409c97d7b/galoisd/pkg/bls/api.go) · [主网](https://docs.union.build/infrastructure/mainnet/) |
| Union Galois | 链上证明验证，gnark Groth16 BN254，Union 专属 ceremony | Union → 已配置的远端轻客户端 | 对端信任的共识状态证明失去可靠性 | 未知，与上行重叠 | 另有 BLS12-381 外层后端，实际使用情况按客户端核查；该后端仍导入 Comet BN254 | 已核实两种后端；生产路由映射待核 | [BN254 实现](https://github.com/unionlabs/union/blob/031785bb6dc6b957c624e62bc64c184409c97d7b/galoisd/grpc/server.go) · [另一后端](https://github.com/unionlabs/union/blob/031785bb6dc6b957c624e62bc64c184409c97d7b/galoisd/grpc/bls12381_server.go) · [设置仪式](https://union.build/blog/union-record-groth16-trusted-setup-ceremony/) |
| Succinct Telepathy / Gnosis OmniBridge 的历史 AMB 集成 | 链上证明验证，StepVerifier 使用 BN254 配对、Groth16 验证密钥；仪式待核 | Ethereum → Gnosis 等 EVM | 失去一个轻客户端验证来源；OmniBridge 的最终授权仍取决于 AMB 签名门槛 | 未知，不计入整个 OmniBridge 余额 | AMB 验证者阈值 | 已核实源码与历史集成说明，Telepathy 合约库已归档；该票当前权重待核 | [StepVerifier](https://github.com/succinctlabs/telepathy-contracts/blob/0f3c6812d6bda96dde6ab7bdd8f8391c47bf5d0b/src/lightclient/StepVerifier.sol) · [Gnosis 入驻说明](https://gov.uniswap.org/t/onboarding-package-for-gnosis-chain/24166/1) · [AMB 门槛](https://docs.gnosis.io/bridges/About%20Token%20Bridges/omnibridge) |
| Polyhedra zkBridge 原型 | 链上证明验证，deVirgo 经 Groth16 压缩，原论文使用 BN254，外层需电路设置 | Cosmos → Ethereum 论文实现 | 接收侧的源链头认证受影响 | 未知 | 目的应用可要求额外消息验证 | 已核实论文实现；各商业链对实际 prover 和 verifier 待核 | [原论文](https://rdi.berkeley.edu/zkp/zkBridge/uploads/paper.pdf) · [项目证明系统](https://docs.zkbridge.com/zkbridge-trustless-cross-chain-bridges-made-practical/proof-systems-of-zkbridge) |
| Polyhedra zkLightClient / LayerZero | 链上证明验证，继承所选 zkBridge 路径；具体 DVN 外层和设置待核 | LayerZero 配置该服务的路径 | 影响该服务提供的包认证；不能据此归属整个 LayerZero 资产 | 未知 | V1 有 relayer；V2 的必选、可选 DVN 组合由应用配置 | 已核实集成，V1 文档与 V2 配置须区分；逐路由 BN254 未核实 | [集成说明](https://zkbridge.com/zklightclient) · [Ethereum V2 部署目录](https://docs.layerzero.network/v2/deployments/chains/ethereum) |
| Brevis zkFabric 轻客户端与资产桥 PoC | 链上证明验证，gnark Groth16 BN254；外层验证 Ethereum 的 BLS12-381 同步委员会签名，仪式待核 | Ethereum、Cosmos、BNB Chain 为候选源；按电路核查 | 依赖该电路的远端状态查询或资产桥认证失效 | 未知 | 原型无可核实的生产级附加策略 | 已核实早期实现与 PoC，未核实生产桥路由 | [项目回顾](https://blog.brevis.network/2023/09/28/brevis-a-smart-zk-coprocessor-for-blockchains/) · [白皮书](https://get.celer.app/brevis/BrevisWhitePaper_03211833.pdf) |
| MAP Protocol 1.0 / MAPO zkLightClient | 链上证明验证，EVM 端有 BN254 配对与 Groth16 风格验证器；仪式待核 | MAP Relay Chain → 接入 EVM | 信任该客户端的消息服务可能接受错误的中继链状态 | 未知 | 区块头、收据各有验证；是否另有独立终局性检查待核 | 已核实 1.0 源码与接入说明，运行中的具体路由待核 | [接入要求](https://mapo.gitbook.io/dev-docs/protocol-1.0/chains-integration/evm-chains) · [验证器](https://github.com/mapprotocol/map-contracts/blob/b669194f6894189eeab62bfd7f0aef7b4a26d789/mapclients/zkLightClient/contracts/zk/Verifier.sol) |
| Orbiter zk-SPV 仲裁 | 链上证明验证，Halo2 系电路、BN256；SRS 来源待核 | 跨 Ethereum rollup 订单和 EVM 仲裁端 | 采用该验证器的争议裁决可能失去真实性 | 未知 | optimistic 桥、Maker 条款与挑战期；与日常快速转账分开统计 | 已核实电路与设计，当前仲裁交易和接入率待核 | [仲裁电路](https://github.com/Orbiter-Finance/zkspv-circuits/blob/f59a74aafdae9cd9903293002adfefa3e697623f/src/arbitration/mod.rs) · [用途](https://docs.orbiter.finance/welcome/zkp-applications) · [桥协议](https://docs.orbiter.finance/welcome/bridge-protocol) |
| Dogecoin 等 scrypt-PoW 链的 zk-scrypt-lightclient | 链上证明验证，RISC Zero Groth16 封装；上游设置版本待核 | Dogecoin / Junkcoin → EVM | 依赖该程序的接收侧对存款或工作量证明的验证失去保证 | 未知 | 非生产原型；还需独立确定可信链头与确认条件 | 已核实开源实验实现，未核实生产接入 | [作者仓库](https://github.com/dedooxyz/zk-scrypt-lightclient) |
| zkLink Nova 的跨链状态同步 | 链上证明验证，主链上汇总验证；具体历史证明器的曲线及仪式待核 | Nova → Linea；其他接入链同步存款哈希 | 仅当对应验证器使用 BN254 时，其状态转换证明可靠性会受影响 | 未知 | 官方设计采用 canonical 消息服务同步哈希；应分开审视 rollup 验证器与消息通道 | 已核实设计；BN254 归属及当前运行状态未核实 | [多链状态同步](https://docs.zklink.io/architecture/settlement-layer/in-detail-multi-chain-state-synchronization) |
| Lagrange State Committees | BLS签名，委员会聚合签名及 ZK MapReduce / Recproofs，曲线与设置待核 | 多条 optimistic rollup → 消费委员会证明的目的链 | 若 BLS 实例选用 BN254，状态认证会受影响 | 未知 | 委员会及再质押，外部独立检查待核 | 已核实历史设计，曲线与活跃路由未核实 | [Lagrange 设计](https://lagrange.dev/blog/scaling-programmable-trust-on-eigenlayer-with-lagranges-state-committees-and-big-data-coprocessor) |

## SP1 跨链验证器主网复核（2026-12-09）

| 路径 | 已核实的采用情况 | 证据 |
|---|---|---|
| Avail VectorX → Ethereum | **26,593,308**，产生数据承诺的成功交易进入 SP1 公共 PLONK 网关、v6.1.0 实现及 BN254 配对。运营状态和本次实际使用的验证器均可定位 | [交易](https://etherscan.io/tx/0xe311e2491b55fc317013e27f0cb466ddaf569942ac7911912509598f2a9a4c63) · [调用记录](https://eth.blockscout.com/api/v2/transactions/0xe311e2491b55fc317013e27f0cb466ddaf569942ac7911912509598f2a9a4c63/raw-trace) · [项目部署表](https://github.com/succinctlabs/sp1-vector/blob/main/query/app/utils/deployments.json) |
| IBC Eureka → Ethereum | **26,593,082**，产生 WriteAcknowledgement 的成功交易走 SP1 公共 Groth16 网关、v6.1.0 实现及 BN254 配对。该结果限此交易对应的客户端 | [交易](https://etherscan.io/tx/0x66c8322a0e92ba02bb0afbf0ad48b3cffb0fcdaad79b18497be99da356f044ec) · [调用记录](https://eth.blockscout.com/api/v2/transactions/0x66c8322a0e92ba02bb0afbf0ad48b3cffb0fcdaad79b18497be99da356f044ec/raw-trace) · [运营部署表](https://github.com/cosmos/eureka-ops/blob/main/deployments/mainnet/1.json) |
| Hashi / SP1 Helios | 在 Gnosis **49,702,280** 和 LUKSO **8,950,257**，用官方所列 v4.0.0-rc.3 合约的 VERIFIER_HASH 查询对应网关，均返回该合约且未冻结。Gnosis 文档另列的 v5 地址有可读哈希，但该选择器在同一网关返回零地址。这里只确认配置，消费方实际采用哪个 oracle 仍未核实 | [Hashi 部署表](https://crosschain-alliance.gitbook.io/hashi/deployments/oracles) · [Gnosis 区块](https://gnosis.blockscout.com/block/49702280) · [LUKSO 区块](https://explorer.execution.mainnet.lukso.network/block/8950257) |
| Celestia SP1 Blobstream | Succinct 运维部署已于 9 月停更。自营部署需要逐实例确认，本次未取得其迁到 BLS12-381 的生产回执 | [Celestia 运维通知](https://docs.celestia.org/learn/blobstream/) |

## 确认不使用 BN254

以下范围限定到指定组件；同一项目可同时维护其他方案。

- Axelar Amplifier 的 EVM Gateway 使用 secp256k1 ECDSA 加权多签。[Gateway 集成规格](https://github.com/axelarnetwork/axelar-gmp-sdk-solidity/blob/main/contracts/gateway/INTEGRATION.md)
- Chronicle Scribe 使用 secp256k1 上的自定义 Schnorr 多签。[签名规格](https://github.com/chronicleprotocol/scribe/blob/main/docs/Schnorr.md)
- Wormhole 标准 VAA 由 Guardians 以 secp256k1 签名。Wormhole 与 Succinct 公告另有 Ethereum ZK light client 研发，尚未取得替代 VAA 验证的生产证据；基于 VAA 的 Pyth 更新同理，其他 Pyth 产品另查。[VAA 格式](https://wormhole.com/docs/protocol/infrastructure/vaas/) · [轻客户端项目公告](https://wormhole.foundation/blog/wormhole-foundation-succinct-ethereum-zk-light-client)
- SEDA EVM 的 Secp256k1ProverV1 明确使用 secp256k1。团队另有 BN254 聚合签名库，仅凭该库无法把整个预言机计入。[EVM 验证器](https://github.com/sedaprotocol/seda-evm-contracts/blob/5bc181b9f1371b9679487227a53a9ffee6c0824e/contracts/provers/Secp256k1ProverV1.sol) · [另一个签名库](https://github.com/sedaprotocol/bn254)
- Across 历史 root bundle 的争议裁决依赖押金、挑战期与 UMA DVM，此项裁决机制无配对曲线。[Across 安全模型](https://legacy.docs.across.to/introduction/security)

## 没查清的线索

- **桥与消息层**。Electron Labs 有 Tendermint 与聚合电路，缺少桥地址到验证器的映射；Hyperlane 的 ISM 由应用配置；Wormhole ZK、Gnosis AMB、Polyhedra DVN 均须核实生产接收路径。Chainlink CCIP 按协议版本区分 OCR 与 RMN；尚未逐链排除自定义验证组件。[Electron 实现目录](https://github.com/Electron-Labs) · [CCIP 设计](https://github.com/smartcontractkit/chainlink-ccip/blob/main/docs/ccip_protocol.md)
- **预言机与跨链读取**。RedStone Oracle SDK v2 审计确认常规包使用 ECDSA，RedStone AVS 路径仍待核。Herodotus 在 Ethereum 列有 SHARP FactsRegistry，其他路线的外层待核。Polymer Prove API 当前文档描述多源共识和签名证明，需要绑定签名算法与已部署版本。Supra DORA、API3 的特定数据源与下游策略尚未取得 BN254 曲线证据。[RedStone 审计](https://veridise.com/wp-content/uploads/2025/10/VAR-Redstone-251006-Oracles-SDK-V2.pdf) · [Herodotus 部署](https://docs.herodotus.dev/herodotus-docs/developers/contract-addresses) · [Polymer](https://docs.polymerlabs.org/docs/build/learn/how-prove-api-works/)
- **比特币桥**。Bitlayer 文档描述当前由委员会向两侧提交区块头，递归验证 Signal 是后续计划。tBTC 的托管依赖阈值签名，另需按组件核查 signer 选举、随机信标与各链集成。Bitcoin Script 内的 BitVM 验证见第 7 领域。[Bitlayer](https://docs.bitlayer.org/docs/BitVMBridge/Concepts/light-clients/) · [tBTC](https://docs.threshold.network/tbtc-v2)
- **其余项目**。deBridge、NEAR Rainbow Bridge 后续版本、Datachain/LCP、Composable/Picasso、Omni、t3rn、Zeta、Analog、Skate、Nil、Astria 未取得足以确定特定 BN254 路由及当前状态的证据。
- **统计口径**。本次没有取得可同时核实验证器版本、唯一依赖该路径的资产和快照日期的余额数据。通用 IBC 历史交易量、DA 网络价值、AVS 再质押额与桥的 TVL 量纲不同，无法为这些条目按资金规模排序。

## 按新结构补充

核查日期为 2026-12-09。`未核实` 表示尚未证实所列 BN254 路径在主网被使用；`共用组件` 表示由下游验证器承担影响。这两项是研究标签，均不写入 schema 的 status。未知的迁移阶段不代填为 `no-response`。

### Celestia SP1 Blobstream

状态：retired

已核实，2026 年 9 月起 Succinct 运维实例停止接收承诺。它发布 Celestia 数据承诺，未见其托管用户资产的证据；自营实例的地址、调用及现状未知。 [官方组件](https://succinctlabs.github.io/sp1-blobstream/) · [官方停更通知](https://docs.celestia.org/learn/blobstream/) · [SP1 两种 BN254 包装](https://github.com/succinctlabs/sp1/blob/main/crates/prover/src/verify.rs)

### Avail Vector / SP1 Vector

状态：live

- 已核实，`loss.kind=attestation`，`owner=downstream-apps`。输出是 Avail 头部和数据根。金额未知（2026-12-09），主网交易未标识依赖此根的下游资产。[Ethereum 26,593,308](https://etherscan.io/tx/0xe311e2491b55fc317013e27f0cb466ddaf569942ac7911912509598f2a9a4c63)
- 已核实，Ethereum `evm-contract`，`checks=proof`，`proofRole=attestation`。项目部署表的主网地址为 `0x02993cdC11213985b9B13224f3aF289F03bf298d`；样本走 `succinct-sp1` PLONK v6.1.0。 [部署](https://github.com/succinctlabs/sp1-vector/blob/d2c3bd57fc8ebb0d02e8f9cfd1f89794f1e0effb/query/app/utils/deployments.json) · [Ethereum 26,593,308](https://etherscan.io/tx/0xe311e2491b55fc317013e27f0cb466ddaf569942ac7911912509598f2a9a4c63)
- 已核实 `submitter=allowlist`。在 Ethereum 26,593,308，MEV Blocker、Blast 和 dRPC 的历史 `eth_call` 对 `checkRelayer()` 均返回 true，`onlyApprovedRelayer` 已生效。[区块 26,593,308](https://etherscan.io/block/26593308) `submitter-allowlist` 已生效，身份独立于 BN254，提交前生效。guardian 可冻结更新（`pausable`，身份独立），未核实从检测到写入之前有保证的处置期；按上述样本和中继授权初判 `guarded`。[固定版本合约](https://github.com/succinctlabs/sp1-vector/blob/d2c3bd57fc8ebb0d02e8f9cfd1f89794f1e0effb/contracts/src/SP1Vector.sol)
- 已核实 `upgradeable`，guardian 可以更新 verifier 和程序 VK。实际治理延迟及紧急通道未知。上游迁移 `plan-announced`，本路由新曲线启用阶段未知；该区块仍用 BN254，具体 SRS 摘要待核。[固定版本合约](https://github.com/succinctlabs/sp1-vector/blob/d2c3bd57fc8ebb0d02e8f9cfd1f89794f1e0effb/contracts/src/SP1Vector.sol) · [网关与两种包装](./03-proof-infrastructure.md#sp1-公共网关的主网路由核验2026-12-09) [SP1 Vector](https://succinctlabs.github.io/sp1-vector/components.html) · [Avail 事件报告](https://github.com/availproject/governance/blob/main/incidents/incident-report-001-mainnet-liveness-and-finality.md)

### IBC Eureka 的 SP1 ICS-07 客户端

状态：live

- 已核实，Ethereum 客户端认证共识状态与成员关系，`attestation` / `downstream-apps`，`evm-contract`、`proof`、`proofRole=attestation`。ICS-20 与通用消息是下游；金额未知（2026-12-09），现有证据不能分摊至此客户端。路由代理 `0x3aF134307D5Ee90faa2ba9Cdba14ba66414CF1A7`；部署表区分各 client ID。[Ethereum 26,593,082](https://etherscan.io/tx/0x66c8322a0e92ba02bb0afbf0ad48b3cffb0fcdaad79b18497be99da356f044ec) · [主网配置](https://github.com/cosmos/eureka-ops/blob/main/deployments/mainnet/1.json)
- 已核实，所查版本客户端 `onlyICS26Router`，路由收包 `restricted`，配置文件列有 relayer，按该配置 `submitter=allowlist`。提交者授权独立且在收包前检查；对纳入此权限的路由样本初判 `guarded`，历史块角色配置未重放。[客户端](https://github.com/lfdt-ibc/ibc-contracts/blob/64695be77471b9e321bc72337b4e6acbe01e2b7a/ibc-solidity/contracts/light-clients/sp1-ics07/SP1ICS07Tendermint.sol) · [路由权限](https://github.com/lfdt-ibc/ibc-contracts/blob/64695be77471b9e321bc72337b4e6acbe01e2b7a/ibc-solidity/contracts/ICS26Router.sol) · [主网配置](https://github.com/cosmos/eureka-ops/blob/main/deployments/mainnet/1.json)
- 已核实，管理员可委托暂停者；冻结后重启的时间锁由安全委员会自己执行，IBC 合约不强制。暂停身份独立，但无强制提交等待期证据，不单计第二道事前防线。`upgradeable` 路由通过 restricted 授权升级；实例真实延迟及紧急豁免未知。 [安全说明](https://github.com/lfdt-ibc/ibc-contracts/blob/64695be77471b9e321bc72337b4e6acbe01e2b7a/README.md) · [主网配置](https://github.com/cosmos/eureka-ops/blob/main/deployments/mainnet/1.json)
- 已核实，样本走 `succinct-sp1` Groth16 v6.1.0；上游 `plan-announced`。此客户端对应阶段二 VK/transcript、应用迁移日期未知。[网关与两种包装](./03-proof-infrastructure.md#sp1-公共网关的主网路由核验2026-12-09) [协议及安全假设](https://github.com/lfdt-ibc/ibc-contracts) · [SP1 外层](https://github.com/succinctlabs/sp1/blob/main/crates/prover/src/verify.rs)

### SP1 Helios / Hashi oracle

状态：未核实

已核实部署资料并复读两条链的网关配置，见下表；活跃消费者待核；该条的 BN254 主网接收验证仍未核实。 [客户端](https://github.com/succinctlabs/sp1-helios) · [Hashi 部署](https://crosschain-alliance.gitbook.io/hashi/deployments/oracles)

### Espresso HotShot 轻客户端

状态：live

- 已核实，Ethereum `0x95ca91cea73239b15e5d2e5a74d02d6b5e0ae458` 的轻客户端跟踪 Espresso 最终状态，`evm-contract`、`checks=proof`、`proofRole=attestation`、`loss.kind=attestation` / `downstream-apps`。已核实 Ethereum 26,591,776 产生 `NewState(uint64,uint64,uint256)`，并于 26,593,308 读取版本 3.0.0。[状态更新交易](https://etherscan.io/tx/0x9c732b279d3c57d56e35d50f4bb572793c70052e89f579db38dd896ccc1dba70)；截至 2026-12-09，未见可归属该声明的金额。[主网部署](https://docs.espressosys.com/network/network/networks.html) · [升级与启用记录](https://docs.espressosys.com/network/network/changelog.html)
- 已核实代码对 `newFinalizedState` 检查可选 permissioned prover；已核实 `submitter=operator`。对 Ethereum 26,593,308 的三家历史 RPC 查询均返回非零 permissionedProver。该独立身份检查在接受状态前生效，初判 `guarded`。[区块 26,593,308](https://etherscan.io/block/26593308) 链下共识签名没有自动形成 L1 的独立验证。[LightClient](https://github.com/EspressoSystems/espresso-network/blob/a60c26964ea5c2062f7d8ed38059be7791482daf/contracts/src/LightClient.sol) · [V3](https://github.com/EspressoSystems/espresso-network/blob/a60c26964ea5c2062f7d8ed38059be7791482daf/contracts/src/LightClientV3.sol)
- 已核实架构 `upgradeable`，owner 管理；代理当前 owner 的门限、升级延迟及紧急渠道未知。PLONK 外层证明的是单独的 Schnorr 证书，与 [05 共识密钥](./05-signatures-commitments.md) 分开；SRS 来源、本路径迁移阶段均未知。[LightClient](https://github.com/EspressoSystems/espresso-network/blob/a60c26964ea5c2062f7d8ed38059be7791482daf/contracts/src/LightClient.sol) · [V3](https://github.com/EspressoSystems/espresso-network/blob/a60c26964ea5c2062f7d8ed38059be7791482daf/contracts/src/LightClientV3.sol) · [主网部署](https://docs.espressosys.com/network/network/networks.html) · [升级与启用记录](https://docs.espressosys.com/network/network/changelog.html) [接口](https://espresso-network.docs.espressosys.com/hotshot_contract_adapter/sol_types/LightClientV3/index.html) · [审计](https://www.commonprefix.com/static/clients/espresso/espresso_hotshot_light_client_audit.pdf) · [项目](https://github.com/EspressoSystems/espresso-network)

### eOracle EOFeedVerifier v2

状态：未核实

已核实被审计版本；当前每个资产 feed 的依赖待核；该条的 BN254 主网接收验证仍未核实。 [目标合约审计](https://dedaub.com/audits/eoracle/eoracle-target-contracts-v2-delta-jan-24-2025/)

### Union CometBLS

状态：live

- 已核实，union-1 的共识承诺认证，`attestation` / `downstream-apps`，原生 `chain-native`、`signature`、`proofRole=attestation`，没有 EVM 合约地址。金额未知（2026-12-09），主网资料未按头部认证列示依赖金额。[主网资料](https://docs.union.build/infrastructure/mainnet/)
- 已核实，`submitter=operator` 指共识轮中的验证人投票，消费签名的远端中继资格另查。同一声明的合成签名门限归 `threshold-signers`，密码假设不独立；前置权重检查本身无法确认证书内容。按认证这一直接结果初判 `direct`，远端提款须另列。[CometBLS 设计](https://docs.union.build/architecture/cometbls/)
- 已核实使用 BLS、公钥登记，无 SNARK 设置。下游 Galois 见下一条。升级控制、治理延迟、紧急升级通道及更换共识曲线的迁移阶段未知，所查主网资料未给出对应决议。[主网资料](https://docs.union.build/infrastructure/mainnet/) [签名设计](https://docs.union.build/architecture/cometbls/) · [签名电路源码](https://github.com/unionlabs/union/blob/031785bb6dc6b957c624e62bc64c184409c97d7b/galoisd/pkg/bls/api.go) · [主网](https://docs.union.build/infrastructure/mainnet/)

### Union Galois

状态：未核实

已核实两种后端；生产路由映射待核；该条的 BN254 主网接收验证仍未核实。 [BN254 实现](https://github.com/unionlabs/union/blob/031785bb6dc6b957c624e62bc64c184409c97d7b/galoisd/grpc/server.go) · [另一后端](https://github.com/unionlabs/union/blob/031785bb6dc6b957c624e62bc64c184409c97d7b/galoisd/grpc/bls12381_server.go) · [设置仪式](https://union.build/blog/union-record-groth16-trusted-setup-ceremony/)

### Succinct Telepathy / Gnosis OmniBridge 的历史 AMB 集成

状态：未核实

已核实源码与历史集成说明，Telepathy 合约库已归档；该票当前权重待核；该条的 BN254 主网接收验证仍未核实。 [StepVerifier](https://github.com/succinctlabs/telepathy-contracts/blob/0f3c6812d6bda96dde6ab7bdd8f8391c47bf5d0b/src/lightclient/StepVerifier.sol) · [Gnosis 入驻说明](https://gov.uniswap.org/t/onboarding-package-for-gnosis-chain/24166/1) · [AMB 门槛](https://docs.gnosis.io/bridges/About%20Token%20Bridges/omnibridge)

### Polyhedra zkBridge 原型

状态：未核实

已核实论文实现；各商业链对实际 prover 和 verifier 待核；该条的 BN254 主网接收验证仍未核实。 [原论文](https://rdi.berkeley.edu/zkp/zkBridge/uploads/paper.pdf) · [项目证明系统](https://docs.zkbridge.com/zkbridge-trustless-cross-chain-bridges-made-practical/proof-systems-of-zkbridge)

### Polyhedra zkLightClient / LayerZero

状态：未核实

已核实集成，V1 文档与 V2 配置须区分；逐路由 BN254 未核实；该条的 BN254 主网接收验证仍未核实。 [集成说明](https://zkbridge.com/zklightclient) · [Ethereum V2 部署目录](https://docs.layerzero.network/v2/deployments/chains/ethereum)

### Brevis zkFabric 轻客户端与资产桥 PoC

状态：未核实

已核实早期实现与 PoC，未核实生产桥路由；该条的 BN254 主网接收验证仍未核实。 [项目回顾](https://blog.brevis.network/2023/09/28/brevis-a-smart-zk-coprocessor-for-blockchains/) · [白皮书](https://get.celer.app/brevis/BrevisWhitePaper_03211833.pdf)

### MAP Protocol 1.0 / MAPO zkLightClient

状态：未核实

已核实 1.0 源码与接入说明，运行中的具体路由待核；该条的 BN254 主网接收验证仍未核实。 [接入要求](https://mapo.gitbook.io/dev-docs/protocol-1.0/chains-integration/evm-chains) · [验证器](https://github.com/mapprotocol/map-contracts/blob/b669194f6894189eeab62bfd7f0aef7b4a26d789/mapclients/zkLightClient/contracts/zk/Verifier.sol)

### Orbiter zk-SPV 仲裁

状态：未核实

已核实电路与设计，当前仲裁交易和接入率待核；该条的 BN254 主网接收验证仍未核实。 [仲裁电路](https://github.com/Orbiter-Finance/zkspv-circuits/blob/f59a74aafdae9cd9903293002adfefa3e697623f/src/arbitration/mod.rs) · [用途](https://docs.orbiter.finance/welcome/zkp-applications) · [桥协议](https://docs.orbiter.finance/welcome/bridge-protocol)

### Dogecoin 等 scrypt-PoW 链的 zk-scrypt-lightclient

状态：未核实

已核实开源实验实现，未核实生产接入；该条的 BN254 主网接收验证仍未核实。 [作者仓库](https://github.com/dedooxyz/zk-scrypt-lightclient)

### zkLink Nova 的跨链状态同步

状态：未核实

已核实历史同步设计；主结算及关停后余额见[结算验证器逐链复核](./01-rollups.md)。未取得 BN254 历史电路和跨链接收实例的一一对应，不能把整桥余额归给此消息层。 [多链状态同步](https://docs.zklink.io/architecture/settlement-layer/in-detail-multi-chain-state-synchronization)

### Lagrange State Committees

状态：未核实

已核实历史设计，曲线与活跃路由未核实；该条的 BN254 主网接收验证仍未核实。 [Lagrange 设计](https://lagrange.dev/blog/scaling-programmable-trust-on-eigenlayer-with-lagranges-state-committees-and-big-data-coprocessor)

### Electron Labs

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Hyperlane ISM

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Wormhole ZK

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Gnosis AMB

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Polyhedra DVN

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Chainlink CCIP

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### RedStone AVS

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Herodotus

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Polymer Prove API

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Supra DORA

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### API3

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Bitlayer

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### tBTC

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### deBridge

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### NEAR Rainbow Bridge

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Datachain/LCP

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Composable/Picasso

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Omni

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### t3rn

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Zeta

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Analog

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Skate

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Nil

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Astria

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)
