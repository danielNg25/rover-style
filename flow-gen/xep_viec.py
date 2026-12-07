"""Xếp một việc gen ảnh vào hàng chờ của MỘT thư mục gen bất kỳ (dự án nào cũng dùng được), để Daniel gen trên web bằng extension flow-gen.
Ở cutout3d dùng chung/tools/xep_gen.py (có soát lời tả); công cụ này dành cho dự án khác.

  python3 xep_viec.py --gen <thư mục gen> <tên> <file lời tả> [ảnh mẫu …] [--loai mon|canh]
  python3 xep_viec.py --gen <thư mục gen> --xem

Tạo <gen>/cho-gen/<tên>/ gồm loi-ta.txt, mau-N.<đuôi>, viec.json. Ảnh Daniel gen xong nằm ở <gen>/<tên>.png.
"""
import argparse, json, shutil, sys, time
from pathlib import Path


def xem(gen):
    cho = gen / 'cho-gen'
    if not cho.is_dir(): print('Hàng chờ trống.'); return
    for d in sorted(cho.iterdir()):
        if not (d / 'viec.json').is_file(): continue
        v = json.loads((d / 'viec.json').read_text())
        anh = gen / v['luu_vao'].removeprefix('gen/')
        tt = 'Daniel đã bỏ' if (d / 'da-bo.txt').exists() else ('ĐÃ CÓ ẢNH ' + str(anh) if anh.is_file() else 'chờ gen')
        print(f"{v['ten']}: {tt}")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('--gen', required=True, type=Path); p.add_argument('--xem', action='store_true')
    p.add_argument('--loai', default='mon', choices=['mon', 'canh'])
    p.add_argument('ten', nargs='?'); p.add_argument('loi_ta', nargs='?', type=Path); p.add_argument('mau', nargs='*', type=Path)
    a = p.parse_args(); gen = a.gen.expanduser().resolve()
    if a.xem: return xem(gen)
    if not (a.ten and a.loi_ta): p.error('thiếu <tên> hoặc <file lời tả>')
    ten = Path(a.ten).stem
    if '/' in a.ten or ten.startswith('.'): p.error('tên chỉ là một tên file, không có đường dẫn')
    for f in [a.loi_ta, *a.mau]:
        if not f.is_file(): p.error(f'không có file {f}')
    d = gen / 'cho-gen' / ten
    if d.exists(): shutil.rmtree(d)
    d.mkdir(parents=True)
    shutil.copyfile(a.loi_ta, d / 'loi-ta.txt')
    anh_mau = []
    for i, f in enumerate(a.mau, 1):
        t = f'mau-{i}{f.suffix.lower()}'; shutil.copyfile(f, d / t); anh_mau.append(t)
    v = {'ten': ten, 'loai': a.loai, 'luu_vao': f'gen/{ten}.png', 'anh_mau': anh_mau, 'loi_ta_goc': str(a.loi_ta), 'lap': time.strftime('%Y-%m-%d %H:%M')}
    (d / 'viec.json').write_text(json.dumps(v, ensure_ascii=False, indent=1))
    print(f'Đã xếp việc "{ten}" vào {d}. Ảnh gen xong sẽ ở {gen / (ten + ".png")}.')


if __name__ == '__main__':
    sys.exit(main())
