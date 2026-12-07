const inputs = [...document.querySelectorAll('input[data-months]')];
const out = document.getElementById('result');
const fmt = n => '£' + n.toFixed(2);

chrome.storage?.local.get('prices', ({ prices } = {}) => {
  if (prices) inputs.forEach(i => { if (prices[i.dataset.months] != null) i.value = prices[i.dataset.months]; });
});

document.getElementById('example').addEventListener('click', () => {
  const ex = { 1: 14.99, 3: 24.99, 12: 64.99 };
  inputs.forEach(i => { i.value = ex[i.dataset.months] ?? ''; });
  calc();
});
document.getElementById('calc').addEventListener('click', calc);

function calc() {
  const rows = inputs
    .map(i => ({ months: +i.dataset.months, price: parseFloat(i.value) }))
    .filter(r => r.price > 0);
  const saved = {}; rows.forEach(r => saved[r.months] = r.price);
  chrome.storage?.local.set({ prices: saved });
  if (!rows.length) { out.hidden = false; out.innerHTML = '<span class="err">Enter at least one plan price.</span>'; return; }
  const base = rows.find(r => r.months === 1);
  const best = rows.reduce((a, b) => (b.price / b.months < a.price / a.months ? b : a));
  let html = '<table><tr><th>Plan</th><th>Per month</th><th>Per year</th>' + (base ? '<th>Saving vs monthly</th>' : '') + '</tr>';
  rows.forEach(r => {
    const pm = r.price / r.months, py = pm * 12;
    const save = base ? (1 - pm / base.price) * 100 : null;
    html += `<tr><td>${r.months} mo${r === best ? ' ★' : ''}</td><td>${fmt(pm)}</td><td>${fmt(py)}</td>` +
      (base ? `<td>${save > 0.5 ? Math.round(save) + '%' : '–'}</td>` : '') + '</tr>';
  });
  html += '</table><p class="muted">★ lowest cost per month. A longer plan only saves money if you keep watching for the whole term.</p>';
  out.hidden = false; out.innerHTML = html;
}
