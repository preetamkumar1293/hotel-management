// ====== GIFT VOUCHERS ======
const vTag = s => `<span class="tag ${{ active: 'green', redeemed: 'blue', expired: 'amber', void: 'red' }[s] || ''}">${esc({ void: 'cancelled' }[s] || s)}</span>`;
const vDisc = (v, bill) => Math.min(Math.round(bill * v.percent) / 100, v.max_discount);

routes.vouchers = async v => {
  if (!can('manager', 'accounts')) throw new Error('Managers and accounts only');
  v.innerHTML = head('Gift vouchers', can('manager') ? '<button class="btn" id="vnew">+ New voucher</button>' : '') + `
    <div class="card"><h2 style="margin-top:0">Check or redeem a voucher</h2>
      <form id="vlook" class="row"><input id="vcode" placeholder="Type or scan the voucher code, e.g. PPY-AK4J-NV75" autocomplete="off" style="flex:1;text-transform:uppercase"><button class="btn">Look up</button><a class="btn sec" href="#/scan">📷 Scan</a></form>
    </div>
    <div class="kpis" id="vk"></div>
    <div class="card flush"><div class="toolbar"><input id="vq" placeholder="Search code, guest name or phone" style="flex:1;min-width:180px">
      <select id="vst"><option value="">All</option><option value="active">Active</option><option value="redeemed">Redeemed</option><option value="expired">Expired</option><option value="void">Cancelled</option></select></div>
      <div class="scroll" id="vlist"></div></div>`;
  $('#vlook').onsubmit = e => guard(async () => { e.preventDefault(); const c = $('#vcode').value.trim(); if (!c) return; const r = await get('/api/vouchers/check?code=' + encodeURIComponent(c)); go('#/voucher/' + r.id); });
  const load = async () => {
    const d = await get(`/api/vouchers?q=${encodeURIComponent($('#vq').value.trim())}&status=${$('#vst').value}`);
    const act = d.rows.filter(r => r.state === 'active').length;
    $('#vk').innerHTML = [['tag', act, 'Active (in this list)', 'good'], ['check', d.redeemed_count, 'Redeemed so far', ''], ['wallet', money(d.discount_total), 'Discount given so far', '']]
      .map(([i, n, l, c]) => `<div class="kpi ${c}"><span class="ki">${ic(i, 20)}</span><span><div class="n">${n}</div><div class="l">${l}</div></span></div>`).join('');
    $('#vlist').innerHTML = d.rows.length ? `<table><tr><th>Code</th><th>Guest</th><th>Valid till</th><th>Status</th><th class="num hm">Discount given</th><th class="hm">Valid at</th></tr>${d.rows.map(r =>
      `<tr class="click" onclick="go('#/voucher/${r.id}')"><td class="bold">${esc(r.code)}</td><td>${esc(r.guest_name || '—')}<div class="small mute">${esc(r.guest_phone || '')}</div></td><td>${esc(r.expires_at)}</td><td>${vTag(r.state)}</td>
      <td class="num hm">${r.discount_given != null ? money(r.discount_given) : '—'}</td><td class="hm">${esc(r.property || 'All properties')}</td></tr>`).join('')}</table>` : '<div class="empty">No vouchers yet. Tap “+ New voucher” to create one.</div>';
  };
  let t; $('#vq').oninput = () => { clearTimeout(t); t = setTimeout(() => guard(load), 250); }; $('#vst').onchange = () => guard(load);
  if ($('#vnew')) $('#vnew').onclick = newVoucher;
  await load();
};

function newVoucher() {
  modal('New gift voucher', fields([
    { n: 'guest_name', label: 'Guest name (printed on the card, optional)' }, { n: 'guest_phone', label: 'Guest phone (optional)', type: 'tel' },
    { n: 'count', label: 'How many vouchers (1–50)', type: 'number', min: 1, value: 1 },
    { n: 'percent', label: 'Discount %', type: 'number', step: 'any', value: 15 }, { n: 'max_discount', label: 'Maximum discount (₹)', type: 'number', step: 'any', value: 4000 },
    { n: 'valid_days', label: 'Valid for (days from today)', type: 'number', min: 1, value: 90 },
    { n: 'property_id', label: 'Valid at', type: 'select', blank: 'All properties', opts: me.properties.map(p => [p.id, p.name]) },
    { n: 'note', label: 'Internal note (not printed)', type: 'textarea' }]),
    { submitLabel: 'Create', onSubmit: async (f, d) => { const r = await post('/api/vouchers', d); closeModal(); toast(r.ids.length > 1 ? r.ids.length + ' vouchers created' : 'Voucher created'); go(r.ids.length === 1 ? '#/voucher/' + r.ids[0] : '#/vouchers'); route(); } });
}

routes.voucher = async (v, id) => {
  if (!can('manager', 'accounts')) throw new Error('Managers and accounts only');
  const x = await get('/api/vouchers/' + id);
  const stamp = { redeemed: 'REDEEMED', void: 'CANCELLED', expired: 'EXPIRED' }[x.state] || '';
  const canShare = !!(navigator.canShare && navigator.canShare({ files: [new File([''], 'a.png', { type: 'image/png' })] }));
  const row = (l, val) => val ? `<div class="row sb" style="padding:6px 0;border-bottom:1px solid var(--line,#eef0f5)"><span class="mute">${l}</span><span style="text-align:right">${val}</span></div>` : '';
  const pickP = needsPick() && !x.property_id;
  v.innerHTML = head(`<a href="#/vouchers" class="mute" style="font-size:14px">← Vouchers</a><br>${esc(x.code)} ${vTag(x.state)}`) + `<div class="vc-grid">
    <div><canvas id="vcv" class="vc-preview"></canvas>
      <div class="row" style="margin-top:12px"><button class="btn" id="vdl">⬇ Download card (PNG)</button>${canShare ? '<button class="btn sec" id="vsh">Share (WhatsApp…)</button>' : ''}</div>
      <p class="small mute">Send the image to the guest, or print it. The code on it is checked here when they book.</p></div>
    <div>
      <div class="card"><h2 style="margin-top:0">Details</h2>
        ${row('Guest', esc(x.guest_name || '—'))}${row('Phone', esc(x.guest_phone || ''))}${row('Offer', `${+x.percent}% off, up to ${money(x.max_discount)}`)}${row('Valid till', esc(x.expires_at))}${row('Valid at', esc(x.property || 'All properties'))}
        ${row('Issued', `${esc(String(x.issued_at).slice(0, 10))}${x.issued_name ? ' by ' + esc(x.issued_name) : ''}`)}${row('Note', esc(x.note || ''))}
        ${x.state === 'redeemed' ? row('Used on', esc(x.redeemed_at)) + row('Used at', esc(x.redeemed_property || '')) + row('Bill amount', money(x.bill_amount)) + row('Discount given', `<b>${money(x.discount_given)}</b>`) + row('Booking ref', esc(x.booking_ref || '')) + row('Handled by', esc(x.redeemed_name || '')) : ''}
        ${x.state === 'void' ? row('Cancelled', esc(x.void_reason || 'No reason given')) : ''}
      </div>
      ${x.state === 'active' ? `<div class="card"><div class="vc-ok">✔ Valid. Ready to use.</div>
        <form id="vred"><h2>Apply to a bill</h2>
          ${fields([...(pickP ? [{ n: 'property_id', label: 'Property', type: 'select', blank: '— choose property —', req: true, opts: me.properties.map(p => [p.id, p.name]) }] : []), { n: 'bill_amount', label: 'Room tariff / bill amount eligible for discount (₹)', type: 'number', step: 'any', req: true, ph: 'e.g. 12000' }, { n: 'booking_ref', label: 'Booking / invoice reference (optional)' }])}
          <div id="vcalc" class="vc-big" style="margin:10px 0;color:var(--brand,#2f6bff)">Enter the bill to see the discount</div><div class="err" id="verr"></div>
          <button class="btn">Apply discount &amp; mark as used</button></form></div>` : `<div class="card"><div class="vc-no">${esc({ redeemed: 'Already used. This voucher cannot be used again.', void: 'This voucher was cancelled.', expired: 'This voucher has expired (' + x.expires_at + ').' }[x.state] || '')}</div></div>`}
      ${x.state === 'active' && can('manager') ? '<button class="btn sec" id="vvoid" style="margin-top:4px">Cancel this voucher</button>' : ''}
    </div></div>`;
  const cv = $('#vcv'); await renderVoucherCard(cv, x, { stamp });
  const blob = () => new Promise(ok => cv.toBlob(ok, 'image/png'));
  $('#vdl').onclick = async () => { const b = await blob(); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `Gift-Voucher-${x.code}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
  if ($('#vsh')) $('#vsh').onclick = () => guard(async () => { const f = new File([await blob()], `Gift-Voucher-${x.code}.png`, { type: 'image/png' }); await navigator.share({ files: [f], title: 'Papppy Stays gift voucher', text: `Your Papppy Stays gift voucher: ${x.code}` }).catch(() => { }); });
  if ($('#vred')) {
    const inp = $('#vred [name=bill_amount]');
    inp.oninput = () => { const b = Number(inp.value); $('#vcalc').innerHTML = b > 0 ? `Discount ${money(vDisc(x, b))} · Guest pays ${money(b - vDisc(x, b))}` : 'Enter the bill to see the discount'; };
    $('#vred').onsubmit = async e => {
      e.preventDefault(); const d = readForm(e.target); const b = Number(d.bill_amount); if (!(b > 0)) return;
      if (!confirm(`Apply ${money(vDisc(x, b))} discount on a ${money(b)} bill?\nThis marks the voucher as used and cannot be undone.`)) return;
      const btn = e.target.querySelector('button.btn'); btn.disabled = true;
      try { const r = await post('/api/vouchers/redeem', { code: x.code, ...d }); toast(`Discount ${money(r.discount)} applied. Guest pays ${money(r.payable)}`); route(); } catch (er) { $('#verr').textContent = er.message; btn.disabled = false; }
    };
  }
  if ($('#vvoid')) $('#vvoid').onclick = () => modal('Cancel voucher', fields([{ n: 'reason', label: 'Reason (optional)' }]) + '<p class="small mute">A cancelled voucher can no longer be used.</p>', { submitLabel: 'Cancel voucher', onSubmit: async (f, d) => { await post(`/api/vouchers/${x.id}/void`, d); closeModal(); route(); } });
};
