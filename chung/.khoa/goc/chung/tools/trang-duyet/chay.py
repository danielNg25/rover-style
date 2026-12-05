#!/usr/bin/env python3
"""Trang duyệt cutout3d: máy chủ cục bộ (127.0.0.1), chỉ thư viện chuẩn.

Chạy (đứng ở đâu cũng được):
  python3 chung/tools/trang-duyet/chay.py --kenh <kênh> --tap <tập> [--anh <thư mục>]... [--do <thư mục>]... [--video <thư mục>]...
Tab Đồ vật đọc ảnh ở kenh/<kênh>/tap/<tập>/duyet/do-vat/ (tấm TRANH MẪU | MÓN DỰNG của lượt lam_do, phiếu P1204-02).
Góp ý ghi vào kenh/<kênh>/tap/<tập>/duyet/gop-y.jsonl; lời duyệt vào duyet/loi-duyet.jsonl.
Phiên dựng đọc góp ý: python3 chung/tools/trang-duyet/xem_gop_y.py --kenh <kênh> --tap <tập>
"""
import argparse, json, mimetypes, os, re, shutil, sys, threading, time, urllib.parse, uuid
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]  # .../cutout3d
LOCK = threading.Lock()
CFG = {}
MAN = {"ke-hoach", "anh", "video", "do"}
TRANG_THAI = {"mo", "da-sua", "xong"}
CONG = {"danh-sach", "boi-canh", "bang-phan-canh", "dien", "ghep"}
mimetypes.add_type("video/mp4", ".mp4")


def rel(p):
    return Path(p).resolve().relative_to(ROOT).as_posix()


def safe(relpath):
    """Đường dẫn tương đối theo gốc cutout3d -> Path tuyệt đối, hoặc None nếu thoát ra ngoài."""
    if not relpath or "\x00" in relpath:
        return None
    p = (ROOT / relpath.lstrip("/")).resolve()
    try:
        p.relative_to(ROOT)
    except ValueError:
        return None
    if "ref" in p.relative_to(ROOT).parts:
        return None
    return p


def resolve_dir(s):
    p = Path(s)
    if not p.is_absolute():
        c = Path.cwd() / p
        p = c if c.exists() else ROOT / p
    p = p.resolve()
    p.relative_to(ROOT)  # lỗi nếu ngoài gốc
    return p


def list_ext(dirs, exts):
    out, seen = [], set()
    for d in dirs:
        if not d.is_dir():
            continue
        for f in sorted(d.rglob("*")):
            if f.suffix.lower() in exts and f.is_file() and f not in seen and "ref" not in f.parts:
                seen.add(f)
                out.append({"path": rel(f), "name": f.name, "dir": rel(d), "size": f.stat().st_size, "mtime": f.stat().st_mtime})
    return out


def list_md(tap):
    pats = ["*-danh-sach-canh*.md", "bang-dao-dien*.md", "bang-boi-canh*.md", "danh-sach-canh*.md"]
    out, seen = [], set()
    for pat in pats:
        for f in sorted(tap.rglob(pat)):
            if f.is_file() and f not in seen and "duyet" not in f.relative_to(tap).parts and "node_modules" not in f.parts:
                seen.add(f)
                out.append({"path": rel(f), "name": f.relative_to(tap).as_posix()})
    return out


def read_jsonl(p):
    if not p.exists():
        return []
    rows = []
    for ln in p.read_text(encoding="utf-8").splitlines():
        ln = ln.strip()
        if ln:
            try:
                rows.append(json.loads(ln))
            except ValueError:
                pass
    return rows


def write_jsonl(p, rows):
    p.parent.mkdir(parents=True, exist_ok=True)
    tmp = p.with_name(p.name + ".tmp")
    tmp.write_text("".join(json.dumps(r, ensure_ascii=False) + "\n" for r in rows), encoding="utf-8")
    os.replace(tmp, p)


def append_jsonl(p, row):
    p.parent.mkdir(parents=True, exist_ok=True)
    with open(p, "a", encoding="utf-8") as f:
        f.write(json.dumps(row, ensure_ascii=False) + "\n")


def now():
    return time.strftime("%Y-%m-%dT%H:%M:%S%z")


def clean_vung(v):
    if not isinstance(v, dict):
        return None
    try:
        x, y, w, h = (max(0.0, min(100.0, float(v[k]))) for k in "xywh")
    except (KeyError, TypeError, ValueError):
        return None
    return {"x": round(x, 2), "y": round(y, 2), "w": round(w, 2), "h": round(h, 2)}


FIELDS = ["man", "file", "dong", "o_dau", "khung", "giay", "cum_tu", "vung", "loi", "pham_vi", "trang_thai", "anh_sau"]


def make_gopy(d):
    man = d.get("man")
    if man not in MAN:
        raise ValueError("man không hợp lệ")
    if safe(d.get("file", "")) is None:
        raise ValueError("file ngoài gốc")
    r = {"id": "g" + uuid.uuid4().hex[:8], "luc": now()}
    for k in FIELDS:
        if k in d and d[k] is not None:
            r[k] = d[k]
    r["vung"] = clean_vung(d.get("vung")) if d.get("vung") else None
    if r["vung"] is None:
        r.pop("vung")
    r.setdefault("pham_vi", "chi-canh-nay")
    r.setdefault("trang_thai", "mo")
    r["loi"] = str(d.get("loi", ""))
    if r["pham_vi"] not in ("chi-canh-nay", "thanh-luat"):
        raise ValueError("pham_vi")
    if r["trang_thai"] not in TRANG_THAI:
        raise ValueError("trang_thai")
    return r


def chup_truoc(r):
    """Chụp lại ảnh đang bị góp ý (duyet/truoc/<id>.<đuôi>) để TRƯỚC còn nguyên khi ảnh bị dựng đè cùng tên (Daniel 05/12/2026)."""
    if r.get("man") not in ("anh", "do"):
        return
    src = safe(r.get("file", ""))
    if src is None or not src.is_file():
        return
    dst = CFG["tap"] / "duyet" / "truoc" / (r["id"] + src.suffix)
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)
    r["anh_truoc"] = rel(dst)


class H(BaseHTTPRequestHandler):
    server_version = "TrangDuyet/1"

    def log_message(self, *a):
        pass

    def send_json(self, obj, code=200):
        b = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(b)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(b)

    def err(self, code, msg):
        self.send_json({"loi": msg}, code)

    def body(self):
        n = int(self.headers.get("Content-Length") or 0)
        if n > 5_000_000:
            raise ValueError("quá lớn")
        return json.loads(self.rfile.read(n) or b"{}")

    def send_file(self, p, head=False):
        if not p or not p.is_file():
            return self.err(404, "không thấy file")
        size = p.stat().st_size
        ctype = mimetypes.guess_type(str(p))[0] or "application/octet-stream"
        if p.suffix == ".md":
            ctype = "text/plain; charset=utf-8"
        start, end, code = 0, size - 1, 200
        rg = self.headers.get("Range")
        if rg:
            m = re.match(r"bytes=(\d*)-(\d*)$", rg.strip())
            if not m or (not m.group(1) and not m.group(2)):
                self.send_response(416)
                self.send_header("Content-Range", "bytes */%d" % size)
                self.end_headers()
                return
            if m.group(1):
                start = int(m.group(1))
                if m.group(2):
                    end = min(int(m.group(2)), size - 1)
            else:
                start = max(0, size - int(m.group(2)))
            if start >= size or start > end:
                self.send_response(416)
                self.send_header("Content-Range", "bytes */%d" % size)
                self.end_headers()
                return
            code = 206
        n = end - start + 1
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(n))
        if code == 206:
            self.send_header("Content-Range", "bytes %d-%d/%d" % (start, end, size))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        if head:
            return
        try:
            with open(p, "rb") as f:
                f.seek(start)
                left = n
                while left > 0:
                    chunk = f.read(min(1 << 20, left))
                    if not chunk:
                        break
                    self.wfile.write(chunk)
                    left -= len(chunk)
        except (BrokenPipeError, ConnectionResetError):
            pass

    def do_HEAD(self):
        self.do_GET(head=True)

    def do_GET(self, head=False):
        u = urllib.parse.urlparse(self.path)
        path = urllib.parse.unquote(u.path)
        if path in ("/", "/index.html"):
            return self.send_file(HERE / "index.html", head)
        if path in ("/app.js", "/app.css"):
            return self.send_file(HERE / path[1:], head)
        if path.startswith("/f/"):
            return self.send_file(safe(path[3:]), head)
        if path == "/api/cfg":
            return self.send_json({
                "tap": rel(CFG["tap"]), "fps": CFG["fps"],
                "anh_dirs": [rel(d) for d in CFG["anh"]], "do_dirs": [rel(d) for d in CFG["do"]], "video_dirs": [rel(d) for d in CFG["video"]],
                "kenh": CFG.get("kenh"), "tap_ten": CFG.get("tap_ten")})
        if path == "/api/md":
            return self.send_json(list_md(CFG["tap"]))
        if path == "/api/anh":
            return self.send_json(list_ext(CFG["anh"], {".jpg", ".jpeg", ".png"}))
        if path == "/api/do":
            return self.send_json(list_ext(CFG["do"], {".jpg", ".jpeg", ".png"}))
        if path == "/api/video":
            return self.send_json(list_ext(CFG["video"], {".mp4"}))
        if path == "/api/timing":
            v = CFG["tap"] / "voice"
            return self.send_json([{"path": rel(f), "name": f.name} for f in sorted(v.glob("*.timing.json"))] if v.is_dir() else [])
        if path == "/api/gopy":
            with LOCK:
                return self.send_json(read_jsonl(CFG["gopy"]))
        if path == "/api/duyet":
            with LOCK:
                return self.send_json(read_jsonl(CFG["duyet"]))
        self.err(404, "không có")

    def do_POST(self):
        path = urllib.parse.unquote(urllib.parse.urlparse(self.path).path)
        try:
            d = self.body()
            if path == "/api/gopy":
                r = make_gopy(d)
                chup_truoc(r)
                with LOCK:
                    append_jsonl(CFG["gopy"], r)
                return self.send_json(r, 201)
            if path == "/api/duyet":
                if d.get("cong") not in CONG:
                    return self.err(400, "cổng không hợp lệ")
                r = {"luc": now(), "cong": d["cong"], "lo": str(d.get("lo", "")), "loi": str(d.get("loi", ""))}
                with LOCK:
                    append_jsonl(CFG["duyet"], r)
                return self.send_json(r, 201)
        except (ValueError, KeyError) as e:
            return self.err(400, str(e))
        self.err(404, "không có")

    def do_PUT(self):
        path = urllib.parse.unquote(urllib.parse.urlparse(self.path).path)
        m = re.match(r"/api/gopy/([\w]+)$", path)
        if not m:
            return self.err(404, "không có")
        try:
            d = self.body()
        except ValueError as e:
            return self.err(400, str(e))
        with LOCK:
            rows = read_jsonl(CFG["gopy"])
            for r in rows:
                if r.get("id") == m.group(1):
                    for k in ("loi", "pham_vi", "trang_thai", "anh_sau", "vung"):
                        if k in d:
                            if k == "pham_vi" and d[k] not in ("chi-canh-nay", "thanh-luat"):
                                return self.err(400, k)
                            if k == "trang_thai" and d[k] not in TRANG_THAI:
                                return self.err(400, k)
                            if k == "vung":
                                d[k] = clean_vung(d[k])
                            if k == "anh_sau" and d[k] and safe(d[k]) is None:
                                return self.err(400, k)
                            r[k] = d[k]
                    write_jsonl(CFG["gopy"], rows)
                    return self.send_json(r)
        self.err(404, "không thấy góp ý")

    def do_DELETE(self):
        path = urllib.parse.unquote(urllib.parse.urlparse(self.path).path)
        m = re.match(r"/api/gopy/([\w]+)$", path)
        if not m:
            return self.err(404, "không có")
        with LOCK:
            rows = read_jsonl(CFG["gopy"])
            n = [r for r in rows if r.get("id") != m.group(1)]
            if len(n) == len(rows):
                return self.err(404, "không thấy góp ý")
            write_jsonl(CFG["gopy"], n)
        self.send_json({"da_xoa": m.group(1)})


def main():
    ap = argparse.ArgumentParser(description="Trang duyệt cutout3d")
    ap.add_argument("--kenh", default=os.environ.get("KENH"))
    ap.add_argument("--tap", default=os.environ.get("TAP"))
    ap.add_argument("--thu-muc", help="trỏ thẳng vào một thư mục thay cho kenh/<kênh>/tap/<tập>")
    ap.add_argument("--cong", type=int, default=8791)
    ap.add_argument("--fps", type=float, default=24)
    ap.add_argument("--anh", action="append", default=[])
    ap.add_argument("--video", action="append", default=[])
    ap.add_argument("--do", action="append", default=[], help="thêm thư mục ảnh đồ vật (mặc định <tập>/duyet/do-vat)")
    a = ap.parse_args()
    if a.thu_muc:
        tap = resolve_dir(a.thu_muc)
    elif a.kenh and a.tap:
        tap = (ROOT / "kenh" / a.kenh / "tap" / a.tap).resolve()
        tap.relative_to(ROOT)
    else:
        ap.error("cần --kenh và --tap (hoặc biến KENH, TAP), hoặc --thu-muc")
    if not tap.is_dir():
        sys.exit("Không thấy thư mục tập: %s" % tap)
    anh = [tap / "duyet" / "anh"] + [resolve_dir(s) for s in a.anh]
    do = [tap / "duyet" / "do-vat"] + [resolve_dir(s) for s in a.do]
    video = [tap / "duyet" / "video"] + [resolve_dir(s) for s in a.video]
    CFG.update(tap=tap, fps=a.fps, anh=anh, do=do, video=video, kenh=a.kenh, tap_ten=a.tap or tap.name,
               gopy=tap / "duyet" / "gop-y.jsonl", duyet=tap / "duyet" / "loi-duyet.jsonl")
    try:
        srv = ThreadingHTTPServer(("127.0.0.1", a.cong), H)
    except OSError as e:
        sys.exit("Không mở được cổng %d (%s). Cổng đang có chương trình khác dùng thì thêm --cong <số khác>; "
                 "chạy trong sandbox thì phải chạy ngoài sandbox." % (a.cong, e))
    print("Trang duyệt: http://127.0.0.1:%d/   (tập: %s)" % (a.cong, rel(tap)))
    print("Góp ý ghi vào: %s   (Ctrl+C để tắt)" % rel(CFG["gopy"]))
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
