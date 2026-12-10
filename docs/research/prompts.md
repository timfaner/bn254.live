# BN254 使用情况调研：8 个子代理提示词

每个提示词都是自包含的，可以单独交给一个代理。结果文件写入 `docs/research/`。

---

## 1. Rollup、Validium、应用链 → `01-rollups.md`

```text
You are one of 8 parallel researchers building a raw inventory of every place the BN254 elliptic curve (a.k.a. alt_bn128, bn128, BN256 in some Go libs) is used across the blockchain industry. The inventory feeds a public risk-tracking site about what breaks if BN254 (≈100-bit security) is broken. This is a collection pass only: breadth and evidence matter more than polish. Today is 2026-12-09. Use web search and page fetches; prefer primary sources (project docs, GitHub repos, verifier contract source on explorers, L2BEAT project pages, audits). Do not invent facts: if you could not confirm something from a source, still list it but mark it 未核实.

IMPORTANT — save progress incrementally: create the output file early and append/update it after every few entries, so that partial work survives if you are interrupted. Do not hold everything until the end.

YOUR DOMAIN: rollups, validiums and app-specific chains whose state/validity/fault proofs are verified with a BN254 proof (Groth16, PLONK/KZG, fflonk, Halo2-KZG etc.), on Ethereum or any other settlement layer. Include: ZK rollups (e.g. Polygon zkEVM, zkSync Lite, Loopring, DeGate, ZKFair, Manta Pacific, X Layer, Katana, Morph, Zircuit, Starknet's use if any, Kroma, Ink/others moving to ZK proofs, Immutable/StarkEx only if a BN254 wrapper exists), OP-stack/Arbitrum-orbit chains using OP Succinct / Kailua / Boundless / ZK fault proofs, validiums and Polygon CDK / Agglayer chains (and Agglayer's pessimistic proof), ZK Stack chains (Abstract, Sophon, Lens, Cronos zkEVM...), app rollups/perp DEXs (e.g. Lighter, edgeX if relevant, Paradex if relevant), and deprecated/sunset ones (Hermez, ZKSwap, Aztec Connect, zkSync Lite) where funds may still sit. Go beyond these examples — enumerate from L2BEAT's ZK catalog / proof system listings and similar. Bitcoin L2s using BitVM and non-EVM chains are covered by another researcher; skip them.

Already tracked (mention in one line each with anything notable, do not research deeply): Aztec, Base, Linea, Mantle, Scroll, Taiko, zkSync Era, Lighter.

For each entry record:
- 项目 / 组件 (project and the specific component that uses BN254)
- 用法类型: one of 链上证明验证 / 协议原生验证 / 链下验证 / BLS签名 / KZG承诺 / 递归或聚合内部 / 仅标量域哈希 / 嵌入曲线 / 仅预编译支持
- 证明系统与可信设置 (e.g. Groth16 + own ceremony, PLONK + Aztec Ignition, Halo2-KZG + PPoT); upstream prover stack if any (SP1, RISC Zero, OpenVM, Boojum, gnark, snarkjs...)
- 所在链
- BN254 被攻破的后果 (concretely: forged state root drains bridge, etc.)
- 涉及资金规模 (rough TVL/TVS with source and date if easily found; otherwise 未知)
- 第二道防线 (multi-proof, permissioned prover, exit delay, security council, none...)
- 状态 (运行中 / 已弃用 / 迁移中, and any announced migration off BN254)
- 证据链接 (1-3 URLs)
- 可信度: 已核实 (you saw a source this session) or 未核实 (from memory)

Deliverable: write your findings in Simplified Chinese (keep project names and technical terms in English) to the file docs/research/01-rollups.md (create the directory if needed). Structure: a short summary paragraph, then one markdown table or per-entry list covering all fields, then a section 「没查清的线索」 listing leads you could not resolve. Do not modify any other file in that repository. Your final reply to me should be brief: number of entries, the 5-10 most significant findings by impact, any surprises, and what you could not verify.
```

---

## 2. 隐私协议 → `02-privacy.md`

```text
You are one of 8 parallel researchers building a raw inventory of every place the BN254 elliptic curve (a.k.a. alt_bn128, bn128, BN256 in some Go libs) is used across the blockchain industry. The inventory feeds a public risk-tracking site about what breaks if BN254 (≈100-bit security) is broken. This is a collection pass only: breadth and evidence matter more than polish. Today is 2026-12-09. Use web search and page fetches; prefer primary sources (project docs, GitHub repos, verifier contract source on explorers, audits, DefiLlama for TVL). Do not invent facts: if you could not confirm something from a source, still list it but mark it 未核实.

IMPORTANT — save progress incrementally: create the output file early and append/update it after every few entries, so that partial work survives if you are interrupted. Do not hold everything until the end.

YOUR DOMAIN: privacy protocols and private DeFi on any chain — mixers, shielded pools, private payments/transfers, private swaps, dark pools, confidential tokens, stealth/privacy wallets, where a BN254 zk proof (usually Groth16 or PLONK via circom/snarkjs/gnark/Noir) releases or moves funds. Examples to check and go beyond: Tornado Cash forks on every chain (Tornado Nova, Cyclone, Typhoon, and many BSC/Polygon/Arbitrum forks), 0xbow Privacy Pools, RAILGUN, Hinkal, Aztec Connect/zk.money (legacy), Panther Protocol, Nocturne (shut down), Labyrinth, Zkbob, Umbra? (check whether it uses zk at all), Fluidkey?, Curvy, Payy, Fluid/Veil Cash, Houdini?, Nucleus, Renegade (dark pool, PLONK over BN254 on Arbitrum/Base), Singularity, Silent Protocol, Webb/Tangle, Manta (MantaPay), Elusiv and Light Protocol / ZK Compression on Solana (Groth16 over alt_bn128 syscalls), Privacy Cash and other Solana mixers, Arcium? , Namada/Penumbra (likely other curves — confirm and note as NOT BN254), Zcash Sprout legacy pool (BN254 origin — confirm status and remaining funds), Tron/BNB shielded tokens, Iron Fish, Aleo, Mina (other curves; just note as not BN254), confidential stablecoin/enterprise projects (e.g. Zama is FHE not BN254 — skip unless BN254 present), EY Nightfall, Polygon Miden/Nightfall, Zeto, Paladin. Also wallets/intents layers that embed these.

Already tracked (one line each, no deep research): Tornado Cash (Ethereum), Privacy Pools, RAILGUN, Hinkal, Aztec.

For each entry record:
- 项目 / 组件
- 用法类型: one of 链上证明验证 / 协议原生验证 / 链下验证 / BLS签名 / KZG承诺 / 递归或聚合内部 / 仅标量域哈希 / 嵌入曲线 / 仅预编译支持 (note when a project also uses BN254-field hashes like MiMC/Poseidon or Baby Jubjub keys in addition to the verifier)
- 证明系统与可信设置 (e.g. Groth16 + own phase-2 ceremony on Hermez/PPoT phase 1)
- 所在链
- BN254 被攻破的后果 (e.g. forge withdrawal proof and drain the pool; deanonymisation is NOT implied — say what is and is not affected)
- 涉及资金规模 (rough TVL with source and date; otherwise 未知)
- 第二道防线 (none / rate limit / pausable / upgradable by multisig ...)
- 状态 (运行中 / 已弃用 / 迁移中)
- 证据链接 (1-3 URLs)
- 可信度: 已核实 or 未核实

Deliverable: write your findings in Simplified Chinese (keep project names and technical terms in English) to docs/research/02-privacy.md (create the directory if needed). Structure: short summary, then a table or per-entry list covering all fields, a short list of 「确认不使用 BN254」 projects with the curve they use instead, then 「没查清的线索」. Do not modify any other file in that repository. Your final reply to me should be brief: number of entries, the 5-10 most significant by funds at risk, surprises, and what you could not verify.
```

---

## 3. 证明基础设施 → `03-proof-infrastructure.md`

```text
You are one of 8 parallel researchers building a raw inventory of every place the BN254 elliptic curve (a.k.a. alt_bn128, bn128, BN256 in some Go libs) is used across the blockchain industry. The inventory feeds a public risk-tracking site about what breaks if BN254 (≈100-bit security) is broken. This is a collection pass only: breadth and evidence matter more than polish. Today is 2026-12-09. Use web search and page fetches; prefer primary sources (project docs, GitHub repos, deployed verifier contracts, audits, L2BEAT ZK catalog). Do not invent facts: if you could not confirm something from a source, still list it but mark it 未核实.

IMPORTANT — save progress incrementally: create the output file early and append/update it after every few entries, so that partial work survives if you are interrupted. Do not hold everything until the end.

YOUR DOMAIN: shared proving infrastructure — things other projects build on, where one BN254 break fans out to many downstream users.
(a) zkVMs and prover stacks whose final on-chain proof is a BN254 SNARK wrapper: Succinct SP1, RISC Zero (and Boundless), OpenVM (Axiom), ZKsync Boojum/Airbender wrappers, Polygon zkEVM prover / Plonky2/Plonky3 wrappers, Jolt, ZKM / Ziren, Pico (Brevis), Nexus, Zisk, Linea prover (gnark), Cairo/Stone/Stwo wrappers if any, Valida, Ceno, powdr, Lita, etc. For each: which wrapper (Groth16 / PLONK / fflonk / Halo2-KZG), which trusted setup, verifier gateway/router contract addresses and chains, and the known downstream users.
(b) Proof aggregation / verification layers and prover markets: Aligned Layer, NEBRA UPA, zkVerify (Horizen), Electron Labs, Nexus zkVerify?, Polygon Agglayer, Lagrange, Gevulot/Zkcloud, Cysic, Fermah, Brevis ProverNet, Succinct Prover Network, Boundless market — where BN254 appears and what downstream trusts it.
(c) ZK coprocessors and verifiable compute/ML: Axiom, Brevis, Lagrange ZK Coprocessor, Herodotus, RISC Zero Steel, Space and Time (Proof of SQL — check curve), EZKL, Modulus, Giza, zkTLS stacks (Reclaim, TLSNotary-based, Opacity, zkPass, Primus) if their on-chain verification is BN254.
(d) Trusted setups / SRS that are over BN254 and who shares them: Perpetual Powers of Tau, Hermez ceremony, Aztec Ignition, per-project Groth16 phase-2 ceremonies (SP1, RISC Zero, Semaphore, Tornado, zkSync, Loopring, Polygon...), Halo2-KZG params, gnark/Linea setups. Map setup -> users.
(e) Libraries and DSLs that default to BN254, as an indicator of long-tail usage: circom/snarkjs, gnark, arkworks bn254, halo2 (PSE fork), Noir/Barretenberg (BN254 + Grumpkin), Plonky2→Groth16 wrappers, ZoKrates, rapidsnark, Solidity verifier generators.

Already tracked (one line each plus downstream list, no deep research): Succinct SP1, RISC Zero, OpenVM.

For each entry record:
- 项目 / 组件
- 用法类型: one of 链上证明验证 / 协议原生验证 / 链下验证 / BLS签名 / KZG承诺 / 递归或聚合内部 / 仅标量域哈希 / 嵌入曲线 / 仅预编译支持
- 证明系统与可信设置
- 所在链 and verifier/gateway addresses if found
- 下游使用者 (as complete as you can find)
- BN254 被攻破的后果
- 第二道防线 (verifier freeze/pause, timelock, version pinning, none...)
- 状态, and any announced plan to move off BN254 (e.g. BLS12-381 wrapper, direct STARK verification, post-quantum)
- 证据链接 (1-3 URLs)
- 可信度: 已核实 or 未核实

Deliverable: write your findings in Simplified Chinese (keep project names and technical terms in English) to docs/research/03-proof-infrastructure.md (create the directory if needed). Structure: short summary, sections (a)-(e) each with a table or per-entry list covering all fields, a 「可信设置 → 使用者」 mapping, then 「没查清的线索」. Do not modify any other file in that repository. Your final reply to me should be brief: number of entries, the most significant shared single points of failure, surprises, and what you could not verify.
```

---

## 4. 跨链桥、轻客户端、预言机 → `04-bridges-interop.md`

```text
You are one of 8 parallel researchers building a raw inventory of every place the BN254 elliptic curve (a.k.a. alt_bn128, bn128, BN256 in some Go libs) is used across the blockchain industry. The inventory feeds a public risk-tracking site about what breaks if BN254 (≈100-bit security) is broken. This is a collection pass only: breadth and evidence matter more than polish. Today is 2026-12-09. Use web search and page fetches; prefer primary sources (project docs, GitHub repos, deployed verifier contracts, audits, L2BEAT bridges pages, DefiLlama). Do not invent facts: if you could not confirm something from a source, still list it but mark it 未核实.

IMPORTANT — save progress incrementally: create the output file early and append/update it after every few entries, so that partial work survives if you are interrupted. Do not hold everything until the end.

YOUR DOMAIN: bridges, interoperability, light clients and oracles that rely on BN254 — either a zk proof verified on-chain (zk light clients, proof of consensus, storage proofs) or BN254 signatures/threshold schemes guarding cross-chain messages. Check and go beyond: Polyhedra zkBridge, Succinct Telepathy / SP1 Helios / SP1 Blobstream / SP1 Vector, Celestia Blobstream, Avail bridge (Vector), Union (CometBLS / Galois — uses BN254), zkIBC efforts, IBC Eureka with SP1, Electron Labs, Lagrange State Committees, LayerZero DVNs that are zk-based (Polyhedra DVN, etc.), Wormhole ZK light client work, Hyperlane ISMs (ZK or BN254 BLS/EigenLayer-based), Axelar/Chainlink CCIP (confirm curve; likely not BN254 — note it), Across/UMA (likely none), deBridge, Gnosis Hashi adapters, Telepathy-based Gnosis OmniBridge validators, Near Rainbow bridge successors, Bitcoin↔EVM zk bridges on the EVM side (BitVM itself is another researcher's), tBTC/threshold? , zkLink Nova, Orbiter (zk-SPV), Herodotus storage proofs, Brevis for bridges, Datachain/LCP, Composable/Picasso, Polymer, Omni, t3rn, Zeta, Analog, Skate, Nil, Espresso (HotShot light client contract — uses BN254 BLS and PLONK over BN254; confirm), Astria, shared sequencers; oracle networks with BN254 BLS or zk verification (e.g. eOracle, RedStone AVS, Pyth? (no), Chronicle (Schnorr; note curve), Supra, API3 zk?).

Already tracked elsewhere: generic SP1/RISC Zero/OpenVM entries, EigenLayer core. Reference them as upstream rather than re-researching.

For each entry record:
- 项目 / 组件
- 用法类型: one of 链上证明验证 / 协议原生验证 / 链下验证 / BLS签名 / KZG承诺 / 递归或聚合内部 / 仅标量域哈希 / 嵌入曲线 / 仅预编译支持
- 证明系统与可信设置, or signature scheme; upstream prover stack if any
- 所在链 / routes covered
- BN254 被攻破的后果 (e.g. forge a source-chain header and mint unbacked assets on N chains)
- 涉及资金规模 (bridge TVL or value secured with source/date; otherwise 未知)
- 第二道防线 (multi-DVN, guardian set, rate limit, optimistic window, upgrade multisig, none)
- 状态 (运行中 / 已弃用 / 迁移中)
- 证据链接 (1-3 URLs)
- 可信度: 已核实 or 未核实

Deliverable: write your findings in Simplified Chinese (keep project names and technical terms in English) to docs/research/04-bridges-interop.md (create the directory if needed). Structure: short summary, a table or per-entry list covering all fields, a short 「确认不使用 BN254」 list with the curve used instead, then 「没查清的线索」. Do not modify any other file in that repository. Your final reply to me should be brief: number of entries, the 5-10 most significant by value at risk, surprises, and what you could not verify.
```

---

## 5. BLS 签名、KZG 承诺、随机数 → `05-signatures-commitments.md`

```text
You are one of 8 parallel researchers building a raw inventory of every place the BN254 elliptic curve (a.k.a. alt_bn128, bn128, BN256 in some Go libs) is used across the blockchain industry. The inventory feeds a public risk-tracking site about what breaks if BN254 (≈100-bit security) is broken. This is a collection pass only: breadth and evidence matter more than polish. Today is 2026-12-09. Use web search and page fetches; prefer primary sources (project docs, GitHub repos, deployed contracts, audits). Do not invent facts: if you could not confirm something from a source, still list it but mark it 未核实.

IMPORTANT — save progress incrementally: create the output file early and append/update it after every few entries, so that partial work survives if you are interrupted. Do not hold everything until the end.

YOUR DOMAIN: non-proof uses of BN254 pairings — signatures, commitments, randomness, threshold crypto.
(a) BLS signatures over BN254 (chosen because Ethereum has the EIP-196/197 precompiles): EigenLayer middleware (BLSApkRegistry, BLSSignatureChecker, the newer multichain/certificate verifier with BN254 key type) and every notable AVS using it — EigenDA, Lagrange, AltLayer MACH, eOracle, Witness Chain, Brevis coChain, Automata, Hyperlane AVS, Omni, Aligned, Ava Protocol, OpenLayer, ARPA, Gasp, Predicate, etc. — plus what each AVS's signature actually authorises. Also Symbiotic (its Relay / settlement uses BN254 BLS — confirm), Othentic stack, Karak, Jito restaking (likely not), Babylon (no), Espresso HotShot stake table (BN254 BLS keys + Schnorr on Baby Jubjub/ed-on-bn254 — confirm), SSV/Obol DVT (BLS12-381 — note as not BN254), Skale (BLS on alt_bn128 for threshold signatures/IMA bridge — confirm), Harmony/Celo/Gnosis (other curves — confirm and note), Keep/threshold random beacon (used alt_bn128 BLS — confirm), Dfinity-style beacons on EVM, Orbs, Boba, Fuse, Hedera? , Chainlink OCR/DON threshold (confirm curve), Witnet (BN254 BLS bridge — confirm), Gnosis Chain bridges, Polygon PoS / Heimdall (no?), BNB Chain fast finality (BLS12-381 — note), bloXroute, account-abstraction BLS wallets (ERC-4337 BLS aggregator samples, the old BLS Wallet project), BLS-based rollup tx aggregation (Hubble).
(b) Randomness / VRF / threshold networks on BN254: drand's evmnet (bls-bn254-unchained-on-g1) and its consumers (Randamu / dcipher, Filecoin FVM apps, etc.), ARPA Randcast, Gelato VRF (drand-based), Supra dVRF, Pyth Entropy (no), Chainlink VRF (secp256k1 — note), Lit Protocol, time-lock encryption (tlock/blocklock on BN254), threshold-encryption mempools (Shutter — confirm curve).
(c) KZG / polynomial commitments over BN254 outside proof verification: EigenDA (KZG over BN254, its SRS and the on-chain blob verification used by rollups such as Mantle, Celo L2, MegaETH and others — list the rollups relying on EigenDA and what a forged opening would allow), other DA layers (Avail, Celestia, 0G, Nubit, Near DA — confirm curves), verkle/other commitments if BN254.
(d) Other pairing uses: identity-based or attribute-based encryption, BBS+/CL anonymous credentials on BN254 (Hyperledger AnonCreds/Ursa/Idemix use BN254 — confirm, relevant to enterprise chains like Fabric), Hyperledger Fabric Idemix, Hyperledger Besu privacy, Quorum, enterprise/CBDC stacks, PBC-based schemes, BLS in Cosmos chains via gnark, Tezos/others.

For each entry record:
- 项目 / 组件
- 用法类型: one of 链上证明验证 / 协议原生验证 / 链下验证 / BLS签名 / KZG承诺 / 递归或聚合内部 / 仅标量域哈希 / 嵌入曲线 / 仅预编译支持 / 其他 (specify)
- 方案细节 (signature scheme, which group holds keys, aggregation, quorum/threshold; SRS for KZG)
- 所在链
- BN254 被攻破的后果 (be precise: for signatures an attacker must solve a discrete log per public key — say how many keys/what stake fraction must be broken and what a forged aggregate signature authorises; for KZG say what a forged opening allows)
- 涉及资金规模 (restaked value, bridge value, with source/date; otherwise 未知)
- 第二道防线
- 状态, and any migration off BN254 (e.g. EigenLayer BLS12-381 support after Pectra's EIP-2537)
- 证据链接 (1-3 URLs)
- 可信度: 已核实 or 未核实

Deliverable: write your findings in Simplified Chinese (keep project names and technical terms in English) to docs/research/05-signatures-commitments.md (create the directory if needed). Structure: short summary, sections (a)-(d) with a table or per-entry list covering all fields, a 「确认不使用 BN254」 list with the curve used instead, then 「没查清的线索」. Do not modify any other file in that repository. Your final reply to me should be brief: number of entries, the most significant findings by value at risk, surprises, and what you could not verify.
```

---

## 6. 身份、登录、治理 → `06-identity-login-governance.md`

```text
You are one of 8 parallel researchers building a raw inventory of every place the BN254 elliptic curve (a.k.a. alt_bn128, bn128, BN256 in some Go libs) is used across the blockchain industry. The inventory feeds a public risk-tracking site about what breaks if BN254 (≈100-bit security) is broken. This is a collection pass only: breadth and evidence matter more than polish. Today is 2026-12-09. Use web search and page fetches; prefer primary sources (project docs, GitHub repos, deployed verifier contracts, audits). Do not invent facts: if you could not confirm something from a source, still list it but mark it 未核实.

IMPORTANT — save progress incrementally: create the output file early and append/update it after every few entries, so that partial work survives if you are interrupted. Do not hold everything until the end.

YOUR DOMAIN: identity, authentication, credentials, governance and other "no pooled funds but high impact" uses of BN254 proofs.
(a) Proof of personhood / sybil resistance: World ID (already tracked — one line plus a list of notable on-chain consumers that gate airdrops/grants/votes on it), Semaphore and everything built on it (list notable deployments), Human Passport / Holonym / human.tech, Humanity Protocol, Proof of Humanity v2?, BrightID?, Anima, Privado ID / Polygon ID (iden3, Groth16 BN254, Baby Jubjub keys), Billions Network, Rarimo / RariMe, Self (OpenPassport, by Celo), zkPassport, Anon Aadhaar, zkKYC providers (zkMe, Galactica, Quadrata?), Coinbase verifications? (likely attestations only — note), Sismo (shut down), Zupass/PCD, Nym credentials?
(b) Wallet login / account control where a BN254 proof authorises transactions — this is the highest-impact subgroup, be thorough: Sui zkLogin (Groth16 over BN254, verified natively by validators; find how much value sits in zkLogin addresses if any estimate exists, the ceremony, and safeguards), Aptos Keyless (Groth16 BN254; same questions), zkEmail-based account recovery and email wallets, ZK-based passkey/social recovery modules for Safe/ERC-4337 (e.g. Rhinestone/ZK Email recovery module), Clave?, Soul Wallet?, Privy/Dynamic/Web3Auth (likely MPC — note as not BN254), Sui/Aptos ecosystem wallets relying on these, Sei/Initia/other chains with zk login, Solana zk login attempts, Lit.
(c) Voting and governance: MACI (and deployments: clr.fund, Gitcoin rounds, PSE/ETHGlobal/Devcon quadratic voting, Aragon/Vocdoni, DAVINCI), Snapshot shielded voting (Shutter — confirm), Nouns private voting, Aztec governance, Cicada, Semaphore voting apps, zk-based airdrop claims (e.g. Stealthdrop), Tally? Anything where a forged proof lets one entity cast unlimited votes or claims.
(d) Attestations, reputation, anti-bot, compliance proofs: EAS + zk, Verax, Sign Protocol zk, zkTLS credentials (Reclaim, zkPass, Opacity, Primus/PADO) with on-chain BN254 verifiers, proof-of-reserves / proof-of-solvency systems (Binance, OKX, Bybit zk PoR — check curve, many use gnark BN254), zk compliance (Predicate, Keyring, ZKsync Prividium, Privacy Pools ASP), games and social (Dark Forest, zk games, Farcaster/Lens zk features), DePIN device attestations.

For each entry record:
- 项目 / 组件
- 用法类型: one of 链上证明验证 / 协议原生验证 / 链下验证 / BLS签名 / KZG承诺 / 递归或聚合内部 / 仅标量域哈希 / 嵌入曲线 / 仅预编译支持 (note Poseidon / Baby Jubjub use alongside the verifier)
- 证明系统与可信设置
- 所在链, and whether verification is by a contract, by the chain's validators natively, or off-chain by a server
- BN254 被攻破的后果 (be concrete: impersonate any user and move their funds / unlimited fake humans / forge votes / fake reserves attestation ...)
- 影响规模 (number of users/accounts, value in controlled accounts, size of airdrops gated; with source/date; otherwise 未知)
- 第二道防线 (e.g. zkLogin still needs the ephemeral key + OAuth JWT signature? — work out exactly which other secret an attacker would still need; recovery delays; guardians)
- 状态, and any migration plans
- 证据链接 (1-3 URLs)
- 可信度: 已核实 or 未核实

Deliverable: write your findings in Simplified Chinese (keep project names and technical terms in English) to docs/research/06-identity-login-governance.md (create the directory if needed). Structure: short summary, sections (a)-(d) with a table or per-entry list covering all fields, a 「确认不使用 BN254」 list, then 「没查清的线索」. Do not modify any other file in that repository. Your final reply to me should be brief: number of entries, the most significant findings by impact, surprises, and what you could not verify.
```

---

## 7. 底层链、非 EVM、比特币 BitVM → `07-base-layers-non-evm.md`

```text
You are one of 8 parallel researchers building a raw inventory of every place the BN254 elliptic curve (a.k.a. alt_bn128, bn128, BN256 in some Go libs) is used across the blockchain industry. The inventory feeds a public risk-tracking site about what breaks if BN254 (≈100-bit security) is broken. This is a collection pass only: breadth and evidence matter more than polish. Today is 2026-12-09. Use web search and page fetches; prefer primary sources (EIPs/SIMDs/chain docs, GitHub repos, audits). Do not invent facts: if you could not confirm something from a source, still list it but mark it 未核实.

IMPORTANT — save progress incrementally: create the output file early and append/update it after every few entries, so that partial work survives if you are interrupted. Do not hold everything until the end.

YOUR DOMAIN: base-layer and non-EVM usage.
(a) Protocol-level BN254 support, chain by chain: Ethereum precompiles (EIP-196/197, EIP-1108 repricing; any EIPs/discussions about BN254's security level, deprecation, or EIP-2537 BLS12-381 as replacement), and equivalents on every EVM chain that matters (note chains that changed/disabled them), Solana (alt_bn128 syscalls: add/mul/pairing, compression, Poseidon syscall over BN254), Tron, NEAR (alt_bn128 host functions), Aptos (Move stdlib bn254_algebra), Sui (groth16 module supports BN254 and BLS12-381), Starknet/Cairo (Garaga BN254 pairing, any builtins), Cosmos SDK chains / CosmWasm (BN254 host functions, e.g. for Union/CometBLS), Polkadot/Substrate (arkworks host functions, bn254 pallets, zkVerify), Cardano (BLS12-381 only? confirm), Tezos, Algorand (AVM v10 BN254 ec opcodes — confirm), Stellar Soroban (BLS12-381; BN254 host functions added? confirm), TON, Internet Computer, Hedera, Avalanche, Filecoin FVM, Bitcoin sidechains (Rootstock, Stacks), Kaspa, Sei, Monad, MegaETH, Hyperliquid HyperEVM, Berachain, zkVMs' BN254 precompiles/accelerators. For each: what exists, since when, and the main known consumers.
(b) Chains whose OWN consensus, bridge, or core protocol depends on BN254 (not just offering a precompile): e.g. Union's CometBLS, Espresso, Zcash Sprout legacy (BN254 until Sapling — status of remaining Sprout pool funds), Horizen/zkVerify, Mina (Pasta — note not BN254) but Mina's Ethereum bridge/wrappers if BN254, Aleo/Penumbra/Namada/Anoma (confirm curves), Iron Fish, Dusk, Aztec L2 itself (BN254 + Grumpkin), Polygon Miden (STARK), Linea, Taiko, Lumoz, Nil, Nexus, Telos zkEVM, Kakarot, Citrea, Alpen, etc. Keep it to core-protocol dependence.
(c) Bitcoin: BitVM / BitVM2 / BitVM3 bridges verify a Groth16 proof over BN254 inside Bitcoin Script — this is important, be thorough: BitVM Alliance members and status (Citrea Clementine, Bitlayer BitVM Bridge, BOB, Alpen/Strata bridge, GOAT Network, Fiamma, Babylon-related, ZKM/GOAT, Build on Bitcoin, Botanix?, Mezo?, Starknet BTC bridge, Cardano BitVMX, Rootstock Union/BitVMX), which proof system and wrapper each uses, value locked, and what a forged Groth16 proof would allow given the 1-of-n honest challenger model. Also OP_CAT / covenants proposals referencing BN254 verification, Bitcoin zk rollups / client-side validation (RGB, Taproot Assets: likely none), Dogecoin OP_CHECKZKP (DogeOS — Groth16; confirm curve), Litecoin/BCH/Zcash-fork chains.
(d) Solana ecosystem specifically (beyond the syscalls): Light Protocol / ZK Compression (Groth16 over BN254; who uses compressed tokens/accounts and how much value), Helius-run provers, Elusiv/Arcium history, Privacy Cash, Wormhole ZK, Solana light clients, zk-based token-2022 confidential transfers (uses Ristretto/ElGamal — note NOT BN254), any SIMD about adding BLS12-381 syscalls.

For each entry record:
- 项目 / 组件
- 用法类型: one of 链上证明验证 / 协议原生验证 / 链下验证 / BLS签名 / KZG承诺 / 递归或聚合内部 / 仅标量域哈希 / 嵌入曲线 / 仅预编译支持
- 证明系统与可信设置 (where applicable)
- 所在链
- BN254 被攻破的后果 (for "precompile only" entries say: none directly; risk sits with consumers)
- 涉及资金规模 (with source/date; otherwise 未知)
- 第二道防线
- 状态 and migration plans
- 证据链接 (1-3 URLs)
- 可信度: 已核实 or 未核实

Deliverable: write your findings in Simplified Chinese (keep project names and technical terms in English) to docs/research/07-base-layers-non-evm.md (create the directory if needed). Structure: short summary, sections (a)-(d) with a table or per-entry list covering all fields, a chain-by-chain matrix 「链 × 是否原生支持 BN254 × 是否支持 BLS12-381」, a 「确认不使用 BN254」 list, then 「没查清的线索」. Do not modify any other file in that repository. Your final reply to me should be brief: number of entries, the most significant findings by impact, surprises, and what you could not verify.
```

---

## 8. 威胁模型、间接用法、长尾应用 → `08-threat-model-indirect-longtail.md`

```text
You are one of 8 parallel researchers building a raw inventory of every place the BN254 elliptic curve (a.k.a. alt_bn128, bn128, BN256 in some Go libs) is used across the blockchain industry. The inventory feeds a public risk-tracking site about what breaks if BN254 (≈100-bit security) is broken. This is a collection pass only: breadth and evidence matter more than polish. Today is 2026-12-09. Use web search and page fetches; prefer primary sources (papers, project docs, GitHub repos, audits, cryptanalysis literature). Do not invent facts: if you could not confirm something from a source, still list it but mark it 未核实.

IMPORTANT — save progress incrementally: create the output file early and append/update it after every few entries, so that partial work survives if you are interrupted. Do not hold everything until the end.

YOUR DOMAIN has three parts.

PART 1 — Threat model groundwork (keep it tight, ~1 page, with citations). What exactly does "BN254 is broken" mean and what does each kind of break give an attacker?
- Current security estimate (exTNFS / Kim–Barbulescu 2016 and later refinements; ~100 bits or lower?), record computations, any 2024-2026 results or standards-body statements (IETF pairing-friendly curves draft, NIST, ENISA, Ethereum Foundation posts, EF's 2025-2026 "128-bit provable security" / lean Ethereum / post-quantum roadmap statements touching BN254), and the quantum angle (Shor breaks it along with every other pairing curve — so BN254-specific risk is the classical margin).
- Which assumptions fall under which break: ECDLP in G1/G2, DLP in GT (the F_p^12 target field — this is the exTNFS target), co-CDH, q-SDH / KZG binding, Groth16 knowledge soundness in AGM/GGM. If someone can compute discrete logs in GT, can they: recover the toxic waste (tau, alpha, beta, gamma, delta) of a public SRS/verifying key and forge proofs for ANY statement? recover BLS private keys from public keys? break KZG binding? Is it a one-time cost per verifying key/SRS or per proof? Per-key for BLS? Explain cost amortisation (one precomputation for the field, then cheap individual logs?) since it determines whether "keys must be attacked one by one" is a real defence.
- What is NOT broken: zero-knowledge/privacy of Groth16/PLONK (statistical ZK?), hashes over the scalar field, embedded curves.

PART 2 — Indirect uses: things built on BN254's scalar field Fr rather than on the curve's hardness.
- Hash functions instantiated over BN254 Fr: MiMC (Tornado, circomlib), Poseidon / Poseidon2 (circomlib, Semaphore, iden3, Solana Poseidon syscall, Aztec), Pedersen hash on Baby Jubjub, Rescue, Anemoi, Griffin, Reinforced Concrete, Monolith; SMT/IMT Merkle trees keyed on them. Who uses each. Does a BN254 break affect them? (And note their own independent cryptanalysis status briefly, e.g. Poseidon bounties.)
- Embedded / cycle curves defined over BN254 Fr: Baby Jubjub (EdDSA keys in circom, iden3/Privado ID, RAILGUN, zk.money, Semaphore v4 identities, Hermez accounts), Grumpkin (Aztec/Noir, Nova/folding with the BN254–Grumpkin cycle), ed-on-bn254 in arkworks, BandersnatchLike? State each one's OWN security level (Baby Jubjub ≈ 125-126 bit?) and whether a break of BN254's pairing/GT DLP affects it (it should not — confirm and explain).
- Folding/recursion stacks using the BN254–Grumpkin cycle off-chain (Nova, SuperNova, HyperNova, Sonobe, ProtoGalaxy in Barretenberg, Honk) and where their final proofs land.
- Field-only uses: STARK/zkVM systems that emulate or accelerate BN254 arithmetic to verify BN254 proofs inside another proof (recursion precompiles in SP1/RISC Zero/OpenVM), on-chain Poseidon contracts, "Fr as native field" in Noir/circom apps.

PART 3 — Long-tail applications not covered by the other researchers (who handle: rollups; privacy pools/mixers; zkVMs/provers/aggregation/coprocessors; bridges/light clients/oracles; BLS signatures/KZG DA/randomness; identity/login/voting; base layers/non-EVM/BitVM). Find BN254 proof verifiers in: DeFi apps (zk order books/perps other than rollups, zk-verified vault accounting, proof-of-reserves for wrapped assets, e.g. zk proof of BTC reserves, Lido/EigenPod/beacon-chain zk oracles such as Lido's SP1 accounting oracle or zk proofs of validator balances, zk-verified liquid staking oracles, zk-based lending risk engines, Brevis-powered fee/reward systems in Uniswap v4 hooks/PancakeSwap, Euler/Kwenta/Usual incentives), stablecoins and RWAs with zk attestations, gaming/autonomous worlds (Dark Forest, zkHunt, MUD zk), NFTs/airdrops with zk claims, AI/zkML verifiers on-chain, DePIN proofs, MEV/auction systems, storage/compute networks (Filecoin uses BLS12-381 — note; Arweave/AO?; Aleph Zero zkOS; Autonomys), exchanges' proof of solvency, payments (Payy, zk-p2p/ZKP2P on-ramp — Groth16 BN254 proofs of Venmo/Revolut emails release escrowed USDC), prediction markets, zk-rollup-adjacent escrow apps. For each, the standard fields below.

Fields per entry (Parts 2 and 3):
- 项目 / 组件
- 用法类型: one of 链上证明验证 / 协议原生验证 / 链下验证 / BLS签名 / KZG承诺 / 递归或聚合内部 / 仅标量域哈希 / 嵌入曲线 / 仅预编译支持
- 证明系统与可信设置 (where applicable); upstream stack
- 所在链
- BN254 被攻破的后果 (or 不受影响 with the reason)
- 涉及资金规模 (with source/date; otherwise 未知)
- 第二道防线
- 状态
- 证据链接 (1-3 URLs)
- 可信度: 已核实 or 未核实

Deliverable: write your findings in Simplified Chinese (keep project names and technical terms in English) to docs/research/08-threat-model-indirect-longtail.md (create the directory if needed). Structure: Part 1 prose with citations; Part 2 and Part 3 each as a table or per-entry list covering all fields; then 「没查清的线索」. Do not modify any other file in that repository. Your final reply to me should be brief: the key threat-model conclusions (especially whether one break forges all proofs for a verifying key and whether BLS keys really must be attacked one by one), number of entries, most significant long-tail findings, and what you could not verify.
```
