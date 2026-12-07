# Bộ viết kịch bản (không thuộc phần chung bị khoá)

Bản lưu trên GitHub để các máy dùng cùng một bộ. Mỗi máy chạy từ các đường dẫn dưới đây, không chạy từ thư mục này:

| File ở đây | Chép tới (mỗi máy) |
|---|---|
| `kich_ban_api.py` | `~/WorkStation/Personal/video/shorts-claude/tools/kich_ban_api.py` |
| `video-script.js` | `~/.claude/video-script-kit/.claude/workflows/video-script.js` và `~/WorkStation/Personal/video/shorts-claude/.claude/workflows/video-script.js` |
| `styles/*.md` | `~/.claude/video-script-kit/styles/` |

Cài ở máy mới hoặc cập nhật (sau `git pull`):

    cd ~/WorkStation/Personal/video/shorts-claude/cutout3d/kich-ban
    cp kich_ban_api.py ../../tools/
    mkdir -p ~/.claude/video-script-kit/.claude/workflows ~/.claude/video-script-kit/styles ../../.claude/workflows
    cp video-script.js ~/.claude/video-script-kit/.claude/workflows/
    cp video-script.js ../../.claude/workflows/
    cp styles/*.md ~/.claude/video-script-kit/styles/

Khoá API: dòng `ANTHROPIC_API_KEY` trong `shorts-claude/.env` hoặc `video/.env` (script tìm cả hai). Không đưa `.env` lên repo, không để khoá trong `~/.zshrc`.
Thử khoá (ngoài sandbox, khoảng $0,001): `python3 ~/WorkStation/Personal/video/shorts-claude/tools/kich_ban_api.py --thu`

Luật chọn đường (ghi trong `~/.claude/CLAUDE.md` của mỗi máy): luôn chạy API trước. Nếu script thoát mã 3 thì chuyển sang workflow `video-script`. Mỗi tập chỉ dùng một đường. Sửa lời dặn ở một bên (`kich_ban_api.py` hoặc `video-script.js`) thì sửa cả bên kia, rồi chép lại vào đây và đẩy lên.
