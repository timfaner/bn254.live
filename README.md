# bn254.live

**[bn254.live](https://bn254.live)** tracks what relies on the BN254 elliptic curve, how much value rests on it, and how far each project has got in moving off it.

## Why this exists

BN254 (also called alt_bn128) is the curve that many Ethereum rollups, privacy pools, bridges, identity and login systems use to check zero-knowledge proofs and signatures. Ethereum has supported it since 2017, so a great deal was built on it.

Its security rests on one hard maths problem. If solving that problem becomes cheap enough, an attacker could forge a proof or signature that a contract accepts as genuine and take what it guards, without stealing anyone's keys. How much work such an attack would take is an active research question.

No single place answered the obvious questions: who depends on the curve, what would be lost, and who has started to migrate. This site tries to.

## What you'll find on the site

- **Overview**: the total US dollar value resting on BN254, the latest security estimates, and a search box to check whether an app you use is affected. Standard Ethereum wallets are not.
- **Projects**: every tracked project, broken down into its **verifiers**, the individual places that check a BN254 proof or signature. Each verifier answers the same four questions:
  - *What would be lost?* What a break would put at risk, and how much it is worth.
  - *Where is it verified?* The contract or program, the proof system, who can submit to it, whether it can be upgraded, and its migration stage.
  - *What else stands in the way?* Any safeguard an attacker would also have to get past.
  - *What is it shared with?* Shared components (such as zkVMs or operator key sets) and trusted setups that other projects also build on.
- **Shared stack**: the components and trusted setups several projects depend on, since a break there reaches all of them at once.
- **Research**: a dated timeline of papers, advisories, computation records and statements about the curve's security, with how much review each claim has had.
- **Methodology**: how every figure, risk level and migration stage is decided, and what the numbers do and do not mean.

Each verifier is placed in one of three risk levels: **Direct exposure** (a forged proof is enough to cause a loss), **With safeguard** (something independent of the curve still stands in the way), or **Non-TVL dependency** (what would be lost is not money). Migration is tracked in stages from *No response* through *Plan announced*, *Testnet*, *Audited* and *Mainnet live* to *Completed*.

Value figures are refreshed every 6 hours from public sources (DefiLlama, ETHBEAT) and a few hand-curated figures with their sources. Everything else is curated by hand and backed by public evidence.

### What the numbers are not

The headline total measures **dependence**, not expected loss. It is not a prediction that funds will be stolen, it is not a rating of any project, and it is not investment advice. The same funds can be counted more than once when two verifiers guard them. See the [methodology](https://bn254.live/methodology/) for details.

## How to contribute

The site is only as good as its facts, and corrections from project teams and researchers are very welcome. Every change needs **at least one public source**: an announcement, paper, audit report, deployed contract, merged pull request or documentation page.

### Project teams: report a migration update

If your project has acknowledged the issue, published a plan, deployed a replacement or switched off its BN254 path, open a **[migration update](https://github.com/timfaner/bn254.live/issues/new?template=migration-update.yml)**. The form asks for:

- the project (as in its page URL, e.g. `tornado-cash`) and, optionally, which verifier;
- the new stage;
- a public link showing it;
- the date of the change, and any notes such as new contract addresses or the migration target.

Each project page also has a "Submit a migration update" link that fills in the project for you. The stage is updated once the source has been checked. Only **Completed**, meaning the BN254 path is actually turned off, removes a verifier from the total.

### Anyone: correct a fact or add a project

Spotted something wrong or missing: a project that verifies BN254 proofs, a safeguard we did not record, an outdated contract address, a wrong risk level?

- **The quick way:** [open an issue](https://github.com/timfaner/bn254.live/issues/new) describing the change and linking your source.
- **The direct way:** edit the file and open a pull request. Each project is one readable text file in [`registry/projects/`](registry/projects/), each shared component one in [`registry/components/`](registry/components/), and research entries are in [`registry/findings.yaml`](registry/findings.yaml). You can edit them right in GitHub's web editor; copying an existing project file is the easiest way to start a new one. Changes are checked automatically before they are merged.

Please read the [methodology](https://bn254.live/methodology/) first if you are proposing a risk level. In particular, a safeguard only counts if it **does not itself depend on BN254** and **takes effect before anything is lost**.

### Researchers: add a finding

New results, advisories, computation records or public statements about BN254's security belong in [`registry/findings.yaml`](registry/findings.yaml), or send them in an issue. Each entry records who made the claim, when, and how much review it has had (peer reviewed, preprint, unreviewed or disputed). The site never presents an unreviewed estimate as the established one: it shows the latest reviewed figure next to the latest claim.

### Rather not use GitHub?

Send the correction and its source by email to **i@bn254.live**, or reach out on [X](https://x.com/CyberpigeonB). See the [contact page](https://bn254.live/contact/).

## License

This project is licensed under the [GNU Affero General Public License v3.0](LICENSE) (AGPL-3.0-only). That covers the curated data in this repository as well as the site itself. You may use, copy and modify it, but anything you build from it, including a site or service that runs it over a network, must be released under the same license with its source made available.
