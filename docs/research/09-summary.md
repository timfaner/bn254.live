# BN254 验证器核对汇总

**核对日期为 2026-12-09。** 登记单位是一次实际接受证明、签名或承诺的验证流程。组件、历史验证器与实际消费方分别记账。“未知”不能转换成没有防线、没有资金或已经退役。[字段定义](../../schema/registry.ts) · [判断标准](../structure.md)

## 主网验证与字段完整度

本表按分册索引。同一部署重复出现时列出主要分册。表内包括有主网生产证据的条目，以及已登记但本轮只复核到配置的 Base。World ID v3 与 v4 分列。可建基础记录表示足以描述原生验证流程，允许保留未知字段；可更新表示具体字段已有证据，待补表示整项仍缺关键证据。可比的美元金额在下一节降序排列。

| 名称 | 分册 | loss.kind | 提交者 | 初步影响 | 字段完整度 | 关键缺项或范围 |
| --- | --- | --- | --- | --- | --- | --- |
| Abstract 批次验证 | [01](01-rollups.md#按新结构补充) | custody-funds | allowlist | guarded | 待补 | 治理或迁移阶段；金额为规范桥口径 |
| Aztec Network | [01](01-rollups.md#按新结构补充) | downstream-funds | anyone | direct | 可更新 | 覆盖具体链、治理或多分支需限定 |
| Base | [01](01-rollups.md#按新结构补充) | custody-funds | anyone（补证入口） | guarded | 可更新 | 官方主网配置可查；本轮未取得该分支的生产消费样本 |
| Cronos zkEVM 批次验证 | [01](01-rollups.md#按新结构补充) | custody-funds | allowlist | guarded | 待补 | 治理或迁移阶段；金额为规范桥口径 |
| GRVT 批次验证 | [01](01-rollups.md#按新结构补充) | custody-funds | allowlist | guarded | 待补 | 治理或迁移阶段；金额为规范桥口径 |
| Katana 执行与桥记账 | [01](01-rollups.md#按新结构补充) | custody-funds | allowlist | guarded | 待补 | 治理或迁移阶段；金额为规范桥口径 |
| Lens 批次验证 | [01](01-rollups.md#按新结构补充) | custody-funds | allowlist | guarded | 待补 | 治理或迁移阶段；金额为规范桥口径 |
| Lighter | [01](01-rollups.md#按新结构补充) | custody-funds | allowlist | guarded | 可更新 | 覆盖具体链、治理或多分支需限定 |
| Linea | [01](01-rollups.md#按新结构补充) | custody-funds | allowlist | guarded | 可更新 | 时间序列与资金口径需持续刷新 |
| Mantle | [01](01-rollups.md#按新结构补充) | custody-funds | allowlist | guarded | 可更新 | 覆盖具体链、治理或多分支需限定 |
| Scroll | [01](01-rollups.md#按新结构补充) | custody-funds | allowlist | guarded | 可更新 | 覆盖具体链、治理或多分支需限定 |
| Taiko Alethia | [01](01-rollups.md#按新结构补充) | custody-funds | allowlist | guarded | 可更新 | 覆盖具体链、治理或多分支需限定 |
| ZKsync Era | [01](01-rollups.md#按新结构补充) | custody-funds | allowlist | guarded | 可更新 | 覆盖具体链、治理或多分支需限定 |
| zk.money v6 portals | [01](01-rollups.md#按新结构补充) | custody-funds | unknown | guarded | 可更新 | 提交者未知 |
| 0xbow Privacy Pools v1 | [02](02-privacy.md#按新结构补充) | custody-funds | anyone | direct | 可更新 | 覆盖具体链、治理或多分支需限定 |
| 0xbow Privacy Pools v2 | [02](02-privacy.md#按新结构补充) | custody-funds | anyone | direct | 可更新 | 覆盖具体链、治理或多分支需限定 |
| Hinkal | [02](02-privacy.md#按新结构补充) | custody-funds | anyone | direct | 可更新 | 覆盖具体链、治理或多分支需限定 |
| Privacy Cash | [02](02-privacy.md#按新结构补充) | custody-funds | anyone | direct | 待补 | 仪式、升级权治理和迁移 |
| RAILGUN | [02](02-privacy.md#按新结构补充) | custody-funds | anyone | direct | 可更新 | 覆盖具体链、治理或多分支需限定 |
| Tornado Cash Classic | [02](02-privacy.md#按新结构补充) | custody-funds | anyone | direct | 可更新 | 时间序列与资金口径需持续刷新 |
| Tornado Cash Nova | [02](02-privacy.md#按新结构补充) | custody-funds | anyone | direct | 待补 | 治理和仪式；16-input 尚无消费样本 |
| Avail Vector / SP1 Vector | [04](04-bridges-interop.md#按新结构补充) | attestation | allowlist | guarded | 可更新 | 治理延迟、版本 SRS |
| Espresso HotShot 轻客户端 | [04](04-bridges-interop.md#按新结构补充) | attestation | operator | guarded | 可更新 | 治理时长、SRS |
| IBC Eureka 的 SP1 ICS-07 客户端 | [04](04-bridges-interop.md#按新结构补充) | attestation | allowlist | guarded | 待补 | 角色历史快照、客户端切换、SRS |
| Union CometBLS | [04](04-bridges-interop.md#按新结构补充) | attestation | operator | direct | 待补 | 治理、迁移、逐对端路由 |
| ARPA Randcast | [05](05-signatures-commitments.md#按新结构补充) | randomness | allowlist | direct（预测性） | 可更新 | 升级延迟、当期组与消费者、近期履约 |
| Celo L2 | [05](05-signatures-commitments.md#按新结构补充) | data-availability | unknown | 待核 | 待补 | 节点执行策略、独立数据源、SRS |
| drand evmnet | [05](05-signatures-commitments.md#按新结构补充) | randomness | operator | direct | 待补 | 网络治理与下游消费 |
| Aptos Keyless | [06](06-identity-login-governance.md#按新结构补充) | account-control | anyone | guarded（固定配置） | 可建基础记录 | 复签运营策略、按认证方式拆分的金额、治理延迟 |
| Binance 储备证明 | [08](08-threat-model-indirect-longtail.md#按新结构补充) | attestation | operator 发布 / anyone 本地验证 | direct（声明） | 待补 | 具体报告、参数映射及发布治理 |
| Self / OpenPassport 注册 | [06](06-identity-login-governance.md#按新结构补充) | attestation | unknown | direct（声明） | 待补 | 提交权限、升级控制、VK 仪式 |
| Sui zkLogin | [06](06-identity-login-governance.md#按新结构补充) | account-control | anyone | direct | 可建基础记录 | 按认证方式拆分的金额、治理延迟；迁移已 acknowledged |
| World ID v3 | [06](06-identity-login-governance.md#按新结构补充) | identity | anyone | direct（身份声明） | 可更新 | 逐链轮次、管理延迟、紧急通道及仪式 |
| World ID v4 | [06](06-identity-login-governance.md#按新结构补充) | identity | anyone | direct（身份声明） | 可更新 | 逐链轮次、管理延迟、紧急通道及仪式 |
| Citrea Clementine v1 | [07](07-base-layers-non-evm.md#按新结构补充) | custody-funds | unknown | 待核 | 待补 | 余额、脚本授权与治理、v2 切换 |
| Light ZK Compression | [07](07-base-layers-non-evm.md#按新结构补充) | downstream-funds | unknown | 待核 | 待补 | 下游角色、升级治理、金额、参数 |
| Solana Privacy Rings | [07](07-base-layers-non-evm.md#按新结构补充) | custody-funds | unknown | 待核 | 待补 | 证明指令、治理、VK 与金额 |

## 有可比美元读数的主网项目

已登记项目采用 **2026-12-09 13:08:44 UTC** 固定快照；另外五项采用分册记录的当日采样时间。按美元降序，四舍五入至美元。L2 数据按登记的桥托管口径；DeFiLlama 按协议适配器 TVL。两者均不能单独证明某次验证实际控制等额资金。共享托管和包装器不可重复累计。单合约归档余额另看 01、02、08；未报价的代币保留原单位。[固定快照](../../snapshots/history/2026-12-09T13-08-44Z.json) · [资金口径](../structure.md)

| 登记项 | 美元（近似） | 采集来源 |
| --- | --- | --- |
| [base/sp1-zk-proof](../../registry/projects/base.yaml) | 2,125,183,544 | l2beat |
| [lighter/rollup-verifier](../../registry/projects/lighter.yaml) | 724,842,660 | l2beat |
| [tornado-cash/pool-verifier](../../registry/projects/tornado-cash.yaml) | 433,212,274 | defillama |
| [mantle/op-succinct-verifier](../../registry/projects/mantle.yaml) | 370,409,339 | l2beat |
| [railgun/pool-verifier](../../registry/projects/railgun.yaml) | 85,187,208 | defillama |
| [linea/l1-verifier](../../registry/projects/linea.yaml) | 80,799,362 | l2beat |
| [zksync-era/l1-verifier](../../registry/projects/zksync-era.yaml) | 74,261,838 | l2beat |
| Katana | 25,165,793 | [ETHBEAT 19:00 UTC 规范桥](https://ethbeat.org/api/scaling/tvs/katana?range=7d) |
| [scroll/l1-verifier](../../registry/projects/scroll.yaml) | 17,986,769 | l2beat |
| [privacy-pools/v1-pool-verifier](../../registry/projects/privacy-pools.yaml) | 7,798,132 | defillama |
| [taiko/zk-proof-verifiers](../../registry/projects/taiko.yaml) | 7,347,832 | l2beat |
| Abstract | 6,619,695 | [ETHBEAT 19:00 UTC 规范桥](https://ethbeat.org/api/scaling/tvs/abstract?range=7d) |
| Cronos zkEVM | 6,301,868 | [ETHBEAT 19:00 UTC 规范桥](https://ethbeat.org/api/scaling/tvs/cronoszkevm?range=7d) |
| [privacy-pools/v2-pool-verifier](../../registry/projects/privacy-pools.yaml) | 3,300,775 | defillama |
| Privacy Cash | 1,461,866 | [DeFiLlama 14:18:35 UTC 协议池](https://api.llama.fi/protocol/privacy-cash) |
| Lens | 295,024 | [ETHBEAT 19:00 UTC 规范桥](https://ethbeat.org/api/scaling/tvs/lens?range=7d) |
| [hinkal/pool-verifier](../../registry/projects/hinkal.yaml) | 135,694 | defillama |
| [aztec/zk-money-portals](../../registry/projects/aztec.yaml) | 123,881 | defillama |

另有以原币计量的余额。例如 Tornado Cash Nova 在 Gnosis 区块 49,705,612 的单池读数为 450.7391167467748 WETH。GRVT 的适配器未返回可归属金额。World ID 的身份声明、drand 的随机性、Binance 的负债说明均没有可直接相加的托管美元值。[01](01-rollups.md) · [02](02-privacy.md) · [05](05-signatures-commitments.md) · [06](06-identity-login-governance.md) · [08](08-threat-model-indirect-longtail.md)

## 共用关系与去重

| 组件或验证路径 | 消费者及记录单位 |
|---|---|
| SP1 网关、PLONK 与 Groth16 | Base、Mantle、Taiko 等结算路径见 01。Avail Vector 和 IBC Eureka 的实际样本分别落到 PLONK 与 Groth16；Willow 的演示也走 Groth16。程序密钥、外层验证器和单个网关路由分别记录。[01](01-rollups.md) · [03](03-proof-infrastructure.md) · [04](04-bridges-interop.md) · [08](08-threat-model-indirect-longtail.md) |
| ZKsync Boojum、Airbender 和 ZK Stack | 按链和协议版本记录。Era 的验证交易或治理公告不能替代 Abstract、GRVT、Lens 等链的独立证据。[01](01-rollups.md) · [03](03-proof-infrastructure.md) |
| RISC Zero、OpenVM | RISC Zero 的 Groth16 包装与 Taiko 等下游相关；OpenVM 与 Scroll 相关。guest 的预编译和最终验证分别登记。[组件目录](../../registry/components/) · [01](01-rollups.md) · [03](03-proof-infrastructure.md) |
| EigenLayer middleware / EigenDA | 公钥登记、AVS 证书和 KZG 分片验证是不同检查。Celo 等消费端另行登记，AVS 之间的有效公钥及权重须逐一对应。[05](05-signatures-commitments.md) · [08](08-threat-model-indirect-longtail.md) |
| Aztec rollup / zk.money portal | 依赖关系沿 portal 指向 rollup。特定 portal 的附加签名只对该路径成立，历史 Aztec Connect 单独核账。[Aztec 登记](../../registry/projects/aztec.yaml) · [02](02-privacy.md) |
| Semaphore / World ID、隐私池、身份证明 | 共用电路家族不代表同一验证密钥。应以树深、版本、应用和具体 wrapper 区分。身份与资金分账。[02](02-privacy.md) · [06](06-identity-login-governance.md) |
| Aztec Ignition、Powers of Tau 和应用第二阶段 | KZG/PLONK 可复用同一通用 SRS；Groth16 的第一阶段来源不能替代电路第二阶段的产物。分册中未能与链上 VK 匹配的仪式保持未知。[设置登记](../../registry/setups.yaml) · [03](03-proof-infrastructure.md) · [08](08-threat-model-indirect-longtail.md) |

同一历史 verifier 的复用还包括 Astar、GPT、Witness、Wirex 的 FFLONK 部署；ZERO 与 ZKcandy、Wonder 与 LaChain 各有共用路由。复用同一地址不构成各链同时切换的证据。[逐链部署与原始配置](01-rollups.md)

## 与现有登记逐项对照

当前 13 个项目有 15 个验证器。下表区分可改值与仅需补充的适用范围。每行的分册列出外部证据和取证限制。

| 登记记录 | 差异或仍需复核的边界 |
|---|---|
| [Aztec / rollup-verifier](../../registry/projects/aztec.yaml) | downstream-funds 与 portal 的托管金额重叠。核账时区分现行 Aztec Network 和旧 Aztec Connect。[01](01-rollups.md) |
| [Aztec / zk-money-portals](../../registry/projects/aztec.yaml) | all-of 限该 portal 的额外签名。须按具体 portal 核对接线和额度，旧系统余额单列。[02](02-privacy.md) |
| [Base / sp1-zk-proof](../../registry/projects/base.yaml) | 可将 verifyProposalProof 补证入口的 submitter 由 unknown 改成 anyone；范围限该入口。可替代的 TEE 分支不能单独拦截 ZK 路径。单证明延迟与暂停需合看，网关有新路由不能证明 Base 已采用。[01](01-rollups.md) · [03](03-proof-infrastructure.md) |
| [Hinkal / pool-verifier](../../registry/projects/hinkal.yaml) | 细分共享一期与专用 VK；治理时锁仍需按链核实。[02](02-privacy.md) |
| [Lighter / rollup-verifier](../../registry/projects/lighter.yaml) | allowlist 限通常验证路径，紧急模式需分开。[01](01-rollups.md) |
| [Linea / l1-verifier](../../registry/projects/linea.yaml) | 区分许可提交与接收最终状态两个入口；此轮未确认新的迁移生效高度。[01](01-rollups.md) |
| [Mantle / op-succinct-verifier](../../registry/projects/mantle.yaml) | 许可提议者和证明本体验证属于不同层；区分上游 SP1 公告与 Mantle 的实际切换。[01](01-rollups.md) |
| [Privacy Pools / v1](../../registry/projects/privacy-pools.yaml) | 需把旧池活动、余额和 V2 的迁移证据分开；以 02 的版本取证为准。[02](02-privacy.md) |
| [Privacy Pools / v2](../../registry/projects/privacy-pools.yaml) | 单列正常提现、紧急退出和暂停的作用对象，资产适配器不能代替逐池余额。[02](02-privacy.md) |
| [RAILGUN / pool-verifier](../../registry/projects/railgun.yaml) | 钱包密钥、证明和应用筛查分开，具体电路 VK 与消费方不能由共用前端推定。[02](02-privacy.md) · [08](08-threat-model-indirect-longtail.md) |
| [Scroll / l1-verifier](../../registry/projects/scroll.yaml) | allowlist 的证据限普通运营者路径；其他模式要另证。[01](01-rollups.md) |
| [Taiko / zk-proof-verifiers](../../registry/projects/taiko.yaml) | 所查 ZkRequiredVerifier 要求恰好两份兼容子证明、其中至少一份 ZK；any-of 不足以表达这个组合门槛。PLONK 与 Groth16 的设置需分支登记。[01](01-rollups.md) · [03](03-proof-infrastructure.md) |
| [Tornado Cash / pool-verifier](../../registry/projects/tornado-cash.yaml) | Classic 按实例与面额验账，不能将项目 TVL 全归到单一池或延伸到其他产品。[02](02-privacy.md) |
| [World ID / membership-proof-verifier](../../registry/projects/world-id.yaml) | World Chain 已核实的 v3、v4 接口可把 submitter=unknown 更新为 anyone，upgradeability 可由 unknown 更新为 upgradeable；生产调用和升级代理按版本分别登记。[06](06-identity-login-governance.md) |
| [ZKsync Era / l1-verifier](../../registry/projects/zksync-era.yaml) | any-of 需附实际版本和开关；Airbender Prime 的公告不能替代每条链强制使用独立证明的配置或调用。[01](01-rollups.md) · [03](03-proof-infrastructure.md) |

共用组件中，SP1 的一个 trustedSetup 值不能涵盖两种包装。EigenLayer 的组件描述也应标明 AVS、quorum 与参考区块。RISC Zero 和 OpenVM 的共用记录未发现可以统一替全部生产用户填写的迁移高度。[组件登记](../../registry/components/) · [03](03-proof-infrastructure.md) · [05](05-signatures-commitments.md)

## 尚未查清及入库边界

- **可直接更新的字段**包括 World ID 的提交权限与版本化生产调用、Avail Vector 和 Espresso 的许可开关、历史 Axiom 的角色与七天升级时锁、Aptos Keyless 在指定账本的独立复签，以及历史 ZKP2P 合约的 USDC 余额。Lido 的零地址适合写入“该高度未启用”的证据说明。[01](01-rollups.md) · [03](03-proof-infrastructure.md) · [04](04-bridges-interop.md) · [06](06-identity-login-governance.md) · [08](08-threat-model-indirect-longtail.md)
- **整条入库的判断**见主表的“字段完整度”。可建基础记录时仍应保留待核字段。样本区块只证明至迟在此高度使用；首个切换区块需要配置变更、历史日志或前后连续状态。[03](03-proof-infrastructure.md) · [04](04-bridges-interop.md)
- **归档项目**在有明细时注明资产、合约、区块与计价方法。余额未知与实际读取为零必须分开；旧轮次、奖励预算和产品总 TVL 均不能补齐余额。[01](01-rollups.md) · [02](02-privacy.md) · [08](08-threat-model-indirect-longtail.md)
- **待补字段**集中在管理员和紧急角色的固定高度快照、暂停对在途提款的效果、具体 VK 与仪式 transcript 的对应，以及原生链、链下 attestation 和没有专门枚举的游戏状态。schema 的 contracts 对非 EVM 地址及 loss.owner 对无托管声明的表达有限。[schema](../../schema/registry.ts) · [06](06-identity-login-governance.md) · [07](07-base-layers-non-evm.md) · [08](08-threat-model-indirect-longtail.md)

### 迁移与归档的可复核节点

| 对象 | 最强证据和结论 |
|---|---|
| SP1 公共网关 | Ethereum **24,894,712** 注册 v6.1.0 的 Groth16 与 PLONK。到 **26,593,662** 两路仍为 BN254。12 月 8 日的 BLS12-381 外层迁移取 `plan-announced`。此次未定位首次生产启用新曲线的回执。[注册交易](https://etherscan.io/tx/0xc3a2e684bea302a0f8bd11ab21ad8e7feb49e0f4453d4341f4688081e79a927b) · [网关与冻结事件](03-proof-infrastructure.md) |
| SP1 下游 | Mantle **26,593,468**、Taiko **26,593,620**、Katana 的桥记账 **26,593,586** 均取得 BN254 实际调用；Base **25,625,906** 是路由注册。Avail Vector **26,593,308** 走 PLONK，IBC Eureka **26,593,082** 走 Groth16。以上均为 Ethereum 高度。[Rollup 证据](01-rollups.md) · [两个轻客户端的回执](04-bridges-interop.md) |
| ZKsync 与下游 | Ethereum 上 Era **26,593,142**、Abstract **26,592,411**、Lens **26,593,457**、Cronos zkEVM **26,591,783** 到达 FFLONK；GRVT **26,593,648** 到达 PLONK。这五个样本仍有 BN254 依赖，不能据此推导 Airbender Prime 的首次强制执行高度。[五组交易及调用树](01-rollups.md) |
| Citrea、Zcash | Citrea L2 **15,759,000** 完整激活 SP1 的里程碑可登记；Bitcoin 侧 Clementine v2 仍需其自己的启用证据。Zcash **419,200** 是旧 Sprout 证明路径更替的边界，Sprout 池剩余价值需按此后提现规则解释。[主网升级与退出规则](07-base-layers-non-evm.md) |
| 历史余额 | ZKP2P V1 的 Base Ramp 在 **68,287,823** 有 **3 USDC**。Elusiv 老池在 Solana finalized slot **479,538,679 / 479,538,884** 查得 SOL、USDC、USDT、BONK；四项约 **22.67 美元**，另有未归属代币，其旧程序的曲线及可兑付份额仍待核。Light v1 旧资金账户在 Solana slot **479,539,413** 的租金外余额为 **0.231345224 WSOL**，用户可兑付份额未知。Nocturne 和 zkBob 的退出期余额与口径见 02。[ZKP2P](08-threat-model-indirect-longtail.md) · [Elusiv](07-base-layers-non-evm.md) · [退场池](02-privacy.md) |
