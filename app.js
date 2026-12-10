/* Sistem Analisa MPT4 Bahasa Melayu — frontend */
'use strict';
const APP_VER = '2026-12-10c';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
let D = null;
const S = { ujian: '', kelas: '', panel: 'dashboard', murid: '', fKem: '', fTop: '', ambang: 50, intv: '', pra: '', pasca: '', ppMode: 'ujian', adminTab: 'tetapan', printAll: false, oprAll: false };
function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
let PIN = store('mpt4bm_pin') || '';

/* ---------- util ---------- */
function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function r1(n) { return Math.round(n * 10) / 10; }
function fmt(n, d = 1) { return n == null || isNaN(n) ? '–' : (Math.round(n * Math.pow(10, d)) / Math.pow(10, d)).toString(); }
function toast(msg, err) { const t = $('#toast'); t.textContent = msg; t.className = 'toast show' + (err ? ' err' : ''); clearTimeout(t._t); t._t = setTimeout(() => t.className = 'toast', 3200); }
function bar(label, pct, cls, right) {
  const p = pct == null ? 0 : Math.max(0, Math.min(100, pct));
  return `<div class="bar-row"><span>${esc(label)}</span><div class="bar"><i class="${cls || clsFor(pct)}" style="width:${p}%"></i></div><b class="n">${right != null ? esc(right) : (pct == null ? '–' : fmt(pct, 0) + '%')}</b></div>`;
}
function clsFor(p) { return p == null ? '' : p >= 70 ? 'g' : p >= 50 ? 'y' : 'r'; }
function stCls(p) { return p == null ? 's-na' : p >= 70 ? 's-ok' : p >= 50 ? 's-mid' : 's-no'; }
function download(name, text, type) {
  const blob = new Blob(['﻿' + text], { type: type || 'text/csv;charset=utf-8' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function csvCell(v) { v = String(v == null ? '' : v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
function today() { return new Date().toISOString().slice(0, 10); }
function shortName(n) { return String(n || '').replace(/\s+(BIN|BINTI|BT|B\.|A\/L|A\/P)\s+.*/i, ''); }

/* ---------- API ---------- */
function apiReady() { return typeof API_URL === 'string' && /^https:\/\/script\.google\.com\/.+\/exec$/.test(API_URL); }
function netMsg(e) {
  if (e && e.name === 'AbortError') return 'Pelayan Google lambat menjawab. Cuba sekali lagi.';
  if (e && /fetch|network|load failed/i.test(e.message)) return 'Tiada sambungan internet, atau URL API salah / akses Web App bukan "Anyone".';
  return (e && e.message) || 'Ralat tidak diketahui';
}
async function fetchJson(url, opt, ms) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), ms || 60000);
  try {
    const r = await fetch(url, Object.assign({ signal: ctl.signal }, opt || {}));
    const txt = await r.text();
    try { return JSON.parse(txt); } catch (e) { throw new Error('Jawapan pelayan tidak sah. Pastikan Apps Script sudah di-deploy (New version) dan akses "Anyone".'); }
  } finally { clearTimeout(t); }
}
async function apiGet(fresh) {
  const j = await fetchJson(API_URL + '?action=getAll' + (fresh ? '&fresh=1' : '') + '&t=' + Date.now());
  if (!j.ok) throw new Error(j.error || 'Ralat pelayan');
  return j.data;
}
async function apiPost(action, payload, btn) {
  if (!PIN) { toast('Sila log masuk admin dahulu.', true); go('admin'); throw new Error('no pin'); }
  if (btn) { btn.disabled = true; btn._t = btn.textContent; btn.textContent = 'Menyimpan…'; }
  try {
    const j = await fetchJson(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ action, pin: PIN }, payload || {})) });
    if (!j.ok) { if (/PIN/.test(j.error)) { PIN = ''; store('mpt4bm_pin', null); } throw new Error(j.error); }
    return j.data;
  } catch (e) {
    if (e.message !== 'no pin') toast(netMsg(e), true);
    throw e;
  } finally { if (btn) { btn.disabled = false; btn.textContent = btn._t; } }
}

/* ---------- model ---------- */
function T() { return (D && D.tetapan) || {}; }
function items() {
  const list = (D.item || []).slice().sort((a, b) => ITEM_ORDER.indexOf(a.kod) - ITEM_ORDER.indexOf(b.kod));
  list.forEach(i => { i.max = Number(i.markah_penuh) || 1; });
  return list;
}
function itemMap() { const m = {}; items().forEach(i => m[i.kod] = i); return m; }
function totalMax() { return items().reduce((s, i) => s + i.max, 0) || 50; }
function topikList() { const s = []; items().forEach(i => { if (s.indexOf(i.topik) < 0) s.push(i.topik); }); return s; }
function bands() {
  const raw = T().gred || 'A:80:Cemerlang|B:65:Kepujian|C:50:Memuaskan|D:35:Harapan|E:0:Lemah';
  return raw.split('|').map(x => { const p = x.split(':'); return { g: p[0], min: Number(p[1]) || 0, t: p[2] || '' }; }).sort((a, b) => b.min - a.min);
}
function gradeOf(p) { if (p == null) return { g: '–', t: '' }; return bands().find(b => p >= b.min) || { g: 'E', t: '' }; }
function passMin() { const c = bands().find(b => b.g === 'C'); return c ? c.min : 50; }
function bandOf(p) { return BAND.find(b => p >= b.min) || BAND[BAND.length - 1]; }
function kelasList() { const s = []; (D.murid || []).forEach(m => { if (m.kelas && s.indexOf(m.kelas) < 0) s.push(m.kelas); }); return s.sort(); }
function muridKelas() { return (D.murid || []).filter(m => !S.kelas || m.kelas === S.kelas).sort((a, b) => String(a.nama).localeCompare(String(b.nama))); }
function ujianById(id) { return (D.ujian || []).find(u => u.id === id); }
function muridById(id) { return (D.murid || []).find(m => m.id === id); }
function markRow(uid, mid) { return (D.markah || []).find(r => r.ujian_id === uid && r.murid_id === mid); }
function catatan(k) { const c = (D.catatan || []).find(x => x.kunci === k); return c ? c.nilai : ''; }

function studentRes(uid, m) {
  const row = markRow(uid, m.id);
  const res = { m, row, hasItems: false, pct: null, raw: null, sc: {}, topik: {}, kem: {}, weak: [], strong: [] };
  if (!row) return res;
  const its = items();
  res.hasItems = its.some(i => row[i.kod] !== '' && row[i.kod] != null);
  if (res.hasItems) {
    let raw = 0;
    its.forEach(i => {
      const v = Number(row[i.kod]) || 0; res.sc[i.kod] = v; raw += v;
      [['topik', i.topik], ['kem', i.kemahiran]].forEach(([k, name]) => {
        const o = res[k][name] || (res[k][name] = { got: 0, max: 0, items: [] }); o.got += v; o.max += i.max; o.items.push(i.kod);
      });
    });
    Object.values(res.topik).concat(Object.values(res.kem)).forEach(o => o.pct = o.max ? o.got / o.max * 100 : null);
    res.raw = raw; res.pct = raw / totalMax() * 100;
    Object.keys(res.topik).forEach(t => { if (res.topik[t].pct < S.ambang) res.weak.push(t); else if (res.topik[t].pct >= 80) res.strong.push(t); });
    res.weak.sort((a, b) => res.topik[a].pct - res.topik[b].pct);
  } else if (row.jumlah_peratus !== '' && row.jumlah_peratus != null) {
    res.pct = Number(row.jumlah_peratus); res.raw = r1(res.pct / 100 * totalMax());
    res.weak = bandOf(res.pct).fokus.slice();
  }
  return res;
}
function classRes(uid) { uid = uid || S.ujian; return muridKelas().map(m => studentRes(uid, m)).filter(r => r.pct != null); }
function itemStats(list) {
  const withI = list.filter(r => r.hasItems);
  const n = withI.length; if (!n) return null;
  const sorted = withI.slice().sort((a, b) => b.raw - a.raw);
  const k = Math.max(1, Math.round(n * 0.27));
  const up = sorted.slice(0, k), lo = sorted.slice(-k);
  const out = {};
  items().forEach(i => {
    const p = withI.reduce((s, r) => s + r.sc[i.kod] / i.max, 0) / n;
    const mast = withI.filter(r => r.sc[i.kod] / i.max >= S.ambang / 100).length;
    const pu = up.reduce((s, r) => s + r.sc[i.kod] / i.max, 0) / up.length;
    const pl = lo.reduce((s, r) => s + r.sc[i.kod] / i.max, 0) / lo.length;
    out[i.kod] = { p, mast, n, di: pu - pl, avg: p * i.max };
  });
  return out;
}
function topikStats(list) {
  const withI = list.filter(r => r.hasItems);
  const out = {};
  topikList().forEach(t => {
    const vals = withI.map(r => r.topik[t] ? r.topik[t].pct : null).filter(v => v != null);
    out[t] = { avg: vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null, n: vals.length,
      lemah: withI.filter(r => r.topik[t] && r.topik[t].pct < S.ambang), mast: withI.filter(r => r.topik[t] && r.topik[t].pct >= S.ambang).length };
  });
  return out;
}
function kemStats(list) {
  const withI = list.filter(r => r.hasItems); const out = {};
  KEMAHIRAN.forEach(k => { const v = withI.map(r => r.kem[k] && r.kem[k].pct).filter(x => x != null); out[k] = v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; });
  return out;
}

/* ---------- print header ---------- */
function logoTag(cls) { return T().logo ? `<img class="${cls || ''}" src="${esc(T().logo)}" alt="Logo sekolah">` : ''; }
function printHead(title) {
  const u = ujianById(S.ujian);
  return `<div class="print-head">${logoTag()}<div><b>${esc(T().nama_sekolah || '')}</b>${esc(title)} · ${esc(T().subjek || 'BAHASA MELAYU')} · ${esc(u ? u.nama_ujian : '')} · Kelas: ${esc(S.kelas || 'Semua')} · Tahun ${esc(T().tahun || '')}</div></div>`;
}
function head(title, extra) {
  return `${printHead(title)}<div class="panel-head"><h2>${esc(title)}</h2><div class="actions">${extra || ''}<button class="btn ghost sm" onclick="doPrint()">🖨️ Cetak</button></div></div>`;
}
function doPrint() { window.print(); }
window.addEventListener('afterprint', () => { if (S.printAll || S.oprAll) { S.printAll = false; S.oprAll = false; render(); } });
function noData() {
  return `<div class="card"><p>Tiada markah untuk ujian/kelas ini. Pergi ke <a href="#admin">Panel Admin</a> untuk isi markah atau import CSV.</p></div>`;
}
function itemNote(list) {
  const withI = list.filter(r => r.hasItems).length;
  if (!list.length) return '';
  if (withI === 0) return `<div class="note">⚠️ Ujian ini hanya ada <b>markah keseluruhan</b>. Analisa item, topik dan kemahiran yang tepat memerlukan <b>markah setiap soalan (A1–D14)</b>. Isi di <a href="#admin">Panel Admin › Isi Markah</a> atau import CSV. Buat masa ini cadangan dibuat <b>secara anggaran ikut band markah</b>.</div>`;
  if (withI < list.length) return `<div class="note">Markah item lengkap bagi ${withI} daripada ${list.length} murid. Murid tanpa markah item dianalisa secara anggaran ikut band markah.</div>`;
  return '';
}
function editable(key, label, rows) {
  const v = catatan(key);
  return `<div class="ed"><label class="small muted"><b>${esc(label)}</b></label>
    <textarea rows="${rows || 3}" data-key="${esc(key)}" oninput="noteInput(this)" ${PIN ? '' : 'readonly placeholder="Log masuk admin untuk menulis catatan"'}>${esc(v)}</textarea>
    ${PIN ? `<span class="small muted">💾 Auto-simpan</span>` : ''}</div>`;
}
function noteInput(ta) { DRAFT.c[ta.dataset.key] = ta.value; draftSave(); applyDraft(); scheduleFlush(1500); }
const ctx = () => `${S.ujian}|${S.kelas || 'SEMUA'}`;

/* ================= PANELS ================= */
function renderDashboard() {
  const list = classRes(); const el = $('#p-dashboard');
  if (!list.length) { el.innerHTML = head('Ringkasan Prestasi') + noData(); return; }
  const n = list.length, avg = list.reduce((s, r) => s + r.pct, 0) / n;
  const lulus = list.filter(r => r.pct >= passMin()).length;
  const gd = {}; bands().forEach(b => gd[b.g] = 0); list.forEach(r => gd[gradeOf(r.pct).g]++);
  const bd = {}; BAND.forEach(b => bd[b.nama] = 0); list.forEach(r => bd[bandOf(r.pct).nama]++);
  const ks = kemStats(list), ts = topikStats(list);
  const sorted = list.slice().sort((a, b) => b.pct - a.pct);
  const hasI = list.some(r => r.hasItems);
  const weakT = Object.keys(ts).filter(t => ts[t].avg != null).sort((a, b) => ts[a].avg - ts[b].avg);
  const maxV = Math.max.apply(null, list.map(r => r.pct)), minV = Math.min.apply(null, list.map(r => r.pct));
  let ins = [];
  ins.push(`Purata kelas <b>${fmt(avg)}%</b> (Gred ${gradeOf(avg).g}); ${lulus}/${n} murid (${fmt(lulus / n * 100, 0)}%) mencapai gred C ke atas.`);
  ins.push(`${gd.D + (gd.E || 0)} murid berada di gred D/E dan perlu intervensi segera.`);
  if (hasI && weakT.length) ins.push(`Topik paling lemah: <b>${weakT.slice(0, 3).map(esc).join(', ')}</b>.`);
  else ins.push('Isi markah item untuk mengenal pasti topik paling lemah dengan tepat.');
  el.innerHTML = head('Ringkasan Prestasi') + itemNote(list) + `
  <div class="grid g4">
    <div class="kpi"><div class="l">Bil. murid</div><div class="v">${n}</div></div>
    <div class="kpi"><div class="l">Purata (%)</div><div class="v">${fmt(avg)}</div></div>
    <div class="kpi"><div class="l">Lulus (≥ C)</div><div class="v">${fmt(lulus / n * 100, 0)}%</div></div>
    <div class="kpi"><div class="l">Tertinggi / Terendah</div><div class="v">${fmt(maxV, 0)} / ${fmt(minV, 0)}</div></div>
  </div>
  <div class="grid g2" style="margin-top:12px">
    <div class="card"><h3>Taburan Gred</h3>${bands().map(b => bar(`${b.g} ${b.t} (≥${b.min})`, gd[b.g] / n * 100, b.g <= 'B' ? 'g' : b.g === 'C' ? 'y' : 'r', gd[b.g])).join('')}</div>
    <div class="card"><h3>Kumpulan Intervensi</h3>${BAND.map((b, i) => bar(`${b.nama} (≥${b.min}%)`, bd[b.nama] / n * 100, i <= 1 ? 'g' : i === 2 ? 'y' : 'r', bd[b.nama])).join('')}
      <p class="small muted">Murid dikumpul ikut peratus markah untuk merancang intervensi berbeza.</p></div>
  </div>
  ${hasI ? `<div class="grid g2">
    <div class="card"><h3>Penguasaan Ikut Kemahiran</h3>${KEMAHIRAN.map(k => bar(k, ks[k])).join('')}</div>
    <div class="card"><h3>Penguasaan Ikut Topik (purata %)</h3>${Object.keys(ts).map(t => bar(t, ts[t].avg)).join('')}</div>
  </div>` : ''}
  <div class="card"><h3>Dapatan Utama</h3><ul>${ins.map(x => `<li>${x}</li>`).join('')}</ul></div>
  <div class="grid g2">
    <div class="card"><h3>5 Terbaik</h3>${rankTbl(sorted.slice(0, 5))}</div>
    <div class="card"><h3>5 Perlu Perhatian</h3>${rankTbl(sorted.slice(-5).reverse())}</div>
  </div>
  <div class="card"><h3>Senarai Penuh Kelas</h3>${rankTbl(sorted, true)}</div>`;
}
function rankTbl(list, full) {
  return `<div class="tbl-wrap"><table><thead><tr><th>#</th><th>Nama</th><th class="c">%</th><th class="c">Gred</th>${full ? '<th>Band / Fokus</th>' : ''}</tr></thead><tbody>${list.map((r, i) => {
    const g = gradeOf(r.pct); return `<tr class="click" onclick="openProfil('${r.m.id}')"><td>${i + 1}</td><td>${esc(r.m.nama)}</td><td class="c">${fmt(r.pct, 0)}</td><td class="c"><span class="chip ${g.g <= 'B' ? 'g' : g.g === 'C' ? 'y' : 'r'}">${esc(g.g)}</span></td>${full ? `<td class="small">${esc(bandOf(r.pct).nama)}${r.weak.length ? ' · ' + esc(r.weak.slice(0, 2).join(', ')) : ''}</td>` : ''}</tr>`;
  }).join('')}</tbody></table></div>`;
}

function renderItem() {
  const list = classRes(); const st = itemStats(list); const its = items();
  const byKem = {}, byAras = {};
  its.forEach(i => { byKem[i.kemahiran] = (byKem[i.kemahiran] || 0) + i.max; byAras[i.aras] = (byAras[i.aras] || 0) + i.max; });
  const tm = totalMax();
  const interp = p => p == null ? '' : p > 0.7 ? '<span class="chip g">Mudah</span>' : p >= 0.3 ? '<span class="chip y">Sederhana</span>' : '<span class="chip r">Sukar</span>';
  const dI = d => d >= 0.4 ? 'Sangat baik' : d >= 0.3 ? 'Baik' : d >= 0.2 ? 'Sederhana' : 'Lemah (semak item)';
  $('#p-item').innerHTML = head('Pemetaan Item ↔ DSKP & Analisa Item') + `
  <div class="card"><h3>Jadual Spesifikasi Ujian (JSU) — MPT4 BM ${esc(T().tahun || '')}</h3>
   <p class="small muted">Kertas 041: Bahagian A (10m), B (10m), C (10m), D (20m) = ${tm} markah. Peratus = markah ÷ ${tm} × 100.</p>
   <div class="grid g2"><div>${Object.keys(byKem).map(k => bar(k, byKem[k] / tm * 100, '', byKem[k] + 'm')).join('')}</div>
   <div>${Object.keys(byAras).map(k => bar('Aras: ' + k, byAras[k] / tm * 100, '', byAras[k] + 'm')).join('')}</div></div></div>
  <div class="card"><h3>Pemetaan Setiap Item</h3>
  <div class="tbl-wrap"><table><thead><tr><th>Item</th><th>Bhg</th><th class="c">Mkh</th><th>Kemahiran</th><th>Topik / Subtopik</th><th>SK / SP DSKP</th><th>Aras</th><th>Apa yang diuji</th>
  ${st ? '<th class="c">Purata</th><th class="c">% Kuasai</th><th class="c">Indeks Kesukaran (p)</th><th class="c">Indeks Diskriminasi</th>' : ''}</tr></thead><tbody>
  ${its.map(i => { const s = st && st[i.kod]; return `<tr><td><b>${esc(i.kod)}</b></td><td>${esc(i.bahagian)}</td><td class="c">${i.max}</td><td>${esc(i.kemahiran)}</td><td><b>${esc(i.topik)}</b><br><span class="small muted">${esc(i.subtopik)}</span></td><td>${esc(i.sk)} · <b>${esc(i.sp)}</b><br><span class="small muted">${esc(i.huraian_sp)}</span></td><td>${esc(i.aras)}</td><td class="small">${esc(i.huraian_item)}</td>
   ${s ? `<td class="c">${fmt(s.avg)}/${i.max}</td><td class="c ${stCls(s.mast / s.n * 100)}">${fmt(s.mast / s.n * 100, 0)}%<br><span class="small">${s.mast}/${s.n}</span></td><td class="c">${fmt(s.p, 2)}<br>${interp(s.p)}</td><td class="c">${fmt(s.di, 2)}<br><span class="small">${dI(s.di)}</span></td>` : ''}</tr>`; }).join('')}
  </tbody></table></div>
  ${st ? '<p class="small muted">p = purata skor ÷ markah penuh (p&gt;0.7 mudah, 0.3–0.7 sederhana, &lt;0.3 sukar). Indeks diskriminasi = p kumpulan atas 27% − p kumpulan bawah 27%. Menguasai = skor item ≥ ' + S.ambang + '% markah item.</p>' : itemNote(list)}
  </div>
  <div class="card small muted">Catatan: Halaman 5 (Bahan 1 untuk soalan 7) tiada dalam salinan imbasan yang dimuat naik; soalan 7 dipetakan sebagai soalan bahan grafik (SP 2.2.1) berdasarkan arahan soalan.</div>`;
}

function filterBar(withAmbang) {
  const tl = topikList().filter(t => !S.fKem || (items().find(i => i.topik === t) || {}).kemahiran === S.fKem);
  return `<div class="card no-print form">
   <label>Kemahiran<select onchange="S.fKem=this.value;S.fTop='';render()"><option value="">Semua kemahiran</option>${KEMAHIRAN.map(k => `<option ${S.fKem === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
   <label>Topik<select onchange="S.fTop=this.value;render()"><option value="">Semua topik</option>${tl.map(t => `<option ${S.fTop === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
   ${withAmbang ? `<label>Ambang menguasai (%)<select onchange="S.ambang=Number(this.value);render()">${[40, 50, 60, 70].map(a => `<option ${S.ambang === a ? 'selected' : ''}>${a}</option>`).join('')}</select></label>` : ''}
  </div>`;
}
function filteredItems() { return items().filter(i => (!S.fKem || i.kemahiran === S.fKem) && (!S.fTop || i.topik === S.fTop)); }

function renderMatriks() {
  const list = classRes(); const el = $('#p-matriks');
  if (!list.length) { el.innerHTML = head('Matriks Penguasaan Murid') + noData(); return; }
  const its = filteredItems(); const st = itemStats(list);
  el.innerHTML = head('Matriks Penguasaan Murid × Item') + filterBar(true) + itemNote(list) + `
  <div class="legend"><span><b class="s-ok" style="background:#e3f4ea"></b>Kuasai (≥70%)</span><span><b style="background:#fff4d6"></b>Separa (50–69%)</span><span><b style="background:#fbe5e2"></b>Belum kuasai (&lt;50%)</span><span><b style="background:#f1f3f6"></b>Tiada data item</span></div>
  <div class="tbl-wrap"><table class="hm"><thead><tr><th class="sticky">Nama murid</th>${its.map(i => `<th class="c" title="${esc(i.topik + ' — ' + i.subtopik)}">${esc(i.kod)}<br><span class="small">${i.max}m</span></th>`).join('')}<th class="c">Jumlah</th><th class="c">%</th><th class="c">Gred</th><th>Topik lemah</th></tr></thead><tbody>
  ${list.sort((a, b) => b.pct - a.pct).map(r => `<tr class="click" onclick="openProfil('${r.m.id}')"><td class="sticky">${esc(r.m.nama)}</td>${its.map(i => {
    if (!r.hasItems) return '<td class="cell s-na">·</td>';
    const v = r.sc[i.kod]; const p = v / i.max * 100; return `<td class="cell ${stCls(p)}">${fmt(v, 1)}</td>`;
  }).join('')}<td class="c">${fmt(r.raw, 1)}</td><td class="c"><b>${fmt(r.pct, 0)}</b></td><td class="c">${gradeOf(r.pct).g}</td><td class="small">${esc(r.weak.slice(0, 3).join(', '))}${r.hasItems ? '' : ' <i>(anggaran)</i>'}</td></tr>`).join('')}
  ${st ? `<tr><td class="sticky"><b>% murid menguasai</b></td>${its.map(i => `<td class="cell ${stCls(st[i.kod].mast / st[i.kod].n * 100)}">${fmt(st[i.kod].mast / st[i.kod].n * 100, 0)}</td>`).join('')}<td colspan="4"></td></tr>` : ''}
  </tbody></table></div><p class="small muted landscape-hint">Tip cetak: pilih orientasi <b>Landskap</b> untuk matriks penuh.</p>`;
}

function openProfil(id) { S.murid = id; go('profil'); }
function profilDoc(r) {
  const u = ujianById(S.ujian); const g = gradeOf(r.pct);
  const its = items(); const tps = Object.keys(r.topik);
  const weak = r.weak.slice(0, 4);
  const others = (D.ujian || []).filter(x => x.id !== S.ujian).map(x => ({ u: x, r: studentRes(x.id, r.m) })).filter(x => x.r.pct != null);
  const progs = (D.intervensi || []).filter(p => String(p.murid_ids || '').split(',').indexOf(r.m.id) >= 0);
  return `<div class="doc pb">
  <div class="doc-head">${logoTag()}<div class="t"><b>${esc(T().nama_sekolah || '')}</b><span>PROFIL PRESTASI MURID — ${esc(T().subjek || 'BAHASA MELAYU')} · ${esc(u ? u.nama_ujian : '')} · ${esc(T().tahun || '')}</span></div></div>
  <table class="kv"><tbody>
   <tr><td>Nama murid</td><td><b>${esc(r.m.nama)}</b></td></tr>
   <tr><td>Kelas</td><td>${esc(r.m.kelas)}</td></tr>
   <tr><td>Markah / Peratus</td><td><b>${fmt(r.raw, 1)} / ${totalMax()}</b> &nbsp;·&nbsp; <b>${fmt(r.pct, 0)}%</b> &nbsp;·&nbsp; Gred <b>${esc(g.g)}</b> (${esc(g.t)})</td></tr>
   <tr><td>Kategori intervensi</td><td>${esc(bandOf(r.pct).nama)} — <span class="small">${esc(bandOf(r.pct).teks)}</span></td></tr>
  </tbody></table>
  ${r.hasItems ? `
  <div class="two" style="margin-top:10px">
   <div><h3>Penguasaan Kemahiran</h3>${KEMAHIRAN.map(k => r.kem[k] ? bar(k, r.kem[k].pct, null, fmt(r.kem[k].got, 1) + '/' + r.kem[k].max) : '').join('')}</div>
   <div><h3>Penguasaan Topik</h3>${tps.map(t => bar(t, r.topik[t].pct)).join('')}</div>
  </div>
  <h3>Analisa Setiap Item</h3>
  <div class="tbl-wrap"><table><thead><tr><th>Item</th><th>Topik / SP</th><th class="c">Skor</th><th class="c">Status</th></tr></thead><tbody>
  ${its.map(i => { const v = r.sc[i.kod], p = v / i.max * 100; return `<tr><td>${esc(i.kod)}</td><td>${esc(i.subtopik)} <span class="small muted">(${esc(i.sp)})</span></td><td class="c">${fmt(v, 1)}/${i.max}</td><td class="c ${stCls(p)}">${p >= 70 ? 'Kuasai' : p >= 50 ? 'Separa' : 'Belum'}</td></tr>`; }).join('')}
  </tbody></table></div>` : `<div class="note" style="margin-top:10px">Markah item belum diisi. Analisa di bawah ialah anggaran berdasarkan band markah keseluruhan.</div>`}
  <div class="two" style="margin-top:10px">
   <div><h3>Kekuatan</h3><p>${(r.hasItems ? (r.strong.length ? r.strong : tps.filter(t => r.topik[t].pct >= 70)) : (r.pct >= 65 ? ['Kemahiran asas tatabahasa dan pemahaman'] : [])).map(t => `<span class="chip g">${esc(t)}</span>`).join(' ') || '—'}</p></div>
   <div><h3>Kemahiran Perlu Dibaiki</h3><ul>${weak.map(t => `<li><b>${esc(t)}</b> <span class="small muted">(SP ${esc((TOPIK[t] || {}).sp || '')})</span>${r.hasItems && r.topik[t] ? ' — ' + fmt(r.topik[t].pct, 0) + '%' : ''}</li>`).join('') || '<li>Tiada — teruskan pengayaan</li>'}</ul></div>
  </div>
  <h3>Cadangan Intervensi</h3>
  <ol>${weak.map(t => { const P = (TOPIK[t] || {}).program; return P ? `<li><b>${esc(P.nama)}</b>: ${esc(P.aktiviti.slice(0, 2).join(' '))}</li>` : ''; }).join('') || '<li>Aktiviti pengayaan: karangan kreatif, peribahasa, soalan KBAT aras tinggi.</li>'}</ol>
  ${progs.length ? `<p><b>Program disertai:</b> ${progs.map(p => esc(p.nama_program)).join(', ')}</p>` : ''}
  ${others.length ? `<h3>Perbandingan Ujian Lain</h3><table><thead><tr><th>Ujian</th><th class="c">%</th><th class="c">Gred</th><th class="c">Beza</th></tr></thead><tbody>${others.map(x => `<tr><td>${esc(x.u.nama_ujian)}</td><td class="c">${fmt(x.r.pct, 0)}</td><td class="c">${gradeOf(x.r.pct).g}</td><td class="c">${fmt(x.r.pct - r.pct, 0)}</td></tr>`).join('')}</tbody></table>` : ''}
  ${S.printAll ? `<p><b>Catatan guru:</b> ${esc(catatan('profil|' + S.ujian + '|' + r.m.id)) || '................................................................'}</p>` : editable('profil|' + S.ujian + '|' + r.m.id, 'Catatan guru / komitmen murid & ibu bapa (dialog prestasi)', 3)}
  <div class="sign"><div>Guru Mata Pelajaran<br>${esc(T().guru_subjek || '')}</div><div>Ibu Bapa / Penjaga</div></div>
  </div>`;
}
function renderProfil() {
  const list = classRes(); const el = $('#p-profil');
  if (!list.length) { el.innerHTML = head('Profil Murid') + noData(); return; }
  if (!S.murid || !list.find(r => r.m.id === S.murid)) S.murid = list[0].m.id;
  const sel = `<div class="card no-print form"><label class="full">Pilih murid<select onchange="S.murid=this.value;render()">${list.map(r => `<option value="${r.m.id}" ${r.m.id === S.murid ? 'selected' : ''}>${esc(r.m.nama)} (${fmt(r.pct, 0)}%)</option>`).join('')}</select></label></div>`;
  const body = S.printAll ? list.map(profilDoc).join('') : profilDoc(list.find(r => r.m.id === S.murid));
  el.innerHTML = `<div class="panel-head no-print"><h2>Profil Murid (Dialog Prestasi)</h2><div class="actions"><button class="btn ghost sm" onclick="doPrint()">🖨️ Cetak murid ini</button><button class="btn sm" onclick="printAllProfil()">🖨️ Cetak semua murid</button></div></div>` + (S.printAll ? '' : sel) + body;
}
function printAllProfil() { S.printAll = true; render(); setTimeout(() => window.print(), 300); }

function renderRCA() {
  const list = classRes(); const el = $('#p-rca');
  if (!list.length) { el.innerHTML = head('RCA — Analisis Punca Masalah') + noData(); return; }
  const ts = topikStats(list); const hasI = list.some(r => r.hasItems);
  let ranked;
  if (hasI) ranked = Object.keys(ts).filter(t => ts[t].avg != null).sort((a, b) => ts[a].avg - ts[b].avg);
  else { const cnt = {}; list.forEach(r => r.weak.forEach(t => cnt[t] = (cnt[t] || 0) + 1)); ranked = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]); ts._cnt = cnt; }
  const shown = S.fTop ? [S.fTop] : ranked.filter(t => !S.fKem || (TOPIK[t] || {}).kemahiran === S.fKem);
  const lowN = list.filter(r => r.pct < passMin()).length;
  el.innerHTML = head('RCA — Analisis Punca Masalah (Root Cause Analysis)') + filterBar(true) + itemNote(list) + `
  <div class="card"><h3>Pernyataan Masalah</h3>
   <div class="head-box">${lowN} daripada ${list.length} murid (${fmt(lowN / list.length * 100, 0)}%) belum mencapai gred C dalam ${esc((ujianById(S.ujian) || {}).nama_ujian || '')}. ${hasI ? 'Topik paling lemah: ' + esc(ranked.slice(0, 3).join(', ')) + '.' : 'Topik lemah dianggar daripada band markah.'}</div>
   <h3>Keutamaan Isu (Pareto)</h3>
   <div class="tbl-wrap"><table><thead><tr><th>#</th><th>Topik</th><th>Kemahiran</th><th>SP DSKP</th><th class="c">${hasI ? 'Purata kelas' : 'Bil. murid (anggaran)'}</th><th class="c">Bil. belum kuasai</th><th>Murid belum kuasai</th></tr></thead><tbody>
   ${ranked.map((t, i) => { const L = hasI ? ts[t].lemah : list.filter(r => r.weak.indexOf(t) >= 0); return `<tr><td>${i + 1}</td><td><b>${esc(t)}</b></td><td>${esc((TOPIK[t] || {}).kemahiran || '')}</td><td>${esc((TOPIK[t] || {}).sp || '')}</td><td class="c ${hasI ? stCls(ts[t].avg) : ''}">${hasI ? fmt(ts[t].avg, 0) + '%' : ts._cnt[t]}</td><td class="c">${L.length}</td><td class="small">${L.map(r => esc(shortName(r.m.nama))).join(', ')}</td></tr>`; }).join('')}
   </tbody></table></div></div>
  ${shown.slice(0, S.fTop ? 1 : 4).map(t => { const K = TOPIK[t]; if (!K) return ''; const L = hasI ? ts[t].lemah : list.filter(r => r.weak.indexOf(t) >= 0); return `
   <div class="card"><h3>🐟 Rajah Tulang Ikan: ${esc(t)} <span class="chip">${esc(K.kemahiran)} · SP ${esc(K.sp)}</span></h3>
    <div class="head-box">Masalah: ${L.length} murid belum menguasai ${esc(t)}${hasI ? ' (purata kelas ' + fmt(ts[t].avg, 0) + '%)' : ''}.</div>
    <div class="fish">
     <div class="bone"><h4>👦 Murid</h4><ul>${K.punca.murid.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
     <div class="bone"><h4>👩‍🏫 Guru / PdP</h4><ul>${K.punca.guru.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
     <div class="bone"><h4>📚 Bahan</h4><ul>${K.punca.bahan.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
     <div class="bone"><h4>🏠 Persekitaran</h4><ul>${K.punca.persekitaran.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
    </div>
    <div class="grid g2" style="margin-top:10px">
     <div><h4>5 Mengapa (5 Whys)</h4><ol class="why">${K.why.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      <p><b>Punca akar:</b> ${esc(K.why[K.why.length - 1])}</p></div>
     <div><h4>Tindakan Pembetulan</h4><p><b>${esc(K.program.nama)}</b> — ${esc(K.program.objektif)}</p><ul>${K.program.aktiviti.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      ${editable('rca|' + ctx() + '|' + t, 'Pengesahan / punca tambahan oleh guru', 2)}</div>
    </div></div>`; }).join('')}`;
}

function renderPDCA() {
  const list = classRes(); const el = $('#p-pdca');
  if (!list.length) { el.innerHTML = head('PDCA') + noData(); return; }
  const n = list.length, avg = list.reduce((s, r) => s + r.pct, 0) / n;
  const lulus = list.filter(r => r.pct >= passMin()).length; const de = list.filter(r => r.pct < passMin());
  const ts = topikStats(list); const hasI = list.some(r => r.hasItems);
  let weak = hasI ? Object.keys(ts).filter(t => ts[t].avg != null).sort((a, b) => ts[a].avg - ts[b].avg).slice(0, 4)
    : (() => { const c = {}; list.forEach(r => r.weak.forEach(t => c[t] = (c[t] || 0) + 1)); return Object.keys(c).sort((a, b) => c[b] - c[a]).slice(0, 4); })();
  const progs = (D.intervensi || []).filter(p => !S.kelas || String(p.murid_ids || '').split(',').some(id => (muridById(id) || {}).kelas === S.kelas));
  const tgtLulus = Math.min(100, Math.ceil(lulus / n * 100 / 5) * 5 + 15);
  const pp = progs.map(p => intvSummary(p)).filter(x => x.nPair);
  el.innerHTML = head('PDCA — Plan · Do · Check · Act') + itemNote(list) + `
  <div class="pdca">
   <div class="q p"><h3><span>P</span>PLAN (Rancang)</h3>
    <ul><li><b>Isu:</b> Purata ${fmt(avg)}%; ${de.length} murid (${fmt(de.length / n * 100, 0)}%) di bawah gred C.</li>
     <li><b>Punca utama (RCA):</b> ${weak.map(t => esc(t) + (hasI ? ' (' + fmt(ts[t].avg, 0) + '%)' : '')).join('; ')}.</li>
     <li><b>Sasaran:</b> Peratus lulus ≥C meningkat daripada ${fmt(lulus / n * 100, 0)}% kepada ${tgtLulus}%; purata kelas meningkat ≥10 mata peratus; bilangan murid gred D/E dikurangkan separuh.</li>
     <li><b>Kumpulan sasaran:</b> ${de.length} murid intervensi intensif; ${list.filter(r => r.pct >= passMin() && r.pct < 65).length} murid pengukuhan; ${list.filter(r => r.pct >= 80).length} murid pengayaan.</li>
     <li><b>Strategi:</b> ${weak.map(t => esc((TOPIK[t] || {}).program ? TOPIK[t].program.nama : t)).join('; ')}.</li></ul>
    ${editable('pdca|' + ctx() + '|P', 'Tambahan Plan', 2)}</div>
   <div class="q d"><h3><span>D</span>DO (Laksana)</h3>
    <ul>${progs.length ? progs.map(p => `<li><b>${esc(p.nama_program)}</b> — ${esc(p.tarikh_mula || '?')} hingga ${esc(p.tarikh_tamat || '?')}, ${String(p.murid_ids || '').split(',').filter(Boolean).length} murid, ${esc(p.kekerapan || '')} <span class="chip">${esc(p.status || 'Rancang')}</span></li>`).join('')
      : weak.map(t => { const P = (TOPIK[t] || {}).program; return P ? `<li><b>${esc(P.nama)}</b> (${esc(P.kekerapan)}): ${esc(P.aktiviti[0])}</li>` : ''; }).join('') + '<li class="muted">Belum ada program didaftarkan — cipta di panel Program Intervensi.</li>'}
     <li>Bimbingan dalam PdP harian (pengajaran terbeza ikut kumpulan band).</li><li>Latih tubi berfokus + penglibatan ibu bapa melalui dialog prestasi.</li></ul>
    ${editable('pdca|' + ctx() + '|D', 'Tambahan Do', 2)}</div>
   <div class="q c"><h3><span>C</span>CHECK (Semak)</h3>
    <ul><li>Ujian pasca / ujian setara dengan item yang sama dipetakan kepada SP DSKP.</li>
     <li>Banding skor pra & pasca setiap murid (panel Rekod Sebelum & Selepas).</li>
     ${pp.length ? pp.map(x => `<li><b>${esc(x.p.nama_program)}</b>: purata ${fmt(x.avgPra, 0)}% → ${fmt(x.avgPasca, 0)}% (${x.naik}/${x.nPair} murid meningkat). ${x.kpiOk ? '✅ KPI tercapai' : '⏳ KPI belum tercapai'}</li>`).join('') : '<li class="muted">Data pasca belum ada.</li>'}
     <li>Pemantauan PdP oleh panitia/pentadbir dan refleksi mingguan guru.</li></ul>
    ${editable('pdca|' + ctx() + '|C', 'Tambahan Check', 2)}</div>
   <div class="q a"><h3><span>A</span>ACT (Tindakan)</h3>
    <ul><li>Program yang mencapai KPI dijadikan amalan standard (SOP) panitia BM.</li>
     <li>Murid yang belum meningkat: ubah suai strategi (bahan maujud, bimbingan rakan sebaya, kelas tambahan).</li>
     <li>Kongsi amalan terbaik dalam PLC panitia; kemas kini bank soalan ikut SP lemah.</li>
     <li>Ulang kitaran PDCA dengan sasaran baharu untuk ujian seterusnya.</li></ul>
    ${editable('pdca|' + ctx() + '|A', 'Tambahan Act', 2)}</div>
  </div>`;
}

/* ---------- Intervensi ---------- */
function intvTargets() {
  const list = classRes(); const hasI = list.some(r => r.hasItems);
  return list.map(r => {
    let topics = r.weak.slice();
    if (S.fKem) topics = topics.filter(t => (TOPIK[t] || {}).kemahiran === S.fKem);
    if (S.fTop) topics = topics.filter(t => t === S.fTop);
    return { r, topics };
  }).filter(x => x.topics.length).sort((a, b) => a.r.pct - b.r.pct);
}
function renderIntervensi() {
  const list = classRes(); const el = $('#p-intervensi');
  if (!list.length) { el.innerHTML = head('Program Intervensi') + noData(); return; }
  const tg = intvTargets(); const its = itemMap();
  const topicFocus = S.fTop || (() => { const c = {}; tg.forEach(x => x.topics.forEach(t => c[t] = (c[t] || 0) + 1)); return Object.keys(c).sort((a, b) => c[b] - c[a])[0]; })();
  const P = topicFocus && TOPIK[topicFocus] ? TOPIK[topicFocus].program : null;
  const progs = D.intervensi || [];
  el.innerHTML = head('Program Intervensi Murid', PIN ? `<button class="btn sm amber" onclick="intvForm()">＋ Program baharu</button>` : '') + filterBar(true) + itemNote(list) + `
  <div class="card"><h3>Murid Perlu Intervensi ${S.fTop ? '— ' + esc(S.fTop) : S.fKem ? '— ' + esc(S.fKem) : ''} <span class="chip">${tg.length} murid</span></h3>
   <div class="tbl-wrap"><table><thead><tr><th>#</th><th>Nama</th><th class="c">%</th><th class="c">Gred</th><th>Kemahiran / topik belum dikuasai</th><th>Item gagal</th><th>Cadangan intervensi</th></tr></thead><tbody>
   ${tg.map((x, i) => { const r = x.r; const fails = r.hasItems ? Object.keys(r.sc).filter(k => r.sc[k] / its[k].max < S.ambang / 100 && x.topics.indexOf(its[k].topik) >= 0) : [];
     return `<tr class="click" onclick="openProfil('${r.m.id}')"><td>${i + 1}</td><td>${esc(r.m.nama)}</td><td class="c">${fmt(r.pct, 0)}</td><td class="c">${gradeOf(r.pct).g}</td>
     <td class="small">${x.topics.map(t => `<span class="chip r">${esc(t)}${r.hasItems && r.topik[t] ? ' ' + fmt(r.topik[t].pct, 0) + '%' : ''}</span>`).join(' ')}${r.hasItems ? '' : ' <i>(anggaran)</i>'}</td>
     <td class="small">${esc(fails.join(', ')) || '–'}</td><td class="small">${x.topics.slice(0, 2).map(t => esc(((TOPIK[t] || {}).program || {}).nama || '')).join('; ')}</td></tr>`; }).join('') || '<tr><td colspan="7">Tiada murid dalam tapisan ini. 🎉</td></tr>'}
   </tbody></table></div></div>
  ${P ? `<div class="card"><h3>💡 Cadangan Program: ${esc(P.nama)} <span class="chip">${esc(topicFocus)} · SP ${esc(TOPIK[topicFocus].sp)}</span></h3>
    <p><b>Objektif:</b> ${esc(P.objektif)}</p><ul>${P.aktiviti.map(a => `<li>${esc(a)}</li>`).join('')}</ul>
    <p class="small"><b>Bahan:</b> ${esc(P.bahan)} · <b>Kekerapan:</b> ${esc(P.kekerapan)} · <b>KPI:</b> ${esc(P.kpi)}</p>
    ${PIN ? `<button class="btn sm" onclick="intvFromSuggestion('${esc(topicFocus)}')">Cipta program ini untuk ${tg.filter(x => x.topics.indexOf(topicFocus) >= 0).length} murid</button>` : '<p class="small muted">Log masuk admin untuk cipta program ini.</p>'}</div>` : ''}
  <div class="card"><h3>Semua Cadangan Ikut Topik</h3><div class="tbl-wrap"><table><thead><tr><th>Topik</th><th>Program</th><th>Aktiviti utama</th><th>KPI</th></tr></thead><tbody>
   ${Object.keys(TOPIK).filter(t => !S.fKem || TOPIK[t].kemahiran === S.fKem).map(t => `<tr><td><b>${esc(t)}</b><br><span class="small muted">${esc(TOPIK[t].kemahiran)} · ${esc(TOPIK[t].sp)}</span></td><td>${esc(TOPIK[t].program.nama)}</td><td class="small">${esc(TOPIK[t].program.aktiviti.join(' • '))}</td><td class="small">${esc(TOPIK[t].program.kpi)}</td></tr>`).join('')}
  </tbody></table></div></div>
  <div class="card"><h3>Program Intervensi Didaftarkan (${progs.length})</h3>
   ${progs.length ? `<div class="tbl-wrap"><table><thead><tr><th>Program</th><th>Topik</th><th>Tarikh</th><th class="c">Murid</th><th>Pelaksana</th><th>Status</th><th class="no-print"></th></tr></thead><tbody>
   ${progs.map(p => `<tr><td><b>${esc(p.nama_program)}</b></td><td>${esc(p.topik)}</td><td class="small">${esc(p.tarikh_mula)} – ${esc(p.tarikh_tamat)}</td><td class="c">${String(p.murid_ids || '').split(',').filter(Boolean).length}</td><td>${esc(p.pelaksana)}</td><td><span class="chip">${esc(p.status || 'Rancang')}</span></td>
     <td class="no-print"><div class="actions"><button class="btn sm ghost" onclick="S.intv='${p.id}';S.ppMode='intv';go('prapasca')">Pra/Pasca</button><button class="btn sm ghost" onclick="S.intv='${p.id}';go('opr')">OPR</button>${PIN ? `<button class="btn sm ghost" onclick="intvForm('${p.id}')">Edit</button><button class="btn sm red" onclick="intvDel('${p.id}',this)">Padam</button>` : ''}</div></td></tr>`).join('')}
   </tbody></table></div>` : '<p class="muted">Belum ada program. Log masuk admin dan tekan "Program baharu" atau "Cipta program ini".</p>'}</div>`;
}
function intvFromSuggestion(t) {
  const P = TOPIK[t].program; const tg = intvTargets().filter(x => x.topics.indexOf(t) >= 0);
  const codes = items().filter(i => i.topik === t).map(i => i.kod);
  const start = today(); const end = new Date(Date.now() + 42 * 864e5).toISOString().slice(0, 10);
  intvForm(null, { nama_program: P.nama, topik: t, item_kod: codes.join(','), objektif: P.objektif, sasaran_kpi: P.kpi, kaedah: 'Bimbingan kumpulan kecil / latih tubi berfokus', aktiviti: P.aktiviti.join('\n'), bahan: P.bahan, kekerapan: P.kekerapan, murid_ids: tg.map(x => x.r.m.id).join(','), ujian_pra_id: S.ujian, tarikh_mula: start, tarikh_tamat: end, status: 'Rancang', pelaksana: T().guru_subjek || '', tempat: 'Kelas ' + (S.kelas || '') });
}
function intvForm(id, preset) {
  const p = id ? Object.assign({}, (D.intervensi || []).find(x => x.id === id)) : Object.assign({ status: 'Rancang' }, preset || {});
  const sel = String(p.murid_ids || '').split(',');
  const uj = (D.ujian || []).map(u => `<option value="${u.id}">${esc(u.nama_ujian)}</option>`).join('');
  const f = (k, l, type, full) => `<label class="${full ? 'full' : ''}">${l}${type === 'ta' ? `<textarea name="${k}" rows="3">${esc(p[k])}</textarea>` : `<input name="${k}" type="${type || 'text'}" value="${esc(p[k])}">`}</label>`;
  const ms = (D.murid || []).filter(m => !S.kelas || m.kelas === S.kelas || sel.indexOf(m.id) >= 0).sort((a, b) => a.nama.localeCompare(b.nama));
  openDlg(id ? 'Edit Program Intervensi' : 'Program Intervensi Baharu', `<div class="form">
   ${f('nama_program', 'Nama program *', 'text', true)}
   <label>Topik<select name="topik"><option value="">—</option>${Object.keys(TOPIK).map(t => `<option ${p.topik === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
   ${f('item_kod', 'Item berkaitan (cth: A1,A8)')}
   ${f('objektif', 'Objektif', 'ta', true)}${f('sasaran_kpi', 'Sasaran / KPI', 'text', true)}
   ${f('kaedah', 'Kaedah / strategi', 'text', true)}${f('aktiviti', 'Aktiviti (satu baris satu aktiviti)', 'ta', true)}
   ${f('bahan', 'Bahan')}${f('kekerapan', 'Kekerapan')}${f('pelaksana', 'Pelaksana / PIC')}${f('tempat', 'Tempat')}
   ${f('tarikh_mula', 'Tarikh mula', 'date')}${f('tarikh_tamat', 'Tarikh tamat', 'date')}
   <label>Status<select name="status">${['Rancang', 'Laksana', 'Selesai', 'Lewat'].map(s => `<option ${p.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
   <label>Ujian pra<select name="ujian_pra_id"><option value="">—</option>${uj}</select></label>
   <label>Ujian pasca<select name="ujian_pasca_id"><option value="">—</option>${uj}</select></label>
   <label class="full">Murid sasaran (${ms.length})<div class="stud-list">${ms.map(m => `<label><input type="checkbox" name="m" value="${m.id}" ${sel.indexOf(m.id) >= 0 ? 'checked' : ''}>${esc(shortName(m.nama))}</label>`).join('')}</div></label>
   ${f('kekuatan', 'Kekuatan (untuk OPR)', 'ta')}${f('kelemahan', 'Kelemahan (untuk OPR)', 'ta')}${f('penambahbaikan', 'Penambahbaikan (untuk OPR)', 'ta', true)}
   ${f('gambar', 'Pautan gambar (satu baris satu pautan https, maks 4)', 'ta', true)}
   ${f('disediakan_oleh', 'Disediakan oleh')}${f('disahkan_oleh', 'Disahkan oleh')}
  </div>`, async (form, btn) => {
    const d = { id: p.id || '' };
    $$('[name]', form).forEach(x => { if (x.name !== 'm') d[x.name] = x.value; });
    d.murid_ids = $$('input[name=m]:checked', form).map(x => x.value).join(',');
    if (!d.nama_program.trim()) { toast('Nama program wajib diisi.', true); return false; }
    await apiPost('saveIntervensi', { data: d }, btn); toast('Program disimpan.'); await load(true); return true;
  });
  const fm = $('#dlgForm'); if (p.ujian_pra_id) fm.ujian_pra_id.value = p.ujian_pra_id; if (p.ujian_pasca_id) fm.ujian_pasca_id.value = p.ujian_pasca_id;
}
async function intvDel(id, btn) {
  if (!confirm('Padam program ini dan rekod pra/pasca berkaitan?')) return;
  await apiPost('deleteIntervensi', { id }, btn); toast('Dipadam.'); await load(true);
}

/* ---------- Pra / Pasca ---------- */
function intvScore(p, m, uid) {
  if (!uid) return null; const r = studentRes(uid, m); if (r.pct == null) return null;
  const codes = String(p.item_kod || '').split(',').map(s => s.trim()).filter(Boolean);
  if (r.hasItems && codes.length) { const im = itemMap(); let g = 0, mx = 0; codes.forEach(c => { if (im[c]) { g += r.sc[c] || 0; mx += im[c].max; } }); return mx ? g / mx * 100 : r.pct; }
  return r.pct;
}
function intvRows(p) {
  return String(p.murid_ids || '').split(',').filter(Boolean).map(id => {
    const m = muridById(id); if (!m) return null;
    const rec = (D.rekod || []).find(x => x.intervensi_id === p.id && x.murid_id === id) || {};
    const pra = rec.skor_pra !== '' && rec.skor_pra != null ? Number(rec.skor_pra) : intvScore(p, m, p.ujian_pra_id);
    const pasca = rec.skor_pasca !== '' && rec.skor_pasca != null ? Number(rec.skor_pasca) : intvScore(p, m, p.ujian_pasca_id);
    return { m, rec, pra, pasca, beza: pra != null && pasca != null ? pasca - pra : null };
  }).filter(Boolean);
}
function intvSummary(p) {
  const rows = intvRows(p); const pair = rows.filter(r => r.beza != null);
  const avg = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : null;
  const avgPra = avg(rows.filter(r => r.pra != null).map(r => r.pra)), avgPasca = avg(rows.filter(r => r.pasca != null).map(r => r.pasca));
  const naik = pair.filter(r => r.beza > 0).length; const kuasai = rows.filter(r => r.pasca != null && r.pasca >= S.ambang).length;
  return { p, rows, nPair: pair.length, avgPra, avgPasca, naik, kuasai, kpiOk: pair.length > 0 && kuasai / rows.length >= 0.7 };
}
function renderPraPasca() {
  const el = $('#p-prapasca'); const uj = D.ujian || [];
  if (!S.pra) S.pra = S.ujian; if (!S.pasca) S.pasca = (uj.find(u => u.id !== S.pra) || {}).id || '';
  const tabs = `<div class="tabs no-print"><button class="${S.ppMode === 'ujian' ? 'on' : ''}" onclick="S.ppMode='ujian';render()">Banding dua ujian</button><button class="${S.ppMode === 'intv' ? 'on' : ''}" onclick="S.ppMode='intv';render()">Ikut program intervensi</button></div>`;
  if (S.ppMode === 'intv') { el.innerHTML = head('Rekod Prestasi Sebelum & Selepas Intervensi') + tabs + praPascaIntv(); return; }
  const opt = sel => uj.map(u => `<option value="${u.id}" ${u.id === sel ? 'selected' : ''}>${esc(u.nama_ujian)}</option>`).join('');
  const ms = muridKelas();
  const rows = ms.map(m => ({ m, a: studentRes(S.pra, m), b: studentRes(S.pasca, m) })).filter(x => x.a.pct != null || x.b.pct != null);
  const pair = rows.filter(x => x.a.pct != null && x.b.pct != null);
  const avg = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : null;
  const aPra = avg(rows.filter(x => x.a.pct != null).map(x => x.a.pct)), aPas = avg(rows.filter(x => x.b.pct != null).map(x => x.b.pct));
  const naik = pair.filter(x => x.b.pct > x.a.pct).length, turun = pair.filter(x => x.b.pct < x.a.pct).length;
  const gA = {}, gB = {}; bands().forEach(b => { gA[b.g] = 0; gB[b.g] = 0; }); rows.forEach(x => { if (x.a.pct != null) gA[gradeOf(x.a.pct).g]++; if (x.b.pct != null) gB[gradeOf(x.b.pct).g]++; });
  const tA = topikStats(rows.map(x => x.a).filter(r => r.pct != null)), tB = topikStats(rows.map(x => x.b).filter(r => r.pct != null));
  const both = Object.keys(tA).some(t => tA[t].avg != null) && Object.keys(tB).some(t => tB[t].avg != null);
  el.innerHTML = head('Rekod Prestasi Sebelum & Selepas Intervensi') + tabs + `
  <div class="card form no-print"><label>Sebelum (Pra)<select onchange="S.pra=this.value;render()">${opt(S.pra)}</select></label><label>Selepas (Pasca)<select onchange="S.pasca=this.value;render()"><option value="">—</option>${opt(S.pasca)}</select></label></div>
  ${!S.pasca || S.pasca === S.pra ? '<div class="note">Cipta ujian pasca di Panel Admin (cth. "Ujian Pasca Intervensi 1") dan isi markahnya untuk melihat perbandingan.</div>' : ''}
  <div class="grid g4"><div class="kpi"><div class="l">Purata Pra</div><div class="v">${fmt(aPra)}</div></div><div class="kpi"><div class="l">Purata Pasca</div><div class="v">${fmt(aPas)}</div></div>
   <div class="kpi"><div class="l">Murid meningkat</div><div class="v">${naik}/${pair.length}</div></div><div class="kpi"><div class="l">Murid menurun</div><div class="v">${turun}</div></div></div>
  <div class="grid g2" style="margin-top:12px"><div class="card"><h3>Taburan Gred: Pra → Pasca</h3><div class="tbl-wrap"><table><thead><tr><th>Gred</th><th class="c">Pra</th><th class="c">Pasca</th><th class="c">Beza</th></tr></thead><tbody>${bands().map(b => `<tr><td>${b.g} ${esc(b.t)}</td><td class="c">${gA[b.g]}</td><td class="c">${gB[b.g]}</td><td class="c">${gB[b.g] - gA[b.g] > 0 ? '+' : ''}${gB[b.g] - gA[b.g]}</td></tr>`).join('')}</tbody></table></div></div>
  ${both ? `<div class="card"><h3>Purata Topik: Pra vs Pasca</h3>${Object.keys(tA).map(t => `<div class="small"><b>${esc(t)}</b></div>${bar('Pra', tA[t].avg, '', null)}${bar('Pasca', tB[t].avg, 'g', null)}`).join('')}</div>` : '<div class="card"><h3>Perbandingan Topik</h3><p class="muted small">Perlukan markah item bagi kedua-dua ujian.</p></div>'}</div>
  <div class="card"><h3>Rekod Setiap Murid</h3><div class="tbl-wrap"><table><thead><tr><th>#</th><th>Nama</th><th class="c">Pra %</th><th class="c">Gred</th><th class="c">Pasca %</th><th class="c">Gred</th><th class="c">Beza</th><th>Status</th>${both ? '<th>Topik masih lemah (pasca)</th>' : ''}</tr></thead><tbody>
  ${rows.sort((x, y) => ((y.b.pct || 0) - (y.a.pct || 0)) - ((x.b.pct || 0) - (x.a.pct || 0))).map((x, i) => { const d = x.a.pct != null && x.b.pct != null ? x.b.pct - x.a.pct : null;
    return `<tr><td>${i + 1}</td><td>${esc(x.m.nama)}</td><td class="c">${fmt(x.a.pct, 0)}</td><td class="c">${x.a.pct != null ? gradeOf(x.a.pct).g : '–'}</td><td class="c">${fmt(x.b.pct, 0)}</td><td class="c">${x.b.pct != null ? gradeOf(x.b.pct).g : '–'}</td>
    <td class="c ${d == null ? '' : d > 0 ? 's-ok' : d < 0 ? 's-no' : 's-mid'}">${d == null ? '–' : (d > 0 ? '+' : '') + fmt(d, 0)}</td><td>${d == null ? '<span class="chip">Belum lengkap</span>' : d > 0 ? '<span class="chip g">Meningkat</span>' : d < 0 ? '<span class="chip r">Menurun</span>' : '<span class="chip y">Kekal</span>'}</td>
    ${both ? `<td class="small">${esc(x.b.hasItems ? x.b.weak.join(', ') : '')}</td>` : ''}</tr>`; }).join('')}
  </tbody></table></div></div>`;
}
function praPascaIntv() {
  const progs = D.intervensi || [];
  if (!progs.length) return '<div class="card"><p>Belum ada program intervensi. Cipta di panel <a href="#intervensi">Program Intervensi</a>.</p></div>';
  if (!S.intv || !progs.find(p => p.id === S.intv)) S.intv = progs[0].id;
  const s = intvSummary(progs.find(p => p.id === S.intv)); const p = s.p;
  return `<div class="card form no-print"><label class="full">Program<select onchange="S.intv=this.value;render()">${progs.map(x => `<option value="${x.id}" ${x.id === S.intv ? 'selected' : ''}>${esc(x.nama_program)}</option>`).join('')}</select></label></div>
  <div class="card"><h3>${esc(p.nama_program)} <span class="chip">${esc(p.status || 'Rancang')}</span></h3>
   <p class="small">Topik: <b>${esc(p.topik)}</b> · Item: ${esc(p.item_kod)} · Pra: ${esc((ujianById(p.ujian_pra_id) || {}).nama_ujian || 'manual')} · Pasca: ${esc((ujianById(p.ujian_pasca_id) || {}).nama_ujian || 'manual')}</p>
   <div class="grid g4"><div class="kpi"><div class="l">Purata pra</div><div class="v">${fmt(s.avgPra, 0)}%</div></div><div class="kpi"><div class="l">Purata pasca</div><div class="v">${fmt(s.avgPasca, 0)}%</div></div><div class="kpi"><div class="l">Meningkat</div><div class="v">${s.naik}/${s.nPair}</div></div><div class="kpi"><div class="l">Kuasai (≥${S.ambang}%)</div><div class="v">${s.kuasai}/${s.rows.length}</div></div></div>
   <p class="small muted">Skor = peratus bagi item program dalam ujian pra/pasca yang dipautkan. Guru boleh tulis skor manual (0–100) jika guna lembaran kerja/ujian kecil sendiri; skor manual mengatasi skor automatik.</p>
   <div class="tbl-wrap"><table id="ppTbl" oninput="rekodInput(event)"><thead><tr><th>#</th><th>Nama</th><th class="c">Pra %</th><th class="c">Pasca %</th><th class="c">Beza</th><th>Catatan</th></tr></thead><tbody>
   ${s.rows.map((x, i) => `<tr data-id="${x.m.id}"><td>${i + 1}</td><td>${esc(x.m.nama)}</td>
    <td class="c">${PIN ? `<input class="mk" name="skor_pra" inputmode="decimal" value="${esc(x.rec.skor_pra)}" placeholder="${fmt(x.pra, 0)}">` : fmt(x.pra, 0)}</td>
    <td class="c">${PIN ? `<input class="mk" name="skor_pasca" inputmode="decimal" value="${esc(x.rec.skor_pasca)}" placeholder="${fmt(x.pasca, 0)}">` : fmt(x.pasca, 0)}</td>
    <td class="c ${x.beza == null ? '' : x.beza > 0 ? 's-ok' : x.beza < 0 ? 's-no' : 's-mid'}">${x.beza == null ? '–' : (x.beza > 0 ? '+' : '') + fmt(x.beza, 0)}</td>
    <td>${PIN ? `<input name="catatan" value="${esc(x.rec.catatan)}" style="min-width:140px">` : esc(x.rec.catatan)}</td></tr>`).join('')}
   </tbody></table></div>
   ${PIN ? `<p class="small muted">💾 Auto-simpan aktif — skor disimpan sebaik sahaja ditaip.</p>` : ''}</div>`;
}
function rekodInput(e) {
  const x = e.target; if (!x.name) return; const tr = x.closest('tr'); const mid = tr.dataset.id; const v = x.value.trim();
  if ((x.name === 'skor_pra' || x.name === 'skor_pasca') && v !== '' && (isNaN(Number(v)) || Number(v) < 0 || Number(v) > 100)) { x.style.background = '#fbe5e2'; setSaveState('err', '⚠ Skor mesti 0–100'); return; }
  x.style.background = '';
  const d = ((DRAFT.r[S.intv] = DRAFT.r[S.intv] || {})[mid] = (DRAFT.r[S.intv] || {})[mid] || {});
  d[x.name] = x.name === 'catatan' ? x.value : v; draftSave(); applyDraft(); scheduleFlush();
}

/* ---------- OPPM ---------- */
function weekStart(d) { const x = new Date(d + 'T00:00:00'); const day = (x.getDay() + 6) % 7; x.setDate(x.getDate() - day); return x; }
function renderOPPM() {
  const el = $('#p-oppm'); const progs = (D.intervensi || []).slice().sort((a, b) => String(a.tarikh_mula).localeCompare(String(b.tarikh_mula)));
  const list = classRes(); const ts = topikStats(list);
  const objs = []; progs.forEach(p => { if (p.topik && objs.indexOf(p.topik) < 0) objs.push(p.topik); });
  if (!objs.length) Object.keys(ts).filter(t => ts[t].avg != null).sort((a, b) => ts[a].avg - ts[b].avg).slice(0, 4).forEach(t => objs.push(t));
  const dates = progs.map(p => p.tarikh_mula).concat(progs.map(p => p.tarikh_tamat)).filter(x => /^\d{4}-\d{2}-\d{2}$/.test(x)).sort();
  const s0 = weekStart(dates[0] || today());
  let nW = dates.length ? Math.ceil((new Date(dates[dates.length - 1] + 'T00:00:00') - s0) / (7 * 864e5)) + 1 : 12; nW = Math.max(8, Math.min(nW, 20));
  const weeks = Array.from({ length: nW }, (_, i) => new Date(s0.getTime() + i * 7 * 864e5));
  const owners = []; progs.forEach(p => String(p.pelaksana || '').split(/[,/&]/).map(x => x.trim()).filter(Boolean).forEach(o => { if (owners.indexOf(o) < 0) owners.push(o); }));
  const tasks = [{ nama_program: 'Analisis item MPT4, RCA & dialog prestasi', status: 'Selesai', tarikh_mula: '', tarikh_tamat: '', fixed: 'start' }].concat(progs).concat([{ nama_program: 'Ujian pasca, analisis & refleksi PDCA', status: 'Rancang', fixed: 'end' }]);
  const inWeek = (p, w) => {
    if (p.fixed === 'start') return w === 0; if (p.fixed === 'end') return w === nW - 1;
    if (!p.tarikh_mula) return false; const a = weekStart(p.tarikh_mula), b = weekStart(p.tarikh_tamat || p.tarikh_mula); const t = weeks[w];
    return t >= a && t <= b;
  };
  const stc = s => ({ Rancang: 'st-rancang', Laksana: 'st-laksana', Selesai: 'st-selesai', Lewat: 'st-lewat' }[s] || 'st-rancang');
  const done = progs.filter(p => p.status === 'Selesai').length;
  const sums = progs.map(intvSummary).filter(x => x.nPair);
  el.innerHTML = head('OPPM — One Page Project Manager') + `
  <div class="card"><table class="oppm"><tbody>
   <tr><td colspan="${3 + nW + owners.length}" style="background:#1e3a5f;color:#fff"><b>PROJEK:</b> Program Peningkatan Penguasaan Bahasa Melayu Tahun 4 — ${esc(T().nama_sekolah || '')} ${esc(T().tahun || '')} &nbsp;|&nbsp; <b>Ketua projek:</b> ${esc(T().guru_subjek || '................')} &nbsp;|&nbsp; <b>Kelas:</b> ${esc(S.kelas || 'Semua')}</td></tr>
   <tr><th>Objektif</th><th>Tugasan / Program</th><th class="c stc">Status</th>${weeks.map((w, i) => `<th class="wk"><span class="rot">M${i + 1} ${w.getDate()}/${w.getMonth() + 1}</span></th>`).join('')}${owners.map(o => `<th class="wk"><span class="rot">${esc(o)}</span></th>`).join('')}</tr>
   ${tasks.map(p => `<tr><td class="small">${objs.map((o, j) => (p.topik === o || p.fixed) ? `O${j + 1}` : '').filter(Boolean).join(' ')}</td><td>${esc(p.nama_program)}</td><td class="c stc"><span class="dot ${stc(p.status)}" title="${esc(p.status)}"></span></td>
     ${weeks.map((_, i) => `<td class="wk ${inWeek(p, i) ? stc(p.status) : ''}"></td>`).join('')}${owners.map(o => `<td class="wk">${String(p.pelaksana || '').indexOf(o) >= 0 ? '●' : ''}</td>`).join('')}</tr>`).join('')}
   <tr><th colspan="2">Objektif</th><th colspan="${1 + nW + owners.length}">Sasaran / KPI</th></tr>
   ${objs.map((o, j) => `<tr><td><b>O${j + 1}</b></td><td>Meningkatkan penguasaan <b>${esc(o)}</b> (SP ${esc((TOPIK[o] || {}).sp || '')})${ts[o] && ts[o].avg != null ? ' — semasa ' + fmt(ts[o].avg, 0) + '%' : ''}</td><td colspan="${1 + nW + owners.length}">${esc(((TOPIK[o] || {}).program || {}).kpi || '')}</td></tr>`).join('')}
   <tr><th colspan="2">Ringkasan & Ramalan</th><td colspan="${1 + nW + owners.length}">${progs.length} program; ${done} selesai, ${progs.filter(p => p.status === 'Laksana').length} sedang dilaksana, ${progs.filter(p => p.status === 'Lewat').length} lewat. ${sums.map(x => esc(x.p.nama_program) + ': ' + fmt(x.avgPra, 0) + '%→' + fmt(x.avgPasca, 0) + '%').join('; ')}</td></tr>
  </tbody></table>
  <div class="legend"><span><b class="st-rancang"></b>Rancang</span><span><b class="st-laksana"></b>Sedang laksana</span><span><b class="st-selesai"></b>Selesai</span><span><b class="st-lewat"></b>Lewat</span><span>● Pemilik tugasan</span></div>
  ${progs.length ? '' : '<p class="note">Belum ada program intervensi didaftarkan — OPPM menunjukkan objektif cadangan daripada topik paling lemah. Daftar program di panel Program Intervensi.</p>'}
  ${editable('oppm|' + ctx(), 'Ulasan / ramalan risiko (dicetak bersama)', 2)}</div>
  <p class="small muted landscape-hint">Tip cetak: pilih orientasi <b>Landskap</b>.</p>`;
}

/* ---------- OPR ---------- */
function oprDoc(p) {
  const s = intvSummary(p); const n = String(p.murid_ids || '').split(',').filter(Boolean).length;
  const imgs = String(p.gambar || '').split(/\n/).map(x => x.trim()).filter(x => /^https:\/\//.test(x)).slice(0, 4);
  const kelas = []; s.rows.forEach(r => { if (kelas.indexOf(r.m.kelas) < 0) kelas.push(r.m.kelas); });
  const auto = s.nPair ? `Purata skor meningkat daripada ${fmt(s.avgPra, 0)}% kepada ${fmt(s.avgPasca, 0)}% (${s.avgPasca - s.avgPra >= 0 ? '+' : ''}${fmt(s.avgPasca - s.avgPra, 0)} mata). ${s.naik} daripada ${s.nPair} murid (${fmt(s.naik / s.nPair * 100, 0)}%) menunjukkan peningkatan; ${s.kuasai} murid kini menguasai (≥${S.ambang}%).` : 'Data pasca belum diisi.';
  return `<div class="doc pb">
   <div class="doc-head">${logoTag()}<div class="t"><b>${esc(T().nama_sekolah || '')}</b><span>LAPORAN SATU MUKA SURAT (OPR) — PANITIA ${esc(T().subjek || 'BAHASA MELAYU')} ${esc(T().tahun || '')}</span></div></div>
   <h2 style="text-align:center;margin:4px 0 10px">${esc(p.nama_program)}</h2>
   <table class="kv"><tbody>
    <tr><td>Tarikh</td><td>${esc(p.tarikh_mula)} hingga ${esc(p.tarikh_tamat)} · ${esc(p.kekerapan)}</td></tr>
    <tr><td>Tempat</td><td>${esc(p.tempat)}</td></tr>
    <tr><td>Sasaran</td><td>${n} murid · ${esc(kelas.join(', '))} · Topik: ${esc(p.topik)} (SP ${esc((TOPIK[p.topik] || {}).sp || '')}) · Item ${esc(p.item_kod)}</td></tr>
    <tr><td>Pelaksana</td><td>${esc(p.pelaksana)}</td></tr>
    <tr><td>Objektif</td><td>${esc(p.objektif)}</td></tr>
    <tr><td>KPI</td><td>${esc(p.sasaran_kpi)}</td></tr>
   </tbody></table>
   <div class="two" style="margin-top:8px">
    <div><h3>Aktiviti</h3><ol class="small">${String(p.aktiviti || '').split('\n').filter(x => x.trim()).map(a => `<li>${esc(a)}</li>`).join('')}</ol><p class="small"><b>Kaedah:</b> ${esc(p.kaedah)}<br><b>Bahan:</b> ${esc(p.bahan)}</p></div>
    <div><h3>Impak / Pencapaian</h3>${bar('Purata pra', s.avgPra)}${bar('Purata pasca', s.avgPasca)}${bar('Murid meningkat', s.nPair ? s.naik / s.nPair * 100 : null, '', s.naik + '/' + s.nPair)}
     <p class="small">${auto}</p><p><b>Status KPI:</b> ${s.nPair ? (s.kpiOk ? '✅ Tercapai' : '⏳ Belum tercapai') : '—'}</p></div>
   </div>
   <div class="grid" style="grid-template-columns:1fr 1fr 1fr;gap:8px">
    <div><h3>Kekuatan</h3><p class="small">${esc(p.kekuatan) || '—'}</p></div><div><h3>Kelemahan</h3><p class="small">${esc(p.kelemahan) || '—'}</p></div><div><h3>Penambahbaikan</h3><p class="small">${esc(p.penambahbaikan) || '—'}</p></div>
   </div>
   ${imgs.length ? `<h3>Gambar Aktiviti</h3><div class="photos">${imgs.map(u => `<img src="${esc(u)}" alt="Gambar aktiviti" referrerpolicy="no-referrer">`).join('')}</div>` : ''}
   <div class="sign"><div>Disediakan oleh:<br>${esc(p.disediakan_oleh || T().guru_subjek || '')}</div><div>Disahkan oleh:<br>${esc(p.disahkan_oleh || T().guru_besar || '')}</div></div>
  </div>`;
}
function renderOPR() {
  const el = $('#p-opr'); const progs = D.intervensi || [];
  if (!progs.length) { el.innerHTML = head('OPR — One Page Report') + '<div class="card"><p>Belum ada program intervensi. Cipta di panel <a href="#intervensi">Program Intervensi</a>; OPR akan dijana automatik.</p></div>'; return; }
  if (!S.intv || !progs.find(p => p.id === S.intv)) S.intv = progs[0].id;
  el.innerHTML = `<div class="panel-head no-print"><h2>OPR — One Page Report</h2><div class="actions">${PIN ? `<button class="btn ghost sm" onclick="intvForm(S.intv)">Edit maklumat OPR</button>` : ''}<button class="btn ghost sm" onclick="doPrint()">🖨️ Cetak OPR ini</button><button class="btn sm" onclick="S.oprAll=true;render();setTimeout(()=>window.print(),300)">🖨️ Cetak semua OPR</button></div></div>
  ${S.oprAll ? '' : `<div class="card no-print form"><label class="full">Program<select onchange="S.intv=this.value;render()">${progs.map(x => `<option value="${x.id}" ${x.id === S.intv ? 'selected' : ''}>${esc(x.nama_program)}</option>`).join('')}</select></label></div>`}
  ${S.oprAll ? progs.map(oprDoc).join('') : oprDoc(progs.find(p => p.id === S.intv))}`;
}

/* ---------- ADMIN ---------- */
function renderAdmin() {
  const el = $('#p-admin');
  if (!PIN) {
    el.innerHTML = `<h2>Panel Admin</h2><div class="card" style="max-width:420px"><form id="loginF" class="form"><label class="full">PIN admin<input name="pin" type="password" autocomplete="current-password" required></label><button class="btn">Log masuk</button></form><p class="small muted">PIN lalai sistem baharu: CBA2010. Tukar selepas log masuk pertama.</p></div>`;
    $('#loginF').onsubmit = e => {
      e.preventDefault(); const pin = e.target.pin.value.trim(); if (!pin) return;
      // Masuk terus; PIN disahkan oleh pelayan di belakang tabir (dan sekali lagi setiap kali simpan)
      PIN = pin; store('mpt4bm_pin', PIN); render(); toast('Menyemak PIN…');
      apiPost('login', {}).then(() => { store('mpt4bm_pin_ok', '1'); toast('Log masuk berjaya.'); if (draftCount()) flush(); }).catch(() => { if (!PIN) { render(); toast('PIN admin salah. Markah TIDAK akan disimpan selagi PIN salah.', true); } });
    };
    return;
  }
  const tabs = [['tetapan', 'Tetapan Sekolah'], ['ujian', 'Ujian'], ['murid', 'Murid'], ['markah', 'Isi Markah'], ['csv', 'Import CSV'], ['itemmap', 'Pemetaan Item'], ['eksport', 'Eksport'], ['pin', 'Tukar PIN'], ['diag', 'Diagnostik']];
  el.innerHTML = `<div class="panel-head"><h2>Panel Admin</h2><div class="actions"><button class="btn ghost sm" onclick="PIN='';store('mpt4bm_pin',null);render()">Log keluar</button></div></div>
   <div class="tabs">${tabs.map(t => `<button class="${S.adminTab === t[0] ? 'on' : ''}" onclick="S.adminTab='${t[0]}';render()">${t[1]}</button>`).join('')}</div><div id="adm"></div>`;
  ({ tetapan: admTetapan, ujian: admUjian, murid: admMurid, markah: admMarkah, csv: admCsv, itemmap: admItem, eksport: admEksport, pin: admPin, diag: admDiag })[S.adminTab]();
}
function admTetapan() {
  const t = T();
  $('#adm').innerHTML = `<div class="card"><form id="tf" class="form">
   <label>Nama sekolah<input name="nama_sekolah" value="${esc(t.nama_sekolah)}"></label>
   <label>Tahun<input name="tahun" value="${esc(t.tahun)}"></label>
   <label>Subjek<input name="subjek" value="${esc(t.subjek)}"></label>
   <label>Tajuk sistem<input name="tajuk_sistem" value="${esc(t.tajuk_sistem)}"></label>
   <label>Guru subjek / Ketua projek<input name="guru_subjek" value="${esc(t.guru_subjek)}"></label>
   <label>Guru Besar / Pengesah<input name="guru_besar" value="${esc(t.guru_besar)}"></label>
   <label class="full">Skala gred (Gred:min:label dipisah |)<input name="gred" value="${esc(t.gred)}"></label>
   <label>Logo sekolah (PNG/JPG)<input type="file" id="logoF" accept="image/png,image/jpeg"></label>
   <div id="logoPrev">${t.logo ? `<img src="${esc(t.logo)}" alt="Logo" style="height:70px">` : '<span class="muted small">Tiada logo</span>'}</div>
   <input type="hidden" name="logo" value="${esc(t.logo)}">
   <div class="full"><button class="btn">Simpan tetapan</button></div></form></div>`;
  $('#logoF').onchange = e => {
    const f = e.target.files[0]; if (!f) return; const rd = new FileReader();
    rd.onload = () => { const img = new Image(); img.onerror = () => toast('Fail imej tidak boleh dibaca. Guna PNG atau JPG.', true); img.onload = () => {
      const s = Math.min(1, 180 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      const g = c.getContext('2d'); g.drawImage(img, 0, 0, c.width, c.height);
      let url = c.toDataURL('image/png');
      if (url.length > 60000) { const w = document.createElement('canvas'); w.width = c.width; w.height = c.height; const g2 = w.getContext('2d'); g2.fillStyle = '#fff'; g2.fillRect(0, 0, w.width, w.height); g2.drawImage(c, 0, 0); url = w.toDataURL('image/jpeg', 0.85); }
      $('#tf').logo.value = url; $('#logoPrev').innerHTML = `<img src="${url}" alt="Logo" style="height:70px">`;
      toast(`Logo sedia (${Math.round(url.length / 1024)} KB) — tekan Simpan tetapan.`); }; img.src = rd.result; };
    rd.readAsDataURL(f);
  };
  $('#tf').onsubmit = async e => { e.preventDefault(); const d = {}; $$('input[name]', e.target).forEach(i => d[i.name] = i.value); if (d.logo === (T().logo || '')) delete d.logo; await apiPost('saveTetapan', { data: d }, $('button', e.target)); toast('Tetapan disimpan.'); await load(true); };
}
function admUjian() {
  $('#adm').innerHTML = `<div class="card"><h3>Tambah / Edit Ujian</h3><form id="uf" class="form"><input type="hidden" name="id">
   <label>Nama ujian *<input name="nama_ujian" required placeholder="cth: MPT4 2026 / Ujian Pasca 1"></label>
   <label>Jenis<select name="jenis">${['Diagnostik / Pra', 'Pasca Intervensi', 'Ujian Bulanan', 'UASA', 'Lain-lain'].map(x => `<option>${x}</option>`).join('')}</select></label>
   <label>Tarikh<input type="date" name="tarikh"></label><label>Catatan<input name="catatan"></label>
   <div class="full"><button class="btn">Simpan ujian</button> <button type="button" class="btn ghost" onclick="admUjian()">Kosongkan</button></div></form></div>
   <div class="card"><h3>Senarai Ujian</h3><div class="tbl-wrap"><table><thead><tr><th>Nama</th><th>Jenis</th><th>Tarikh</th><th class="c">Bil. markah</th><th></th></tr></thead><tbody>
   ${(D.ujian || []).map(u => `<tr><td><b>${esc(u.nama_ujian)}</b></td><td>${esc(u.jenis)}</td><td>${esc(u.tarikh)}</td><td class="c">${(D.markah || []).filter(m => m.ujian_id === u.id).length}</td><td><div class="actions"><button class="btn sm ghost" onclick="editUjian('${u.id}')">Edit</button><button class="btn sm red" onclick="delUjian('${u.id}',this)">Padam</button></div></td></tr>`).join('')}
   </tbody></table></div><p class="small muted">Semua ujian menggunakan format item kertas MPT4 (A1–D14). Untuk ujian tanpa markah item, isi Jumlah % sahaja.</p></div>`;
  $('#uf').onsubmit = async e => { e.preventDefault(); const d = {}; $$('[name]', e.target).forEach(i => d[i.name] = i.value); const id = await apiPost('saveUjian', { data: d }, $('button', e.target)); toast('Ujian disimpan.'); if (!S.ujian) S.ujian = id; await load(true); };
}
function editUjian(id) { const u = ujianById(id); const f = $('#uf'); ['id', 'nama_ujian', 'jenis', 'tarikh', 'catatan'].forEach(k => f[k].value = u[k] || ''); f.scrollIntoView({ behavior: 'smooth' }); }
async function delUjian(id, b) { if (!confirm('Padam ujian ini beserta SEMUA markahnya?')) return; await apiPost('deleteUjian', { id }, b); if (S.ujian === id) S.ujian = ''; toast('Ujian dipadam.'); await load(true); }
function admMurid() {
  const ms = muridKelas();
  $('#adm').innerHTML = `<div class="card"><h3>Tambah / Edit Murid</h3><form id="mf" class="form"><input type="hidden" name="id">
   <label>Nama murid *<input name="nama" required></label><label>Kelas *<input name="kelas" required value="${esc(S.kelas)}" list="klist"><datalist id="klist">${kelasList().map(k => `<option>${esc(k)}</option>`).join('')}</datalist></label>
   <label>Jantina<select name="jantina"><option value="">—</option><option value="L">Lelaki</option><option value="P">Perempuan</option></select></label><label>Catatan<input name="catatan"></label>
   <div class="full"><button class="btn">Simpan murid</button> <button type="button" class="btn ghost" onclick="admMurid()">Kosongkan</button></div></form></div>
   <div class="card"><h3>Senarai Murid ${esc(S.kelas || '(semua kelas)')} — ${ms.length}</h3><div class="tbl-wrap"><table><thead><tr><th>#</th><th>Nama</th><th>Kelas</th><th>J</th><th></th></tr></thead><tbody>
   ${ms.map((m, i) => `<tr><td>${i + 1}</td><td>${esc(m.nama)}</td><td>${esc(m.kelas)}</td><td>${esc(m.jantina)}</td><td><div class="actions"><button class="btn sm ghost" onclick="editMurid('${m.id}')">Edit</button><button class="btn sm red" onclick="delMurid('${m.id}',this)">Padam</button></div></td></tr>`).join('')}
   </tbody></table></div></div>`;
  $('#mf').onsubmit = async e => { e.preventDefault(); const d = {}; $$('[name]', e.target).forEach(i => d[i.name] = i.value); await apiPost('saveMurid', { data: d }, $('button', e.target)); toast('Murid disimpan.'); await load(true); };
}
function editMurid(id) { const m = muridById(id); const f = $('#mf'); ['id', 'nama', 'kelas', 'jantina', 'catatan'].forEach(k => f[k].value = m[k] || ''); f.scrollIntoView({ behavior: 'smooth' }); }
async function delMurid(id, b) { if (!confirm('Padam murid ini beserta semua markahnya?')) return; await apiPost('deleteMurid', { id }, b); toast('Murid dipadam.'); await load(true); }
/* ---------- AUTO-SIMPAN (draf disimpan dalam peranti sehingga pelayan sahkan) ---------- */
// DRAFT = { m: { ujianId: { muridId: {kod: nilai} } }, r: { intvId: { muridId: {medan: nilai} } }, c: { kunci: teks } }
let DRAFT = (() => { try { return JSON.parse(store('mpt4bm_draft') || '') || {}; } catch (e) { return {}; } })();
['m', 'r', 'c'].forEach(k => { DRAFT[k] = DRAFT[k] || {}; });
let flushTimer = null, flushing = false, saveErr = '';
function draftSave() { store('mpt4bm_draft', JSON.stringify(DRAFT)); }
function draftCount() { let n = 0; Object.values(DRAFT.m).forEach(u => Object.values(u).forEach(r => n += Object.keys(r).length)); Object.values(DRAFT.r).forEach(u => Object.values(u).forEach(r => n += Object.keys(r).length)); n += Object.keys(DRAFT.c).length; return n; }
function setSaveState(st, msg) {
  let el = $('#saveState'); if (!el) { el = document.createElement('div'); el.id = 'saveState'; el.className = 'save-state no-print'; document.body.appendChild(el); }
  el.className = 'save-state no-print ' + st; el.textContent = msg; el.hidden = st === 'idle';
  el.onclick = () => { if (st === 'err') { if (!PIN) go('admin'); else flush(); } };
}
function scheduleFlush(ms) { clearTimeout(flushTimer); setSaveState('pending', '● Belum disimpan…'); flushTimer = setTimeout(flush, ms == null ? 1200 : ms); }
// Gabung draf ke dalam data tempatan supaya paparan sentiasa tunjuk nilai terkini
function applyDraft() {
  if (!D) return;
  Object.keys(DRAFT.m).forEach(uid => Object.keys(DRAFT.m[uid]).forEach(mid => {
    let row = markRow(uid, mid); if (!row) { row = { ujian_id: uid, murid_id: mid, jumlah_peratus: '' }; D.markah.push(row); }
    Object.assign(row, DRAFT.m[uid][mid]);
  }));
  Object.keys(DRAFT.r).forEach(iid => Object.keys(DRAFT.r[iid]).forEach(mid => {
    let row = (D.rekod || []).find(x => x.intervensi_id === iid && x.murid_id === mid); if (!row) { row = { intervensi_id: iid, murid_id: mid }; D.rekod.push(row); }
    Object.assign(row, DRAFT.r[iid][mid]);
  }));
  Object.keys(DRAFT.c).forEach(k => { const c = D.catatan.find(x => x.kunci === k); if (c) c.nilai = DRAFT.c[k]; else D.catatan.push({ kunci: k, nilai: DRAFT.c[k] }); });
}
async function flush() {
  clearTimeout(flushTimer);
  if (flushing) { flushTimer = setTimeout(flush, 800); return; }
  if (!draftCount()) { setSaveState('ok', '✓ Semua disimpan'); setTimeout(() => { if (!draftCount()) setSaveState('idle', ''); }, 2500); return; }
  if (!PIN) { saveErr = 'Belum log masuk / PIN ditolak'; setSaveState('err', '⚠ BELUM DISIMPAN: PIN admin tiada atau salah. Log masuk semula di Panel Admin.'); return; }
  flushing = true; setSaveState('saving', '⟳ Menyimpan…');
  const snap = JSON.parse(JSON.stringify(DRAFT));
  try {
    for (const uid of Object.keys(snap.m)) {
      const rows = Object.keys(snap.m[uid]).map(mid => Object.assign({ murid_id: mid }, snap.m[uid][mid]));
      if (rows.length) {
        const res = await apiPost('saveMarkahBulk', { ujian_id: uid, rows });
        if (!res || !res.saved) throw new Error('Backend versi lama — sila Deploy › Manage deployments › New version.');
        const bad = [];
        res.saved.forEach(sv => { const sent = snap.m[uid][sv.murid_id] || {}; Object.keys(sent).forEach(k => {
          const a = String(sent[k]).trim(), b = sv[k] == null ? '' : String(sv[k]).trim();
          if (!(a === b || (a !== '' && b !== '' && Math.abs(Number(a) - Number(b)) < 0.05))) bad.push(k); }); });
        if (bad.length) throw new Error('Pelayan tidak menyimpan lajur: ' + bad.slice(0, 5).join(', ') + '. Semak tajuk lajur dalam sheet Markah.');
      }
      clearSent(DRAFT.m, snap.m, uid);
    }
    for (const iid of Object.keys(snap.r)) {
      const rows = Object.keys(snap.r[iid]).map(mid => Object.assign({ murid_id: mid }, snap.r[iid][mid]));
      if (rows.length) await apiPost('saveRekodBulk', { intervensi_id: iid, rows });
      clearSent(DRAFT.r, snap.r, iid);
    }
    for (const k of Object.keys(snap.c)) {
      await apiPost('saveCatatan', { kunci: k, nilai: snap.c[k] });
      if (DRAFT.c[k] === snap.c[k]) delete DRAFT.c[k];
    }
    draftSave(); saveErr = '';
    if (draftCount()) { flushing = false; return flush(); }
    setSaveState('ok', '✓ Semua disimpan'); setTimeout(() => { if (!draftCount()) setSaveState('idle', ''); }, 2500);
  } catch (e) {
    draftSave(); saveErr = netMsg(e);
    setSaveState('err', '⚠ BELUM DISIMPAN: ' + saveErr + ' (tekan untuk cuba lagi)');
    if (PIN) flushTimer = setTimeout(flush, 15000);
  } finally { flushing = false; }
}
// Buang hanya medan yang nilainya tidak berubah sejak dihantar
function clearSent(live, sent, id) {
  const L = live[id], Sx = sent[id]; if (!L) return;
  Object.keys(Sx).forEach(mid => { if (!L[mid]) return; Object.keys(Sx[mid]).forEach(k => { if (L[mid][k] === Sx[mid][k]) delete L[mid][k]; }); if (!Object.keys(L[mid]).length) delete L[mid]; });
  if (!Object.keys(L).length) delete live[id];
}
window.addEventListener('beforeunload', e => { if (draftCount()) { draftSave(); e.preventDefault(); e.returnValue = ''; } });
window.addEventListener('online', () => { if (draftCount()) flush(); });

function admMarkah() {
  const its = items(); const ms = muridKelas(); const u = ujianById(S.ujian);
  if (!u) { $('#adm').innerHTML = '<div class="card">Cipta ujian dahulu (tab Ujian), kemudian pilih di bar atas.</div>'; return; }
  const dr = DRAFT.m[S.ujian] || {};
  $('#adm').innerHTML = `<div class="card"><h3>Isi Markah: ${esc(u.nama_ujian)} · ${esc(S.kelas || 'Semua kelas')}</h3>
   <div class="ok-note">💾 <b>Auto-simpan:</b> setiap markah disimpan sendiri sebaik sahaja ditaip (lihat status di bawah kanan). Jika internet terputus, markah disimpan dalam telefon dan dihantar semula secara automatik.</div>
   <p class="small muted">Isi markah setiap item (maks dalam kurungan). Jumlah % dikira automatik jika item diisi; jika hanya ada markah keseluruhan, isi lajur "Jumlah %" sahaja. Tukar ujian/kelas di bar atas.</p>
   <div class="tbl-wrap"><table id="mkT"><thead><tr><th class="sticky">Nama</th>${its.map(i => `<th class="c">${esc(i.kod)}<br><span class="small">(${i.max})</span></th>`).join('')}<th class="c">Jumlah %</th></tr></thead><tbody>
   ${ms.map(m => { const r = markRow(S.ujian, m.id) || {}; const d = dr[m.id] || {}; const cell = (k, mx) => `<td><input class="mk${k in d ? ' dirty' : ''}" data-k="${esc(k)}" ${mx ? `data-max="${mx}"` : ''} inputmode="decimal" value="${esc(r[k])}"></td>`;
     return `<tr data-id="${m.id}"><td class="sticky small">${esc(m.nama)}</td>${its.map(i => cell(i.kod, i.max)).join('')}${cell('jumlah_peratus')}</tr>`; }).join('')}
   </tbody></table></div><p><button class="btn" id="mkSave">💾 Simpan sekarang</button> <span class="small muted">(tidak wajib — auto-simpan sudah berjalan)</span></p></div>`;
  $('#mkT').addEventListener('input', e => {
    const x = e.target, tr = x.closest('tr'), mid = tr.dataset.id, uid = S.ujian;
    const v = x.value.trim(), mx = Number(x.dataset.max || 100), n = Number(v);
    const bad = v !== '' && (isNaN(n) || n < 0 || n > mx);
    x.style.background = bad ? '#fbe5e2' : '';
    if (bad) { setSaveState('err', '⚠ Markah luar julat (kotak merah) tidak disimpan'); return; }
    const d = ((DRAFT.m[uid] = DRAFT.m[uid] || {})[mid] = (DRAFT.m[uid] || {})[mid] || {});
    d[x.dataset.k] = v; x.classList.add('dirty');
    if (x.dataset.max) {
      const ins = $$('input[data-max]', tr); const jp = $('[data-k=jumlah_peratus]', tr);
      if (ins.some(y => y.value.trim() !== '')) { jp.value = r1(ins.reduce((s2, y) => s2 + (Number(y.value) || 0), 0) / totalMax() * 100); d.jumlah_peratus = String(jp.value); jp.classList.add('dirty'); }
    }
    draftSave(); applyDraft(); scheduleFlush();
  });
  $('#mkSave').onclick = () => flush();
}
function csvHeaders() { return ['nama', 'kelas', 'jantina', 'jumlah_peratus'].concat(items().map(i => i.kod)); }
function dlTemplate(withNames) {
  const h = csvHeaders(); let lines = [h.join(',')];
  if (withNames) muridKelas().forEach(m => { const r = markRow(S.ujian, m.id) || {}; lines.push([m.nama, m.kelas, m.jantina, r.jumlah_peratus].concat(items().map(i => r[i.kod])).map(csvCell).join(',')); });
  else lines.push(['CONTOH NAMA MURID', '4 CEMERLANG', 'L', ''].concat(items().map(() => '')).join(','));
  download(withNames ? `markah_${(S.kelas || 'semua').replace(/\s+/g, '_')}.csv` : 'template_markah_MPT4_BM.csv', lines.join('\n'));
}
function parseCSV(text) {
  text = text.replace(/^﻿/, ''); const first = text.split('\n')[0]; const sep = (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ';' : ',';
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true; else if (c === sep) { row.push(cur); cur = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; } else cur += c;
  }
  if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
  return rows.filter(r => r.some(x => String(x).trim() !== ''));
}
let csvRows = [];
function admCsv() {
  $('#adm').innerHTML = `<div class="card"><h3>1. Muat turun template</h3><div class="actions"><button class="btn ghost" onclick="dlTemplate(false)">⬇️ Template kosong</button><button class="btn ghost" onclick="dlTemplate(true)">⬇️ Template berserta nama murid kelas ini</button></div>
   <p class="small muted">Lajur: nama, kelas, jantina (L/P), jumlah_peratus, A1…D14. Biarkan lajur item kosong jika hanya ada markah keseluruhan. Boleh buka dan isi dalam Excel / Google Sheets, kemudian simpan sebagai CSV.</p></div>
   <div class="card"><h3>2. Muat naik CSV</h3><div class="form">
    <label>Ujian sasaran<select id="csvU"><option value="">(Murid sahaja, tiada markah)</option>${(D.ujian || []).map(u => `<option value="${u.id}" ${u.id === S.ujian ? 'selected' : ''}>${esc(u.nama_ujian)}</option>`).join('')}</select></label>
    <label>Kelas lalai (jika lajur kelas kosong)<input id="csvK" value="${esc(S.kelas)}"></label>
    <label class="full drop">Pilih fail CSV<input type="file" id="csvF" accept=".csv,text/csv"></label></div>
    <div id="csvPrev"></div></div>`;
  $('#csvF').onchange = e => {
    const f = e.target.files[0]; if (!f) return; const rd = new FileReader();
    rd.onload = () => {
      const rows = parseCSV(rd.result); if (rows.length < 2) { toast('CSV kosong.', true); return; }
      const h = rows[0].map(x => String(x).trim().replace(/^jumlah$|^peratus$|^markah$/i, 'jumlah_peratus')).map(x => /^(nama|kelas|jantina|jumlah_peratus)$/i.test(x) ? x.toLowerCase() : x);
      if (h.indexOf('nama') < 0) { toast('Lajur "nama" tiada dalam CSV.', true); return; }
      const valid = csvHeaders();
      csvRows = rows.slice(1).map(r => { const o = {}; h.forEach((k, j) => { if (valid.indexOf(k) >= 0) o[k] = String(r[j] == null ? '' : r[j]).trim(); }); return o; }).filter(o => o.nama);
      const im = itemMap(); let warn = 0;
      csvRows.forEach(o => { let any = false, raw = 0; Object.keys(im).forEach(k => { if (o[k] !== undefined && o[k] !== '') { any = true; const v = Number(o[k]); if (isNaN(v) || v < 0 || v > im[k].max) warn++; raw += Number(o[k]) || 0; } }); if (any) o.jumlah_peratus = String(r1(raw / totalMax() * 100)); });
      $('#csvPrev').innerHTML = `<p><b>${csvRows.length}</b> baris dibaca. Lajur dikenal pasti: ${h.filter(k => valid.indexOf(k) >= 0).map(esc).join(', ')}.</p>${warn ? `<p class="note">${warn} markah item luar julat — sila semak.</p>` : ''}
       <div class="tbl-wrap" style="max-height:240px"><table><thead><tr><th>Nama</th><th>Kelas</th><th class="c">%</th></tr></thead><tbody>${csvRows.slice(0, 50).map(o => `<tr><td>${esc(o.nama)}</td><td>${esc(o.kelas || $('#csvK').value)}</td><td class="c">${esc(o.jumlah_peratus)}</td></tr>`).join('')}</tbody></table></div>
       <p><button class="btn" id="csvGo">Import ${csvRows.length} rekod</button></p>`;
      $('#csvGo').onclick = async ev => { const r = await apiPost('importCsv', { ujian_id: $('#csvU').value, kelas: $('#csvK').value, rows: csvRows }, ev.target); toast(`Import selesai: ${r.murid_baru} murid baharu, ${r.markah} markah.`); await load(true); };
    };
    rd.readAsText(f);
  };
}
function admItem() {
  const its = items(); const cols = ['topik', 'subtopik', 'sp', 'huraian_sp', 'aras', 'huraian_item', 'markah_penuh'];
  $('#adm').innerHTML = `<div class="card"><h3>Pemetaan Item ↔ DSKP</h3><p class="small muted">Ubah jika perlu (cth. markah penuh atau SP). Kemahiran dan topik mesti sepadan dengan senarai cadangan intervensi untuk mendapat cadangan automatik.</p>
   <div class="tbl-wrap"><table id="itT"><thead><tr><th>Kod</th><th>Kemahiran</th>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>
   ${its.map(i => `<tr data-kod="${esc(i.kod)}"><td><b>${esc(i.kod)}</b></td><td><select data-c="kemahiran">${KEMAHIRAN.map(k => `<option ${i.kemahiran === k ? 'selected' : ''}>${k}</option>`).join('')}</select></td>${cols.map(c => `<td><input data-c="${c}" value="${esc(i[c])}" style="min-width:${c === 'markah_penuh' ? 60 : 150}px"></td>`).join('')}</tr>`).join('')}
   </tbody></table></div><p><button class="btn" id="itSave">Simpan pemetaan</button></p></div>`;
  $('#itSave').onclick = async e => {
    const rows = its.map(i => { const o = Object.assign({}, i); delete o.max; const tr = $(`#itT tr[data-kod="${i.kod}"]`); $$('[data-c]', tr).forEach(x => o[x.dataset.c] = x.value); return o; });
    await apiPost('saveItem', { data: rows }, e.target); toast('Pemetaan disimpan.'); await load(true);
  };
}
function admEksport() {
  $('#adm').innerHTML = `<div class="card"><h3>Eksport Analisa</h3><p>Muat turun CSV analisa lengkap (markah item, peratus, gred, skor setiap kemahiran & topik, topik lemah) untuk ujian & kelas semasa.</p><button class="btn" onclick="exportCsv()">⬇️ Muat turun CSV analisa</button></div>`;
}
function exportCsv() {
  const list = classRes(); const its = items(); const tl = topikList();
  const h = ['nama', 'kelas'].concat(its.map(i => i.kod)).concat(['jumlah', 'peratus', 'gred']).concat(KEMAHIRAN.map(k => k + ' %')).concat(tl.map(t => t + ' %')).concat(['topik_lemah', 'kategori']);
  const lines = [h.map(csvCell).join(',')].concat(list.map(r => [r.m.nama, r.m.kelas].concat(its.map(i => r.hasItems ? r.sc[i.kod] : '')).concat([r.raw, r1(r.pct), gradeOf(r.pct).g]).concat(KEMAHIRAN.map(k => r.kem[k] ? r1(r.kem[k].pct) : '')).concat(tl.map(t => r.topik[t] ? r1(r.topik[t].pct) : '')).concat([r.weak.join('; '), bandOf(r.pct).nama]).map(csvCell).join(',')));
  download(`analisa_MPT4_BM_${(S.kelas || 'semua').replace(/\s+/g, '_')}.csv`, lines.join('\n'));
}
function verCheck() {
  let el = $('#verWarn');
  const ok = D && D.ver === APP_VER;
  if (ok) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'verWarn'; el.className = 'ver-warn no-print'; $('#main').prepend(el); }
  el.innerHTML = `⚠ <b>Backend Apps Script belum dikemas kini</b> (versi pelayan: ${esc(D && D.ver || 'lama')}, versi app: ${APP_VER}). Markah mungkin tidak disimpan. Buka Apps Script › tampal Code.gs baharu › <b>Deploy › Manage deployments › ✏️ › Version: New version › Deploy</b>.`;
}
function admDiag() {
  const n = draftCount();
  $('#adm').innerHTML = `<div class="card"><h3>Diagnostik Sistem</h3><div class="tbl-wrap"><table class="kv"><tbody>
   <tr><td>Versi app (telefon)</td><td><b>${APP_VER}</b></td></tr>
   <tr><td>Versi backend (Apps Script)</td><td><b>${esc(D.ver || 'LAMA — perlu New version')}</b> ${D.ver === APP_VER ? '<span class="chip g">Sepadan</span>' : '<span class="chip r">Tidak sepadan</span>'}</td></tr>
   <tr><td>PIN admin</td><td>${PIN ? (store('mpt4bm_pin_ok') ? '<span class="chip g">Disahkan</span>' : '<span class="chip y">Belum disahkan</span>') : '<span class="chip r">Tiada</span>'}</td></tr>
   <tr><td>Markah/catatan belum dihantar</td><td><b>${n}</b></td></tr>
   <tr><td>Ralat terakhir</td><td>${esc(saveErr || '—')}</td></tr>
   <tr><td>URL API</td><td class="small">${esc(API_URL)}</td></tr>
  </tbody></table></div>
  <div class="actions" style="margin-top:10px"><button class="btn" onclick="flush()">Hantar draf sekarang</button><button class="btn ghost" onclick="testSave(this)">Uji simpan ke Sheet</button><button class="btn ghost" onclick="clearAppCache()">Kosongkan cache app & muat semula</button></div>
  <p id="diagOut" class="small"></p></div>`;
}
async function testSave(btn) {
  const out = $('#diagOut'); out.textContent = 'Menguji…';
  try {
    const k = 'ujian_simpan|' + Date.now(); await apiPost('saveCatatan', { kunci: 'ujian_simpan', nilai: k }, btn);
    const d = await apiGet(true); const c = (d.catatan || []).find(x => x.kunci === 'ujian_simpan');
    out.innerHTML = c && c.nilai === k ? '✅ Berjaya: data ditulis dan dibaca semula dari Google Sheet.' : '❌ Data ditulis tetapi tidak dibaca semula. Semak Sheet "Catatan".';
  } catch (e) { out.textContent = '❌ Gagal: ' + netMsg(e); }
}
async function clearAppCache() {
  try { if (window.caches) { const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))); } if (navigator.serviceWorker) { const rs = await navigator.serviceWorker.getRegistrations(); await Promise.all(rs.map(r => r.unregister())); } } catch (e) { }
  location.reload();
}
function admPin() {
  $('#adm').innerHTML = `<div class="card" style="max-width:420px"><form id="pf" class="form"><label class="full">PIN baharu (min 4 aksara)<input name="p1" type="password" required></label><label class="full">Ulang PIN baharu<input name="p2" type="password" required></label><button class="btn">Tukar PIN</button></form></div>`;
  $('#pf').onsubmit = async e => { e.preventDefault(); const f = e.target; if (f.p1.value !== f.p2.value) { toast('PIN tidak sama.', true); return; } await apiPost('changePin', { newPin: f.p1.value }, $('button', f)); PIN = f.p1.value.trim(); store('mpt4bm_pin', PIN); toast('PIN ditukar.'); };
}

/* ---------- dialog ---------- */
function openDlg(title, html, onOk) {
  const d = $('#dlg'); $('#dlgTitle').textContent = title; $('#dlgBody').innerHTML = html;
  const f = $('#dlgForm');
  f.onsubmit = async e => { e.preventDefault(); try { const ok = await onOk(f, $('#dlgOk')); if (ok !== false) d.close(); } catch (er) { /* toast shown */ } };
  $('#dlgCancel').onclick = () => d.close();
  d.showModal();
}

/* ---------- nav / boot ---------- */
const RENDER = { dashboard: renderDashboard, item: renderItem, matriks: renderMatriks, profil: renderProfil, rca: renderRCA, pdca: renderPDCA, intervensi: renderIntervensi, prapasca: renderPraPasca, oppm: renderOPPM, opr: renderOPR, admin: renderAdmin };
function go(p) { if (location.hash !== '#' + p) location.hash = p; else { S.panel = p; render(); } }
function render() {
  if (!D) return;
  $$('.panel').forEach(x => x.classList.toggle('active', x.id === 'p-' + S.panel));
  $$('#sidebar a').forEach(a => a.classList.toggle('active', a.dataset.p === S.panel));
  try { RENDER[S.panel](); } catch (e) { console.error(e); $('#p-' + S.panel).innerHTML = `<div class="card">Ralat paparan: ${esc(e.message)}</div>`; }
}
function fillFilters() {
  const uj = D.ujian || [];
  if (!S.ujian || !ujianById(S.ujian)) S.ujian = localStorage.getItem('mpt4bm_uj') || (uj[0] || {}).id || '';
  if (!ujianById(S.ujian)) S.ujian = (uj[0] || {}).id || '';
  $('#fUjian').innerHTML = uj.map(u => `<option value="${u.id}" ${u.id === S.ujian ? 'selected' : ''}>${esc(u.nama_ujian)}</option>`).join('') || '<option value="">(tiada ujian)</option>';
  const kl = kelasList(); if (S.kelas === '' && localStorage.getItem('mpt4bm_kl') == null && kl.length === 1) S.kelas = kl[0];
  if (S.kelas && kl.indexOf(S.kelas) < 0) S.kelas = '';
  $('#fKelas').innerHTML = `<option value="">Semua kelas</option>` + kl.map(k => `<option ${k === S.kelas ? 'selected' : ''}>${esc(k)}</option>`).join('');
  const t = T(); $('#topSchool').textContent = t.nama_sekolah || 'Sistem Analisa MPT4 BM';
  $('#topSub').textContent = `${t.tajuk_sistem || 'Analisa MPT4'} · ${t.tahun || ''}`;
  const lg = $('#topLogo'); if (t.logo) { lg.src = t.logo; lg.hidden = false; } else lg.hidden = true;
  $('#dataNote').textContent = 'Dikemas kini: ' + (D.masa || '');
}
async function load(fresh) {
  try { D = await apiGet(fresh); applyDraft(); verCheck(); $('#loading').hidden = true; fillFilters(); render(); if (draftCount() && PIN) scheduleFlush(500); }
  catch (e) { $('#loading').hidden = false; $('#loading').innerHTML = `<b>Gagal memuatkan data.</b><br>${esc(netMsg(e))}<br><br><button class="btn" onclick="load()">Cuba lagi</button>`; }
}
function boot() {
  $('#btnMenu').onclick = () => { $('#sidebar').classList.add('open'); $('#scrim').hidden = false; };
  $('#scrim').onclick = () => { $('#sidebar').classList.remove('open'); $('#scrim').hidden = true; };
  $$('#sidebar a').forEach(a => a.addEventListener('click', () => { $('#sidebar').classList.remove('open'); $('#scrim').hidden = true; }));
  $('#btnReload').onclick = () => { toast('Memuat semula…'); load(true); };
  $('#fUjian').onchange = e => { S.ujian = e.target.value; localStorage.setItem('mpt4bm_uj', S.ujian); render(); };
  $('#fKelas').onchange = e => { S.kelas = e.target.value; localStorage.setItem('mpt4bm_kl', S.kelas); render(); };
  S.kelas = localStorage.getItem('mpt4bm_kl') || '';
  window.addEventListener('hashchange', () => { const p = location.hash.slice(1); if (RENDER[p]) { S.panel = p; render(); window.scrollTo(0, 0); } });
  const p = location.hash.slice(1); if (RENDER[p]) S.panel = p;
  if (!apiReady()) { $('#loading').innerHTML = '<b>URL API belum ditetapkan.</b><br>Buka fail <code>config.js</code> dan tampal URL Web App Google Apps Script (berakhir dengan /exec).'; return; }
  load();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
}
document.addEventListener('DOMContentLoaded', boot);
