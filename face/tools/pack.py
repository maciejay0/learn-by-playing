"""把 ICT-FaceKit（MIT，USC ICT）的 OBJ 压成 face.bin。
用法：python3 pack.py <放 OBJ 的文件夹> face.bin，再把 face.bin 用 base64 编码放进 ../face-data.js
格式：uint32 头长度，JSON 头，然后依次是 pos(int16)、idx(uint16)、每个表情的稀疏位移(下标 uint16 + int16*3)"""
import sys, json, struct, glob, os
import numpy as np
src, out = sys.argv[1:3]
def load(p, faces=False):
    v, f, m, cur = [], [], [], ''
    for l in open(p):
        if l.startswith('v '): v.append([float(x) for x in l.split()[1:4]])
        elif faces and l.startswith('f '): f.append([int(x.split('/')[0]) - 1 for x in l.split()[1:]])
    return np.array(v), f
V, F = load(src + '/generic_neutral_mesh.obj', True)
# 名字：多边形范围（见 ICT-FaceKit README）
G = dict(skin=[(0, 9230), (9230, 11144), (13226, 14034)], sock=[(11144, 13226)], gum=[(14034, 17006)], teeth=[(17006, 21496)],
         sclera=[(21496, 22296), (23094, 23894)], iris=[(22296, 23094), (23894, 24692)], lash=[(25304, 26384)])
tri, groups = [], {}
for g, rs in G.items():
    a = len(tri)
    for s, e in rs:
        for f in F[s:e]:
            for i in range(1, len(f) - 1): tri.append((f[0], f[i], f[i + 1]))
    groups[g] = [a * 3, (len(tri) - a) * 3]
tri = np.array(tri)
used = np.unique(tri); mp = -np.ones(len(V), int); mp[used] = np.arange(len(used))
V0 = V[used]; tri = mp[tri]
c = (V0.min(0) + V0.max(0)) / 2; s = 32000 / np.abs(V0 - c).max()
buf = [np.round((V0 - c) * s).astype('<i2').tobytes(), tri.astype('<u2').tobytes()]
if len(buf[0]) % 4: buf[0] += b'\0\0'
if len(buf[1]) % 4: buf[1] += b'\0\0'
shapes = {}; off = sum(map(len, buf))
for p in sorted(glob.glob(src + '/*.obj')):
    n = os.path.basename(p)[:-4]
    if n.startswith('generic'): continue
    d = np.round((load(p)[0][used] - V0) * s).astype(int)
    k = np.nonzero(np.abs(d).max(1) > 12)[0]
    b = k.astype('<u2').tobytes(); b += b'\0' * (-len(b) % 4); b2 = d[k].astype('<i2').tobytes(); b2 += b'\0' * (-len(b2) % 4)
    shapes[n] = [off, len(k), off + len(b)]; buf += [b, b2]; off += len(b) + len(b2)
h = json.dumps(dict(nv=len(used), ni=tri.size, scale=1 / s, groups=groups, shapes=shapes, idx=len(buf[0]))).encode(); h += b' ' * (-(len(h) + 4) % 4)
open(out, 'wb').write(struct.pack('<I', len(h)) + h + b''.join(buf))
print(len(used), tri.size // 3, os.path.getsize(out), V0.min(0), V0.max(0), c)
for n, v in shapes.items(): print(n, v[1], end='; ')
