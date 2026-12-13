"""Check Blender flybys. Use --wrist, --dorsal, --palmdown, --trailing or --cut after -- for v007–011."""
import sys
import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector
from mathutils.bvhtree import BVHTree


scene = bpy.context.scene
cut = '--cut' in sys.argv
assert (scene.frame_start, scene.frame_end, scene.render.fps) == (0, 129 if cut else 194, 24)
objects = bpy.data.objects
root = objects['FLIGHT | move + bank']
camera = scene.camera
meshes = ['01 | Head + chest', '04 | fore wing.R', '04 | fore wing.L',
          '04 | hind wing.R', '04 | hind wing.L']
check_rear = '--trailing' in sys.argv or cut
# v010 includes both sets of afterimages and all sparks in the overlap test.
core_end = 3 * 7 * 9 + 2 * 25 * 5
glow_size = 5 * 49 * 5
trail_size = 10 * 40 * 4
light = objects['Orbit | claw to corona']
glow_end = len(light.data.vertices) - trail_size
glow_start = glow_end - glow_size
faces = [face.vertices[:] for face in light.data.polygons
         if check_rear or all(i < core_end or glow_start <= i < glow_end for i in face.vertices)]
distances = []
contacts = []
check_down = '--palmdown' in sys.argv or check_rear
check_dorsal = '--dorsal' in sys.argv or check_down
end_dive = 106 if check_rear else 123 if check_down else 130
heights = []
check_wrist = '--wrist' in sys.argv or check_dorsal
last_back = None
outward = []
last_axis = None
for frame in range(scene.frame_end + 1):
    scene.frame_set(frame)
    assert camera.location.length < 1e-5 and camera.data.lens == 25
    distances.append(root.location.length)
    if frame in (64, 90, 116, 123, 125, 127, 132, 137, 144, 162):
        c = world_to_camera_view(scene, camera, root.location)
        print(f'F{frame}  screen ({c.x:.3f}, {1-c.y:.3f})  distance {distances[-1]:.2f}')
    if not 61 <= frame < 184:
        continue
    graph = bpy.context.evaluated_depsgraph_get()
    inv = root.matrix_world.inverted()
    verts = [inv @ v.co for v in light.evaluated_get(graph).data.vertices]
    beam = BVHTree.FromPolygons(verts, faces)
    # Each filament is made of 49 five-vertex rings.
    a = sum(verts[glow_start:glow_start+5], Vector()) / 5
    z = sum(verts[glow_start+240:glow_start+245], Vector()) / 5
    for name in meshes:
        tree = BVHTree.FromObject(objects[name], graph)
        if beam.overlap(tree) or tree.ray_cast(a, (z-a).normalized(), (z-a).length)[0] is not None:
            contacts.append((frame, name))
    if 64 <= frame <= 125 or check_wrist and 126 <= frame <= 131 or check_dorsal and 64 <= frame <= 178:
        paw = objects['03 | fore leg.L'].evaluated_get(graph).data
        center = sum((v.co for v in paw.vertices[80:90]), Vector()) / 10
        if frame <= 125:
            assert center.x < -.58 and center.z < .16, (frame, center)
        if check_dorsal:
            # End ring of the dorsal bridge, then four fingers with 8 rings each.
            def ring(start, count=7):
                return sum((v.co for v in paw.vertices[start:start+count]), Vector()) / count

            back = (ring(138, 10) - center).normalized()
            if last_back is not None:
                assert last_back.dot(back) > .75, (frame, 'paw flipped')
            last_back = back
            if check_rear and 116 <= frame <= 178:
                axis = (z-a).normalized()
                up = root.matrix_world.to_quaternion().inverted() @ Vector((0,0,1))
                projected = (up - axis*up.dot(axis)).normalized()
                assert back.dot(projected) > .98, (frame, 'roll', back)
                if 118 <= frame <= (125 if cut else 123):
                    assert axis.y > .94, (frame, 'not trailing the chest', axis)
                    print(f'F{frame}  rearward component {axis.y:.3f}, back vs projected up {back.dot(projected):.3f}')
            elif check_down and frame >= 124:
                # Check the baked hand in world space even while the dragon banks.
                height = (root.matrix_world.to_quaternion() @ back).z
                if frame <= 128 and heights:
                    assert height > heights[-1], (frame, 'reversed roll')
                if frame >= 128:
                    assert height > .94, (frame, 'palm not down', height)
                heights.append(height)
            if frame <= end_dive:
                view = (inv @ camera.matrix_world.translation - center).normalized()
                depth = min((ring(i+14)-ring(i+49)).dot(view) for i in range(148, 372, 56))
                outward.append(back.dot(view))
                assert back.y < 0 and outward[-1] > 0 and depth > 0, (frame, back, outward[-1], depth)
        if check_wrist and 122 <= frame <= 131:
            axis = (z-a).normalized()
            elbow = sum((v.co for v in paw.vertices[30:40]), Vector()) / 10
            # The luminous line must not double back down the forearm as it levels.
            alignment = axis.dot((center-elbow).normalized())
            if last_axis is not None:
                # The cut deliberately compresses the release to two frames.
                if cut and frame in (126,127):
                    assert .65 < last_axis.dot(axis) < .84, (frame, 'release timing')
                else:
                    assert last_axis.dot(axis) > .84, (frame, 'abrupt turn')
            last_axis = axis
            if frame >= (127 if cut else 126):
                assert alignment > .25, (frame, alignment)
                tip = world_to_camera_view(scene, camera, root.matrix_world @ center)
                joint = world_to_camera_view(scene, camera, root.matrix_world @ elbow)
                assert tip.x > joint.x, (frame, 'projected hand trails elbow')
                print(f'F{frame}  hand ahead of elbow by {(tip.x-joint.x)*100:.1f}% of screen width')
assert not contacts, contacts
if check_dorsal:
    print(f'Minimum dorsal view dot F64-{end_dive}', min(outward))
if heights:
    print('Dorsal height F124-128', heights[:5], 'minimum F128-178', min(heights[4:]))
assert distances[127] < distances[90] / 3 and distances[min(137,scene.frame_end)] < distances[127]
print('Flyby checks passed. Closest frame', distances.index(min(distances)))
scene.frame_set(90)
