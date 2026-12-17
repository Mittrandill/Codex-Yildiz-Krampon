"""Build the stepped marble fountain in Blender. Export compact indexed triangles for Three.js.
Run from P0 with blender -b -t 2 --factory-startup --python tools/fountain.py
"""
from pathlib import Path
import math
import json
import bpy

root = Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.unit_settings.system = 'METRIC'
palette = ['613f38','a66041','d99357','efb879','ffdea2','fff4ca','144a60','187287','2ea59c','6ed5bb','dffff0','e56e32']
materials = []
points,faces = [],[]
for color in palette:
    mat=bpy.data.materials.new(color)
    mat.diffuse_color=tuple((int(color[i:i+2],16)/255)**2.2 for i in [0,2,4])+(1,)
    materials.append(mat)

def section(name,rings,sides=24):
    offset=len(points)
    vertices,quads,colors=[],[],[]
    for row,(radius,z,shade) in enumerate(rings):
        for i in range(sides):
            theta=math.tau*(i+.5)/sides
            x,y=radius*math.cos(theta),radius*math.sin(theta)
            vertices.append((x,y,z))
            points.extend([round(1000*x),round(1000*z),-round(1000*y)])
            if not row:
                continue
            j=row*sides+i
            k=row*sides+(i+1)%sides
            quads.append([j-sides,k-sides,k,j])
            if isinstance(shade,list):
                col=shade[i%len(shade)]
            elif shade in (6,7,8,9,10,11):
                col=shade
            else:
                col=min(5,max(0,shade+round(-.94*math.cos(theta)+.36*math.sin(theta))))
            colors.append(col)
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(vertices,[],quads)
    for mat in materials:
        mesh.materials.append(mat)
    for poly,col in zip(mesh.polygons,colors):
        poly.material_index=col
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    mesh.calc_loop_triangles()
    for tri in mesh.loop_triangles:
        faces.extend([*(v+offset//3 for v in tri.vertices),colors[tri.polygon_index]])

section('Basamak',[(1.08,0,0),(1.08,.08,1),(1.03,.145,4),(.96,.145,4),(.96,.22,1),(.89,.27,4)])
section('Çini kuşak',[(.88,.2,0),(.94,.26,2),(.94,.42,[6,7,8,11]),(.99,.46,1),(1.032,.5,3),(1.032,.57,2),(.99,.612,4),(.814,.612,[4,4,5,4]),(.78,.55,3),(.78,.38,1)],32)
section('Su',[(.79,.48,0),(.74,.498,7),(.68,.501,9),(.55,.5,8),(.4,.501,7),(0,.501,8)])
section('Sütun',[(.365,.46,0),(.365,.57,1),(.296,.65,4),(.265,.68,3),(.211,.73,1),(.164,.93,3),(.219,1.0,4),(.212,1.07,[7,9]),(.16,1.114,2)],12)
section('Kurna',[(.147,1.074,0),(.37,1.15,2),(.45,1.24,3),(.48,1.302,1),(.474,1.347,4),(.367,1.347,5),(.32,1.292,2),(.0,1.301,9)],16)
section('Tepe',[(.119,1.25,0),(.15,1.381,2),(.122,1.43,4),(.057,1.48,2),(.092,1.552,3),(.05,1.66,4),(.0,1.71,5)],10)
bpy.ops.wm.save_as_mainfile(filepath=str(root/'tools'/'Cesme.blend'),compress=True)
(root/'assets'/'coast'/'fountain.json').write_text(json.dumps(dict(colors=palette,points=points,faces=faces),separators=(',',':')))
