#!/usr/bin/env python3
"""Đối chiếu BẢNG THIẾT KẾ của bối cảnh mới với ẢNH món và với CODE đã dựng (phiếu P1204-02, 04/12/2026).

Chuyện đã xảy ra (kyhuyen-1, 04/12): cả 12 bối cảnh bị Daniel loại. Nhà, xe, đống bê tông là ảnh gen đùn thành khối (KhoiDun),
chỗ thiếu ảnh bị lấp bằng hộp code trơn; mọi công cụ kiểm đều 0 lỗi nên agent báo xong. Daniel: "texture như cột, cục đá ta đâu
có dùng ảnh gen, chỉ ảnh mềm 2D mới dùng ảnh gen, còn lại phải dựng lại".

  python3 tools/doi_chieu_mon.py --tap <thư mục tập> --nhom <tên bối cảnh>                  TRƯỚC khi ghép
  python3 tools/doi_chieu_mon.py --tap <thư mục tập> --nhom <tên> --code <file.tsx> [...]    SAU khi ghép

Bảng món: <tập>/anh-mon.json  {"<nhóm>": {"<tên món đúng như bảng thiết kế>": ["<ảnh tính từ chung/public>" | "kho:<id>" | "code:<Component>", ...]}}
  - món PHẲNG và TẤM NỀN XA: ảnh gen hoặc ảnh kho; "kho:<id>" là món kho có trong src/catalog.
  - món KHỐI 3D và KHỐI TIỆN: "code:<Component>" (món đã làm ở lượt lam_do và Daniel đã duyệt) hoặc "kho:<id>"; KHÔNG ghi ảnh.
  - món "mặt lớn" (đất, sàn, tường, nước) để trống được: dựng bằng code.
LOI thieu-anh   món phẳng hay tấm nền chưa có ảnh: không ghép, không thay bằng hộp; tra kho lại hoặc gen bù.
LOI thieu-code  món khối chưa ghi code:<Component>, hoặc (sau khi ghép) code không dùng component đó.
LOI dan-anh     món khối ghi ảnh; hoặc code còn KhoiDun / KhoiTien (món cứng đùn từ ảnh gen).
LOI anh-mat     ảnh hay món kho ghi trong bảng không có.
LOI chua-dung   (sau khi ghép) món có ảnh mà code không dùng ảnh nào của món đó.
(Không bắt "hộp trơn bằng code": bối cảnh Cap đã duyệt cũng dựng nhà bằng hộp code có đủ viền, ván, cửa, nên bắt theo hộp sẽ báo nhầm.
 Hộp sơ sài hay không là việc của tab Đồ vật và agent rà.)
"""
import argparse, json, re, sys
from pathlib import Path

CHUNG = Path(__file__).resolve().parents[1]
PUB = CHUNG / 'public'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--tap', required=True); ap.add_argument('--nhom', required=True); ap.add_argument('--code', nargs='*', default=[])
    ap.add_argument('--bang', help='bảng món (mặc định <tập>/anh-mon.json)')
    ap.add_argument('--thiet-ke', help='trường chon đã duyệt (mặc định <tập>/chon-thiet-ke-boi-canh.json)')
    a = ap.parse_args()
    tap = Path(a.tap)
    tk = json.loads(Path(a.thiet_ke or tap / 'chon-thiet-ke-boi-canh.json').read_text())
    nhom = next((n for n in tk['nhom'] if n['ten'] == a.nhom), None)
    if not nhom: sys.exit('không thấy nhóm %s' % a.nhom)
    mon = nhom['thiet_ke']['mon']
    f_anh = Path(a.bang) if a.bang else tap / 'anh-mon.json'
    bang = json.loads(f_anh.read_text()).get(a.nhom, {}) if f_anh.exists() else {}
    catalog = (CHUNG / 'src/catalog/Catalog.tsx').read_text()
    loi = 0
    code = '\n'.join(Path(c).read_text() for c in a.code)
    consts = dict(re.findall(r"""(\w+)\s*=\s*['"]([^'"]+)['"]""", code))
    code_x = re.sub(r'\$\{(\w+)\}', lambda m: consts.get(m.group(1), m.group(0)), code)
    print('== %s: %d món trong bảng thiết kế' % (a.nhom, len(mon)))
    for m in mon:
        ten, loai = m['ten'], m.get('loai', '')
        anh = bang.get(ten, [])
        if loai.startswith('khối'):
            sai = [p for p in anh if not p.startswith('code:') and not p.startswith('kho:')]
            if sai: print('  LOI dan-anh    %s [%s]: món khối ghi ảnh %s; dựng bằng code (B, FacetLathe), ghi code:<Component>' % (ten, loai, ', '.join(sai))); loi += 1; continue
            if not anh: print('  LOI thieu-code %s [%s]: chưa ghi code:<Component>' % (ten, loai)); loi += 1; continue
            mat = [p for p in anh if p.startswith('kho:') and "'%s'" % p[4:] not in catalog]
            if mat: print('  LOI anh-mat    %s: không có món kho %s' % (ten, ', '.join(mat))); loi += 1; continue
            if a.code:
                vang = [p for p in anh if p.startswith('code:') and not re.search(r'\b%s\b' % re.escape(p[5:]), code)]
                if vang: print('  LOI thieu-code %s: code không dùng %s' % (ten, ', '.join(vang))); loi += 1; continue
            print('  ok   %-48s %s' % (ten, ', '.join(anh))); continue
        if not anh:
            if loai == 'mặt lớn':
                print('  ok   %-48s mặt lớn, dựng bằng code' % ten); continue
            print('  LOI thieu-anh  %s  [%s]' % (ten, loai)); loi += 1; continue
        co = []
        for p in anh:
            if p.startswith('kho:'):
                if "'%s'" % p[4:] not in catalog: print('  LOI anh-mat    %s: không có món kho %s' % (ten, p[4:])); loi += 1
                else: co.append(p)
            elif not (PUB / p).exists(): print('  LOI anh-mat    %s: %s' % (ten, p)); loi += 1
            else: co.append(p)
        if a.code and co:
            dung = [p for p in co if (p[4:] if p.startswith('kho:') else p.rsplit('.', 1)[0]) in code_x]
            if not dung: print('  LOI chua-dung  %s: code không dùng %s' % (ten, ', '.join(co))); loi += 1; continue
            print('  ok   %-48s dùng %s' % (ten, ', '.join(dung)))
        elif co:
            print('  ok   %-48s %s' % (ten, ', '.join(co)))
    for c in a.code:
        for i, l in enumerate(Path(c).read_text().splitlines(), 1):
            if re.search(r'<Khoi(Dun|Tien)\b', l): print('  LOI dan-anh    %s:%d khối đùn từ ảnh: %s' % (c, i, l.strip()[:90])); loi += 1
    print('%d LOI' % loi)
    sys.exit(1 if loi else 0)


if __name__ == '__main__':
    main()
