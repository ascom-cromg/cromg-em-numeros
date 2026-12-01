const table = new Uint32Array(256);
for (let index = 0; index < table.length; index++) {
  let value = index;
  for (let bit = 0; bit < 8; bit++) {
    value = value & 1 ? (value >>> 1) ^ 0xedb88320 : value >>> 1;
  }
  table[index] = value;
}

function crc32(bytes) {
  let checksum = 0xffffffff;
  for (const byte of bytes) checksum = (checksum >>> 8) ^ table[(checksum ^ byte) & 255];
  return (checksum ^ 0xffffffff) >>> 0;
}

const encoder = new TextEncoder();

export function makeZip(entries, timestamp = new Date()) {
  const local = [];
  const directory = [];
  let offset = 0;
  let directorySize = 0;
  const date = ((timestamp.getFullYear() - 1980) << 9) | ((timestamp.getMonth() + 1) << 5) | timestamp.getDate();
  const time = (timestamp.getHours() << 11) | (timestamp.getMinutes() << 5) | (timestamp.getSeconds() >> 1);

  entries.forEach(({ name, bytes }) => {
    const filename = encoder.encode(name);
    const checksum = crc32(bytes);
    const header = new DataView(new ArrayBuffer(30 + filename.length));
    header.setUint32(0, 0x04034b50, true);
    header.setUint16(4, 20, true);
    header.setUint16(6, 0x800, true);
    header.setUint16(10, time, true);
    header.setUint16(12, date, true);
    header.setUint32(14, checksum, true);
    header.setUint32(18, bytes.length, true);
    header.setUint32(22, bytes.length, true);
    header.setUint16(26, filename.length, true);
    new Uint8Array(header.buffer).set(filename, 30);
    local.push(header.buffer, bytes);

    const central = new DataView(new ArrayBuffer(46 + filename.length));
    central.setUint32(0, 0x02014b50, true);
    central.setUint16(4, 20, true);
    central.setUint16(6, 20, true);
    central.setUint16(8, 0x800, true);
    central.setUint16(12, time, true);
    central.setUint16(14, date, true);
    central.setUint32(16, checksum, true);
    central.setUint32(20, bytes.length, true);
    central.setUint32(24, bytes.length, true);
    central.setUint16(28, filename.length, true);
    central.setUint32(42, offset, true);
    new Uint8Array(central.buffer).set(filename, 46);
    directory.push(central.buffer);
    directorySize += central.byteLength;
    offset += header.byteLength + bytes.length;
  });

  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, entries.length, true);
  end.setUint16(10, entries.length, true);
  end.setUint32(12, directorySize, true);
  end.setUint32(16, offset, true);
  return new Blob([...local, ...directory, end.buffer], { type: 'application/zip' });
}
