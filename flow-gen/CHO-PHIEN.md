# Cho phiên Claude: nhờ Daniel gen ảnh qua extension flow-gen

Daniel gen ảnh bằng tay trên web (Flow), dùng extension trong thư mục này. Extension đọc hàng chờ `cho-gen/` của từng thư mục gen (mỗi dự án một thư mục), rồi lưu ảnh tải về vào đúng thư mục gen của việc đó. Phiên KHÔNG gọi trang web và KHÔNG gen thay Daniel. Phiên chỉ xếp việc vào hàng chờ, báo tên việc, rồi đọc ảnh khi Daniel làm xong.

## Một việc gồm những gì
Thư mục `<gen>/cho-gen/<tên>/`:
- `loi-ta.txt`: lời tả đã soát, dán nguyên vào trang gen. Viết bằng tiếng Anh, dòng đầu nói khổ ảnh (ví dụ `Create ONE image, landscape 16:9.`).
- `mau-1.png`, `mau-2.jpg`…: ảnh mẫu theo thứ tự. Chỉ đính ảnh dạy kiểu vẽ, không đính chính thứ đang vẽ lại.
- `viec.json`: `{"ten": "<tên>", "loai": "mon" | "canh", "luu_vao": "gen/<tên>.png", "anh_mau": ["mau-1.png", …], "lap": "<giờ>"}`. `luu_vao` tính từ thư mục gen; tiền tố `gen/` được bỏ khi lưu.
- `da-bo.txt`: extension ghi khi Daniel bấm "Bỏ việc này". Việc đã bỏ thì không nhắc lại.

Ảnh Daniel gen xong nằm ở `<gen>/<tên>.png`.

## Xếp việc
- **cutout3d:** trong `chung/`, chạy `python3 tools/xep_gen.py <tên>.png gen/prompts/<tên>.txt <ảnh mẫu…>` hoặc `GEN_QUA=flow ./gen.sh …`. Lệnh soát lời tả trước khi xếp; luật nằm ở skill 2, mục "Nhờ Daniel gen trên web".
- **Dự án khác:** `python3 <cutout3d>/flow-gen/xep_viec.py --gen <thư mục gen của dự án> <tên> <file lời tả> [ảnh mẫu…] [--loai mon|canh]`. Lệnh này không soát lời tả, nên phiên tự soát trước. Thư mục gen chưa có trong extension thì nhắc Daniel một lần: bấm "Thêm thư mục gen" và chọn thư mục đó. Nếu Daniel dùng nút mở Finder, chạy thêm `bash flow-gen/cai-may.sh <mã extension> <thư mục gen>`.

## Sau khi xếp
1. Trong câu trả lời kế tiếp, báo Daniel TÊN các việc đang chờ (và thư mục gen nếu không phải cutout3d), gom vào MỘT tin. Không dán lời tả, không gửi ảnh mẫu vào chat, vì chúng đã nằm trong hàng chờ.
2. Trong lúc chờ, làm phần việc không cần các ảnh đó. Không vẽ thay bằng code, không bỏ món.
3. Khi Daniel báo xong, xem hàng chờ: `python3 tools/xep_gen.py --xem` (cutout3d) hoặc `python3 flow-gen/xep_viec.py --gen <thư mục gen> --xem`. Có ảnh thì làm tiếp như thường.

## Không làm
- Không sửa code extension trong lúc làm một tập. Muốn đổi extension thì báo Daniel.
- Không xếp lại một việc đang có ảnh mà Daniel chưa bảo; xếp lại sẽ xoá thư mục việc cũ, còn ảnh đã lưu vẫn giữ.
