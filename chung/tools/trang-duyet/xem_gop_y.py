#!/usr/bin/env python3
"""Góp ý của Daniel trên trang duyệt, cho phiên dựng.

  xem_gop_y.py --kenh <k> --tap <t>                 in các góp ý còn mở (nhóm theo file)
  xem_gop_y.py … --cat <thư mục ra>                 cắt vùng khoanh trên ảnh ra file nhỏ (cần Pillow)
  xem_gop_y.py … --da-sua <id> [--anh-sau <ảnh>]    ghi góp ý đó là đã sửa, kèm ảnh SAU (trang hiện TRƯỚC / SAU)
  xem_gop_y.py … --loi-duyet                        in các lời duyệt Daniel ghi trên trang (nguyên văn, để ghi buoc.py)
Chỉ Daniel đổi một góp ý sang 'xong' (bấm trên trang).
"""
import argparse, json, os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]


def doc(f):
    return [json.loads(l) for l in f.read_text(encoding="utf-8").splitlines() if l.strip()] if f.exists() else []


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--kenh", default=os.environ.get("KENH")); ap.add_argument("--tap", default=os.environ.get("TAP")); ap.add_argument("--thu-muc")
    ap.add_argument("--tat-ca", action="store_true", help="cả góp ý đã sửa/xong")
    ap.add_argument("--cat", help="thư mục ra: cắt vùng khoanh trên ảnh (cần Pillow)")
    ap.add_argument("--da-sua", help="id góp ý vừa sửa xong")
    ap.add_argument("--anh-sau", help="ảnh SAU khi sửa (đường dẫn tính từ gốc cutout3d, hoặc tuyệt đối)")
    ap.add_argument("--loi-duyet", action="store_true")
    a = ap.parse_args()
    tap = Path(a.thu_muc).resolve() if a.thu_muc else ROOT / "kenh" / (a.kenh or "") / "tap" / (a.tap or "")
    f = tap / "duyet" / "gop-y.jsonl"
    if a.loi_duyet:
        for r in doc(tap / "duyet" / "loi-duyet.jsonl"):
            print("%s | cổng %s%s | \"%s\"" % (r.get("luc"), r.get("cong"), " lô " + r["lo"] if r.get("lo") else "", r.get("loi", "")))
        return
    rows = doc(f)
    if a.da_sua:
        hit = [r for r in rows if r.get("id") == a.da_sua]
        if not hit:
            raise SystemExit("Không thấy góp ý %s" % a.da_sua)
        if a.anh_sau:
            p = Path(a.anh_sau)
            p = (p if p.is_absolute() else ROOT / p).resolve()
            if not p.is_file():
                raise SystemExit("Không thấy ảnh SAU: %s" % p)
            hit[0]["anh_sau"] = p.relative_to(ROOT).as_posix()
        hit[0]["trang_thai"] = "da-sua"
        tmp = f.with_name(f.name + ".tmp")
        tmp.write_text("".join(json.dumps(r, ensure_ascii=False) + "\n" for r in rows), encoding="utf-8")
        os.replace(tmp, f)
        print("Đã ghi %s: đã sửa%s. Daniel bấm 'xong' trên trang." % (a.da_sua, ", ảnh SAU " + hit[0]["anh_sau"] if a.anh_sau else ""))
        return
    if not rows:
        print("Chưa có góp ý (%s)." % f); return
    if not a.tat_ca:
        rows = [r for r in rows if r.get("trang_thai", "mo") == "mo"]
    Image = None
    if a.cat:
        try:
            from PIL import Image
        except ImportError:
            print("(Không có Pillow: bỏ qua --cat, không cắt ảnh.)")
    by = {}
    for r in rows:
        by.setdefault(r["file"], []).append(r)
    print("%d góp ý %s" % (len(rows), "" if a.tat_ca else "còn mở"))
    for fl, rs in by.items():
        print("\n== %s" % fl)
        for r in rs:
            w = []
            if r.get("dong") is not None: w.append("dòng %s" % r["dong"])
            if r.get("o_dau"): w.append("ô đầu \"%s\"" % r["o_dau"])
            if r.get("khung") is not None: w.append("khung %s (%.2fs)" % (r["khung"], r.get("giay", 0)))
            if r.get("cum_tu"): w.append("cụm từ \"%s\"" % r["cum_tu"])
            v = r.get("vung")
            if v: w.append("vùng x=%s%% y=%s%% rộng=%s%% cao=%s%%" % (v["x"], v["y"], v["w"], v["h"]))
            print("- [%s] %s%s | %s | phạm vi: %s" % (r["id"], r["man"], "" if r.get("trang_thai", "mo") == "mo" else " (" + r["trang_thai"] + ")", "; ".join(w) or "-", r.get("pham_vi", "chi-canh-nay")))
            print("    %s" % r["loi"].replace("\n", "\n    "))
            if r.get("anh_sau"): print("    ảnh SAU: %s" % r["anh_sau"])
            if Image and v and r["man"] in ("anh", "do"):
                src = ROOT / r["file"]
                if src.exists():
                    im = Image.open(src); W, H = im.size
                    box = (int(W*v["x"]/100), int(H*v["y"]/100), int(W*(v["x"]+v["w"])/100), int(H*(v["y"]+v["h"])/100))
                    out = Path(a.cat); out.mkdir(parents=True, exist_ok=True)
                    o = out / ("%s.png" % r["id"]); im.crop(box).save(o); print("    cắt: %s" % o)


if __name__ == "__main__":
    main()
