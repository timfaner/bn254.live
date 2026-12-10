# 底层链、非 EVM 与 Bitcoin 桥中的 BN254

调研日期为 2026-12-09。链提供曲线算术、应用采用该算术、共识或桥实际依赖某个证明是三个不同结论。以下按接口、协议和部署分别标注证据。金额均指可归属到特定组件的价值，缺乏可复核快照时记为未知。

## (a) 链 × 是否原生支持 BN254 × 是否支持 BLS12-381

这里的「原生」指合约或程序能调用链提供的运算或验证接口。仅预编译支持的各行本身没有证明系统、仪式、独立资产敞口和第二道防线，风险归属调用者。未标激活日期表示只核实了规范或实现；另对十条 EVM 主网做了固定区块的只读 RPC 验证，方法和结果见下表。

| 链 / 环境 | 原生 BN254 | BLS12-381 | 版本、用法、已知使用者及证据 |
|---|---|---|---|
| Ethereum | 是 | 是 | Byzantium 的加法、标量乘及配对，Istanbul 按 EIP-1108 降价；EIP-2537 增加另一套接口，已有合约仍按各自验证键运行。已核实。[196](https://eips.ethereum.org/EIPS/eip-196) · [197](https://eips.ethereum.org/EIPS/eip-197) · [2537](https://eips.ethereum.org/EIPS/eip-2537) |
| Solana | 是 | 是 | alt_bn128 点运算、配对、压缩，另有 BN254 Fr Poseidon。Light Protocol 使用前者。SIMD-0302 增补 G2 算术，SIMD-0388 增加 BLS12-381。Solana 官方升级总表将两项主网功能列于 2026 年 5 月发布的 Agave 4.1。12 月 8 日开发者公告确认，共识与标准交易签名不依赖 BN254；各应用的迁移状态须分别核对。[升级总表](https://solana.com/upgrades) · [开发者公告](https://x.com/solana_devs/status/2130112830653260128) 已核实。[主网上线说明](https://solana.com/upgrades/new-cryptography) · [基金会示例](https://github.com/solana-foundation/crypto-primitives-examples) |
| Stellar Soroban | 是 | 是 | Protocol 22 启用 BLS12-381，25 加入 BN254 及 Poseidon，26 扩展多标量乘和标量域运算。已核实。[升级记录](https://stellar.org/protocol-upgrades) · [CAP-74](https://github.com/stellar/stellar-protocol/blob/master/core/cap-0074.md) |
| Algorand | 是 | 是 | AVM v10 的 ec_add、ec_scalar_mul、ec_pairing_check 等支持两条曲线。特定主网应用未知。已核实。[AVM 指令表](https://preview.dev.algorand.co/reference/algorand-teal/opcodes/) |
| NEAR | 是 | 是 | SDK 暴露 alt_bn128 G1 求和、多标量乘及配对检查，另有 BLS12-381 host 函数。已核实接口。[near-sdk](https://docs.rs/near-sdk/latest/near_sdk/env/index.html) |
| Aptos | 是 | 是 | Move 的通用 algebra 有两个独立 feature gate，Groth16 示例允许为不同曲线选择类型。Keyless 的原生验证另见下表。已核实实现。[特性](https://github.com/aptos-labs/aptos-core/blob/main/aptos-move/framework/move-stdlib/doc/features.md) · [Groth16 示例](https://github.com/aptos-labs/aptos-core/blob/main/aptos-move/move-examples/groth16_example/sources/groth16.move) |
| Sui | 是，Groth16 验证器 | 是，Groth16 验证器 | `sui::groth16` 在接口中显式选择曲线。每个用户电路独立选择 VK；zkLogin 的协议认证路径单列。已核实。[Move 接口](https://docs.sui.io/develop/cryptography/groth16) |
| Starknet | 已核实 Cairo 库，原生配对未核实 | 同左 | Garaga 生成 Cairo 验证器，并提供两条曲线的配对实现。此项归入链上证明验证，链本身的 STARK 不能据此归入 BN254。[作者仓库](https://github.com/keep-starknet-strange/garaga) |
| CosmWasm 标准宿主 | 通用 API 未列 | 是 | 标准 Api 列出 BLS12-381 聚合、配对、hash-to-curve；单条 Cosmos SDK 链可扩展，Union 另列。已核实标准 API。[接口](https://docs.rs/cosmwasm-std/latest/cosmwasm_std/trait.Api.html) |
| zkVerify / Substrate | 是，验证 pallet | 是 | zkVerify Groth16 pallet 明确支持两条曲线；另有 BN254 FFLONK 和 EZKL。仅对采用该 runtime 的链有效。已核实。[支持表](https://docs.zkverify.io/architecture/supported_proofs) |
| Cardano | 未核实 | 是 | Chang / Plutus V3 提供 BLS12-381；Van Rossem 在 2026 年增加 MSM。已核实 BLS 接口。[Chang](https://docs.cardano.org/about-cardano/evolution/upgrades/chang) · [Van Rossem](https://docs.cardano.org/about-cardano/evolution/upgrades/van-rossem) |
| Tezos | 未核实 | 是 | Michelson 提供 BLS12-381 群、标量及配对。已核实 BLS 接口。[类型说明](https://docs.tezos.com/smart-contracts/data-types/crypto-data-types) |
| TON | 未核实 | 是 | TVM v4 提供 BLS 操作。已核实 BLS 接口。[指令表](https://docs.ton.org/tvm/instructions) · [升级审计](https://docs.ton.org/audits/TVM_Upgrade_ToB_2023.pdf) |
| Monad | 是 | 是，已测 G1 加法 | 官方执行客户端列出 ECADD、ECMUL、ECPAIRING 的 bn128 实现。已核实代码，未核实首个激活高度。[发行说明](https://github.com/category-labs/monad/releases) |
| TRON TVM | 是，java-tron | 未核实 | 实现包含 BN128Addition、Multiplication、Pairing。TRON 屏蔽转账另行选曲线。[源码](https://raw.githubusercontent.com/tronprotocol/java-tron/develop/actuator/src/main/java/org/tron/core/vm/PrecompiledContracts.java) |
| BNB Smart Chain | 是，客户端 | 客户端有 | 已核实 BSC 客户端预编译表，未核实首次激活高度。[源码](https://github.com/bnb-chain/bsc/blob/master/core/vm/contracts.go) |
| Polygon PoS | 是，Bor | 客户端有 | 已核实 Bor 预编译表；Polygon zkEVM 是另一系统。[源码](https://github.com/0xPolygon/bor/blob/develop/core/vm/contracts.go) |
| OP Stack | 是，op-geth | 客户端有 | OP Mainnet、Base 等实例的分叉高度需逐链核实。已核实客户端表。[源码](https://github.com/ethereum-optimism/op-geth/blob/optimism/core/vm/contracts.go) |
| Filecoin FEVM | 是，EVM actor | actor 有 | 0x06–08 有实现，另有 BLS12-381 表；这是智能合约执行能力，与 Filecoin 存储证明需分别归类。已核实源码。[注册表](https://github.com/filecoin-project/builtin-actors/blob/master/actors/evm/src/interpreter/precompiles/mod.rs) |
| Rootstock | 是，RSKj | 常用 G1 地址返回空 | RSKj 有 BN128 预编译，另外的 Bitcoin 侧 Union Bridge 见下文。已核实源码。[RSKj](https://github.com/rsksmart/rskj/blob/master/rskj-core/src/main/java/org/ethereum/vm/PrecompiledContracts.java) |
| Bitcoin | 未见原生配对指令 | 未见原生配对指令 | BitVM 参考实现通过 Bitcoin Script 表示计算，争议时验证片段。已核实实现。[BitVM](https://github.com/BitVM/BitVM) |
| Dogecoin | 草案 Mode 1 | 草案 Mode 0 | DogeOS 的 OP_CHECKZKP 草案将模式 0 指定为 BLS12-381 Groth16，模式 1 为 OpenVM 配置的 BN256 Halo2/KZG PLONK。未核实主网激活。[草案原文](https://github.com/DogeOS69/DIP-OP_CHECKZKP/blob/main/dip-xxxx.mediawiki) |
| Arbitrum | 是 | 官方声明兼容 Ethereum 预编译 | 具体 Orbit 实例的 ArbOS 版本需另查。已核实官方目录。[ArbOS](https://docs.arbitrum.io/arbitrum-essentials/precompiles) |
| Kaspa | 是，特定证明验证 | 未核实 | Toccata 于 2026-06-30 主网激活，KIP-16 的 0x20 为 BN254 Groth16，官方当前文档把 0x20 列为活跃结算路径，要求新建 based-app 结算合约使用修正后的参数，并将旧 RISC Zero STARK 路径 0x21 标为已弃用。vprogs 工具仍处早期。已核实。[升级](https://docs.kaspa.org/programmability) · [KIP-16](https://github.com/kaspanet/kips/blob/master/kip-0016.md) · [证明格式](https://github.com/kaspanet/docs/blob/29c528bacd755c771222aad8fb37132798b50af8/content/docs/programmability/based-apps.mdx) |

**IoTeX 的停用计划与主网状态（12 月 9 日）。** 项目公开的 `pqai` 分支已实现按网络及分叉高度停用 BN254 和 BLS12-381 预编译。同期对 IoTeX 主网（chain ID 4689）的只读查询显示，在区块 55,293,068（哈希 `0x4a12603d9a27e84487156e200ec2e1ae7fee33ebbaacb838563d1b414c73d5a8`），标准 BN254 配对地址对 192 个零字节返回 32 字节的 1。该高度仍提供此项功能，之后是否停用须核查主网分叉配置。[项目公告](https://x.com/iotex_io/status/2130524243242983730) · [固定提交中的激活条件](https://github.com/iotexproject/iotex-core/blob/b0a9f54f32fd338a2f0bea4f74bfdb8429b717b2/action/protocol/context.go#L559) · [主网 RPC](https://babel-api.mainnet.iotex.one)

### 主网预编译固定高度采样

2026-12-09 14:57 UTC，通过项目或网络的公开 JSON-RPC 核实 chain ID，以同一高度调用两种曲线的 G1 加法。输入为标准非零生成元加无穷远点，✓ 表示返回了完整预期编码。六条链另在下表第二个高度测试配对，0x08 的一个无穷远点对均返回 32 字节的 1；0x0f 的同类测试在 Sei、Berachain、MegaETH 返回 1，在其他三条返回空。配对输入分别为 192 个零字节（BN254）和 384 个零字节（BLS12-381），与 [EIP-197](https://eips.ethereum.org/EIPS/eip-197) 和 [EIP-2537](https://eips.ethereum.org/EIPS/eip-2537) 的点编码对应。返回空仅描述该地址与输入的实际表现，无法排除其他地址有同类功能。这些样本没有定位首次激活高度，也不能计量应用敞口。

| 链（chain ID） | G1 检查高度 | 0x06 BN254 | 0x0b BLS12-381 | 配对检查高度 / 证据入口 |
|---|---:|---|---|---|
| HyperEVM (999) | 53447331 | ✓ | 空 | 53447310 · [RPC](https://rpc.hyperliquid.xyz/evm) |
| Sei (1329) | 247839873 | ✓ | ✓ | 247839829 · [RPC](https://evm-rpc.sei-apis.com) |
| Berachain (80094) | 29906775 | ✓ | ✓ | 29906765 · [RPC](https://rpc.berachain.com) |
| Avalanche C (43114) | 102670348 | ✓ | 空 | 102670326 · [公开 RPC](https://api.avax.network/ext/bc/C/rpc) · [官方说明](https://build.avax.network/docs/rpcs/other/standards/cryptographic-primitives) |
| MegaETH (4326) | 34031258 | ✓ | ✓ | 34031236 · [RPC](https://mainnet.megaeth.com/rpc) |
| Hedera (295) | 103319413 | ✓ | 空 | 103319404 · [RPC](https://mainnet.hashio.io/api) |
| Monad (143) | 129324571 | ✓ | ✓ | 仅测 G1 · [RPC](https://rpc.monad.xyz) |
| Rootstock (30) | 9481825 | ✓ | 空 | 仅测 G1 · [RPC](https://public-node.rsk.co) |
| Arbitrum One (42161) | 531757278 | ✓ | ✓ | 仅测 G1 · [RPC](https://arb1.arbitrum.io/rpc) |
| Citrea (4114) | 16362852 | ✓ | 空 | 仅测 G1；此链的 EVM 接口与 Bitcoin 侧桥验证器不同 · [RPC](https://rpc.mainnet.citrea.xyz) |

Stellar 的具体测试网消费者是 Stellar Private Payments。SDF 公布 XLM 和 EURC 测试池，Nethermind 标注项目仍在开发，采用 Circom + Groth16 BN254。此证据证明 Protocol 25 后有集成实例，测试资产没有可归属的主网 TVL。[SDF 开发预览](https://stellar.org/blog/developers/developer-preview-stellar-private-payments) · [实现](https://github.com/NethermindEth/stellar-private-payments)

## (b) 链核心与协议认证

除 Sprout 的链上池余额外，其余组件的可归属金额未知。「已核实」仅覆盖所引组件。未发现明确迁移日期的条目不推定已迁移。

| 链与组件 | 类型、证明系统及设置 | 影响、额外约束及状态 | 证据 |
|---|---|---|---|
| Union CometBLS / Galois | BLS签名，BN254；Galois 另有 Groth16 + 专属仪式 | 共识投票认证与远端轻客户端的证明是两层依赖；外层曲线按路由。已核实架构及实现。额外控制按远端客户端 | [CometBLS](https://docs.union.build/architecture/cometbls/) · [Galois](https://github.com/unionlabs/union/tree/main/galoisd) |
| Espresso HotShot 轻客户端 | 链上证明验证，BN254 TurboPLONK，SRS 未核实 | Ethereum 端对最终性状态的保证受影响。电路使用另行签署的 Schnorr 证书，共识票与轻客户端票分开。已核实设计和审计 | [项目](https://github.com/EspressoSystems/espresso-network) · [轻客户端审计](https://www.commonprefix.com/static/clients/espresso/espresso_hotshot_light_client_audit.pdf) |
| Zcash Sprout | 协议原生验证，原 BCTV14，Sapling 升级后改为 BLS12-381 Groth16，各有参数仪式 | 历史高度和当前有效交易采用不同证明规则。ZIP 211 限制向 Sprout 新增价值。已核实，区块 3659008 的剩余余额为 12,224.21094946 ZEC；此余额受升级后的验证规则约束 | [规范](https://zips.z.cash/protocol/sapling.pdf) · [ZIP 211](https://zips.z.cash/zip-0211) |
| Sui zkLogin | 协议原生验证，BN254 Groth16，电路专属仪式 | 验证节点依赖证明绑定账户及临时密钥；另查临时签名、epoch 等。已核实，仅适用于选择此认证的账户 | [zkLogin](https://docs.sui.io/sui-stack/zklogin-integration/zklogin) |
| Aptos Keyless | 协议原生验证，BN254 Groth16，电路专属仪式 | 证明绑定身份和临时密钥；交易签名、过期检查及按配置启用的复签仍独立。已核实协议；当日配置见身份篇 | [工作流程](https://aptos.dev/build/guides/aptos-keyless/how-keyless-works) · [配置与仪式核查](06-identity-login-governance.md) |
| zkVerify | 协议原生验证，多种验证 pallet，设置取决于提交者电路或具体后端 | 相关提交的正确性及下游采用的证明回执受影响；其他曲线的独立 pallet 须分开。已核实 | [验证系统](https://docs.zkverify.io/architecture/supported_proofs) |
| Aztec、Linea、Taiko | 链上证明验证，具体版本和多证明路径见第 1 篇 | 影响适用版本的状态转换认证；按部署和升级重新核对。这里不重复计算金额 | [分链证据及状态](01-rollups.md) |

Zcash 余额采样由主网节点的 getblockchaininfo 和按相同哈希查询的 getblock 交叉确认。高度 **3659008**，区块哈希 `00000000002686f911dd2bfd30db7560959c4367e12b643f25b266827a0cec37`；Sprout 的 monitored=true、chainValueZat=1222421094946。该值反映跨代保留下来的会计余额，不能计为旧 BN254 验证器当前可支配的价值。[RPC](https://zcash-mainnet-zebrad.gateway.tatum.io) · [字段说明](https://zcash.github.io/rpc/getblock.html)

## (c) Bitcoin、BitVM 与桥

诚实挑战者可以指出执行偏离了约定验证程序。若底层证明系统已丧失健全性，验证程序本身也可能接受错误陈述，正确重放程序无法恢复该保证。是否影响某笔资产，仍取决于哪种陈述授权哪个动作，以及独立签名、共识、超时等约束。各桥当前余额和逐版本 VK 尚未逐项取得；可确认的仪式单列，未将全链 TVL 或 BTC 质押总量归属到争议路径。

| 组件及所在链 | 类型、证明与设置 | 状态、额外防线与依赖影响 | 证据 |
|---|---|---|---|
| BitVM / BitVM2 参考实现，Bitcoin Script | 链上证明验证（乐观争议），BN254 Groth16；按 VK | 代码显式实现 BN254 配对及分片验证。1-of-n 与密码健全性是独立假设；参考仓库注明不供生产使用。已核实 | [代码](https://github.com/BitVM/BitVM) · [项目](https://bitvm.org/) |
| Citrea Clementine，Bitcoin ↔ Citrea | 链上证明验证，BitVM2 / Groth16；项目 fork 明确 BN254 | 白皮书描述 operator 与 watchtower 角色，相关证明保证 peg-out 对应有效操作。已核实 v1 主网生产与专属仪式；v2 在审计中，见后表 | [白皮书](https://citrea.xyz/clementine_whitepaper.pdf) · [项目 fork](https://github.com/chainwayxyz/bitvm) |
| Bitlayer BitVM Bridge，Bitcoin ↔ YBTC | 链上证明验证，BitVM 争议、Groth16；具体部署曲线沿袭关系待核 | 服务公告于 2026-05-28 停止 bridge-in，06-03 截止 bridge-out。按历史路径记录。当前遗留余额与处置权限未知 | [技术说明](https://docs.bitlayer.org/docs/Learn/Bitlayer-Whitepaper/) · [停运公告](https://blog.bitlayer.org/bitvm-bridge-service-discontinuation/) |
| BOB / Build on Bitcoin | 链上证明验证候选，BitVM bridge；生产 wrapper 未核实 | 两个名称指同一项目。项目文件记录公共测试网及主网目标；计划日期不足以确认部署。额外约束待核 | [BOB 白皮书](https://static.gobob.xyz/BOB_Foundation_Token_Whitepaper_ATTR_V1.pdf) · [研发报告](https://docs.gobob.xyz/documents/BitVM_Status_Report_Feb_2025.pdf) |
| Alpen / Strata，Bitcoin | 链上证明验证候选，Strata Bridge 参考实现 | 已核实仓库及 Alpen 测试网，具体生产验证程序、挑战者约束未核实 | [源码](https://github.com/alpenlabs/strata-bridge) · [测试网浏览器](https://explorer.testnet.alpenlabs.io/) |
| GOAT / ZKM Ziren，Bitcoin | 链上证明验证候选；项目说明指出 garbling 容纳 Groth16 验证器 | 已核实 BitVM2 testnet 和项目对配对依赖的描述。项目研究后量子替代，未核实替代已部署或主网桥已启用 | [测试网总结](https://www.goat.network/news/goat-network-2025-year-in-review-from-theory-to-deployment-making-bitcoin-productive) · [项目分析](https://www.goat.network/news/a-post-quantum-map) |
| Fiamma，Bitcoin | 链上证明验证候选，BitVM2 乐观验证 | 已核实研发仓库。入组和测试不能证明主网采用 BN254，实际桥资产和独立验证权限待核 | [Fiamma](https://github.com/fiamma-chain/fiamma) |
| Babylon Trustless Bitcoin Vaults / BABE | 链上证明验证，SP1 压缩 Groth16，BABE 论文明确 BN254 | Bitcoin 侧以 garbled circuits 辅助验证赎回事件，项目另设 keeper / 挑战及时间约束。已核实构造；与一般 Babylon BTC staking 分开，生产 vault 版本未复核 | [BABE 论文](https://docs.babylonlabs.io/papers/BABE_Research_Paper_Jan_2026.pdf) · [协议架构](https://docs.babylonlabs.io/trustless-bitcoin-vault/technical-details/protocol-architecture/) |
| Rootstock Union Bridge / BitVMX，Bitcoin ↔ Rootstock | 链上证明验证候选，通用争议执行；具体曲线未知 | 官方确认 Rootstock 测试网。通用 RISC-V 执行能力不足以证明某条桥路径使用 BN254。与 Union CometBLS 分开 | [BitVMX](https://www.bitvmx.org/) |

**Citrea 已生效的升级。** 2026-11-23 项目确认 rollup 证明系统开始采用 SP1。v3.0.0 在主网分叉表将 Pomelo 完整激活点定为 **Citrea L2 15,759,000**；该块实际时间为 11 月 25 日 15:29:28 UTC，哈希为 `0x4ba47820fd347f79c978f595dbbcc76ca4f9494f6dbff5d2e4f0dc3d8a291b39`。这是 rollup 分叉高度；Clementine v2 的 BLS 外层仍处审计阶段，未确认 Bitcoin 或 Citrea 的首个桥切换区块。Babylon BABE 的设计、治理与测试网材料也未给出可复核的生产新曲线切换交易。[项目上线声明](https://x.com/citrea_xyz/status/2124993105636298916) · [固定发布版分叉表](https://github.com/chainwayxyz/citrea/blob/850ede74dacc82dc7377aec9393bace2978342d4/crates/primitives/src/forks.rs#L70) · [Citrea 主网区块](https://explorer.mainnet.citrea.xyz/block/15759000) · [Clementine v2 状态](https://www.blog.citrea.xyz/introducing-clementine-v2-and-post-quantum-bitcoin-bridges/)

### Bitcoin 桥的部署里程碑与其他方案

| 组件 | 已观察到的生产、测试或治理里程碑 | 可据此归属的依赖及证据 |
|---|---|---|
| Citrea Clementine v1 / v2 | 截至 2026-12-09，项目称 v1 累计处理 **210 BTC**；这是累计桥接量。原版 Groth16 仪式记录 63 次贡献，旧版 RISC Zero 包装与 11 月已激活的 Pomelo / SP1 rollup 分叉分别记录 | 12 月 9 日发布的 v2 设计将验证移至链下 garbled circuits，计划支持 SP1 的 BLS 曲线 Groth16 迁移；当日仍在审计。项目原文未在该公告指明具体 BLS 曲线型号或正式激活高度。[12 月 9 日版本及流量公告](https://www.blog.citrea.xyz/introducing-clementine-v2-and-post-quantum-bitcoin-bridges/) · [仪式](https://www.blog.citrea.xyz/citrea-completes-the-first-ever-trusted-setup-ceremony-for-zk-proofs-used-in-bitvm/) · [Pomelo 公告](https://www.blog.citrea.xyz/pomelo-mainnet-upgrade-citrea-partners-with-succinct-to-adopt-sp1/) |
| Bitlayer | 项目在 Bitcoin 主网高度 898457（2025-05-26）演示过挑战，2026-06-03 截止出金 | 同时存在实际主网样例与后续退役公告。演示金额不能代表剩余量。[主网样例](https://blog.bitlayer.org/demo_bitvm_bridge_on_mainnet_with_nst/) · [项目月报](https://blog.bitlayer.org/bitlayer_monthly_report_june/) |
| GOAT | 2026-11-23 发布的 v0.4.0 明确支持 Regtest 与 Testnet4，项目明确称当时该桥尚未承载主网 BTC | 该版本搭配 Ziren 2.0，是对 BitVM3 路径的状态证据。之后是否激活待查。[发布说明](https://www.goat.network/news/goat-bitvm-node-v0.4.0-what-is-new-in-the-bridge-s-software) |
| Alpen / Strata | 2026-08-03 项目记录独立 operator Chainflow 加入 Testnet III，称主网架构运行于公开 Bitcoin 测试环境 | 1-of-N operator 是已公布的测试架构；不能据此把整个主网存款列入。[项目公告](https://www.alpen.org/blog/chainflow-joins-alpen-as-an-independent-operator) |
| Babylon TBV / Aave V4 | Aave DAO 2026-11-09 表决通过使用 Babylon 原生 BTC 抵押方案，官方 FAQ 指向测试网服务 | 集成获治理通过与 Bitcoin 主网上线、实际锁仓需分别证明。支持资产包含 BTC 的其他 Babylon 产品不计入。[公告](https://babylonlabs.io/blog/arfc-passed-to-enable-native-bitcoin-btc-collateral-on-aave-v4-through-babylon) · [测试网 FAQ](https://docs-dev.babylonlabs.io/trustless-bitcoin-vault/faq/) |
| Fiamma | OpenZeppelin 审计的对象是 commit 935e2cb 的 BitVMBridge.sol 单个 Solidity 合约 | 记录了侧链端流程，不能据此确认 Bitcoin 侧生产 Groth16 参数或其已部署版本。[项目文档](https://github.com/fiamma-chain/fiamma-docs/blob/main/our-product-suite/pragmatically-trustless-bitvm-bitcoin-bridge/README.md) · [审计范围](https://www.openzeppelin.com/news/fiamma-bridge-audit) |
| Rootstock Union | 2026-05-04 激活的 Vetiver 9.0.0 提供基础能力；2026-05-27 Union Bridge 开放 public testnet | 项目路线图具体指出测试网初版支持 happy-path；未核实生产争议路径及其曲线。[Rootstock 路线图](https://rootstock.io/roadmap/) · [测试网公告](https://rootstock.io/blog/introducing-union-bridge-on-testnet-verifiable-bitcoin-bridging-begins/) |
| Botanix founding federation | 文档将 Bitcoin 侧授权写为 FROST 门限 Schnorr | 对这个版本的 BTC 托管应记录门限签名，不归入 BN254 争议证明；金额未知。[协议](https://docs.botanixlabs.com/botanix/get-to-know-botanix/roadmap-to-spiderchain/founding-federation/bridging-peg-in-peg-out) |
| Mezo Portal | 官方主网指南和合约目录将原生 BTC 提现连接到 tBTC bridge，区分 BTC、ERC-20 和 Wormhole 路线 | 公开审计记载 tBTC 的 optimistic minting 与 sweeping，未确认该路线有 BN254 包装证明。[主网指南](https://mezo.org/docs/users/mainnet/bridges/) · [审计](https://blog.mezo.org/content/files/2024/06/Thesis-Defense-Mezo-Portal-Audit.pdf) |
| Bitcoin BIP-347 | 该提案恢复 Tapscript 的字节拼接能力，BIP 原文给出具体语义 | 单个 opcode 没有选定 BN254 或任一种证明系统。未将可能使用它的桥推导成链原生配对消费者。[BIP 原文](https://github.com/bitcoin/bips/blob/master/bip-0347.mediawiki) |
| Stacks sBTC | registry 记录 signer set、阈值及完成的存取款；signer 审批存取款 | 公开机制为 signer 门限授权；未发现需要将该路径计入 BN254。[Registry](https://docs.stacks.co/learn/sbtc/clarity-contracts/sbtc-registry) · [安全模型](https://docs.stacks.co/learn/sbtc/security-model-of-sbtc) |
| Taproot Assets / RGB | 前者使用 Merkle Sum Sparse Merkle Tree 和 Taproot 承诺；RGB 规范描述客户端验证，黑皮书记录 Pedersen 承诺及 Bulletproofs++ | 指定承诺和验证路径排除 BN254 配对；其他应用可单独包装证明。[Lightning Labs](https://docs.lightning.engineering/the-lightning-network/taproot-assets/faq) · [RGB 黑皮书](https://black-paper.rgb.tech/) · [RGB I.0 黄皮书](https://yellowpaper.rgb.tech/) |
| Starknet BTC wrappers | Starknet 列出多个不同的 BTC wrapper 和各自的 staking pools | 持仓或质押页面只证明包装资产可用。strkBTC 的具体 Bitcoin 侧托管及 BN254 验证仍需另证。[资产页](https://strkbtc.starknet.io/) · [质押规则](https://www.starknet.io/staking/) |

BitVM/acc 在 2025-06 的报告列出 Alpen、Babylon、Bitlayer、BOB、Citrea、Element、Fiamma、ZeroSync。此表是历史研发参与名单；后续成员和每个实现的生产版本仍需按项目确认。BitVM3 的 garbling 家族有多种实现，上表仅将项目具体披露的包装器归入相应行。[联盟研究报告](https://bitvm-acc.org/assets/BitVM_Status_Report_bitvmacc_June_2025-B_r-RP_f.pdf)

## (d) Solana 生态

| 项目 / 组件 | 类型与证明系统 | 影响、资金、控制与状态 | 证据 |
|---|---|---|---|
| Light ZK Compression，压缩账户 / Token / PDA | 链上证明验证，BN254 Groth16；具体电路仪式未复核 | 成员资格等状态声明依赖证明，程序另查账户所有权等交易规则。Light 与 Helius 于 2024 年推出；官方文档列 Phantom、Backpack 支持压缩代币。钱包支持与全部存量资产须分开。当前余额未知。已核实 | [验证器](https://github.com/Lightprotocol/groth16-solana) · [文档及钱包](https://www.zkcompression.com/home) · [上线历史](https://lightprotocol.com/about/) |
| Helius Photon / proving service | 链下生成与索引，证明由上行链上验证 | RPC 提供状态和证明服务；供应商可用性与密码健全性为不同约束。资金与上行重叠，未知。已核实 Photon；未核实每台生产 prover 运营方 | [Helius 技术说明](https://www.helius.dev/blog/zk-compression-keynote-breakpoint-2024) · [浏览器](https://photon.helius.dev/) |
| Light Protocol v1 shielded pool | 链上证明验证，BN254 Groth16 | 历史隐私支付电路，余额和独立控制未知。已核实旧版设计 | [v1 说明](https://github.com/Lightprotocol/light-protocol-v1/blob/main/DOCUMENTATION.md) |
| Privacy Cash | 链上证明验证，Groth16 和 alt_bn128，仪式未知 | 隐私池转账授权依赖证明；生产升级权未复核。公开代码已核实。2026-12-09 协议级 TVL 约 146 万美元，不能按程序版本拆分 | [源码](https://github.com/Privacy-Cash/privacy-cash) · [协议 TVL 数据及口径](02-privacy.md) |
| Elusiv / Arcium | Elusiv 为历史链上证明验证候选；Arcium 提供 MPC 执行 | Elusiv 已退役，原始主网构建曲线未核实；Arcium 的 MPC 技术说明不足以将其产品认定为同一 Groth16 依赖。遗留金额及控制未知 | [退役公告](https://medium.com/elusiv-privacy/sunsetting-elusiv-transitioning-towards-the-future-of-privacy-and-confidentiality-0b078e9bcfac) · [Arcium](https://docs.arcium.com/) |

### 生产消费者、规模与版本分界

- **Helius AirShip** 将 ZK Compression 用于 Solana 代币空投。项目披露的 10,000 个接收者费用示例是比较成本的情景，不能当作真实累计使用或池余额。Light 的项目介绍披露截至 2026 年累计创建约 **9,000 万个以上账户**；该指标不代表唯一用户、活跃账户或持有价值。[AirShip 产品说明](https://www.helius.dev/blog/solana-airdrop) · [Light 规模口径](https://lightprotocol.com/about/)
- **Helius 与 Light SDK**。Helius 在 2026-06-10 发布收购公告，承诺继续维护 ZK Compression，同时说明会下线 Light Token SDK 的部分功能。不能将被下线的 SDK 功能推广为整个压缩协议已停用。[收购及维护公告](https://www.helius.dev/blog/light-protocol-acquisition)
- **Solana Privacy Rings** 在 2026-11 的公告中确认 permissionless Ring 的主网程序和三个已上线消费者：Decrypt 的 money account 转账、Ore 的挖矿和质押应用转账、Aurora Intents 向机密余额交付资产。同一公告把 Backpack、DFlow、Jupiter、Squads、Titan 列为仍在集成；Custom Rings 当时仍在审计。证明可靠性关系到相应程序的资产有效性检查，各应用独立资产余额未知。[主网及集成名单](https://www.helius.dev/blog/solana-privacy-rings) · [部署记录](https://www.helius.dev/docs/privacy/addresses)
- **Privacy Rings 的曲线**。公开仪式的导出程序直接导入 gnark 的 Groth16/BN254 MPC setup。2026-11-02 的最终记录包括 41 个核心电路，各有 15 次被接受贡献，共 615 次。这里有实现和仪式的交叉证据，尚未逐个比对生产程序内的 VK 与发布文件。Remote prover 生成证明，链上程序验证。[导出源码](https://github.com/helius-labs/spr-ceremony/blob/main/export.go) · [仪式记录](https://github.com/helius-labs/spr-ceremony/blob/main/docs/evidence/core-finalization-2026-11-02/verification.json) · [项目安全文档](https://www.helius.dev/docs/privacy/security)
- **NFT 压缩需单独归类**。Helius 举出的 Helium 热点、Dialect 贴纸等属于早期 NFT 压缩案例。未据此计入 Light 的 BN254 Groth16 压缩账户消费量。[NFT 压缩技术说明](https://www.helius.dev/blog/solana-nft-compression)

## 确认不使用 BN254 的特定组件

- Solana Token-2022 Confidential Transfer 的金额加密使用 Curve25519 上的 Ristretto 和 twisted ElGamal，与压缩账户可独立采用。[原始技术说明](https://spl.solana.com/assets/files/twisted_elgamal-2115c6b1e6c62a2bb4516891b8ae9ee0.pdf) · [Token 文档](https://solana.com/developers/docs/tokenization/compliance/privacy-and-transfer-controls)
- Iron Fish 的发行、支出和输出证明使用 Groth16/BLS12，Dusk 的 Moonlight 地址为 BLS12-381 G2，Phoenix 地址为两个 Jubjub 点；这里分别限定在证明或地址组件。ICP 的 certified data 由 subnet threshold BLS 公钥验证，查到的接口文档不足以确认通用 canister BN254 宿主。[Iron Fish 白皮书](https://ironfish.network/learn/whitepaper/protocol/crypto-primitives) · [Dusk 地址](https://docs.dusk.network/developer/integrations/reference/) · [IC 认证数据](https://docs.internetcomputer.org/guides/backends/certified-variables/)
- Mina 的 Kimchi 递归系统使用 Pasta（Pallas、Vesta）。Mina 状态出现在其他链时需另查最后一层证明。[Mina 术语表](https://docs.minaprotocol.com/glossary)
- Penumbra 的 Groth16 使用 BLS12-377，地址系统还使用 decaf377；Namada MASP 源自 Sapling，ledger anchor 为 BLS12-381 标量。Aleo snarkVM 的配对实现也有 BLS12-377。[Penumbra](https://protocol.penumbra.zone/main/crypto.html) · [Namada](https://specs.namada.net/modules/masp/ledger-integration) · [snarkVM](https://github.com/aleo-labs-protocol/snarkVM/releases)
- DogeOS 草案的 Groth16 Mode 0 选用 BLS12-381；同一草案的 Mode 1 才涉及 BN 系列。Zcash Sapling 后的 Sprout 新证明同样使用 BLS12-381。[DogeOS](https://github.com/DogeOS69/DIP-OP_CHECKZKP/blob/main/dip-xxxx.mediawiki) · [Zcash](https://zips.z.cash/protocol/sapling.pdf)

## 没查清的线索

- 主网采样已覆盖 Hedera、Avalanche C-Chain、Sei、MegaETH、Berachain、HyperEVM；首次激活、历史停用与全部消费者仍缺逐链证据。Polkadot relay chain、Internet Computer、Stacks、Litecoin、BCH 及各 Zcash 分叉的原生 BN254 路径待核。未把 EVM 兼容或编译依赖直接记为运行中。
- Cardano 的 BitVMX 桥、Mezo 和 Starknet 各 BTC wrapper 缺少可确认的生产 BN254 包装器。OP_CAT 是拼接操作，单有该能力不足以确定使用哪个验证器。BitVM3 项目的具体部署版本、余额和独立托管控制未找到可比较快照。
- 未完成 Solana 上 Wormhole ZK、其他 Solana 轻客户端的生产路径，以及按 mint 汇总的压缩余额。
- Dusk 的证明系统、Anoma、Miden、Lumoz、Nil、Nexus、Telos、Kakarot 的核心证明与外部 wrapper 需按部署拆分。zkVM 内部的曲线加速器与结算时使用的 wrapper 分属两层，SP1、RISC Zero、OpenVM 版本依赖见[证明基础设施篇](03-proof-infrastructure.md)。

## 按新结构补充

核查日期为 2026-12-09。状态行中的「未核实」标记生产证据不足，「共用组件」标记调用方或公共能力，两者均不写入注册表的 status。「未知」表示所列来源不足以填写该字段。

### Ethereum
状态：共用组件

已核实的范围限上述协议或客户端资料。BN254：是；BLS12-381：是。 [196](https://eips.ethereum.org/EIPS/eip-196) · [197](https://eips.ethereum.org/EIPS/eip-197) · [2537](https://eips.ethereum.org/EIPS/eip-2537)

### Solana
状态：共用组件

已核实的范围限上述协议或客户端资料。BN254：是；BLS12-381：是。 [升级总表](https://solana.com/upgrades) · [开发者公告](https://x.com/solana_devs/status/2130112830653260128) · [主网上线说明](https://solana.com/upgrades/new-cryptography) · [基金会示例](https://github.com/solana-foundation/crypto-primitives-examples)

### Stellar Soroban
状态：共用组件

已核实的范围限上述协议或客户端资料。BN254：是；BLS12-381：是。 [升级记录](https://stellar.org/protocol-upgrades) · [CAP-74](https://github.com/stellar/stellar-protocol/blob/master/core/cap-0074.md)

### Algorand
状态：共用组件

已核实的范围限上述协议或客户端资料。BN254：是；BLS12-381：是。 [AVM 指令表](https://preview.dev.algorand.co/reference/algorand-teal/opcodes/)

### NEAR
状态：共用组件

已核实的范围限上述协议或客户端资料。BN254：是；BLS12-381：是。 [near-sdk](https://docs.rs/near-sdk/latest/near_sdk/env/index.html)

### Aptos
状态：共用组件

已核实的范围限上述协议或客户端资料。BN254：是；BLS12-381：是。 [特性](https://github.com/aptos-labs/aptos-core/blob/main/aptos-move/framework/move-stdlib/doc/features.md) · [Groth16 示例](https://github.com/aptos-labs/aptos-core/blob/main/aptos-move/move-examples/groth16_example/sources/groth16.move)

### Sui
状态：共用组件

已核实的范围限上述协议或客户端资料。BN254：是，Groth16 验证器；BLS12-381：是，Groth16 验证器。 [Move 接口](https://docs.sui.io/develop/cryptography/groth16)

### Starknet
状态：共用组件

已核实的范围限上述协议或客户端资料。BN254：已核实 Cairo 库，原生配对未核实；BLS12-381：同左。 [作者仓库](https://github.com/keep-starknet-strange/garaga)

### CosmWasm 标准宿主
状态：共用组件

已核实的范围限上述协议或客户端资料。BN254：通用 API 未列；BLS12-381：是。 [接口](https://docs.rs/cosmwasm-std/latest/cosmwasm_std/trait.Api.html)

### zkVerify / Substrate
状态：共用组件

已核实的范围限上述协议或客户端资料。BN254：是，验证 pallet；BLS12-381：是。 [支持表](https://docs.zkverify.io/architecture/supported_proofs)

### Cardano
状态：未核实

已核实的范围限上述协议或客户端资料。BN254：未核实；BLS12-381：是。 [Chang](https://docs.cardano.org/about-cardano/evolution/upgrades/chang) · [Van Rossem](https://docs.cardano.org/about-cardano/evolution/upgrades/van-rossem)

### Tezos
状态：未核实

已核实的范围限上述协议或客户端资料。BN254：未核实；BLS12-381：是。 [类型说明](https://docs.tezos.com/smart-contracts/data-types/crypto-data-types)

### TON
状态：未核实

已核实的范围限上述协议或客户端资料。BN254：未核实；BLS12-381：是。 [指令表](https://docs.ton.org/tvm/instructions) · [升级审计](https://docs.ton.org/audits/TVM_Upgrade_ToB_2023.pdf)

### Monad
状态：共用组件

已核实的范围限上述协议或客户端资料。BN254：是；BLS12-381：是，已测 G1 加法。 固定高度 129324571 已采样 G1 加法。 [发行说明](https://github.com/category-labs/monad/releases) · [RPC](https://rpc.monad.xyz)

### TRON TVM
状态：共用组件

已核实的范围限上述协议或客户端资料。BN254：是，java-tron；BLS12-381：未核实。 [源码](https://raw.githubusercontent.com/tronprotocol/java-tron/develop/actuator/src/main/java/org/tron/core/vm/PrecompiledContracts.java)

### BNB Smart Chain
状态：共用组件

已核实的范围限上述协议或客户端资料。BN254：是，客户端；BLS12-381：客户端有。 [源码](https://github.com/bnb-chain/bsc/blob/master/core/vm/contracts.go)

### Polygon PoS
状态：共用组件

已核实的范围限上述协议或客户端资料。BN254：是，Bor；BLS12-381：客户端有。 [源码](https://github.com/0xPolygon/bor/blob/develop/core/vm/contracts.go)

### OP Stack
状态：共用组件

已核实的范围限上述协议或客户端资料。BN254：是，op-geth；BLS12-381：客户端有。 [源码](https://github.com/ethereum-optimism/op-geth/blob/optimism/core/vm/contracts.go)

### Filecoin FEVM
状态：共用组件

已核实的范围限上述协议或客户端资料。BN254：是，EVM actor；BLS12-381：actor 有。 [注册表](https://github.com/filecoin-project/builtin-actors/blob/master/actors/evm/src/interpreter/precompiles/mod.rs)

### Rootstock
状态：共用组件

已核实的范围限上述协议或客户端资料。BN254：是，RSKj；BLS12-381：常用 G1 地址返回空。 固定高度 9481825 已采样 G1 加法。 [RSKj](https://github.com/rsksmart/rskj/blob/master/rskj-core/src/main/java/org/ethereum/vm/PrecompiledContracts.java) · [RPC](https://public-node.rsk.co)

### Bitcoin
状态：共用组件

已核实的范围限上述协议或客户端资料。BN254：未见原生配对指令；BLS12-381：未见原生配对指令。 [BitVM](https://github.com/BitVM/BitVM)

### Dogecoin
状态：未核实

已核实 Mode 1 草案；未核实共识主网激活。 [草案原文](https://github.com/DogeOS69/DIP-OP_CHECKZKP/blob/main/dip-xxxx.mediawiki)

### Arbitrum
状态：共用组件

已核实的范围限上述协议或客户端资料。BN254：是；BLS12-381：官方声明兼容 Ethereum 预编译。 固定高度 531757278 已采样 G1 加法。 [ArbOS](https://docs.arbitrum.io/arbitrum-essentials/precompiles) · [RPC](https://arb1.arbitrum.io/rpc)

### Kaspa
状态：共用组件

已核实的范围限上述协议或客户端资料。BN254：是，特定证明验证；BLS12-381：未核实。 KIP-16 的特定 Groth16 路径已有协议级主网激活证据。特定应用的 covenant、交易和资产归属另需核实。 [升级](https://docs.kaspa.org/programmability) · [KIP-16](https://github.com/kaspanet/kips/blob/master/kip-0016.md) · [证明格式](https://github.com/kaspanet/docs/blob/29c528bacd755c771222aad8fb37132798b50af8/content/docs/programmability/based-apps.mdx)

### HyperEVM (999)
状态：共用组件

已核实主网高度 53447331 的 G1 功能。采样只确认执行环境提供运算；当日 BN254 配对采样见上表。 [RPC](https://rpc.hyperliquid.xyz/evm)

### Sei (1329)
状态：共用组件

已核实主网高度 247839873 的 G1 功能。采样只确认执行环境提供运算；当日 BN254 配对采样见上表。 [RPC](https://evm-rpc.sei-apis.com)

### Berachain (80094)
状态：共用组件

已核实主网高度 29906775 的 G1 功能。采样只确认执行环境提供运算；当日 BN254 配对采样见上表。 [RPC](https://rpc.berachain.com)

### Avalanche C (43114)
状态：共用组件

已核实主网高度 102670348 的 G1 功能。采样只确认执行环境提供运算；当日 BN254 配对采样见上表。 [公开 RPC](https://api.avax.network/ext/bc/C/rpc) · [官方说明](https://build.avax.network/docs/rpcs/other/standards/cryptographic-primitives)

### MegaETH (4326)
状态：共用组件

已核实主网高度 34031258 的 G1 功能。采样只确认执行环境提供运算；当日 BN254 配对采样见上表。 [RPC](https://mainnet.megaeth.com/rpc)

### Hedera (295)
状态：共用组件

已核实主网高度 103319413 的 G1 功能。采样只确认执行环境提供运算；当日 BN254 配对采样见上表。 [RPC](https://mainnet.hashio.io/api)

### Citrea (4114)
状态：共用组件

已核实主网高度 16362852 的 G1 功能。采样只确认执行环境提供运算；当日 BN254 配对采样见上表。 [RPC](https://rpc.mainnet.citrea.xyz)

### IoTeX
状态：共用组件

已核实主网块 55,293,068 配对接口可用。分叉代码提供停用选项，未核实其主网生效高度。 [项目公告](https://x.com/iotex_io/status/2130524243242983730) · [固定提交中的激活条件](https://github.com/iotexproject/iotex-core/blob/b0a9f54f32fd338a2f0bea4f74bfdb8429b717b2/action/protocol/context.go#L559) · [主网 RPC](https://babel-api.mainnet.iotex.one)

### Stellar Private Payments
状态：testnet

已核实 XLM、EURC 测试池及 Groth16 实现。 [SDF 开发预览](https://stellar.org/blog/developers/developer-preview-stellar-private-payments) · [实现](https://github.com/NethermindEth/stellar-private-payments)

### Union CometBLS / Galois
状态：共用组件

已核实交叉引用。union-1 的签名与每条远端链的 Groth16 客户端分别登记；状态与七类字段见主记录。 [主记录](04-bridges-interop.md) · [CometBLS](https://docs.union.build/architecture/cometbls/) · [Galois](https://github.com/unionlabs/union/tree/main/galoisd)

### Espresso HotShot 轻客户端
状态：共用组件

已核实交叉引用。Ethereum 最终性轻客户端与共识 BLS 密钥分别登记；状态与七类字段见主记录。 [主记录](04-bridges-interop.md) · [项目](https://github.com/EspressoSystems/espresso-network) · [轻客户端审计](https://www.commonprefix.com/static/clients/espresso/espresso_hotshot_light_client_audit.pdf)

### Sui zkLogin
状态：共用组件

已核实交叉引用。原生 zkLogin 认证；状态与七类字段见主记录。 [主记录](06-identity-login-governance.md) · [zkLogin](https://docs.sui.io/sui-stack/zklogin-integration/zklogin)

### Aptos Keyless
状态：共用组件

已核实交叉引用。原生 Keyless 认证；状态与七类字段见主记录。 [主记录](06-identity-login-governance.md) · [工作流程](https://aptos.dev/build/guides/aptos-keyless/how-keyless-works) · [配置与仪式核查](06-identity-login-governance.md)

### zkVerify
状态：共用组件

已核实交叉引用。各 pallet 和外部应用消费回执分别登记；状态与七类字段见主记录。 [主记录](03-proof-infrastructure.md) · [验证系统](https://docs.zkverify.io/architecture/supported_proofs)

### Aztec、Linea、Taiko
状态：共用组件

已核实交叉引用。按链、升级和验证器拆分；状态与七类字段见主记录。 [主记录](01-rollups.md) · [分链证据及状态](01-rollups.md)

### Zcash Sprout
状态：retired

- 已核实，旧 BCTV14 路径的迁移为 `completed`。Sapling 在主网 **419,200** 激活，当前 Sprout JoinSplit 须依新规则；历史 `chain-native / proof` 没有单独合约地址。[部署 ZIP](https://zips.z.cash/zip-0205)

- 已核实，块 **3,659,008** 会计余额 **12,224.21094946 ZEC**。这笔余额留在升级后的系统，登记旧验证器时不能将其作为 `legacy` 资金。原系统的规则升级由共识激活，未核实另有紧急通道。[原始 RPC](https://zcash-mainnet-zebrad.gateway.tatum.io) [规范](https://zips.z.cash/protocol/sapling.pdf) · [ZIP 211](https://zips.z.cash/zip-0211) · [RPC](https://zcash-mainnet-zebrad.gateway.tatum.io) · [字段说明](https://zcash.github.io/rpc/getblock.html)

### BitVM / BitVM2 参考实现，Bitcoin Script
状态：共用组件

已核实参考实现及其非生产用途说明；实际桥由各自记录处理。 [代码](https://github.com/BitVM/BitVM) · [项目](https://bitvm.org/)

### Citrea Clementine，Bitcoin ↔ Citrea
状态：live

- 已核实，v1 关联 Bitcoin peg-out，`custody-funds / project-custody`、`bitcoin-script / proof / dispute-only`。Script 实例按交易生成，没有唯一 EVM 验证地址。可归属当前余额未知；项目发布的 210 BTC 是累计经手额。

- 操作方声明与观察者挑战是不同角色；提交者暂取 `unknown`，未核实当前生产操作方准入。初评未核实：若只评估 Groth16 争议断言的真实性，该断言直接依赖证明。挑战者在损失前介入，但不能独立裁决同一失真的证明，属 `challenger`；要给托管损失判 direct 或 guarded，尚须独立托管授权、可暂停主体与每批到期规则。

- v1 的专属仪式有 63 次贡献；v2 新设计正在审计，按公开里程碑为 `plan-announced`。切换旧脚本的权限、延迟、紧急通道以及 BLS 主网激活高度未知。Pomelo 已在 Citrea L2 **15,759,000** 完整激活 SP1；此高度不属于 Bitcoin 桥换曲线。 [白皮书](https://citrea.xyz/clementine_whitepaper.pdf) · [项目 fork](https://github.com/chainwayxyz/bitvm) · [项目上线声明](https://x.com/citrea_xyz/status/2124993105636298916) · [固定发布版分叉表](https://github.com/chainwayxyz/citrea/blob/850ede74dacc82dc7377aec9393bace2978342d4/crates/primitives/src/forks.rs#L70) · [Citrea 主网区块](https://explorer.mainnet.citrea.xyz/block/15759000) · [Clementine v2 状态](https://www.blog.citrea.xyz/introducing-clementine-v2-and-post-quantum-bitcoin-bridges/) · [12 月 9 日版本及流量公告](https://www.blog.citrea.xyz/introducing-clementine-v2-and-post-quantum-bitcoin-bridges/) · [仪式](https://www.blog.citrea.xyz/citrea-completes-the-first-ever-trusted-setup-ceremony-for-zk-proofs-used-in-bitvm/) · [Pomelo 公告](https://www.blog.citrea.xyz/pomelo-mainnet-upgrade-citrea-partners-with-succinct-to-adopt-sp1/)

### Bitlayer BitVM Bridge，Bitcoin ↔ YBTC
状态：未核实

- 已核实历史运行：Bitcoin **898,457** 的演示，2026-06-03 截止 bridge-out。历史用途 `custody-funds / project-custody`、`bitcoin-script / proof / dispute-only`。2026-12-09 查询下线公告和 DefiLlama，未取得覆盖全部遗留 UTXO 的地址清单，实际余款未知，无法在 legacy / retired 之间确定 BTC 托管状态。另查官方列出的 Ethereum YBTC 合约，在 finalized 区块 **26,595,099** 读取 totalSupply=974306、decimals=8，即 **0.00974306 YBTC** 流通账面量。它计量未销毁代币；其中多少仍可兑回、现有 BTC UTXO 覆盖多少未知。停运公告提到小额 OTC 赎回。[官方主网合约](https://docs.bitlayer.org/docs/BitVMBridge/Multi-Chain/mainnet/) · [YBTC 合约](https://etherscan.io/token/0xd9E3719F53b61047D5Bbbe9E3FB18eA1E07B1B02) · [取样区块](https://etherscan.io/block/26595099)[数据查询](https://api.llama.fi/protocol/bitlayer-bitvm-bridge)

- 原演示不能验证全部生产版本的 BN254 VK。提交权限、独立的事前防线、延迟、暂停/紧急权限、仪式、迁移阶段均未核实。初步影响未知，等待旧资金及争议程序版本归属。 [技术说明](https://docs.bitlayer.org/docs/Learn/Bitlayer-Whitepaper/) · [停运公告](https://blog.bitlayer.org/bitvm-bridge-service-discontinuation/) · [主网样例](https://blog.bitlayer.org/demo_bitvm_bridge_on_mainnet_with_nst/) · [项目月报](https://blog.bitlayer.org/bitlayer_monthly_report_june/)

### BOB / Build on Bitcoin
状态：testnet

公共测试网已核实；主网目标未获结算回执印证。 [BOB 白皮书](https://static.gobob.xyz/BOB_Foundation_Token_Whitepaper_ATTR_V1.pdf) · [研发报告](https://docs.gobob.xyz/documents/BitVM_Status_Report_Feb_2025.pdf)

### Alpen / Strata，Bitcoin
状态：testnet

已核实 Testnet III；加入 operator 的记录来自测试环境。 [源码](https://github.com/alpenlabs/strata-bridge) · [测试网浏览器](https://explorer.testnet.alpenlabs.io/) · [项目公告](https://www.alpen.org/blog/chainflow-joins-alpen-as-an-independent-operator)

### GOAT / ZKM Ziren，Bitcoin
状态：testnet

已核实 v0.4.0 支持的网络为 Regtest 与 Testnet4。 [测试网总结](https://www.goat.network/news/goat-network-2025-year-in-review-from-theory-to-deployment-making-bitcoin-productive) · [项目分析](https://www.goat.network/news/a-post-quantum-map) · [发布说明](https://www.goat.network/news/goat-bitvm-node-v0.4.0-what-is-new-in-the-bridge-s-software)

### Fiamma，Bitcoin
状态：未核实

已核实接受审计的 Solidity 代码范围；生产 Bitcoin 包装程序未知。 [Fiamma](https://github.com/fiamma-chain/fiamma) · [项目文档](https://github.com/fiamma-chain/fiamma-docs/blob/main/our-product-suite/pragmatically-trustless-bitvm-bitcoin-bridge/README.md) · [审计范围](https://www.openzeppelin.com/news/fiamma-bridge-audit)

### Babylon Trustless Bitcoin Vaults / BABE
状态：testnet

已核实测试网和治理批准；缺生产 BABE 的结算回执。 [BABE 论文](https://docs.babylonlabs.io/papers/BABE_Research_Paper_Jan_2026.pdf) · [协议架构](https://docs.babylonlabs.io/trustless-bitcoin-vault/technical-details/protocol-architecture/) · [公告](https://babylonlabs.io/blog/arfc-passed-to-enable-native-bitcoin-btc-collateral-on-aave-v4-through-babylon) · [测试网 FAQ](https://docs-dev.babylonlabs.io/trustless-bitcoin-vault/faq/)

### Rootstock Union Bridge / BitVMX，Bitcoin ↔ Rootstock
状态：testnet

已核实 public testnet；主网分叉只提供下一步桥接所需基础功能。 [BitVMX](https://www.bitvmx.org/) · [Rootstock 路线图](https://rootstock.io/roadmap/) · [测试网公告](https://rootstock.io/blog/introducing-union-bridge-on-testnet-verifiable-bitcoin-bridging-begins/)

### Botanix founding federation
状态：未核实

已核实所述范围。文档将 Bitcoin 侧授权写为 FROST 门限 Schnorr。未取得依赖 BN254 裁决的生产路径。 [协议](https://docs.botanixlabs.com/botanix/get-to-know-botanix/roadmap-to-spiderchain/founding-federation/bridging-peg-in-peg-out)

### Mezo Portal
状态：未核实

已核实所述范围。官方主网指南和合约目录将原生 BTC 提现连接到 tBTC bridge，区分 BTC、ERC-20 和 Wormhole 路线。未取得依赖 BN254 裁决的生产路径。 [主网指南](https://mezo.org/docs/users/mainnet/bridges/) · [审计](https://blog.mezo.org/content/files/2024/06/Thesis-Defense-Mezo-Portal-Audit.pdf)

### Bitcoin BIP-347
状态：未核实

已核实所述范围。该提案恢复 Tapscript 的字节拼接能力，BIP 原文给出具体语义。未取得依赖 BN254 裁决的生产路径。 [BIP 原文](https://github.com/bitcoin/bips/blob/master/bip-0347.mediawiki)

### Stacks sBTC
状态：未核实

已核实所述范围。registry 记录 signer set、阈值及完成的存取款；signer 审批存取款。未取得依赖 BN254 裁决的生产路径。 [Registry](https://docs.stacks.co/learn/sbtc/clarity-contracts/sbtc-registry) · [安全模型](https://docs.stacks.co/learn/sbtc/security-model-of-sbtc)

### Taproot Assets / RGB
状态：未核实

已核实所述范围。前者使用 Merkle Sum Sparse Merkle Tree 和 Taproot 承诺；RGB 规范描述客户端验证，黑皮书记录 Pedersen 承诺及 Bulletproofs++。未取得依赖 BN254 裁决的生产路径。 [Lightning Labs](https://docs.lightning.engineering/the-lightning-network/taproot-assets/faq) · [RGB 黑皮书](https://black-paper.rgb.tech/) · [RGB I.0 黄皮书](https://yellowpaper.rgb.tech/)

### Starknet BTC wrappers
状态：未核实

已核实所述范围。Starknet 列出多个不同的 BTC wrapper 和各自的 staking pools。未取得依赖 BN254 裁决的生产路径。 [资产页](https://strkbtc.starknet.io/) · [质押规则](https://www.starknet.io/staking/)

### Light Protocol v1 shielded pool
状态：legacy

- 已核实旧版官方配置与余额。固定版本列出的主网 Light v1 程序 `2c54pLrGpQdGxJWUAoME6CReBrtDbsx5Tqx4nLZZo6av` 仍由 BPF Upgradeable Loader 管理。配置唯一一对树 / 代币账户；2026-12-09 在 finalized slot **479,539,383** 查得该树账户不存在，代币账户仍存在。slot **479,539,413** 的已解析账户展示 **0.231345224 WSOL**，已扣除原生租金保留额。历史构建与线上程序未完成二进制比对，资金中用户可兑付份额未知。分类 `custody-funds / project-custody`、`solana-program / proof`。[主网程序配置](https://github.com/Lightprotocol/light-protocol-v1/blob/9230a38975f6c6c279781c756f62572bfcfa847c/program/Anchor.toml) · [固定资金账户配置](https://github.com/Lightprotocol/light-protocol-v1/blob/9230a38975f6c6c279781c756f62572bfcfa847c/program/src/utils/config.rs#L77) · [主网资金账户](https://explorer.solana.com/address/9Hc87f85jHmBG1GNU8Lcf3jLhSCv8Q8XWBLkTztdsVMn)

- 未核实旧部署的提交权限、独立事前防线、升级权及延迟、紧急通道、具体 VK 和迁移阶段；初评未知。压缩账户协议另见下项。 [v1 说明](https://github.com/Lightprotocol/light-protocol-v1/blob/main/DOCUMENTATION.md)

### Elusiv / Arcium
状态：legacy

- 已核实 Elusiv 停服后，主网旧池仍有余额。官方发布的 @elusiv/sdk 0.1.29 中 getElusivPoolAddress 与主网 program ID 推导出与数据源相同的池地址。2026-12-09 在 finalized slot **479,538,679** 读得 **0.100908214 SOL**；slot **479,538,884** 的 SPL 余额包含 **0.223241 USDC、0.256959 USDT、8,468,011.09271 BONK**。该四项在 20:50 UTC 的外部报价合计约 **22.67 美元**；另有其他 mint，不能视作经验证的用户存款。可归类 `custody-funds / project-custody`，旧版密码参数、可兑付份额未核实。[官方 SDK 发行包](https://www.npmjs.com/package/@elusiv/sdk/v/0.1.29) · [主网账户](https://explorer.solana.com/address/HszJz1zLnYpK5e8TvsRDPSDrxc19qFuhWrFQG6xY2aMX) · [资产报价和统计范围](https://www.shieldedsol.com/api/v1/protocols/elusiv)

- 未核实旧部署的提交权限、独立事前防线、升级权及延迟、紧急通道、具体 VK 和迁移阶段；初评未知。Arcium 的 MPC 与 Elusiv 旧池分开。 [退役公告](https://medium.com/elusiv-privacy/sunsetting-elusiv-transitioning-towards-the-future-of-privacy-and-confidentiality-0b078e9bcfac) · [Arcium](https://docs.arcium.com/)

### Light ZK Compression，压缩账户 / Token / PDA
状态：live

- 已核实 Solana `solana-program / proof / all-of`。Light System Program 为 `SySTEM1eSU2p4BGQfQpimFEWWSC1XDFeun3Nqzz3rT7`。主网 slot **479,536,612** 成功调用该程序及压缩队列，证明协议调用在用；单笔队列写入不能证明所有动作均检查 Groth16。[官方地址](https://www.zkcompression.com/resources/addresses-and-urls) · [主网交易](https://explorer.solana.com/tx/3UbL6cofThLKPRpn2ieM4Sv6hD5fB4Zd1HpZmAfLe6Nfs2q5qvJbMA6RPpkmNUGE9cpf1ySnKsHfJcr2T6pUoyHG)

- 已核实协议验证状态树中的声明。资产型消费暂记 `downstream-funds / downstream-apps`，金额未知，创建账户数与读写笔数均不换算金额。提交者依各 CPI 操作而变，`unknown`。所有权或调用程序授权在处理前检查，是否能独立阻止具体下游损失未核实；初评未知。

- 已核实 Groth16 与 Photon、AirShip 共用关系。链上程序版本的仪式、升级签名者、延迟、紧急操作与离开 BN254 的里程碑未知。Helius 收购后调整 SDK 不等于迁移密码系统。 [验证器](https://github.com/Lightprotocol/groth16-solana) · [文档及钱包](https://www.zkcompression.com/home) · [上线历史](https://lightprotocol.com/about/) · [AirShip 产品说明](https://www.helius.dev/blog/solana-airdrop) · [Light 规模口径](https://lightprotocol.com/about/) · [收购及维护公告](https://www.helius.dev/blog/light-protocol-acquisition)

### Helius Photon / proving service
状态：共用组件

已核实索引及证明服务，最终验证由 Light 链上程序承担，见本节 Light ZK Compression。 [Helius 技术说明](https://www.helius.dev/blog/zk-compression-keynote-breakpoint-2024) · [浏览器](https://photon.helius.dev/)

### Privacy Cash
状态：live

已核实主网程序与 Light Groth16 验证实现。`custody-funds / project-custody`，`solana-program / proof`，主网程序 `9fhQBbumKEFuXtMBDw8AaQyAjCorLGJQiS3skWZdQyQD`。余额、证据边界和七类字段统一记在隐私协议篇。主网 slot **479,538,206** 的成功回执记录 Transact；升级权是否实际移交多签尚未核实。[主网回执](https://explorer.solana.com/tx/4s9728iQ8n7ge7J5uycyaCpnon8cti22DHrrV4SDMu3VdwB4QDxLBDnTB4BPTLTXMh3jSWMfaTrzC3HNZh8FTESz) [程序配置](https://github.com/Privacy-Cash/privacy-cash/blob/f79b82ffccdbdc086da80dc18a3d99f43b5aa52c/anchor/Anchor.toml) · [隐私协议篇](02-privacy.md)

### Solana Privacy Rings
状态：live

已核实 `solana-program / proof`。主网程序 `ring1GaLCuJnkUMVkX2JeZLTTX17wKsV4fZmPVzXANW` 在 slot **479,537,066** 有成功顶层调用（程序日志记录 success）；发布方确认已上线生产消费者。程序保管公开资产并登记对应机密余额，`custody-funds / project-custody`。2026-12-09 各 mint 的可归属余额未知。[主网交易](https://explorer.solana.com/tx/2Sjfjy6kZ8aCMK89T5GH5je4scz39YsCGxxNHwvnDfZBEcnpkYAf8Yh3HfKmFcwm5EXHbznPDRW2SxSZQXRdgGM8) · [地址表](https://www.helius.dev/docs/privacy/addresses)

已核实 permissionless Ring 的接入模式；具体证明指令的 submitter 和 `proofRole` 未核实。不同接口与应用资产的独立签名、可暂停权是否在兑出之前阻止错误声明未知，暂不判 direct 或 guarded。已核实 41 个核心电路采用 gnark Groth16 BN254 的专用仪式，每个电路接受 15 次贡献。升级主体、延迟、紧急通道、换曲线阶段及逐一部署 VK 未核实。 [主网及集成名单](https://www.helius.dev/blog/solana-privacy-rings) · [部署记录](https://www.helius.dev/docs/privacy/addresses) · [导出源码](https://github.com/helius-labs/spr-ceremony/blob/main/export.go) · [仪式记录](https://github.com/helius-labs/spr-ceremony/blob/main/docs/evidence/core-finalization-2026-11-02/verification.json) · [项目安全文档](https://www.helius.dev/docs/privacy/security)

### Decrypt
状态：共用组件

已核实为主网已上线的 Privacy Rings 消费者。验证字段与上行共用，应用额外权限和独立余额未知。 [主网及集成名单](https://www.helius.dev/blog/solana-privacy-rings) · [部署记录](https://www.helius.dev/docs/privacy/addresses)

### Ore
状态：共用组件

已核实为主网已上线的 Privacy Rings 消费者。验证字段与上行共用，应用额外权限和独立余额未知。 [主网及集成名单](https://www.helius.dev/blog/solana-privacy-rings) · [部署记录](https://www.helius.dev/docs/privacy/addresses)

### Aurora Intents
状态：共用组件

已核实为主网已上线的 Privacy Rings 消费者。验证字段与上行共用，应用额外权限和独立余额未知。 [主网及集成名单](https://www.helius.dev/blog/solana-privacy-rings) · [部署记录](https://www.helius.dev/docs/privacy/addresses)

### Backpack
状态：未核实

已核实原公告列为集成中或审计中，未核实该集成的主网验证交易。 [主网及集成名单](https://www.helius.dev/blog/solana-privacy-rings) · [部署记录](https://www.helius.dev/docs/privacy/addresses)

### DFlow
状态：未核实

已核实原公告列为集成中或审计中，未核实该集成的主网验证交易。 [主网及集成名单](https://www.helius.dev/blog/solana-privacy-rings) · [部署记录](https://www.helius.dev/docs/privacy/addresses)

### Jupiter
状态：未核实

已核实原公告列为集成中或审计中，未核实该集成的主网验证交易。 [主网及集成名单](https://www.helius.dev/blog/solana-privacy-rings) · [部署记录](https://www.helius.dev/docs/privacy/addresses)

### Squads
状态：未核实

已核实原公告列为集成中或审计中，未核实该集成的主网验证交易。 [主网及集成名单](https://www.helius.dev/blog/solana-privacy-rings) · [部署记录](https://www.helius.dev/docs/privacy/addresses)

### Titan
状态：未核实

已核实原公告列为集成中或审计中，未核实该集成的主网验证交易。 [主网及集成名单](https://www.helius.dev/blog/solana-privacy-rings) · [部署记录](https://www.helius.dev/docs/privacy/addresses)

### Custom Rings
状态：未核实

已核实原公告列为集成中或审计中，未核实该集成的主网验证交易。 [主网及集成名单](https://www.helius.dev/blog/solana-privacy-rings) · [部署记录](https://www.helius.dev/docs/privacy/addresses)

### Helius AirShip
状态：共用组件

已核实 Light 压缩空投消费者，资金与证明参数见 Light 主记录。 [AirShip 产品说明](https://www.helius.dev/blog/solana-airdrop) · [Light 规模口径](https://lightprotocol.com/about/)

### Helius / Light SDK
状态：共用组件

已核实维护公告；SDK 生命周期与主网程序分开。 [收购及维护公告](https://www.helius.dev/blog/light-protocol-acquisition)

### Helium 热点、Dialect 贴纸
状态：未核实

已核实早期 NFT 压缩案例，未核实使用 Light 的 Groth16 压缩账户验证。 [NFT 压缩技术说明](https://www.helius.dev/blog/solana-nft-compression)

### Polkadot relay chain
状态：未核实

未核实原生 BN254 消费路径和主网实例。 [本篇链级检索记录](#没查清的线索)

### Internet Computer
状态：未核实

未核实原生 BN254 消费路径和主网实例。 [本篇链级检索记录](#没查清的线索)

### Stacks
状态：未核实

未核实原生 BN254 消费路径和主网实例。 [本篇链级检索记录](#没查清的线索)

### Litecoin
状态：未核实

未核实原生 BN254 消费路径和主网实例。 [本篇链级检索记录](#没查清的线索)

### BCH
状态：未核实

未核实原生 BN254 消费路径和主网实例。 [本篇链级检索记录](#没查清的线索)

### Zcash 分叉
状态：未核实

未核实原生 BN254 消费路径和主网实例。 [本篇链级检索记录](#没查清的线索)

### Cardano BitVMX
状态：未核实

未核实生产争议脚本与 BN254 包装器。 [联盟研究报告](https://bitvm-acc.org/assets/BitVM_Status_Report_bitvmacc_June_2025-B_r-RP_f.pdf)

### Element
状态：未核实

未核实生产争议脚本与 BN254 包装器。 [联盟研究报告](https://bitvm-acc.org/assets/BitVM_Status_Report_bitvmacc_June_2025-B_r-RP_f.pdf)

### ZeroSync
状态：未核实

未核实生产争议脚本与 BN254 包装器。 [联盟研究报告](https://bitvm-acc.org/assets/BitVM_Status_Report_bitvmacc_June_2025-B_r-RP_f.pdf)

### Wormhole ZK（Solana）
状态：未核实

未核实对应主网程序的证明回执。 [本篇检索记录](#没查清的线索)

### 其他 Solana 轻客户端
状态：未核实

未核实对应主网程序的证明回执。 [本篇检索记录](#没查清的线索)

### Dusk 外层证明
状态：未核实

未核实具体生产外层验证键及区块。 [证明基础设施篇](03-proof-infrastructure.md)

### Anoma
状态：未核实

未核实具体生产外层验证键及区块。 [证明基础设施篇](03-proof-infrastructure.md)

### Miden
状态：未核实

未核实具体生产外层验证键及区块。 [证明基础设施篇](03-proof-infrastructure.md)

### Lumoz
状态：未核实

未核实具体生产外层验证键及区块。 [证明基础设施篇](03-proof-infrastructure.md)

### Nil
状态：未核实

未核实具体生产外层验证键及区块。 [证明基础设施篇](03-proof-infrastructure.md)

### Nexus
状态：未核实

未核实具体生产外层验证键及区块。 [证明基础设施篇](03-proof-infrastructure.md)

### Telos
状态：未核实

未核实具体生产外层验证键及区块。 [证明基础设施篇](03-proof-infrastructure.md)

### Kakarot
状态：未核实

未核实具体生产外层验证键及区块。 [证明基础设施篇](03-proof-infrastructure.md)
