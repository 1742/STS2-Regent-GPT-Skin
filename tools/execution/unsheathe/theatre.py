"""Round IV. Independent production based on the round III stage. See README."""
import bpy, sys, argparse, json
from pathlib import Path
HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[2]
sys.dont_write_bytecode=True
sys.path.insert(0,str(HERE))
sys.path.append(str(HERE.parent/'gesture'))
from puppet import *
from blocking import TAKES
from voidmesh import pose,parts,opening,stream
from bpy_extras.object_utils import world_to_camera_view

parser=argparse.ArgumentParser()
parser.add_argument('takes',nargs='+',choices=list(TAKES))
parser.add_argument('--version',default='v246')
parser.add_argument('--scratch',action='store_true')
parser.add_argument('--save',action='store_true')
parser.add_argument('--render',action='store_true')
parser.add_argument('--lock',action='store_true')
parser.add_argument('--width',type=int,default=768)
parser.add_argument('--step',type=int,default=1)
parser.add_argument('--pick',nargs='+',type=int)
args=parser.parse_args(sys.argv[sys.argv.index('--')+1:])
assert args.version[0]=='v' and int(args.version[1:])>=246
DEST=ROOT/'assets/character/execution/dawn'/args.version/'stage'
TMP=ROOT/'.godot/lord/unsheathe'/args.version
if args.scratch:
    assert not args.save
    DEST=TMP/'layout'
palette=dict(null='0A071D',rim='9266CE',edge='FFE2A0',ink='231B36',jet='372943',plum='574466',lilac='9A89B6',mist='E8E0F7',
             silver='F7F1FF',strand='C4B5DC',skin='FFE5D5',blush='E3A6A7',iris='835AC1',
             paper='FFFEF7',ivory='F3E9D9',rose='B36373',gold='FFCE52',glint='FFFFF8',crystal='AE83FF')
def linear(x):
    a=int(x,16)/255
    return a/12.92 if a<=.04045 else ((a+.055)/1.055)**2.4
def color(hex):return tuple(linear(hex[i:i+2]) for i in (0,2,4))
def obj(name,data,folder):
    o=bpy.data.objects.new(name,data)
    folder.objects.link(o)
    return o
def folder(name):
    c=bpy.data.collections.new(name)
    scene.collection.children.link(c)
    return c
def mesh_object(k,m,group):
    geo=bpy.data.meshes.new(k)
    geo.from_pydata(m.v,[],m.f)
    geo.update()
    for mat in materials.values(): geo.materials.append(mat)
    keys=list(materials)
    geo.polygons.foreach_set('material_index',[keys.index(c) for c in m.m])
    return obj(k,geo,group)

def anim(o,path,t):
    o.keyframe_insert(data_path=path,frame=t)
def transform(o,x,t):
    prev=o.rotation_quaternion.copy()
    p,q,s=x.decompose()
    q.make_compatible(prev)
    o.location=p
    o.rotation_quaternion=q
    anim(o,'location',t)
    anim(o,'rotation_quaternion',t)

def setup():
    global scene,materials
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    scene.world=bpy.data.worlds.new('Twilight')
    scene.world.color=color('434276')
    scene.render.engine='BLENDER_WORKBENCH'
    scene.render.film_transparent=True
    sh=scene.display.shading
    sh.light='FLAT'
    sh.color_type='MATERIAL'
    sh.show_specular_highlight=False
    sh.show_object_outline=False
    sh.show_cavity=False
    scene.display.render_aa='FXAA'
    scene.view_settings.view_transform='Standard'
    scene.render.resolution_x=args.width
    scene.render.resolution_y=args.width*9//16
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='PNG'
    scene.render.image_settings.color_mode='RGBA'
    scene.render.image_settings.compression=8
    scene.render.fps=24
    scene.render.filepath='//playblast/'
    scene.frame_start=0
    scene.sync_mode='FRAME_DROP'
    materials={}
    for name,col in palette.items():
        m=bpy.data.materials.new(name)
        m.diffuse_color=(*color(col),1.)
        materials[name]=m

def build(take,name):
    setup()
    N=take['frames']
    scene.frame_end=N-1
    for f,k in take['marks'].items():scene.timeline_markers.new(k,frame=f)
    arm=folder('01  /  Kinematics')
    wardrobe=folder('02  /  Lord')
    silk=folder('03  /  Overlap')
    lens=folder('04  /  Cameras')
    rig=obj('Lord • '+name,bpy.data.armatures.new('Body'),arm)
    rig.data.display_type='STICK'
    rig.show_in_front=True
    bpy.context.view_layer.objects.active=rig
    rig.select_set(True)
    mats=[pose(take,t) for t in range(N)]
    bind=pose(take,take['meet'])
    # Mesh segments point along +Z. Blender displays the bone down its local +Y.
    align=spin(90,X).to_4x4()
    bpy.ops.object.mode_set(mode='EDIT')
    for k,(parent,m,d) in bind.items():
        b=rig.data.edit_bones.new(k)
        b.head=m.translation
        b.tail=m@V((0,0,d))
        b.align_roll(m.to_3x3()@(-Y))
        if parent:b.parent=rig.data.edit_bones[parent]
    bpy.ops.object.mode_set(mode='OBJECT')
    rest={b.name:b.matrix_local.copy() for b in rig.data.bones}
    for k,(parent,frame,d) in bind.items():
        if k in ('Shard','Grip.R'):
            continue
        geom=parts(k)
        geom.v=[frame@v for v in geom.v]
        o=mesh_object(k,geom,wardrobe)
        o.parent=rig
        o.vertex_groups.new(name=k).add(list(range(len(geom.v))),1,'REPLACE')
        o.modifiers.new(name='Armature',type='ARMATURE').object=rig
    for t,ps in enumerate(mats):
        for k,(parent,m,d) in ps.items():
            b=rig.pose.bones[k]
            rel=(rest[k].inverted()@rest[parent]@(ps[parent][1]@align).inverted() if parent else rest[k].inverted())
            transform(b,rel@m@align,t)
            if k=='Shard':
                b.scale=(sample(take['swing'],t)[3],)*3
                anim(b,'scale',t)
    rig.hide_set(True)
    for t,ps in enumerate(mats):
        geom=stream(Mesh(),take,t,ps)
        if t==0:
            silk_obj=mesh_object('Drapery • eyes • void • grip • hidden blade',geom,silk)
            base=silk_obj.shape_key_add(name='F000',from_mix=False)
            keys=silk_obj.data.shape_keys
            keys.use_relative=False
            base.interpolation='KEY_LINEAR'
            step=0
        else:
            key=silk_obj.shape_key_add(name=f'F{t:03}',from_mix=False)
            key.data.foreach_set('co',[x for v in geom.v for x in v])
            key.interpolation='KEY_LINEAR'
            step=key.frame
        keys.eval_time=step
        anim(keys,'eval_time',t)
    cam=obj('01   /   Moving',bpy.data.cameras.new('Director'),lens)
    lock=obj('02   /   Fixed bearing',bpy.data.cameras.new('Study'),lens)
    for c in (cam,lock):
        c.rotation_mode='QUATERNION'
        c.data.sensor_fit='HORIZONTAL'
        c.data.clip_start=.02
        c.data.clip_end=80
        c.data.passepartout_alpha=1
    for t,ps in enumerate(mats):
        orbit,elev,bank,r,dx,dy,dz,mm=sample(take['lens'],t)
        root=ps['Pelvis'][1].translation
        for c in (cam,lock):
            if c==lock:
                # Hold world bearing, elevation, lens and distance. Track only the root.
                orbit,elev,bank,r,dx,dy,dz,mm=take.get('study',(-61,7,0,4.4,0,0,.14,30))
            at=root+V((dx,dy,dz))
            pos=at+polar(orbit,elev)*r
            aim=(at-pos).to_track_quat('-Z','Y').to_matrix()@spin(bank)
            transform(c,space(pos,aim),t)
            c.data.lens=mm
            anim(c.data,'lens',t)
    scene.camera=lock if args.lock else cam
    pts=[]
    for t,ps in enumerate(mats):
        scene.frame_set(t)
        frame={}
        def projected(p):
            v=world_to_camera_view(scene,scene.camera,p)
            return [round(float(x),6) for x in (v.x,1-v.y,v.z)]
        for k in ('Head','Ribs','Pelvis','Grip.R','Hand.L','Boot.L','Boot.R'):
            frame[k]=projected(ps[k][1].translation)
        s=sample(take['swing'],t)[3]
        frame['tip']=projected(point(ps['Shard'][1],0,0,1.44*s))
        d,r,vis=sample(take['gate'],t)
        frame['lip']=projected(opening(take,t,ps)[0])
        frame['exit']=projected(point(ps['Shard'][1],0,0,min(1.44,d)))
        frame['gap']=d
        frame['guard']=projected(point(ps['Shard'][1],0,0,.14*s))
        pts.append(frame)
    scene.frame_set(0)
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            v=area.spaces.active
            v.region_3d.view_perspective='CAMERA'
            v.overlay.show_overlays=False
            v.shading.light='FLAT'
            v.shading.color_type='MATERIAL'
            v.shading.background_type='WORLD'
            v.shading.show_specular_highlight=False
            v.shading.show_object_outline=False
    DEST.mkdir(exist_ok=True,parents=True)
    label=name+('_lock' if args.lock else '')
    table=DEST/(label+'.json')
    payload=json.dumps(dict(take=name,fps=24,cut=take['cut'],screen=pts),separators=(',',':'))
    if table.exists() and not args.scratch:
        if table.read_text('utf8')!=payload:
            raise FileExistsError(f'{table} has a different layout. Choose a fresh --version.')
    else:
        table.write_text(payload,encoding='utf8')
    if args.save:
        txt=bpy.data.texts.new('Read me')
        txt.write(f'Lord / {name}   •   24fps   F0 to {N-1}\nCamera 01 main. 02 fixed bearing. Space plays. Numpad 0 to orbit.\nTurn on overlays and unhide Lord in 01 to view the armature. Rigid skin + keyed head, shoulders, pelvis, limbs and sword.\n03 has per-frame keys for flowing shapes, including open eyes. They are baked in stage space. Edit blocking in blocking.py to regenerate.\nThe last black slit and gradient are added in the viewing print.\n')
        bpy.context.preferences.filepaths.save_version=0
        bpy.ops.wm.save_as_mainfile(filepath=str(DEST/(label+'.blend')))
    if args.render:
        out=TMP/label
        out.mkdir(exist_ok=True,parents=True)
        for t in (args.pick if args.pick else range(0,N,args.step)):
            scene.frame_set(t)
            scene.render.filepath=str(out/f'{t:03}.png')
            bpy.ops.render.render(write_still=True)
    print('Done:',label,N)
# Avoid saving a new setup over a working scene. A re-render of an unchanged
# scene may reuse the projection table but must never replace the saved project.
for name in args.takes:
    label=name+('_lock' if args.lock else '')
    project=DEST/(label+'.blend')
    if args.save and project.exists():
        raise FileExistsError(f'{project} already exists. Use a new --version for changes.')
for name in args.takes:
    build(TAKES[name],name)
