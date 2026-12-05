'use strict';
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const furl = p => '/f/' + p.split('/').map(encodeURIComponent).join('/');
async function api(path, opt) {
  const r = await fetch(path, opt && opt.body ? {method: opt.method || 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(opt.body)} : opt && opt.method ? {method: opt.method} : undefined);
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).loi || r.status);
  return r.json();
}
// tấm mới sửa lên đầu (Daniel 04/12/2026: "cái nào mới thì đem lên đầu để mình còn biết"; phiếu P1204-03)
const moiTruoc = (a, b) => (b.mtime || 0) - (a.mtime || 0) || a.path.localeCompare(b.path, 'vi', {numeric: true});
// chế độ sắp tấm (Daniel 05/12/2026: "xếp theo thứ tự mặc định theo thời gian trong video, hoặc theo thứ tự đã sửa lên trước")
const theoVideo = (a, b) => a.path.localeCompare(b.path, 'vi', {numeric: true});
const SAP = {video: 'Thứ tự trong video', moi: 'Mới sửa lên trước'};
const sapHien = () => { try { return localStorage.getItem('trang-duyet-sap') === 'moi' ? 'moi' : 'video'; } catch (e) { return 'video'; } };
const gio = t => { if (!t) return ''; const d = new Date(t * 1000), h = n => String(n).padStart(2, '0'); return `${h(d.getDate())}/${h(d.getMonth() + 1)} ${h(d.getHours())}:${h(d.getMinutes())}`; };
function el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }

const S = {cfg: null, gopy: [], loc: 'tat-ca', tab: ['ke-hoach', 'anh', 'do', 'video'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'ke-hoach', sel: null, ui: {}, redraw: null, phim: null, resize: null};
const TT = {mo: 'mở', 'da-sua': 'đã sửa', xong: 'xong'};
const CHU_THICH = {
  'ke-hoach': 'Rê chuột vào dòng hoặc tiêu đề rồi bấm "+ góp ý". Bấm ảnh nhỏ để xem to. Ctrl/Cmd+Enter: lưu góp ý.',
  'anh': 'Cột trái: bấm để chọn ảnh. Trên ảnh: kéo chuột để khoanh vùng. Phím trái/phải hoặc lên/xuống: đổi ảnh.',
  'do': 'Mỗi món một tấm: trái là tranh mẫu, phải là món dựng. Khoanh vùng để góp ý; món đạt thì ghi lời duyệt cổng do-vat kèm tên món.',
  'video': 'Phím cách: phát/dừng.  ,  .  : lùi/tiến 1 khung.  Trái/Phải: 1 giây.  Kéo chuột trên hình: khoanh vùng (tự dừng).'
};

// ---------- dữ liệu góp ý ----------
async function taiGopy() { S.gopy = await api('/api/gopy'); demso(); }
function demso() {
  const n = {mo: 0, 'da-sua': 0, xong: 0};
  S.gopy.forEach(g => n[g.trang_thai || 'mo']++);
  const nut = (k, t, c) => `<button data-loc="${k}" class="${S.loc === k ? 'on' : ''}">${t} ${c}</button>`;
  $('#demso').innerHTML = nut('tat-ca', 'tất cả', S.gopy.length) + nut('mo', 'mở', n.mo) + nut('da-sua', 'đã sửa', n['da-sua']) + nut('xong', 'xong', n.xong);
  $('#demso').querySelectorAll('button').forEach(b => b.onclick = () => { S.loc = b.dataset.loc; demso(); veLai(); });
}
const loc = g => S.loc === 'tat-ca' || (g.trang_thai || 'mo') === S.loc;
// Daniel 05/12/2026: "đổi thành đã sửa thì màu xanh; ảnh thì phải hiện ảnh đã sửa chứ ko phải ảnh chưa sửa".
// Tấm có góp ý mà không còn góp ý nào 'mở': số đếm xanh, ô nhỏ và ảnh lớn hiện ẢNH SAU mới nhất. TRƯỚC lấy bản chụp lúc góp ý (anh_truoc).
const gyCua = (man, f) => S.gopy.filter(g => g.man === man && g.file === f);
const conMo = ds => ds.some(g => (g.trang_thai || 'mo') === 'mo');
const anhHien = (man, f) => { const ds = gyCua(man, f); const sau = ds.filter(g => g.anh_sau).sort((a, b) => a.luc < b.luc ? -1 : 1); return sau.length && !conMo(ds) ? sau[sau.length - 1].anh_sau : f; };
const truoc = g => g.anh_truoc || g.file;
async function luuGopy(d) { const r = await api('/api/gopy', {body: d}); S.gopy.push(r); demso(); return r; }
async function suaGopy(id, d) { const r = await api('/api/gopy/' + id, {method: 'PUT', body: d}); Object.assign(S.gopy.find(g => g.id === id), r); demso(); }
async function xoaGopy(id) { await api('/api/gopy/' + id, {method: 'DELETE'}); S.gopy = S.gopy.filter(g => g.id !== id); demso(); }

// ---------- hộp thoại ----------
function hop(noi, to) {
  const h = $('#hop'); h.hidden = false; h.innerHTML = `<div class="noi ${to ? 'to' : ''}"></div>`;
  const n = $('.noi', h); typeof noi === 'string' ? n.innerHTML = noi : n.append(noi);
  h.onclick = e => { if (e.target === h) dong(); };
  return n;
}
function dong() { $('#hop').hidden = true; $('#hop').innerHTML = ''; }
function xemTo(...ps) {
  const n = hop('', true);
  n.innerHTML = ps.map(([nhan, p]) => `<div style="display:inline-block;vertical-align:top;margin:0 4px">${nhan ? `<b style="color:var(--vang)">${esc(nhan)}</b>` : ''}<img src="${furl(p)}" style="max-width:${ps.length > 1 ? 44 : 88}vw"></div>`).join('');
}
async function hopDuyet() {
  const ds = await api('/api/duyet');
  const n = hop(`<h3 style="margin-top:0">Ghi lời duyệt cổng</h3>
    <label>Cổng</label><select id="dc">${['danh-sach', 'boi-canh', 'do-vat', 'bang-phan-canh', 'dien', 'ghep'].map(c => `<option>${c}</option>`).join('')}</select>
    <label>Lô (ví dụ c1-5, để trống nếu không có)</label><input id="dl">
    <label>Lời duyệt (nguyên văn)</label><textarea id="dn"></textarea>
    <p><button id="dluu">Ghi</button> <button id="dhuy">Đóng</button> <span class="mo">Trang chỉ ghi file, không tự chạy lệnh nào.</span></p>
    <div class="ls">${ds.slice().reverse().map(d => `<div><b>${esc(d.cong)}</b> ${esc(d.lo)} <span class="mo">${esc(d.luc)}</span><br>${esc(d.loi)}</div>`).join('')}</div>`);
  $('#dhuy', n).onclick = dong;
  $('#dluu', n).onclick = async () => {
    const loi = $('#dn', n).value.trim(); if (!loi) return;
    await api('/api/duyet', {body: {cong: $('#dc', n).value, lo: $('#dl', n).value.trim(), loi}}); hopDuyet();
  };
}

// ---------- vùng khoanh ----------
function fit(stage, kh, aw, ah) {
  const W = stage.clientWidth - 8, H = stage.clientHeight - 8; if (!aw || !ah || W <= 0 || H <= 0) return;
  const s = Math.min(W / aw, H / ah); kh.style.width = Math.floor(aw * s) + 'px'; kh.style.height = Math.floor(ah * s) + 'px';
}
function veVung(lop, ds, sel, onPick) {
  lop.querySelectorAll('.vung:not(.moi)').forEach(v => v.remove());
  ds.forEach(g => {
    if (!g.vung) return;
    const v = el(`<div class="vung ${g.id === sel ? 'sang' : ''}" style="left:${g.vung.x}%;top:${g.vung.y}%;width:${g.vung.w}%;height:${g.vung.h}%"><b>${g._n}</b></div>`);
    v.onmousedown = e => e.stopPropagation(); v.onclick = () => onPick(g.id); lop.append(v);
  });
}
function khoanh(lop, onDone) {
  lop.onmousedown = e => {
    if (e.button) return; e.preventDefault();
    const r = lop.getBoundingClientRect(); const pt = ev => [Math.max(0, Math.min(100, (ev.clientX - r.left) / r.width * 100)), Math.max(0, Math.min(100, (ev.clientY - r.top) / r.height * 100))];
    const [x0, y0] = pt(e); let box = null;
    lop.querySelectorAll('.vung.moi').forEach(v => v.remove());
    const mv = ev => {
      const [x1, y1] = pt(ev); box = {x: Math.min(x0, x1), y: Math.min(y0, y1), w: Math.abs(x1 - x0), h: Math.abs(y1 - y0)};
      let v = $('.vung.moi', lop); if (!v) { v = el('<div class="vung moi"><b>+</b></div>'); v.style.pointerEvents = 'none'; lop.append(v); }
      Object.assign(v.style, {left: box.x + '%', top: box.y + '%', width: box.w + '%', height: box.h + '%'});
    };
    const up = () => { removeEventListener('mousemove', mv); removeEventListener('mouseup', up); if (box && box.w > 0.5 && box.h > 0.5) onDone(box); else lop.querySelectorAll('.vung.moi').forEach(v => v.remove()); };
    addEventListener('mousemove', mv); addEventListener('mouseup', up);
  };
}

// ---------- cột góp ý dùng chung ----------
// ctx: {man, file, nhan(g), onPick(g), veLai(), moi:{nhan,du_lieu}|null, huyMoi(), daLuu(r), pre?: phần tử đặt đầu cột}
function cotGopy(host, ctx) {
  const ds = S.gopy.filter(g => g.man === ctx.man && g.file === ctx.file).sort((a, b) => a.luc < b.luc ? -1 : 1);
  ds.forEach((g, i) => g._n = i + 1);
  host.innerHTML = '';
  if (ctx.pre) host.append(ctx.pre);
  if (ctx.moi) {
    const f = el(`<div class="gy sang"><div class="dau"><b>Góp ý mới</b> ${esc(ctx.moi.nhan || '')}</div>
      <textarea placeholder="Gõ lỗi..."></textarea>
      <div class="ctl"><select><option value="chi-canh-nay">chỉ cảnh này</option><option value="thanh-luat">thành luật</option></select><button class="luu">Lưu</button><button class="huy">Bỏ</button></div></div>`);
    host.append(f); const ta = $('textarea', f); setTimeout(() => ta.focus(), 0);
    ta.onkeydown = e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) $('.luu', f).click(); e.stopPropagation(); };
    $('.huy', f).onclick = () => ctx.huyMoi();
    $('.luu', f).onclick = async () => {
      const loi = ta.value.trim(); if (!loi) return ta.focus();
      const d = Object.assign({man: ctx.man, file: ctx.file, loi, pham_vi: $('select', f).value}, ctx.moi.du_lieu);
      const r = await luuGopy(d); S.sel = r.id; ctx.daLuu(r);
    };
  }
  const hien = ds.filter(loc);
  if (!hien.length && !ctx.moi) host.append(el('<div class="mo">Chưa có góp ý nào (theo bộ lọc).</div>'));
  hien.forEach(g => host.append(muc(g, ctx)));
}
function muc(g, ctx) {
  const c = el(`<div class="gy ${g.trang_thai || 'mo'} ${S.sel === g.id ? 'sang' : ''}" data-id="${g.id}">
    <div class="dau"><b>#${g._n}</b><span>${esc(ctx.nhan(g))}</span>${g.cum_tu ? `<span>"${esc(g.cum_tu)}"</span>` : ''}</div>
    <div class="loi">${esc(g.loi)}</div>
    ${g.anh_sau ? `<div class="cmp"><div><b>TRƯỚC</b>${(g.man === 'anh' || g.man === 'do') ? `<img src="${furl(truoc(g))}">` : g.man === 'video' ? `<video src="${furl(g.file)}#t=${g.giay || 0}" preload="metadata" muted></video>` : '<br>(kế hoạch)'}</div><div><b>SAU</b><img src="${furl(g.anh_sau)}"></div></div>` : ''}
    <div class="ctl"><select class="tt">${Object.entries(TT).map(([k, v]) => `<option value="${k}" ${k === (g.trang_thai || 'mo') ? 'selected' : ''}>${v}</option>`).join('')}</select>
    <select class="pv"><option value="chi-canh-nay" ${g.pham_vi !== 'thanh-luat' ? 'selected' : ''}>chỉ cảnh này</option><option value="thanh-luat" ${g.pham_vi === 'thanh-luat' ? 'selected' : ''}>thành luật</option></select>
    <button class="sua">Sửa lời</button><button class="xoa">Xoá</button></div></div>`);
  $('.dau', c).onclick = () => { S.sel = g.id; ctx.onPick(g); };
  $('.tt', c).onchange = async e => { await suaGopy(g.id, {trang_thai: e.target.value}); ctx.veLai(); };
  $('.pv', c).onchange = e => suaGopy(g.id, {pham_vi: e.target.value});
  $('.xoa', c).onclick = async () => { if (confirm('Xoá góp ý #' + g._n + '?')) { await xoaGopy(g.id); ctx.veLai(); } };
  $('.sua', c).onclick = () => {
    const l = $('.loi', c); const ta = el('<textarea></textarea>'); ta.value = g.loi; l.replaceWith(ta); ta.focus();
    ta.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') { ta.onblur = null; ctx.veLai(); } if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) ta.blur(); };
    ta.onblur = async () => { if (ta.value.trim() && ta.value !== g.loi) await suaGopy(g.id, {loi: ta.value.trim()}); ctx.veLai(); };
  };
  c.querySelectorAll('.cmp img').forEach(i => i.onclick = () => xemTo(['TRƯỚC', truoc(g)], ['SAU', g.anh_sau]));
  return c;
}

// ---------- màn 1: kế hoạch ----------
function inline(s) { return esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>'); }
function giaiDuong(dir, p) {
  const out = []; (p.startsWith('/') ? p.slice(1) : (dir ? dir + '/' : '') + p).split('/').forEach(x => { if (x === '..') out.pop(); else if (x && x !== '.') out.push(x); }); return out.join('/');
}
function oAnh(raw, mdDir) {
  return inline(raw).replace(/(!\[[^\]]*\]\(([^)]+)\))|([^\s()`"'|<>]+\.(?:jpg|jpeg|png))/gi, (m, a, b, c) => {
    const p = (b || c).replace(/<\/?code>/g, ''); const t1 = giaiDuong(mdDir, p), t2 = giaiDuong('', p);
    return `<img class="nho" src="${furl(t1)}" data-alt="${esc(t2)}" data-p="${esc(t1)}" title="${esc(p)}">`;
  });
}
function mdParse(txt) {
  const L = txt.split('\n'), blocks = []; let i = 0; const isList = l => /^\s*([-*]|\d+\.)\s+/.test(l);
  while (i < L.length) {
    const l = L[i];
    if (/^\s*$/.test(l)) { i++; continue; }
    const m = /^(#{1,4})\s+(.*)$/.exec(l);
    if (m) { blocks.push({t: 'h', n: m[1].length, s: m[2], d: i + 1}); i++; continue; }
    if (/^\s*\|/.test(l)) {
      const rows = []; while (i < L.length && /^\s*\|/.test(L[i])) { rows.push({d: i + 1, c: L[i].trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(x => x.trim().replace(/\\\|/g, '|'))}); i++; }
      blocks.push({t: 'b', rows}); continue;
    }
    if (isList(l)) { const it = []; while (i < L.length && isList(L[i])) { it.push({d: i + 1, s: L[i].replace(/^\s*([-*]|\d+\.)\s+/, '')}); i++; } blocks.push({t: 'l', it}); continue; }
    const p = []; while (i < L.length && !/^\s*$/.test(L[i]) && !/^(#{1,4}\s|\s*\|)/.test(L[i]) && !isList(L[i])) { p.push(L[i]); i++; }
    blocks.push({t: 'p', s: p.join(' ')});
  }
  return blocks;
}
async function manKeHoach() {
  const ds = await api('/api/md'); const u = S.ui.kh = S.ui.kh || {file: null};
  if (!u.file || !ds.some(d => d.path === u.file)) u.file = ds.length ? ds[0].path : null;
  $('#main').innerHTML = `<div class="trai"></div><div class="giua"><div class="md"></div></div><div class="phai"></div>`;
  const trai = $('.trai'); if (!ds.length) trai.innerHTML = '<div class="mo">Không thấy file kế hoạch (danh-sach-canh, bang-dao-dien, bang-boi-canh) trong thư mục tập.</div>';
  ds.forEach(d => { const x = el(`<div class="${d.path === u.file ? 'on' : ''}" title="${esc(d.path)}">${esc(d.name)}</div>`); x.onclick = () => { u.file = d.path; u.moi = null; manKeHoach(); }; trai.append(x); });
  if (!u.file) return;
  const txt = await (await fetch(furl(u.file))).text(); const dir = u.file.split('/').slice(0, -1).join('/');
  const md = $('.md'); let h = '';
  const nutHtml = (d, ten) => `<button class="nut" data-d="${d}" data-o="${esc(ten)}">+ góp ý</button>`;
  mdParse(txt).forEach(b => {
    if (b.t === 'h') h += `<h${b.n} data-d="${b.d}">${inline(b.s)}${nutHtml(b.d, b.s)}</h${b.n}>`;
    else if (b.t === 'p') h += `<p>${inline(b.s)}</p>`;
    else if (b.t === 'l') h += '<ul>' + b.it.map(x => `<li data-d="${x.d}">${inline(x.s)}</li>`).join('') + '</ul>';
    else {
      const [hd, ...rest] = b.rows; const body = rest.filter(r => !r.c.every(c => /^:?-{2,}:?$/.test(c)));
      h += '<table><thead><tr>' + hd.c.map(c => `<th>${inline(c)}</th>`).join('') + '<th></th></tr></thead><tbody>' +
        body.map(r => `<tr data-d="${r.d}" class="${r.c.some(c => c.includes('**')) ? 'cat' : ''}">${r.c.map(c => `<td>${oAnh(c, dir)}</td>`).join('')}<td class="nuto">${nutHtml(r.d, r.c[0].replace(/\*\*/g, ''))}</td></tr>`).join('') + '</tbody></table>';
    }
  });
  md.innerHTML = h;
  md.querySelectorAll('img.nho').forEach(i => { i.onerror = () => { if (i.dataset.alt && i.dataset.p !== i.dataset.alt) { i.dataset.p = i.dataset.alt; i.src = furl(i.dataset.alt); } else i.style.display = 'none'; }; i.onclick = () => xemTo(['', i.dataset.p]); });
  const phai = $('.phai');
  const badge = () => {
    md.querySelectorAll('.dem').forEach(x => x.remove());
    S.gopy.filter(g => g.man === 'ke-hoach' && g.file === u.file && loc(g)).forEach(g => {
      const e = md.querySelector(`[data-d="${g.dong}"] .nut`); if (e) { const s = el(`<span class="dem ${(g.trang_thai || 'mo') === 'mo' ? '' : 'sua'}">${(g.trang_thai || 'mo') === 'mo' ? 'góp ý' : TT[g.trang_thai]}</span>`); s.onclick = () => { S.sel = g.id; vePhai(); }; e.after(s); }
    });
  };
  const vePhai = () => {
    cotGopy(phai, {man: 'ke-hoach', file: u.file, nhan: g => `dòng ${g.dong}${g.o_dau ? ' · ' + g.o_dau.slice(0, 28) : ''}`, veLai: () => { vePhai(); badge(); },
      huyMoi: () => { u.moi = null; vePhai(); }, moi: u.moi, daLuu: () => { u.moi = null; vePhai(); badge(); },
      onPick: g => { vePhai(); const e = md.querySelector(`[data-d="${g.dong}"]`); if (e) { e.scrollIntoView({block: 'center'}); e.style.outline = '2px solid var(--vang)'; setTimeout(() => e.style.outline = '', 1500); } }});
    badge();
  };
  md.querySelectorAll('.nut').forEach(b => b.onclick = () => {
    md.querySelectorAll('.nut.co').forEach(x => x.classList.remove('co')); b.classList.add('co');
    u.moi = {nhan: `dòng ${b.dataset.d} · ${b.dataset.o.slice(0, 30)}`, du_lieu: {dong: +b.dataset.d, o_dau: b.dataset.o}}; vePhai();
  });
  S.redraw = vePhai; vePhai();
}

// ---------- màn 2: ảnh ----------
const manAnh = () => manTam('anh', '/api/anh', 'anh_dirs');
const manDo = () => manTam('do', '/api/do', 'do_dirs');
async function manTam(MAN, API, DIRS) {
  const sap = sapHien(); const ds = (await api(API)).sort(sap === 'moi' ? moiTruoc : theoVideo); const u = S.ui[MAN] = S.ui[MAN] || {i: 0};
  const main = $('#main'); S.resize = null; S.phim = null;
  if (!ds.length) { main.innerHTML = `<div class="giua"><div class="mo" style="padding:12px">Chưa có ảnh trong ${esc(S.cfg[DIRS].join(', '))}.</div></div>`; S.redraw = () => manTam(MAN, API, DIRS); return; }
  if (u.path) { const j = ds.findIndex(x => x.path === u.path); if (j >= 0) u.i = j; }
  if (u.i < 0 || u.i >= ds.length) u.i = 0;
  const d = ds[u.i]; u.path = d.path;
  main.innerHTML = `<div class="trai dsanh"></div><div class="cot" style="flex:1;min-width:0"><div class="thanhtren"><button id="tr">&lt;</button><span>${u.i + 1}/${ds.length}</span><button id="sa">&gt;</button><select id="sap" title="Sắp tấm">${Object.entries(SAP).map(([k, t]) => `<option value="${k}"${k === sap ? ' selected' : ''}>${t}</option>`).join('')}</select><span class="mo">${esc(d.path)}</span><span class="dasua"></span></div><div class="stage"><div class="khung"><img src="${furl(anhHien(MAN, d.path))}"><div class="lop"></div></div></div></div><div class="phai"></div>`;
  const trai = $('.trai');
  const veTrai = () => {
    trai.innerHTML = '';
    ds.forEach((x, i) => {
      const tat = gyCua(MAN, x.path), n = tat.filter(loc).length;
      const o = el(`<div class="${i === u.i ? 'on' : ''}" title="${esc(x.path)}"><img loading="lazy" src="${furl(anhHien(MAN, x.path))}"><span>${esc(x.name)}<br><small class="mo">${gio(x.mtime)}</small></span>${n ? `<i class="${conMo(tat) ? '' : 'sua'}">${n}</i>` : ''}</div>`);
      o.onclick = () => { u.cuon = trai.scrollTop; u.i = i; u.path = x.path; u.moi = null; S.sel = null; manTam(MAN, API, DIRS); }; trai.append(o);
    });
  };
  veTrai(); if (u.cuon != null) trai.scrollTop = u.cuon;
  const dangChon = trai.querySelector('.on'); if (dangChon) dangChon.scrollIntoView({block: 'nearest'});
  const st = $('.stage'), kh = $('.khung'), im = $('img', kh), lop = $('.lop'), phai = $('.phai');
  const doKich = () => fit(st, kh, im.naturalWidth, im.naturalHeight); im.onload = doKich; if (im.complete) doKich(); S.resize = doKich;
  const di = k => { const j = u.i + k; if (j >= 0 && j < ds.length) { u.cuon = trai.scrollTop; u.i = j; u.path = ds[j].path; u.moi = null; S.sel = null; manTam(MAN, API, DIRS); } };
  $('#tr').onclick = () => di(-1); $('#sa').onclick = () => di(1);
  $('#sap').onchange = e => { try { localStorage.setItem('trang-duyet-sap', e.target.value); } catch (x) {} u.cuon = null; manTam(MAN, API, DIRS); };
  S.phim = e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') di(-1); else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') di(1); };
  const xoaMoi = () => lop.querySelectorAll('.vung.moi').forEach(v => v.remove());
  const ve = () => {
    const list = S.gopy.filter(g => g.man === MAN && g.file === d.path).sort((a, b) => a.luc < b.luc ? -1 : 1); list.forEach((g, i) => g._n = i + 1);
    veVung(lop, list.filter(loc), S.sel, id => { S.sel = id; ve(); });
    const hien = anhHien(MAN, d.path); if (im.getAttribute('src') !== furl(hien)) im.src = furl(hien);
    $('.dasua').textContent = hien !== d.path ? 'đang hiện ảnh ĐÃ SỬA' : '';
    const c0 = trai.scrollTop; veTrai(); trai.scrollTop = c0;
    cotGopy(phai, {man: MAN, file: d.path, nhan: g => g.vung ? `vùng ${g.vung.x.toFixed(0)},${g.vung.y.toFixed(0)}` : 'cả ảnh', veLai: ve, moi: u.moi,
      huyMoi: () => { u.moi = null; xoaMoi(); ve(); }, daLuu: () => { u.moi = null; xoaMoi(); ve(); const c = trai.scrollTop; veTrai(); trai.scrollTop = c; }, onPick: ve});
  };
  khoanh(lop, box => { u.moi = {nhan: `vùng mới ${box.x.toFixed(0)},${box.y.toFixed(0)}`, du_lieu: {vung: box}}; ve(); });
  S.redraw = ve; ve();
}

// ---------- màn 3: video ----------
async function manVideo() {
  const [ds, tm] = await Promise.all([api('/api/video'), api('/api/timing')]); ds.sort(moiTruoc); const u = S.ui.video = S.ui.video || {f: null};
  if (!u.f || !ds.some(d => d.path === u.f)) u.f = ds.length ? ds[0].path : null;
  $('#main').innerHTML = `<div class="trai"></div><div class="cot" style="flex:1;min-width:0"></div><div class="phai"></div>`;
  const trai = $('.trai'); if (!ds.length) trai.innerHTML = `<div class="mo">Chưa có .mp4 trong ${esc(S.cfg.video_dirs.join(', '))}.</div>`;
  ds.forEach(d => { const x = el(`<div class="${d.path === u.f ? 'on' : ''}" title="${esc(d.path)}">${esc(d.name)} <small class="mo">${gio(d.mtime)}</small></div>`); x.onclick = () => { u.f = d.path; u.moi = null; S.sel = null; u.timing = undefined; manVideo(); }; trai.append(x); });
  if (!u.f) return;
  const fps = S.cfg.fps, cot = $('.cot'), phai = $('.phai');
  if (u.timing === undefined) { const num = (u.f.split('/').pop().match(/(\d+)/) || [])[1]; const t = tm.find(x => num && (x.name.match(/(\d+)/) || [])[1] && +(x.name.match(/(\d+)/)[1]) === +num); u.timing = t ? t.path : ''; }
  cot.innerHTML = `<div class="stage"><div class="khung"><video src="${furl(u.f)}" preload="auto"></video><div class="lop"></div></div></div>
    <div class="thoigian"><div class="tien"></div><div class="kim"></div></div>
    <div class="dk"><button id="pl">Phát</button><button id="b1">&lt; 1 khung</button><button id="f1">1 khung &gt;</button><button id="b2">-1 giây</button><button id="f2">+1 giây</button>
      <select id="tdo"><option>0.25</option><option>0.5</option><option selected>1</option></select><span class="so" id="so"></span>
      <span class="gian"></span><label class="mo">Mốc tiếng <select id="tim"><option value="">(không)</option>${tm.map(t => `<option value="${esc(t.path)}" ${t.path === u.timing ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></label></div>
    <div class="loitts" id="lt"></div>`;
  const v = $('video'), st = $('.stage'), kh = $('.khung'), lop = $('.lop'), bar = $('.thoigian');
  const tinhK = () => Math.floor(v.currentTime * fps + 1e-4);
  const toi = f => { v.pause(); v.currentTime = Math.max(0, Math.min(v.duration || 1e9, (f + 0.5) / fps)); };
  const bu = d => { v.pause(); toi(tinhK() + d); };
  let chars = null;
  const taiTiming = async () => {
    chars = null;
    if (u.timing) { try { const j = await (await fetch(furl(u.timing))).json(); const a = j.alignment || j.normalized_alignment; chars = a.characters.map((c, i) => ({c, s: a.character_start_times_seconds[i], e: a.character_end_times_seconds[i]})); } catch (e) { chars = null; } }
    upd();
  };
  const cum = t => {
    if (!chars || !chars.length) return null; let i = chars.findIndex(x => t >= x.s && t < x.e); if (i < 0) i = chars.reduce((k, x, j) => x.s <= t ? j : k, -1); if (i < 0) return null;
    const pun = /[,.;:!?…\n]/; let a = i, b = i; while (a > 0 && !pun.test(chars[a - 1].c)) a--; while (b < chars.length - 1 && !pun.test(chars[b].c)) b++;
    let w1 = i, w2 = i; while (w1 > a && chars[w1 - 1].c !== ' ') w1--; while (w2 < b && chars[w2 + 1].c !== ' ') w2++;
    const j = (x, y) => chars.slice(x, y).map(z => z.c).join('');
    return {text: j(a, b + 1).trim(), html: esc(j(a, w1)) + '<b>' + esc(j(w1, w2 + 1)) + '</b>' + esc(j(w2 + 1, b + 1))};
  };
  const dsv = () => { const l = S.gopy.filter(g => g.man === 'video' && g.file === u.f).sort((a, b) => a.luc < b.luc ? -1 : 1); l.forEach((g, i) => g._n = i + 1); return l; };
  const veTheoKhung = () => { const f = tinhK(); veVung(lop, dsv().filter(g => loc(g) && g.vung && g.khung === f), S.sel, id => { S.sel = id; ve(); }); };
  const upd = () => {
    const t = v.currentTime, d = v.duration || 0;
    $('#so').textContent = `khung ${tinhK()}   ${t.toFixed(2)}s / ${d.toFixed(2)}s`; $('#pl').textContent = v.paused ? 'Phát' : 'Dừng';
    $('.tien', bar).style.width = d ? t / d * 100 + '%' : 0; $('.kim', bar).style.left = d ? t / d * 100 + '%' : 0;
    const c = cum(t); $('#lt').innerHTML = chars ? (c ? c.html : '&nbsp;') : '<span class="mo">Không có mốc tiếng cho video này.</span>';
    veTheoKhung();
  };
  const veVach = () => {
    bar.querySelectorAll('.vach').forEach(x => x.remove()); const d = v.duration; if (!d) return;
    dsv().filter(loc).forEach(g => { const x = el(`<div class="vach ${g.id === S.sel ? 'sang' : ''}" title="#${g._n} khung ${g.khung}: ${esc(g.loi.slice(0, 40))}" style="left:${(g.giay || 0) / d * 100}%"></div>`); x.onmousedown = e => e.stopPropagation(); x.onclick = () => chon(g); bar.append(x); });
  };
  const chon = g => { S.sel = g.id; toi(g.khung); ve(); };
  const nut = el('<button style="margin-bottom:8px;width:100%">+ góp ý ở khung này (không khoanh)</button>');
  nut.onclick = () => { v.pause(); const f = tinhK(), c = cum(v.currentTime); u.moi = {nhan: `khung ${f}`, du_lieu: Object.assign({khung: f, giay: +v.currentTime.toFixed(3)}, c ? {cum_tu: c.text} : {})}; ve(); };
  const xoaMoi = () => lop.querySelectorAll('.vung.moi').forEach(x => x.remove());
  const ve = () => {
    veVach();
    cotGopy(phai, {man: 'video', file: u.f, pre: nut, nhan: g => `khung ${g.khung} (${(g.giay || 0).toFixed(2)}s)`, veLai: ve, moi: u.moi, onPick: chon,
      huyMoi: () => { u.moi = null; xoaMoi(); ve(); }, daLuu: () => { u.moi = null; xoaMoi(); ve(); }});
    veTheoKhung();
  };
  const doKich = () => fit(st, kh, v.videoWidth, v.videoHeight); S.resize = doKich;
  v.onloadedmetadata = () => { doKich(); ve(); upd(); };
  const theoDoi = () => { upd(); if (!v.paused) (v.requestVideoFrameCallback ? v.requestVideoFrameCallback(theoDoi) : requestAnimationFrame(theoDoi)); };
  v.onplay = theoDoi; ['pause', 'seeked'].forEach(e => v.addEventListener(e, upd));
  $('#pl').onclick = () => v.paused ? v.play() : v.pause();
  $('#b1').onclick = () => bu(-1); $('#f1').onclick = () => bu(1);
  $('#b2').onclick = () => { v.currentTime = Math.max(0, v.currentTime - 1); }; $('#f2').onclick = () => { v.currentTime = Math.min(v.duration, v.currentTime + 1); };
  $('#tdo').onchange = e => v.playbackRate = +e.target.value; $('#tim').onchange = e => { u.timing = e.target.value; taiTiming(); };
  const tuBar = e => { const r = bar.getBoundingClientRect(); v.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * v.duration; };
  bar.onmousedown = e => { tuBar(e); const up = () => { removeEventListener('mousemove', tuBar); removeEventListener('mouseup', up); }; addEventListener('mousemove', tuBar); addEventListener('mouseup', up); };
  S.phim = e => {
    if (e.key === ' ') { e.preventDefault(); $('#pl').click(); } else if (e.key === ',') bu(-1); else if (e.key === '.') bu(1);
    else if (e.key === 'ArrowLeft') $('#b2').click(); else if (e.key === 'ArrowRight') $('#f2').click();
  };
  khoanh(lop, box => {
    v.pause(); const f = tinhK(), c = cum(v.currentTime);
    u.moi = {nhan: `khung ${f}${c ? ' · "' + c.text.slice(0, 30) + '"' : ''}`, du_lieu: Object.assign({khung: f, giay: +v.currentTime.toFixed(3), vung: box}, c ? {cum_tu: c.text} : {})}; ve();
  });
  S.redraw = ve; ve(); taiTiming();
}

// ---------- khung chung ----------
function veLai() { (S.redraw || vao)(); }
async function vao() {
  S.phim = null; S.resize = null; S.redraw = null;
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === S.tab));
  $('#chuthich').textContent = CHU_THICH[S.tab];
  await ({'ke-hoach': manKeHoach, anh: manAnh, do: manDo, video: manVideo})[S.tab]();
}
async function khoiDong() {
  S.cfg = await api('/api/cfg'); $('#tieude').textContent = 'Trang duyệt · ' + S.cfg.tap;
  await taiGopy();
  document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => { S.tab = b.dataset.tab; S.sel = null; location.hash = S.tab; vao(); });
  $('#nutduyet').onclick = hopDuyet;
  addEventListener('resize', () => S.resize && S.resize());
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && !$('#hop').hidden) return dong();
    if (/^(TEXTAREA|INPUT|SELECT)$/.test(e.target.tagName) || !$('#hop').hidden) return;
    S.phim && S.phim(e);
  });
  vao();
}
khoiDong().catch(e => { document.body.insertAdjacentHTML('beforeend', '<pre style="color:#f66">' + esc(e.stack || e) + '</pre>'); });
