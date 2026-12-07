# -*- coding: utf-8 -*-
"""把高模 GLB 压到网页可用的体积：按目标三角面减面 + 贴图 2048 + Draco。"""
import bpy
import os
import sys

argv = sys.argv[sys.argv.index("--") + 1:]
src, dst, target_tris = argv[0], argv[1], int(argv[2])

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)

meshes = [o for o in bpy.data.objects if o.type == "MESH"]
if not meshes:
    raise RuntimeError("no mesh in " + src)

counts = []
total = 0
for ob in meshes:
    ob.data.calc_loop_triangles()
    n = len(ob.data.loop_triangles)
    counts.append((ob, n))
    total += n
print("SRC_TRIS", total, "MESHES", len(meshes))

ratio = min(1.0, target_tris / float(max(total, 1)))
for ob, n in counts:
    if n < 4000:
        continue
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.select_all(action="DESELECT")
    ob.select_set(True)
    mod = ob.modifiers.new("dec", "DECIMATE")
    mod.decimate_type = "COLLAPSE"
    mod.ratio = ratio
    mod.use_collapse_triangulate = True
    bpy.ops.object.modifier_apply(modifier=mod.name)
    print("DECIMATED", ob.name, n, "->", len(ob.data.loop_triangles))

# 贴图降分辨率
for im in bpy.data.images:
    w, h = im.size
    if w > 2048 or h > 2048:
        im.scale(2048, 2048)
        print("SCALED", im.name, im.size[:])

for ob in meshes:
    ob.data.calc_loop_triangles()
final = sum(len(o.data.loop_triangles) for o in meshes)
print("DST_TRIS", final)

bpy.ops.export_scene.gltf(
    filepath=dst,
    export_format="GLB",
    export_image_format="JPEG",
    export_image_quality=85,
    export_draco_mesh_compression_enable=True,
    export_draco_mesh_compression_level=7,
    export_apply=True,
)
print("SAVED", dst, os.path.getsize(dst), "bytes")