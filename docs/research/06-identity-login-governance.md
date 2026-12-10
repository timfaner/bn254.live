# BN254 在身份、账户登录与治理中的依赖

调研日期为 2026-12-09。核查单位是具体组件和版本。表中「已核实」仅覆盖链接对应的实现或部署；规模与迁移计划若无可核查数据均为未知。

影响最直接的是用证明授权交易或更换账户签名人的系统。Sui zkLogin 和 Aptos Keyless 都保留临时交易签名，但账户与临时公钥的绑定依靠证明；Aptos 主网在本次读取的账本版本还配置了独立的证明复签公钥。下表后果是假定相应 BN254 证明已失去健全性的条件分析。未获得任何一种登录方式的全网余额，也未把所在链的资产总额计作其影响规模。

12 月 6 日，World 团队成员披露正在将 World ID 证明由 Groth16 迁向 ProveKit。尚缺具体链上路由完成切换的证据。12 月 9 日 15:21 UTC 再查 Aptos 主网，账本版本 8,435,492,308 的 Keyless 配置仍含复签公钥，与表内较早快照一致。[World 团队成员原帖](https://x.com/dcbuilder/status/2129690507299434952) · [固定版本的 Aptos 配置](https://api.mainnet.aptoslabs.com/v1/accounts/0x1/resource/0x1::keyless_account::Configuration?ledger_version=8435492308)

## (a) 真人证明、身份与抗女巫

下列各表共用约定：规模未单列数字即未知；状态写明实现、服务或历史应用的证据层级；可信设置、第二道防线和迁移计划未见公开材料时记为未知。根的时效、nullifier 去重、签发者白名单只约束各自的公开输入，不能独立证明隐藏身份。

| 项目 / 组件 | 用法、所在链及验证位置 | 证明系统 / 设置 | 健全性失效影响与其他约束 | 状态、可信度与证据 |
|---|---|---|---|---|
| World ID 旧版 SemaphoreVerifier | 链上证明验证；Ethereum 及状态根桥接网络 Polygon PoS、OP、Base | Groth16 BN254；v4 另有注册表与 OPRF | 独一性门槛失真。实际消费者包括 WLD 领取和 World Chain 真人优先区块空间、gas 补贴；领取周期自 2026-06-01 停止新建或续期 | 旧路径已核实；各消费者版本及逐笔核销未知。[桥接规范](https://github.com/worldcoin/world-id-state-bridge) · [WLD 公告](https://support.world.org/hc/en-us/articles/30969185598739-Updates-to-the-Airdrop-Program) · [World Chain](https://world.org/blog/announcements/introducing-world-chain) |
| Semaphore v4 | 链上证明验证；EVM 合约，亦有链下验证 | Groth16、Poseidon、Baby Jubjub 身份密钥；2024-07-13 完成多方仪式，超过 400 人参与 | 群组成员资格失真；应用检查合法根与已用 nullifier | 已核实。官方收录 Bandada、Interep、Zupass、ZkDemocracy；实例各自选择版本。[规范](https://docs.semaphore.pse.dev/) · [合约](https://docs.semaphore.pse.dev/technical-reference/contracts) · [应用目录](https://semaphore.pse.dev/projects) |
| Privado ID / Polygon ID | 链上证明验证；Polygon 等 EVM 的查询及状态合约 | Groth16；签名凭证可用 Baby Jubjub；另有 Merkle inclusion 凭证 | 身份查询或资格判断失真；请求方仍可固定签发者、检查状态根与吊销时效 | 部署与签发流程已核实。[合约及部署](https://github.com/PrivadoID/contracts) · [签发方法](https://docs.privado.id/docs/issuer/cred-issue-methods/) |
| Anon Aadhaar | 链上证明验证 / 链下验证；EVM 或 SDK | Groth16；官方有 zkey，生产仪式出处未核 | 身份属性或资格失真；调用方检查 UIDAI 公钥和应用的 nullifier 域 | 实现已核实；逐部署规模未知。[电路](https://github.com/anon-aadhaar/anon-aadhaar) · [验证接口](https://github.com/anon-aadhaar/anon-aadhaar-documentation/blob/main/docs/quick-setup.md) |
| Galactica zkKYC | 链上证明验证；Galactica 的验证及 SBT 合约设计 | 技术规范示例明确标注 Groth16 / bn128 | 可以错误签发验证结果；守护者集合、凭证根、时间与绑定地址有独立的策略约束 | 规范已核实，主网版本未核。[技术规范](https://galactica.com/zkkyc_tech_specification.pdf) |
| Sismo Hydra-S1 | 链上证明验证 / 链下验证；历史 EVM attester 和 JS 验证器 | Circom/snarkjs、电路专属 zkey；仓库记录 2022 年设置更新 | 受认可群组的所有权或数值资格失真；外部群组根由应用选定 | 历史实现已核实，当前服务和退出状态未知。[电路与验证器](https://github.com/sismo-core/hydra-s1-zkps) |
| Zupass 的 ZK EdDSA Event Ticket PCD | 链下验证；票务、网站、Telegram 后端 | Groth16 票据持有证明、EdDSA；其他 PCD 各用其算法 | 使用该 PCD 的持票人门槛失真；应用仍检查活动和允许的签发公钥 | Zuzalu、Devconnect、Devcon 使用证据已核实。[SDK](https://docs.pcd.team/) · [服务端](https://github.com/proofcarryingdata/zupass/blob/main/apps/passport-server/src/services/telegramService.ts) |
| Self / OpenPassport | 链上证明验证；EVM 验证 hub，Celo 具体版本待核 | Groth16 护照注册与选择性披露电路；TEE prover 是可选计算路径 | 护照属性或年龄验证失真；受信签发证书集合和应用策略独立管理 | 实现已核实，主网各电路的 VK 与 SRS 未逐一比对。[主仓库](https://github.com/selfxyz/self) · [证明服务](https://github.com/selfxyz/tee-prover-server) |
| Rarimo / RariMe 护照与 Freedom Tool | 链上证明验证；Rarimo 链 7368 的选举与护照查询验证合约 | 护照 Circom 电路；具体部署所用曲线与仪式未核实 | 护照持有人或选举资格失真；合约另核对公开信号、活动配置 | 官方列出部署，曲线级归属未核实。[电路](https://github.com/rarimo/passport-zk-circuits) · [部署](https://docs.rarimo.com/freedom-tool/smart-contracts-reference/) |
| ZKPassport | 链上证明验证 / 链下验证；EVM 合约及 SDK | Noir 电路；未逐版本确认生产包装器、曲线和 SRS | 条件性影响是证件属性的可信度；SDK 从登记合约读取根 | 电路与 API 已核实，BN254 部署映射未核实。[电路](https://github.com/zkpassport/circuits) · [API](https://docs.zkpassport.id/api) |

## (b) 钱包登录、交易授权与恢复

| 项目 / 组件 | 用法、所在链及验证位置 | 证明系统 / 设置 | 健全性失效影响与其他约束 | 状态、可信度与证据 |
|---|---|---|---|---|
| Sui zkLogin | 协议原生验证；Sui 验证节点处理交易认证 | Groth16 BN254；PPoT #0081 加电路专属仪式，2023-09 有 111 次贡献 | 账户与临时公钥的绑定失去保证，可影响账户交易授权。交易签名、有效 epoch、受信 JWK 和发送地址检查仍生效；原用户的 OAuth JWT 签名与 salt 的知识在证明内部验证。还需区分公开地址与地址哈希所承诺的输入，不能从地址总数推断受影响账户。独立多签按其阈值另计 | 主网实现已核实。[技术与仪式](https://docs.sui.io/sui-stack/zklogin-integration/zklogin) · [BN254 实现](https://github.com/MystenLabs/fastcrypto/blob/main/fastcrypto-zkp/src/bn254/zk_login_api.rs) |
| Enoki 管理的 zkLogin 钱包 | 协议原生验证；Sui，Enoki 向应用提供 salt、证明及钱包接口 | 沿用 Sui zkLogin 的 Groth16 与参数 | 与上行共用账户绑定；赞助 gas 与交易授权各自检查。应用选择 OAuth 提供方 | 官方接入已核实。与 Sui 重合，不单列影响额。[钱包文档](https://docs.sui.io/onchain-finance/asset-custody/wallets) |
| Aptos Keyless / Federated Keyless | 协议原生验证；Aptos 验证节点；联邦模式允许不同 JWK 管理 | Groth16 BN254；首次活动 140 余人，随后改进电路、再次举行仪式 | 证明连接身份承诺、临时公钥及 OIDC 签名。外层仍验证临时签名、到期时间；配置了 training wheels 时还要验证覆盖证明及公开输入的 Ed25519 复签。2026-12-09 实读主网账本版本 **8434851884**，`training_wheels_pubkey.vec` 非空，应计入当日防线。仅凭公开地址不能假定所有 Keyless 公钥输入均已公开 | 已核实。配置可治理更新；未取得按认证类型拆分的用户数或总余额。[原生验证代码](https://github.com/aptos-labs/aptos-core/blob/main/aptos-move/aptos-keyless-validation/src/lib.rs) · [主网配置](https://api.mainnet.aptoslabs.com/v1/accounts/0x1/resource/0x1%3A%3Akeyless_account%3A%3AConfiguration?ledger_version=8434851884) · [仪式](https://aptos.guide/build/guides/aptos-keyless/other) |
| Petra Web | 协议原生验证；Aptos 社交登录钱包 | Aptos Keyless，同上 | 应用继承链的交易授权与复签机制；传统 Petra 的其他密钥类型单独计算 | 官方产品已核实，余额与用户未知。[生态目录](https://aptosnetwork.com/ecosystem/directory/petra-web) · [授权流程](https://aptos.dev/build/guides/aptos-keyless/how-keyless-works) |
| ZK Email / Email Wallet | 链上证明验证；Ethereum 体系合约钱包 | DKIM 电路加 snarkjs/Groth16；该部署仪式未知 | 合约可能接受未经对应邮箱发出的命令；作用范围取决于钱包安装的扩展、合约公钥登记表、nullifier 与命令模板 | 已核实至实现；运行实例和资金未知。[钱包](https://docs.zk.email/email-wallet/) · [实现](https://github.com/zkemail/email-wallet) · [验证组件](https://docs.zk.email/email-tx-builder/quickstart) |
| ZK Email Recovery / Safe 专用与通用模块 | 链上证明验证；EVM 合约，需账户启用模块 | EmailAuth / Groth16，电路内验证 DKIM；实际 VK 与部署有关 | 邮件守护人批准的真实性失去保证，可影响所有者恢复。多个邮件守护人若共用证明器则共享依赖；合约单独执行已配置的门槛和等待期 | 实现已核实，启用账户数、实际延迟及金额未知。[架构与流程](https://docs.zk.email/account-recovery/) · [EmailAuth](https://docs.zk.email/email-tx-builder/quickstart) |
| Clave 的 ZK Email 可选恢复模块 | 链上证明验证；EVM 智能账户 | 沿用 EmailAuth，实例的仪式及启用情况未知 | 影响启用邮件恢复的账户；等待期和其他授权模块取决于配置。日常 passkey 签名与恢复授权分开 | 官方声明 Clave 与 Safe 有主网版；Soul 和 Rhinestone 在同一说明中为探索集成。[项目说明](https://github.com/zkemail) · [恢复流程](https://zk.email/blog/account-recovery) |
| ZK Email / ZK-JWT | 链上证明验证；Solidity 验证 Google JWT | Circom 电路；部署级曲线和设置未核 | 条件性影响是接受错误登录或操作授权；范围取决于接入合约 | 官方标注为未审计演示，未核实生产使用。[演示与代码](https://github.com/zkemail/zk-jwt) |

## (c) 投票、治理与公共物品资助

| 项目 / 组件 | 用法、所在链及验证位置 | 证明系统 / 设置 | 健全性失效影响与其他约束 | 状态、可信度与证据 |
|---|---|---|---|---|
| MACI v2 消息处理与计票 | 链上证明验证；EVM 合约 | Groth16/Circom；v2 小批量设置已有公开 zkey，大批量应单核；不同版本参数不通用 | 提交的消息处理与计票结果可能失真；注册门槛、协调者权限和阶段时间由各轮合约约束。实际可接受的后果是错误结果，不能直接等同于无限投票 | v2 实现和仪式已核实；实际活跃轮数未知。[参数与适用范围](https://maci.pse.dev/docs/v2.x/security/trusted-setup) |
| clr.fund 二次方资助 | 链上证明验证；各轮 EVM 合约 | MACI Groth16；各轮电路和设置自定 | 配捐分配可能偏离真实投票；一轮的可分配资金限于预算和领取规则 | EF 确认历史轮采用 MACI，也记录了 Road to Devcon 配捐；未逐轮比对部署。[历史轮](https://blog.ethereum.org/2020/12/09/ef-supported-teams-research-and-development-update-2020-pt-2) · [2024 年资助公告](https://blog.ethereum.org/2024/08/30/esp-allocation-q224) |
| Vocdoni DAVINCI BallotProof | 递归或聚合内部；客户端产生选票证明，节点校验或聚合；EVM 登记 | Circom 与 gnark 的 BN254 选票组件；其他曲线、链上最终包装器与选票证明分层 | 选票格式、加密内容和有效性约束失去保证；登记册、选举参数、选票上限、委员会解密有独立职责 | 已核实选票电路；具体选举版本未知。[选票电路](https://github.com/vocdoni/davinci-circom) · [SDK](https://github.com/vocdoni/davinci-sdk) · [委员会](https://github.com/vocdoni/davinci-dkg) |
| ZkDemocracy | 链上证明验证；Semaphore 应用，具体投票部署链未核 | 继承相应 Semaphore 版本的成员证明与设置 | 匿名投票的成员门槛失真；资格根、投票主题、结果执行由使用方管理 | 官方项目目录已核实，主网、版本与使用量未知。[Semaphore 项目目录](https://semaphore.pse.dev/projects) |

## (d) 证明性声明、合规、储备证明、游戏

| 项目 / 组件 | 用法、所在链及验证位置 | 证明系统 / 设置 | 健全性失效影响与其他约束 | 状态、可信度与证据 |
|---|---|---|---|---|
| Binance zkMerkle Proof of Solvency | 链下验证；公布批量证明后由外部运行验证工具 | gnark Groth16 over BN254、Poseidon；具体 SRS 的生成与对应快照未核 | 负债、资产约束及批次汇总可能得到误导性认证；个人 Merkle 包含证明和公开钱包控制权可单独检查。此验证器没有交易所提款权限 | 官方实现已核实，未逐次检查公布的报告及资产范围。[代码与算法说明](https://github.com/binance/zkmerkle-proof-of-solvency) |
| ZKProofport / Coinbase KYC 与 Country | 链上证明验证；项目列举 Base 主网和 Ethereum Sepolia 等实例 | Noir/UltraHonk；具体生产 SRS 未核 | 使用包装证明的应用可能接受错误的 KYC 属性；应用仍须核查电路和预期声明。与 Coinbase 签发底层声明分开统计 | 官方部署声明已核实，未复核对应链字节码。[项目与部署](https://github.com/zkproofport) |
| Dark Forest 历史版 v0.3 | 链上证明验证；EVM 游戏 | snarkjs 历史 Groth 电路、Solidity verifier；脚本提供开发设置，公开仪式对应关系未知 | 游戏位置或行动有效性可能失真；合约仍限制游戏状态与允许操作 | 历史构建已核实，当前活动轮与用户未知。[固定版本构建](https://github.com/darkforest-eth/darkforest-v0.3/blob/master/circuits/init/compile.sh) |
| UniRep | 链上证明验证；EVM 的匿名声誉、状态转移 | ZK 电路生成用户数据或声誉证明，版本到 BN254 VK / 仪式的对应未核 | 条件性影响是应用接受错误声誉或状态；应用决定受信 attester、epoch 与阈值 | 官方实现已核实，具体部署曲线未核实。[官方组织](https://github.com/unirep) · [历史实现](https://github.com/privacy-ethereum/UniRep) |

## 确认不使用 BN254

此处的排除范围限于明确指认的验证环节。

- **OKX zk-STARK PoR v2** 的公开负债证明用透明 zk-STARK；可下载本地验证，资产端另查地址余额。[验证说明](https://www.okx.com/en-gb/help/zero-knowledge-proofs-what-are-zk-starks-and-how-do-they-work-v2)
- **Bybit 2026-12-01 储备证明报告的负债纳入检查**采用 Merkle 根及路径，由审计方复算；报告另列钱包所有权证明。[审计报告](https://www.bybit.com/common-static/cht-static/por/Bybit_PoR_Audit_2026_Dec_1.pdf) · [验证器](https://github.com/bybit-exchange/merkle-proof)
- **Web3Auth MPC Core Kit 的交易签名**用门限签名分片；OAuth 登录可参与取得签名份额，未采用 Sui/Aptos 型链上 Groth16 登录认证。[官方架构](https://web3auth.io/mpc.html)
- **EAS 默认委托声明**检查 EIP-712 授权；自定义 resolver 可另行验证任意证明，应按具体 schema 单列。[EAS 合约](https://github.com/ethereum-attestation-service/eas-contracts) · [委托声明](https://github.com/ethereum-attestation-service/eas-docs-site/blob/main/docs/core--concepts/delegated-attestations.md)
- **Reclaim 的 NEAR 示例合约**核对 ECDSA witness 签名。网站取证阶段与其他链上的自定义证明适配器仍需分别核查。[NEAR 验证实现](https://github.com/reclaimprotocol/near-sdk-onchain-integration) · [声明生成](https://github.com/reclaimprotocol/attestor-core/blob/main/docs/claim-creation.md)

## 没查清的线索

- **World ID 版本和消费者**。v4 把注册表、多种授权密钥和分布式 OPRF 纳入协议；尚未把每个资助、投票及 Mini App 的合约、版本和当前领取额度对应起来。World ID 用户数不能充当某个消费者合约的活跃人数。[v4 规格](https://github.com/worldcoin/world-id-protocol/blob/main/docs/world-id-4-specs/README.md)
- **Sui、Aptos 与其他登录**。未找到以钱包认证方式拆分、附带日期的总余额或可靠人数。Aptos 独立复签的运营策略、覆盖哪些证明服务及未来变更未知。Soul Wallet、Rhinestone、Sei、Initia、Solana 登录方案及 Lit、Privy、Dynamic 要逐版本识别恢复和交易路径，不能按「社交登录」推断曲线。
- **身份与合规**。Human Passport 的政府证件 stamp 明确使用 ZK；Billions、Humanity Protocol、Proof of Humanity v2、BrightID、Anima、zkMe、Quadrata、Nym、Predicate、Keyring、Prividium 的生产验证器与 VK 对应关系未确定。Sismo 的具体停服日期、Self/ZKPassport 各线路的 SRS 和当前用量亦未知。[Human Passport](https://support.passport.human.tech/stamps/how-to-verify/government-id-stamp) · [Billions 实现目录](https://github.com/BillionsNetwork)
- **治理与声明**。Snapshot 原 shielded voting 的延迟解密、Permanent Shielded Voting 提案的门限 ElGamal 与 ZK 是不同方案，后者曲线和实际部署未核。未核实 Gitcoin 各轮、Nouns、Aztec、Cicada、Stealthdrop、Tally 的具体活动是否由 BN254 合约裁决。[原方案](https://shutter.network/shielded-voting/) · [新方案](https://blog.shutter.network/permanent-shielded-voting-is-coming-to-snapshot/)
- **其他上层应用**。Verax、Sign Protocol、Primus、Opacity、zkPass、Farcaster、Lens、DePIN 的 claim 必须能指向具体电路、验证器或签名流程才能确认。Privacy Pools 的 ASP 资格、底层提款电路属于不同组件，后者由隐私协议领域另行覆盖。

## 按新结构补充

核查日期为 2026-12-09。状态行中的「未核实」标记生产证据不足，「共用组件」标记调用方或公共能力，两者均不写入注册表的 status。「未知」表示所列来源不足以填写该字段。

### World ID v3 与 v4
状态：live

- 已核实。loss.kind 为 `identity`，owner 为 `downstream-apps`。World ID 提供独一性判断。领取、投票和补贴各有独立账本，可归属金额未知。已有 WLD 计划变更，不能用发行额估值。[计划变更](https://support.world.org/hc/en-us/articles/30969185598739-Updates-to-the-Airdrop-Program)

- 已核实。`evm-contract / proof / sole-gate` 仅针对协议的成员声明。World Chain v3 router 为 `0x17B354dD2595411ff79041f930e491A4Df39A278`，v4 proxy 为 `0x00000000009E00F9FE82CfeeBB4556686da094d7`。主网成功交易分别位于 **38,756,751** 与 **38,756,598**。v3 的内部调用另见配对预编译。Ethereum v3 router 为 `0x163b09b4fe21177c455d850bd815b6d583732432`，另有 Base、OP、Polygon 官方部署，未用 World Chain 的交易替这些链确认近期流量。[官方地址](https://docs.world.org/world-id/idkit/onchain-verification) · [v3 回执](https://worldscan.org/tx/0x727285639b9ea90c8b231312357c16e9e87eba7e1f70b9dbfdd69198d6334622) · [v4 回执](https://worldscan.org/tx/0x6e75ce22128c562acd4ca570109ca91b9eb849f614d34f437748b54d792c836c)

- 已核实。`anyone` 适用于 v3 verifyProof 与 v4 verify 的公开验证接口。根和作用域检查在返回前生效，只限定输入，无法独立证明请求者的成员资格。初评 `direct`，消费者另行实施的人工审批须按应用评估。[v3 函数](https://github.com/worldcoin/world-id-contracts/blob/f959f725c3ee2dec1ed24944d5b9593b68c7b8a4/src/WorldIDRouterImplV1.sol#L342) · [v4 函数](https://github.com/worldcoin/world-id-protocol/blob/cea137fb6fdf81ac94ceaf99f591ddbf3c3328da/contracts/src/core/WorldIDVerifier.sol#L98)

- 已核实。代理 `upgradeable`，v3 升级授权及 v4 更换验证器均受 owner 约束；未核实最终 owner 的治理延迟与紧急通道。注册表 submitter / upgradeability 两项可由 unknown 更新。[v3 授权](https://github.com/worldcoin/world-id-contracts/blob/f959f725c3ee2dec1ed24944d5b9593b68c7b8a4/src/abstract/WorldIDImpl.sol#L71) · [v4 授权](https://github.com/worldcoin/world-id-protocol/blob/cea137fb6fdf81ac94ceaf99f591ddbf3c3328da/contracts/src/core/WorldIDVerifier.sol#L278)

- 已核实至团队成员表态，迁移取 `acknowledged`。v3、v4 的实际调用均不足以确认 ProveKit 已接管；生产 VK 与各自 Groth16 仪式的逐版映射未知。World Chain 应用共享相应版本接口，不能按应用重复计数。[成员原帖](https://x.com/dcbuilder/status/2129690507299434952) · [协议规格](https://github.com/worldcoin/world-id-protocol/tree/main/docs/world-id-4-specs) [桥接规范](https://github.com/worldcoin/world-id-state-bridge) · [WLD 公告](https://support.world.org/hc/en-us/articles/30969185598739-Updates-to-the-Airdrop-Program) · [World Chain](https://world.org/blog/announcements/introducing-world-chain)

### Semaphore v4
状态：未核实

已核实 Semaphore v4 合约、仪式及采用者目录。v4.13 Ethereum 与 Base 的 Semaphore 地址均为 `0x697c80d1F2654e88d52B16154929EB976568DB04`。[v4.13 地址表](https://github.com/semaphore-protocol/semaphore/blob/v4.13.0/packages/utils/src/networks/deployed-contracts.json)；未核实活动应用所调用的具体 v4 主网 VK 和近期回执。 [规范](https://docs.semaphore.pse.dev/) · [合约](https://docs.semaphore.pse.dev/technical-reference/contracts) · [应用目录](https://semaphore.pse.dev/projects)

### Privado ID / Polygon ID
状态：未核实

已核实 Privado ID 公布 Polygon PoS State 合约 `0x624ce98D2d27b20b8f8d521723Df8fC4db71D79D` 和凭证签发方案；未核实具体验证请求到主网验证键的对应。 [合约及部署](https://github.com/PrivadoID/contracts) · [签发方法](https://docs.privado.id/docs/issuer/cred-issue-methods/)

### Anon Aadhaar
状态：未核实

已核实 Anon Aadhaar SDK、合约和 zkey；未核实接受凭证的具体生产合约。 [电路](https://github.com/anon-aadhaar/anon-aadhaar) · [验证接口](https://github.com/anon-aadhaar/anon-aadhaar-documentation/blob/main/docs/quick-setup.md)

### Galactica zkKYC
状态：未核实

已核实技术规范的 Groth16 示例；未核实生产 SBT 是否执行相同的验证程序。 [技术规范](https://galactica.com/zkkyc_tech_specification.pdf)

### Sismo Hydra-S1
状态：未核实

已核实历史 Hydra-S1 电路及设置更新；未核实当前生产 attester、停用时间或在管资产。 [电路与验证器](https://github.com/sismo-core/hydra-s1-zkps)

### Zupass 的 ZK EdDSA Event Ticket PCD
状态：未核实

已核实历史活动使用票据 PCD，运行于 offchain-software，未核实 2026-12-09 仍活跃的同版验票服务。签发公钥白名单只限制签发方，无法独立认证该持票人。 [SDK](https://docs.pcd.team/) · [服务端](https://github.com/proofcarryingdata/zupass/blob/main/apps/passport-server/src/services/telegramService.ts)

### Rarimo / RariMe 护照与 Freedom Tool
状态：未核实

已核实 Rarimo 公布部署；生产合约与 BN254 VK 的对应关系未核实。 [电路](https://github.com/rarimo/passport-zk-circuits) · [部署](https://docs.rarimo.com/freedom-tool/smart-contracts-reference/)

### ZKPassport
状态：未核实

已核实 Noir 电路与 API；未核实实际接入应用的外层曲线和 VK。 [电路](https://github.com/zkpassport/circuits) · [API](https://docs.zkpassport.id/api)

### ZK Email / Email Wallet
状态：未核实

已核实钱包及邮件证明实现；未核实当前运行的安装实例和生产交易。 [钱包](https://docs.zk.email/email-wallet/) · [实现](https://github.com/zkemail/email-wallet) · [验证组件](https://docs.zk.email/email-tx-builder/quickstart)

### ZK Email Recovery / Safe 专用与通用模块
状态：未核实

已核实恢复合约及 EmailAuth 集成；未核实生产中已启用恢复的具体账户和恢复交易。 [架构与流程](https://docs.zk.email/account-recovery/) · [EmailAuth](https://docs.zk.email/email-tx-builder/quickstart)

### Clave 的 ZK Email 可选恢复模块
状态：未核实

已核实项目说明称 Clave 集成已上主网；缺该版本模块获账户启用并实际验证邮件的回执。 [项目说明](https://github.com/zkemail) · [恢复流程](https://zk.email/blog/account-recovery)

### ZK Email / ZK-JWT
状态：未核实

已核实维护方将该 JWT 工程标为演示；未核实主网采用。 [演示与代码](https://github.com/zkemail/zk-jwt)

### MACI v2 消息处理与计票
状态：未核实

已核实 v2 的 Groth16 仪式与参数规格；缺可归属到 v2 的主网计票回执。 [参数与适用范围](https://maci.pse.dev/docs/v2.x/security/trusted-setup)

### clr.fund 二次方资助
状态：未核实

已核实历史 clr.fund 使用 MACI。未找到可指认的当前轮次或可盘点余款的结算地址；历史资助额不能作为余额。 [历史轮](https://blog.ethereum.org/2020/12/09/ef-supported-teams-research-and-development-update-2020-pt-2) · [2024 年资助公告](https://blog.ethereum.org/2024/08/30/esp-allocation-q224)

### Vocdoni DAVINCI BallotProof
状态：未核实

已核实选票电路实现；未核实哪场生产选举使用该版本及最终验证位置。 [选票电路](https://github.com/vocdoni/davinci-circom) · [SDK](https://github.com/vocdoni/davinci-sdk) · [委员会](https://github.com/vocdoni/davinci-dkg)

### ZkDemocracy
状态：未核实

已核实 Semaphore 目录收录该集成；缺主网上可归属的投票轮及版本。 [Semaphore 项目目录](https://semaphore.pse.dev/projects)

### ZKProofport / Coinbase KYC 与 Country
状态：未核实

已核实项目公布 Base 等地址；缺实际 KYC / Country 线路的主网验证回执。 [项目与部署](https://github.com/zkproofport)

### Dark Forest 历史版 v0.3
状态：未核实

已核实历史构建；未核实 v0.3 当前在用或有遗留余额的具体合约。 [固定版本构建](https://github.com/darkforest-eth/darkforest-v0.3/blob/master/circuits/init/compile.sh)

### UniRep
状态：未核实

已核实实现与历史组织仓库；未核实活跃部署所选电路和 VK。 [官方组织](https://github.com/unirep) · [历史实现](https://github.com/privacy-ethereum/UniRep)

### Self / OpenPassport
状态：live

- 已核实 Celo IdentityVerificationHub `0xe57F4773bd9c9d8b6Cd70431117d353298B9f5BF`。成功交易在块 **84,922,261** 执行 registerCommitment，内部调用抵达配对预编译 0x08。它证明注册路径有真实使用，不能推广到每条披露电路。[地址表](https://docs.self.xyz/docs/self-pass/contracts/deployed-contracts/) · [回执](https://celo.blockscout.com/tx/0x69ed91075de5acbaefb9a9f3d543d8a4e169c1ce47d59980b748b2167d4340d2) · [内部调用](https://celo.blockscout.com/api/v2/transactions/0x69ed91075de5acbaefb9a9f3d543d8a4e169c1ce47d59980b748b2167d4340d2/internal-transactions)

- 已核实 `attestation / downstream-apps`，`evm-contract / proof / attestation`，针对证件注册声明；金额未知，证明参数没有资金计量。初评 `direct` 限该声明。受信证书根独立维护且在注册时检查，单凭根不能重新认证同一持证人的证件。TEE 负责生成证明，未核实有独立的事前人审。

- 未核实。submitter 为 `unknown`，单一发送方不足以判断准入权限。回执含 delegatecall，但升级主体、延迟、紧急通道尚未知。未找到已发布的换曲线阶段；Groth16 各注册电路使用的仪式、下游各应用依赖量未知。 [主仓库](https://github.com/selfxyz/self) · [证明服务](https://github.com/selfxyz/tee-prover-server)

### Sui zkLogin
状态：live

- 已核实 `account-control / user-accounts`。Sui 验证节点在交易生效前检查认证器，`chain-native / proof / all-of`，无合约地址。`anyone` 可广播带合格认证器的交易。链未在此接口按认证方式列出余额，2026-12-09 可归属额未知。

- 初评 `direct` 限单一 zkLogin 认证。临时交易签名在执行前独立检查，但临时公钥和既有账户之间的关联由同一证明建立。有效 epoch 只约束时间。另加的账户多签需按实例判断，未核实统一延迟或暂停权。

- 已核实 Groth16、PPoT #0081 与 111 次贡献的电路专属仪式。Enoki 钱包继承本条。协议规则随节点升级，原生路径没有应用代理；谁能紧急停用、升级延迟未知。迁移取 `acknowledged`：12 月 9 日团队点名 zkLogin 正在增加安全层，未公布 Groth16 新验证程序或切换高度。已上线的 ML-DSA-65 是账户签名选项。[zkLogin 路线图](https://www.sui.io/post-quantum) · [主网公告](https://www.sui.io/blog/post-quantum-signatures-mainnet) [技术与仪式](https://docs.sui.io/sui-stack/zklogin-integration/zklogin) · [BN254 实现](https://github.com/MystenLabs/fastcrypto/blob/main/fastcrypto-zkp/src/bn254/zk_login_api.rs)

### Aptos Keyless / Federated Keyless
状态：live

- 已核实 `account-control / user-accounts`，`chain-native / proof / all-of`，没有验证合约。普通账户交易可公开广播，`anyone` 适用于提交，带有效凭证是通过条件。Aptos 未在该配置记录中按认证方式汇总账户资产，可归属金额未知。

- 已核实该高度的 `co-signature` 对启用此配置的证明要求独立 Ed25519 签名；独立于 BN254＝是，损失前＝是，在交易执行前验证。初评 `guarded`，仅适用实测配置。临时签名对原账户绑定的局限同 Sui。签名服务的运营权限和故障策略未核实。[版本 8,435,492,308 的配置](https://api.mainnet.aptoslabs.com/v1/accounts/0x1/resource/0x1::keyless_account::Configuration?ledger_version=8435492308)

- 已核实框架可更新配置；治理的具体延迟、紧急权未知。截至查询日，所查 Keyless 流程、主网配置和仪式文档中，未见针对本验证器的公开曲线迁移计划，暂记 `no-response`（未核实项目是否在其他渠道回应）。Groth16 有前后两次特定电路设置；现行 VK 与每个仪式文件的对应未完全核实。Petra Web 使用同一认证路径。 [原生验证代码](https://github.com/aptos-labs/aptos-core/blob/main/aptos-move/aptos-keyless-validation/src/lib.rs) · [主网配置](https://api.mainnet.aptoslabs.com/v1/accounts/0x1/resource/0x1%3A%3Akeyless_account%3A%3AConfiguration?ledger_version=8434851884) · [仪式](https://aptos.guide/build/guides/aptos-keyless/other)

### Enoki 管理的 zkLogin 钱包
状态：共用组件

已核实。Enoki 的 zkLogin 钱包接入 Sui 既有交易认证器，七类字段见本节「Sui zkLogin」。各应用自己的鉴权与 gas 赞助另算。 [钱包文档](https://docs.sui.io/onchain-finance/asset-custody/wallets)

### Petra Web
状态：共用组件

已核实。Petra Web 的社交登录使用本节 Aptos Keyless。同一份账户余额及复签不能再按钱包品牌计算。 [生态目录](https://aptosnetwork.com/ecosystem/directory/petra-web) · [授权流程](https://aptos.dev/build/guides/aptos-keyless/how-keyless-works)

### Binance zkMerkle Proof of Solvency
状态：live

- 已核实 `attestation / downstream-apps`，`offchain-software / proof / attestation`。Binance 对外发布储备报告，用户可自行验证。资金所有者与报告读者不同，不计交易所储备为该证明可释放金额。[生产报告](https://www.binance.com/en/proof-of-reserves)

- 针对官方报告的证明发布者为 `operator`；读取或运行工具不受此限制。初评 `direct` 仅限报告中由证明支持的声明。单户 Merkle 路径和链上钱包查询独立，但不能在读者接受报告前复算整批负债；重复运行验证器属 `offchain-recheck`。

- 已核实 gnark Groth16 BN254；由交易所发布工具与报告。其发布控制及切换通知期、紧急机制、具体仪式文件与迁移阶段未知。相同案例在 08 仅作方法论引用。 [代码与算法说明](https://github.com/binance/zkmerkle-proof-of-solvency)

### Soul Wallet
状态：未核实

未核实登录或恢复所用特定 BN254 实现、链和版本。 [本篇检索记录](#没查清的线索)

### Rhinestone
状态：未核实

未核实登录或恢复所用特定 BN254 实现、链和版本。 [本篇检索记录](#没查清的线索)

### Sei
状态：未核实

未核实登录或恢复所用特定 BN254 实现、链和版本。 [本篇检索记录](#没查清的线索)

### Initia
状态：未核实

未核实登录或恢复所用特定 BN254 实现、链和版本。 [本篇检索记录](#没查清的线索)

### Solana 登录
状态：未核实

未核实登录或恢复所用特定 BN254 实现、链和版本。 [本篇检索记录](#没查清的线索)

### Lit
状态：未核实

未核实登录或恢复所用特定 BN254 实现、链和版本。 [本篇检索记录](#没查清的线索)

### Privy
状态：未核实

未核实登录或恢复所用特定 BN254 实现、链和版本。 [本篇检索记录](#没查清的线索)

### Dynamic
状态：未核实

未核实登录或恢复所用特定 BN254 实现、链和版本。 [本篇检索记录](#没查清的线索)

### Human Passport
状态：未核实

未核实生产身份凭证的验证键与部署。 [Human Passport](https://support.passport.human.tech/stamps/how-to-verify/government-id-stamp) · [Billions 实现目录](https://github.com/BillionsNetwork)

### Billions
状态：未核实

未核实生产身份凭证的验证键与部署。 [Human Passport](https://support.passport.human.tech/stamps/how-to-verify/government-id-stamp) · [Billions 实现目录](https://github.com/BillionsNetwork)

### Humanity Protocol
状态：未核实

未核实生产身份凭证的验证键与部署。 [Human Passport](https://support.passport.human.tech/stamps/how-to-verify/government-id-stamp) · [Billions 实现目录](https://github.com/BillionsNetwork)

### Proof of Humanity v2
状态：未核实

未核实生产身份凭证的验证键与部署。 [Human Passport](https://support.passport.human.tech/stamps/how-to-verify/government-id-stamp) · [Billions 实现目录](https://github.com/BillionsNetwork)

### BrightID
状态：未核实

未核实生产身份凭证的验证键与部署。 [Human Passport](https://support.passport.human.tech/stamps/how-to-verify/government-id-stamp) · [Billions 实现目录](https://github.com/BillionsNetwork)

### Anima
状态：未核实

未核实生产身份凭证的验证键与部署。 [Human Passport](https://support.passport.human.tech/stamps/how-to-verify/government-id-stamp) · [Billions 实现目录](https://github.com/BillionsNetwork)

### zkMe
状态：未核实

未核实生产身份凭证的验证键与部署。 [Human Passport](https://support.passport.human.tech/stamps/how-to-verify/government-id-stamp) · [Billions 实现目录](https://github.com/BillionsNetwork)

### Quadrata
状态：未核实

未核实生产身份凭证的验证键与部署。 [Human Passport](https://support.passport.human.tech/stamps/how-to-verify/government-id-stamp) · [Billions 实现目录](https://github.com/BillionsNetwork)

### Nym
状态：未核实

未核实生产身份凭证的验证键与部署。 [Human Passport](https://support.passport.human.tech/stamps/how-to-verify/government-id-stamp) · [Billions 实现目录](https://github.com/BillionsNetwork)

### Predicate
状态：未核实

未核实生产身份凭证的验证键与部署。 [Human Passport](https://support.passport.human.tech/stamps/how-to-verify/government-id-stamp) · [Billions 实现目录](https://github.com/BillionsNetwork)

### Keyring
状态：未核实

未核实生产身份凭证的验证键与部署。 [Human Passport](https://support.passport.human.tech/stamps/how-to-verify/government-id-stamp) · [Billions 实现目录](https://github.com/BillionsNetwork)

### Prividium
状态：未核实

未核实生产身份凭证的验证键与部署。 [Human Passport](https://support.passport.human.tech/stamps/how-to-verify/government-id-stamp) · [Billions 实现目录](https://github.com/BillionsNetwork)

### Snapshot
状态：未核实

未核实具体活动的生产计票或资格验证器。 [原方案](https://shutter.network/shielded-voting/) · [新方案](https://blog.shutter.network/permanent-shielded-voting-is-coming-to-snapshot/)

### Gitcoin 各轮
状态：未核实

未核实具体活动的生产计票或资格验证器。 [原方案](https://shutter.network/shielded-voting/) · [新方案](https://blog.shutter.network/permanent-shielded-voting-is-coming-to-snapshot/)

### Nouns
状态：未核实

未核实具体活动的生产计票或资格验证器。 [原方案](https://shutter.network/shielded-voting/) · [新方案](https://blog.shutter.network/permanent-shielded-voting-is-coming-to-snapshot/)

### Aztec 治理
状态：未核实

未核实具体活动的生产计票或资格验证器。 [原方案](https://shutter.network/shielded-voting/) · [新方案](https://blog.shutter.network/permanent-shielded-voting-is-coming-to-snapshot/)

### Cicada
状态：未核实

未核实具体活动的生产计票或资格验证器。 [原方案](https://shutter.network/shielded-voting/) · [新方案](https://blog.shutter.network/permanent-shielded-voting-is-coming-to-snapshot/)

### Stealthdrop
状态：未核实

未核实具体活动的生产计票或资格验证器。 [原方案](https://shutter.network/shielded-voting/) · [新方案](https://blog.shutter.network/permanent-shielded-voting-is-coming-to-snapshot/)

### Tally
状态：未核实

未核实具体活动的生产计票或资格验证器。 [原方案](https://shutter.network/shielded-voting/) · [新方案](https://blog.shutter.network/permanent-shielded-voting-is-coming-to-snapshot/)

### Verax
状态：未核实

未核实该应用的实际 BN254 声明入口。 [本篇检索记录](#没查清的线索)

### Sign Protocol
状态：未核实

未核实该应用的实际 BN254 声明入口。 [本篇检索记录](#没查清的线索)

### Primus
状态：未核实

未核实该应用的实际 BN254 声明入口。 [本篇检索记录](#没查清的线索)

### Opacity
状态：未核实

未核实该应用的实际 BN254 声明入口。 [本篇检索记录](#没查清的线索)

### zkPass
状态：未核实

未核实该应用的实际 BN254 声明入口。 [本篇检索记录](#没查清的线索)

### Farcaster
状态：未核实

未核实该应用的实际 BN254 声明入口。 [本篇检索记录](#没查清的线索)

### Lens
状态：未核实

未核实该应用的实际 BN254 声明入口。 [本篇检索记录](#没查清的线索)

### DePIN 声明
状态：未核实

未核实该应用的实际 BN254 声明入口。 [本篇检索记录](#没查清的线索)

### Privacy Pools ASP
状态：共用组件

已核实分工。ASP 资格与提款电路应分别归属；七类字段见主记录。 [隐私协议篇](02-privacy.md)
