# CHANGELOG: thay đổi của phần chung cutout3d

Phần chung gồm engine (`chung/src`), công cụ (`chung/tools`, `chung/*.sh`), luật (`chung/skills`, `CLAUDE.md`, `BAT-DAU-O-DAY.md`), kho chung (`chung/assets`, `chung/public`, `chung/gen`), workflow và hook (`.claude/`). File này ghi mọi thay đổi của các phần đó, ngày mới nhất ở trên. Máy khác đọc file này sau mỗi lần `git pull`.

**Cách ghi.** Đổi phần chung thì thêm một dòng dưới ngày hôm đó, trước khi commit: đổi gì; file chính; dựng lại thì hình có đổi không. Việc máy khác phải làm sau khi lấy về ghi ở mục "Sau khi lấy về" của ngày đó. Viết ngắn. Số đo, nguyên nhân, ảnh trước sau và lời Daniel của các thay đổi tới hết 26/11/2026 nằm ở `chung/NHAT-KY-THAY-DOI.md`.

## 2026-12-13

- **Luật cấm hình người tạm, hiệu ứng chiêu thức lấy từ kit (phiếu P1213-01).** Daniel 13/12/2026: "Duyệt P1213-01", sau khi chê diễn lô c5-9 mcu-ban-do-1 ("dùng hình người kiểu place holder, với skill làm quá xấu"). Thẻ luật cứng điều 7: người trong lời đọc là nhân vật thật của cast, không quân cờ, người giấy một màu, bóng đứng thay; hiệu ứng chiêu thức lấy từ kit đã duyệt hoặc ảnh gen. Skill 3: mục đổi tên "Dáng đánh nhau và hiệu ứng", thêm thứ tự tra món hiệu ứng (kitDanhNhau, bộ hiệu ứng kyhuyen-1, ảnh gen), cấm hình người tạm, tâm hiệu ứng ở tay đặt bằng handWorld. Skill 0: hiệu ứng chiêu thức chưa có thì ghi "CẦN GEN" vào bảng đạo diễn để gom gen ở bước 5. File: `chung/skills/THE-LUAT-CUNG.md`, `chung/skills/3-nhan-vat-dien-xuat.md`, `chung/skills/0-dao-dien.md`. Chỉ đổi chữ luật; dựng lại thì hình KHÔNG đổi.

## 2026-12-10

- **Kho chung thêm 10 món của tập phim-tv/mcu-ban-do-1 (phiếu P1210-01).** Daniel 10/12/2026: "có đưa". Chỉ món đã lên hình trong tập, đều dựng bằng code, không ảnh gen: bom Stark, lò phản ứng nhỏ, khối hình chiếu lưới xanh lơ, bệ thép và găng vô cực, màn hình lớn gắn mặt phố, dây đèn đỏ vàng, tuyết giấy đọng gờ, cột khói phẳng ba sắc, vụ nổ phẳng đồng tâm, hố nổ trên đất. Code ở file mới `chung/src/lib3/kitMcuBanDo1.tsx`; ảnh xem trước ở file mới `chung/src/catalog/khoMcuBanDo1.tsx`, gộp vào PREVIEWS của `Catalog.tsx` (một import, mười dòng); 10 mục trong `chung/assets/catalog.json`; ảnh kho dựng bằng kho.py. `ManHinhLon` nhận bộ khuôn mặt qua tham số `matSpec` thay vì import cast của kênh. Không sửa hàm hay tên có sẵn. Dựng lại thì hình KHÔNG đổi.

## 2026-12-08

- **Extension hàng chờ gen 0.12.0: mỗi thư mục gen một tab ngang** (Daniel 08/12: "thay vì hiện folder trên dưới thì các folder hiện theo tab ngang nhau để switch qua lại dễ hơn"). Hàng tab ở trên danh sách việc, bấm tab nào chỉ hiện việc của thư mục đó; số đỏ trên tab là số việc chờ gen, ✓ là đủ ảnh, ! là chưa có quyền; nhớ tab đang mở; mũi tên trái phải chuyển tab. Cách gen, chép, kéo thả, lưu ảnh không đổi. File: `flow-gen/bang.js`, `bang.html`, `manifest.json`, `HUONG-DAN.md`. Hình không đổi.
  Sau khi lấy về: `chrome://extensions` bấm Reload ở extension "Hàng chờ gen ảnh".
- **Extension hàng chờ gen 0.13.0: đổi tên tab, gọn đầu bảng** (Daniel 08/12: "thêm tính năng sửa tên của tab… đoạn hướng dẫn bỏ đi… nút thêm thư mục gen thì đổi thành thêm folder, và 2 nút đó cho cùng hàng với chữ hàng chờ gen ảnh"). Bấm đúp vào tab hoặc nút "Đổi tên" trong tab để đổi nhãn (không đổi thư mục trên máy, không trùng tên tab khác). Bỏ hai đoạn hướng dẫn ở đầu bảng; nút "Thêm folder" và "Đọc lại" chung hàng với tiêu đề. File: `flow-gen/bang.js`, `bang.html`, `manifest.json`, `HUONG-DAN.md`, `CHO-PHIEN.md`. Hình không đổi.

## 2026-12-07

- **Extension hàng chờ gen 0.11.0: tách ra `flow-gen/` ở gốc repo, đọc nhiều thư mục gen** (Daniel 07/12: "đọc folder gen thay vì đọc từ cutout3d, hỗ trợ multiple folder gen… lưu đúng folder", "tách luôn extension ra folder riêng"). Chuyển `chung/tien-ich/flow-gen/` sang `flow-gen/` (không thuộc phần chung). Nút "Thêm thư mục gen": chọn thẳng thư mục gen của từng dự án, thêm bao nhiêu cũng được; hàng chờ hiện theo từng thư mục; ảnh thả vào lưu vào đúng thư mục gen của việc. Cầu nối mở Finder đọc danh sách thư mục gen ở `flow-gen/may/cac-gen.txt` (riêng từng máy, `cai-may.sh <mã> <thư mục gen…>` ghi). File: `flow-gen/bang.js`, `bang.html`, `manifest.json`, `HUONG-DAN.md`, `cai-may.sh`, `may/mo_thu_muc.py`. Hình không đổi.
  Thêm `flow-gen/CHO-PHIEN.md` (phiên xếp việc, báo Daniel, đọc ảnh) và `flow-gen/xep_viec.py` (xếp việc vào thư mục gen của dự án bất kỳ, `--xem` liệt kê).
  Sau khi lấy về: `chrome://extensions` gỡ bản cũ, Load unpacked thư mục `cutout3d/flow-gen`, bấm "Thêm thư mục gen"; mã extension đổi nên chạy lại `bash flow-gen/cai-may.sh <mã mới> <thư mục gen…>`.

- **Bộ viết kịch bản: thêm các kiểu câu dịch từ tiếng Anh vào lời dặn tiếng Việt** (Daniel 07/12: "update lại lỗi này vào workflow script cả bản agent và cả api"; file đã niêm `.claude/workflows/video-script.js` bị ghi trước khi có phiếu, Daniel: "Giữ bản mới"). Mục CÁCH VIẾT LỜI TIẾNG VIỆT thêm bảy kiểu lỗi kèm ví dụ (từ cụt một tiếng, mở câu kiểu phân từ, thiếu chữ nối lý do, câu không có người làm, dịch sát thành ngữ, tả vòng thứ đã có tên, mốc thời gian ngầm); phần soát hành văn soát từng câu theo bảy kiểu đó. Người viết, người soát và Fable đều đọc. File: `kich-ban/kich_ban_api.py`, `kich-ban/video-script.js`, `.claude/workflows/video-script.js`. Hình không đổi.
  Sau khi lấy về: chép lại theo `kich-ban/README.md` (`kich_ban_api.py` vào `shorts-claude/tools/`, `video-script.js` vào `~/.claude/video-script-kit/.claude/workflows/` và `shorts-claude/.claude/workflows/`).

## 2026-12-06

### Kho chung (Daniel 06/12: "cả A và B"; phiếu P1206-01: "Duyệt")

- **Kho chung thêm 112 món của tập phim-tv/kyhuyen-1 (phiếu P1206-01).** Chỉ món đã lên hình trong tập: 95 khối dựng bằng code (B, FacetLathe, mỗi mảng một màu phẳng: đồ nội thất, phòng thí nghiệm, hầm, nhà Kolkata, phố đổ nát, đấu trường Sakaar, Hala, Wundagore, Westview, tàu Asgard, đồ dùng lại như Quinjet, Tesseract, Darkhold, gương khung đá), 11 món phẳng, 6 dải nền xa. Code ở 13 file mới `chung/src/lib3/kitKyhuyen<BốiCảnh>.tsx`; ảnh xem trước ở file mới `chung/src/catalog/khoKyhuyen1.tsx`, gộp vào PREVIEWS của `Catalog.tsx`; 112 mục trong `chung/assets/catalog.json`; ảnh món phẳng và dải xa ở `chung/public/kyhuyen-do/`. Món dính tường, trần (CuaSoRong3O, DenThaChupTron, BangTrangSoDo, CuaSoVuTru, DenDauSat) có tham số `tuong`/`troi`, mặc định tắt; NhaNgoiVaThapNhaTho tách thành NhaMaiNgoiVo và NhaThoVaThapNut; MaiTonCoTru đổi tên NhaMotTangMaiTon. Chỉ thêm, không sửa hàm có sẵn: dựng lại thì hình không đổi. Bản nháp và tấm xem trước: `kenh/phim-tv/tap/kyhuyen-1/kho-xin/`.

## 2026-12-05

- **Trang duyệt: chọn cách sắp tấm** (Daniel 05/12: "Duyệt P1205-02", phiếu P1205-02): tab Ảnh phân cảnh và Đồ vật có ô chọn "Thứ tự trong video" (mặc định, theo lô, chương, số chỗ cắt) hoặc "Mới sửa lên trước"; trang nhớ lựa chọn, đổi cách sắp vẫn giữ tấm đang xem. File: `tools/trang-duyet/app.js`. Hình không đổi.

- **Trang duyệt: góp ý đã sửa thì số xanh, tấm hiện ảnh đã sửa** (Daniel 05/12: "Duyệt P1205-01", phiếu P1205-01): số góp ý ở cột trái và nhãn trên kế hoạch còn góp ý mở thì vàng, sửa hết thì xanh; tấm có góp ý đã sửa hết thì ô nhỏ và ảnh lớn hiện ẢNH SAU mới nhất, thanh trên ghi "đang hiện ảnh ĐÃ SỬA"; lúc ghi góp ý ảnh hay đồ vật, máy chép ảnh vào `<tập>/duyet/truoc/<id>` (trường `anh_truoc`) để ô TRƯỚC còn đúng ảnh cũ khi ảnh bị dựng đè. File: `tools/trang-duyet/app.js`, `chay.py`, `app.css`. Hình không đổi; góp ý cũ giữ nguyên.
- `tools/trang-duyet/app.css` của P1205-01 (màu xanh `.sua`, `.dasua`) lưu ở commit riêng vì lệnh lưu chỉ lấy file đã niêm.

## 2026-12-04

- **Trang duyệt: tấm mới lên đầu** (Daniel 04/12: "duyệt, và mình cũng đã góp ý rồi nhé", phiếu P1204-03): tab Ảnh phân cảnh, Đồ vật, Video sắp theo giờ sửa file, mới nhất lên đầu, dưới tên hiện ngày giờ sửa. File: `tools/trang-duyet/chay.py` (thêm `mtime`), `app.js`. Hình không đổi.

### Bối cảnh mới: lượt làm đồ riêng, tab Đồ vật, món cứng dựng lại bằng code (Daniel 04/12: "Duyệt P1204-02", phiếu P1204-02 thay P1204-01)

- **Workflow `dung-canh-3d`**:
  - Thêm lượt `lam_do: true`: mỗi agent làm riêng tối đa 3 món KHỐI của bảng thiết kế bằng code, nộp tấm TRANH MẪU | MÓN DỰNG vào `<tập>/duyet/do-vat/`, rồi dừng.
  - Lượt dựng bối cảnh mới cần `duyet.do_vat` và chỉ import món đã duyệt; bước (1b) đối chiếu món.
  - Agent rà bối cảnh mới chỉ nhìn ảnh, không chạy lại công cụ; chấm HỎNG món cứng đùn ảnh (KhoiDun, KhoiTien) hoặc khối trơn.
- **Công cụ mới `tools/doi_chieu_mon.py`**: món phẳng và tấm nền phải có ảnh, món khối phải có component; code còn KhoiDun/KhoiTien là LOI `dan-anh`.
- **Trang duyệt** (`chay.py`, `app.js`, `index.html`, `xem_gop_y.py`, `DOC-TOI.md`): tab Đồ vật đọc `<tập>/duyet/do-vat/`; góp ý `man: do`; cổng `do-vat`.
- **Skill 2 và `CLAUDE.md` bước 5**: món khối dựng lại bằng code, ảnh gen chỉ cho món phẳng mềm và tấm nền xa; bối cảnh mới đi ba lượt thiết kế → làm đồ → dựng.
- **Lý do**: kyhuyen-1 bị loại cả 12 bối cảnh vì món cứng là ảnh gen đùn thành khối hoặc hộp trơn.
- **Hình**: dựng lại thì không đổi; chỉ áp cho bối cảnh mới.
- Lưu bổ sung phần giao diện của tab Đồ vật (`tools/trang-duyet/app.js`, `index.html`, `DOC-TOI.md`; không thuộc file niêm nên lần lưu đầu bỏ sót).

## 2026-12-03

### Bộ khuôn: lớp phụ bám đoạn tay, tấm vai người khổng lồ theo tay giơ (Daniel 03/12: "Duyệt P1203-08", phiếu P1203-08 thay P1203-07)

- **Lớp phụ `arm`**: bộ khuôn gọi lớp phụ của kênh trong hệ toạ độ của từng đoạn tay (cánh tay trên, cẳng tay), sau khi đoạn tay vector vẽ xong; `opt` có thêm `doan` ('tren' | 'duoi'), `L`, `ben`. Để dán ảnh tay gen đi theo mọi dáng tay (tập kyhuyen-1: tay Hulk một màu dáng cơ bắp, add-on `kh-anh-hulk`). **Trường tuỳ chọn `rock.vaiTheoTay`**: tay giơ quá 60° thì bỏ tấm vai bên đó (tấm vai người khổng lồ đứng yên ở chỗ tay buông nên lộ ra như cái hộp). File: `chung/src/mould/draw.ts`. Dựng lại thì hình KHÔNG đổi (198 người doomCast, cap1Cast, kyhuyenCast so điểm ảnh 0 khác); chỉ người khai lớp phụ `arm` hoặc `vaiTheoTay` mới đổi.

### Bộ khuôn: lớp phụ trên ngực bộ áo doom (Daniel 03/12: "Đồng ý", phiếu P1203-06)

- **Bộ áo `outfit: 'doom'` gọi lớp phụ `chest` của kênh** ngay sau hai khuy áo choàng (dáng đứng, ngồi, dáng đánh nhau), để kênh vẽ huy hiệu đè lên khuy (tập kyhuyen-1: búa và ngôi sao, add-on `kh-huy-hieu`). File: `chung/src/mould/draw.ts`. Dựng lại thì hình KHÔNG đổi (190 người doomCast, cap1Cast so điểm ảnh 0 khác); chỉ người khai `addOns` mới có thêm lớp vẽ.

### Trang duyệt (Daniel 03/12: "ok, 1 thì nên cho lời đọc chạy dưới, 2 ok ko sao", phiếu P1203-05)

- **Công cụ mới `chung/tools/trang-duyet/`** (`chay.py`, `xem_gop_y.py`, `index.html`, `app.js`, `app.css`, `DOC-TOI.md`): trang chạy trên máy (127.0.0.1:8791) để Daniel đọc bảng đạo diễn và bảng bối cảnh, xem ảnh phân cảnh và video, khoanh vùng, góp ý theo khung và cụm từ, ghi lời duyệt; góp ý lưu ở `<tập>/duyet/gop-y.jsonl`. `CLAUDE.md` (mục Gửi duyệt qua trang duyệt, bước 6), skill 4 (mục Trang duyệt), thẻ luật điều 10 sửa theo; PDF bảng phân cảnh chỉ làm khi Daniel bảo. Dựng lại thì hình KHÔNG đổi.

### Luật và workflow (Daniel 03/12: "ok dồng ý", phiếu P1203-04)

- **Bảng đạo diễn theo cụm từ, bảng bối cảnh dùng lại, bảng khung máy mẫu; agent rà tắt mặc định.** Skill 0: danh sách cảnh viết thành bảng theo cụm từ của lời (khung lấy từ file mốc tiếng), thêm bảng bối cảnh của tập (dùng lại kèm ảnh, dựng mới kèm lý do) và mục Khung máy mẫu; Daniel duyệt bảng của mọi chương ở bước 4. Thư mục mới `chung/skills/khung-may/` (K01–K18 đo từ kênh gốc, hai tấm ảnh ví dụ, cách đặt máy). Workflow `dung-canh-3d`: cảnh quay và diễn mỗi chương một agent, tối đa 6 nhóm và 10 agent; agent rà và vòng sửa chỉ chạy cho bối cảnh mới hoặc khi `ra_soat: true`; người dựng tự kiểm, nộp lưới ảnh. Skill 4, thẻ luật điều 10, `CLAUDE.md` sửa theo; cổng bảng phân cảnh giữ, kiểm trên trang duyệt (chưa có trang: PDF). File chính: `.claude/workflows/dung-canh-3d.js`, `chung/skills/0-dao-dien.md`. Dựng lại thì hình KHÔNG đổi (chỉ luật và workflow).
- **Hai tấm ảnh ví dụ của bảng khung máy mẫu (phiếu P1203-04).** `chung/skills/khung-may/tam-khung-may-1.jpg` (K01–K09), `tam-khung-may-2.jpg` (K10–K18), ghép từ khung của thư viện `skills/canh-mau/`. Dựng lại thì hình KHÔNG đổi.

### Kho chung (Daniel 02/12: "ok"; 03/12: "Cho ghi vào kho")

- **Kho chung thêm 64 món đồ Codex của tập Warren Buffett (phiếu P1203-01).** Chỉ món đã lên hình trong tập lich-su/buffett, cỡ theo code tập: khối đùn và khối tiện (bàn làm việc, ghế xoay, tủ hồ sơ, bảng đen, cửa, đèn đứng, đèn banker, điện thoại quay số, thùng rác, máy tính tiền, chồng lon, két chai, lon đỏ, cuộn báo, cuộn vải, 6 máy dệt, cột xoay tiệm cắt tóc, máy pinball, sạp báo, máng nước), món phẳng (cây, bụi, khóm cỏ giấy cắt, 4 nhà gỗ Mỹ, đồng hồ, áp phích, đồng 5 xu, dây curoa…), 6 dải nền xa. Bỏ 13 món của danh sách gửi Daniel vì ảnh xem trước chưa đạt (khối phồng như gối, dải vẽ cả trời). Ảnh đã khử viền hồng và che dấu sao ở `chung/public/buffett-do/<id>.png`; ảnh xem trước trong file mới `chung/src/catalog/khoBuffett.tsx`, gộp vào PREVIEWS của `chung/src/catalog/Catalog.tsx`; 64 mục trong `chung/assets/catalog.json`. Chỉ thêm, không sửa hàm có sẵn: dựng lại thì hình không đổi.

## 2026-12-02

### Kho chung (Daniel duyệt 02/12: "Duyệt P1202-01")

- **Kho chung thêm 196 món đồ Codex của tập Captain America (phiếu P1202-01).** Chỉ món đã lên hình trong tập phim-tv/cap-1 (Daniel: "nếu đã dựng rồi thì bỏ vào kho, còn chưa thì thôi"), dựng đúng kiểu đã dựng, cỡ theo code tập: 53 khối đùn (bàn ghế, máy, xe, ô tô, hầm, tường đổ, đá), 19 khối tiện (chai, cốc, cọc gỗ, đèn treo, đá tròn phủ tuyết), 74 món phẳng thật (giấy, áp phích, rèm, bản đồ, cây cỏ, khói, vết nứt trời), 50 dải nền xa (núi, đồi, rặng cây, dãy nhà). Ảnh đã khử viền hồng ở `chung/public/cap1-do/<id>.png`; ảnh xem trước trong file mới `chung/src/catalog/khoCap1.tsx`, gộp vào PREVIEWS của `chung/src/catalog/Catalog.tsx`; 196 mục trong `chung/assets/catalog.json`. Chỉ thêm, không sửa hàm có sẵn: dựng lại thì hình không đổi.

## 2026-12-01

### Engine (Daniel duyệt 01/12: "Duyệt P1201-04")

- **Bộ khuôn có tay kim loại (phiếu P1201-04).** Trường tuỳ chọn `metalArm: 'L' | 'R'` (theo bên khung khi không lật): cánh tay bạc xám chia đốt, chỏm vai tròn có ngôi sao đỏ, bàn tay kim loại, theo mọi tư thế tay kể cả tay đưa ra trước. `chung/src/mould/draw.ts`. Không khai trường này thì hình không đổi (đo 155 người của dàn cap-1: 0 điểm ảnh khác); chỉ Bucky của cap-1 đổi khi dựng lại.

### Công cụ (Daniel duyệt 01/12: "Duyệt tất cả")

- **`cut.py` hết viền hồng ở mép món cắt (phiếu P1201-01).** Dải mép 2 px tô bằng màu lõi gần nhất, độ trong theo tỉ lệ trộn với nền hồng (trước đây mép trộn nền của món sáng như mây trắng vẫn bị coi là lõi). `chung/tools/cut.py`. Chỉ ảnh cắt lại sau khi sửa mới đổi; ảnh đã cắt trong `chung/public` không tự đổi.

## 2026-11-30

### Engine (Daniel duyệt 30/11)

- **Thêm đồ cho bộ khuôn nhân vật (phiếu P1130-01), chỉ thêm trường tuỳ chọn.** Đầu lâu `skull`, má hóp `hollow`, kính `goggles`, mặt nạ thở `gasMask`, nếp cằm `chinLines`, râu ngắn `beardShort`, mũ `cap.kind` `bowler`/`pillbox`/`cowl`, váy ngắn `skirtStyle: 'short'` + `skirtBands`, áo rách `tatter`, khăn quàng `neckScarf`, giáp `plate`/`pauldrons`/`bracers`, khiên tam giác `shield.shape: 'tri'`. Daniel cho Red Skull da đỏ ngoài `SKINS`. `chung/src/mould/draw.ts`. Hình không đổi khi không khai trường mới (dàn cap-1 57 người, 2 cỡ: 0 điểm ảnh khác).
- **Mũ trùm chữ A `cap.kind: 'cowl'` vẽ lại như bộ đồ phim (phiếu P1130-04, thay P1130-03).** Vải ôm đầu che trán, thái dương, quanh mắt, hai má trên và cổ; hai lỗ mắt theo mắt chuẩn; ô hở lộ mũi, miệng, cằm; không vẽ tóc khi đội cowl; cánh sát thái dương. `chung/src/mould/draw.ts`. Chỉ người đội cowl đổi hình (cap-1: STEVE_DIEN, STEVE_HD); 116/118 người của dàn cap-1 không đổi điểm ảnh nào.
- **Kho chung thêm 23 món đồ Codex của tập Einstein (phiếu P1130-02, Daniel: "Duyệt cả hai").** Cây thu bốn cỡ, lá thu rời, cây thông ba cỡ, cây trụi lá ba cỡ, thuyền buồm xa (Pic2D); đài radio gỗ tắt/mở, ghế bập bênh, thuyền gỗ chèo (KhoiDun); 15 dải nền xa (dãy nhà phố, mái phố xa, tàu điện, thành phố tháp đôi, nhà đầu hồi bậc, mái ngói, đồi và mặt hồ, rặng cây thu/xuân, bãi cỏ có lối đi, núi xa, bộ bốn dải quê). Thêm `chung/src/lib3/lopXaAnh.tsx` (LopXaAnh chép nguyên văn từ kênh lich-su) để gọi các dải nền xa; 23 ảnh xem trước trong `chung/src/catalog/Catalog.tsx`; 23 mục trong `chung/assets/catalog.json`; ảnh ở `chung/public/einstein-do/`. Chỉ thêm, không sửa hàm có sẵn: dựng lại thì hình không đổi.

### Dọn tranh gen (Daniel 30/11: "ừ xoá đi")

- **Bỏ tranh gen và lời tả của tập Einstein khỏi `gen/`.** 8 tấm `gen/e1-*.png` và 10 lời tả `gen/prompts/e1-*.txt` đã vào git (cùng các file chưa vào git của tập) chuyển vào Thùng rác của máy. Các món đã cắt vẫn ở `public/einstein-do/`; kho chung và code không nạp file nào trong `gen/`, dựng lại thì hình không đổi. (`khoa_chung.py luu` chỉ thêm file còn tồn tại, nên việc xoá được đưa vào hàng chờ bằng `git rm --cached` rồi mới `luu`.)

## 2026-11-29

### Engine (Daniel duyệt 29/11)

- **Tay không còn bị đồ trên ngực vẽ đè (phiếu P1129-01).** Người áo vest đứng: sau dây đeo, cà vạt, váy, sao ngực thì vẽ lại cẳng tay và bàn tay. `chung/src/mould/draw.ts`. Dựng lại thì chỗ tay chạm các đồ đó đổi (tay nằm trên).
- **Hết nhấp nháy ở mặt bàn `SideTable` và máng phấn dưới bảng giảng đường (phiếu P1129-02).** Dời 1–4 mm hai mặt trùng độ sâu. `chung/src/lib3/kitHomeCorner.tsx`, `kitGiangDuong.tsx`. Hình nhìn như cũ.
- **Mức máy quay `manh` (phiếu P1129-04).** Quãng 8 %; `luon` cung 6° kèm đi ngang 4 %; `vong` 3°/giây. `chung/src/lib3/kieuMay.ts`. `nhe`, `vua` giữ nguyên: video cũ không đổi.
- **Máy mức `manh` lắc tay nhẹ (phiếu P1129-05).** Trôi qua lại chậm, ±0,2–0,3 % khung, chu kỳ 2–3 giây, bằng 0 ở khung giữa. `chung/src/lib3/kieuMay.ts`. Chỉ cảnh khai `manh` đổi.
- **Bụi sáng quanh đèn, vệt nắng (phiếu P1129-06).** Cờ `sang` của `BuiNguonCtx`: đèn tới 34 hạt (cũ 12), to và sáng hơn. `chung/src/lib3/buiNguon.tsx`. Không khai cờ thì hình không đổi.
- **Lắc tay nhanh gấp đôi (phiếu P1129-07).** Chu kỳ còn một nửa, biên độ giữ nguyên. `chung/src/lib3/kieuMay.ts`. Chỉ cảnh khai `manh` đổi.
- **Lắc tay KHÔNG còn đi kèm mức `manh` (phiếu P1129-09).** Chỉ cảnh khai `muc: 'manh-lac'` mới lắc, biên độ 0,3 cỡ thử đầu. `chung/src/lib3/kieuMay.ts`. Cảnh đang khai `manh` (cap-1; lich-su E1c6, E1c7) hết lắc khi dựng lại: video `manh` dựng từ 19:50 tới 22:00 ngày 29/11 cần dựng lại.

## 2026-11-27

### Công cụ

- **Giữ kiểu giấy cắt và tách lớp bằng code (phiếu P1127-03; Daniel chê hai bối cảnh Einstein: cây tự vẽ, đá phẳng, cỏ sáng tối lung tung, lớp xa và cảnh ngoài cửa sổ không tách).** `chung/tools/kiem_cam.py` thêm ba mã LOI: `da-phang` (dùng `paintRock`), `cay-co-tu-ve` (hàm tự vẽ cây, cỏ, bụi, lá bằng canvas), `lat-sang-toi` (lật gương món hai sắc sáng tối); lệnh mới `--bo-sung-moc` ghi chỗ cũ của mã mới vào mốc, file đã duyệt không bị báo. Công cụ mới `chung/tools/truot_may.py <id>-truot`: ghép khung máy ở trái và ở phải, ghi độ trôi từng dải, để thấy lớp nào tách thật. Workflow `dung-canh-3d`: khối CẤM thêm bốn điều (cây cỏ tự vẽ, đá phẳng, lật gương, gộp lớp và tranh dán sau cửa sổ), người dựng nộp ảnh trượt máy, người rà coi lớp dính là hỏng. Luật: thẻ luật điều 3 và 13, skill 1 (cảnh ngoài cửa sổ ít nhất hai lớp thật; câu cũ bảo dùng một `Plate`), `CLAUDE.md` bước 5. Kho: bỏ món đá phẳng `tang-da-ba-sac` (bỏ dòng danh mục; file ảnh `chung/assets/thien-nhien/tang-da-ba-sac.png` và ảnh xem trước trong `Catalog.tsx` còn lại, không ai gọi); hàm `paintRock` còn trong engine vì tập Doom đã duyệt đang dùng. Hình các tập đã dựng không đổi.

- **Extension hàng chờ gen 0.7.0: kéo thả ảnh.** Kéo ảnh đã tải từ danh sách tải về của Chrome hoặc từ Finder, thả vào ô của một việc là lưu thành ảnh của việc đó (trước chỉ có nút chọn file). `chung/tien-ich/flow-gen/bang.js`, `bang.html`, `manifest.json`, `HUONG-DAN.md` (code vào ở commit kế sau dòng này). Máy khác: bấm tải lại extension ở `chrome://extensions`. Hình không đổi.

- **Extension hàng chờ gen 0.8.0: chép mọi ảnh mẫu một lần.** Nút "Chép cả N ảnh mẫu" nhờ cầu nối đưa các file ảnh mẫu của việc vào bộ nhớ tạm của macOS, dán một lần ở trang gen. `chung/tien-ich/flow-gen/bang.js`, `may/mo_thu_muc.py`, `manifest.json` (commit `ee96cb8` lỡ ghi `manifest.json` rỗng, commit kế sửa lại: lấy bản từ commit kế đó trở đi). Máy khác: tải lại extension; chưa cài cầu nối thì chạy `cai-may.sh`. Hình không đổi.

- **Extension hàng chờ gen 0.9.0: nút "Lấy ảnh tải mới nhất" ở từng việc.** Bấm ở việc nào thì cầu nối lấy file ảnh mới nhất trong `~/Downloads` ghi thành ảnh của việc đó (đổi sang PNG bằng `sips`); ảnh cũ hơn 10 phút hoặc việc đã có ảnh thì hỏi lại. Không tự lưu, không đọc trang web. `chung/tien-ich/flow-gen/bang.js`, `may/mo_thu_muc.py`, `manifest.json`, `HUONG-DAN.md`. Hình không đổi.

- **Extension hàng chờ gen 0.10.0: nút "Chép ảnh mẫu + lời tả".** Cầu nối đưa cả các file ảnh mẫu và lời tả vào bộ nhớ tạm trong một lần chép; trang gen có nhận cả hai trong một lần dán hay không thì chưa thử. `chung/tien-ich/flow-gen/bang.js`, `may/mo_thu_muc.py`, `manifest.json`. Hình không đổi.

- **Extension hàng chờ gen 0.10.1: bỏ nút "Chép ảnh mẫu + lời tả".** Daniel thử: trang gen không nhận cả ảnh và chữ trong một lần dán. Nút "Chép cả N ảnh mẫu" chạy được, giữ nguyên. `chung/tien-ich/flow-gen/bang.js`, `manifest.json`. Hình không đổi.

- **Extension hàng chờ gen 0.10.2: bỏ nút "Chép cả N ảnh mẫu".** Daniel thử: dán nhiều ảnh một lần vào Flow lúc được lúc thiếu, và Flow báo "hoạt động bất thường" cho lượt tạo đó. Ảnh mẫu lại chép từng hình như trước; cầu nối bỏ lệnh `chep`. `chung/tien-ich/flow-gen/bang.js`, `may/mo_thu_muc.py`, `HUONG-DAN.md`, `manifest.json`. Hình không đổi.

- **Extension hàng chờ gen 0.10.3: bỏ nút "Lấy ảnh tải mới nhất".** macOS không cho cầu nối đọc thư mục Tải về trên máy Daniel. Lưu ảnh bằng kéo thả vào ô việc hoặc nút "Lưu ảnh đã tải về"; cầu nối chỉ còn mở thư mục. `chung/tien-ich/flow-gen/bang.js`, `may/mo_thu_muc.py`, `HUONG-DAN.md`, `manifest.json`. Hình không đổi.

### Luật

- **Nới luật màu (phiếu P1127-01, P1127-02; Daniel: "hướng của luật thì đúng, nhưng cách áp đang quá cứng, và áp cho Doom là sai chỗ").** Luật chọn màu của 26/11 chỉ còn áp cho MẶT LỚN (tường, sàn, trời, đất). Màu nhận diện của nhân vật, nơi chốn, lửa và nguồn sáng được miễn, giữ rực. Số đo của `chung/tools/do_mau_khuon.py` chỉ là cảnh báo để nhìn lại ảnh: không đặt làm đích trong phiếu giao; bỏ cảnh báo "góc sáng-rực", cảnh báo vùng rực ghi rõ phải giữ màu nhận diện. Thứ đã duyệt (tập Doom) không sửa theo luật màu. `chung/tools/kiem_loi_ta.py`: câu màu trong lời tả gen cho màu nhận diện rực ở vùng nhỏ; chữ vivid, saturated chỉ còn là cảnh báo. Sửa ở skill 1 (dòng Màu), skill 2 (dòng Kiểu vẽ của ảnh gen). Hình không đổi.
- **Luật không gradient, giữ bằng công cụ (phiếu P1127-07; Daniel: "kênh của mình tuyệt đối không có gradient, kiểu cắt giấy mà"; quầng sáng và trời: "2 cái ánh sáng này để nguyên").** `kiem_cam.py` có mã LOI `gradient`: gradient thẳng màu đặc trên người, đồ vật, tường, sàn, cây. Không bắt gradient tròn (quầng đèn, lửa, hạt), dải trong suốt `rgba` (vệt nắng, bóng) và trời. Thẻ luật điều 13, skill 2, khối CẤM của workflow `dung-canh-3d` (mục 10) ghi cùng luật. Code cũ của ba kênh đã vào mốc (`--bo-sung-moc gradient`: 50 chỗ, gồm cả file đang làm dở). Hình không đổi. Máy khác: chạy `python3 tools/kiem_cam.py --bo-sung-moc gradient` một lần.

### Engine (dựng lại thì hình đổi)

- **Mặt nhân vật một màu da phẳng (phiếu P1127-05; Daniel: "kênh của mình tuyệt đối không có gradient, kiểu cắt giấy mà").** Hàm vẽ đầu nhìn thẳng thôi phủ vòng nâu tối dần ra viền (`form`) và thôi dùng dải màu chéo `skinA`→`skinB`→`skinC`; mặt, hai tai, mí mắt tô `skinB`. Mảng da che mắt cũ của mắt chuẩn cũng phẳng. File: `chung/src/mould/draw.ts`, `chung/src/mould/matChuan.ts`. DỰNG LẠI THÌ HÌNH ĐỔI ở mọi kênh: mọi mặt nhìn thẳng mất vòng tối quanh viền; cảnh đã duyệt dựng lại sẽ khác cảnh cũ cạnh nó. `kenh/anime-analyst/cast/ninjaAddOns.ts` tự chép dải màu này: phiên kênh đó tự sửa. Bản thử chép `draw.ts` trước ngày này (phiếu P1127-04) phải chép lại bốn dòng sửa.
- **Bỏ gradient trên quần áo, giáp, mũ của nhân vật (phiếu P1127-06; Daniel: "có đồng ý duyệt bỏ hết").** Áo khoác tô `K.coat`, áo choàng `K.cloak`, giáp Doom `K.armour`, mũ sắt một màu, lòng mũ trùm một màu, lòng trắng mắt `whiteA`; má hồng thành đĩa phẳng trong mờ. Chưa đụng quầng nóng của mặt nạ nung, đốm than, tuyết phủ. File: `chung/src/mould/draw.ts`. DỰNG LẠI THÌ HÌNH ĐỔI ở mọi kênh: áo khoác, áo choàng, giáp mất dải sáng giữa (rõ nhất ở Doom).
- **Thêm đồ cho bộ khuôn nhân vật: vóc gầy, ba kiểu tóc, quân phục, bộ Captain America, mũ, khiên (phiếu P1127-04; Daniel: "Duyệt P1127-04").** CHỈ THÊM trường mới của `Spec`: `gaunt` (tay chân mảnh, có cổ), `hair` `'part'` / `'victory'` / `'slick'`, `jacket` (áo vét quân phục: ve, cúc, túi, thắt lưng, cầu vai), `skirtStyle: 'pencil'`, `highWaist`, `braces`, `star`, `stripes`, `straps`, `cap` (`steel` mũ sắt M1 có chữ và cánh, `garrison` mũ ca lô), `shield` (khiên tròn cầm trước người). Mọi mảng một màu phẳng. Kèm một dòng sửa kiểu: hàm `eye` nhận `white: string | CanvasGradient` (tsc hết lỗi ở `draw.ts`). File: `chung/src/mould/draw.ts`. Hình KHÔNG đổi khi không khai báo trường mới (đã kiểm 57 người `cap1Cast.ts`: 0 người khác hình). Chưa làm: nhìn nghiêng, nhìn sau lưng, tư thế ngồi và động tác với các kiểu mới.

## 2026-11-26

### Sau khi lấy về

- Mở phiên Claude Code ở đúng thư mục `cutout3d/`. Mở ở thư mục khác thì hook của khoá và thẻ luật không nạp.
- Phiên mở từ trước chưa có luật mới: mở phiên mới, hoặc bảo phiên đọc lại `CLAUDE.md` và `chung/skills/THE-LUAT-CUNG.md`.
- `chung/package.json` không đổi từ 20/11: không phải cài lại `node_modules`.
- Cài chốt trước commit, một lần cho mỗi máy: `git config core.hooksPath chung/tools/git-hooks` (lệnh `khoa_chung.py luu` tự cài khi chưa có).
- Lập mốc kiểm cấm, một lần cho các kênh của máy đó: trong `chung/`, `python3 tools/kiem_cam.py --lap-moc`. Chưa có mốc thì code cũ của kênh bị `kiem_canh.py` báo LOI.
- File lời tả Codex đang dở phải thêm bảng món mới gen tiếp được (`python3 tools/kiem_loi_ta.py`).
- Bối cảnh mới đang chờ duyệt "bảng đổi món" theo cơ chế khuôn cũ: chạy lại lượt chọn mẫu với `chi_thiet_ke: true` để ra tranh bối cảnh mẫu và bảng thiết kế rồi mới gửi Daniel.
- Gọi workflow `dung-canh-3d` phải truyền `goc` (đường dẫn thư mục `cutout3d` của máy đó); thiếu thì workflow dừng ngay và in cách lấy.
- Video đã duyệt không dựng lại. Cảnh dựng lại sau ngày này sẽ khác bản cũ ở các điểm ghi trong mục Engine.

### Repo và khoá

- **Phần chung lên git.** Repo ở gốc `cutout3d/`, remote `https://github.com/danielNg25/rover-style`, nhánh `main`. `kenh/`, `chung/node_modules`, `chung/qa`, `chung/out`, `chung/dang-lam.yaml` ở lại từng máy (`.gitignore`). Thôi dùng gói `goi-update/*.tar.gz`. File `CHANGELOG.md` này bắt đầu từ đây.
- **Ghi thay đổi và lưu lên repo (phiếu P1126-03).** Đổi phần chung hay kho chung thì ghi một dòng vào file này rồi chạy `python3 tools/khoa_chung.py luu "<đổi gì>" [món kho đã duyệt…]`: commit và đẩy lên GitHub. Lệnh đóng phiếu đòi dòng mới ở file này (trước đòi ở `NHAT-KY`); `NHAT-KY` từ nay chỉ ghi việc dựng bối cảnh, cảnh quay của kênh. Chốt trước commit `chung/tools/git-hooks/pre-commit` chặn file đã niêm lệch bản niêm và commit thiếu dòng changelog. Luật: `CLAUDE.md`, `BAT-DAU-O-DAY.md` mục Repo git, skill 4. Hình không đổi.
- **Workflow `dung-canh-3d` bỏ đường dẫn ghi cứng (phiếu P1126-04).** `args.goc` thành bắt buộc; không file nào trong repo còn ghi đường dẫn của một máy. Hình không đổi.
- **Lệnh shell không còn ghi được vào công cụ chung (phiếu P1126-05).** `.claude/settings.json`: sandbox cấm ghi thêm `chung/tools`, các file `chung/*.sh`, `chung/package.json`, `chung/tsconfig.json`. Sửa công cụ chung chỉ còn đường Edit/Write, là đường hook chặn khi không có phiếu; file công cụ mới cũng tạo bằng Write. `khoa_chung.py tra-lai` chạy ngoài sandbox. Lý do: 15:05 ngày 26/11 một phiên sửa `kiem_bong.py` bằng lệnh shell, khoá chỉ phát hiện sau khi đã sửa. Hình không đổi.
- **Khoá phần chung.** `chung/tools/khoa_chung.py` cùng hook trong `.claude/settings.json` niêm 343 file engine, công cụ, luật, workflow. Sửa file đã niêm phải có phiếu Daniel duyệt; file engine kèm ảnh cùng một khung KHÔNG SỬA và CÓ SỬA. Luật: `CLAUDE.md`, thẻ luật điều 15. Hình không đổi.
- **Quy trình một tập vào `CLAUDE.md`.** Bảng 9 bước và các chỗ chờ Daniel duyệt, tự nạp mọi phiên. `chung/tools/buoc.py` ghi tập đang ở bước nào và không cho mở bước sau khi bước trước chưa xong. Workflow `dung-canh-3d` đòi tham số `duyet`. Hook mở phiên in bước hiện tại của các tập đang dở.

### Luật

- **Thẻ luật cứng viết lại còn 15 điều** (`chung/skills/THE-LUAT-CUNG.md`), mỗi điều dẫn tới đúng một chỗ ghi cách làm. Skill 0, 1, 3 gọt phần kể chuyện và ví dụ lặp. Bản trước: `chung/_luu-luat-2026-11-25/`, `chung/_luu-luat-2026-11-26-truoc-rut-gon/`.
- **Thẻ làm một món** (skill 2): tra kho, chọn loại (phẳng, khối 3D, khối tiện, tấm nền xa), lấy nét từ Codex, đưa vào kho. Luật núi và đá gom về skill 2.
- **Codex gom nhiều món một lần gen** (skill 2, skill 4, workflow): tấm kín 12–20 món nhỏ và vừa, 4–6 món lớn, hoặc 3–4 dải lớp xa; mỗi bối cảnh tối đa 2 tấm kín và 1 tấm sửa. `chung/tools/cut.py --mong=<số món>` báo lỗi khi cắt ra khác số món.
- **Codex hết hạn mức thì nhờ Daniel gen ở chỗ khác** (skill 2, thẻ luật điều 13). `chung/gen.sh` thoát mã 3 và in lời tả, ảnh mẫu, nơi lưu ảnh; workflow `dung-canh-3d` trả `cho_gen` và bỏ lượt rà của bối cảnh đó.
- **Hàng chờ gen trên web và extension Chrome (phiếu P1126-16; Daniel gen bằng Flow: "mỗi lần cop vào rất mất công").** Công cụ mới `chung/tools/xep_gen.py`: xếp một lần gen vào `chung/gen/cho-gen/<tên>/` (lời tả đã soát, ảnh mẫu, `viec.json` ghi nơi lưu). `chung/gen.sh` tự xếp khi Codex hết hạn mức; `GEN_QUA=flow ./gen.sh …` thì không gọi Codex, chỉ xếp hàng chờ (mã thoát 3). Extension `chung/tien-ich/flow-gen` (bản 0.1, cài bằng Load unpacked, xem `HUONG-DAN.md`): chọn thư mục `chung/gen`, bấm một việc thì lời tả và ảnh mẫu được đưa vào trang gen đang mở; tạo ảnh và tải về vẫn bấm tay; nút "Lưu ảnh đã tải về" ghi ảnh vào `gen/<tên>.png`. Daniel thử trên trang Flow: "hoạt động khá tốt". Bản 0.1.1: cả thẻ việc tô xanh khi đã có ảnh, đỏ khi chưa có. Bản 0.2.0: chọn thư mục `cutout3d` (hoặc `chung`, `gen`) là extension tự tìm tới `chung/gen`; nút "Bỏ việc này" ẩn một việc không cần nữa (ghi `da-bo.txt` trong thư mục việc, khôi phục được); `xep_gen.py --xem` ghi rõ việc Daniel đã bỏ (phiếu P1126-17). Bản 0.3.0: nút "Lấy ảnh mới nhất trên trang" liệt kê các ảnh lớn trên trang gen (mới xuất hiện xếp trước), bấm một tấm là lưu thẳng vào `gen/<tên>.png`; chưa thử trên trang thật. Bản 0.3.1: bỏ nút xem và chép lời tả, thêm nút "Xem ảnh đã lưu". Bản 0.4.0: mọi nút tự xin lại quyền thư mục (hết lỗi getFileHandle sau khi tải lại extension); nút "Mở thư mục ảnh" mở `chung/gen` trong Finder qua cầu nối cài một lần bằng `tien-ich/flow-gen/cai-may.sh <mã extension>`. Bản 0.4.1: "Lấy ảnh mới nhất" chỉ hiện ảnh xuất hiện sau lần "Đưa vào trang gen" gần nhất và đọc ảnh ngay trong trang (trước đó lấy lẫn ảnh cũ, hình thu nhỏ không hiện). Bản 0.4.2: ảnh đã lưu hiện ở cuối hàng ảnh mẫu của thẻ, viền xanh. Bản 0.5.1 (Flow báo "hoạt động bất thường" khi extension tự điền): cách chính là LÀM TAY, extension không còn chạy sẵn trong trang nào: "Chép lời tả", bấm hình mẫu để chép ảnh rồi dán, "Lưu ảnh đã tải về", "Mở thư mục việc". Bản 0.6.0: Flow vẫn chặn, Daniel bảo bỏ hai nút tự động; extension không còn quyền nào với trang web. Phiếu P1126-18: luật gen (skill 2, thẻ luật 13, lời nhắn của `gen.sh`, workflow) ghi việc nhờ Daniel gen là xếp vào hàng chờ `chung/gen/cho-gen/` rồi báo TÊN VIỆC; không dán lời tả, không gửi ảnh mẫu vào chat. Hàng chờ không vào repo.
- **Chọn màu theo bảng màu của kênh gốc; nêu số bước và skill trước khi làm (phiếu P1126-14).** Daniel: cảnh tập Captain America "khá bắt nắng, khá bị chói"; ba cảnh thử trước/sau: "màu ổn hơn rõ". Đo 573 khung video gốc: màu dồn ở nửa trái của ô chọn màu (độ rực giữa 0,27), góc vừa sáng vừa rực chỉ 0,7 % diện tích, khung nào cũng có vùng gần xám. Skill 1 (mục Cảnh mẫu của cảnh, dòng Màu): chọn màu ở nửa trái, mặt lớn ở phần ba bên trái nhưng không xám hẳn, rực thì tối, sáng thì nhạt, mỗi khung có vùng gần xám hoặc lạnh; cảnh ban ngày dùng đèn trung tính, `lateDay` chỉ cho cảnh chiều tà; đo trên ảnh dựng ra. `chung/tools/do_mau_khuon.py` in thêm dòng "bảng màu" và bốn cảnh báo tham khảo `bang-mau`. `CLAUDE.md`: trước khi làm một bước, phiên viết một dòng nêu số bước, tên bước và skill, mục sẽ theo; agent mở đầu báo cáo bằng vai và các mục skill đã đọc. Hình đã duyệt không đổi. Bản thử: `kenh/_thu-mau/mau-pho/`. Phiếu P1126-15 (Daniel: "đưa luôn quy tắc màu vào prompt"): `chung/tools/kiem_loi_ta.py` thêm quy tắc màu này vào câu kiểu vẽ của mọi lời tả gen (mảng lớn ít rực; rực thì tối, sáng thì nhạt; giữ vùng xám hoặc lạnh; ánh sáng ngày trung tính trừ khi tả hoàng hôn).
- **Kiểu vẽ của ảnh gen là GIẤY CẮT XẾP LỚP (phiếu P1126-13; Daniel: "video gốc giống như là các mảnh giấy ghép lại với nhau", "thêm phần yêu cầu là paper cut thì đã ra đúng hơn").** Thay câu kiểu vẽ của phiếu P1126-12 bên dưới (câu đó ghi "cạnh thẳng, góc gãy" làm ảnh ra kiểu low-poly). `chung/tools/kiem_loi_ta.py` tự thêm vào mọi lời tả: mỗi thứ là một mảnh giấy màu mờ cắt bằng kéo, một màu phẳng, thêm tối đa một mảng cho mặt tối, thớ giấy rất nhẹ, hình lớn và đơn giản, không cắt mặt low-poly; màu trầm ngả xám, tương phản thấp, không màu rực thuần. Tranh cả cảnh thêm: các lớp giấy chồng nhau có vệt bóng mảnh ở mép, trời và nước là dải giấy phẳng, lớp xa nhạt và xám dần. Tấm đồ nền hồng: không bóng nào. LOI mới `mau-ruc` (vivid, vibrant, saturated, neon). Skill 2 (Vẽ đồ bằng Codex), skill 1 (Mức vẽ), thẻ luật 13 ghi theo; `style.txt` và hai lời tả mẫu viết lại. Tranh đạt để đối chiếu: `chung/gen/shisui-bs-bo-song-canh.png`.
- **Kiểu vẽ của ảnh gen: mảng phẳng, không gradient (phiếu P1126-12; Daniel: "style của kênh gốc là màu là các mảng riêng biệt chứ ko phải gradient").** Nguyên nhân: đoạn kiểu vẽ dùng chung `chung/gen/prompts/style.txt` tự ghi "very subtle soft gradients" và "smooth organic hand-drawn curves" (78 trong 89 file lời tả mang câu đó). `chung/tools/kiem_loi_ta.py` thêm vào MỌI lời tả câu kiểu vẽ (mỗi màu một mảng phẳng mép sắc; sáng tối bằng mảng phẳng thứ hai; cạnh thẳng, góc gãy; không gradient, bóng mềm, quầng, nét uốn) và báo LOI `kieu-ve` khi lời tả còn đòi gradient hay nét cong mềm. `style.txt` và hai lời tả mẫu viết lại; skill 2 ghi kiểu vẽ. Lời tả cũ phải xoá câu kiểu vẽ cũ mới gen tiếp được. Ảnh đã gen và hình đã dựng không đổi.
- **Tranh bối cảnh mẫu (phiếu P1126-10; Daniel: "cùng với việc gen đồ thì nên dùng flow gen bối cảnh nữa … thay vì tự agent nghĩ ra").** Mỗi bối cảnh MỚI có một tranh của cả cảnh do Codex vẽ theo bảng thiết kế; Daniel duyệt tranh cùng bảng (hoặc tự gen tranh khác rồi lưu vào đúng đường dẫn); người dựng dựng sân khấu 3D THEO tranh (không dán làm nền, không cắt ra làm đồ); người rà so ảnh dựng với tranh. Workflow `dung-canh-3d`: bước chọn mẫu gen tranh, `thiet_ke` thêm `tranh_mau`, `tranh_co`; chưa có tranh thì không dựng; Codex hết hạn mức thì trả `cho_gen`. `chung/tools/kiem_loi_ta.py` nhận file lời tả `#CANH` (tranh cả cảnh, không bảng món, không nền hồng) và thêm câu về góc nhìn sân khấu; `chung/gen.sh` ghi đúng loại ảnh trong lời nhắn gửi Daniel. Mẫu lời tả: `chung/gen/prompts/_mau-tranh-boi-canh.txt`. Ngân sách một bối cảnh: 1 tranh (gen lại tối đa một lần), 2 tấm kín, 1 tấm sửa. Bối cảnh đã duyệt không đổi.
- **Gọn lại các phần luật vừa thêm (phiếu P1126-11; Daniel: "review lại skill để làm gọn, ko để bị loạn những phần vừa thêm").** Skill 2, mục Vẽ đồ bằng Codex viết lại theo thứ tự làm, bỏ phần kể chuyện và số đo cũ (1.387 xuống 1.075 từ); skill 1, mục Cảnh mẫu của cảnh gom việc dựng bối cảnh mới vào một đoạn; thẻ luật 11 và 13 ngắn lại. Không đổi luật nào. Tám file luật: 32.081 từ lúc đầu ngày, 32.376 từ sau mọi thay đổi của ngày 26/11.
- **BỎ khung khuôn và bảng đổi món (phiếu P1126-08; Daniel: "mình đâu có nói làm như vậy đâu, cảnh mẫu là để nhìn vào học hỏi chứ ko phải là tái sử dụng lại như vậy").** Cơ chế này do một phiên tự thêm tối 25/11, không phải lời Daniel. Từ nay: bộ 8–12 khung mẫu chỉ để nhìn và học; không cảnh nào lấy bố cục, số món hay vị trí của một khung mẫu. Bối cảnh mới dựng theo BẢNG THIẾT KẾ của chính truyện mình (điều học được từ cả bộ, các lớp, từng món kèm loại và kết quả tra kho, màu), Daniel duyệt trước khi dựng: workflow `dung-canh-3d` dùng `chi_thiet_ke: true` và `duyet.thiet_ke` (tên cũ `chi_khuon` vẫn nhận; `chon` cũ chỉ có `khuon` và lời duyệt `bang_doi` bị từ chối, phải chạy lại lượt chọn mẫu). `chung/tools/do_mau_khuon.py` so với khoảng của NHIỀU khung cùng loại cảnh, chỉ in cảnh báo để tham khảo, không còn dòng LOI. Sửa theo: thẻ luật 11, luật rút gọn 17, skill 1 (Cảnh mẫu của cảnh), skill 2, skill 4, `CLAUDE.md` bước 5, `BAT-DAU-O-DAY.md`, `chung/tools/buoc.py`. Bối cảnh đã duyệt không đổi; bối cảnh mới sẽ không còn giống bố cục của một khung mẫu.
- **Lời tả Codex phải qua bước tra kho và chọn loại (phiếu P1126-06; Daniel: "lúc gen ảnh codex nó ko check luật 2d 3d để gen").** Công cụ mới `chung/tools/kiem_loi_ta.py`: file lời tả mở đầu bằng bảng món `#MON số | tên | loại | kho: …` (loại `phang`, `khoi-dun`, `khoi-tien`, `khoi-rap`, `tam-nen`). `chung/gen.sh` lấy lời tả qua công cụ đó: thiếu bảng thì không gọi Codex (mã thoát 4); món là khối được thêm câu "vẽ chính diện, không phối cảnh"; khi hết hạn mức ghi sẵn bản đã soát `gen/<tên>.png.loi-ta.txt` để gửi Daniel. Workflow `dung-canh-3d` và skill 2 (mục Vẽ đồ bằng Codex) ghi theo; lời tả mẫu mới `chung/gen/prompts/_mau-tam-kin.txt`. Lời tả đang dở trong `gen/prompts/` phải thêm bảng món mới gen tiếp được. Mức 12–20 món một tấm đã thử: 19 món cắt đủ. Hình đã dựng không đổi.
- **Bóng** (skill 1): đồ vật ở chỗ đèn không tới thì không cần bóng.
- **Ánh sáng** (thẻ luật điều 5, luật rút gọn 19, bảng chấm mục 3 và 8): người vẽ đúng màu riêng; đồ cạnh nguồn sáng không cháy trắng, quầng chỉ nhẹ.
- **Lớp** (thẻ luật điều 3): vật khác nhau xếp trước sau theo vị trí 3D, không ép thứ tự vẽ bằng số.

### Engine (dựng lại thì hình đổi)

- **Người vẽ đúng màu riêng, như video gốc.** `src/mould/Puppet3.tsx`, `src/lib3/look.tsx`: `NGUOI_AN_DEN = {sang: 0.05, mau: 0.15}`. Mọi cảnh có người dựng lại sẽ sáng hơn bản cũ; `lift` cho người gần như hết tác dụng.
- **Trần cho nguồn sáng tự phát.** `src/lib3/look.tsx`: `NGUON_SANG = {tranDenGan: 1.4, tranQuang: 0.2}`. Cảnh có lửa, đèn, nến dựng lại sẽ bớt cháy và bớt ánh ấm quanh nguồn sáng.
- **Bộ màu da đo từ video gốc.** `src/mould/palettes.ts`: `SKINS` là bảy tông (`porcelain`, `warm`, `light`, `fair`, `tan`, `brown`, `dark`). Nhân vật dùng `SKINS.*` đổi màu da khi dựng lại.
- **`Sprite` đứng trước người che được người.** `src/lib3/depth.tsx`: mỗi `Sprite` ghi thêm chiều sâu, prop mới `che` (mặc định bật). Chỉ cảnh có `Sprite` đứng trước người mới khác bản cũ.
- **Bỏ lớp ấm hậu kỳ mặc định.** `src/lib3/look.tsx`: `Finish` mặc định không còn phủ `#f3e2c4` 6 %. Mọi `Shot` không truyền `finish` dựng lại sẽ bớt ngả vàng. (Phiên shisui-1 sửa; Daniel cho giữ.)
- **Bóng người không còn cụt ở phiến lát, mép sàn.** `src/lib3/kit.tsx`: mặt đất thấp hơn chân tới 15 cm hoặc cao hơn tới 8 cm vẫn tính là đất (trước ±6 cm). (Phiên shisui-1 sửa; Daniel cho giữ.)
- **Núi một sắc.** `src/lib3/depth.tsx`: `paintPeak` thêm tuỳ chọn `motSac` (mặc định tắt, nơi khác không đổi). `src/demo/NuiTuyet.tsx`: dãy núi xa một sắc, bỏ 40 vệt tam giác, sườn không còn mảng chia dọc; bối cảnh núi tuyết dựng lại sẽ khác. (Phiên shisui-1 sửa; Daniel cho giữ.)
- **`Pic2D` nhận tham số màu `chinh` (phiếu P1126-09).** `src/lib3/flat.tsx`: `chinh={{sat, lum, tint, amount}}` chỉnh nhẹ màu riêng của một tấm ảnh, chồng lên phép khớp theo cảnh; số bị kẹp (sat 0,5–1,3; lum 0,6–1,2; amount 0–0,4) nên không đổi được sắc màu của ảnh. Không truyền thì hình không đổi một điểm ảnh (đã dựng so trước và sau). Đây là đường hợp lệ để chỉnh màu một ảnh, thay cho tự viết tấm ảnh và lọc màu (`kiem_cam.py` cấm). Món kho (`MonHang`) chưa có tham số này.

### Công cụ

- `chung/tools/kiem_mat.py`: thêm LOI `da-ngoai-bo` (mã màu da tự ghi, không thuộc `SKINS`); thêm cảnh báo `mat-mac-dinh`, `khep-mi`.
- `chung/tools/kiem_bong.py`: `xoay-nguoi` bắt cả `rotY` đi qua component bọc `Puppet3`. Cảnh báo `hai-den-bong` đếm thêm `DenBongPhong` của kênh lich-su. LOI mới `nguoc-sang-hai-den`: đèn khai ngược sáng có đổ bóng mà file còn đèn đổ bóng khác (kiểu lỗi bóng hai hướng ở phòng Berlin); chưa bắt đèn ngược sáng khai bằng `<Sun nguocSang>`, và soát theo file nên file chứa hai cảnh riêng có thể bị báo oan (ghi `hai-den:ok`). Chạy trên cả dự án không thêm lỗi nào.
- `chung/tools/kiem_cam.py` mới (phiếu P1126-07; Daniel: "agent tự tắt các tính năng ko theo engine nữa"): KIỂM CẤM cho file của kênh, `kiem_canh.py` tự gọi nên cổng trước khi gửi Daniel và người rà của workflow đều bắt. LOI `tat-bong` (`cast={false}` trên món không phải khối `B`), `loc-mau` (bộ lọc màu canvas/CSS), `ep-thu-tu` (`renderOrder` ghi tay), `tam-anh-tu-viet` (mesh phẳng có `map`, không đổ bóng); CANH `den-diem`, `lop-am`. Miễn một dòng: `cam:ok <lý do>`. Code có từ trước tính theo mốc `kenh/<kênh>/kiem-cam-moc.json` (lập 26/11: anime-analyst 324 chỗ, lich-su 330, phim-tv 297; năm file bối cảnh đang dựng dở không vào mốc và đang báo 15 lỗi). Workflow `dung-canh-3d`: khối CẤM ở đầu lời giao người dựng và người sửa. Hình không đổi.
- `chung/tools/khoa_chung.py`, `chung/tools/buoc.py`: mới (xem mục Repo và khoá).

### Kho chung

- Daniel duyệt giữ 13 món hang Kabuto (`src/lib3/khoiTuAnh.tsx`): đá vách hang, nhũ đá, tảng đá, bàn đá, giá gỗ, nến, lọ, bình gốm, hộp gỗ, cuộn giấy, kệ gỗ.

Thay đổi trước 26/11/2026: `chung/NHAT-KY-THAY-DOI.md`.
