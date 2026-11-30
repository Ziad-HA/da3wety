#!/usr/bin/env bash
# يبدل فيديو خلفية الأسامي (العرسان) في دعوة فيديو، ويطلع صورته.
# الاستخدام: scripts/set-couple-video.sh <الفيديو> [garden|pearl] [ثواني]
# من غير الاسم بيبدل فيديو "بوابة الجنينة".
set -euo pipefail
input="${1:?هات مسار الفيديو}"
name="${2:-garden}"
seconds="${3:-60}"   # قص من الآخر لو آخر لقطة مش حلوة
out="$(cd "$(dirname "$0")/.." && pwd)/public/curtain/${name}-couple"
# أي مقاس بيتحول لـ 720x1280 بالطول، من غير صوت
ffmpeg -v error -y -i "$input" -t "$seconds" -an \
  -vf "scale=720:1280:force_original_aspect_ratio=increase:flags=lanczos,crop=720:1280" \
  -c:v libx264 -crf 29 -preset slow -pix_fmt yuv420p -movflags +faststart "$out.mp4"
ffmpeg -v error -y -i "$out.mp4" -frames:v 1 -q:v 3 "$out.jpg"
size=$(ffprobe -v error -select_streams v -show_entries stream=width,height -of csv=s=x:p=0 "$input")
echo "تم: $out.mp4 (المقاس الأصلي $size)"
