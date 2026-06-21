"""生成 TabBar 占位图标"""
import struct, zlib, os

def create_png(filepath, r, g, b):
    width, height = 81, 81
    raw_data = b''
    for y in range(height):
        raw_data += b'\x00'
        for x in range(width):
            raw_data += struct.pack('BBBB', r, g, b, 255)

    def chunk(ctype, data):
        c = ctype + data
        return struct.pack('>I', len(data)) + c + struct.pack('>I', zlib.crc32(c) & 0xffffffff)

    png = b'\x89PNG\r\n\x1a\n'
    png += chunk(b'IHDR', struct.pack('>IIBBBBB', width, height, 8, 6, 0, 0, 0))
    png += chunk(b'IDAT', zlib.compress(raw_data))
    png += chunk(b'IEND', b'')

    with open(filepath, 'wb') as f:
        f.write(png)

base = os.path.dirname(os.path.abspath(__file__))
icons = [
    ('tab-home.png', 0x99, 0x99, 0x99),
    ('tab-pet.png', 0x99, 0x99, 0x99),
    ('tab-record.png', 0x99, 0x99, 0x99),
    ('tab-mine.png', 0x99, 0x99, 0x99),
    ('tab-home-active.png', 0x4F, 0x6E, 0xF7),
    ('tab-pet-active.png', 0x4F, 0x6E, 0xF7),
    ('tab-record-active.png', 0x4F, 0x6E, 0xF7),
    ('tab-mine-active.png', 0x4F, 0x6E, 0xF7),
]

for name, r, g, b in icons:
    create_png(os.path.join(base, name), r, g, b)
    print(f'Created: {name}')

print('Done! 8 icons generated.')
