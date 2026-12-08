// Bảng bên cạnh: đọc hàng chờ cho-gen của MỘT HAY NHIỀU thư mục gen (mỗi dự án một thư mục). KHÔNG đọc, KHÔNG sửa trang web nào (Flow chặn extension tự điền, 26/11/2026).
// Mọi thao tác trên trang do tay người làm: chép lời tả rồi dán, bấm hình mẫu để chép ảnh rồi dán, tải ảnh về rồi kéo thả vào ô của việc (hoặc bấm lưu).
// Ảnh lưu vào ĐÚNG thư mục gen chứa việc đó (luu_vao tính từ thư mục gen ấy).
const $ = (id) => document.getElementById(id);
let cacGoc = [];         // [{h: FileSystemDirectoryHandle của thư mục gen, ten: nhãn hiển thị}]
const bao = (t, loai = '') => { $('bao').textContent = t; $('bao').className = loai; };

const kho = () => new Promise((ok, loi) => { const r = indexedDB.open('c3d', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => ok(r.result); r.onerror = () => loi(r.error); });
const ghiKho = async (khoa, v) => { const d = await kho(); d.transaction('k', 'readwrite').objectStore('k').put(v, khoa); };
const docKho = async (khoa) => { const d = await kho(); return new Promise((ok) => { const r = d.transaction('k').objectStore('k').get(khoa); r.onsuccess = () => ok(r.result || null); r.onerror = () => ok(null); }); };
const nho = () => ghiKho('cac_goc', cacGoc);

const coQuyenSan = async (g) => (await g.h.queryPermission({mode: 'readwrite'})) === 'granted';
// Sau khi tải lại extension, Chrome thu quyền thư mục: phải xin lại trong một lần bấm của người dùng.
const xinQuyen = async (g) => { if (await coQuyenSan(g)) return true; try { return (await g.h.requestPermission({mode: 'readwrite'})) === 'granted'; } catch { return false; } };
const coFile = async (thuMuc, ten) => { try { await thuMuc.getFileHandle(ten); return true; } catch { return false; } };
const docChu = async (thuMuc, ten) => (await (await thuMuc.getFileHandle(ten)).getFile()).text();
const thanhPNG = async (blob) => { if (/png$/i.test(blob.type)) return blob; const bm = await createImageBitmap(blob), cv = new OffscreenCanvas(bm.width, bm.height); cv.getContext('2d').drawImage(bm, 0, 0); return cv.convertToBlob({type: 'image/png'}); };
const tenAnh = (v) => v.luu_vao.replace(/^gen\//, '');   // luu_vao tính từ thư mục gen

// Người dùng chọn thẳng thư mục gen, hoặc thư mục dự án chứa nó (cutout3d, chung…): tự tìm tới thư mục gen.
async function timGen(h) {
  for (const duong of [[], ['gen'], ['chung', 'gen']]) { try { let t = h; for (const d of duong) t = await t.getDirectoryHandle(d); await t.getDirectoryHandle('cho-gen'); return t; } catch { /* thử đường kế */ } }
  if (h.name === 'gen') return h;                        // thư mục gen chưa có hàng chờ: vẫn nhận
  for (const duong of [['chung', 'gen'], ['gen']]) { try { let t = h; for (const d of duong) t = await t.getDirectoryHandle(d); return t; } catch { /* thử đường kế */ } }
  return null;
}

async function docMotGoc(g) {
  let cho;
  try { cho = await g.h.getDirectoryHandle('cho-gen'); } catch { return []; }
  const viec = [];
  for await (const [, h] of cho.entries()) {
    if (h.kind !== 'directory' || !(await coFile(h, 'viec.json'))) continue;
    try { const v = JSON.parse(await docChu(h, 'viec.json')); viec.push({g, v, h, xong: await coFile(g.h, tenAnh(v)), bo: await coFile(h, 'da-bo.txt')}); } catch { /* việc hỏng: bỏ qua */ }
  }
  return viec.sort((a, b) => (a.xong - b.xong) || a.v.ten.localeCompare(b.v.ten));
}

// Mỗi thư mục gen là một TAB ngang; chỉ hiện việc của tab đang chọn. Tab đang chọn nhớ theo tên thư mục (localStorage).
let tabDang = localStorage.getItem('flowgen_tab') || '';
function chonTab(ten) {
  tabDang = ten; localStorage.setItem('flowgen_tab', ten);
  for (const t of $('tabs').children) { const on = t.dataset.ten === ten; t.classList.toggle('dang', on); t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; }
  for (const p of $('ds').children) p.hidden = p.dataset.ten !== ten;
}
$('tabs').addEventListener('keydown', (e) => {   // mũi tên trái phải chuyển tab
  const ds = [...$('tabs').children], i = ds.findIndex((t) => t.dataset.ten === tabDang), buoc = {ArrowLeft: -1, ArrowRight: 1}[e.key];
  if (!buoc || i < 0) return; e.preventDefault(); const t = ds[(i + buoc + ds.length) % ds.length]; chonTab(t.dataset.ten); t.focus();
});

// Đổi tên tab: chỉ đổi nhãn trong extension (thư mục trên máy giữ nguyên). Tên không trùng tab khác.
async function doiTen(g) {
  const moi = (prompt('Tên mới cho tab "' + g.ten + '":', g.ten) || '').trim();
  if (!moi || moi === g.ten) return;
  if (cacGoc.some((x) => x !== g && x.ten === moi)) { bao(`Đã có tab tên "${moi}": chọn tên khác.`, 'loi'); return; }
  const dangMo = tabDang === g.ten; g.ten = moi; if (dangMo) chonTab(moi);
  await docHangCho();
  try { await nho(); bao(`Đã đổi tên tab thành "${moi}".`, 'xong'); } catch (e) { bao('Đã đổi tên nhưng chưa lưu được (' + (e.message || e) + '): mở lại bảng sẽ về tên cũ.', 'loi'); }
}

async function docHangCho() {
  $('ds').textContent = ''; $('tabs').textContent = '';
  if (!cacGoc.length) { bao('Chưa có thư mục gen nào: bấm "Thêm folder".'); return; }
  if (!cacGoc.some((g) => g.ten === tabDang)) tabDang = cacGoc[0].ten;
  // Dựng đủ hàng tab trước, rồi mới đọc từng thư mục (số việc chờ điền vào tab khi đọc xong).
  const cacNgan = cacGoc.map((g) => {
    const tab = document.createElement('button'); tab.className = 'tab'; tab.dataset.ten = g.ten; tab.setAttribute('role', 'tab'); tab.title = 'Thư mục gen ' + g.ten;
    const ten = document.createElement('span'); ten.textContent = g.ten;
    const so = document.createElement('span'); so.className = 'so';
    tab.append(ten, so); tab.onclick = () => chonTab(g.ten); tab.ondblclick = () => doiTen(g); tab.title += ' (bấm đúp để đổi tên)'; $('tabs').append(tab);
    const ngan = document.createElement('div'); ngan.dataset.ten = g.ten; ngan.setAttribute('role', 'tabpanel'); $('ds').append(ngan);
    return {g, so, ngan};
  });
  chonTab(tabDang);
  let tongCho = 0, tongCo = 0, tongBo = 0;
  for (const {g, so, ngan} of cacNgan) {
    const dau = document.createElement('div'); dau.className = 'goc'; ngan.append(dau);
    const dem = document.createElement('span'); dem.className = 'mo'; dau.append(dem);
    const sua = document.createElement('button'); sua.textContent = 'Đổi tên'; sua.title = 'Đổi tên tab (chỉ đổi nhãn trong extension, không đổi tên thư mục trên máy)'; sua.onclick = () => doiTen(g);
    const go = document.createElement('button'); go.textContent = 'Bỏ thư mục'; go.title = 'Chỉ bỏ khỏi danh sách của extension, không xoá gì trên máy';
    go.onclick = async () => { if (!confirm(`Bỏ thư mục "${g.ten}" khỏi danh sách? (Không xoá file nào.)`)) return; cacGoc = cacGoc.filter((x) => x !== g); await nho(); await docHangCho(); };
    if (!(await coQuyenSan(g))) {
      dem.textContent = 'Chưa có quyền đọc thư mục này.'; so.textContent = '!'; so.title = 'Chưa có quyền';
      const xin = document.createElement('button'); xin.className = 'chinh'; xin.textContent = 'Cho phép';
      xin.onclick = async () => { if (await xinQuyen(g)) await docHangCho(); else bao(`Chưa được quyền với "${g.ten}": bấm "Cho phép" khi Chrome hỏi.`, 'loi'); };
      dau.append(xin, sua, go); continue;
    }
    dau.append(sua, go);
    const viec = await docMotGoc(g);
    const con = viec.filter((x) => !x.bo), daBo = viec.filter((x) => x.bo);
    const cho = con.filter((x) => !x.xong).length, co = con.length - cho;
    tongCho += cho; tongCo += co; tongBo += daBo.length;
    dem.textContent = viec.length ? `${cho} chờ gen, ${co} đã có ảnh` + (daBo.length ? `, ${daBo.length} đã bỏ` : '') : 'Hàng chờ trống';
    so.textContent = cho ? String(cho) : con.length ? '✓' : ''; so.className = 'so ' + (cho ? 'cho' : 'het'); so.title = cho ? `${cho} việc chờ gen` : 'Không còn việc chờ gen';
    const nhom = document.createElement('div'); ngan.append(nhom);
    for (const x of con) veViec(x, nhom);
    if (daBo.length) { const n = document.createElement('button'); n.textContent = `Hiện ${daBo.length} việc đã bỏ`; n.style.marginTop = '6px'; n.onclick = () => { n.remove(); for (const x of daBo) veViec(x, nhom); }; nhom.append(n); }
  }
  bao(`${cacGoc.length} thư mục gen: ${tongCho} việc chờ gen, ${tongCo} việc đã có ảnh` + (tongBo ? `, ${tongBo} việc đã bỏ.` : '.'));
}

function veViec({g, v, h, xong, bo}, noi) {
  const o = document.createElement('div'); o.className = 'viec ' + (bo ? 'bo' : xong ? 'co' : 'chua');
  const nhan = document.createElement('span'); nhan.className = 'nhan'; nhan.textContent = bo ? 'ĐÃ BỎ' : xong ? 'ĐÃ CÓ ẢNH' : 'CHƯA CÓ ẢNH'; o.append(nhan);
  const tieu = document.createElement('h2'); tieu.textContent = v.ten; o.append(tieu);
  const mo = document.createElement('div'); mo.className = 'mo';
  mo.textContent = `${v.loai === 'canh' ? 'tranh bối cảnh mẫu' : 'tấm đồ nền hồng'} · ${v.anh_mau.length} ảnh mẫu · lưu vào ${g.ten}/${tenAnh(v)}`; o.append(mo);
  const anh = document.createElement('div'); anh.className = 'anh'; o.append(anh);
  (async () => {
    for (const [k, t] of v.anh_mau.entries()) {
      const f = await (await h.getFileHandle(t)).getFile(); const b = document.createElement('button'); b.className = 'mau'; b.title = 'Bấm để chép ảnh mẫu này, rồi dán vào trang gen (Cmd+V)';
      const i = document.createElement('img'); i.src = URL.createObjectURL(f); b.append(i);
      b.onclick = async () => {
        try { await navigator.clipboard.write([new ClipboardItem({'image/png': await thanhPNG(f)})]); anh.querySelectorAll('.mau').forEach((x) => x.classList.remove('vua')); b.classList.add('vua'); bao(`Đã chép ảnh mẫu ${k + 1}/${v.anh_mau.length} của "${v.ten}". Sang trang gen bấm Cmd+V để dán.`, 'xong'); }
        catch (e) { bao('Không chép được ảnh (' + (e.message || e) + '). Dùng "Mở thư mục việc" rồi lấy ảnh trong Finder.', 'loi'); }
      };
      anh.append(b);
    }
    if (xong) { try { const f = await (await g.h.getFileHandle(tenAnh(v))).getFile(); const i = document.createElement('img'); i.src = URL.createObjectURL(f); i.className = 'kq'; i.title = 'Ảnh đã lưu: ' + g.ten + '/' + tenAnh(v); anh.append(i); } catch { /* chưa có quyền đọc */ } }
  })();
  const hang = document.createElement('div'); hang.className = 'hang';
  const nut = (chu, lop, lam) => { const b = document.createElement('button'); b.textContent = chu; if (lop) b.className = lop; b.onclick = async () => { try { if (!(await xinQuyen(g))) { bao(`Chưa được quyền với "${g.ten}".`, 'loi'); return; } await lam(b); } catch (e) { bao('Lỗi: ' + (e.message || e), 'loi'); } }; hang.append(b); return b; };
  nut('Chép lời tả', 'chinh', async () => { await navigator.clipboard.writeText(await docChu(h, 'loi-ta.txt')); bao(`Đã chép lời tả của "${v.ten}". Sang trang gen bấm Cmd+V. Ảnh mẫu: bấm từng hình ở trên để chép, rồi dán.`, 'xong'); });
  nut('Lưu ảnh đã tải về', 'chinh', async () => { await luuAnh(g, v); });
  nut(xong ? 'Mở thư mục ảnh' : 'Mở thư mục việc', '', async () => {
    let r;
    try { r = await chrome.runtime.sendNativeMessage('com.cutout3d.mo_thu_muc', xong ? {ten: tenAnh(v), goc: g.ten} : {viec: h.name, goc: g.ten}); }
    catch (e) { bao('Chưa cài cầu nối mở thư mục. Chạy MỘT lần trong Terminal (ở thư mục cutout3d):\n  bash flow-gen/cai-may.sh ' + chrome.runtime.id + ' [đường dẫn các thư mục gen khác…]\nrồi bấm lại nút này.', 'loi'); return; }
    bao(r && r.ok ? 'Đã mở ' + r.thu_muc + (r.chon ? ' (chọn sẵn ' + r.chon + ')' : '') + '.' : 'Không mở được thư mục: ' + ((r && r.loi) || 'không rõ'), r && r.ok ? '' : 'loi');
  });
  if (bo) nut('Khôi phục', '', async () => { await h.removeEntry('da-bo.txt'); bao('Đã khôi phục việc ' + v.ten + '.'); await docHangCho(); });
  else nut('Bỏ việc này', '', async () => {
    if (!confirm(`Bỏ việc "${v.ten}"? Việc sẽ ẩn khỏi hàng chờ; phiên xem hàng chờ sẽ thấy nó ghi "đã bỏ". Khôi phục lại được.`)) return;
    const w = await (await h.getFileHandle('da-bo.txt', {create: true})).createWritable(); await w.write('Daniel bỏ việc này trong extension flow-gen, ' + new Date().toLocaleString('vi-VN') + '\n'); await w.close();
    bao('Đã bỏ việc ' + v.ten + '.'); await docHangCho();
  });
  if (!bo) nhanTha(o, g, v, xong);
  o.append(hang); noi.append(o);
}

const laAnh = (f) => /^image\//.test(f.type) || /\.(png|jpe?g|webp)$/i.test(f.name);
// Ghi vào thư mục gen CỦA VIỆC (g), tạo thư mục con nếu luu_vao có.
async function ghiAnh(g, v, f) {
  const phan = tenAnh(v).split('/').filter(Boolean); let t = g.h;
  for (const d of phan.slice(0, -1)) t = await t.getDirectoryHandle(d, {create: true});
  const w = await (await t.getFileHandle(phan.at(-1), {create: true})).createWritable(); await w.write(await thanhPNG(f)); await w.close();
  bao(`Đã lưu ${f.name} thành ${g.ten}/${tenAnh(v)}. Báo phiên là ảnh của "${v.ten}" đã có.`, 'xong'); await docHangCho();
}
async function luuAnh(g, v) {
  const [fh] = await showOpenFilePicker({types: [{description: 'Ảnh', accept: {'image/*': ['.png', '.jpg', '.jpeg', '.webp']}}]});
  await ghiAnh(g, v, await fh.getFile());
}
// Thả ảnh (kéo từ danh sách tải về của Chrome, hoặc từ Finder) lên ô của một việc: lưu thành ảnh của việc đó.
function nhanTha(o, g, v, xong) {
  let dem = 0;
  const coTep = (e) => [...(e.dataTransfer?.types || [])].includes('Files');
  o.addEventListener('dragenter', (e) => { if (!coTep(e)) return; e.preventDefault(); dem++; o.classList.add('tha'); });
  o.addEventListener('dragover', (e) => { if (!coTep(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; });
  o.addEventListener('dragleave', () => { dem = Math.max(0, dem - 1); if (!dem) o.classList.remove('tha'); });
  o.addEventListener('drop', async (e) => {
    e.preventDefault(); e.stopPropagation(); dem = 0; o.classList.remove('tha');
    try {
      const tep = [...e.dataTransfer.files].filter(laAnh);
      if (!tep.length) { bao('Thứ vừa thả không phải file ảnh. Kéo ảnh từ danh sách tải về của Chrome (hoặc từ Finder), không kéo thẳng từ trang gen.', 'loi'); return; }
      if (tep.length > 1) { bao('Mỗi việc chỉ nhận một ảnh: thả từng ảnh lên đúng ô của việc đó.', 'loi'); return; }
      if (!(await coQuyenSan(g))) { bao(`Chưa có quyền ghi vào "${g.ten}": bấm "Cho phép" trong tab của thư mục, rồi thả lại ảnh.`, 'loi'); return; }
      if (xong && !confirm(`Việc "${v.ten}" đã có ảnh. Thay bằng ${tep[0].name}?`)) return;
      await ghiAnh(g, v, tep[0]);
    } catch (err) { bao('Lỗi khi lưu ảnh thả vào: ' + (err.message || err), 'loi'); }
  });
}
// Thả trượt ra ngoài ô: không để Chrome mở ảnh đè lên bảng.
for (const k of ['dragover', 'drop']) document.addEventListener(k, (e) => e.preventDefault());

$('chon').onclick = async () => {
  try {
    const h = await showDirectoryPicker({mode: 'readwrite'}), gen = await timGen(h);
    if (!gen) { bao('Không thấy thư mục gen trong "' + h.name + '". Chọn thẳng thư mục gen (có cho-gen bên trong), hoặc thư mục dự án chứa nó.', 'loi'); return; }
    for (const g of cacGoc) if (await g.h.isSameEntry(gen)) { bao(`Thư mục này đã có trong danh sách ("${g.ten}").`); return; }
    let ten = h.name === 'gen' ? (prompt('Đặt tên cho thư mục gen này (thường là tên dự án):', 'gen') || 'gen').trim() : h.name;
    if (cacGoc.some((g) => g.ten === ten)) ten += ' ' + (cacGoc.length + 1);
    cacGoc.push({h: gen, ten}); await nho(); await docHangCho();
  } catch (e) { if (e.name !== 'AbortError') bao('Lỗi: ' + e.message, 'loi'); }
};
$('tai').onclick = async () => { for (const g of cacGoc) await xinQuyen(g); await docHangCho(); };
(async () => {
  cacGoc = (await docKho('cac_goc')) || [];
  if (!cacGoc.length) { const cu = await docKho('goc'); if (cu) { cacGoc = [{h: cu, ten: 'cutout3d'}]; await nho(); } }   // bản cũ chỉ nhớ một thư mục
  if (cacGoc.length) bao(`Đã nhớ ${cacGoc.length} thư mục gen (${cacGoc.map((g) => g.ten).join(', ')}). Bấm "Đọc lại" để mở hàng chờ.`);
  else bao('Chưa có thư mục gen nào: bấm "Thêm folder".');
})();
