"""Build the Yelburnu head and facial shape keys with Blender 4.5.

Run from P0 with blender -b --factory-startup -t 3 --python-exit-code 1 --python tools/yuz.py.
The game loads the evaluated mesh, not Blender. Re-export after editing the .blend
with the same command and -- --edited.
"""
import json
import sys
from math import sin, cos, exp, pi
from pathlib import Path

import bpy

root = Path(__file__).resolve().parents[1]
source = root / "tools" / "Yelburnu.blend"
# Horizontal sections in local millimetres, from chin to crown. The forehead,
# ear and jaw transitions line up with the existing animated street skeleton.
profile = [
    (-218, 12, 16, 102), (-212, 48, 54, 93), (-197, 73, 76, 80),
    (-179, 98, 98, 61), (-153, 120, 126, 39), (-139, 133, 144, 26),
    (-126, 143, 150, 23), (-114, 151, 160, 15), (-100, 159, 167, 9),
    (-88, 166, 175, 5), (-81, 169, 178, 4), (-74, 172, 181, 3),
    (-64, 175, 184, 2), (-49, 179, 187, 1), (-33, 181, 191, 0),
    (-16, 182, 194, 0), (0, 183, 196, 0), (20, 183, 197, 0),
    (40, 182, 197, 0), (68, 181, 195, 0), (105, 178, 184, 0),
    (148, 157, 159, 0), (183, 119, 119, 0), (209, 48, 48, 0),
]
# Concentrate loops at the nose, the eyelids and the corners of the mouth.
angles = [0, .052, .099, .153, .216, .293, .382, .475, .577, .68, .813, .98,
          1.22, 1.49, 1.83, 2.26, 2.71, pi]
angles += [-a for a in reversed(angles[1:-1])]


def sculpt(y, radius, depth, center, theta, key):
    x, z = radius*sin(theta), depth*cos(theta)+center
    def region(cx, cy, w, h):
        return exp(-(((abs(x)-cx)/w)**2 + ((y-cy)/h)**2))
    if key == 'jaw':
        x *= 1 + .234 * exp(-((y+166)/49)**2)
    if key == 'cheek':
        x *= 1 + .079 * exp(-((y+82)/66)**2)
    if cos(theta) > 0:
        # A single surface runs from the forehead over the bridge to the lips.
        z += 9*region(95,-60,59,37) - 11*region(72,-15,43,26)
        z += 4*region(65,29,64,22) - 3*region(135,15,32,28)
        z += 14*region(0,-41,23,60) + 31*region(0,-71,21,14)
        z += 12*region(19,-77,12,10) - 4*region(17,-91,9,7)
        z += 4*region(10,-108,9,19) + 5*region(0,-126,42,18)
        z -= 4*region(48,-121,16,15) + 3*region(0,-151,29,9)
        z += 7*region(0,-181,42,19)
        if key == 'cheek':
            z += 12*region(97,-72,54,42)
        if key == 'nose':
            z += 13*region(0,-44,24,41) + 15*region(0,-70,22,19) + 5*region(22,-78,13,14)
        if key == 'chin':
            z += 10*region(0,-186,71,25)
    if key == 'chin':
        y -= 16 * exp(-((y+218)/44)**2)
    return (x/1000, -z/1000, y/1000)


def make_head():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    def vertices(key):
        return [sculpt(*section, a, key) for section in profile for a in angles]
    count = len(angles)
    quads = []
    for i in range(len(profile)-1):
        for j in range(count):
            a, b = i*count + j, i*count + (j+1)%count
            quads.append([a,b,b+count,a+count])
    quads.append(list(reversed(range(count))))
    quads.append(list(range(count*(len(profile)-1), count*len(profile))))
    mesh = bpy.data.meshes.new("Yelburnu")
    mesh.from_pydata(vertices('base'), [], quads)
    obj = bpy.data.objects.new("Deniz", mesh)
    bpy.context.collection.objects.link(obj)
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    obj.shape_key_add(name='Basis')
    for name in ('jaw','cheek','nose','chin'):
        layer = obj.shape_key_add(name=name)
        layer.slider_min = -1
        for v,xyz in zip(layer.data,vertices(name)):
            v.co = xyz
    obj.modifiers.new("Yüzey", 'SUBSURF').levels = 1
    for poly in mesh.polygons:
        poly.use_smooth = True
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == 'VIEW_3D':
                area.spaces.active.region_3d.view_distance = .83
    bpy.ops.wm.save_as_mainfile(filepath=str(source), compress=True)


if '--edited' in sys.argv:
    bpy.ops.wm.open_mainfile(filepath=str(source))
else:
    make_head()
obj = bpy.data.objects['Deniz']
layers = obj.data.shape_keys.key_blocks
data = {}
for key in layers:
    for k in list(layers)[1:]:
        k.value = float(k == key)
    bpy.context.view_layer.update()
    evaluated = obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
    mesh = evaluated.to_mesh()
    coords = [round(f*10000) for v in mesh.vertices for f in (v.co.x, v.co.z, -v.co.y)]
    if key.name == 'Basis':
        data['xyz'] = coords
        mesh.calc_loop_triangles()
        data['triangles'] = [i for tri in mesh.loop_triangles for i in tri.vertices]
    else:
        data[key.name] = [v for i, (a,b) in enumerate(zip(coords,data['xyz'])) if a != b for v in (i,a-b)]
    evaluated.to_mesh_clear()
out = root/'sokak'/'yuz.json'
out.write_text(json.dumps(data, separators=(',',':'))+'\n')
print(out.name, len(data['xyz'])//3, 'vertices', len(data['triangles'])//3,'triangles')

