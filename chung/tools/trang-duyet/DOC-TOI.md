# Trang duyệt (đọc tôi)

Công cụ web cục bộ để Daniel đọc kế hoạch đạo diễn, xem ảnh/video, khoanh vùng nêu lỗi, ghi lời duyệt. Chỉ thư viện chuẩn Python 3 và HTML/JS thuần; chỉ nghe 127.0.0.1.

## Chạy
    python3 chung/tools/trang-duyet/chay.py --kenh <kênh> --tap <tập> [--cong 8791] [--fps 24] [--anh <thư mục>]... [--video <thư mục>]...
    python3 chung/tools/trang-duyet/chay.py --thu-muc <thư mục bất kỳ trong cutout3d> ...
Mở địa chỉ in ra. Mặc định ảnh ở `<tập>/duyet/anh/`, đồ vật (tab Đồ vật: tấm TRANH MẪU | MÓN DỰNG của lượt `lam_do`, phiếu P1204-02) ở `<tập>/duyet/do-vat/` (thêm thư mục bằng `--do`), video ở `<tập>/duyet/video/`; mốc tiếng ở `<tập>/voice/ch-NN.timing.json`. Trang chỉ ghi vào `<tập>/duyet/`.

## Phím tắt
- Video: cách = phát/dừng; `,` `.` = lùi/tiến một khung; trái/phải = 1 giây. Kéo chuột trên hình = khoanh vùng (tự dừng).
- Ảnh: trái/phải = đổi ảnh; Esc = về lưới. Kéo chuột = khoanh vùng.
- Mọi ô gõ góp ý: Ctrl/Cmd+Enter = lưu.

## Dữ liệu
`<tập>/duyet/gop-y.jsonl`, mỗi dòng một JSON: `id`, `luc`, `man` (ke-hoach|anh|video), `file` (tương đối theo gốc cutout3d), `dong`+`o_dau` (kế hoạch), `khung`+`giay`+`cum_tu` (video), `vung` {x,y,w,h} theo % khung hình, `loi` (nguyên văn), `pham_vi` (chi-canh-nay|thanh-luat), `trang_thai` (mo|da-sua|xong), `anh_sau` (phiên dựng điền; có thì trang hiện TRƯỚC / SAU cạnh nhau).
Phiên dựng sửa xong thì đổi `trang_thai` sang `da-sua` và điền `anh_sau` (sửa thẳng file jsonl, hoặc để Daniel chỉnh trong trang).
Lời duyệt cổng: `<tập>/duyet/loi-duyet.jsonl` (`luc`, `cong`, `lo`, `loi`). Trang không chạy lệnh nào của dự án (`buoc.py dat ... --duyet` do phiên chính chạy).

## Cho phiên dựng đọc góp ý
    python3 chung/tools/trang-duyet/xem_gop_y.py --kenh <kênh> --tap <tập> [--tat-ca] [--cat <thư mục ra>]
In góp ý còn mở theo file (kèm dòng/khung/cụm từ/vùng/lời). `--cat` cắt vùng khoanh trên ảnh ra file nhỏ nếu có Pillow.
