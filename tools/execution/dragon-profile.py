"""Inspect the dive relative to the chest. Render a separate shot without saving the scene."""
import bpy,sys
from mathutils import Vector
from pathlib import Path
s=bpy.context.scene
root=bpy.data.objects['FLIGHT | move + bank']
for o in bpy.data.collections['03  Astral sky'].objects:
    o.hide_render=True
s.world=bpy.data.worlds.new('Background')
s.world.color=(.013,.009,.039)
s.render.resolution_x=1024
s.render.resolution_y=576
camera=bpy.data.objects.new('Side',bpy.data.cameras.new('Side'))
s.collection.objects.link(camera)
s.camera=camera
camera.data.type='ORTHO'
camera.data.ortho_scale=19
out=Path(sys.argv[-1])
for f in range(102,min(133,s.frame_end+1)):
    s.frame_set(f)
    v=Vector((-27,-9,3))
    target=Vector((0,0,2.4))
    camera.location=root.matrix_world@(target+v)
    camera.rotation_euler=(root.matrix_world.to_quaternion()@(-v).to_track_quat('-Z','Y')).to_euler()
    s.render.filepath=str(out/f'{f:03d}.png')
    bpy.ops.render.render(write_still=True)
