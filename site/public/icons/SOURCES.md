# Project icons

One file per registry project, named `<project-id>.png` (also `.webp`, `.svg`,
`.jpg`), resolved by convention at build time (`site/utils/icons.ts`). A project
without a file gets a generated monogram tile, so none of these is required.

All files below were fetched on 2026-12-09 and normalised to 96x96 PNG with
macOS `sips` (`-Z 96`, then padded to square). Nothing is loaded from these
URLs at runtime.

| Project id | Source |
| --- | --- |
| aztec | https://icons.llama.fi/aztec-connect.jpg (DefiLlama, "Aztec Connect") |
| base | https://icons.llama.fi/chains/rsz_base.jpg (DefiLlama chain icon) |
| eigenlayer | https://icons.llamao.fi/icons/protocols/eigencloud (DefiLlama, "EigenCloud", the current name of DefiLlama's EigenLayer entry) |
| hinkal | https://icons.llama.fi/hinkal.jpg (DefiLlama) |
| lighter | https://icons.llama.fi/lighter.jpg (DefiLlama) |
| linea | https://icons.llama.fi/chains/rsz_linea.jpg (DefiLlama chain icon) |
| mantle | https://icons.llama.fi/chains/rsz_mantle.jpg (DefiLlama chain icon) |
| openvm | https://github.com/openvm-org.png?size=128 (OpenVM's official GitHub organisation avatar; not on DefiLlama) |
| privacy-pools | https://icons.llama.fi/privacy-pools.jpg (DefiLlama) |
| railgun | https://icons.llama.fi/railgun.jpg (DefiLlama) |
| risc-zero | https://github.com/risc0.png?size=128 (RISC Zero's official GitHub organisation avatar; not on DefiLlama) |
| scroll | https://icons.llama.fi/chains/rsz_scroll.jpg (DefiLlama chain icon) |
| succinct-sp1 | https://icons.llamao.fi/icons/protocols/succinct (DefiLlama, "Succinct") |
| taiko | https://icons.llama.fi/chains/rsz_taiko.jpg (DefiLlama chain icon) |
| tornado-cash | https://icons.llama.fi/tornado-cash.jpg (DefiLlama) |
| world-id | https://icons.llama.fi/worldcoin.jpg (DefiLlama, "Worldcoin") |
| zksync-era | https://icons.llama.fi/zksync-era.jpg (DefiLlama) |

To add one: drop a square raster (64 to 128 px) named after the project id
into this folder and add a row here. If you use an SVG, strip scripts, event
handlers and external references first.
