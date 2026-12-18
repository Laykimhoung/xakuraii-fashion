"""WEARSPACE Blender 5.2 Studio Product Photography Renderer.

Renders high-resolution 900x1200 (3:4) studio product photographs onto a
seamless warm Ivory (#F4F3EF) backdrop for garments/items not covered by
the earlier image generation batch.

Usage:
  blender --background --python scripts/blender/render_studio_photos.py
"""

import math
import os
import sys
import bpy
from mathutils import Vector

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

import build_wearspace_assets as builder

ROOT_DIR = os.path.abspath(os.path.join(SCRIPT_DIR, "..", ".."))
PUBLIC_MODELS_DIR = os.path.join(ROOT_DIR, "frontend", "public", "models")
OUTPUT_DIR = os.path.join(ROOT_DIR, "backend", "main", "fixtures", "wearspace_images")

IVORY_LINEAR = (0.865, 0.852, 0.818, 1.0)


def setup_studio_scene():
    builder.clear_scene()
    scene = bpy.context.scene

    for engine_name in ("BLENDER_EEVEE_NEXT", "BLENDER_EEVEE", "CYCLES"):
        try:
            scene.render.engine = engine_name
            break
        except Exception:
            continue

    if scene.render.engine == "CYCLES":
        scene.cycles.samples = 32
        scene.cycles.use_denoising = True
    else:
        if hasattr(scene, "eevee") and hasattr(scene.eevee, "taa_render_samples"):
            scene.eevee.taa_render_samples = 48

    scene.render.resolution_x = 900
    scene.render.resolution_y = 1200
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = 92

    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = -0.45

    world = bpy.data.worlds.new("StudioWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs[0].default_value = IVORY_LINEAR
        bg.inputs[1].default_value = 0.55

    # Warm ivory matte studio floor catching soft shadows
    mat_bg = builder.make_pbr_material("StudioBackdrop", IVORY_LINEAR, roughness=0.95, metallic=0.0)
    bpy.ops.mesh.primitive_plane_add(size=12, location=(0, 0, -0.002))
    floor = bpy.context.active_object
    floor.data.materials.append(mat_bg)

    # 3-point softbox lighting balanced for true Obsidian blacks & Ivory highlights
    def add_area(name, loc, rot_deg, energy, size, color=(1.0, 0.99, 0.97)):
        ldata = bpy.data.lights.new(name=name, type="AREA")
        ldata.energy = energy
        ldata.size = size
        ldata.color = color
        lobj = bpy.data.objects.new(name, ldata)
        bpy.context.collection.objects.link(lobj)
        lobj.location = loc
        lobj.rotation_euler = tuple(math.radians(a) for a in rot_deg)
        return lobj

    add_area("KeyLight", (1.9, -2.5, 2.3), (52, 0, 38), 65, 2.0, (1.0, 0.985, 0.96))
    add_area("FillLight", (-2.2, -1.8, 1.5), (68, 0, -48), 28, 3.0, (0.94, 0.97, 1.0))
    add_area("RimLight", (0.2, 2.2, 2.1), (-55, 0, 175), 50, 1.8, (0.85, 0.95, 1.0))

    cam_data = bpy.data.cameras.new("StudioCam")
    cam_data.lens = 65
    cam_obj = bpy.data.objects.new("StudioCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj
    return scene, cam_obj


def add_fabric_micro_bump(mat, rgba, roughness=0.72, metallic=0.02, bump_strength=0.05):
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = rgba
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
        if "Sheen Weight" in bsdf.inputs:
            bsdf.inputs["Sheen Weight"].default_value = 0.25

        tex_coord = nt.nodes.new("ShaderNodeTexCoord")
        noise = nt.nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = 260.0
        noise.inputs["Detail"].default_value = 6.0
        bump = nt.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = bump_strength
        bump.inputs["Distance"].default_value = 0.002

        nt.links.new(tex_coord.outputs["Object"], noise.inputs["Vector"])
        nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
        nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])


def aim_camera(cam_obj, target_pt, loc):
    cam_obj.location = loc
    direction = Vector(target_pt) - Vector(loc)
    cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def recolor_imported_materials(primary_rgba, secondary_rgba=None, sole_rgba=None):
    for mat in bpy.data.materials:
        if mat.name.startswith("Fabric_Primary"):
            add_fabric_micro_bump(mat, primary_rgba, roughness=0.74, bump_strength=0.06)
        elif mat.name.startswith("Fabric_Secondary") and secondary_rgba:
            add_fabric_micro_bump(mat, secondary_rgba, roughness=0.68, bump_strength=0.04)
        elif mat.name.startswith("Sole_Base") and sole_rgba:
            add_fabric_micro_bump(mat, sole_rgba, roughness=0.58, bump_strength=0.02)


def render_glb_photo(glb_rel_path, out_name, primary_rgba, secondary_rgba=None, cam_loc=(0.35, -1.65, 0.7), target=(0, 0, 0.55), sole_rgba=None):
    scene, cam = setup_studio_scene()
    glb_path = os.path.join(PUBLIC_MODELS_DIR, glb_rel_path)
    bpy.ops.import_scene.gltf(filepath=glb_path)
    recolor_imported_materials(primary_rgba, secondary_rgba, sole_rgba)

    # Compute real bounding center to frame consistently
    meshes = [o for o in bpy.data.objects if o.type == "MESH" and o.dimensions.length > 0.01 and "Plane" not in o.name]
    if meshes:
        min_v = Vector((1e9, 1e9, 1e9))
        max_v = Vector((-1e9, -1e9, -1e9))
        for obj in meshes:
            for corner in obj.bound_box:
                wc = obj.matrix_world @ Vector(corner)
                min_v.x = min(min_v.x, wc.x)
                min_v.y = min(min_v.y, wc.y)
                min_v.z = min(min_v.z, wc.z)
                max_v.x = max(max_v.x, wc.x)
                max_v.y = max(max_v.y, wc.y)
                max_v.z = max(max_v.z, wc.z)
        center = (min_v + max_v) * 0.5
        size = max((max_v - min_v).x, (max_v - min_v).z, (max_v - min_v).y)
        dist = max(0.85, size * 2.35)
        offset = Vector(cam_loc).normalized() * dist
        aim_camera(cam, center, center + offset)
    else:
        aim_camera(cam, target, cam_loc)

    out_path = os.path.join(OUTPUT_DIR, out_name)
    scene.render.filepath = out_path
    bpy.ops.render.render(write_still=True)
    print(f"[STUDIO PHOTO] {out_name}")


def render_extra_knit():
    scene, cam = setup_studio_scene()
    spec = builder.get_body_spec("male")
    torso = spec["torso"]
    primary = builder.make_pbr_material("Fabric_Primary", (0.04, 0.043, 0.05, 1.0))
    add_fabric_micro_bump(primary, (0.045, 0.047, 0.055, 1.0), roughness=0.82, bump_strength=0.09)

    hem = builder._interpolate_torso_station(torso, torso[0]["z"])
    hem["z"] -= 0.045
    hem["rx"] += 0.025
    hem["ry"] += 0.022
    stations = [hem] + builder._offset_stations(torso[:-1], 0.020, 0.020)
    mock_neck = dict(torso[-1])
    mock_neck["rx"] += 0.015
    mock_neck["ry"] += 0.015
    mock_neck["z"] += 0.035
    stations.append(mock_neck)

    body = builder.build_lofted_tube("ExtraKnit", stations, n_seg=32, material=primary)
    builder.add_subsurf_and_smooth(body, levels=2, solidify=0.005)
    for s in (-1, 1):
        u_pts = spec["arm_upper_pts"](s)
        l_pts = spec["arm_lower_pts"](s)
        anchor = Vector((u_pts[0][0].x * 0.78, u_pts[0][0].y, u_pts[0][0].z - 0.018))
        sl = builder.build_limb_from_points(
            f"KnitSl_{s}",
            [
                (anchor, u_pts[0][1] * 0.86, u_pts[0][2] * 0.86),
                (u_pts[1][0], u_pts[1][1] + 0.022, u_pts[1][2] + 0.022),
                (u_pts[2][0], u_pts[2][1] + 0.022, u_pts[2][2] + 0.022),
                (l_pts[1][0], l_pts[1][1] + 0.020, l_pts[1][2] + 0.020),
                (l_pts[2][0], l_pts[2][1] + 0.016, l_pts[2][2] + 0.016),
            ],
            n_seg=18,
            cap_bottom=False,
            cap_top=True,
            material=primary,
        )
        builder.add_subsurf_and_smooth(sl, levels=2, solidify=0.004)

    aim_camera(cam, (0, 0, 1.21), (0.28, -1.72, 1.25))
    scene.render.filepath = os.path.join(OUTPUT_DIR, "extra_knit.jpg")
    bpy.ops.render.render(write_still=True)


def render_extra_vest():
    scene, cam = setup_studio_scene()
    spec = builder.get_body_spec("male")
    torso = spec["torso"]
    primary = builder.make_pbr_material("Fabric_Primary", (0.36, 0.38, 0.41, 1.0))
    add_fabric_micro_bump(primary, (0.36, 0.38, 0.41, 1.0), roughness=0.72, bump_strength=0.06)

    hem = builder._interpolate_torso_station(torso, torso[0]["z"])
    hem["z"] -= 0.03
    hem["rx"] += 0.028
    hem["ry"] += 0.026
    stations = [hem] + builder._offset_stations(torso[:-1], 0.028, 0.026)
    neck = dict(torso[-1])
    neck["rx"] += 0.026
    neck["ry"] += 0.024
    neck["z"] -= 0.02
    stations.append(neck)

    vest = builder.build_lofted_tube("ExtraVest", stations, n_seg=30, material=primary, open_front_angle=0.35)
    builder.add_subsurf_and_smooth(vest, levels=2, solidify=0.006)
    aim_camera(cam, (0, 0, 1.19), (0.25, -1.55, 1.23))
    scene.render.filepath = os.path.join(OUTPUT_DIR, "extra_vest.jpg")
    bpy.ops.render.render(write_still=True)


def render_extra_tote():
    scene, cam = setup_studio_scene()
    leather = builder.make_pbr_material("ToteLeather", (0.04, 0.042, 0.048, 1.0))
    add_fabric_micro_bump(leather, (0.04, 0.042, 0.048, 1.0), roughness=0.42, bump_strength=0.04)
    titanium = builder.make_pbr_material("ToteHardware", (0.68, 0.70, 0.74, 1.0), roughness=0.22, metallic=0.92)

    body = builder.build_lofted_tube(
        "ToteBody",
        [
            {"z": 0.00, "rx": 0.19, "ry": 0.075},
            {"z": 0.18, "rx": 0.21, "ry": 0.082},
            {"z": 0.36, "rx": 0.225, "ry": 0.072},
        ],
        n_seg=28,
        cap_bottom=True,
        cap_top=False,
        material=leather,
        power=3.6,
    )
    builder.add_subsurf_and_smooth(body, levels=2, solidify=0.006)

    for sy in (-0.055, 0.055):
        handle = builder.build_limb_from_points(
            f"Handle_{sy}",
            [
                (Vector((-0.095, sy, 0.29)), 0.010, 0.010),
                (Vector((-0.090, sy, 0.36)), 0.010, 0.010),
                (Vector((-0.068, sy, 0.46)), 0.009, 0.009),
                (Vector((0.0, sy, 0.50)), 0.009, 0.009),
                (Vector((0.068, sy, 0.46)), 0.009, 0.009),
                (Vector((0.090, sy, 0.36)), 0.010, 0.010),
                (Vector((0.095, sy, 0.29)), 0.010, 0.010),
            ],
            n_seg=18,
            cap_bottom=False,
            cap_top=False,
            material=leather,
        )
        builder.add_subsurf_and_smooth(handle, levels=2)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, -0.075, 0.33))
    bar = bpy.context.active_object
    bar.scale = (0.16, 0.008, 0.010)
    bar.data.materials.append(titanium)

    aim_camera(cam, (0, 0, 0.24), (0.38, -1.10, 0.42))
    scene.render.filepath = os.path.join(OUTPUT_DIR, "extra_tote.jpg")
    bpy.ops.render.render(write_still=True)


def render_extra_skirt():
    scene, cam = setup_studio_scene()
    spec = builder.get_body_spec("female")
    pelvis = spec["pelvis"]
    silk = builder.make_pbr_material("SkirtSilk", (0.76, 0.68, 0.54, 1.0))
    add_fabric_micro_bump(silk, (0.76, 0.68, 0.54, 1.0), roughness=0.52, bump_strength=0.04)

    skirt = builder.build_lofted_tube(
        "ExtraSkirt",
        [
            {"z": 0.32, "rx": 0.30, "ry": 0.23, "cy": 0.01},
            {"z": 0.54, "rx": 0.24, "ry": 0.175, "cy": 0.01},
            {"z": 0.78, "rx": pelvis[0]["rx"] + 0.022, "ry": pelvis[0]["ry"] + 0.020, "cy": pelvis[0]["cy"]},
            {"z": 0.94, "rx": pelvis[-1]["rx"] + 0.014, "ry": pelvis[-1]["ry"] + 0.014, "cy": pelvis[-1]["cy"]},
        ],
        n_seg=36,
        material=silk,
    )
    builder.add_subsurf_and_smooth(skirt, levels=2, solidify=0.004)
    aim_camera(cam, (0, 0, 0.63), (0.28, -1.60, 0.72))
    scene.render.filepath = os.path.join(OUTPUT_DIR, "extra_skirt.jpg")
    bpy.ops.render.render(write_still=True)


def main():
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    # 7 remaining 3D-featured garments
    render_glb_photo(
        "clothing/men/men_trousers.glb",
        "men_trousers.jpg",
        primary_rgba=(0.055, 0.058, 0.068, 1.0),
        secondary_rgba=(0.08, 0.085, 0.095, 1.0),
        cam_loc=(0.25, -1.0, 0.12),
    )
    render_glb_photo(
        "clothing/men/men_shorts.glb",
        "men_shorts.jpg",
        primary_rgba=(0.35, 0.37, 0.40, 1.0),
        secondary_rgba=(0.25, 0.27, 0.30, 1.0),
        cam_loc=(0.25, -1.0, 0.14),
    )
    render_glb_photo(
        "clothing/men/men_sneakers.glb",
        "men_sneakers.jpg",
        primary_rgba=(0.68, 0.67, 0.64, 1.0),
        secondary_rgba=(0.24, 0.26, 0.29, 1.0),
        sole_rgba=(0.82, 0.81, 0.78, 1.0),
        cam_loc=(0.65, -0.85, 0.35),
    )
    render_glb_photo(
        "clothing/women/women_trousers.glb",
        "women_trousers.jpg",
        primary_rgba=(0.68, 0.64, 0.56, 1.0),
        secondary_rgba=(0.56, 0.52, 0.45, 1.0),
        cam_loc=(0.25, -1.0, 0.12),
    )
    render_glb_photo(
        "clothing/women/women_shorts.glb",
        "women_shorts.jpg",
        primary_rgba=(0.66, 0.52, 0.35, 1.0),
        secondary_rgba=(0.54, 0.42, 0.28, 1.0),
        cam_loc=(0.25, -1.0, 0.14),
    )
    render_glb_photo(
        "clothing/women/women_sneakers.glb",
        "women_sneakers.jpg",
        primary_rgba=(0.74, 0.73, 0.70, 1.0),
        secondary_rgba=(0.35, 0.62, 0.78, 1.0),
        sole_rgba=(0.84, 0.83, 0.80, 1.0),
        cam_loc=(-0.65, -0.85, 0.35),
    )
    render_glb_photo(
        "clothing/women/women_dress.glb",
        "women_dress.jpg",
        primary_rgba=(0.025, 0.027, 0.033, 1.0),
        secondary_rgba=(0.76, 0.65, 0.48, 1.0),
        cam_loc=(0.28, -1.0, 0.12),
    )

    # 4 extra traditional catalog items
    render_extra_knit()
    render_extra_vest()
    render_extra_tote()
    render_extra_skirt()
    print("=== Studio Photo Rendering Complete ===")


if __name__ == "__main__":
    main()
