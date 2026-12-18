"""Yelburnu exteriors. Run in P0 with blender -b --factory-startup -t 3 --python tools/sokak.py."""
import bpy, math, struct, random, gzip
from pathlib import Path
from math import sin, cos, tau
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.unit_settings.system='METRIC'
out = Path(__file__).resolve().parents[1] / "sokak"
rand = random.Random(7)
pack = bytearray()
vertices, faces, paints = [], [], []
cream='fff2cf'
oak='77402b'
dark='372833'
iron='263738'
gold='da9640'
stone=['b99678','e6c7a2','c29f85','bea693','d8ba9b','e7ceb6']
terracotta=['b84f32','dc7540','c65631','e48752','cd6036']
def shape(verts,polys,col):
    start=len(vertices)
    vertices.extend((x,-z,y) for x,y,z in verts)
    for f in polys:
        faces.append([i+start for i in f])
        paints.append(col)
def box(col,x,y,z,w,h,d,tilt=0,turn=0):
    vs=[]
    for i in range(8):
        a,b,c=((.5 if i & (1<<j) else -.5)*v for j,v in enumerate([w,h,d]))
        b,c=b*cos(tilt)-c*sin(tilt),c*cos(tilt)+b*sin(tilt)
        vs.append((x+a*cos(turn)+c*sin(turn),y+b,z+c*cos(turn)-a*sin(turn)))
    shape(vs,[(0,2,3,1),(4,5,7,6),(0,4,6,2),(1,3,7,5),(0,1,5,4),(2,6,7,3)],col)
def lathe(col,x,z,profile,n=16):
    vs=[(x+r*sin(i*tau/n),y,z+r*cos(i*tau/n)) for y,r in profile for i in range(n)]
    polys=[]
    for j in range(0,len(vs)-n,n):
        for i in range(n):
            a,b=j+i,j+(i+1)%n
            polys.append([a,b,b+n,a+n])
    polys.append(list(reversed(range(n))))
    polys.append(list(range(len(vs)-n,len(vs))))
    shape(vs,polys,col)
def save(name,bevel=0):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(vertices,[],faces)
    palette=list(dict.fromkeys(paints))
    for col in palette:
        mat=bpy.data.materials.get(col) or bpy.data.materials.new(col)
        mat.diffuse_color=[(v/255)**2.2 for v in bytes.fromhex(col)]+[1]
        mesh.materials.append(mat)
    for f,p in zip(mesh.polygons,paints): f.material_index=palette.index(p)
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    if bevel:
        mod=obj.modifiers.new("Yuvarlatılmış kenar","BEVEL")
        mod.width=bevel
        mod.segments=1
        mod.use_clamp_overlap=False
        mod.limit_method='ANGLE'
    deps=bpy.context.evaluated_depsgraph_get()
    m=obj.evaluated_get(deps).data
    m.calc_loop_triangles()
    # Position (mm), flat local normal, sRGB colour. Split vertices only at hard edges.
    stream=bytearray()
    idx=bytearray()
    used={}
    for tri in m.loop_triangles:
        a,b,c=tri.normal
        normal=[round(v*127) for v in (a,c,-b)]
        rgb=bytes.fromhex(palette[tri.material_index])
        for i in tri.vertices:
            key=(i,*normal,rgb)
            if key not in used:
                used[key]=len(used)
                x,y,z=m.vertices[i].co
                stream.extend(struct.pack('<3h3b',round(1000*x),round(1000*z),round(-1000*y),*normal)+rgb)
            idx.extend(struct.pack('<I',used[key]))
    print(name,len(used),len(idx)//12)
    pack.extend(struct.pack('<16sII',name.encode(),len(used),len(idx)//4)+stream+idx)
    obj.location.x=10*(len(bpy.data.objects)-1)
    vertices.clear()
    faces.clear()
    paints.clear()

def window(x,y,trim,balcony=False):
    h=2.12 if balcony else 1.37
    box(dark,x,y,-.003,1.29,h+.22,.12)
    box('35515c',x,y,.058,1.04,h,.027)
    for s in [-1,1]:
        box('6b8790',x+s*.25,y+h*.25,.077,.475,h*.46,.021)
        box('ffe5bd',x+s*.36,y-h*.24,.081,.22,h*.44,.021)
        box(cream,x+s*.54,y,.09,.092,h+.1,.12)
        box(trim,x+s*.896,y,.08,.546,h+.17,.101)
        for k in range(round(h/.114)):
            box(trim,x+s*.896,y-h/2+.056+k*.114,.139,.43,.106,.033,-.37)
        for j in [-1,1]:
            box(iron,x+s*.78,y+j*h*.34,.168,.24,.038,.024)
        box(cream,x,y+s*h/2,.09,1.14,.082,.13)
    box(cream,x,y,.1,.047,h,.09)
    box(cream,x,y,.106,1.11,.052,.091)
    box('e6c69e',x,y-h/2-.104,.124,1.49,.138,.354)
    box(cream,x,y+h/2+.153,.083,1.48,.13,.253)
    if not balcony:
        box('ab4c32',x,y-h/2+.019,.26,.98,.19,.23)
        box('eb8b54',x,y-h/2+.122,.26,1.023,.053,.27)

def door(trim):
    box(dark,0,1.221,.009,1.58,2.5,.11)
    box(trim,0,1.065,.087,1.236,2.13,.143)
    for s in (-1,1):
        box('f1d8b1',s*.727,1.19,.124,.19,2.44,.22)
        for y in [.49,1.5]:
            box('293f41',s*.277,y,.162,.449,.785,.039)
            box(trim,s*.277,y,.194,.37,.706,.058)
    for k in range(5):
        box(gold,(k-2)*.225,2.289,.122,.033,.251,.04)
    box(cream,0,2.47,.116,1.88,.146,.29)
    box('c99d77',0,2.571,.154,1.96,.064,.39)
    lathe(gold,.445,.232,[(.926,.053),(1,.064),(1.061,.048)],10)
    box('ded0ad',0,.026,.17,1.69,.143,.64)

def balcony():
    for s in (-1,1):
        box(oak,s*1.65,2.682,.528,.148,1.32,.161,-.85)
        for k in range(6):
            box(iron,s*2.246,3.556,.181*k+.126,.027,.921,.029)
        box(iron,s*2.246,4.02,.59,.052,.059,1.18)
    box('e2ceb5',0,3.032,.55,4.72,.173,1.33)
    box('ffc689',0,3.125,.55,4.75,.052,1.346)
    for k in range(29):
        x=.16*(k-14)
        box(iron,x,3.575,1.15,.027,.917,.032)
        if k%2==0:
            lathe(iron,x,1.15,[(3.45,.021),(3.59,.054),(3.72,.021)],6)
    for y in [3.23,3.88,4.02]:
        box(iron,0,y,1.15,4.59,.055,.055)
    box(oak,0,4.079,1.15,4.66,.067,.081)

def house(name,col,trim,floors,store=False):
    h=floors*3.05
    box(col,0,(h-2.1)/2,-2.65,7.4,h+2.1,5.3)
    for i in range(7):
        for j in range(12):
            box(rand.choice(stone),-.305*i% .61-3.645+j*.615,.54-i*.292,.005,.603,.28,rand.uniform(.076,.127))
    for s in [-1,1]:
        for k in range(round(h/.34)):
            box('efd5b6' if k%2 else 'fff0ca',s*3.57,.17+k*.34,-.132,.32 if k%2 else .383,.325,.34)
        for z in [-1.72,-3.91]:
            for f in range(floors):
                y=1.55+f*3.05
                box(trim,s*3.696,y,z,.104,1.55,1.26)
                box('3e5c63',s*3.751,y,z,.036,1.38,1.062)
                box(cream,s*3.784,y,z,.068,1.42,.051)
                box(cream,s*3.784,y,z,.072,.045,1.061)
                for t in [-1,1]:
                    box(cream,s*3.737,y+t*.785,z,.24,.12,1.467)
        if store:
            box(trim,s*2.144,1.363,.072,2.514,2.305,.183)
            for j in [-1,0,1]:
                box('263b3b',s*2.144+j*.753,1.423,.179,.695,1.958,.06)
                box('547879',s*2.144+j*.753,2.101,.223,.695,.44,.04)
                box('ce8243',s*2.144+j*.753,.582,.219,.676,.188,.056)
        else: window(s*2.219,1.562,trim)
        if floors==2: window(s*2.278,4.579,trim)
    door(trim)
    if floors==2:
        box('e9c39f',0,2.956,.022,7.49,.145,.134)
        window(0,4.277,trim,True)
        if not store: balcony()
    if store:
        for k in range(21):
            awning=trim if k%2==0 else 'fff1cb'
            box(awning,(k-10)*.342,2.59,.767,.342,.056,1.7,.312)
            box(awning,(k-10)*.342,2.229,1.546,.342,.213,.055)
        for s in (-1,1):
            box(oak,s*3.36,2.062,.78,.063,1.718,.059,-1.101)
    box(oak,0,h-.09,-2.65,7.59,.153,5.55)
    for j in range(18): box(oak,(j-8.5)*.426,h-.118,.238,.105,.143,.52)
    for s in [-1,1]:
        box('9c4933',0,h+.514,-2.65+s*1.548,8.05,.16,3.31,.316*s)
    box(cream,2.722,h+.855,-2.224,.68,1.846,.65)
    box('d9ae8f',2.722,h+1.75,-2.224,.8,.164,.76)
    for i in [-1,1]: lathe('b54f31',2.72+i*.165,-2.22,[(h+1.79,.13),(h+2.05,.132),(h+2.11,.154)])
    save(name,.009)
house("konak",'fff3da','216673',2)
house("ev",'f7ead0','316693',1)
house("lokanta",'f0c190','ba4931',2,True)
house("kahve",'f6e6c6','35705a',1,True)
# Reusable curved clay pantiles on each roof slope, including the ridge.
for i in range(38):
    x=(i-18.5)*.212
    for side in [-1,1]:
        for j in range(8):
            z=j*.39
            vs=[(x+.105*sin(k*.62-1.55),.082+.326*(z+t)+.082*cos(k*.62-1.55)-.019*(t/.421),-2.65+side*(3.154-z-t))
                for t in (0,.421) for k in range(6)]
            shape(vs,[(k,k+1,k+7,k+6)[::side] for k in range(5)],rand.choice(terracotta))
    box(rand.choice(terracotta),x,1.186,-2.65,.216,.134,.292)
save('tiles')
lathe('bda185',0,0,[(-1,2.57),(.37,2.57),(.49,2.38),(1.2,2.38),(1.28,2.56),(1.46,2.56)],24)
lathe('fff5df',0,0,[(1.38,2.25),(10.9,1.43),(11.61,2.058),(11.85,2.058)],24)
lathe('c7402a',0,0,[(6,1.872),(8.07,1.711)],24)
lathe(iron,0,0,[(11.802,2.078),(12,2.078),(12,1.31),(12.44,1.31)],24)
lathe('ffdb75',0,0,[(12.42,1.21),(14.23,1.21)])
lathe('b53f27',0,0,[(14.21,1.49),(14.43,1.49),(15.46,.152)])
for j in range(16):
    a=j*tau/16
    box(iron,1.238*sin(a),13.351,1.238*cos(a),.089,1.786,.092)
    box(iron,1.968*sin(a),12.36,1.968*cos(a),.063,.971,.068)
    box(iron,1.931*sin(a+.196),12.827,1.931*cos(a+.196),.79,.056,.056,0,a+.196)
for k in range(3):
    box('20364a',0,3.16+k*3.09,2.1-.258*k,.45,1.2,.12,.085)
lathe(iron,0,0,[(15.3,.1),(16.54,.055)])
save('fener',.012)
with (out/'mahalle.bin.gz').open('wb') as f:
    f.write(gzip.compress(pack,6,mtime=0))
