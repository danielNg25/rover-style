#!/bin/bash
# Cài cầu nối "mở thư mục trong Finder" cho extension flow-gen, và khai các thư mục gen được mở. Chạy lại khi thêm thư mục gen:
#   bash cai-may.sh <mã extension> [thư mục gen …]
# Không ghi thư mục gen nào thì dùng ../chung/gen (cutout3d) nếu có. Danh sách lưu ở may/cac-gen.txt (riêng từng máy, không lên repo).
# Việc nó làm: ghi MỘT file khai báo vào thư mục NativeMessagingHosts của Chrome, trỏ tới may/mo.sh trong thư mục này.
[ -z "$1" ] && { echo "dùng: bash cai-may.sh <mã extension> [thư mục gen …]"; exit 1; }
D="$(cd "$(dirname "$0")" && pwd)"; chmod +x "$D/may/mo.sh"; ID="$1"; shift
DS="$D/may/cac-gen.txt"; touch "$DS"
[ $# -eq 0 ] && [ -d "$D/../chung/gen" ] && set -- "$D/../chung/gen"
for G in "$@"; do
  [ -d "$G" ] || { echo "Bỏ qua (không có thư mục): $G"; continue; }
  A="$(cd "$G" && pwd)"; grep -qxF "$A" "$DS" || echo "$A" >> "$DS"
done
case "$(uname)" in
  Darwin) NOI="$HOME/Library/Application Support/Google/Chrome/NativeMessagingHosts";;
  *) NOI="$HOME/.config/google-chrome/NativeMessagingHosts";;
esac
mkdir -p "$NOI"
cat > "$NOI/com.cutout3d.mo_thu_muc.json" <<JSON
{"name": "com.cutout3d.mo_thu_muc", "description": "flow-gen: mở thư mục gen", "path": "$D/may/mo.sh", "type": "stdio", "allowed_origins": ["chrome-extension://$ID/"]}
JSON
echo "Đã cài: $NOI/com.cutout3d.mo_thu_muc.json"
echo "Các thư mục gen mở được ($DS):"; sed 's/^/  /' "$DS"
echo "Gỡ: xoá file khai báo đó. Giờ bấm lại nút 'Mở thư mục' trong extension."
