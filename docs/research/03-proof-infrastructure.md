# BN254 证明基础设施依赖清单

核查日期为 2026-12-09。下表区分项目发布的实现、官方列出的部署和实际业务流量。标记「已核实」仅覆盖来源直接支持的组件。除单独注明外，运行流量、独立备份验证和已生效的迁移均未核实。共享数学假设与共享同一份可信设置是两个不同的风险维度。

12 月 8 日 Succinct 公布两项独立改动：计划把 SP1 的 Groth16 / PLONK 最终封装迁至 BLS12-381，另将内存论证中的曲线哈希迁至更大的曲线。公告未给出各下游已经启用新验证器的证明。EZKL 维护者则已在仓库中弃用公共版本；zkVerify 对既有证明格式的支持仍需单独看待。[Succinct 公告](https://x.com/SuccinctLabs/status/2130311377717715258) · [EZKL 仓库公告](https://github.com/zkonduit/ezkl)

## SP1 公共网关的主网路由核验（2026-12-09）

Ethereum 固定在已最终确认区块 **26,593,662**（15:57:11 UTC）。两个公共网关依据证明前四字节选择实现，每个版本可单独注册或冻结。读取固定高度的 `routes(bytes4)`，并将事件、实现地址和版本源码交叉比对，所得结论如下。[固定区块](https://etherscan.io/block/26593662) · [网关源码](https://github.com/succinctlabs/sp1-contracts/blob/d3629729c3216eb51bd4859d027a8eb729399fa4/contracts/src/SP1VerifierGateway.sol) · [官方部署清单](https://github.com/succinctlabs/sp1-contracts/blob/d3629729c3216eb51bd4859d027a8eb729399fa4/contracts/deployments/1.json)

| 事件或状态 | 主网证据 | 能确认的结论 |
|---|---|---|
| 公共 Groth16 和 PLONK 网关注册 v6.1.0 | Ethereum **24,894,712**，2026-04-16。[交易](https://etherscan.io/tx/0xc3a2e684bea302a0f8bd11ab21ad8e7feb49e0f4453d4341f4688081e79a927b) · [调用记录](https://eth.blockscout.com/api/v2/transactions/0xc3a2e684bea302a0f8bd11ab21ad8e7feb49e0f4453d4341f4688081e79a927b/raw-trace) | 此交易同时注册两个实现。12 月 9 日固定高度复读，两条路由仍映射至该版本，冻结标志均为 false。其曲线是 BN254。[Groth16](https://github.com/succinctlabs/sp1-contracts/blob/d3629729c3216eb51bd4859d027a8eb729399fa4/contracts/src/v6.1.0/Groth16Verifier.sol) · [PLONK](https://github.com/succinctlabs/sp1-contracts/blob/d3629729c3216eb51bd4859d027a8eb729399fa4/contracts/src/v6.1.0/PlonkVerifier.sol) |
| 公共网关后续变动 | Ethereum **26,152,982** 与 **26,152,991**。[第一笔](https://etherscan.io/tx/0x7f2b454a4beb7868a2bf134d1972d1ec6de547cbc7539b59dbcfc79db7e860a6) · [第二笔](https://etherscan.io/tx/0x1d0bdeba4c4de08476702c7c244847cf538d84e8b56a576ae56721d111494962) | 已核回执，两笔均为旧选择器的 RouteFrozen 事件，v6.1.0 仍可用。 |
| BLS12-381 外层 | [Succinct 12 月 8 日公告](https://x.com/SuccinctLabs/status/2130311377717715258) · [Ethereum 部署清单](https://github.com/succinctlabs/sp1-contracts/blob/d3629729c3216eb51bd4859d027a8eb729399fa4/contracts/deployments/1.json) | 本轮查到的是迁移公告。对照公共网关日志、当前部署清单和下游交易，尚未取得 BLS12-381 生产路由首次注册或首次被下游采用的回执。自建网关须单查。 |

使用证据见[Rollup 批次与争议路径](01-rollups.md)、[桥与轻客户端](04-bridges-interop.md)、[Citrea](07-base-layers-non-evm.md)及 [Willow](08-threat-model-indirect-longtail.md)。这些实测只覆盖具体链、具体交易和路由。

## （a）zkVM 和证明包装器

| 组件及核实范围 | 用法、链与下游 | 设置、影响与版本边界 | 一手来源 |
|---|---|---|---|
| ZKM / Ziren，已核实 SDK | 链上证明验证，EVM Solidity 路径 | Groth16 BN254 及 PLONK 包装器；PLONK 使用 Aztec Ignition。SDK 按版本下载参数和 verifier。依赖该包装的应用会失去这层证明保证；具体部署待查。 | [Prover 文档](https://docs.zkm.io/dev/prover.html) |
| Succinct SP1，已核实网关清单 | 链上证明验证，Ethereum；OP Succinct 的部署文档默认使用 PLONK 网关，Agglayer 的 pessimistic proof 为另一下游 | Groth16 网关 `0x397A5f7f3dBd538f23DE225B51f532c34448dA9B`，PLONK 网关 `0x3B6041173B80E77f038f3F2C0f9744f04837185e`。按版本路由；每个 VK 对应的实际参数应分别核对。 | [Ethereum 配置](https://github.com/succinctlabs/sp1-contracts/blob/main/contracts/deployments/1.json) · [OP Succinct](https://succinctlabs.github.io/op-succinct/fault_proofs/deploy.html) · [SP1 网关](https://github.com/succinctlabs/sp1-contracts) |
| RISC Zero，已核实 EVM 部署清单 | 链上证明验证，Ethereum；为接受 Groth16 receipt 的调用方提供 STARK Verify 包装 | Hermez 第一阶段及独立第二阶段。Ethereum Router `0x8EaB2D97Dfce405A1692a21b3ff3A172d593D319`；router、紧急停止包装和 timelock 可管理版本。3.0 文档已指向 3.1，停用状态未做链上回读。 | [仪式](https://dev.risczero.com/api/trusted-setup-ceremony) · [版本和地址](https://dev.risczero.com/api/3.0/blockchain-integration/contracts/verifier) |
| OpenVM，已核实 SDK | 链上证明验证，EVM；可生成 OpenVmHalo2Verifier，直接 STARK 路径另计 | Halo2-KZG 外层，SDK 获取 KZG 参数。接受 EVM 格式的调用方依赖外层；程序及 VM commitment 绑定所证明的程序。Scroll 文档确认其使用 OpenVM；仪式来源和生产地址待查。 | [生成](https://docs.openvm.dev/book/writing-apps/generating-proofs/) · [验证](https://docs.openvm.dev/book/writing-apps/verifying-proofs/) · [Scroll](https://docs.scroll.io/en/technology/prover/proof-generation/) |
| Brevis Pico v3.0.0，已核实发行规格 | 链上证明验证，EVM；下游业务部署待查 | KoalaBear MLE STARK 经递归后通过 gnark 包成 Groth16 BN254；EVM 路径限白名单 VK 模式。常规 COMBINE 模式本身不要求此包装；第二阶段来源待核。 | [v3 支持矩阵](https://github.com/brevis-network/pico/blob/main/docs/support-matrix.md) |
| Linea prover，已核实被审计版本 | 链上证明验证，Ethereum；下游为 Linea zkEVM | BLS12-377 执行、BW6-761 聚合、BN254 emulation 最外层配 KZG CRS。外层保障影响链上验收。审计范围为 crypto beta v1；不能由此确认今日部署字节码或 SRS 来源。 | [Least Authority 原始审计报告](https://leastauthority.com/wp-content/uploads/2024/12/Least-Authority-Consensys-Software-Inc.-Linea-zkEVM-crypto-beta-v1-Final-Audit-Report.pdf) |
| Polygon zkEVM prover，已核实历史实现 | 链上证明验证，EVM；旧 Polygon zkEVM prover 栈 | C++ 分别以 AltBn128::Engine 实例化 FFLONK 和 Groth16；不能按代码分支推断每个 fork 都在结算链使用两种格式。仓库于 2026-10-09 归档；各部署最后使用的 VK、退出状态待核。 | [prover.cpp](https://github.com/0xPolygon/zkevm-prover/blob/main/src/prover/prover.cpp) · [归档状态](https://github.com/0xPolygon/zkevm-prover) |
| Jolt / Dory，已核实默认后端 | 链下验证；使用默认 Jolt Dory 承诺后端的调用者，生产链和用户待核 | Dory 直接用 BN254 pairing，透明 URS 从种子生成，无需 MPC。这里的数学依赖存在于承诺本身。文档也列出格密码 Akita 后端，二者的实际采用量未知。 | [JoltBook](https://jolt.a16zcrypto.com/how/dory.html) |
| ZKsync Boojum / Airbender，已核实升级规格 | 链上证明验证，EraVM 链的 L1 结算 | ZIP-20 描述 v34 默认同时验证 Boojum FFLONK 与 Airbender PLONK，并允许链管理员关闭其中一个。双证明提高对单一实现错误的容忍度，是否独立于同一曲线还须比对两份实际部署 VK；各链的双证明强制条件须逐部署核实；Era 等五条链的实际终端验证器已有[主网交易样本](01-rollups.md)。 | [ZIP-20 规范](https://vote.zknation.io/gov/zksync/proposal/43113120140538841659965850120523408006830209294311819610092599233944565368441?govId=eip155%3A324%3A0x76705327e682F2d96943280D99464Ab61219e34f) · [Airbender 包装实现说明](https://github.com/zkSync-Community-Hub/zksync-developers/discussions/1155) |
| ZisK，已核实下游集成规范 | 链上证明验证，EVM；DaVinci 投票规范和 ZKsync OS 多 prover 集成 | 两者分别描述包装 STARK 的 PLONK 合约和 BN254 PLONK 编码；集成说明绑定程序 VK 与最终递归电路根。可选多 prover 的真实链上状态、SRS 来源待核。 | [DaVinci 规范](https://spec.davinci.vote/) · [Matter Labs 集成](https://github.com/matter-labs/zksync-os-zisk/blob/main/docs/multiprover.md) |
| Stwo Cairo 与 Herodotus 包装器，已核实两种实现 | 仅标量域哈希／递归或聚合内部；Cairo 与外部调用者 | Stwo Cairo 可选 BN254 标量域 Poseidon 作为 Merkle／transcript 哈希；这条路径不依赖 pairing 困难性。Herodotus 另发布 Stwo→Groth16 包装器；后者的生产部署、实际曲线和设置待核。 | [Stwo Cairo](https://github.com/starkware-libs/stwo-cairo/blob/main/README.md) · [Herodotus 项目清单](https://github.com/HerodotusDev) |

## （b）聚合和验证网络

| 组件及核实范围 | 用法、链与下游 | 设置、影响与版本边界 | 一手来源 |
|---|---|---|---|
| NEBRA UPA v1.2，已核实架构 | 递归或聚合内部，Ethereum；调用方读取注册电路的验证结果 | 将多个 Groth16 输入聚合为一个 Halo2 证明；输入电路 VK 分离。外层使用 PPoT 的 KZG SRS，经转换供 Halo2 使用。依赖同一聚合结果的应用共享其可靠性。 | [实现](https://github.com/NebraZKP/upa) · [协议](https://docs.nebra.one/upa-protocol-specification) · [参数与字节码](https://docs.nebra.one/security-and-transparency) |
| zkVerify，已核实支持矩阵 | 协议原生验证，zkVerify 链；支持 Groth16 BN254、FFLONK BN128 及特定 EZKL 格式 | Groth16 同时支持 BLS12-381。影响取决于调用选择的证明类型、曲线和 VK；不能把整条链的其他证明均归入 BN254。 | [支持矩阵](https://docs.zkverify.io/architecture/supported_proofs) · [Groth16 pallet](https://docs.zkverify.io/architecture/verification_pallets/groth16) |
| Aligned，已核实发布记录 | 链下验证；网络区分 Proof Verification Layer 与聚合服务；支持 GnarkGroth16Bn254 输入 | 输入格式的注册名曾更改。独立运营者可重复验证，但对同一失效数学假设的重复检查不能恢复其保证。其他证明类型和服务模式应单列。 | [发行记录](https://github.com/yetanotherco/aligned_layer/releases) · [两种模式](https://docs.alignedlayer.com/introduction) |
| Agglayer pessimistic proof，已核实 SP1 guest | 递归或聚合内部；协调接入链的桥接状态和跨链会计 | SP1 guest 提交公共输出。采用 BN254 外包装的结算版本依赖外层证明；各接入链使用哪一版合约及包装器未逐一核对。 | [协议程序说明](https://agglayer.github.io/agglayer/pessimistic-proof.html) · [项目概述](https://polygon.technology/agglayer) |
| Boundless Market，已核实 SDK 2.0.1 | 链上证明验证，EVM；委托 RISC Zero 证明的请求方 | MarketConfig 单列 RiscZeroGroth16Verifier 检查成本并有 set-builder 配置；Groth16 结算路径继承 RISC Zero 仪式。市场提供算力和履约机制，实际请求还须确认 receipt 类型。 | [市场 SDK](https://docs.rs/boundless-market/2.0.1/boundless_market/prover_utils/config/struct.MarketConfig.html) · [RISC Zero 仪式](https://dev.risczero.com/api/trusted-setup-ceremony) |
| Succinct Prover Network，已核实协议文档 | 链下验证／递归或聚合内部；请求 SP1 证明的客户 | 网络内部递归检查 SP1 证明，对 Groth16／PLONK 使用可信 verifier 的签名。用户在目标链上另行验证时，依赖实际使用的 SP1 gateway 和证明格式。 | [网络协议](https://github.com/succinctlabs/network/blob/main/PROTOCOL.md) · [应用模板](https://github.com/succinctlabs/sp1-project-template) |

## （c）协处理器、可验证计算和机器学习

| 组件及核实范围 | 用法、链与下游 | 设置、影响与版本边界 | 一手来源 |
|---|---|---|---|
| Brevis zkCoprocessor SDK，已核实参数来源 | KZG 承诺；依赖 SDK 电路的协处理器应用 | Brevis 指明 SDK 使用从 Aztec Ignition 转出的 BN254 KZG SRS。该承诺层失效会削弱相应查询证明；与 Pico 的 Groth16 包装器分开登记。业务合约和独立校验待核。 | [可信设置](https://coprocessor-docs.brevis.network/developer-resources/security-and-transparency/trusted-setup.html) |
| Axiom，已核实 Halo2 工具与用途 | 链上证明验证，Ethereum 历史数据查询；区块头、账户和存储证明 | Axiom 的 halo2-lib 文档列出其 KZG/BN254 路径和应用。仓库 benchmark 参数由已知随机种子生成，仅供测试，生产使用的参数需另行追踪。 | [halo2-lib](https://github.com/axiom-crypto/halo2-lib/blob/main/README.md) |
| EZKL，已核实可互操作格式 | 协议原生验证，zkVerify 的 EZKL reusable verifier v0.1.0；zkML 推理结果使用者 | BN254、BDFG21 batch opening、无 accumulator。模型计算声明由所选 VK 约束；该条只覆盖 zkVerify 明确支持的格式。参数来源和调用量未知。 | [zkVerify 支持矩阵](https://docs.zkverify.io/architecture/supported_proofs) |
| Space and Time Proof of SQL，已核实 HyperKZG 实现 | KZG 承诺／链上证明验证；SQL 结果给链上或链下消费者 | HyperKZG 的 NovaEngine 以 bn256 的 Base、Scalar、Point 实例化；同一仓库含 EVM 验证器。影响使用该 backend 的查询结果认证。其他 backend、生产 SRS、默认部署版本待核。 | [具体曲线类型](https://github.com/spaceandtimefdn/sxt-proof-of-sql/blob/f28544df71c1afd04e4675ee4e798fa2a5f82551/crates/proof-of-sql/src/proof_primitive/hyperkzg/nova_engine.rs) · [项目](https://github.com/spaceandtimefdn/sxt-proof-of-sql) |
| Lagrange ZK Coprocessor，已核实 Groth16 包装能力，曲线未核实 | 递归或聚合内部；zk-SQL 可验证数据库 | 查询证明与表构建证明在 Plonky2 中递归，再可选包装为 Groth16 上链。公开总览没有给出部署的 curve/VK，暂不计入已确认 BN254 部署。 | [官方后端](https://github.com/Lagrange-Labs/mapreduce-plonky2) |
| Steel，已核实 RISC Zero 集成 | 链上证明验证，Ethereum；提供可证明的 EVM view call | 在 RISC Zero guest 中证明读取链状态；若应用接受 Groth16 receipt，外层共享 STARK Verify 电路及其设置。每个下游如何绑定区块和程序仍须分别核对。 | [RISC Zero Ethereum](https://dev.risczero.com/api/blockchain-integration/risc-zero-on-eth) |

## （d）可信设置 → 使用者

| 设置及用法 | 已有证据的使用者、范围和依赖 | 一手来源 |
|---|---|---|
| Hermez Powers of Tau → RISC Zero Groth16，链上证明验证 | RISC Zero 明确点名使用 Hermez 的 2²³ 阶段一文件，并为 STARK Verify 电路做第二阶段。共享这一期文件的项目仍可能拥有不同的电路专用 VK。 | [RISC Zero 仪式和 transcript](https://dev.risczero.com/api/trusted-setup-ceremony) · [Hermez 文件目录](https://github.com/iden3/snarkjs) |
| Aztec Ignition → Brevis SDK、Ziren PLONK，KZG 承诺 | 两份项目文档分别说明参数来源。同一 SRS 的不同次幂截取、序列化或电路 VK 可能不同；同一数学假设也跨越来源不同的 SRS。 | [Brevis](https://coprocessor-docs.brevis.network/developer-resources/security-and-transparency/trusted-setup.html) · [Ziren](https://docs.zkm.io/dev/prover.html) |
| Perpetual Powers of Tau，递归或聚合内部及链上证明可用 | NEBRA UPA 明确将其转换成 Halo2 外层 KZG 参数。snarkjs 支持其格式；具体一轮的参数也可用作电路专用第二阶段的输入。只有格式兼容证据时，下游项目和选用轮次均记作未知。 | [snarkjs](https://github.com/iden3/snarkjs) · [NEBRA 参数生成流程](https://docs.nebra.one/security-and-transparency) |
| SP1 Groth16 电路仪式，链上证明验证 | Succinct 发布了与指定 SP1 提交对应的电路仪式指南。各主网版本的 transcript 摘要及 VK 对照未核实。 | [仪式维护者指南](https://github.com/succinctlabs/semaphore-gnark-11/blob/main/MODERATOR.md) |

## （e）库、DSL 和 verifier 生成器

| 组件、状态 | 用法与下游边界 | 一手来源 |
|---|---|---|
| Circom 编译器，已核实默认值 | 默认电路素域为 bn128，也可单独指定其他素域。仅能证明电路使用某个域时，不能断定最终采用了 pairing verifier。链与可信设置由后端选定。 | [编译参数](https://docs.circom.io/getting-started/compilation-options/) |
| snarkjs，已核实工具能力 | 链上证明验证／链下验证工具，覆盖 Groth16、PLONK、FFLONK，以及仪式和 Solidity verifier 生成。BN128、BLS12-381 可选；前端是 Circom 的项目仍需核查最终 zkey 和链上版本。 | [项目说明](https://github.com/iden3/snarkjs) |
| gnark，已核实工具能力 | 支持多条曲线上的 Groth16 和 PLONK-KZG，含 BN254；可导出 Solidity verifier。Linea 和 Pico 分别提供采用 gnark 的版本证据；库本身无统一生产设置或地址。 | [系统与曲线](https://docs.gnark.consensys.com/concepts/schemes_curves) · [证明及导出](https://docs.gnark.consensys.com/how-to/prove) |
| arkworks ark-bn254，已核实曲线实现 | 链下验证／协议原生验证的基础运算，验证链取决于调用方。zkVerify 的 Groth16 pallet 明确使用 ark-groth16；未选择 BN254 的调用方另计。旧 curves 仓库已归档。 | [曲线实现](https://github.com/arkworks-rs/curves) · [zkVerify](https://docs.zkverify.io/architecture/verification_pallets/groth16) |
| Axiom halo2-lib，已核实实现 | 递归或聚合内部；提供 BN254 pairing gadget 和 KZG 后端实例。单凭使用 Halo2 不能确定使用了 KZG 或特定曲线；生产参数由使用者加载。 | [官方实现](https://github.com/axiom-crypto/halo2-lib/blob/main/README.md) |
| ZoKrates，已核实默认配置 | 链上证明验证工具。默认 ALT_BN128 与 G16；可显式选其他曲线与系统。实际 SRS 与合约随使用者部署而定。 | [默认配置](https://zokrates.github.io/toolbox/proving_schemes.html) |
| rapidsnark，已核实生成器 | 链下生成供链上或链下验证的 Groth16 证明；兼容 circom 和 snarkjs 的 zkey。旧 Polygon prover 内部可确认 AltBn128 实例，独立使用 rapidsnark 的业务数量未知。 | [iden3](https://github.com/iden3/rapidsnark) · [Polygon 源码](https://github.com/0xPolygon/zkevm-prover/blob/main/src/prover/prover.cpp) |
| Noir / Barretenberg，已核实默认后端与可接入版本 | 链上／协议原生验证的工具链。Noir 的默认后端是 Barretenberg；zkVerify 对 UltraHonk 及 UltraPlonk 的编译器和后端版本有明确限制。目标链与证明格式仍应由应用实际选择确定。 | [Noir](https://www.noir-lang.org/docs/installation) · [zkVerify 版本矩阵](https://docs.zkverify.io/architecture/supported_proofs) |
| Nova，已核实库支持 | 递归或聚合内部／KZG 承诺；支持 BN254–Grumpkin、Pallas–Vesta 和 secp–secq 周期。HyperKZG 和 Mercury 需要 universal setup，IPA 选项使用不同假设。Proof of SQL 所用 HyperKZG 实现见上。 | [Microsoft Nova](https://github.com/microsoft/Nova/blob/main/README.md) |

## 没查清的线索

- ZisK 的已核实 PLONK 实现仍需逐版本对应 SRS 和结算网关。Nexus、Valida、Ceno、powdr/Lita 的可选后端、生产格式和链上采用均未核实。[ZisK 项目说明](https://github.com/0xpolygonhermez)
- Stone/Stwo 证明可在不同环境验证；另一个系统在 Cairo 中验证 BN254，不能推出 Starknet 原生结算使用 BN254。尚无本项核查足以确定特定主网包装部署的材料。
- Electron Labs、Gevulot/ZkCloud、Cysic、Fermah、Brevis ProverNet 的接单业务、支持格式与实际信任边界待分开核实。Lagrange Prover Network 的业务也不能从其 zk-SQL 代码直接推得。
- Herodotus、Modulus、Giza、Reclaim、Opacity、zkPass、Primus 的后端可能依产品和证明路径而异；在补齐链上 verifier、版本和被调用业务前不计入已确认部署。
- Semaphore、Tornado、zkSync、Loopring、Polygon 各电路的阶段一轮次、阶段二 transcript 与当前部署 VK 仍需逐版本对应。OpenVM 和 Axiom 的生产参数是否出自同一轮 PPoT，尚未核实。
- 除清楚写明的网关清单外，本次没有用归档节点独立复核合约字节码、治理状态或交易量。网关地址和版本证据只说明可选路径；对下游应用的实际采用，应以其配置和结算记录为准。

## 按新结构补充

核查日期为 2026-12-09。`未核实` 表示尚未证实所列 BN254 路径在主网被使用；`共用组件` 表示由下游验证器承担影响。这两项是研究标签，均不写入 schema 的 status。未知的迁移阶段不代填为 `no-response`。

### ZKM / Ziren

状态：未核实

已核实范围为 SDK。链上证明验证，EVM Solidity 路径；此证据未将所列 BN254 后端与特定生产消费交易绑定。 [Prover 文档](https://docs.zkm.io/dev/prover.html)

### Succinct SP1

状态：共用组件

已核实，组件 `succinct-sp1`（`proof-system`），公共网关按选择器分派。Ethereum 24,894,712 已注册 v6.1.0；注册与下游采用分别取证。下游实用包括 Avail 的 PLONK 和 IBC Eureka 的 Groth16，见 [04 的两笔交易](./04-bridges-interop.md#sp1-跨链验证器主网复核2026-12-09)。两种包装的可信设置不同，注册表的 `aztec-ignition` 仅能用于匹配的 PLONK 分支；Groth16 的逐版本阶段二摘要未知。网关 owner 可增加和冻结路线；其门槛、延迟和紧急权限未核实。迁移 `plan-announced`，目标 BLS12-381，当前没有这些下游的切换回执。[网关与两种包装](./03-proof-infrastructure.md#sp1-公共网关的主网路由核验2026-12-09) [Ethereum 配置](https://github.com/succinctlabs/sp1-contracts/blob/main/contracts/deployments/1.json) · [OP Succinct](https://succinctlabs.github.io/op-succinct/fault_proofs/deploy.html) · [SP1 网关](https://github.com/succinctlabs/sp1-contracts)

### RISC Zero

状态：共用组件

已核实，`risc-zero` 的 EVM Groth16 路线使用 Hermez 阶段一及 STARK Verify 电路的专属阶段二；注册表的 `risc0-groth16-v3-1` 只描述对应版本。部署清单区分 router 与版本验证器，消费者包括选择该 receipt 的 Boundless Market 和 Steel；各消费方实际接受的 selector 及其禁用区块未核实。 [仪式](https://dev.risczero.com/api/trusted-setup-ceremony) · [版本和地址](https://dev.risczero.com/api/3.0/blockchain-integration/contracts/verifier)

### OpenVM

状态：共用组件

已核实，`openvm`（`proof-system`）的 EVM 外层是 Halo2-KZG；Scroll 已有主网结算样本，见[结算验证器逐链复核](./01-rollups.md)。生产参数与特定 PPoT 轮次或其他 Halo2 项目的文件摘要是否相同，未核实。 [生成](https://docs.openvm.dev/book/writing-apps/generating-proofs/) · [验证](https://docs.openvm.dev/book/writing-apps/verifying-proofs/) · [Scroll](https://docs.scroll.io/en/technology/prover/proof-generation/)

### Brevis Pico v3.0.0

状态：未核实

已核实范围为发行规格。链上证明验证，EVM；下游业务部署待查；此证据未将所列 BN254 后端与特定生产消费交易绑定。 [v3 支持矩阵](https://github.com/brevis-network/pico/blob/main/docs/support-matrix.md)

### Linea prover

状态：共用组件

该段记录证明栈，共有的外层、下游和版本如下。逐部署结算条件及状态见[结算验证器逐链复核](./01-rollups.md)。 链上证明验证，Ethereum；下游为 Linea zkEVM。BLS12-377 执行、BW6-761 聚合、BN254 emulation 最外层配 KZG CRS。外层保障影响链上验收。审计范围为 crypto beta v1；不能由此确认今日部署字节码或 SRS 来源。 [Least Authority 原始审计报告](https://leastauthority.com/wp-content/uploads/2024/12/Least-Authority-Consensys-Software-Inc.-Linea-zkEVM-crypto-beta-v1-Final-Audit-Report.pdf)

### Polygon zkEVM prover

状态：共用组件

该段记录证明栈，共有的外层、下游和版本如下。逐部署结算条件及状态见[结算验证器逐链复核](./01-rollups.md)。 链上证明验证，EVM；旧 Polygon zkEVM prover 栈。C++ 分别以 AltBn128::Engine 实例化 FFLONK 和 Groth16；不能按代码分支推断每个 fork 都在结算链使用两种格式。仓库于 2026-10-09 归档；各部署最后使用的 VK、退出状态待核。 [prover.cpp](https://github.com/0xPolygon/zkevm-prover/blob/main/src/prover/prover.cpp) · [归档状态](https://github.com/0xPolygon/zkevm-prover)

### Jolt / Dory

状态：未核实

已核实范围为默认后端。链下验证；使用默认 Jolt Dory 承诺后端的调用者，生产链和用户待核；此证据未将所列 BN254 后端与特定生产消费交易绑定。 [JoltBook](https://jolt.a16zcrypto.com/how/dory.html)

### ZKsync Boojum / Airbender

状态：共用组件

该段记录证明栈，共有的外层、下游和版本如下。逐部署结算条件及状态见[结算验证器逐链复核](./01-rollups.md)。 链上证明验证，EraVM 链的 L1 结算。ZIP-20 描述 v34 默认同时验证 Boojum FFLONK 与 Airbender PLONK，并允许链管理员关闭其中一个。双证明提高对单一实现错误的容忍度，是否独立于同一曲线还须比对两份实际部署 VK；各链的双证明强制条件须逐部署核实；Era 等五条链的实际终端验证器已有[主网交易样本](01-rollups.md)。 [ZIP-20 规范](https://vote.zknation.io/gov/zksync/proposal/43113120140538841659965850120523408006830209294311819610092599233944565368441?govId=eip155%3A324%3A0x76705327e682F2d96943280D99464Ab61219e34f) · [Airbender 包装实现说明](https://github.com/zkSync-Community-Hub/zksync-developers/discussions/1155)

### ZisK

状态：未核实

已核实范围为下游集成规范。链上证明验证，EVM；DaVinci 投票规范和 ZKsync OS 多 prover 集成；此证据未将所列 BN254 后端与特定生产消费交易绑定。 [DaVinci 规范](https://spec.davinci.vote/) · [Matter Labs 集成](https://github.com/matter-labs/zksync-os-zisk/blob/main/docs/multiprover.md)

### Stwo Cairo 与 Herodotus 包装器

状态：未核实

已核实范围为两种实现。仅标量域哈希／递归或聚合内部；Cairo 与外部调用者；此证据未将所列 BN254 后端与特定生产消费交易绑定。 [Stwo Cairo](https://github.com/starkware-libs/stwo-cairo/blob/main/README.md) · [Herodotus 项目清单](https://github.com/HerodotusDev)

### NEBRA UPA v1.2

状态：未核实

已核实 Ethereum v1.2.0 合约 `0x3B946743DEB7B6C97F05B7a31B23562448047E3E` 部署于 20,528,085。协议允许用户提交原始证明，批次由获准 aggregator 提交。在 Ethereum 26,593,308 读取 `nextSubmissionIdxToVerify()=600`、`lastVerifiedSubmissionHeight()=22,002,673`。已核实历史主网使用：22,003,280 发出 SubmissionVerified。高度字段对应较早提交的 submission；近期消费与关停均未核实。26,593,308 的该 verifier 合约原生 ETH 为 0.01；未核实其归属、其他合约及代币，不能当作受影响资金。[验证交易](https://etherscan.io/tx/0x2b308a604a7fdaa3541f5273b86da1272814aa9db00753c6f3c6ef7f46b2276d) [链上状态快照](https://etherscan.io/block/26593308) · [状态字段](https://github.com/NebraZKP/upa/blob/2e79b4de2afaaf86bd14e3f29014dfe39dee9e87/upa/contracts/UpaVerifier.sol) [部署清单](https://docs.nebra.one/developer-guide/deployments) · [聚合职责](https://docs.nebra.one/upa-protocol-specification) [实现](https://github.com/NebraZKP/upa) · [协议](https://docs.nebra.one/upa-protocol-specification) · [参数与字节码](https://docs.nebra.one/security-and-transparency)

### zkVerify

状态：共用组件

已核实链原生验证能力。Groth16 的曲线由提交格式选择，生产网络与逐笔提交的证据分别记录在 [07 底层链](./07-base-layers-non-evm.md)；按消费该结果的应用归属风险。 [支持矩阵](https://docs.zkverify.io/architecture/supported_proofs) · [Groth16 pallet](https://docs.zkverify.io/architecture/verification_pallets/groth16)

### Aligned

状态：未核实

已核实范围为发布记录。链下验证；网络区分 Proof Verification Layer 与聚合服务；支持 GnarkGroth16Bn254 输入；此证据未将所列 BN254 后端与特定生产消费交易绑定。 [发行记录](https://github.com/yetanotherco/aligned_layer/releases) · [两种模式](https://docs.alignedlayer.com/introduction)

### Agglayer pessimistic proof

状态：共用组件

该段记录证明栈，共有的外层、下游和版本如下。逐部署结算条件及状态见[结算验证器逐链复核](./01-rollups.md)。 递归或聚合内部；协调接入链的桥接状态和跨链会计。SP1 guest 提交公共输出。采用 BN254 外包装的结算版本依赖外层证明；各接入链使用哪一版合约及包装器未逐一核对。 [协议程序说明](https://agglayer.github.io/agglayer/pessimistic-proof.html) · [项目概述](https://polygon.technology/agglayer)

### Boundless Market

状态：未核实

已核实证明市场已公开上线主网 beta，SDK 收录 Groth16 和 set-builder；本次未将单笔市场履约的 receipt 或 seal 还原到具体 BN254 版本。 [市场上线](https://boundless.network/blog/mainnet-beta) [市场 SDK](https://docs.rs/boundless-market/2.0.1/boundless_market/prover_utils/config/struct.MarketConfig.html) · [RISC Zero 仪式](https://dev.risczero.com/api/trusted-setup-ceremony)

### Succinct Prover Network

状态：未核实

已核实范围为协议文档。链下验证／递归或聚合内部；请求 SP1 证明的客户；此证据未将所列 BN254 后端与特定生产消费交易绑定。 [网络协议](https://github.com/succinctlabs/network/blob/main/PROTOCOL.md) · [应用模板](https://github.com/succinctlabs/sp1-project-template)

### Brevis zkCoprocessor SDK

状态：未核实

已核实范围为参数来源。KZG 承诺；依赖 SDK 电路的协处理器应用；此证据未将所列 BN254 后端与特定生产消费交易绑定。 [可信设置](https://coprocessor-docs.brevis.network/developer-resources/security-and-transparency/trusted-setup.html)

### Axiom

状态：未核实

历史主网已核实。Ethereum 20,809,276 的查询记录返回成功回调；合约仓库 2025-06-19 归档，近期检查未发现新的查询履约。26,593,308 的 Query 原生余额为 1.750400835525648612 ETH，包含费用或待提现额，其全额能否归为受影响资金未核实；代币余额未核实。当前生产状态未知。 [查询履约](https://etherscan.io/tx/0xff19813ddb13f71fba49ee6279fbe16420764ecbff27eae22514f7879550ea26) · [归档记录](https://github.com/axiom-crypto/axiom-v2-contracts) · [余额块](https://etherscan.io/block/26593308)

- 已核实，Axiom V2 的 Ethereum 主网示例应用使用历史状态查询，损失是应用收到错误查询结果（`attestation` / `downstream-apps`）。金额未知（2026-12-09），主网示例未披露可归属的资产。[主网应用清单](https://github.com/axiom-crypto/axiom-apps)
- 已核实，`evm-contract`、`proof`、`proofRole=attestation`。Query 为 `0x83c8c0B395850bA55c830451Cfaca4F2A667a983`；生产部署日志另列查询 verifier。Halo2-KZG 及 halo2-lib 见前表；生产 SRS 摘要未知。[部署日志](https://github.com/axiom-crypto/axiom-v2-contracts/blob/5514752e92e829d7da9a8da8988062d870460cab/script/query/deploy_mainnet_prod_v2_query.log)
- 已核实代码支持全局 prover 角色、开放角色以及按 query schema 和 target 授权的 prover。若强制身份授权，它独立且在回调前生效；Ethereum 26,593,308 的 `hasRole(PROVER_ROLE,address(0))` 返回 false，所有其余可接受提交者都需要全局或逐查询授权。该快照下 `submitter=allowlist`，初判 `guarded`。[区块 26,593,308](https://etherscan.io/block/26593308) · [权限检查](https://github.com/axiom-crypto/axiom-v2-contracts/blob/5514752e92e829d7da9a8da8988062d870460cab/contracts/query/AxiomV2Query.sol)
- 已核实项目记录 `timelocked-upgradeable`，项目的部署日志列出时间锁 `0x57Dbf921727818fd2e8a3e97B4958Ab69F6b6815`，Ethereum 26,593,308 对该地址实读 `getMinDelay()=604800` 秒，与一周升级延迟一致。guardian 多签可立即冻结，更高门限角色解冻；暂停身份独立，但未见提交后的强制等候，不能保证事前截停。紧急绕开升级时间锁的通道、当期多签人数及曲线迁移阶段未知。[治理说明](https://github.com/axiom-crypto/axiom-v2-contracts/blob/5514752e92e829d7da9a8da8988062d870460cab/README.md) [halo2-lib](https://github.com/axiom-crypto/halo2-lib/blob/main/README.md)

### EZKL

状态：未核实

已核实范围为可互操作格式。协议原生验证，zkVerify 的 EZKL reusable verifier v0.1.0；zkML 推理结果使用者；此证据未将所列 BN254 后端与特定生产消费交易绑定。 [zkVerify 支持矩阵](https://docs.zkverify.io/architecture/supported_proofs)

### Space and Time Proof of SQL

状态：未核实

已核实范围为 HyperKZG 实现。KZG 承诺／链上证明验证；SQL 结果给链上或链下消费者；此证据未将所列 BN254 后端与特定生产消费交易绑定。 [具体曲线类型](https://github.com/spaceandtimefdn/sxt-proof-of-sql/blob/f28544df71c1afd04e4675ee4e798fa2a5f82551/crates/proof-of-sql/src/proof_primitive/hyperkzg/nova_engine.rs) · [项目](https://github.com/spaceandtimefdn/sxt-proof-of-sql)

### Lagrange ZK Coprocessor

状态：未核实

已核实范围为曲线未核实。递归或聚合内部；zk-SQL 可验证数据库；此证据未将所列 BN254 后端与特定生产消费交易绑定。 [官方后端](https://github.com/Lagrange-Labs/mapreduce-plonky2)

### Steel

状态：未核实

已核实范围为 RISC Zero 集成。链上证明验证，Ethereum；提供可证明的 EVM view call；此证据未将所列 BN254 后端与特定生产消费交易绑定。 [RISC Zero Ethereum](https://dev.risczero.com/api/blockchain-integration/risc-zero-on-eth)

### Hermez Powers of Tau

状态：共用组件

已核实可信设置谱系。RISC Zero 明确点名使用 Hermez 的 2²³ 阶段一文件，并为 STARK Verify 电路做第二阶段。共享这一期文件的项目仍可能拥有不同的电路专用 VK。 在数据结构中对应 setup 条目，无独立验证器 status、金额或影响等级。 [RISC Zero 仪式和 transcript](https://dev.risczero.com/api/trusted-setup-ceremony) · [Hermez 文件目录](https://github.com/iden3/snarkjs)

### Aztec Ignition

状态：共用组件

已核实可信设置谱系。两份项目文档分别说明参数来源。同一 SRS 的不同次幂截取、序列化或电路 VK 可能不同；同一数学假设也跨越来源不同的 SRS。 在数据结构中对应 setup 条目，无独立验证器 status、金额或影响等级。 [Brevis](https://coprocessor-docs.brevis.network/developer-resources/security-and-transparency/trusted-setup.html) · [Ziren](https://docs.zkm.io/dev/prover.html)

### Perpetual Powers of Tau

状态：共用组件

已核实可信设置谱系。NEBRA UPA 明确将其转换成 Halo2 外层 KZG 参数。snarkjs 支持其格式；具体一轮的参数也可用作电路专用第二阶段的输入。只有格式兼容证据时，下游项目和选用轮次均记作未知。 在数据结构中对应 setup 条目，无独立验证器 status、金额或影响等级。 [snarkjs](https://github.com/iden3/snarkjs) · [NEBRA 参数生成流程](https://docs.nebra.one/security-and-transparency)

### SP1 Groth16 电路仪式

状态：共用组件

已核实可信设置谱系。Succinct 发布了与指定 SP1 提交对应的电路仪式指南。各主网版本的 transcript 摘要及 VK 对照未核实。 在数据结构中对应 setup 条目，无独立验证器 status、金额或影响等级。 [仪式维护者指南](https://github.com/succinctlabs/semaphore-gnark-11/blob/main/MODERATOR.md)

### Circom 编译器

状态：未核实

已核实范围为默认值。默认电路素域为 bn128，也可单独指定其他素域。仅能证明电路使用某个域时，不能断定最终采用了 pairing verifier。链与可信设置由后端选定；此证据未将所列 BN254 后端与特定生产消费交易绑定。 [编译参数](https://docs.circom.io/getting-started/compilation-options/)

### snarkjs

状态：未核实

已核实范围为工具能力。链上证明验证／链下验证工具，覆盖 Groth16、PLONK、FFLONK，以及仪式和 Solidity verifier 生成。BN128、BLS12-381 可选；前端是 Circom 的项目仍需核查最终 zkey 和链上版本；此证据未将所列 BN254 后端与特定生产消费交易绑定。 [项目说明](https://github.com/iden3/snarkjs)

### gnark

状态：未核实

已核实范围为工具能力。支持多条曲线上的 Groth16 和 PLONK-KZG，含 BN254；可导出 Solidity verifier。Linea 和 Pico 分别提供采用 gnark 的版本证据；库本身无统一生产设置或地址；此证据未将所列 BN254 后端与特定生产消费交易绑定。 [系统与曲线](https://docs.gnark.consensys.com/concepts/schemes_curves) · [证明及导出](https://docs.gnark.consensys.com/how-to/prove)

### arkworks ark-bn254

状态：未核实

已核实范围为曲线实现。链下验证／协议原生验证的基础运算，验证链取决于调用方。zkVerify 的 Groth16 pallet 明确使用 ark-groth16；未选择 BN254 的调用方另计。旧 curves 仓库已归档；此证据未将所列 BN254 后端与特定生产消费交易绑定。 [曲线实现](https://github.com/arkworks-rs/curves) · [zkVerify](https://docs.zkverify.io/architecture/verification_pallets/groth16)

### Axiom halo2-lib

状态：未核实

已核实范围为实现。递归或聚合内部；提供 BN254 pairing gadget 和 KZG 后端实例。单凭使用 Halo2 不能确定使用了 KZG 或特定曲线；生产参数由使用者加载；此证据未将所列 BN254 后端与特定生产消费交易绑定。 [官方实现](https://github.com/axiom-crypto/halo2-lib/blob/main/README.md)

### ZoKrates

状态：未核实

已核实范围为默认配置。链上证明验证工具。默认 ALT_BN128 与 G16；可显式选其他曲线与系统。实际 SRS 与合约随使用者部署而定；此证据未将所列 BN254 后端与特定生产消费交易绑定。 [默认配置](https://zokrates.github.io/toolbox/proving_schemes.html)

### rapidsnark

状态：未核实

已核实范围为生成器。链下生成供链上或链下验证的 Groth16 证明；兼容 circom 和 snarkjs 的 zkey。旧 Polygon prover 内部可确认 AltBn128 实例，独立使用 rapidsnark 的业务数量未知；此证据未将所列 BN254 后端与特定生产消费交易绑定。 [iden3](https://github.com/iden3/rapidsnark) · [Polygon 源码](https://github.com/0xPolygon/zkevm-prover/blob/main/src/prover/prover.cpp)

### Noir / Barretenberg

状态：未核实

已核实范围为默认后端与可接入版本。链上／协议原生验证的工具链。Noir 的默认后端是 Barretenberg；zkVerify 对 UltraHonk 及 UltraPlonk 的编译器和后端版本有明确限制。目标链与证明格式仍应由应用实际选择确定；此证据未将所列 BN254 后端与特定生产消费交易绑定。 [Noir](https://www.noir-lang.org/docs/installation) · [zkVerify 版本矩阵](https://docs.zkverify.io/architecture/supported_proofs)

### Nova

状态：未核实

已核实范围为库支持。递归或聚合内部／KZG 承诺；支持 BN254–Grumpkin、Pallas–Vesta 和 secp–secq 周期。HyperKZG 和 Mercury 需要 universal setup，IPA 选项使用不同假设。Proof of SQL 所用 HyperKZG 实现见上；此证据未将所列 BN254 后端与特定生产消费交易绑定。 [Microsoft Nova](https://github.com/microsoft/Nova/blob/main/README.md)

### Nexus

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Valida

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Ceno

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### powdr/Lita

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Stone/Stwo

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Electron Labs

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Gevulot/ZkCloud

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Cysic

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Fermah

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Brevis ProverNet

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Lagrange Prover Network

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Herodotus

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Modulus

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Giza

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Reclaim

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Opacity

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### zkPass

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Primus

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Semaphore

状态：未核实

此处待核的是各电路的阶段一轮次、阶段二 transcript 与生产 VK 之间的映射；项目状态见对应专题。 [原调查的待核线索](#没查清的线索)

### Tornado

状态：未核实

此处待核的是各电路的阶段一轮次、阶段二 transcript 与生产 VK 之间的映射；项目状态见对应专题。 [原调查的待核线索](#没查清的线索)

### zkSync

状态：未核实

此处待核的是各电路的阶段一轮次、阶段二 transcript 与生产 VK 之间的映射；项目状态见对应专题。 [原调查的待核线索](#没查清的线索)

### Loopring

状态：未核实

此处待核的是各电路的阶段一轮次、阶段二 transcript 与生产 VK 之间的映射；项目状态见对应专题。 [原调查的待核线索](#没查清的线索)

### Polygon

状态：未核实

此处待核的是各电路的阶段一轮次、阶段二 transcript 与生产 VK 之间的映射；项目状态见对应专题。 [原调查的待核线索](#没查清的线索)
