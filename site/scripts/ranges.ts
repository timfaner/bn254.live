/**
 * Range buttons for charts with pre-rendered panels. Markup: a container with
 * [data-ranged], a hidden [data-ranges] group of button[data-range], and one
 * [data-panel] per range (all but the default hidden). Without JS only the
 * default panel shows and the buttons stay hidden.
 */
for (const chart of document.querySelectorAll<HTMLElement>('[data-ranged]:not([data-ranged-ready])')) {
  chart.dataset.rangedReady = '';
  const group = chart.querySelector<HTMLElement>('[data-ranges]');
  if (!group) continue;
  group.hidden = false;
  group.addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-range]');
    if (!button) return;
    for (const b of group.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b === button));
    for (const panel of chart.querySelectorAll<HTMLElement>('[data-panel]')) {
      panel.hidden = panel.dataset.panel !== button.dataset.range;
    }
  });
}
