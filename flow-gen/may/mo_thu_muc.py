"""Cầu nối cho extension flow-gen: mở một thư mục gen trong Finder / Explorer, chọn sẵn một ảnh.
Chrome gọi chương trình này qua Native Messaging (tin nhắn JSON có 4 byte độ dài ở đầu).
Các thư mục gen được phép nằm trong may/cac-gen.txt (mỗi dòng một đường dẫn tuyệt đối, cai-may.sh ghi; file riêng từng máy).
Chỉ nhận TÊN FILE (đường tương đối trong một thư mục gen) hoặc TÊN một việc trong <gen>/cho-gen; không nhận đường dẫn ra ngoài, không chạy lệnh nào khác.
Tin nhắn: {ten | viec, goc: nhãn thư mục trong extension}. Thư mục gen nào có file/việc đó thì mở thư mục ấy (nhãn trùng tên thư mục hay thư mục cha thì ưu tiên)."""
import json, os, struct, subprocess, sys
from pathlib import Path

DS = Path(__file__).resolve().parent / 'cac-gen.txt'


def doc():
    n = sys.stdin.buffer.read(4)
    return json.loads(sys.stdin.buffer.read(struct.unpack('<I', n)[0]).decode('utf-8')) if len(n) == 4 else None


def tra(d):
    b = json.dumps(d, ensure_ascii=False).encode('utf-8'); sys.stdout.buffer.write(struct.pack('<I', len(b)) + b); sys.stdout.buffer.flush()


def cac_goc():
    ds = [Path(l.strip()).expanduser() for l in DS.read_text().splitlines() if l.strip() and not l.startswith('#')] if DS.exists() else []
    return [g for g in ds if g.is_dir()]


def trong(goc, ten):
    """Đường tương đối `ten` nằm trong `goc` (chặn ../)."""
    p = (goc / ten).resolve()
    return p if p.is_relative_to(goc.resolve()) else None


t = doc() or {}
ten = str(t.get('ten') or '').lstrip('/')
viec = os.path.basename(str(t.get('viec') or ''))
nhan = str(t.get('goc') or '')
goc_ds = sorted(cac_goc(), key=lambda g: nhan not in (g.name, g.parent.name, g.parent.parent.name))
mo, chon = None, None
for g in goc_ds:
    if viec and (g / 'cho-gen' / viec).is_dir(): mo = g / 'cho-gen' / viec; break
    f = trong(g, ten) if ten else None
    if f and f.is_file(): mo, chon = g, f; break
if mo is None and goc_ds and not (ten or viec): mo = goc_ds[0]
try:
    if mo is None: raise RuntimeError('không thấy trong các thư mục gen đã khai (' + str(DS) + '). Chạy lại cai-may.sh kèm đường dẫn thư mục gen.')
    if sys.platform == 'darwin': subprocess.run(['open', '-R', str(chon)] if chon else ['open', str(mo)], check=True)
    elif os.name == 'nt': subprocess.run(['explorer', '/select,', str(chon)] if chon else ['explorer', str(mo)])
    else: subprocess.run(['xdg-open', str(mo)], check=True)
    tra({'ok': True, 'thu_muc': str(mo), 'chon': chon.name if chon else ''})
except Exception as e:
    tra({'ok': False, 'loi': str(e)})
