#!/usr/bin/env bash
# Writes a small copy of every project image and video poster, `<name>.thumb.webp`, 640 px wide at most (decision 83).
# The project modal's tiles and the cards on a 1x screen show it: the full files (up to 1600 px) only load when they
# are opened in the lightbox, or on a 2x screen for a card. Run it after adding media under public/projects/; it skips
# thumbnails newer than their source. Needs ffmpeg with libwebp.
set -euo pipefail
cd "$(dirname "$0")/../public/projects"
find . -name '*.webp' ! -name '*.thumb.webp' | while read -r source; do
  thumb="${source%.webp}.thumb.webp"
  [[ -f "$thumb" && "$thumb" -nt "$source" ]] && continue
  ffmpeg -nostdin -loglevel error -y -i "$source" -vf "scale='min(640,iw)':-2" -c:v libwebp -quality 78 "$thumb"
done
