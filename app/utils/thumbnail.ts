/**
 * The small copy of a project image or video poster, written beside it by `scripts/media-thumbs.sh`: 640 px wide at
 * most, for the modal's tiles and the cards (decision 83). The lightbox keeps the full file.
 * @param source The full file's URL, a `.webp` under `/projects/`.
 * @returns The thumbnail's URL.
 */
export function thumbnailOf(source: string): string {
  return source.replace(/\.webp$/, '.thumb.webp')
}
