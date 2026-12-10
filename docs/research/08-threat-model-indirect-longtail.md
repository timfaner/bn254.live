# BN254 威胁模型、间接用法与长尾应用

调研日期为 2026-12-09。文中的 BN254 指 Ethereum `alt_bn128` 参数。报告分别考察配对群、标量域上的哈希、嵌入曲线和应用验证器依赖。两部分清单共 51 条，其中 29 条为间接用法、实现或排除项，22 条为长尾应用记录；同一上游在多个用途出现，不代表 51 个独立生产部署。

## 1. 威胁模型

**截至调研日的判断。** Ethereum Foundation 在 2026-12-06 明确要求按 BN254 已无法抵御经典攻击来管理风险，并说明 Ethereum L1 与普通钱包资产不在警告范围内。11 月 CFRG 草案仍引用 exTNFS 后约 100 bit 的估算。12 月更新的 *Twisted Towers* 对特定 64 位标量架构给出约 2^95.4 条指令的条件估算，并注明没有执行完整规模计算、内存和外推假设重大。指令数、归一化安全位数和实际破解纪录须分别引用。本次没有找到在 Ethereum 完整参数上公开可复核的离散对数实算。对容错量子计算机，Shor 算法还会影响其他基于离散对数的曲线，换用更大配对曲线仅提高经典裕量。[EF 公告](https://blog.ethereum.org/en/2026/12/06/bn254-security-warning) · [CFRG 草案附录 F–G](https://datatracker.ietf.org/doc/html/draft-irtf-cfrg-pairing-friendly-curves-16) · [Twisted Towers，12 月修订](https://opencryptology.org/2026/2831)

**能力的范围。** exTNFS 针对扩域乘法群。由于非退化双线性配对，能对任意目标有效求 GT 离散对数的能力也能解 G1、G2 的离散对数。单一元素的一次对数计算不具有这样的普适性。BLS 的不可伪造性通常借助 co-CDH 一类假设；通用 DLP 能力足以破坏该保证，但攻破某一签名实现不能反推通用 DLP。每个独立 BLS 公钥有独立标量；针对同一目标域的数域筛前计算可以共用，个别对数仍有边际成本。不能把每个公钥的成本都计为完整前计算，也不能把它计为零。[配对曲线草案](https://datatracker.ietf.org/doc/html/draft-irtf-cfrg-pairing-friendly-curves-16) · [Twisted Towers 成本模型](https://opencryptology.org/2026/2831)

**可信设置和验证密钥。** KZG 的绑定性涉及强 Diffie–Hellman 类假设，暴露某次设置的秘密评价点会损害共享该点的承诺。Groth16 的知识可靠性依赖双线性群模型及其计算困难性。在通用 DLP 可行的假设下，固定验证密钥的配对关系失去可靠性，风险可重复作用于该密钥下不同的合法编码公共输入，无需逐条破解历史证明。公开材料可以只编码部分仪式秘密或其组合，因此不能断言单凭任一验证密钥就能还原全部原始仪式贡献。不同电路的第二阶段参数、其他曲线与应用独立校验须另算。只获得某个 SRS 的秘密与具备通用 DLP 能力是两个不同假设。[Groth16 原论文](https://eprint.iacr.org/2016/260) · [KZG 原论文](https://www.iacr.org/archive/asiacrypt2010/6477178/6477178.pdf)

**隐私与哈希。** 正确实现且使用足够随机性的原始 Groth16 具备完美零知识。验证器的可靠性下降不会由此解出历史 witness。PLONK 实例的隐私还取决于使用的盲化、多项式承诺及公开输出，不能对所有变种作同一断言。相同模素数上的 Poseidon 运算、其他椭圆曲线的 ECDLP，也没有因此失效。若一笔交易仅凭外层 BN254 证明接受某个内层签名或哈希关系，交易结果仍会受外层可靠性影响。[Groth16](https://eprint.iacr.org/2016/260) · [PLONK](https://eprint.iacr.org/2019/953) · [Baby Jubjub 参数及安全准则](https://eips.ethereum.org/EIPS/eip-2494)

### 原始工作与可比性

| 日期 | 原始证据 | 可以据此得出的结论 |
|---|---|---|
| 2015 预印本 / CRYPTO 2016 | Kim、Barbulescu 提出 exTNFS，论文指出嵌入度 6 和 12 的旧参数需要重估。[原论文](https://eprint.iacr.org/2015/1027) | 给出了攻击算法的渐近改进，论文年份本身不能用来确定某次实际运行花费。 |
| 2016 | Guillevic、Morain、Thomé 公布在 508 位 GF(p³) 上完成的扩域实算。[作者报告](https://www.lix.polytechnique.fr/~guillevic/talks/16_CNTA_GuillevicMorainThome_DLP_GFp3_508bits.pdf) | 这是不同扩域中的一项已完成纪录示例。Ethereum 的目标子群位于 GF(p¹²)，其环境域大小约 3044 位。不能按位数比例外推耗时。 |
| 2017 预印本 / 2018 线上 / 2019 期刊卷 | Barbulescu、Duquesne 在具体成本模型下重估常用曲线，后来 CFRG 引作约 100 bit 的依据。[论文](https://eprint.iacr.org/2017/334) · [期刊版](https://doi.org/10.1007/s00145-018-9280-5) | 这是带参数和成本模型的估算；曲线子群位长的一半仅刻画通用群算法。 |
| 2025-07 / 2025-12 | EF 对面向 Ethereum L1 的 zkVM 提出长期 128 位目标，并在后续文章明确可证明安全的里程碑。[实时证明](https://blog.ethereum.org/en/2025/07/10/realtime-proving) · [安全基础](https://blog.ethereum.org/2025/12/18/zkevm-security-foundations) | 目标针对拟议中的 L1 证明栈；它不构成对既有应用或某个配对曲线安全位数的实测。 |
| CRYPTO 2026 / 2026-11 草案 | Al Aswad、Pierrot、Thomé 研究 TNFS 线性代数。CFRG 总结某种选多项式方法下 GF(p¹²) 的该阶段可提速约 144 倍，草案回顾截至 8 月。[论文](https://eprint.iacr.org/2026/560) · [草案第 6 节及附录 G](https://datatracker.ietf.org/doc/html/draft-irtf-cfrg-pairing-friendly-curves-16#appendix-G) | 单个阶段的提速不能直接从整个系统安全位数扣除 log₂(144)。草案附录 F 将 Ethereum 实例明确记为 BN_SNARK1。 |
| 2026-12-02 / 12-06 | Botrel 修订的预印本给出新架构假设与资源账目；EF 随后发布操作层安全警告。[修订历史与摘要](https://opencryptology.org/2026/2831) · [EF 原文](https://blog.ethereum.org/en/2026/12/06/bn254-security-warning) | 作者对 BN254 外推的聚合 RAM 达 2^97.1 字节，未计入指令账；按特定基准归一化的“低于 80 位”须同时说明该条件。EF 原文未说明其判断来自哪一篇论文，也未公布实算。 |
| 2026-12-09 | IoTeX 团队公布 BN254 一次性预计算约 68 位的估算，作者称完整论文尚未公开。所报告的实算针对 MNT4-126，挑战站将它与 BN254 分列。[作者原帖](https://x.com/Raullen/status/2130522955893682391) · [MNT4-126](https://ecdlp.live/curve/mnt4-126) · [BN254](https://ecdlp.live/curve/bn254) | 这一估算只对应作者模型中的特定计算阶段。尚缺完整参数实验和独立复核；12 月 6 日 EF 的风险警告继续适用。 |

EIP-2537 动机段对旧 BN254 使用 80 位的表述，CFRG 草案沿用约 100 位。两份文件目的及引用依据不同，均未报告可由普通硬件完成的全参数破解。2026-12-08 EF 更新 PQAI 优先级，并表达对 2027 年第一季度 Hegotá 的目标；这是提议的路线图，公告未给出新的 BN254 离散对数实验。[EIP-2537](https://eips.ethereum.org/EIPS/eip-2537#motivation) · [EF PQAI #2](https://blog.ethereum.org/2026/12/08/pqai-2)

## 2. 间接用法

下表的金额均未知；库、算法和研究实例本身无可归属资金。纯哈希与嵌入曲线原语均无需 SNARK 仪式。除非单列，独立控制与生产部署未知。“已核实”只修饰该行具体实现或文档。

| 项目 / 组件 | 用法、链与状态 | 依赖及假设失效的影响 | 证据与可信度 |
|---|---|---|---|
| circomlib / MiMC、MiMCSponge | 仅标量域哈希；Circom 电路、Ethereum Tornado Merkle 树 | Fr 域运算；哈希碰撞及原像安全取决于 MiMC 轮数和构造；外层验证器另计 | 已核实。[circomlib](https://github.com/iden3/circomlib/blob/master/circuits/mimcsponge.circom) · [Tornado 树](https://github.com/tornadocash/tornado-core/blob/master/contracts/MerkleTreeWithHistory.sol) |
| iden3 / Poseidon、SMT | 仅标量域哈希；凭证及树的库实现 | 域哈希约束树节点。证明可靠性失效影响树成员证明，直接重算认证路径仍可校验。独立密码分析须区分全轮及减轮挑战 | 已核实。[iden3 原语](https://github.com/iden3/go-iden3-crypto) · [Poseidon 研究悬赏](https://www.poseidon-initiative.info/home) |
| Aztec Barretenberg / Poseidon2 | 仅标量域哈希；Aztec 原生代码 | 显式 BN254 Fr 参数；树或转录哈希沿用自身假设 | 已核实。[参数](https://github.com/AztecProtocol/aztec-packages/blob/next/barretenberg/cpp/src/barretenberg/crypto/poseidon2/poseidon2_params.hpp) |
| Firedancer / Solana Poseidon | 仅标量域哈希；Solana 运行时实现 | 供程序调用；仅调用哈希不使调用者接受 BN254 配对假设 | 已核实。[Firedancer 密码原语](https://docs.firedancer.io/guide/protocol/cryptography.html) |
| Matter Labs franklin-crypto / Rescue | 仅标量域哈希；库实现 | Bn256RescueParams 显式使用 Fr。具体链版本及消费者未核实 | 已核实。[参数与实现](https://github.com/matter-labs/franklin-crypto/blob/dev/src/rescue/bn256/mod.rs) |
| Anemoi Rust / bn_254 | 域哈希的排除项；研究实现 | 该模块使用 ark_bn254::Fq，属基域；将它计为 Fr 应用会重复或错计依赖 | 已核实。[模块定义](https://github.com/anemoi-hash/anemoi-rust/blob/main/src/bn_254/mod.rs) |
| Reinforced Concrete | 仅标量域哈希；研究参数 | 有面向 BN 系列证明的参数；使用者、部署与同名库具体参数须逐一识别 | 已核实论文，部署未核实。[设计论文](https://eprint.iacr.org/2021/1038) |
| Baby Jubjub / EdDSA、Pedersen hash | 嵌入曲线；iden3 / Nocturne 等电路 | 曲线定义在 BN254 Fr 上，cofactor 8，素数子群约 251 位，通用 rho 约 125 位量级。外层证明失效不提供该曲线的私钥或 Pedersen 碰撞 | 已核实。[ERC-2494](https://eips.ethereum.org/EIPS/eip-2494) · [Nocturne 原语](https://nocturne-xyz.gitbook.io/nocturne/protocol-details/algebraic-primitives-and-notation) |
| arkworks / ed_on_bn254 | 嵌入曲线；库实现 | 库标注为 Baby-Jubjub，应用间配套使用还需核对坐标模型、生成元、编码。通用 rho 约 125 位 | 已核实。[库参数](https://github.com/arkworks-rs/curves/blob/master/ed_on_bn254/src/lib.rs) |
| Grumpkin | 嵌入曲线；库实现、递归后端 | 基域和标量域与 BN254 对调，素数群约 254 位，通用 rho 约 127 位。单独的 Grumpkin DLP 与 BN254 目标群 DLP 不同 | 已核实。[曲线参数](https://github.com/arkworks-rs/curves/blob/master/grumpkin/src/lib.rs) |
| Microsoft Nova / BN254–Grumpkin 配置 | 递归或聚合内部；链下库 | 支持多种曲线环及承诺方案。选该环时 BN254 侧承诺也需满足绑定性；最终交付取决于压缩后端 | 已核实。[Nova](https://github.com/microsoft/Nova) |
| Sonobe / Nova + CycleFold EVM decider | 递归或聚合内部、链上证明验证；EVM 实验设计 | BN254 与 Grumpkin 环，最终结合 Groth16 与 KZG 检查；外层有独立的配对假设。项目标明实验性、未经审计 | 已核实。[设计](https://sonobe.pse.dev/design/nova-decider-onchain.html) |
| SP1 / 曲线加速及可选 Groth16 交付 | 仅预编译支持、链上证明验证；虚拟机 / EVM | 加速点运算本身仅是计算服务。若程序接受内层 BN254 证明，外层证明只保证它执行了该检查；若最终再包 BN254 Groth16，增加一层直接依赖。仪式随发布版 | 已核实示例版本。[加速实现](https://github.com/succinctlabs/sp1/blob/main/crates/core/machine/src/syscall/precompiles/weierstrass/weierstrass_double.rs) · [v5 Groth16 验证器](https://github.com/succinctlabs/sp1-contracts/blob/main/contracts/src/v5.0.0/Groth16Verifier.sol) |

### 从原语追到实际消费者

| 项目 / 组件 | 用法、链与状态 | 依赖及影响边界 | 证据与可信度 |
|---|---|---|---|
| Semaphore v4 身份与群组 | 嵌入曲线、仅标量域哈希；客户端与 EVM 群组实现 | Baby Jubjub EdDSA 密钥、Poseidon 身份承诺与 LeanIMT。独立重算承诺、验证签名及 Merkle 路径可以保留各自的保证；接受匿名成员信号依赖外层证明 | 已核实 v4 规范。[协议术语](https://docs.semaphore.pse.dev/glossary) · [版本规范](https://github.com/privacy-ethereum/zkspecs/blob/main/specs/3/README.md) |
| RAILGUN spending / viewing keys | 嵌入曲线；多链客户端 | 支出密钥采用 Baby Jubjub，查看密钥用 Ed25519。BN254 证明可靠性失效影响证明授权，对两类钥匙不直接提供恢复方法 | 已核实官方密钥说明。资金归隐私协议部分；本行不重复计入。[项目说明](https://docs.railgun.org/wiki/learn/wallets-and-keys) |
| Hermez v1 账户 | 嵌入曲线、仅标量域哈希；历史 Ethereum Rollup 节点 | 账户含压缩 Baby Jubjub 公钥，序列化后以 Poseidon 求叶子哈希。此项与 L1 状态更新验证器分别登记 | 已核实节点实现。[固定版账户结构](https://github.com/hermeznetwork/hermez-node/blob/5d8f16ab93a52af50b091c92be3d6afdc3b801ff/common/account.go) |
| Aztec Connect / zk.money 账户 | 嵌入曲线；历史 Aztec Connect / Ethereum | 协议的 account/spending key 在 Grumpkin 上派生；account key 还用于解密 value notes。将 zk.money 的钥匙统一标为 Baby Jubjub 会记错曲线 | 已核实历史账户电路；退出资金参见隐私与 Rollup 报告。[规范](https://aztecprotocol.github.io/aztec-connect/account_circuit.html) |
| Hinkal / 哈希与钱包电路 | 仅标量域哈希、嵌入曲线；多链 EVM | Circom 2.x 中 Poseidon、Baby Jubjub 与 Merkle 路径有不同职责；验证器另用 Groth16，文档记录复用 Hermez 第一期设置 | 已核实项目文档；各部署验证密钥未复核。[原语说明](https://hinkal.io/docs/protocol-setup-cryptographic-primitives) |
| Stellar Soroban / X-Ray | 仅标量域哈希；Stellar 协议 25，2026-01-22 | CAP-0075 对 Poseidon/Poseidon2 置换显式选择 BN254 或 BLS12-381 的标量域；CAP-0074 单独添加 BN254 曲线操作。只调用 CAP-0075 不直接使用配对 | 已核实协议升级及接口。[主网升级记录](https://stellar.org/protocol-upgrades) · [CAP-0075](https://github.com/stellar/stellar-protocol/blob/master/core/cap-0075.md) |
| EVM / Poseidon2BN254 | 仅标量域哈希；Solidity/Yul 库 | 固定长度及可变长度 sponge 在 Fr 上计算，供合约直接重算；不能仅凭链接库推导某合约部署了 SNARK 验证器 | 已核实库，消费部署未知。[Solidity 实现](https://github.com/platus-xyz/poseidon2-solidity) |
| Circom / Noir 原生域 | 域运算；链下编译器，哈希应用归入仅标量域哈希 | Circom 默认 bn128，可切换模数；Noir 的 Field 跟随后端。必须确认电路字段和最终承诺/包装器两层；定义域本身无需可信设置 | 已核实编译器文档。[Circom 选项](https://docs.circom.io/getting-started/compilation-options/) · [Noir Field](https://noir-lang.org/docs/language/data_types/fields) |
| OpenVM / pairing 扩展 | 仅预编译支持；zkVM 指令扩展 | guest 支持 BN254 与 BLS12-381 两种配对。只有实际 guest 使用某曲线并消费验证结果才有内层依赖；外层由部署者选择 | 已核实支持矩阵，未指认特定应用。[OpenVM 文档](https://docs.openvm.dev/book/acceleration-using-extensions/elliptic-curve-pairing/) |
| Arecibo / SuperNova | 递归或聚合内部；链下库和 benchmark | 固定版 SuperNova 基准实际选 Bn256EngineKZG 和 GrumpkinEngine；同一仓库的 hashchain 示例用 HyperKZG。部署、仪式及最终落链未知 | 已核实样例与基准，不能计作主网部署。[SuperNova 基准参数](https://github.com/lurk-lab/arecibo/blob/8997d733aa69c3b6db5a44e06f7c0f74ad315d6f/benches/common/supernova/mod.rs) · [hashchain 示例](https://github.com/lurk-lab/arecibo/blob/8997d733aa69c3b6db5a44e06f7c0f74ad315d6f/examples/hashchain.rs) |
| Sonobe / HyperNova 当前支持矩阵 | 递归或聚合内部；实验性实现路线 | 旧版 EVM decider 文档可证明设计采用 BN254–Grumpkin。当前矩阵将 HyperNova 列为待合并，KZG 列为待改造，二者不能据此认定已为生产用户交付 | 已核实维护者矩阵与设计文档。[支持矩阵](https://github.com/ethereum/sonobe) · [旧版设计](https://sonobe.pse.dev/design/nova-decider-onchain.html) |
| Barretenberg / Chonk、Goblin | 递归或聚合内部；证明器 | 递归验证输出含待处理 BN254 配对点和 Grumpkin TripleIPA opening。两侧 commitment key 的结构不同，BN254 为隐藏点幂次 SRS，Grumpkin 为随机点。需要追踪最终消费者是否真正完成 deferred check | 已核实源码生成文档，具体生产版本与控制未知。[ChonkVerifier](https://barretenberg.aztec.network/api/classbb_1_1_chonk_verifier) · [CommitmentKey](https://barretenberg.aztec.network/api/classbb_1_1_commitment_key) |
| Griffin 置换 | 仅标量域哈希；Circom 研究实现 | 固定仓库明确指定 BN254 Fr、宽度 t=3，且只实现置换。哈希还需指定吸收、填充等构造；实际区块链用户未知 | 已核实参数及代码，原论文另有性能对照。[实现](https://github.com/faulhornlabs/hash-circuits/tree/4ef64777cc9b78ba987fbace27e0be7348670296) · [Griffin 原论文](https://eprint.iacr.org/2022/403) |
| RISC Zero / 加速 guest 算术 | 仅预编译支持；R0VM、链下 | 3.0 开发者文档记录增强版 substrate-bn；risc0-crypto 提供 EIP-196 BN254 加法和乘法包装。使用该库不决定最终 receipt 是否为 BN254 Groth16 | 已核实 SDK 文档与实现。[3.0 文档](https://dev.risczero.com/api/3.0/zkvm/precompiles) · [库功能](https://github.com/boundless-xyz/risc0-crypto) |
| Monolith-31/64 | 仅标量域哈希候选中的排除项；研究参数 | 原论文给出 Mersenne-31 与 Goldilocks-64。论文在对照表列举 BN254 上的其他算法，不代表这些 Monolith 实例也在 BN254 Fr | 已核实原始参数。[论文](https://eprint.iacr.org/2023/1025) |
| Bandersnatch | 嵌入曲线候选中的排除项；研究参数 | 基域是 BLS12-381 的标量域。BN254 曲线结论不能通过“电路友好曲线”这个标签传递到它 | 已核实原始参数。[论文](https://eprint.iacr.org/2021/1152) |

## 3. 长尾应用

金额均指所列用途。除明确记录的活动预算外，金额、额外控制和具体仪式均未知。提供过产品、工具或演示的项目不据此计入现网资金总量。

| 应用 / 验证点 | 类型、所在链与系统 | 影响及独立控制 | 状态、规模与证据 |
|---|---|---|---|
| ZKP2P 早期 Venmo 邮件入金 | 链上证明验证；历史版 README 记录 Optimism / Goerli，2023-12-05 源码中 Venmo send 的 Groth16 验证器硬编码 BN254 的 q、r。该版仪式来源未知 | VenmoSendProcessor 在付款邮件证明通过后读取相关公开输入，用于托管订单结算。合约版本和当前生产支付见证见下一行 | 已核实固定源码，保存在保留上游历史的公开 fork。原项目公告回顾 V1 在 2023-11 发布。未复验各链当时的字节码。[历史验证器](https://github.com/omurovec/zk-p2p/blob/d273f39268f3ef0450367a44226433b3f7ef1bdb/contracts/contracts/verifiers/venmo_send_verifier.sol) · [付款处理](https://github.com/omurovec/zk-p2p/blob/d273f39268f3ef0450367a44226433b3f7ef1bdb/contracts/contracts/processors/VenmoSendProcessor.sol) · [项目作者公告](https://paragraph.com/@zkp2p/introducing-zkp2p-v2) |
| Peer / ZKP2P 现行结算 | 链上验证支付见证签名；Base | 项目文档说明支付由 AWS Nitro TEE 见证并签名，链上校验见证人签名、阈值和防重放。未确认这一步使用 BN254。 | 已核实官方部署页列 UPV4，并单列从 staging 到生产的 UPV5 治理切换；本次未逐支付方式核对治理执行之后的路由。[官方部署记录](https://docs.peer.xyz/protocol/v3/v3-deployments) · [见证服务](https://docs.peer.xyz/protocol/v3/v3-attestation-service) |
| Lido LIP-23 / SP1 second opinion | 链上证明验证候选；Ethereum、SP1 方案 | 独立复核部分异常 rebase，主会计预言机委员会及 sanity check 仍参与；整个 stETH 市值不能归到该验证器 | 已核实已部署可插拔保护框架；后续 2026-08 提案称原努力暂停，当前生产连接未核实。[Lido 公告](https://blog.lido.fi/negative-rebase-protection-now-live/) · [2026 提案](https://research.lido.fi/t/proposal-exact-validator-set-accounting-for-the-lido-second-opinion-oracle/11793) |
| Willow / Lido exact validator set | 链上证明验证；Ethereum、SP1 | 针对两个 finalized slots 的集合与余额声明；固定版仓库分别提供部署版本、证明及公共输入。两次回执不证明 Lido 协议消费了结果 | 已核实 RPC 回执：2026-08-09 区块 25,718,434 与 08-27 区块 25,847,212 调用同一合约，状态均为成功，第一次耗 350,140 gas。生产接线未知。[第一笔](https://etherscan.io/tx/0x9d41453bd1b99ff18c12ec2df970edd2d4eb2c916297fffa8409d1967e377261) · [第二笔](https://etherscan.io/tx/0xb9dc9c54825ae020298385b4096e42cac30957197464a474e12395218e583274) · [配套源码和产物](https://github.com/willow-network/lido-validator-set-proof/tree/563a6af7fc2a10ccdf94fd6405645afc93ae28da) |
| Euler / Brevis Incentra | 链上证明验证；Arbitrum、Brevis | 用于按时加权存款余额的奖励分配。直接影响为活动奖励分配的正确性 | 已核实 2025-06 四个金库活动合计 10 万美元等值 rEUL 预算；逐活动验证器及曲线未核实。[Brevis 白皮书](https://brevis.network/whitepaper/provernet.pdf) |
| PancakeSwap Infinity / Brevis 折扣 hooks | 链上证明验证；PancakeSwap 池与 Brevis | 用历史交易量或持仓计算费用等级，影响参与池的折扣；具体结算路由及独立控制未知 | 已核实项目报导上线；每个池的 wrapper 未核实。[项目说明](https://blog.brevis.network/2025/10/16/proving-grounds-partner-pancakeswap/) |
| Uniswap v4 / Brevis 参考 hooks 及路由补贴 | 链上证明验证；EVM、Brevis | 历史数据用于费率档位或特定 gas 补贴，需逐个 hook 确认。不能计为 Uniswap 所有池共同依赖 | 已核实参考设计及合作活动；固定区块的路由、金额和 backend 未核实。[Brevis 白皮书](https://brevis.network/whitepaper/provernet.pdf) |
| Dark Forest / 初始化与移动 | 链上证明验证；EVM 游戏、Circom/SNARK，验证器列出 BN254 的 q 和 r | 对位置关系、移动资格与游戏状态的担保受影响；公开证明的零知识性质另行分析 | 已核实历史合约；各轮活动及奖励余额未知。[验证器](https://github.com/darkforest-eth/eth/blob/master/contracts/Verifier.sol) · [开发者文档](https://developer.zkga.me/) |
| Binance / zkMerkle 负债快照 | 链下验证；gnark Groth16 BN254 | 证明交易所列入快照的数据满足电路约束。用户可核对自己的树路径，资产地址所有权及漏报负债还需其他证据；证明本身无转账权限 | 已核实开源工具；未逐期重验公布快照。[Binance 实现](https://github.com/binance/zkmerkle-proof-of-solvency) |
| EZKL 公共版 / 模型推理证明 | 链下验证、可选链上证明验证；Halo2/KZG、EVM | 影响依赖该版验证器的推理结果。模型、输入承诺及下游如何消费输出须分别识别 | 已核实作者因 12 月 BN254 警告明确弃用仓库公共版；实际应用名单及累计价值未知。[EZKL 仓库公告](https://github.com/zkonduit/ezkl) |

### 进一步核验的应用和部署

“活动确认、曲线未核实”表示找到了实际用途，但缺少该应用版本的 verifier / verification key；不把这些行加到已确认 BN254 部署数。测试网不计入真实资产敞口。

| 应用 / 验证点 | 类型、所在链与系统 | 影响及独立控制 | 状态、规模与证据 |
|---|---|---|---|
| zkHunt / 隐藏移动与挑战 | 链上证明验证；MUD/EVM 原型 | 客户端走 Groth16，脚本用 Circom 默认 bn128 编译，以本地 pot14 文件设置；产生的证明约束隐藏位置相关游戏动作 | 已核实固定源码及本地 Anvil 部署流程；公共网络或活跃玩家未知。[游戏文档](https://github.com/FlynnSC/zk-hunt/tree/3965203107a8aa9e0df9f7d809b0ccc05ce64c6a) · [编译与设置](https://github.com/FlynnSC/zk-hunt/blob/3965203107a8aa9e0df9f7d809b0ccc05ce64c6a/packages/circuits/prepareCircuit.js) |
| zkNftMint / 秘密持有者 NFT | 链上证明验证；Goerli、Groth16 / bn128 VK | 知悉秘密的证明允许 mint ERC-721，合约还检查 nullifier。涉及测试网 NFT，仪式来源未知 | 已核实 VK、合约与作者公布的 Goerli 部署；旧测试网交易未重放。[VK](https://github.com/weijiekoh/zknftmint/blob/6d41780d95bb660c0b6dea0093bee21c8945eb9d/web/zkeys/verification_key.json) · [铸造入口](https://github.com/weijiekoh/zknftmint/blob/6d41780d95bb660c0b6dea0093bee21c8945eb9d/contracts/contracts/NftMint.sol) · [部署记录](https://github.com/weijiekoh/zknftmint/tree/6d41780d95bb660c0b6dea0093bee21c8945eb9d) |
| StealthDrop / 匿名领取 ERC-20 | 链上证明验证；EVM 源码 | 验证器 q、r 符合 BN254，领取资格还受合约额度和 nullifier 状态约束。实际分配金额未知 | 已核实实现；未确认当前奖励活动。[固定版验证器](https://github.com/stealthdrop/stealthdrop/blob/a8c8dfb2026129217f2a417cd12cb3251f9ff344/zkaffold-eth/packages/hardhat/contracts/airdropVerifier.sol) · [代币合约](https://github.com/stealthdrop/stealthdrop/blob/a8c8dfb2026129217f2a417cd12cb3251f9ff344/zkaffold-eth/packages/hardhat/contracts/SDT.sol) |
| Zupass / ZKEdDSAFrogPCD 收藏凭证 | 链下验证；TypeScript / snarkjs，VK 指定 Groth16、bn128、18 个公共输入 | 应用核验持有 EdDSA 签发的 frog 凭证的证明。外层证明失去可靠性会影响持有资格判断；签发系统、原始签名、链上 NFT 所有权是独立命题 | 已核实固定实现、VK；使用量、估值、仪式及消费应用未知。[验证函数](https://github.com/proofcarryingdata/zupass/blob/d553fd1dd9ec9c4a641fa01326a14ef90e4d20f1/packages/pcd/zk-eddsa-frog-pcd/src/ZKEdDSAFrogPCDPackage.ts) · [同版 VK](https://github.com/proofcarryingdata/zupass/blob/d553fd1dd9ec9c4a641fa01326a14ef90e4d20f1/packages/pcd/zk-eddsa-frog-pcd/artifacts/circuit.json) |
| Syzy Shielded / 预测市场的私密换仓 | 链上证明验证；Stellar Testnet、Soroban 原生 BN254 Groth16 | shield、private_swap、unshield 三个操作分别验证证明，约束头寸更新。测试合约使用 nullifier 和 Merkle root；交易对象为测试资产 | 已核实固定合约与三笔 Horizon 回执，2026-07-04 三笔均成功，账本依次为 3,423,101、3,423,104、3,423,108。生产采用未知。[固定部署记录及交易](https://github.com/Syzy-Space/stellar-zk/blob/d2d4ce084cd56ed685c2fdfcf09fcff95e2e72f9/contracts/DEPLOYMENTS.md) · [换仓回执](https://horizon-testnet.stellar.org/transactions/39c960e2776990552817951430b848bd217a12134adcdd1c4266c32791c6437d) |
| Solvent / 储备下限证明 | 链上证明验证；Stellar Testnet、Groth16 BN254 | 登记发行人的流程与 prove_reserve 分开。项目从 DKIM 签名邮件证明余额超过阈值；证据强度受原始报表及发行人可信度限制 | 已核实 2026-07-02 演示发行人注册和证明回执，账本分别为 3,394,959 与 3,394,976。无已确认真实机构资金。[部署记录](https://github.com/karagozemin/Solvent/blob/04252ddf0124bb23ecb1b6fee51975173d9563b8/DEPLOYMENT.md) · [prove_reserve 回执](https://horizon-testnet.stellar.org/transactions/32117d2f667119578b4f4e92214662aadb194d03dcd341f61935ad6be18b9c1b) |
| OKX / Proof of Reserves v2 | 链下验证；不重复计为 BN254 的对照项 | 所查版本使用 Plonky2 递归 Merkle Sum Tree，源码将配置别名设为 PoseidonGoldilocksConfig。同组织的 GPU 库支持 BN254 Groth16，不能证明这条产品验证链使用它 | 已核实固定 PoR v2 核心；其他时期产品、外部 wrapper 未核实。[PoR v2](https://github.com/okx/proof-of-reserves-v2/tree/eebb640ba7b6b509a5e24b2a174d0c606ffec497) · [字段配置](https://github.com/okx/proof-of-reserves-v2/blob/eebb640ba7b6b509a5e24b2a174d0c606ffec497/crates/zk-por-core/src/types.rs) |
| ZKLP / 地理位置到网格索引 | 链下验证；gnark 研究 PoC | 作者选 Groth16/PLONK 和 BN254/BLS12-381 等组合评测浮点地理转换。证明一组坐标与网格匹配，不独立保证设备报告坐标真实 | 已核实 benchmark 与项目“未经审计”的范围；未发现运营中的 DePIN 接入。[实验仓库](https://github.com/tumberger/zk-Location/tree/e8e321524982ddd9dddea37db6fa352529db62c4) · [参数化实测产物](https://github.com/tumberger/zk-Location/tree/e8e321524982ddd9dddea37db6fa352529db62c4/benchmarks/tests) |
| Kwenta / 30 日费率返还 | 链上证明验证候选；Brevis zkCoprocessor | 按滚动 30 日交易量计算费率返还；不据此把永续仓位托管计入。独立控制及具体链版本未知 | 已核实 2024-09-09 活动公告；当前 verifier、总返还与活动持续性未核实。[项目合作公告](https://blog.brevis.network/2024/09/09/kwenta-launches-zk-powered-trader-loyalty-program-enabled-by-brevis/) |
| Usual / TAC 的 USD0++ 激励与 USUALx 锁仓收益 | 链上证明验证候选；TAC 活动 / 另一独立锁仓计划、Brevis | 前者分发 USUAL 激励，后者按锁仓计算周收益。不能将稳定币本金计入活动证明 | 已核实 2025-08 TAC 上线公告及 Brevis 产品页；两项的 VK、当前支付总额未知。[TAC 活动](https://blog.brevis.network/2025/08/22/brevis-x-usual-powering-usd0-incentives-on-tac-mainnet-with-incentra/) · [USUALx 记录](https://explorer.brevis.network/) |
| Matrixdock / XAUm LP 激励 | 链上证明验证候选；BNB Chain、PancakeSwap / Brevis Incentra | 活动按流动性计算 XAUm 奖励。黄金托管或 XAUm 储备本身属于另一验证流程 | 已核实 2026-02-27 公告列出额外 1,000 美元 XAUm 预算，与已有 CAKE 排放分开；活动具体曲线、最终支付额未知。[联合活动公告](https://blog.brevis.network/2026/02/27/matrixdock-launches-dual-reward-gold-lp-campaign-on-pancakeswap-with-incentra/) |
| Unitas / GPUD、uPEARL | 链上证明验证候选；Pearl 数据 / BNB Chain、Brevis | 项目描述矿工收益核验后才铸造 uPEARL，涉及的是跨链收益计算及其结算；GPU 实际执行与外部数据真实性仍有各自假设 | 已核实 2026-12-02 项目公布的设计。未核实生产铸造回执、BN254 wrapper 或铸造量。[项目方说明](https://blog.brevis.network/2026/12/02/brevis-x-unitas-verifiable-pearl-mining-rewards-for-gpud-on-bnb-chain/) |

**Willow 主网回执补查（12 月 9 日）。** Ethereum **25,718,434** 与 **25,847,212** 的两笔演示交易均从 Willow 合约进入 SP1 公共 Groth16 网关，终端地址与官方登记的 **v6.1.0 Groth16 / BN254** 一致。两笔发生在 8 月；Lido 生产会计流程启用 Willow 的区块，以及今后迁至 BLS12-381 的区块仍待核实。[第一笔调用记录](https://eth.blockscout.com/api/v2/transactions/0x9d41453bd1b99ff18c12ec2df970edd2d4eb2c916297fffa8409d1967e377261/raw-trace) · [第二笔调用记录](https://eth.blockscout.com/api/v2/transactions/0xb9dc9c54825ae020298385b4096e42cac30957197464a474e12395218e583274/raw-trace) · [SP1 部署表](https://github.com/succinctlabs/sp1-contracts/blob/d3629729c3216eb51bd4859d027a8eb729399fa4/contracts/deployments/1.json)

## 没查清的线索

- 未取得 Ethereum BN254 完整参数的公开求解记录。12 月 9 日的 IoTeX 估算仍待论文、资源明细及独立复核。未查到 NIST、ENISA 对此次警告给出独立新位数；不同规范年份和成本单位不宜平均。
- Griffin 的 Fr 实现已有代码，生产用户尚无证据；Anemoi 的其他参数化仍待核实。ProtoGalaxy 的历史设计与 Chonk 当前后端需要逐版本比对，HyperNova 的现网交付未确认。
- MEV 拍卖、Arweave/AO、Autonomys 等未定位到当前消费 BN254 证明的应用验证器。zkHunt 和 NFT 教学合约已确认实现，Syzy 与 Solvent 已复核测试网；未核实它们迁往主网。RWA/DePIN 激励需逐活动检查证明模式。Filecoin 的复制与时空证明使用 BLS12-381，是单独参数；FEVM 上应用可以有其他依赖。[Filecoin 协议规范](https://spec.filecoin.io/algorithms/crypto/)
- 未确定 Lido 当前接线、每个 Brevis 活动走完整 ZK 还是其他验证模式，以及 Peer 见证者内部证明和 Revolut 适配器的后端版本。逐应用的资金余额、密钥版本、迁移执行情况与保护开关均须固定区块复核。


## 按新结构补充

核对日期为 2026-12-09。证据的对象分别记录为原语、可执行的验证程序和实际消费结果的应用。相同消费者的七项字段归在链接所指的分册。纯组件不单列资产或影响等级。下列“未核实”指所引材料覆盖不到的事实。

### circomlib / MiMC、MiMCSponge

状态：已核实所引材料。生产消费者为 Tornado Cash；Fr 哈希本身无须配对或仪式。资金、提交者及防线见 [02](02-privacy.md)。 [circomlib](https://github.com/iden3/circomlib/blob/master/circuits/mimcsponge.circom) · [Tornado 树](https://github.com/tornadocash/tornado-core/blob/master/contracts/MerkleTreeWithHistory.sol)

### iden3 / Poseidon、SMT

状态：已核实所引材料。源码实现 Poseidon/SMT；该库没有单独的生产验证地址或受托资金。 [iden3 原语](https://github.com/iden3/go-iden3-crypto) · [Poseidon 研究悬赏](https://www.poseidon-initiative.info/home)

### Aztec Barretenberg / Poseidon2

状态：已核实所引材料。固定参数的哈希实现；生产消费者和验证点需要按版本对应。 [参数](https://github.com/AztecProtocol/aztec-packages/blob/next/barretenberg/cpp/src/barretenberg/crypto/poseidon2/poseidon2_params.hpp)

### Firedancer / Solana Poseidon

状态：已核实所引材料。Solana 原生 Poseidon 的标量域实现；曲线群离散对数假设失效不会直接改变置换的计算。 [Firedancer 密码原语](https://docs.firedancer.io/guide/protocol/cryptography.html)

### Matter Labs franklin-crypto / Rescue

状态：已核实所引材料。库实现 Rescue 参数；未核实当前生产消费者。 [参数与实现](https://github.com/matter-labs/franklin-crypto/blob/dev/src/rescue/bn256/mod.rs)

### Reinforced Concrete

状态：已核实所引材料。论文给出参数和评测；未核实生产部署。 [设计论文](https://eprint.iacr.org/2021/1038)

### Baby Jubjub / EdDSA、Pedersen hash

状态：已核实所引材料。历史 Nocturne 用例见 [02](02-privacy.md)；Baby Jubjub 的群与 BN254 配对群不同。 [ERC-2494](https://eips.ethereum.org/EIPS/eip-2494) · [Nocturne 原语](https://nocturne-xyz.gitbook.io/nocturne/protocol-details/algebraic-primitives-and-notation)

### arkworks / ed_on_bn254

状态：已核实所引材料。arkworks 嵌入曲线库代码；未指认特定部署。 [库参数](https://github.com/arkworks-rs/curves/blob/master/ed_on_bn254/src/lib.rs)

### Grumpkin

状态：已核实所引材料。Grumpkin 参数与实现；Aztec 历史账户的资金路径另见 [02](02-privacy.md)。 [曲线参数](https://github.com/arkworks-rs/curves/blob/master/grumpkin/src/lib.rs)

### Microsoft Nova / BN254–Grumpkin 配置

状态：已核实所引材料。已公开的 curve cycle 选项；未核实使用该配置的生产最终验证器。 [Nova](https://github.com/microsoft/Nova)

### Sonobe / Nova + CycleFold EVM decider

状态：已核实所引材料。实验性 decider 代码和设计；未核实生产调用。 [设计](https://sonobe.pse.dev/design/nova-decider-onchain.html)

### SP1 / 曲线加速及可选 Groth16 交付

状态：已核实所引材料。guest 加速已实现，外部证明可选；正式部署、版本与下游见 [03](03-proof-infrastructure.md)。 [加速实现](https://github.com/succinctlabs/sp1/blob/main/crates/core/machine/src/syscall/precompiles/weierstrass/weierstrass_double.rs) · [v5 Groth16 验证器](https://github.com/succinctlabs/sp1-contracts/blob/main/contracts/src/v5.0.0/Groth16Verifier.sol)

### Semaphore v4 身份与群组

状态：已核实所引材料。身份与群组原语；实际成员证明及消费方见 [06](06-identity-login-governance.md)。 [协议术语](https://docs.semaphore.pse.dev/glossary) · [版本规范](https://github.com/privacy-ethereum/zkspecs/blob/main/specs/3/README.md)

### RAILGUN spending / viewing keys

状态：已核实所引材料。生产系统的密钥派生组件；验证点及资产统一见 [02](02-privacy.md)。 [项目说明](https://docs.railgun.org/wiki/learn/wallets-and-keys)

### Hermez v1 账户

状态：已核实所引材料。历史节点账户编码；Rollup 结算记录见 [01](01-rollups.md)。 [固定版账户结构](https://github.com/hermeznetwork/hermez-node/blob/5d8f16ab93a52af50b091c92be3d6afdc3b801ff/common/account.go)

### Aztec Connect / zk.money 账户

状态：已核实所引材料。历史账户密钥使用 Grumpkin。退出和归档资产见 [02](02-privacy.md)。 [规范](https://aztecprotocol.github.io/aztec-connect/account_circuit.html)

### Hinkal / 哈希与钱包电路

状态：已核实所引材料。生产客户端电路；Groth16 和仪式按部署记录在 [02](02-privacy.md)。 [原语说明](https://hinkal.io/docs/protocol-setup-cryptographic-primitives)

### Stellar Soroban / X-Ray

状态：已核实所引材料。主网协议 25 已启用 CAP-0075；Fr 置换与 CAP-0074 曲线验证分开记录，见 [07](07-base-layers-non-evm.md)。 [主网升级记录](https://stellar.org/protocol-upgrades) · [CAP-0075](https://github.com/stellar/stellar-protocol/blob/master/core/cap-0075.md)

### EVM / Poseidon2BN254

状态：已核实所引材料。公开 Solidity/Yul 库；未定位消费它的生产验证器。 [Solidity 实现](https://github.com/platus-xyz/poseidon2-solidity)

### Circom / Noir 原生域

状态：已核实所引材料。链下语言及编译选项；最终曲线和证明系统取决于后端。 [Circom 选项](https://docs.circom.io/getting-started/compilation-options/) · [Noir Field](https://noir-lang.org/docs/language/data_types/fields)

### OpenVM / pairing 扩展

状态：已核实所引材料。guest 指令扩展代码；没有该行独有的主网验证调用。 [OpenVM 文档](https://docs.openvm.dev/book/acceleration-using-extensions/elliptic-curve-pairing/)

### Arecibo / SuperNova

状态：已核实所引材料。基准明确指定 BN256/Grumpkin；未核实生产部署。 [SuperNova 基准参数](https://github.com/lurk-lab/arecibo/blob/8997d733aa69c3b6db5a44e06f7c0f74ad315d6f/benches/common/supernova/mod.rs) · [hashchain 示例](https://github.com/lurk-lab/arecibo/blob/8997d733aa69c3b6db5a44e06f7c0f74ad315d6f/examples/hashchain.rs)

### Sonobe / HyperNova 当前支持矩阵

状态：已核实所引材料。研究中的 HyperNova 后端；未核实生产交付。 [支持矩阵](https://github.com/ethereum/sonobe) · [旧版设计](https://sonobe.pse.dev/design/nova-decider-onchain.html)

### Barretenberg / Chonk、Goblin

状态：已核实所引材料。已核实库所返回的待验证配对点；具体生产终端及版本未知。 [ChonkVerifier](https://barretenberg.aztec.network/api/classbb_1_1_chonk_verifier) · [CommitmentKey](https://barretenberg.aztec.network/api/classbb_1_1_commitment_key)

### Griffin 置换

状态：已核实所引材料。研究代码指定 BN254 Fr；未核实实际消费方。 [实现](https://github.com/faulhornlabs/hash-circuits/tree/4ef64777cc9b78ba987fbace27e0be7348670296) · [Griffin 原论文](https://eprint.iacr.org/2022/403)

### RISC Zero / 加速 guest 算术

状态：已核实所引材料。支持 guest 算术；外层 receipt 依据具体部署判断，见 [03](03-proof-infrastructure.md)。 [3.0 文档](https://dev.risczero.com/api/3.0/zkvm/precompiles) · [库功能](https://github.com/boundless-xyz/risc0-crypto)

### ZKP2P 早期 Venmo 邮件入金

状态：已核实所引材料。历史 Base 资金合约见下列固定高度核对。 [历史验证器](https://github.com/omurovec/zk-p2p/blob/d273f39268f3ef0450367a44226433b3f7ef1bdb/contracts/contracts/verifiers/venmo_send_verifier.sol) · [付款处理](https://github.com/omurovec/zk-p2p/blob/d273f39268f3ef0450367a44226433b3f7ef1bdb/contracts/contracts/processors/VenmoSendProcessor.sol) · [项目作者公告](https://paragraph.com/@zkp2p/introducing-zkp2p-v2)

### Peer / ZKP2P 现行结算

状态：已核实所引材料。已核实 Base 生产文档和 TEE 签名见证；对应结算路径使用 BN254 未核实，不能继承 V1 分类。 [官方部署记录](https://docs.peer.xyz/protocol/v3/v3-deployments) · [见证服务](https://docs.peer.xyz/protocol/v3/v3-attestation-service)

### Lido LIP-23 / SP1 second opinion

状态：已核实所引材料。更正：在 Ethereum 已终局区块 26,595,035，Lido 实际配置关闭了 second opinion，详见下方。 [Lido 公告](https://blog.lido.fi/negative-rebase-protection-now-live/) · [2026 提案](https://research.lido.fi/t/proposal-exact-validator-set-accounting-for-the-lido-second-opinion-oracle/11793)

### Willow / Lido exact validator set

状态：已核实所引材料。已核实 Ethereum 主网演示回执，区块 25,718,434 和 25,847,212 经 SP1 v6.1.0 Groth16；接入 Lido 会计流程的证据见下方。 [第一笔](https://etherscan.io/tx/0x9d41453bd1b99ff18c12ec2df970edd2d4eb2c916297fffa8409d1967e377261) · [第二笔](https://etherscan.io/tx/0xb9dc9c54825ae020298385b4096e42cac30957197464a474e12395218e583274) · [配套源码和产物](https://github.com/willow-network/lido-validator-set-proof/tree/563a6af7fc2a10ccdf94fd6405645afc93ae28da)

### Euler / Brevis Incentra

状态：已核实所引材料。已核实 Arbitrum 激励活动和历史预算；未核实活动验证器或其专属 VK。 [Brevis 白皮书](https://brevis.network/whitepaper/provernet.pdf)

### PancakeSwap Infinity / Brevis 折扣 hooks

状态：已核实所引材料。已核实项目披露的生产折扣 hook；未核实各池选用的证明后端。 [项目说明](https://blog.brevis.network/2025/10/16/proving-grounds-partner-pancakeswap/)

### Uniswap v4 / Brevis 参考 hooks 及路由补贴

状态：已核实所引材料。已核实参考 hook 和合作；未核实具体池的结算调用和后端。 [Brevis 白皮书](https://brevis.network/whitepaper/provernet.pdf)

### Dark Forest / 初始化与移动

状态：已核实所引材料。历史正式赛季已结束，见下方；不能从开源游戏代码认定今天仍有奖金。 [验证器](https://github.com/darkforest-eth/eth/blob/master/contracts/Verifier.sol) · [开发者文档](https://developer.zkga.me/)

### Binance / zkMerkle 负债快照

状态：已核实所引材料。已核实生产快照产品及 BN254 验证软件；详见下方。 [Binance 实现](https://github.com/binance/zkmerkle-proof-of-solvency)

### EZKL 公共版 / 模型推理证明

状态：已核实所引材料。作者已弃用此公共代码版本；本行没有可复核的生产模型或消费者。 [EZKL 仓库公告](https://github.com/zkonduit/ezkl)

### zkHunt / 隐藏移动与挑战

状态：已核实所引材料。仅有本地 Anvil 部署和电路构建代码。 [游戏文档](https://github.com/FlynnSC/zk-hunt/tree/3965203107a8aa9e0df9f7d809b0ccc05ce64c6a) · [编译与设置](https://github.com/FlynnSC/zk-hunt/blob/3965203107a8aa9e0df9f7d809b0ccc05ce64c6a/packages/circuits/prepareCircuit.js)

### zkNftMint / 秘密持有者 NFT

状态：已核实所引材料。testnet；作者发布 Goerli 合约与 VK。 [VK](https://github.com/weijiekoh/zknftmint/blob/6d41780d95bb660c0b6dea0093bee21c8945eb9d/web/zkeys/verification_key.json) · [铸造入口](https://github.com/weijiekoh/zknftmint/blob/6d41780d95bb660c0b6dea0093bee21c8945eb9d/contracts/contracts/NftMint.sol) · [部署记录](https://github.com/weijiekoh/zknftmint/tree/6d41780d95bb660c0b6dea0093bee21c8945eb9d)

### StealthDrop / 匿名领取 ERC-20

状态：已核实所引材料。固定版本实现领取流程；未核实生产分配。 [固定版验证器](https://github.com/stealthdrop/stealthdrop/blob/a8c8dfb2026129217f2a417cd12cb3251f9ff344/zkaffold-eth/packages/hardhat/contracts/airdropVerifier.sol) · [代币合约](https://github.com/stealthdrop/stealthdrop/blob/a8c8dfb2026129217f2a417cd12cb3251f9ff344/zkaffold-eth/packages/hardhat/contracts/SDT.sol)

### Zupass / ZKEdDSAFrogPCD 收藏凭证

状态：已核实所引材料。固定版本链下 verifier 和验证密钥；未核实独立生产消费方。 [验证函数](https://github.com/proofcarryingdata/zupass/blob/d553fd1dd9ec9c4a641fa01326a14ef90e4d20f1/packages/pcd/zk-eddsa-frog-pcd/src/ZKEdDSAFrogPCDPackage.ts) · [同版 VK](https://github.com/proofcarryingdata/zupass/blob/d553fd1dd9ec9c4a641fa01326a14ef90e4d20f1/packages/pcd/zk-eddsa-frog-pcd/artifacts/circuit.json)

### Syzy Shielded / 预测市场的私密换仓

状态：已核实所引材料。testnet；三笔 Soroban 调用的账本高度见上表。 [固定部署记录及交易](https://github.com/Syzy-Space/stellar-zk/blob/d2d4ce084cd56ed685c2fdfcf09fcff95e2e72f9/contracts/DEPLOYMENTS.md) · [换仓回执](https://horizon-testnet.stellar.org/transactions/39c960e2776990552817951430b848bd217a12134adcdd1c4266c32791c6437d)

### Solvent / 储备下限证明

状态：已核实所引材料。testnet；账本 3,394,976 的证明回执可复核。 [部署记录](https://github.com/karagozemin/Solvent/blob/04252ddf0124bb23ecb1b6fee51975173d9563b8/DEPLOYMENT.md) · [prove_reserve 回执](https://horizon-testnet.stellar.org/transactions/32117d2f667119578b4f4e92214662aadb194d03dcd341f61935ad6be18b9c1b)

### ZKLP / 地理位置到网格索引

状态：已核实所引材料。研究评测及公开产物；未核实生产接入。 [实验仓库](https://github.com/tumberger/zk-Location/tree/e8e321524982ddd9dddea37db6fa352529db62c4) · [参数化实测产物](https://github.com/tumberger/zk-Location/tree/e8e321524982ddd9dddea37db6fa352529db62c4/benchmarks/tests)

### Kwenta / 30 日费率返还

状态：已核实所引材料。已核实 30 日费率返还项目公告；当期生产 VK 与当前活动状态未核实。 [项目合作公告](https://blog.brevis.network/2024/09/09/kwenta-launches-zk-powered-trader-loyalty-program-enabled-by-brevis/)

### Usual / TAC 的 USD0++ 激励与 USUALx 锁仓收益

状态：已核实所引材料。TAC 激励已有主网活动公告；USUALx 为另一计划。两者各自的生产 VK 均未核实。 [TAC 活动](https://blog.brevis.network/2025/08/22/brevis-x-usual-powering-usd0-incentives-on-tac-mainnet-with-incentra/) · [USUALx 记录](https://explorer.brevis.network/)

### Matrixdock / XAUm LP 激励

状态：已核实所引材料。联合活动的预算已公布；活动实际验证路径、终端曲线和剩余奖励未核实。 [联合活动公告](https://blog.brevis.network/2026/02/27/matrixdock-launches-dual-reward-gold-lp-campaign-on-pancakeswap-with-incentra/)

### Unitas / GPUD、uPEARL

状态：已核实所引材料。2026-12-02 设计公告；未核实生产铸造交易或其验证后端。 [项目方说明](https://blog.brevis.network/2026/12/02/brevis-x-unitas-verifiable-pearl-mining-rewards-for-gpud-on-bnb-chain/)

### ZKP2P V1、Lido 和游戏的历史边界

- **ZKP2P V1**。已核实历史 Base Ramp 的部署产物和结算资产。2026-12-09 在 Base 已终局区块 **68,287,823** 对部署记录中的 USDC 查询 `balanceOf(Ramp)`，返回 3,000,000 个最小单位，即 **3 USDC**。余额无法区分未提存款与直接转入。记录为 `legacy`，候选损失为 `custody-funds / project-custody`。历史合约在 Base 使用 `evm-contract / proof` 检查 Venmo 邮件声明。固定源码的 `onRamp` 为 external，提交接口为 `anyone`；收款仍绑定 intent。owner 可更换 processor，源码级 `upgradeable`。现行 owner、处理器字节码与历史版本对应、治理延迟、紧急权限和独立事前暂停均未核实，`proofRole` 与影响等级待定。proof 系统已核实为 Groth16，电路第二阶段仪式未知。V2 产品公告可确认更换产品路径，V1 合约本身的曲线迁移未知。[Base 部署文件](https://github.com/omurovec/zk-p2p/blob/d273f39268f3ef0450367a44226433b3f7ef1bdb/contracts/deployments/base/Ramp.json) · [历史 Ramp](https://github.com/omurovec/zk-p2p/blob/d273f39268f3ef0450367a44226433b3f7ef1bdb/contracts/contracts/Ramp.sol) · [Base 区块](https://basescan.org/block/68287823) · [结算代币](https://basescan.org/token/0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913) · [产品版本公告](https://paragraph.com/@zkp2p/introducing-zkp2p-v2)
- **Lido / Willow**。已核实 2026-12-09 Ethereum 已终局区块 **26,595,035**。官方部署表的 Locator 经 `oracleReportSanityChecker()` 返回 `0x147f8d3cf3004faf9bf94e88b54b6c06de507be9`；该合约的 `secondOpinionOracle()` 返回零地址。按协议定义，此入口在该高度禁用。Willow 两笔主网验证说明演示确实执行，当时生产会计是否接入、历史上是否另行启用仍未知。此接口承担 `second-opinion`；该高度不将 stETH 或 Lido 托管金额计入 SP1。[部署表](https://github.com/lidofinance/core/blob/master/deployed-mainnet.json) · [区块](https://etherscan.io/block/26595035) · [检查器](https://etherscan.io/address/0x147f8d3cf3004faf9bf94e88b54b6c06de507be9#readContract) · [配置语义](https://docs.lido.fi/contracts/oracle-report-sanity-checker/#secondopinionoracle)
- **Dark Forest**。已核实官方 v0.6 最后一轮结束，历史验证器检查初始化、位置和移动声明。已核实角色为游戏状态授权；schema 无专门的游戏状态损失类型。该轮奖励保管地址和剩余余额未知；已查赛后结算公告、验证器和开发文档，没有按区块验证奖池资产、入口权限、升级延迟、紧急通道或第二阶段设置。独立事前防线和影响等级均待核。未见这些材料记录该轮的曲线迁移。[官方赛后公告](https://blog.zkga.me/v6-r5-wrapup) · [合约](https://github.com/darkforest-eth/eth/blob/master/contracts/Verifier.sol)
- **Binance 负债快照**。已核实生产发布和 `offchain-software / proof / attestation`；影响为 `attestation`，使用者是核对快照的用户。证明对数据陈述的可靠性初评 `direct`，无直接划款金额。operator 发布官方报告，`anyone` 可在本地提交快照给验证程序；需要以验证端点为单位填写 submitter。用户独立重算自己的 Merkle 路径，可检查自己的记录被纳入，但无法替其他客户核对或查明所有负债。签发渠道独立于曲线，只能认证发布来源。若按官方报告真实性评级，应另核发布审核是否在误信前强制生效。已核实 gnark Groth16/BN254 与版本化 CLI；Binance 发布新版，软件发行的延时、紧急通道、具体仪式、下游清单和曲线迁移未知。已查当前 FAQ 和固定源码，未逐期重验所有历史快照。schema 的三种 owner 对这种无托管的声明均不精确。[官方核验流程](https://www.binance.com/en/support/faq/detail/815b25f0cb054bdd9d35eccc408fe981) · [固定源码](https://github.com/binance/zkmerkle-proof-of-solvency/blob/37aa191eaf2da7814433c906475ad87e9d05f684/src/verifier/main.go)

### 方法论核实一：EigenLayer 聚合签名

**结论：需要加限定条件。** 已核实 EigenLayer middleware 的这一版本。合约按参考区块、所选 quorum 和非签名者列表重建实际签名者的 G1 聚合公钥，校验历史登记信息并按参与 quorum 的次数计算权重。最终对同一消息检查聚合签名及所给 G2 公钥与 G1 聚合值的一致性。函数还返回每个 quorum 的总质押与签名质押，具体 AVS 的接受门槛要看调用方。不能将这里只剩一次签名检查理解为验签路径完全不查成员或权重。[签名检查及返回值](https://github.com/Layr-Labs/eigenlayer-middleware/blob/75bce01b8c9f33eeae8dda387035f33030fc6382/src/BLSSignatureChecker.sol#L40)

对**固定的有效签名者集合、相同消息和同一聚合密钥**，掌握对应的有效标量足以破坏这次聚合验签的真实性，不要求逐个掌握运营者私钥。不能由一个集合推出另一组有效密钥、其他 AVS 或所有时期均失守。注册时的持钥证明把参与者与登记公钥绑定，并检查 G1/G2 关联；它应对 rogue-key 注册，安全性仍依赖同一曲线。固定群公钥的门限 BLS 可以有同类结论；多条不同消息、逐个验签、独立曲线复签或链上独立批准，需重新检查各自的接受条件。[公钥注册](https://github.com/Layr-Labs/eigenlayer-middleware/blob/75bce01b8c9f33eeae8dda387035f33030fc6382/src/BLSApkRegistry.sol#L81) · [注册消息](https://github.com/Layr-Labs/eigenlayer-middleware/blob/75bce01b8c9f33eeae8dda387035f33030fc6382/src/SlashingRegistryCoordinator.sol#L1109) · [BLS 规范不同聚合模式](https://datatracker.ietf.org/doc/html/draft-irtf-cfrg-bls-signature-07)

### 方法论核实二：诚实可信设置能保护什么

**结论：在相关公开群元素可被实际求离散对数的威胁模型下成立；“BN254 被破解”需要写清能力范围。** Groth16 的知识可靠性依赖双线性群假设和结构化参数。若攻击能力涵盖验证所用的源群，固定验证密钥里的公开群元素已足以使配对检查失去原来的可靠性，无须取得某一位仪式参与者的秘密或原始 witness。这里的结论针对 *soundness*，并不推出历史证明自动泄露私有输入。[Groth，§3 的 CRS 和验证关系](https://eprint.iacr.org/2016/260)

KZG 的承诺绑定性依赖隐藏求值点及相应群假设。诚实仪式消除参与者留存陷门的风险，却无法在公开 SRS 已可用于求出该点时继续保护绑定性。采用该 KZG 的 PLONK 因此丧失多项式承诺提供的安全保证；结论应限定到具体曲线、SRS 和采用它的最终验证路径。一次特殊实例求解、个别密钥泄漏或复杂度估算，不足以推出每个 PLONK 部署都已可伪造。Groth16 的验证关系和 KZG 的绑定性论证也不能互相代用。[Kate、Zaverucha、Goldberg，§3](https://www.iacr.org/archive/asiacrypt2010/6477178/6477178.pdf) · [PLONK 的多项式承诺与验证协议](https://eprint.iacr.org/2019/953)
