import { crc32 } from 'node:zlib'

/** 1 January 1980, the first day a ZIP can write: the same files always give the same archive. */
const EPOCH = 0x00_21

/**
 * Packs files in a ZIP, without compressing them: almost all of them are PNG and PDF, which would not get smaller.
 * @param files Their path in the archive and their content. The paths are plain ASCII.
 * @returns The archive.
 */
export function zip(files: { path: string, content: Buffer }[]): Buffer {
  const parts: Buffer[] = []
  const directory: Buffer[] = []
  let offset = 0
  for (const { path, content } of files) {
    const name = Buffer.from(path)
    // Version, flags, method, time, day, checksum, both sizes, length of the name and of the extra field: the same
    // bytes stand before the file and in the directory at the end.
    const header = Buffer.alloc(26)
    header.writeUInt16LE(20, 0)
    header.writeUInt16LE(EPOCH, 8)
    header.writeUInt32LE(crc32(content), 10)
    header.writeUInt32LE(content.length, 14)
    header.writeUInt32LE(content.length, 18)
    header.writeUInt16LE(name.length, 22)
    parts.push(Buffer.from('PK\u0003\u0004'), header, name, content)
    const place = Buffer.alloc(14)
    place.writeUInt32LE(offset, 10)
    directory.push(Buffer.from('PK\u0001\u0002'), Buffer.from([20, 0]), header, place, name)
    offset += 30 + name.length + content.length
  }
  const entries = Buffer.concat(directory)
  const end = Buffer.alloc(18)
  end.writeUInt16LE(files.length, 4)
  end.writeUInt16LE(files.length, 6)
  end.writeUInt32LE(entries.length, 8)
  end.writeUInt32LE(offset, 12)
  return Buffer.concat([...parts, entries, Buffer.from('PK\u0005\u0006'), end])
}
