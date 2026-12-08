# Extension hàng chờ gen ảnh (bản 0.13, nhiều thư mục gen, mỗi thư mục một tab, đổi tên được)

Bảng bên cạnh trang gen, đọc hàng chờ `cho-gen/` của MỘT HAY NHIỀU thư mục gen (mỗi dự án một thư mục, ví dụ `cutout3d/chung/gen`). Ảnh tải về được lưu vào đúng thư mục gen chứa việc đó. Extension KHÔNG đọc và KHÔNG sửa trang web nào: Flow chặn lượt tạo khi extension tự điền ("hoạt động bất thường", 26/11/2026), nên mọi thao tác trên trang do tay bạn làm.

Thư mục này nằm riêng ở gốc repo, không thuộc phần chung bị khoá. **Phiên Claude đọc `CHO-PHIEN.md`** (cách xếp việc, báo Daniel, đọc ảnh; dự án khác dùng `xep_viec.py`).

## Cài (một lần mỗi máy)
1. Chrome → `chrome://extensions` → bật **Developer mode** → **Load unpacked** → chọn thư mục `cutout3d/flow-gen`.
2. Mở trang gen, bấm biểu tượng extension: bảng hiện bên cạnh trang.
3. Bấm **Thêm folder**, chọn thư mục `gen` của dự án (nơi có `cho-gen`), cho quyền sửa, đặt tên (thường là tên dự án). Dự án khác thì bấm thêm lần nữa. Chọn thư mục dự án (`cutout3d`) cũng được: extension tự tìm `chung/gen` hoặc `gen` bên trong.
4. Cầu nối mở Finder (tuỳ chọn): `bash flow-gen/cai-may.sh <mã extension> <thư mục gen 1> [<thư mục gen 2> …]`. Thêm dự án mới thì chạy lại kèm đường dẫn mới (danh sách cũ giữ nguyên, ở `may/cac-gen.txt`).

Sau khi tải lại extension, Chrome có thể thu quyền thư mục: bấm **Đọc lại** hoặc **Cho phép** trong tab của thư mục đó. Mỗi thư mục gen là một tab ngang; số đỏ trên tab là số việc chờ gen, dấu ✓ là đã đủ ảnh; extension nhớ tab đang mở. Đổi tên tab: bấm đúp vào tab hoặc nút **Đổi tên** trong tab (chỉ đổi nhãn, không đổi thư mục trên máy).

## Dùng
1. **Chép lời tả**, sang trang gen bấm Cmd+V.
2. Bấm từng **hình mẫu** trong thẻ để chép ảnh đó, sang trang gen bấm Cmd+V. Mỗi lần chép một ảnh.
3. Tạo ảnh trên trang, tải tấm ưng ý về.
4. **Kéo ảnh vừa tải từ danh sách tải về của Chrome (hoặc từ Finder) thả vào ô của việc**: ảnh được ghi vào `<thư mục gen của việc>/<luu_vao>` (bỏ tiền tố `gen/`), thẻ chuyển sang xanh. Việc đã có ảnh thì bảng hỏi trước khi thay. Nút **Lưu ảnh đã tải về** (chọn file) vẫn còn.

Việc không cần nữa: **Bỏ việc này** (khôi phục lại được). **Bỏ thư mục** chỉ bỏ thư mục khỏi danh sách của extension, không xoá file.

## Hàng chờ của một dự án
Mỗi việc là `<gen>/cho-gen/<tên>/` gồm `viec.json` (`ten`, `loai`, `anh_mau` [tên file ảnh mẫu trong thư mục việc], `luu_vao` ví dụ `gen/<tên>.png`), `loi-ta.txt` và các ảnh mẫu. Ở cutout3d, phiên xếp việc bằng `GEN_QUA=flow ./gen.sh <tên>.png gen/prompts/<tên>.txt <ảnh mẫu…>` hoặc `python3 tools/xep_gen.py …`; xem hàng chờ: `python3 tools/xep_gen.py --xem`. Dự án khác chỉ cần tạo đúng cấu trúc đó.
