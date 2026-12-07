# Workflow `video-script` — hướng dẫn dùng

File workflow: `/Users/daniel/.claude/video-script-kit/.claude/workflows/video-script.js`
Style packs: `/Users/daniel/.claude/video-script-kit/styles\*.md` (mỗi phong cách / kênh một file, khoảng 1–2k token)

## Đầu vào cần có
1. **Style pack**: một file trong thư mục này. Khi chạy, Claude đọc file rồi truyền nội dung vào `style_text`.
2. **Idea**: chủ đề hoặc premise, kèm các điểm bắt buộc giữ và góp ý trước đó của bạn.

## Các chế độ (mode)

| mode | Dùng khi | Agent (tối đa) | Ước tính token* |
|---|---|---|---|
| `style` | Tạo style pack mới từ script hoặc transcript mẫu (chạy 1 lần cho mỗi phong cách) | 1 style builder (effort medium) | 30–60k, một lần |
| `short` | Video ngắn ≤ 3 phút | 2 writer + 2 auditor + 1 editor + 1 verifier + 1 fixer = 7 | 80–150k |
| `short` + `drafts: 1` | Bản rẻ hơn | 1 + 1 + 1 + 1 + 1 = 5 | 50–90k |
| `short` + `drafts: 1, verify: false` | Rẻ nhất | 3 | 30–50k |
| `outline` | Dàn ý cho video dài, để bạn duyệt trước | 1 outliner + 1 outline auditor | 15–30k |
| `long` | Video dài; nên truyền `outline_text` đã duyệt | Mỗi 2.500 từ 1 chunk writer, + 1 verifier + 1 patch fixer | 10 phút: 50–100k; 30 phút: 120–220k |
| `translate` | Dịch bản đã duyệt sang ngôn ngữ cuối | 1 translator + 1 trimmer (nếu quá dài) | Ngắn: 10–20k; dài: 30–60k |
| `review` | Rà **hành văn** một kịch bản có sẵn bằng Fable: bớt giọng máy, bớt câu dịch từng chữ Anh ↔ Việt | 1 prose reviewer (Fable, effort medium) | Chưa đo |

*Ước tính thô ở effort low. Sẽ chỉnh lại sau vài lần chạy thật.

## Quy trình gợi ý
- **Video ngắn:** `short` → bạn đọc và góp ý → (nếu cần) chạy `short` lại kèm góp ý trong `idea` → `translate`
- **Video dài:** `outline` → bạn duyệt hoặc sửa dàn ý → `long` (kèm `outline_text`) → bạn đọc → `translate`
- **Phong cách mới:** `style` (kèm `references` là các file transcript hoặc script mẫu) → lưu kết quả thành file `.md` mới ở đây

## Tham số chính

| tham số | mặc định | ý nghĩa |
|---|---|---|
| `idea` | (bắt buộc) | ý tưởng + điểm bắt buộc giữ |
| `style_text` | (bắt buộc) | nội dung style pack |
| `kind` | `fiction` | `nonfiction`: auditor kiểm tra cả độ chính xác, đánh dấu [NEEDS SOURCE]; thêm `web_check: true` để tra web tối đa 5 ý |
| `lang` / `final_lang` | Vietnamese / English | ngôn ngữ viết nháp / ngôn ngữ của video |
| `target_words` hoặc `duration_sec` | short 650, long 1500 | độ dài tính bằng từ của ngôn ngữ cuối |
| `wpm` | short 250, long 150 | tốc độ đọc, dùng để quy đổi thời lượng |
| `drafts` | 2 | số writer ở chế độ short (1 hoặc 2) |
| `verify` | true | false để bỏ verifier và fixer |
| `rules` | [] | luật riêng của dự án, ưu tiên hơn style pack |
| `effort`, `audit_effort`, `edit_effort`, `style_effort` | low, low, low, medium | gợi ý: `audit_effort: "medium"` nếu truyện nặng logic |
| `outline_text` | | dàn ý đã duyệt (cho mode long) |
| `chunk_words` | 2500 | số từ tối đa mỗi chunk writer viết (mode long) |
| `references` | | danh sách đường dẫn file mẫu (mode style) |
| `source_path` / `source_text` | | bản đã duyệt cần dịch (mode translate) |
| `dryRun` | false | true để chỉ in kế hoạch, 0 agent, 0 token |
| `voice_samples` | | **mẫu giọng**: các đoạn do chính chủ kênh viết hoặc đã duyệt (chép nguyên văn). Đây là thước đo hành văn cho người viết và người soát |
| `craft` | true | false để tắt phần "cách viết" có sẵn (xem mục dưới) |
| `craft_notes` | | ghi chú thêm về giọng của kênh |
| `prose_review` | false | `true` để thêm bước Fable rà hành văn vào cuối `short`, `long`, `translate` (thêm 1 agent) |
| `apply_review` | false | `true` để áp luôn các chỉnh sửa; mặc định chỉ đề xuất, kết quả có sẵn `revised_script` để xem |
| `source_text` / `source_path` | | kịch bản cần rà (mode review). Dùng `source_text` thì code kiểm được từng chỉnh sửa; dùng `source_path` thì chỉnh sửa chưa được kiểm |
| `counterpart_text` / `counterpart_path` | | bản ở ngôn ngữ kia, để bắt câu bê nguyên cấu trúc (mode review) |
| `keep` | [] | các quyết định hoặc câu không được đổi |
| `review_lang` | tự nhận | ngôn ngữ của kịch bản (mode review) |
| `notes_lang` | Vietnamese | ngôn ngữ của nhận xét; lời sửa vẫn theo ngôn ngữ kịch bản |
| `review_model`, `review_effort`, `review_tolerance` | fable, medium, 3 | model, effort, và độ dài được lệch tối đa (%) |

## Cách viết có sẵn trong workflow (22/11/2026, sau tập Doctor Doom)
Lời do AI viết ở tập Doctor Doom đúng ngữ pháp nhưng là tiếng Anh thay chữ Việt. Bản sửa đầu tiên của workflow là một danh sách luật cấm và con số (trần độ dài câu, cấm ", và", cấm "rằng"…); Daniel bác: "mấy cái luật đó máy móc quá, cái quan trọng nhất là hành văn tiếng việt chứ ko phải là dịch máy móc từ tiếng anh qua". Bản hiện tại làm theo nguyên tắc, không theo danh sách:
- **Không dịch, mà kể lại.** Khi `lang` là Vietnamese, mọi agent nhận lời dặn viết bằng tiếng Việt: đọc dữ kiện cho nắm chuyện, gấp tài liệu lại, kể bằng lời của mình cho người Việt nghe; nguồn tiếng nước ngoài chỉ để kiểm tên, số, sự việc; câu nào dịch ngược sang tiếng Anh khớp từng chữ thì viết lại; đọc thầm thành tiếng trước khi nộp.
- **Mẫu giọng là thước đo.** Truyền `voice_samples` (đoạn chủ kênh tự viết hoặc đã duyệt). Agent học giọng của mẫu, không chép câu. Với kênh cutout3d, lấy từ `shorts-claude/rover-lab/voice_notes.md` và các chương Daniel đã sửa.
- **Người soát nghe bằng tai**: trích câu nghe ra là câu dịch hay câu viết, kèm cách một người Việt sẽ kể; không chấm bằng độ dài câu hay danh sách từ cấm.
- **Bảng dữ kiện trong dàn ý** ghi dữ kiện bằng lời thường, không phải câu dịch của nguồn; không bê lời, câu đùa, câu chuyển của nguồn.
- Vài điều chung vẫn giữ, viết thành một đoạn ngắn: chương sau kể tiếp chứ không nói lại ý cuối chương trước và không "gặp một người." rồi "Người đó là…"; gợi ý hình trong dàn ý không đọc thành lời; không gài-trả, bộ đếm, điệp khúc trừ khi style pack hoặc `rules` yêu cầu; người soát không tự sửa dữ kiện theo trí nhớ khi đã có nguồn chuẩn.
- `prose_stats` trong kết quả (số câu, số tiếng trung bình mỗi câu, câu dài nhất) chỉ để người đọc tham khảo; agent không nhận các số này và chúng không phải luật.
- Bản cũ của workflow: `video-script-kit/backup/video-script.truoc-2026-11-22.js`. Bản gốc ở đây và bản copy ở `shorts-claude/.claude/workflows/` phải giống nhau.
- Báo cáo rà dẫn tới thay đổi này: `shorts-claude/rover-lab/episodes/doom/build/script_review/2026-11-22/hanh-van-fable.md`.

## Rà hành văn bằng Fable (mode `review`, thêm 23/11/2026)
Daniel muốn bớt giọng máy và không dịch từng câu, từng chữ giữa tiếng Anh và tiếng Việt. Bước này **ưu tiên cách viết hơn độ chính xác**: Fable không kiểm dữ kiện, nhưng cũng không được đổi tên, số, sự việc hay thêm chi tiết.
- Fable nghe như người bản ngữ: dấu hiệu văn máy có thật trong kịch bản, câu còn giữ khung của ngôn ngữ kia (thử nói ngược sang tiếng kia, khớp từng chữ là câu dịch), nhịp câu, kiểu mở và kết lặp lại, cảm xúc tự có hay bị nói ra. Không dùng danh sách từ cấm.
- Kết quả: điểm, nhận xét, các lỗi chính, câu nên giữ, và danh sách chỉnh sửa tìm-thay. Code chỉ nhận chỉnh sửa có đoạn tìm xuất hiện đúng một lần; đoạn lỗi nằm ở `rejected_patches`.
- **Mặc định không tự sửa kịch bản.** Claude tóm tắt, nêu chỗ nên và không nên theo, Daniel duyệt rồi mới áp dụng.
- Quy trình gợi ý: viết xong (`short` hoặc `long`) → `review` → Daniel chọn → áp dụng → (nếu có) `translate` với `prose_review: true`.

## Dùng ở project khác
- File hướng dẫn chung `~/.claude/CLAUDE.md` (khoảng 1 KB) được nạp vào mọi phiên ở mọi project. File này bảo Claude dùng workflow này theo đường dẫn tuyệt đối, giới hạn tối đa 7 agent ở effort low, và phải hỏi trước nếu muốn chạy nhiều hơn. Vì vậy không cần copy workflow sang từng project.
- **Đừng di chuyển hoặc xóa** `/Users/daniel/.claude/video-script-kit/.claude/workflows/video-script.js` và thư mục `/Users/daniel/.claude/video-script-kit/styles\`. Nếu cần chuyển chỗ, sửa lại đường dẫn trong file CLAUDE.md chung.

## Style pack đang có
- `gneef-kid-story.md`: truyện giả tưởng "In this world…" kể ngôi thứ nhất (gneef / GreenBroRants).
- `tyler-true-story.md`: chuyện có thật 22–30 giây kiểu Tyler. Đây là chuỗi video Roblox của kênh **Marcus Clips** (video đầu: cô bé bị gửi qua bưu điện). Chạy với `kind: "nonfiction"`, `lang: "English"`, `target_words` khoảng 115.

## Cách nhắn Claude
- "chạy video-script, mode short, style gneef-kid-story, idea: …"
- "chạy video-script, mode outline, style <tên>, video 12 phút, idea: …"
- "tạo style pack mới tên <tên> từ các file: …"
- "cho Fable rà hành văn kịch bản <file>" (mode `review`)
- "chạy video-script, mode long, có rà hành văn" (`prose_review: true`)

Code tự đếm độ dài, nên không tốn agent cho việc này. Workflow không tự ghi file: Claude lưu kết quả vào `/Users/daniel/.claude/video-script-kit/scripts\...` sau khi chạy xong.
