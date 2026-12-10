# 隐私协议中的 BN254 依赖

调研日期为 2026-12-09。下面区分验证器实现、历史版本和现网部署。假设配对证明的可靠性失效，验证结果对状态转换的担保会减弱。仅凭这一假设推不出历史收付款人身份或密文私钥。资金规模采用下表后的协议级 TVL 快照。未列出金额的项目均为未知，协议总体数值可能跨链或跨版本，不等于某一验证器涉及的资产。未对部署字节码作独立快照。

| 项目及组件 | 链及用法 | 证明系统、设置与其他原语 | 条件性影响、独立控制 | 状态与证据 |
|---|---|---|---|---|
| Light Protocol v1 shielded pool | Solana，链上证明验证 | 项目明确写明 BN254 Groth16；仪式未核实 | 转账有效性依赖证明。额外控制未知 | 历史版本，已核实协议设计。[v1 技术说明](https://github.com/Lightprotocol/light-protocol-v1/blob/main/DOCUMENTATION.md) |
| Zcash Sprout | Zcash，协议原生验证 | 初代 BCTV14，Sapling 升级后的 Sprout JoinSplit 改用 BLS12-381 Groth16 | 评估历史证明须考虑区块高度。ZIP 211 已限制新价值进入 Sprout | 已核实换代；主网区块 3,659,008 的 Sprout 余额为 12,224.21094946 ZEC，当前新交易按升级后规则验证。[固定区块核查](07-base-layers-non-evm.md) [协议规范](https://zips.z.cash/protocol/sapling.pdf) · [升级讨论](https://github.com/zcash/zcash/issues/4491) |
| Tornado Cash Classic | Ethereum，链上证明验证 | Groth16，BN254 预编译及域参数见源码；仪式未复核 | 固定面额池的取款资格依赖证明。独立控制未核实 | 已核实验证器，现网状态未知。[验证器](https://github.com/tornadocash/tornado-core/blob/1ef6a263ac6a0e476d063fcb269a9df65a1bd56a/contracts/Verifier.sol) |
| Tornado Cash Nova | Gnosis Chain，链上证明验证 | 官方列出 2 输入与 16 输入两个验证器；未独立核实参数 | 私密余额转换依赖证明；OmniBridge 是跨链组件，独立约束未知 | 已核实历史部署清单，BN254 实例未核实。[官方合约清单](https://github.com/tornadocash-community/docs/blob/en/general/tornado-cash-smart-contracts.md) |
| 0xbow Privacy Pools | EVM，链上证明验证 | Circom、Groth16 和 BN254，仪式未复核 | 提款依赖状态树和 ASP 树成员资格，两项约束在同一电路内 | 已核实源码，活跃部署未独立复核。[电路](https://github.com/0xbow-io/privacy-pools-core/blob/main/packages/circuits/README.md) · [验证器](https://github.com/0xbow-io/privacy-pools-core/blob/df4bf730214bf9d0c717a9258f7a74861758c269/packages/contracts/src/contracts/verifiers/WithdrawalVerifier.sol) |
| RAILGUN | EVM，链上证明验证 | 多输入/输出规格的 SNARK 验证密钥。具体仪式未核实 | 涉及屏蔽 UTXO 的支出授权。广播者负责提交交易 | 已核实协议及可配置验证密钥的实现；部署版本未知。[协议](https://docs.railgun.org/wiki/learn/privacy-system) · [验证入口](https://github.com/RAILGUN-Privacy/contract/blob/36bcf5ed7cf94bfafb6e1a303e1832c769c16780/contracts/logic/Verifier.sol) |
| Hinkal | EVM，链上证明验证 | BN254 Groth16、Poseidon、Baby Jubjub；Hermez 第一阶段加各电路第二阶段 | 私密交易的余额约束依赖验证器；其他权限未知 | 已核实项目技术说明，现网版本未复核。[密码原语及仪式](https://hinkal.io/docs/protocol-setup-cryptographic-primitives) |
| Aztec Connect / zk.money | Ethereum，链上证明验证 | 历史 PLONK 系 rollup；本轮未复核 SRS | 影响历史 rollup 结算；有退出机制 | 已弃用，2023-03-21 停收存款；停服页列出退出和自行运行软件方式。新 Aztec 见 rollup 篇。[退役公告](https://docs.aztec.network/aztec_connect_sunset) |
| Renegade Stylus Darkpool | Arbitrum，链上证明验证 | PLONK、KZG 及 BN254，账本树用 Poseidon2；仪式未知 | 私密交易结算依赖证明；该版本通过可升级代理管理 | 已核实 Stylus 设计；其他版本及 Base 部署未核实。[协议设计](https://github.com/renegade-fi/renegade-stylus-contracts/blob/main/docs/specification.md) · [KZG 逻辑](https://github.com/renegade-fi/renegade-stylus-contracts/blob/main/contracts-core/src/verifier/mod.rs) · [曲线依赖](https://github.com/renegade-fi/renegade-stylus-contracts/blob/main/Cargo.toml) |
| zkBob 转账验证器 | Polygon、Optimism；项目也列出 Tron，链上证明验证 | prodV2 使用 BN254 配对；仪式未复核 | 私密余额转移依赖证明；项目列明存取限额 | 已核实 EVM 实现及项目声明。2026-06-05 发现问题后转为只提现，公告未将此归因为 BN254 密码分析。[生产版本源码](https://github.com/zkBob/zkbob-contracts/blob/a0560abf0a7ffc6972ad423dc7c9af0a91ba58f5/src/zkbob/verifiers/prodV2/TransferVerifier.sol) · [状态及支持链](https://github.com/zkBob/docs) |
| Privacy Cash | Solana，链上证明验证 | Groth16 调用 alt_bn128 系统接口，沿用 Light 验证器实现；仪式未知 | 提款资格依赖证明；README 说明可将程序升级权移交多签，当前权限未知 | 已核实源码；官方报告其链上构建已验证，本次未复验。[Solana 验证器](https://github.com/Privacy-Cash/privacy-cash/blob/f79b82ffccdbdc086da80dc18a3d99f43b5aa52c/anchor/programs/zkcash/src/groth16.rs) · [项目说明](https://github.com/Privacy-Cash/privacy-cash) |
| Paladin 的 Zeto 匿名代币 | EVM，链上证明验证 | anon 验证器给出 BN254 的 q、r 与 Groth16 形式；各电路参数来源未知 | 转账规则依赖电路；发行方、KYC 等权限按代币实现确定 | 已核实开源实现。Paladin 是上层应用栈，每个发行实例要另核。[Zeto](https://lfdt-paladin.github.io/zeto/latest/) · [anon 验证器](https://github.com/LFDT-Paladin/zeto/blob/bd5bae977f2195386e4f78f4c87390823c522e1f/solidity/contracts/verifiers/impl/anon.sol) |
| Nocturne JoinSplit | Ethereum，链上证明验证 | Groth16，独立 JoinSplit 验证密钥；仪式未知 | 私密记账的输入、输出关联依赖证明；其他控制未知 | 已核实历史代码，关闭后的退出状态未核实。[JoinSplit](https://github.com/nocturne-xyz/protocol/blob/b750bc45a87bb65dfe0a1a3e0ebb0141b63b1138/packages/contracts/contracts/JoinSplitVerifier.sol) |
| EY Nightfall 3 | EVM，链上证明验证 | 验证器给出 BN254 标量域，使用配对库；仪式未知 | 隐私交易证明的可靠性影响争议判定；需要结合该版乐观 rollup 流程评估 | 已核实 v3 实现；未外推到其他 Nightfall 版本或生产部署。[v3 验证器](https://github.com/EYBlockchain/nightfall_3/blob/6571c59e5cde8dc14de40e2968d14c1bd31e031a/nightfall-deployer/contracts/Verifier.sol) |
| Panther Protocol 证明库 | EVM 项目，链下生成及验证工具 | snarkjs Groth16，源码显式列出 BN254 标量域；仪式未复核 | 依赖此电路的交易有效性需复评；未知哪些池使用此版本 | 已核实库，链上部署未核实。[密码库](https://github.com/pantherprotocol/panther-core/blob/16857662efbe67c566b0f63e6a31ab07b87c721f/crypto/src/base/groth16.ts) |
| MantaPay | Manta/Kusama 生态，协议原生验证候选 | 构建配置包含 Groth16、ark-bn254、ark-ed-on-bn254；参数包区分不同功能 | 若运行时启用同一后端，私密转账正确性依赖该证明；第二道防线未知 | 已核实库依赖；运行时版本、激活链及当前状态未核实。[manta-pay 配置](https://github.com/Manta-Network/manta-rs/blob/main/manta-pay/Cargo.toml) |
| Elusiv | Solana，链上证明验证候选 | 主网曾部署隐私支付；证明曲线及仪式未核实 | 转账规则和额外控制待核 | 已弃用，已核实团队退役公告，旧部署版本仍待确认。[主网上线](https://medium.com/elusiv-privacy/elusiv-is-live-on-solana-mainnet-a41bac88bfad) · [退役公告](https://medium.com/elusiv-privacy/sunsetting-elusiv-transitioning-towards-the-future-of-privacy-and-confidentiality-0b078e9bcfac) |
| Dark Null Protocol | Solana devnet，链上证明验证 | Groth16 BN254；仪式未知 | 项目另有金额检查及收款人签名，承诺公开可关联存取 | 已核实项目发布的开发网材料，未核实主网。[公开实现与实验记录](https://github.com/Parad0x-Labs/Dark-Null-Protocol) |
| Webb / Tangle VAnchor | EVM，链上证明验证 | 项目包含 Groth16 第二阶段和 Poseidon VAnchor 脚本；具体部署曲线待核 | 私密跨池余额与成员资格依赖证明，其他控制未知 | 已核实项目代码结构，现网未知。[代码与仪式脚本](https://github.com/tangle-network/protocol-solidity) |
| Light Protocol ZK Compression | Solana，链上证明验证 | 提供 alt_bn128 Groth16 验证库 | 压缩账户状态的成员资格被验证；账户压缩本身不保证交易隐私 | 已核实代码库，具体消费程序及版本见底层链篇。[主仓库](https://github.com/Lightprotocol/light-protocol) · [验证器](https://github.com/Lightprotocol/groth16-solana) |

12 月 6 日 0xbow 说明，v1 合约不可升级，v2 支持升级，团队正在调整 v2 的密码方案。RAILGUN 当日披露可通过质押治理升级。两则公告均未给出替代验证器已在主网生效的区块。[0xbow 公告](https://x.com/0xprivacypools/status/2129629170187575508) · [RAILGUN 公告](https://x.com/RAILGUN_Project/status/2129601273343402406)

### 资金规模

以下是 DefiLlama 协议聚合接口在 **2026-12-09 UTC** 返回的最新记录，单位为美元，四舍五入。各接口末条记录的 UTC 时间分别为 Hinkal 12:02:59、Nocturne 13:36:23、Panther 10:58:35、Privacy Cash 14:18:35、Privacy Pools 14:08:11、RAILGUN 14:08:11、Renegade 12:35:35、Tornado Cash 14:08:35、zkBob 14:08:11。九项均已复读；这些记录分属不同采样时点。协议模块间的资金不能按表中每个验证器重复计算。Nocturne 的数值只能说明该统计口径仍记录资产，其运行状态须另核。

| 协议 | 协议级 TVL | 协议 | 协议级 TVL |
|---|---:|---|---:|
| [Hinkal](https://api.llama.fi/protocol/hinkal) | 135,694 | [Nocturne](https://api.llama.fi/protocol/nocturne) | 47,527 |
| [Panther Protocol](https://api.llama.fi/protocol/panther-protocol) | 67 | [Privacy Cash](https://api.llama.fi/protocol/privacy-cash) | 1,461,866 |
| [Privacy Pools](https://api.llama.fi/protocol/privacy-pools) | 11,135,702 | [RAILGUN](https://api.llama.fi/protocol/railgun) | 85,047,059 |
| [Renegade](https://api.llama.fi/protocol/renegade) | 0 | [Tornado Cash](https://api.llama.fi/protocol/tornado-cash) | 439,345,982 |
| [zkBob](https://api.llama.fi/protocol/zkbob) | 193,131 | | |

## 确认不使用 BN254

以下结论限于列出的组件。

- **Namada MASP** 的支出描述使用 BLS12-381 的证明及 Jubjub 价值承诺。[账本规范](https://specs.namada.net/modules/masp/ledger-integration)
- **Penumbra** 的原生嵌入群是 decaf377，定义在 BLS12-377 标量域上。[曲线实现](https://github.com/penumbra-zone/decaf377)
- **Aleo** 的原生 SNARK 用 BLS12-377，电路内用 Edwards BLS12。[官方曲线说明](https://docs.aleo.org/learn/advanced/cryptography/the-aleo-curves/index.html)
- **Fluidkey** 的 stealth 地址派生使用 secp256k1。**Umbra** 的 EVM 支付按发送方与接收方的密钥派生隐身地址。[Fluidkey SDK](https://github.com/fluidkey/fluidkey-stealth-account-kit/blob/main/src/generateStealthAddresses.ts) · [Umbra 技术 FAQ](https://app.umbra.cash/faq)
- **Miden VM 私密交易**使用 STARK。其与以太坊之间可能另有结算层包装，需要独立验证。[Miden FAQ](https://github.com/0xMiden/docs/blob/main/docs/builder/faq.md)

- **Iron Fish** 使用 Groth16/BLS12-381 与 Jubjub 处理原生屏蔽交易。**Mina** 的 Kimchi 递归证明使用 Pallas、Vesta。[Iron Fish 密码原语](https://ironfish.network/learn/whitepaper/protocol/crypto-primitives) · [Mina 术语表](https://docs.minaprotocol.com/glossary)

## 没查清的线索

- Tornado 社区部署表覆盖多网络的池；Cyclone、Typhoon、各 BSC、Polygon 或 Arbitrum 分叉需逐一查验证器与实际部署的匹配情况。同名项目和分叉仓库不足以确认证明参数。[社区部署表](https://github.com/tornadocash-community/docs/blob/en/general/tornado-cash-smart-contracts.md)
- Payy 发布了隐私支付桥 SDK；旧版 Payy 钱包与新链的验证器以及仪式未核实。[Payy 项目](https://payy.network/)
- Labyrinth、Curvy、Fluid、Veil Cash、Houdini、Nucleus、Singularity、Silent Protocol、Arcium、TRON/BNB 原生屏蔽代币和基于隐私协议的 intents 钱包，本轮未把对应部署的证明类型、曲线和版本逐一核对。TRON 原生屏蔽代币须与在 Tron 部署的 zkBob 产品分别登记。
- Zcash 的历史参数与新块验证规则须按激活高度使用；该日的 Sprout 余额已按区块核实，见主表。Light v1 与新压缩账户协议也须按版本分别统计。


## 按新结构补充

复核日期 2026-12-09。状态“未核实”和“共用组件”为证据标记，不能直接作为注册表 status。归档时，旧证明验证、当前资产归属和退场领取分开判断。下文的“初评”表示依据所列范围作出的判断；证据不足处保留未知。[结构 §3–4](../structure.md) · [枚举](../../schema/registry.ts)

### Light Protocol v1 shielded pool

状态：legacy

已核实 2026-12-09 Solana 主网旧配置的 WSOL 账户在 finalized slot 479,539,413 持有 0.231345224 WSOL。旧版本的 VK 与线上二进制映射仍未核实，剩余用户可兑付份额未知。完整字段及来源见 [07 的 Light v1](07-base-layers-non-evm.md#light-protocol-v1-shielded-pool)。

### Zcash Sprout

状态：retired

已核实共识规则在 Sapling 激活高度 419,200 起改用 BLS12-381 Groth16 接收新 Sprout JoinSplit，旧 BCTV14 路径迁移 `completed`。遗留账面余额见 07 固定区块，不能计给旧验证器。[固定区块核查](07-base-layers-non-evm.md) · [协议规范](https://zips.z.cash/protocol/sapling.pdf) · [升级讨论](https://github.com/zcash/zcash/issues/4491) · [主网激活参数](https://zips.z.cash/zip-0252)

### Tornado Cash Classic

状态：live

已核实的生产范围见[ETHBEAT 1](https://ethbeat.org/privacy/projects/tornado-cash)。

- 损失 `custody-funds`，承担者 `project-custody`。数额见本节末尾的金额口径。 [登记证据索引](../../registry/projects/tornado-cash.yaml)
- 验证（已核实目录） evm-contract，检查 `proof`；角色 `sole-gate`。ethereum `0xce172ce1F20EC0B3728c9965470eaf994A03557A`。[ETHBEAT 1](https://ethbeat.org/privacy/projects/tornado-cash)
- 提交者 已核实协议或目录 `anyone`。池 withdraw 调用者可与收款人不同。 [ETHBEAT 1](https://ethbeat.org/privacy/projects/tornado-cash)
- 初评 `direct`。已核实固定面额池的提现验证。独立的事前第二检查未见；诚实仪式 `honest-setup` 见 08。 [ETHBEAT 1](https://ethbeat.org/privacy/projects/tornado-cash)
- 升级 `immutable`。所列 Classic 池及其验证依赖不可升级；无合约内迁移时延或紧急替换。 [ETHBEAT 1](https://ethbeat.org/privacy/projects/tornado-cash)
- 迁移 `no-response`。截至 12 月 9 日，列出的项目公开渠道未见明确迁移方案（限定检索范围）。 [ETHBEAT 1](https://ethbeat.org/privacy/projects/tornado-cash) · [ETHBEAT ZK catalog 2](https://ethbeat.org/zk-catalog/tornado-cash) · [tornado-core repository (circuits and verifier) 3](https://github.com/tornadocash/tornado-core) · [Ethereum Foundation 4](https://blog.ethereum.org/2026/12/06/bn254-security-warning) · [ETHBEAT 5](https://ethbeat.org/privacy/bn254-flows)
- 共用 已核实目录标注 `groth16`、设置 `tornado-cash`。[登记证据索引](../../registry/projects/tornado-cash.yaml)

### Tornado Cash Nova

状态：live

更正主表的“BN254 实例未核实”。Gnosis **49,659,632** 成功交易到达官方 2-input 验证器 `0xDF3A408c53E5078af6e8fb2A85088D46Ee09A61b`；相同高度代码包含 BN254 标量模数。16-input 地址已查到相同模数，该笔未选用它。[Gnosis 主网交易](https://gnosisscan.io/tx/0x6adb141cc49ea8ca6a9ab6735c14828727d6b75984e97bea010e38589c4f743d) · [官方合约清单](https://github.com/tornadocash-community/docs/blob/en/general/tornado-cash-smart-contracts.md)

- 损失 `custody-funds` / `project-custody`，私密池用户。Gnosis **49,705,612** 对池执行 bridged WETH 的 balanceOf 为 450.7391167467748 WETH；跨链待处理资产及全协议美元总额未知。[代币](https://gnosisscan.io/token/0x6a023ccd1ff6f2045c3309768ead9e68f978f6e1) · [区块](https://gnosisscan.io/block/49705612)
- 验证与提交 `evm-contract` / `proof`；池内支出资格初评 `sole-gate`；公开 transact 对应 `anyone`。[池合约](https://github.com/tornadocash/tornado-nova/blob/master/contracts/TornadoPool.sol)
- 防线 初评 `direct`，限池内普通支出。根、nullifier 与公开输入绑定没有独立复核原始花费权；OmniBridge 是跨链边界，没有确认它独立逐笔复核池内转账。独立延迟、暂停及触发权限未核实。[池合约](https://github.com/tornadocash/tornado-nova/blob/master/contracts/TornadoPool.sol)
- 升级与迁移 已核实治理可调部分配置。代理升级管理员、普通／紧急延时、替换曲线阶段未知。[池合约](https://github.com/tornadocash/tornado-nova/blob/master/contracts/TornadoPool.sol) · [官方合约清单](https://github.com/tornadocash-community/docs/blob/en/general/tornado-cash-smart-contracts.md)
- 共用 2 输入与 16 输入 Groth16 属 Nova 专用验证器；仪式与 Classic 是否共用未知。[官方合约清单](https://github.com/tornadocash-community/docs/blob/en/general/tornado-cash-smart-contracts.md)

### 0xbow Privacy Pools v1

状态：live

已核实的生产范围见[ETHBEAT 1](https://ethbeat.org/privacy/projects/privacy-pools)。

- 损失 `custody-funds`，承担者 `project-custody`。数额见本节末尾的金额口径。 [登记证据索引](../../registry/projects/privacy-pools.yaml)
- 验证（已核实目录） evm-contract，检查 `proof`；角色 `sole-gate`。ethereum `0xa45ACa8604a73D80C551fAad6355A5c3A5565eC6`、ethereum `0x022891F938Ae7fDC8Ab9Ead0FBf50aBA8C897D6d`。[ETHBEAT 1](https://ethbeat.org/privacy/projects/privacy-pools)
- 提交者 已核实协议或目录 `anyone`。池支持公开退出，普通转发器另受 Entrypoint 配置约束。 [ETHBEAT 1](https://ethbeat.org/privacy/projects/privacy-pools)
- 初评 `direct`。ASP 成员关系在同一电路证明，独立＝否；Entrypoint 治理权限未覆盖每一条池级提款路径，损失前＝未获保证。 [ETHBEAT 1](https://ethbeat.org/privacy/projects/privacy-pools)
- 升级 `immutable`。既有池/VK 不可升级；Entrypoint 治理另计。 [ETHBEAT 1](https://ethbeat.org/privacy/projects/privacy-pools)
- 迁移 `acknowledged`。按公告进展记录，替换首次生效高度未知。 [ETHBEAT 1](https://ethbeat.org/privacy/projects/privacy-pools) · [ETHBEAT ZK catalog 2](https://ethbeat.org/zk-catalog/privacy-pools) · [0xbow statement on BN254 (thread) 3](https://x.com/0xprivacypools/status/2129629164882006054) · [Ethereum Foundation 4](https://blog.ethereum.org/2026/12/06/bn254-security-warning)
- 共用 已核实目录标注 `groth16`、设置 `privacy-pools-v1`。[登记证据索引](../../registry/projects/privacy-pools.yaml)

### 0xbow Privacy Pools v2

状态：live

已核实的生产范围见[ETHBEAT 1](https://ethbeat.org/privacy/projects/privacy-pools-v2)。

- 损失 `custody-funds`，承担者 `project-custody`。数额见本节末尾的金额口径。 [登记证据索引](../../registry/projects/privacy-pools.yaml)
- 验证（已核实目录） evm-contract，检查 `proof`；角色 `sole-gate`。ethereum `0xEe96Ca04d2Ab2eC9A8803eb78F39b2875dFF6fdf`、ethereum `0x5a06582115953E2cAbeD8e6A0EeAE35BA430118f`、ethereum `0x21347145497569b34efAB7d73952208866520042`、ethereum `0x0e13d94235d8a0d8f9fC3B63BB41D666eF0677Ed`、ethereum `0xC5E1D9D9CF12E796Ec8E072646c6BF29A1e55382`、ethereum `0x3ee4A00e0ba1AC0Ef8aD3e4b541CA42FBB4592c3`、ethereum `0xfa0138C5dE45E520AbA349BE38a827DAb470f70A`、ethereum `0x338625F2199675D2aC4Fbf7A89567864ac990710`、ethereum `0xAc716f21626994c4264eA457Fe208071050611B5`、ethereum `0xB8aa00333b8D6958da72A15D59179BbDD1e49064`、ethereum `0xF1C6c55B70EC3Df923f5E9bcd64aee5c3073C42c`、ethereum `0x62Cf8963300F284016daE0cD19f5D9BC60846a46`、ethereum `0x579f6734d35937b8432BA8FfC17C3120eb657c82`。[ETHBEAT 1](https://ethbeat.org/privacy/projects/privacy-pools-v2)
- 提交者 已核实协议或目录 `anyone`。池提款检查证明，公开提交与管理者更换 VK 的权限分开。 [ETHBEAT 1](https://ethbeat.org/privacy/projects/privacy-pools-v2)
- 初评 `direct`。`pausable` 独立＝是，必在损失前＝否。管理多签可以暂停，未见强制等待期；名单关系和提款由同一证明约束。 [ETHBEAT 1](https://ethbeat.org/privacy/projects/privacy-pools-v2)
- 升级 `upgradeable`。2/4 管理多签可无延时更换验证器；未确认另有专门紧急门槛。 [ETHBEAT 1](https://ethbeat.org/privacy/projects/privacy-pools-v2)
- 迁移 `acknowledged`。按公告进展记录，替换首次生效高度未知。 [ETHBEAT 1](https://ethbeat.org/privacy/projects/privacy-pools-v2) · [ETHBEAT ZK catalog 2](https://ethbeat.org/zk-catalog/privacy-pools-v2) · [0xbow on upgrading v2 and moving from v1 (thread) 3](https://x.com/0xprivacypools/status/2129629170187575508) · [DefiLlama 4](https://api.llama.fi/protocol/privacy-pools-v2)
- 共用 已核实目录标注 `groth16`、设置 `privacy-pools-v2`。[登记证据索引](../../registry/projects/privacy-pools.yaml)

### RAILGUN

状态：live

已核实的生产范围见[ETHBEAT 1](https://ethbeat.org/privacy/projects/railgun)。

- 损失 `custody-funds`，承担者 `project-custody`。数额见本节末尾的金额口径。 [登记证据索引](../../registry/projects/railgun.yaml)
- 验证（已核实目录） evm-contract，检查 `proof`；角色 `sole-gate`。ethereum `0xFA7093CDD9EE6932B4eb2c9e1cde7CE00B1FA4b9`。[ETHBEAT 1](https://ethbeat.org/privacy/projects/railgun)
- 提交者 已核实协议或目录 `anyone`。transact / unshield 可由广播者提交。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/railgun/discovered.json)
- 初评 `direct`。治理换钥独立＝是、损失前＝未获保证。广播者可代付，未见独立的强制联署或提款等待期。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/railgun/discovered.json)
- 升级 `timelocked-upgradeable`。RAIL 质押治理；Voting 的可执行起点为 7 日、终点为 14 日，紧急缩短权限未知。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/railgun/discovered.json)
- 迁移 `acknowledged`。按公告进展记录，替换首次生效高度未知。 [ETHBEAT 1](https://ethbeat.org/privacy/projects/railgun) · [ETHBEAT ZK catalog 2](https://ethbeat.org/zk-catalog/railgun) · [RAILGUN statement on BN254 3](https://x.com/RAILGUN_Project/status/2129601273343402406) · [Kieran Mesquita (RAILGUN contributor) on the v2 upgrade path and v3 4](https://x.com/mesquka/status/2129612426304004230) · [Ethereum Foundation 5](https://blog.ethereum.org/2026/12/06/bn254-security-warning)
- 共用 已核实目录标注 `groth16`、设置 `railgun`。[登记证据索引](../../registry/projects/railgun.yaml)

### Hinkal

状态：live

已核实的生产范围见[ETHBEAT 1](https://ethbeat.org/privacy/projects/hinkal)。

- 损失 `custody-funds`，承担者 `project-custody`。数额见本节末尾的金额口径。 [登记证据索引](../../registry/projects/hinkal.yaml)
- 验证（已核实目录） evm-contract，检查 `proof`；角色 `sole-gate`。ethereum `0x2cd65aC8E4bF2Ac3d21fDb0b9330CF6233b1Ca4d`、ethereum `0x54828b631Df9F0D804b1A316d8cEBcF1773b4484`、ethereum `0x637b83147535231a4488d472490226dF69AB0408`、ethereum `0x64489e6F9C2b0767d7b57CD4c896EcAa4E98eA61`、ethereum `0x6Fc16639da7bd937E283eE8d460D4DbB57fBAB79`、ethereum `0x7DEDDE9C37c81a6d30D3934933b73B8E42DeB14D`、ethereum `0x843cA657cE751A0B5aD601deC214953e9E7E155F`、ethereum `0x846D2B3b5cc5B6AA94a0b4ca9814EA2a353570a9`、ethereum `0xA8d3E41A1531dC002B51F00afdC6FAFe7BD5cAB7`、ethereum `0xb1c3C21f4DCc7d95B3D514f4Fd5A70C89016dE8c`、ethereum `0xc0291cCc4e8E86C88106B4ABb194812C7191fc4A`、ethereum `0xC3681c62468784b49BbdACe3bF5E50ED1b0163b0`、ethereum `0xCE6A76b544d7CcbD2dD5F649479304866810541E`。[ETHBEAT 1](https://ethbeat.org/privacy/projects/hinkal)
- 提交者 已核实协议或目录 `anyone`。Ethereum Hinkal.transact 支持自行提交；代提交的 relayer 另受名册约束。不同方式的 submitter 应分列。[池合约](https://eth.blockscout.com/address/0x7cb60446d7635C68EDf1c568cac74A1f98c1Cfa4?tab=contract) · [辅助合约](https://eth.blockscout.com/address/0x65BA6e273f2f829B6eD14E064D97811580E2b607?tab=contract)。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/hinkal/discovered.json)
- 初评 `direct`。治理换钥独立＝是、损失前＝未获保证；主池没有登记提款等待期。电路检查和公开参数不能列为独立防线。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/hinkal/discovered.json)
- 升级 `timelocked-upgradeable`。Ethereum 2/3 Safe 通过 6 小时 Timelock 调整验证器；未确认其他主网或紧急路径。 [固定部署清单](https://github.com/l2beat/l2beat/blob/4fc000e3d52eb449886a8e879adf49c23ee71455/packages/config/src/projects/hinkal/discovered.json)
- 迁移 `acknowledged`。按公告进展记录，替换首次生效高度未知。 [ETHBEAT 1](https://ethbeat.org/privacy/projects/hinkal) · [ETHBEAT ZK catalog 2](https://ethbeat.org/zk-catalog/hinkal) · [Hinkal statement on BN254 3](https://x.com/hinkal_protocol/status/2129675455779438687)
- 共用 已核实目录标注 `groth16`、设置 `hinkal`。[登记证据索引](../../registry/projects/hinkal.yaml)

### Aztec Connect / zk.money

状态：未核实

已核实历史设施退场；旧合约ETH、USDC、DAI、USDT 与 wstETH 抽样与退出授权见 [01 的 Aztec Connect](01-rollups.md#aztec-connect)。总剩余用户负债未知。v6 独立于 Connect，见 [zk.money v6](01-rollups.md#zkmoney-v6-portals)。[退役公告](https://docs.aztec.network/aztec_connect_sunset)

### Renegade Stylus Darkpool

状态：未核实

版本或生产使用未核实。已核实 Stylus 设计；其他版本及 Base 部署未核实。[协议设计](https://github.com/renegade-fi/renegade-stylus-contracts/blob/main/docs/specification.md) · [KZG 逻辑](https://github.com/renegade-fi/renegade-stylus-contracts/blob/main/contracts-core/src/verifier/mod.rs) · [曲线依赖](https://github.com/renegade-fi/renegade-stylus-contracts/blob/main/Cargo.toml) 官方 v1 清单列出 Arbitrum One 与 Base 主网地址；Arbitrum **531,841,002** 读取 v1 代理的 EIP-1967 implementation 有值，代理持有的原生 USDC、WETH 两项为 0。该快照不能确认指定历史 Stylus verifier 已被选用，也不能代表所有资产为零。v2 另有部署清单。[官方 v1 部署](https://docs.renegade.fi/addresses-and-endpoints/v1) · [v1 代理](https://arbiscan.io/address/0x30bd8eab29181f790d7e495786d4b96d7afdc518) · [固定高度](https://arbiscan.io/block/531841002) · [v2 部署](https://docs.renegade.fi/addresses-and-endpoints/v2)

### zkBob 转账验证器

状态：legacy

已核实退出/停服及第三方记录的剩余资产。[生产版本源码](https://github.com/zkBob/zkbob-contracts/blob/a0560abf0a7ffc6972ad423dc7c9af0a91ba58f5/src/zkbob/verifiers/prodV2/TransferVerifier.sol) · [状态及支持链](https://github.com/zkBob/docs)

- 损失 `custody-funds` / `project-custody`，原池用户。2026-12-09 20:19 UTC 余额组件合计 193,377 美元；Polygon 125217 USDC；Optimism 38.1326 WETH；Tron 11588 USDT。Tron 统计与 EVM Verifier 地址需分开。[余额采集](https://api.llama.fi/protocol/zkbob)
- 验证 `evm-contract` / `proof`；Polygon、Optimism；项目也列出 Tron，链上证明验证，prodV2 使用 BN254 配对；仪式未复核。历史池内支出初评 `sole-gate`；退场工具实际调用的地址、证明角色未核实。[生产版本源码](https://github.com/zkBob/zkbob-contracts/blob/a0560abf0a7ffc6972ad423dc7c9af0a91ba58f5/src/zkbob/verifiers/prodV2/TransferVerifier.sol) · [状态及支持链](https://github.com/zkBob/docs)
- 提交者 `unknown`。已查公开合约及退场材料，尚未把当前支付入口与历史验证合约逐地址闭合。[生产版本源码](https://github.com/zkBob/zkbob-contracts/blob/a0560abf0a7ffc6972ad423dc7c9af0a91ba58f5/src/zkbob/verifiers/prodV2/TransferVerifier.sol) · [状态及支持链](https://github.com/zkBob/docs)
- 防线 私密余额转移依赖证明；项目列明存取限额。独立性、在首笔损失前强制生效、时长和触发主体均未核实；当前影响未知。[生产版本源码](https://github.com/zkBob/zkbob-contracts/blob/a0560abf0a7ffc6972ad423dc7c9af0a91ba58f5/src/zkbob/verifiers/prodV2/TransferVerifier.sol) · [状态及支持链](https://github.com/zkBob/docs)
- 升级、迁移 升级主体、普通等待期、紧急权限及更换曲线阶段未知。停止新存款与更换密码系统是不同事件。[生产版本源码](https://github.com/zkBob/zkbob-contracts/blob/a0560abf0a7ffc6972ad423dc7c9af0a91ba58f5/src/zkbob/verifiers/prodV2/TransferVerifier.sol) · [状态及支持链](https://github.com/zkBob/docs)
- 共用 已核实上述源码；仪式与退场资产是否仍依赖旧 VK 未核实。[生产版本源码](https://github.com/zkBob/zkbob-contracts/blob/a0560abf0a7ffc6972ad423dc7c9af0a91ba58f5/src/zkbob/verifiers/prodV2/TransferVerifier.sol) · [状态及支持链](https://github.com/zkBob/docs)

### Privacy Cash

状态：live

更正主表：已核实 Solana 主网 finalized slot **479,533,311** 成功执行 Transact，slot **479,533,066** 成功执行 TransactSpl，均调用官方主网程序 `9fhQBbumKEFuXtMBDw8AaQyAjCorLGJQiS3skWZdQyQD`。[主网配置](https://github.com/Privacy-Cash/privacy-cash/blob/main/anchor/Anchor.toml) · [SOL 回执](https://explorer.solana.com/tx/2TARvFtJnT5g6xspn3BYvuXFYjtJ5aF5FtoJ52ysVVfSj4iwyMtYDo1UMfCbrijtoMTF1aijG1Ct8XHvNBTS6Y5p) · [SPL 回执](https://explorer.solana.com/tx/AZUTVW1TKDdJDdFq35LK1pmo8r83fa55hMti8cqi4GGkpWSiqBgMDL46ryCjUhXP9qxgN7wq3KMeNJaVT4v2isW)

- 损失 `custody-funds` / `project-custody`，存款人；协议池美元口径见本篇资金规模。[协议统计](https://api.llama.fi/protocol/privacy-cash)
- 验证与提交 `solana-program` / `proof` / `sole-gate`，已核实源码。Transact 使用普通签名账户，记 `anyone`；SPL 路径另检查调用者相关代币账户。[程序代码](https://github.com/Privacy-Cash/privacy-cash/blob/main/anchor/programs/zkcash/src/lib.rs)
- 防线 初评 `direct`，范围是证明授权的私密支出。已核实根、公开金额、费用及账户约束；这些检查没有独立认证历史私密输入的所有权。强制提前暂停、时限或第三方联署未知。[程序代码](https://github.com/Privacy-Cash/privacy-cash/blob/main/anchor/programs/zkcash/src/lib.rs)
- 升级 已核实 `upgradeable`。slot 479,537,103 读取 ProgramData 存在 upgrade authority。该地址的最终治理主体、普通延时与紧急通道未知。[ProgramData](https://explorer.solana.com/address/863Rd7vyk2vGoME8rh7t92K5X4czFY4WDCS9LYwZbvsV)
- 迁移与共用 代码使用 Light 的 BN254 Groth16 逻辑，未核实本版本的仪式或替换方案，阶段未知。[Solana 验证器](https://github.com/Privacy-Cash/privacy-cash/blob/f79b82ffccdbdc086da80dc18a3d99f43b5aa52c/anchor/programs/zkcash/src/groth16.rs) · [项目说明](https://github.com/Privacy-Cash/privacy-cash)

### Paladin 的 Zeto 匿名代币

状态：未核实

版本或生产使用未核实。已核实开源实现。Paladin 是上层应用栈，每个发行实例要另核。[Zeto](https://lfdt-paladin.github.io/zeto/latest/) · [anon 验证器](https://github.com/LFDT-Paladin/zeto/blob/bd5bae977f2195386e4f78f4c87390823c522e1f/solidity/contracts/verifiers/impl/anon.sol)

### Nocturne JoinSplit

状态：legacy

已核实退出/停服及第三方记录的剩余资产。[官方退场工具](https://github.com/nocturne-xyz/nocturne-ejector-cli/blob/main/README.MD)

- 损失 `custody-funds` / `project-custody`，原池用户。2026-12-09 18:19 UTC 余额组件合计 48,453 美元；Ethereum 28.3995 WETH、2.90575 RETH、756.797 DAI。[余额采集](https://api.llama.fi/protocol/nocturne)
- 验证 `evm-contract` / `proof`；Ethereum，链上证明验证，Groth16，独立 JoinSplit 验证密钥；仪式未知。历史池内支出初评 `sole-gate`；退场工具实际调用的地址、证明角色未核实。[JoinSplit](https://github.com/nocturne-xyz/protocol/blob/b750bc45a87bb65dfe0a1a3e0ebb0141b63b1138/packages/contracts/contracts/JoinSplitVerifier.sol)
- 提交者 `unknown`。已查公开合约及退场材料，尚未把当前支付入口与历史验证合约逐地址闭合。[官方退场工具](https://github.com/nocturne-xyz/nocturne-ejector-cli/blob/main/README.MD)
- 防线 私密记账的输入、输出关联依赖证明；其他控制未知。独立性、在首笔损失前强制生效、时长和触发主体均未核实；当前影响未知。[官方退场工具](https://github.com/nocturne-xyz/nocturne-ejector-cli/blob/main/README.MD)
- 升级、迁移 升级主体、普通等待期、紧急权限及更换曲线阶段未知。停止新存款与更换密码系统是不同事件。[官方退场工具](https://github.com/nocturne-xyz/nocturne-ejector-cli/blob/main/README.MD)
- 共用 已核实上述源码；仪式与退场资产是否仍依赖旧 VK 未核实。[JoinSplit](https://github.com/nocturne-xyz/protocol/blob/b750bc45a87bb65dfe0a1a3e0ebb0141b63b1138/packages/contracts/contracts/JoinSplitVerifier.sol)

### EY Nightfall 3

状态：未核实

版本或生产使用未核实。已核实 v3 实现；未外推到其他 Nightfall 版本或生产部署。[v3 验证器](https://github.com/EYBlockchain/nightfall_3/blob/6571c59e5cde8dc14de40e2968d14c1bd31e031a/nightfall-deployer/contracts/Verifier.sol)

### Panther Protocol 证明库

状态：未核实

版本或生产使用未核实。已核实库，链上部署未核实。[密码库](https://github.com/pantherprotocol/panther-core/blob/16857662efbe67c566b0f63e6a31ab07b87c721f/crypto/src/base/groth16.ts)

### MantaPay

状态：未核实

版本或生产使用未核实。已核实库依赖；运行时版本、激活链及当前状态未核实。[manta-pay 配置](https://github.com/Manta-Network/manta-rs/blob/main/manta-pay/Cargo.toml)

### Elusiv

状态：legacy

已核实旧池主网余额，Solana finalized slot 479,538,679（SOL）、479,538,884（SPL）。旧部署验证曲线、提交权限与升级权未知；字段和金额全集见 [07 的 Elusiv / Arcium](07-base-layers-non-evm.md#elusiv--arcium)。已弃用，已核实团队退役公告，旧部署版本仍待确认。[主网上线](https://medium.com/elusiv-privacy/elusiv-is-live-on-solana-mainnet-a41bac88bfad) · [退役公告](https://medium.com/elusiv-privacy/sunsetting-elusiv-transitioning-towards-the-future-of-privacy-and-confidentiality-0b078e9bcfac)

### Dark Null Protocol

状态：testnet

已核实 devnet。已核实项目发布的开发网材料，未核实主网。[公开实现与实验记录](https://github.com/Parad0x-Labs/Dark-Null-Protocol)

### Webb / Tangle VAnchor

状态：未核实

版本或生产使用未核实。已核实项目代码结构，现网未知。[代码与仪式脚本](https://github.com/tangle-network/protocol-solidity)

### Light Protocol ZK Compression

状态：共用组件

已核实 Solana 压缩账户生产使用，消费者、独立账户所有权语义及其与历史 v1 的区别见 [07 的部署与消费者](07-base-layers-non-evm.md#生产消费者规模与版本分界)。[主仓库](https://github.com/Lightprotocol/light-protocol) · [验证器](https://github.com/Lightprotocol/groth16-solana)

### Cyclone

状态：未核实

只核到社区部署索引，未确认对应合约的版本、曲线和生产消费。[社区索引](https://github.com/tornadocash-community/docs/blob/en/general/tornado-cash-smart-contracts.md)

### Typhoon

状态：未核实

只核到社区部署索引，未确认对应合约的版本、曲线和生产消费。[社区索引](https://github.com/tornadocash-community/docs/blob/en/general/tornado-cash-smart-contracts.md)

### Tornado 其他社区分叉

状态：未核实

只核到社区部署索引，未确认对应合约的版本、曲线和生产消费。[社区索引](https://github.com/tornadocash-community/docs/blob/en/general/tornado-cash-smart-contracts.md)

### Payy

状态：未核实

项目列出隐私支付服务；旧版钱包和新链的验证器尚未与生产交易对应。[官方说明](https://payy.network/)

### Labyrinth

状态：未核实

原文仅列调查线索，缺可定位的部署、版本和原始证明材料；本次仍未核实生产使用。[线索范围](#没查清的线索)

### Curvy

状态：未核实

原文仅列调查线索，缺可定位的部署、版本和原始证明材料；本次仍未核实生产使用。[线索范围](#没查清的线索)

### Fluid

状态：未核实

原文仅列调查线索，缺可定位的部署、版本和原始证明材料；本次仍未核实生产使用。[线索范围](#没查清的线索)

### Veil Cash

状态：未核实

原文仅列调查线索，缺可定位的部署、版本和原始证明材料；本次仍未核实生产使用。[线索范围](#没查清的线索)

### Houdini

状态：未核实

原文仅列调查线索，缺可定位的部署、版本和原始证明材料；本次仍未核实生产使用。[线索范围](#没查清的线索)

### Nucleus

状态：未核实

原文仅列调查线索，缺可定位的部署、版本和原始证明材料；本次仍未核实生产使用。[线索范围](#没查清的线索)

### Singularity

状态：未核实

原文仅列调查线索，缺可定位的部署、版本和原始证明材料；本次仍未核实生产使用。[线索范围](#没查清的线索)

### Silent Protocol

状态：未核实

原文仅列调查线索，缺可定位的部署、版本和原始证明材料；本次仍未核实生产使用。[线索范围](#没查清的线索)

### Arcium

状态：未核实

原文仅列调查线索，缺可定位的部署、版本和原始证明材料；本次仍未核实生产使用。[线索范围](#没查清的线索)

### TRON / BNB 原生屏蔽代币

状态：未核实

原文仅列调查线索，缺可定位的部署、版本和原始证明材料；本次仍未核实生产使用。[线索范围](#没查清的线索)

### 隐私 intents 钱包

状态：未核实

原文仅列调查线索，缺可定位的部署、版本和原始证明材料；本次仍未核实生产使用。[线索范围](#没查清的线索)

#### 已登记项目的金额口径

2026-12-09 13:08 UTC 仓库采集快照，单位美元。托管池的币种覆盖与验证器覆盖可能不同；多链、共享桥、用户负债与单合约余额分别记录，表格只用于核对采集口径。[固定采集记录](../../snapshots/history/2026-12-09T13-08-44Z.json)

| 记录 | 美元 | 口径 | 来源 |
|---|---:|---|---|
| hinkal/pool-verifier | 135,694 | DefiLlama 协议/版本池 | [采集源](https://api.llama.fi/protocol/hinkal) |
| privacy-pools/v1-pool-verifier | 7,798,132 | DefiLlama 协议/版本池 | [采集源](https://api.llama.fi/protocol/privacy-pools-v1) |
| privacy-pools/v2-pool-verifier | 3,300,775 | DefiLlama 协议/版本池 | [采集源](https://api.llama.fi/protocol/privacy-pools-v2) |
| railgun/pool-verifier | 85,187,208 | DefiLlama 协议/版本池 | [采集源](https://api.llama.fi/protocol/railgun) |
| tornado-cash/pool-verifier | 433,212,274 | DefiLlama 协议/版本池 | [采集源](https://api.llama.fi/protocol/tornado-cash) |
