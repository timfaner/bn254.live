# BN254 签名、承诺、随机数与其他配对用途

调研日期为 2026-12-09。此清单按组件记录。金额未取得带日期且可归属于该组件的统计时一律记为未知；同一 AVS 的注册质押、桥托管余额及下游 rollup TVS 是不同口径。下表的“已核实”仅覆盖所引来源描述的实现或部署，未注明的资金规模、逐部署门限、迁移日期均未知。

## (a) BLS 签名

**门限口径。** 下表的 quorum 是协议在正常运行中要求的签名权重。单签名、同一消息的 BLS 聚合以及 DKG 的门限签名是不同机制。对于只验证一个合成公钥的同消息 BLS，通用离散对数能力会破坏该公钥的安全假设；不能把运营者数量当成彼此独立、必需重复完成的密码分析次数。不同消息、额外的独立签名、应用状态检查需单列。本文讨论假设性影响，不声称存在现实可行的破解。

| 项目 / 组件 | 用法、链与方案 | 假设性影响 / 第二道防线 | 状态与可信度 / 证据 |
|---|---|---|---|
| EigenLayer middleware | BLS签名，Ethereum。BLSApkRegistry 登记公钥，BLSSignatureChecker 按历史区块、非签名者和 quorum 核算签署权重，同消息聚合，G1 签名、G2 聚合公钥。 | 使用这一检查的 AVS 声明可能失去真实性；业务门限、任务规则和结算由 AVS 指定。 | 已核实，旧版与 operator sets 接口并存于发行记录。[中间件版本](https://github.com/Layr-Labs/eigenlayer-middleware/releases) |
| EigenLayer 多链 CertificateVerifier | BLS签名，目的 EVM 链。BN254 分支检验 operator set 聚合签名并返回各权重；另有独立的 ECDSA verifier。 | 采用该分支的业务证书认证失效；历史根、禁用位、epoch 时效和应用门限仍须符合。 | 已核实规范；每个 AVS 的选择未知。[证书规范](https://github.com/Layr-Labs/eigenlayer-contracts/blob/main/docs/multichain/destination/CertificateVerifier.md) |
| EigenDA 可用性证书 | BLS签名，Ethereum / 接入链。节点签收数据并聚合，可按证书版本验证签名、权重及批次包含关系。 | 对“足够运营者持有数据”的保证受损；独立取回、保存、重算数据及上层状态验证可分别检查。 | 已核实；与下文 KZG 依赖分别统计。[安全集成规范](https://layr-labs.github.io/eigenda/integration/spec/6-secure-integration.html) |
| Aligned Layer 批验证 AVS | BLS签名，Ethereum。运营者签署已验证的批次，合约使用改造的 EigenLayer checker。 | 消费批次认证的应用受影响；自行验证原始证明仍可区分，协议有暂停角色。 | 已核实 2024 审计版本，当前部署门限未知。[审计](https://diligence.security/audits/2024/08/aligned-layer/aligned-layer-audit-2024-08.pdf) |
| eOracle EOFeedVerifier | BLS签名，目标 EVM 链。验证者签署价格数据 Merkle 根，目标链验证签名及叶路径。 | 消费合约可能接受错误的价格声明；额外价格源、更新时间约束须按应用核查。 | 已核实 2025 合约审计版本。[更新机制](https://dedaub.com/audits/eoracle/eoracle-target-contracts-june-21-2024/) · [曲线与更新版本](https://dedaub.com/audits/eoracle/eoracle-target-contracts-v2-delta-jan-24-2025/) |
| Symbiotic Relay Simple verifier | BLS签名，部署 Settlement 的 EVM 链。KeyRegistry 支持 BLS BN254；证书需满足 epoch header 的权重门限。 | 所选密钥类型所认证的应用消息失去来源保证。epoch、nonce 和应用规则仍独立；另一种密钥配置支持 secp256k1。 | 已核实；已有 BLS12-381 合约审计，逐网迁移未知。[KeyRegistry](https://docs.symbiotic.fi/learn/relay/dev-workflow) · [Settlement](https://docs.symbiotic.fi/learn/relay/settlement) · [审计列表](https://docs.symbiotic.fi/get-started/resources/security) |
| Espresso HotShot StakeTable | BLS签名，Espresso 共识；Ethereum 存储 stake table。BN254 G2 共识公钥、EdOnBN254 Schnorr 辅助公钥分别注册。 | 影响共识签署真实性。辅助签名使用另一曲线，其自身安全及轻客户端证明须单独评价。 | 已核实，官网列出 Ethereum StakeTable、Light Client。[合约接口](https://espresso-network.docs.espressosys.com/contracts/src/StakeTable.sol/contract.StakeTable.html) · [网络列表](https://docs.espressosys.com/network/network/networks.html) |
| SKALE libBLS、共识与跨链消息 | BLS签名，SKALE / Ethereum。按链 DKG、门限 BLS，alt_bn128；组公钥代表本链委员会。 | 受影响的是依赖该组认证的共识声明或跨链消息。独立链密钥、消息路由及应用验证限制传播范围。 | 已核实项目说明；链组当前成员数未知。[libBLS](https://github.com/skalenetwork/libBLS) · [验证者说明](https://www.skale.space/blog/the-skale-network-validator-faq) |
| Hubble BLS 交易聚合 | BLS签名，Ethereum rollup 历史实现，BN254 聚合用户交易签名以压缩数据。 | 对相应账户交易的签名授权受影响；独立交易格式与状态约束仍适用。 | 已核实，仓库归档；线上余额未知。[BLS.sol](https://github.com/thehubbleproject/hubble-contracts/blob/master/contracts/libs/BLS.sol) |
| ERC-4337 BLSAccount | BLS签名，EVM 样例。账户工厂使用指定 aggregator，由后者检验一批 UserOperations。 | 依赖该签名模式的样例账户授权受影响，范围取决于实际安装的账户验证器。 | 已核实样例聚合器的域参数；生产用户数未知。[聚合器](https://github.com/eth-infinitism/account-abstraction-samples/blob/master/contracts/bls/BLSSignatureAggregator.sol) |
| Othentic AttestationCenter / OBLS | BLS签名，L2。AttestationCenter 处理任务认证与运营者报酬，OBLS 使用 BN256G2 并验证签署者；阈值取决于实例。 | 任务认证的来源保证受影响；L1 治理、L2 业务规则与跨层消息各有独立职责。 | 已核实公开实现，采用的 AVS 实例与余额未知。[项目仓库](https://github.com/Othentic-Labs/core-contracts) · [审计](https://dedaub.com/audits/othentic/othentic-september-23-2024/) |
| AltLayer MACH M2 | BLS签名，rollup / Ethereum。运营者提交的是对异常状态的 alert 签名。 | 快速终局或监控应用的告警可信度可能受损；rollup 自身结算规则独立。 | 已核实 BLS 工作流及 legacy 代码的 BN254 公钥注册；现行部署 quorum 与运行状态未核实。[历史注册代码](https://github.com/alt-research2/mach-avs/blob/HEAD/legacy/operator/registration.go) [MACH AVS](https://github.com/alt-research2/mach-avs) |
| Brevis coChain OP 模式 | 链上证明验证 / AVS 签名候选，EVM。应用可配置 AVS 或 BVN 签名选项。 | 影响乐观计算结果的认证；应用自设 challengeWindow，挑战可要求 ZK 证明。 | 已核实业务语义；签名分支的 BN254 实现与应用选择未核实。[接口](https://coprocessor-docs.brevis.network/developer-guide/brevis-app-workflow/cochain-mode.html) · [设计](https://coprocessor-docs.brevis.network/developer-guide/introduction/brevis-cochain.html) |

12 月 9 日复查 drand 官方 evmnet 接口，网络元数据仍列出 BN254 签名方案，接口返回第 23,102,873 轮。这确认该节点当次提供了该轮数据；本轮未独立验证签名或各下游应用的接收状态。[网络元数据](https://api.drand.sh/04f1e9062b8a81f848fded9c12306733282b2727ecced50032187751166ec8c3/info) · [固定轮次](https://api.drand.sh/04f1e9062b8a81f848fded9c12306733282b2727ecced50032187751166ec8c3/public/23102873)

## (b) 随机数、门限网络与定时解密

| 项目 / 组件 | 用法、链与方案 | 假设性影响 / 第二道防线 | 状态与可信度 / 证据 |
|---|---|---|---|
| drand evmnet | BLS签名，链下 beacon / EVM 验证。独立链标识，unchained，G1 签名、G2 组公钥，3 秒一轮。 | 同一公钥下未来轮次的不可预测性受损；确定性 BLS 对固定轮次产生唯一合法签名，提前得知不等于任意选值。独立随机源需由使用方组合。 | 已核实官方公共网络。[网络参数](https://docs.drand.love/developer/) · [规范](https://docs.drand.love/docs/specification/) |
| Keep / Threshold 随机信标 | BLS签名，Ethereum。通过组门限 BLS 产生 relay entry，用于选组。 | 可能提前知道将来的抽选；各组密钥及 tBTC 的钱包交易授权另行管理。 | 已核实历史 alt_bn128 设计及 v1 合约迁库；各代当前组配置未知。[黄皮书](https://github.com/keep-network/random-beacon-yellowpaper) · [当前仓库](https://github.com/threshold-network/keep-core) |
| ARPA Randcast | BLS签名，EVM 接口，DKG 和门限 BLS。源码库同时实现 BN254 与 BLS12-381。 | 选用 BN254 的组对应随机输出可被提前预测；具体应用如何使用回调及请求种子决定影响。 | 已核实节点与 coordinator 实际使用 BN254 G2Scheme；生产逐链公钥、门限待核。[节点源码](https://github.com/ARPA-Network/BLS-TSS-Network/blob/main/crates/arpa-node/src/node_client.rs) [项目代码](https://github.com/ARPA-Network/BLS-TSS-Network/blob/main/README.md) |
| Randamu / dcipher Blocklock | 其他（门限 IBE），EVM。历史 agent 指定 BN254-BLS-BLOCKLOCK，网络达到发布条件后提供解密能力。 | 若组密钥安全失效，定时保密期失效；另行使用的应用加密或用户签名需独立评价。 | 已核实实现；原组织于 2026 年 7 月归档，仍运行的服务与部署清单未知。[agent](https://github.com/randa-mu/blocklock-agent) · [协议](https://github.com/randa-mu/dcipher) · [归档说明](https://github.com/randa-mu) |
| Gelato VRF | 链下验证 / 随机数消费，EVM。Arbitrum 集成文档确认 drand 为上游。 | 影响取决于实际 beacon chain hash，以及是链上验证签名还是信任回调发送者。 | 已核实 drand 集成；未核实采用 evmnet，故不计为已确认 BN254 下游。[集成文档](https://docs.arbitrum.io/third-party-docs/Gelato/gelato-vrf) · [示例](https://github.com/gelatodigital/how-tos-9-10-vrf-jump-start) |

## (c) DA 与多项式承诺

| 项目 / 组件 | 用法、链与方案 | 假设性影响 / 第二道防线 | 状态与可信度 / 证据 |
|---|---|---|---|
| EigenDA 数据编码 / chunk opening | KZG承诺，EigenDA / Ethereum。BN254 域上的纠删编码、承诺、分片和长度证明，mainnet 示例配置 SRS order 为 2²⁸。 | opening 绑定性丧失会损害客户端对分片与承诺一致性的检查；证书签名认证运营者，保证的是另一件事。保有独立数据副本和可信摘要的客户端可另行比对。 | 已核实编码与配置。SRS 最终文件的仪式来源和运行时校验和未核实。[编码规范](https://layr-labs.github.io/eigenda/protocol/architecture/encoding.html) · [BN254 实现](https://github.com/Layr-Labs/eigenda) · [参数](https://github.com/Layr-Labs/eigenda-operator-setup/blob/master/mainnet/.env.example) |
| Celo L2 | KZG承诺，经 EigenDA v2，Celo / Ethereum。Ice Cream 升级加入 Blazar。 | 数据派生、历史批次复现依赖取得正确 blob；归档副本、状态执行检查独立。 | 已核实 cLabs 确认主网上线。具体每个批次的回退路径未知。[cLabs 回顾](https://forum.celo.org/t/clabs-season-planning-retrospective-july-december-2025/12807) · [状态](https://status.celo.org/) |
| MegaETH | KZG承诺，经 EigenDA；Ethereum 结算。项目白皮书列出可用性层。 | 节点需取得正确的交易历史以验证状态；错误分片能否传播取决于实际客户端如何验数据。 | 已核实项目披露的 DA 层，逐版本证书与状态验证关系未核实。[项目白皮书](https://static.megaeth.com/MiCA%20Crypto-Asset%20White%20Paper%20-%20MEGA%20Token.pdf) |
| Mantle | KZG承诺，历史外部 DA 依赖；2026 年转向 Ethereum blobs。 | 旧历史数据需按当时的 DA 规则解释；新 Ethereum blob KZG 使用 BLS12-381。 | 已核实迁移声明及 Arsia 主网版本；不得累计成当前 EigenDA 下游余额。[Mantle 公告](https://www.prnewswire.com/news-releases/mantle-advances-toward-full-ethereum-zk-rollup-architecture-with-strategic-transition-to-ethereum-blobs-302667817.html) · [主网发行记录](https://github.com/mantle-xyz/networks/releases) |
| 0G DA 旧 encoder | 其他（AMT 多项式承诺编码），0G DA 客户端。encoder 的 CUDA 构建指定 amt/cuda-bn254；仓库给出配套子模块引用。 | 承诺证明在选用 BN254 的版本中失去绑定保证；实际数据备份和链上记录仍需单独考察。 | 已核实 encoder 代码及测试网客户端；后者 2026 年 8 月归档。SRS 来源、当前主网实现未知。[编码器构建](https://github.com/0gfoundation/0g-da-encoder/blob/master/Cargo.toml) · [客户端](https://github.com/0gfoundation/0g-da-client) |

## (d) 其他配对、企业身份与加密

| 项目 / 组件 | 用法、链与方案 | 假设性影响 / 第二道防线 | 状态与可信度 / 证据 |
|---|---|---|---|
| IBM Idemix legacy dlog MSP | 其他（匿名凭证），许可链集成。可选 Gurvy BN254；空 curve_id 默认 FP256BN_AMCL。 | 选择 BN254 的 MSP 成员凭证认证受影响；背书规则、多组织审批取决于实际通道。 | 已核实可配置实现；实际选择该参数的生产 Fabric 网络未知。[IBM 说明](https://github.com/IBM/idemix) |
| SKALE libBLS 阈值加密 | 其他（threshold encryption），SKALE。加密与签名均使用 alt_bn128；组成员通常共同提供解密份额。 | 密文在预定释放时间前的保密性受影响，范围依赖组密钥；应用端独立加密仍有效。 | 已核实库实现；部署和被加密交易量未知。[库文档](https://github.com/skalenetwork/libBLS) |

## 确认不使用 BN254

以下排除严格限定到列出的机制和版本；本报告中的 BN254 指 Ethereum alt_bn128。

- **Hyperledger AnonCreds v1。** 主凭证为 CL-RSA-2048，吊销另用配对累加器。规范链接的“BN254”底域模数开头为 0x25236482，曲线系数 b=2；Ethereum EIP-196 的 b=3、素数亦不同。二者的单个目标域预计算不能通用。[AnonCreds 规范](https://anoncreds.github.io/anoncreds-spec/) · [规范所指参数](https://std.neuromancer.sk/bn/bn254/) · [EIP-196](https://eips.ethereum.org/EIPS/eip-196)
- **IBM Idemix Aries/BBS+** 支持两项 BLS12-381 BBS 后端，独立于上表的 legacy dlog MSP。[曲线选择](https://github.com/IBM/idemix)
- **Avail Kate 承诺、Ethereum EIP-4844 blobs** 分别使用 BLS12-381 的 KZG。[Avail 参数代码](https://github.com/availproject/avail-core/blob/main/kate/src/couscous.rs) · [EIP-4844](https://eips.ethereum.org/EIPS/eip-4844)
- **drand quicknet 和默认主网** 使用 BLS12-381。引用 drand 的 Filecoin、tlock 或应用需明确网络标识。[官方网络说明](https://docs.drand.love/developer/)
- **Shutter shcrypto 门限加密** 使用 blst 的 BLS12-381 群与配对。[加密代码](https://github.com/shutter-network/shutter/blob/main/shlib/shcrypto/encryption.go) · [blst](https://github.com/supranational/blst)
- **Chainlink EVM VRF、Witnet vrf-solidity** 使用 secp256k1；此证据只覆盖 VRF。[Chainlink 源码](https://github.com/smartcontractkit/chainlink-evm/blob/develop/contracts/src/v0.8/vrf/VRF.sol) · [Witnet 源码](https://github.com/witnet/vrf-solidity)
- **Pyth Entropy** 的随机协议基于双方 commit/reveal 与哈希链。[设计](https://docs.pyth.network/entropy/protocol-design)
- **Lagrange State Committees 的早期规范** 指定 BLS12-381 attestor 签名；后续 AVS 版本、证明封装须分别核对。[团队规范](https://hackmd.io/%40lagrange/lagrange-committee)
- **PredicateRegistry** 用 ECDSA.recover 认证策略评估签署人。**Omni** 受审 Portal 的跨链证明路径亦有 secp256k1 签名。AVS 身份和实际业务签名须分别盘点。[Predicate 验证器](https://github.com/PredicateLabs/predicate-contracts/blob/HEAD/src/PredicateRegistry.sol) · [Omni 审计](https://docs.omni.network/sigma-prime-chain.pdf)
- **Celestia 原生 DA** 使用二维 Reed–Solomon 编码及 Namespaced Merkle trees。桥接该数据的 light client 或 wrapper 可能另选曲线。[Celestia 设计](https://docs.celestia.org/learn/celestia-101/data-availability/)

## 没查清的线索

- **AVS。** Witness Chain、Automata、Ava Protocol、OpenLayer、Gasp、Hyperlane AVS、Karak 各产品还需逐个匹配业务 verifier、注册表、历史版本和实际使用的密钥类型。Hyperlane 的通用 MultisigISM 配置每条来源链的验证人及门限；它本身不足以说明具体 AVS 的签名曲线。[Hyperlane 规范](https://github.com/hyperlane-xyz/v2-docs/blob/main/protocol/sovereign-consensus/multisig-ism.md)
- **随机数。** Supra 官方确认门限 BLS，当前各链验证器参数未核实。Lit、Gelato 的 beacon 标识、Filecoin FVM 上消费 evmnet 的实例、传统 tlock 对各 beacon 的兼容范围均待核。Witnet 的 VRF 库已有排除证据，桥的 BLS 方案需要独立取证。[Supra 协议](https://supra.com/news/supra-distributed-vrf/)
- **共识、桥和钱包。** BNB fast finality 的 BEP 确认 BLS 投票；本文未对发布客户端的曲线走完核查。SSV/Obol、Harmony、Gnosis、旧 Celo L1、Orbs、Boba、Fuse、Hedera、Polygon Heimdall、bloXroute、Jito、Babylon、旧 BLS Wallet 的不同签名角色，及 Chainlink OCR/DON 的各版本尚未逐个匹配源码与部署。[BEP-126](https://github.com/bnb-chain/BEPs/blob/master/BEPs/BEP126.md) · [OCR3 规范](https://research.chain.link/ocr3.pdf)
- **其他 DA 与企业应用。** Nubit、NEAR DA、Verkle 实例、各 Cosmos/Tezos 模块、Besu/Quorum 私密交易及 CBDC 方案均缺具体 BN254 版本或部署凭据。尚未获得可归属到上述证书模式、承诺版本或凭证后端的资金量，不据此对实际损失作金额排序。

## 按新结构补充

核查日期为 2026-12-09。`未核实` 表示尚未证实所列 BN254 路径在主网被使用；`共用组件` 表示由下游验证器承担影响。这两项是研究标签，均不写入 schema 的 status。未知的迁移阶段不代填为 `no-response`。

### EigenLayer middleware

状态：共用组件

已核实 `eigenlayer`、`kind=signing-keys`，EigenDA 依赖其注册公钥和权重核算；每个 AVS 的注册表、快照和消费逻辑须对应。无需 SNARK SRS。注册表的 `no-response` 仅适用于这套密钥；迁移公告与可并行的 ECDSA 分支不能互相代替。升级人和时间锁依具体部署，未核实。[组件记录](../../registry/components/eigenlayer.yaml) · [签名结论](./08-threat-model-indirect-longtail.md) [中间件版本](https://github.com/Layr-Labs/eigenlayer-middleware/releases)

### EigenLayer 多链 CertificateVerifier

状态：未核实

已核实存在 BN254 证书与其他签名分支；未找到能把该分支、目标链、operator set 和近期消费记录同时对应的凭据。 [证书规范](https://github.com/Layr-Labs/eigenlayer-contracts/blob/main/docs/multichain/destination/CertificateVerifier.md)

### EigenDA 可用性证书

状态：共用组件

已核实，使用 `eigenlayer` 签名公钥，`checks=signature`、`proofRole=attestation`，以版本、权重和包含关系认证数据可用性。下游 Celo 与 MegaETH 所消费的证书版本和节点策略须分别取证。此 BLS 环节无 SRS；KZG 见下文。按证书完整性这一结果，单一聚合签名属于 `threshold-signers`，独立性否、事前验签是。验证器地址、升级权限、接纳者与验证发生位置由集成版本决定。[安全集成规范](https://layr-labs.github.io/eigenda/integration/spec/6-secure-integration.html) [安全集成规范](https://layr-labs.github.io/eigenda/integration/spec/6-secure-integration.html)

### Aligned Layer 批验证 AVS

状态：未核实

已核实 2024 审计版本，当前部署门限未知；该配置的生产消费仍未核实。 [审计](https://diligence.security/audits/2024/08/aligned-layer/aligned-layer-audit-2024-08.pdf)

### eOracle EOFeedVerifier

状态：未核实

与 [04 的 eOracle](./04-bridges-interop.md#eoracle-eofeedverifier-v2) 是同一类行情认证，已核实公开版本，生产 feed 的版本与消费者仍未知。 [更新机制](https://dedaub.com/audits/eoracle/eoracle-target-contracts-june-21-2024/) · [曲线与更新版本](https://dedaub.com/audits/eoracle/eoracle-target-contracts-v2-delta-jan-24-2025/)

### Symbiotic Relay Simple verifier

状态：未核实

已核实；已有 BLS12-381 合约审计，逐网迁移未知；该配置的生产消费仍未核实。 [KeyRegistry](https://docs.symbiotic.fi/learn/relay/dev-workflow) · [Settlement](https://docs.symbiotic.fi/learn/relay/settlement) · [审计列表](https://docs.symbiotic.fi/get-started/resources/security)

### Espresso HotShot StakeTable

状态：共用组件

已核实，共识密钥登记在 Ethereum StakeTable `0xCeF474D372B5b09dEfe2aF187bf17338Dc704451`。验证共识签名发生在共识客户端；向 Ethereum 登记密钥并不会逐条验证共识投票。BN254 BLS、轻客户端 Schnorr 签名及 L1 TurboPLONK 有三种不同用途。消费验证器及治理见 [04](./04-bridges-interop.md#espresso-hotshot-轻客户端)。[主网部署](https://docs.espressosys.com/network/network/networks.html) · [升级与启用记录](https://docs.espressosys.com/network/network/changelog.html) [合约接口](https://espresso-network.docs.espressosys.com/contracts/src/StakeTable.sol/contract.StakeTable.html) · [网络列表](https://docs.espressosys.com/network/network/networks.html)

### SKALE libBLS、共识与跨链消息

状态：共用组件

已核实生产网络使用按链 DKG 的 BLS 密钥，消息代理和共识各自消费组认证，无可信设置。跨链实例需将源链、当期组密钥与目的地消息代理相连；本次没有锁定单个生产消息和对应消费权限，无法把链组当作一个资金验证器。[IMA 实现](https://github.com/skalenetwork/IMA) [libBLS](https://github.com/skalenetwork/libBLS) · [验证者说明](https://www.skale.space/blog/the-skale-network-validator-faq)

### Hubble BLS 交易聚合

状态：未核实

已核实旧 BLS.sol 和仓库归档，未确认对应主网托管地址；截至 2026-12-09 实际剩余 ETH/ERC-20 余额未知，不能据归档状态填写 legacy 或零余额。 [BLS.sol](https://github.com/thehubbleproject/hubble-contracts/blob/master/contracts/libs/BLS.sol)

### ERC-4337 BLSAccount

状态：未核实

已核实样例聚合器的域参数；生产用户数未知；该配置的生产消费仍未核实。 [聚合器](https://github.com/eth-infinitism/account-abstraction-samples/blob/master/contracts/bls/BLSSignatureAggregator.sol)

### Othentic AttestationCenter / OBLS

状态：未核实

已核实公开实现，采用的 AVS 实例与余额未知；该配置的生产消费仍未核实。 [项目仓库](https://github.com/Othentic-Labs/core-contracts) · [审计](https://dedaub.com/audits/othentic/othentic-september-23-2024/)

### AltLayer MACH M2

状态：未核实

已核实 BLS 工作流及 legacy 代码的 BN254 公钥注册；现行部署 quorum 与运行状态未核实；该配置的生产消费仍未核实。 [历史注册代码](https://github.com/alt-research2/mach-avs/blob/HEAD/legacy/operator/registration.go) · [MACH AVS](https://github.com/alt-research2/mach-avs)

### Brevis coChain OP 模式

状态：未核实

已核实业务语义；签名分支的 BN254 实现与应用选择未核实；该配置的生产消费仍未核实。 [接口](https://coprocessor-docs.brevis.network/developer-guide/brevis-app-workflow/cochain-mode.html) · [设计](https://coprocessor-docs.brevis.network/developer-guide/introduction/brevis-cochain.html)

### drand evmnet

状态：live

- 已核实，`randomness` / `downstream-apps`，失去未来轮次不可预测性。金额未知（2026-12-09），网络返回值不列示消费方资产。该日实际返回轮次 23,102,873；固定轮次证据不证明每个使用方做了验签。[轮次](https://api.drand.sh/04f1e9062b8a81f848fded9c12306733282b2727ecced50032187751166ec8c3/public/23102873)
- 已核实，`offchain-software`、`signature`、`proofRole=attestation`。由节点以同一组公钥生成每轮唯一签名，发布端没有 EVM 合约地址；用户合约另核。`submitter=operator` 只指生成 beacon，外部可自由转发。 [网络配置](https://api.drand.sh/04f1e9062b8a81f848fded9c12306733282b2727ecced50032187751166ec8c3/info) · [规范](https://docs.drand.love/docs/specification/)
- 对该 beacon 的不可预测性初判 `direct`。DKG 门限身份与 BN254 密钥属于同一假设（`threshold-signers`：独立性否，生成前门限是）；客户端重验同一结果（`offchain-recheck`：独立性否，使用前可以做）。强制混入独立熵源的具体应用未核实。[规范](https://docs.drand.love/docs/specification/)
- 已核实门限 BLS，无 SNARK 设置；evmnet 与 quicknet 有独立配置。未核实本信标的升级人、延迟、紧急替换、迁移阶段及 Gelato/Filecoin 具体消费实例。[网络文档](https://docs.drand.love/developer/) [网络参数](https://docs.drand.love/developer/) · [规范](https://docs.drand.love/docs/specification/)

### Keep / Threshold 随机信标

状态：未核实

已核实历史 alt_bn128 设计及 v1 合约迁库；各代当前组配置未知；该配置的生产消费仍未核实。 [黄皮书](https://github.com/keep-network/random-beacon-yellowpaper) · [当前仓库](https://github.com/threshold-network/keep-core)

### ARPA Randcast

状态：live

- 已核实，Ethereum Adapter `0x4363154E1eC107F81239A4F0b1CB3AB5161129Ca` 在 24,073,210 返回成功的随机数回调，26,443,909 有主网订阅充值，26,586,895 更新所有者。后两项证实该部署仍有账户操作；最近一次成功履约能查到前述记录。损失为随机数的不可预测性，`randomness` / `downstream-apps`；截至 2026-12-09 未知下游应用资产金额。 [成功回调](https://etherscan.io/tx/0xb31597ecdd82db0044ccd4df61606c8efd6f25c12bf7dffb5df4428c4e3f7ce7) · [订阅](https://etherscan.io/tx/0x4de7261843d2f9f77b768bfc1c342c27304ca9aa62e5e5ad2cdfe1e39738dcc1) · [变更](https://etherscan.io/tx/0x1ac3094b69e304ae2e2cfb0347812ce5c28b828896716273f1bc34277008e907)
- 已核实 `evm-contract`、`signature`、`proofRole=attestation`。合约检查请求承诺、组签名和参与者签名，`_verifySignature` 限制调用者属于组内 committers，故 `submitter=allowlist`。提交许可独立于 BN254，在回调前生效；对提前计算既定随机结果的风险没有事前阻断作用。初判 `direct`，限定于种子已确定后的不可预测性，实际获利条件视下游规则。 [Adapter](https://github.com/ARPA-Network/BLS-TSS-Network/blob/1d3d9ba14570bf52ec57dabc356c153d9bb47782/contracts/src/Adapter.sol)
- 已核实 `upgradeable`，UUPS 授权受 onlyOwner 检查。实际治理时延、紧急绕行及迁移阶段未知。门限 BLS 使用组密钥，无 SNARK 设置；官列 Ethereum 默认最小门限 3，不能替代各组实况。消费者须逐回调确认。 [生产网络](https://docs.arpanetwork.io/randcast/supported-networks-and-parameters) · [源码](https://github.com/ARPA-Network/BLS-TSS-Network/blob/1d3d9ba14570bf52ec57dabc356c153d9bb47782/contracts/src/Adapter.sol)

### Randamu / dcipher Blocklock

状态：未核实

已核实实现；原组织于 2026 年 7 月归档，仍运行的服务与部署清单未知；该配置的生产消费仍未核实。 [agent](https://github.com/randa-mu/blocklock-agent) · [协议](https://github.com/randa-mu/dcipher) · [归档说明](https://github.com/randa-mu)

### Gelato VRF

状态：未核实

已核实 drand 集成；未核实采用 evmnet，故不计为已确认 BN254 下游；该配置的生产消费仍未核实。 [集成文档](https://docs.arbitrum.io/third-party-docs/Gelato/gelato-vrf) · [示例](https://github.com/gelatodigital/how-tos-9-10-vrf-jump-start)

### EigenDA 数据编码 / chunk opening

状态：共用组件

已核实，`checks=kzg-commitment`，客户端通过打开证明检查数据分片；与证书所认证的签署者、数据根相区别。EigenDA 的 SRS 文件版本及仪式来源未核实。此项是组件依赖，schema 暂无 KZG 编码器的 ComponentKind 或相应 Usage，应保留研究记录；下游见 Celo、MegaETH。[编码规范](https://layr-labs.github.io/eigenda/protocol/architecture/encoding.html) [编码规范](https://layr-labs.github.io/eigenda/protocol/architecture/encoding.html) · [BN254 实现](https://github.com/Layr-Labs/eigenda) · [参数](https://github.com/Layr-Labs/eigenda-operator-setup/blob/master/mainnet/.env.example)

### Celo L2

状态：live

- 已核实，Celo L2 Ice Cream 后使用 EigenDA v2 / Blazar。`data-availability` / `downstream-apps`，影响节点获取批次历史数据，金额不适用（2026-12-09）。[cLabs 生产回顾](https://forum.celo.org/t/clabs-season-planning-retrospective-july-december-2025/12807)
- 已核实依赖 EigenDA 证书和取回流程。节点侧 `offchain-software`，分片 `checks=kzg-commitment`，证书另查；该 DA 声明 `proofRole=attestation`，节点验证环节没有单个 EVM 地址。证书按版本可能另验签。实际部署的独立开关及 `submitter=unknown`。[cLabs 生产回顾](https://forum.celo.org/t/clabs-season-planning-retrospective-july-december-2025/12807) · [安全集成规范](https://layr-labs.github.io/eigenda/integration/spec/6-secure-integration.html)
- 已核实，保有数据副本时节点可自行派生和执行。副本提供者与 BN254 独立，但是否强制于数据失效前取得完整副本未知；另验同一 KZG opening 属 `offchain-recheck`。数据恢复时序决定影响，等级待定。[安全集成规范](https://layr-labs.github.io/eigenda/integration/spec/6-secure-integration.html)
- 共用 EigenDA 编码 SRS、签名和 DA 节点；具体 transcript、治理者、升级延迟和紧急路径未核实。Ice Cream 为 DA 集成升级，更换 BN254 的迁移阶段未知。[cLabs 生产回顾](https://forum.celo.org/t/clabs-season-planning-retrospective-july-december-2025/12807) · [编码规范](https://layr-labs.github.io/eigenda/protocol/architecture/encoding.html) [cLabs 回顾](https://forum.celo.org/t/clabs-season-planning-retrospective-july-december-2025/12807) · [状态](https://status.celo.org/)

### MegaETH

状态：未核实

已核实项目公开主网 DA 选用 EigenDA；本次未将主网单批次证书、客户端实际检查的 BN254 opening 和是否可回退绑定到一起，组件风险见上两条。 [项目白皮书](https://static.megaeth.com/MiCA%20Crypto-Asset%20White%20Paper%20-%20MEGA%20Token.pdf)

### Mantle

状态：retired

已核实，Arsia 将此处的 DA 路径迁至 Ethereum blobs。仅针对新批次 DA，旧承诺仍关联历史数据；结算另走 SP1，见[结算验证器逐链复核](./01-rollups.md)。旧 DA 接口未见项目托管余额证据。 [Mantle 公告](https://www.prnewswire.com/news-releases/mantle-advances-toward-full-ethereum-zk-rollup-architecture-with-strategic-transition-to-ethereum-blobs-302667817.html) · [主网发行记录](https://github.com/mantle-xyz/networks/releases)

### 0G DA 旧 encoder

状态：testnet

已核实旧测试网客户端及支持 BN254 的 encoder 构建选项；当前主网所用 encoder 未核实。 [编码器构建](https://github.com/0gfoundation/0g-da-encoder/blob/master/Cargo.toml) · [客户端](https://github.com/0gfoundation/0g-da-client)

### IBM Idemix legacy dlog MSP

状态：未核实

已核实可配置实现；实际选择该参数的生产 Fabric 网络未知；该配置的生产消费仍未核实。 [IBM 说明](https://github.com/IBM/idemix)

### SKALE libBLS 阈值加密

状态：未核实

已核实库实现；部署和被加密交易量未知；该配置的生产消费仍未核实。 [库文档](https://github.com/skalenetwork/libBLS)

### Witness Chain

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Automata

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Ava Protocol

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### OpenLayer

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Gasp

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Hyperlane AVS

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Karak

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Supra

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Lit

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Filecoin FVM

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### tlock

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Witnet 桥

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### BNB fast finality

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### SSV/Obol

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Harmony

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Gnosis

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### 旧 Celo L1

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Orbs

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Boba

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Fuse

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Hedera

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Polygon Heimdall

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### bloXroute

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Jito

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Babylon

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### 旧 BLS Wallet

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Chainlink OCR/DON

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Nubit

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### NEAR DA

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Verkle

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Cosmos/Tezos 模块

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### Besu/Quorum 私密交易

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)

### CBDC 方案

状态：未核实

原报告列作线索，所列材料未给出可核对的生产 BN254 验证器与版本。 [原调查的待核线索](#没查清的线索)
