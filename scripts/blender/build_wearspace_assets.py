"""WEARSPACE Blender 5.2 Procedural 3D Asset Builder.

Generates high-craft anatomical male and female mannequins, a brushed titanium
wardrobe hanger, and 17 pre-fitted modular garments aligned to the exact same
body profile tables with anti-clipping body-zone submeshes and Draco GLB export.

Usage:
  blender --background --python scripts/blender/build_wearspace_assets.py
"""

import math
import os
import bpy
import bmesh
from mathutils import Vector

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PUBLIC_MODELS_DIR = os.path.join(ROOT_DIR, "frontend", "public", "models")
SCRATCH_DIR = os.path.join(ROOT_DIR, "scripts", "blender", "preview")


def ensure_dirs():
    for rel in (
        "mannequins",
        "studio",
        os.path.join("clothing", "men"),
        os.path.join("clothing", "women"),
    ):
        os.makedirs(os.path.join(PUBLIC_MODELS_DIR, rel), exist_ok=True)
    os.makedirs(SCRATCH_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_pbr_material(name, rgba, roughness=0.5, metallic=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = rgba
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
    return mat


def add_subsurf_and_smooth(obj, levels=2, solidify=0.0):
    if solidify > 0.0:
        mod_s = obj.modifiers.new(name="Solidify", type="SOLIDIFY")
        mod_s.thickness = solidify
        mod_s.offset = 0.35
        mod_s.use_rim = True
    mod = obj.modifiers.new(name="Subsurf", type="SUBSURF")
    mod.levels = levels
    mod.render_levels = levels
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.shade_smooth()
    obj.select_set(False)


def apply_modifiers(obj):
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    for mod in list(obj.modifiers):
        bpy.ops.object.modifier_apply(modifier=mod.name)
    obj.select_set(False)


def export_glb(objects, filepath, draco=True):
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    if objects:
        bpy.context.view_layer.objects.active = objects[0]

    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=filepath,
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_materials="EXPORT",
        export_normals=True,
        export_texcoords=True,
        export_yup=True,
        export_draco_mesh_compression_enable=draco,
        export_draco_mesh_compression_level=6,
        export_draco_position_quantization=14,
        export_draco_normal_quantization=10,
        export_draco_texcoord_quantization=12,
    )
    size_kb = os.path.getsize(filepath) / 1024.0
    print(f"[EXPORTED] {os.path.relpath(filepath, ROOT_DIR)} ({size_kb:.1f} KB)")


def _superellipse_point(theta, rx, ry, power=2.2, pinch_back=0.0):
    c = math.cos(theta)
    s = math.sin(theta)
    x = math.copysign(abs(c) ** (2.0 / power), c) * rx
    y = math.copysign(abs(s) ** (2.0 / power), s) * ry
    if s > 0 and pinch_back != 0.0:
        # Subtle spine indentation along the back (+Y in Blender before glTF Y-up)
        y -= pinch_back * (s ** 3) * abs(c < 0.35)
    return x, y


def build_lofted_tube(
    name,
    stations,
    n_seg=24,
    cap_bottom=False,
    cap_top=False,
    material=None,
    open_front_angle=0.0,
    power=2.2,
):
    """Build an anatomical lofted mesh from a list of station dicts:
    { z, rx, ry, cx=0, cy=0, rot_x=0, rot_y=0, bust=0, v_drop=0 }
    """
    bm = bmesh.new()
    rings = []

    if open_front_angle > 0.0:
        # Arc starting after front-left (-pi/2 + open_front_angle) wrapping around back to front-right
        start_a = -math.pi * 0.5 + open_front_angle
        end_a = math.pi * 1.5 - open_front_angle
        angles = [
            start_a + (end_a - start_a) * (i / (n_seg - 1))
            for i in range(n_seg)
        ]
    else:
        angles = [2.0 * math.pi * (i / n_seg) - math.pi * 0.5 for i in range(n_seg)]

    for st in stations:
        z = st["z"]
        rx = st["rx"]
        ry = st["ry"]
        cx = st.get("cx", 0.0)
        cy = st.get("cy", 0.0)
        bust = st.get("bust", 0.0)
        v_drop = st.get("v_drop", 0.0)
        ring = []
        for idx, th in enumerate(angles):
            x, y = _superellipse_point(th, rx, ry, power=power)
            # Front is -Y (th near -pi/2)
            front_factor = max(0.0, -math.sin(th))
            if bust > 0.0:
                # Dual gentle pectoral / bust contour at front left/right
                dual = math.exp(-((abs(math.cos(th)) - 0.44) ** 2) / 0.09)
                y -= bust * front_factor * (0.45 + 0.75 * dual)
            vz = z - v_drop * (front_factor ** 1.6)
            v = bm.verts.new((cx + x, cy + y, vz))
            ring.append(v)
        rings.append(ring)

    for r_i in range(len(rings) - 1):
        r0 = rings[r_i]
        r1 = rings[r_i + 1]
        count = len(r0) if open_front_angle > 0.0 else n_seg
        limit = count - 1 if open_front_angle > 0.0 else n_seg
        for i in range(limit):
            j = i + 1 if open_front_angle > 0.0 else (i + 1) % n_seg
            try:
                bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
            except ValueError:
                pass

    if cap_bottom and open_front_angle == 0.0 and len(rings[0]) >= 3:
        bm.faces.new(list(reversed(rings[0])))
    if cap_top and open_front_angle == 0.0 and len(rings[-1]) >= 3:
        bm.faces.new(rings[-1])

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    if material:
        obj.data.materials.append(material)
    return obj


def build_limb_from_points(name, points_radii, n_seg=18, cap_bottom=True, cap_top=True, material=None):
    """Loft a smooth limb (arm or leg) along 3D centerline points [(Vector, rx, ry), ...]."""
    bm = bmesh.new()
    rings = []
    for idx, (pt, rx, ry) in enumerate(points_radii):
        if idx == 0:
            tangent = (points_radii[1][0] - pt).normalized()
        elif idx == len(points_radii) - 1:
            tangent = (pt - points_radii[-2][0]).normalized()
        else:
            tangent = (points_radii[idx + 1][0] - points_radii[idx - 1][0]).normalized()

        ref = Vector((0, -1, 0)) if abs(tangent.y) < 0.9 else Vector((1, 0, 0))
        side = tangent.cross(ref).normalized()
        fwd = side.cross(tangent).normalized()

        ring = []
        for s in range(n_seg):
            th = 2.0 * math.pi * (s / n_seg)
            local = side * (math.cos(th) * rx) + fwd * (math.sin(th) * ry)
            ring.append(bm.verts.new(pt + local))
        rings.append(ring)

    for r_i in range(len(rings) - 1):
        r0 = rings[r_i]
        r1 = rings[r_i + 1]
        for i in range(n_seg):
            j = (i + 1) % n_seg
            bm.faces.new((r0[i], r0[j], r1[j], r1[i]))

    if cap_bottom:
        bm.faces.new(list(reversed(rings[0])))
    if cap_top:
        bm.faces.new(rings[-1])

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    if material:
        obj.data.materials.append(material)
    return obj


def join_objects(name, objs):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    objs[0].name = name
    return objs[0]


def get_body_spec(gender):
    """Unified anatomical coordinate tables (meters, Z up in Blender)."""
    if gender == "male":
        return {
            "height": 1.82,
            "shoulder_x": 0.215,
            "shoulder_z": 1.47,
            "hip_x": 0.098,
            "crotch_z": 0.85,
            "ankle_z": 0.085,
            "torso": [
                {"z": 0.90, "rx": 0.168, "ry": 0.112, "cy": 0.005},
                {"z": 1.00, "rx": 0.155, "ry": 0.105, "cy": 0.008},
                {"z": 1.12, "rx": 0.165, "ry": 0.112, "cy": 0.004},
                {"z": 1.26, "rx": 0.190, "ry": 0.128, "cy": -0.004, "bust": 0.014},
                {"z": 1.38, "rx": 0.205, "ry": 0.126, "cy": -0.002, "bust": 0.012},
                {"z": 1.46, "rx": 0.192, "ry": 0.105, "cy": 0.002},
                {"z": 1.51, "rx": 0.072, "ry": 0.068, "cy": 0.004},
            ],
            "pelvis": [
                {"z": 0.82, "rx": 0.168, "ry": 0.116, "cy": 0.012},
                {"z": 0.90, "rx": 0.172, "ry": 0.116, "cy": 0.008},
                {"z": 0.98, "rx": 0.160, "ry": 0.108, "cy": 0.006},
            ],
            "head": [
                {"z": 1.41, "rx": 0.068, "ry": 0.066, "cy": 0.005},
                {"z": 1.49, "rx": 0.060, "ry": 0.059, "cy": 0.005},
                {"z": 1.57, "rx": 0.056, "ry": 0.056, "cy": 0.002},
                {"z": 1.61, "rx": 0.068, "ry": 0.082, "cy": -0.008},
                {"z": 1.68, "rx": 0.080, "ry": 0.096, "cy": -0.008},
                {"z": 1.75, "rx": 0.078, "ry": 0.096, "cy": 0.000},
                {"z": 1.80, "rx": 0.054, "ry": 0.066, "cy": 0.004},
                {"z": 1.82, "rx": 0.016, "ry": 0.018, "cy": 0.005},
            ],
            "arm_upper_pts": lambda s: [
                (Vector((s * 0.175, 0.006, 1.445)), 0.062, 0.064),
                (Vector((s * 0.215, 0.007, 1.37)), 0.058, 0.060),
                (Vector((s * 0.242, 0.009, 1.26)), 0.050, 0.052),
                (Vector((s * 0.258, 0.012, 1.18)), 0.044, 0.045),
            ],
            "arm_lower_pts": lambda s: [
                (Vector((s * 0.258, 0.012, 1.19)), 0.044, 0.045),
                (Vector((s * 0.282, 0.000, 1.04)), 0.039, 0.039),
                (Vector((s * 0.304, -0.018, 0.90)), 0.030, 0.026),
            ],
            "hand_pts": lambda s: [
                (Vector((s * 0.298, -0.014, 0.935)), 0.028, 0.023),
                (Vector((s * 0.306, -0.020, 0.895)), 0.030, 0.020),
                (Vector((s * 0.314, -0.025, 0.835)), 0.034, 0.016),
                (Vector((s * 0.320, -0.028, 0.765)), 0.022, 0.011),
            ],
            "thigh_pts": lambda s: [
                (Vector((s * 0.095, 0.006, 0.87)), 0.088, 0.092),
                (Vector((s * 0.098, 0.002, 0.69)), 0.078, 0.080),
                (Vector((s * 0.100, 0.004, 0.50)), 0.058, 0.060),
            ],
            "calf_pts": lambda s: [
                (Vector((s * 0.100, 0.004, 0.51)), 0.058, 0.060),
                (Vector((s * 0.100, 0.014, 0.34)), 0.056, 0.062),
                (Vector((s * 0.100, 0.010, 0.19)), 0.042, 0.046),
                (Vector((s * 0.100, 0.008, 0.085)), 0.036, 0.040),
            ],
            "foot_center_x": 0.100,
        }
    else:
        return {
            "height": 1.72,
            "shoulder_x": 0.180,
            "shoulder_z": 1.39,
            "hip_x": 0.094,
            "crotch_z": 0.81,
            "ankle_z": 0.080,
            "torso": [
                {"z": 0.85, "rx": 0.165, "ry": 0.110, "cy": 0.008},
                {"z": 0.96, "rx": 0.128, "ry": 0.092, "cy": 0.006},
                {"z": 1.07, "rx": 0.136, "ry": 0.096, "cy": 0.004},
                {"z": 1.20, "rx": 0.162, "ry": 0.118, "cy": -0.008, "bust": 0.034},
                {"z": 1.31, "rx": 0.168, "ry": 0.106, "cy": -0.002, "bust": 0.014},
                {"z": 1.38, "rx": 0.160, "ry": 0.090, "cy": 0.002},
                {"z": 1.43, "rx": 0.060, "ry": 0.058, "cy": 0.004},
            ],
            "pelvis": [
                {"z": 0.78, "rx": 0.168, "ry": 0.118, "cy": 0.015},
                {"z": 0.86, "rx": 0.174, "ry": 0.118, "cy": 0.010},
                {"z": 0.94, "rx": 0.145, "ry": 0.100, "cy": 0.007},
            ],
            "head": [
                {"z": 1.34, "rx": 0.058, "ry": 0.058, "cy": 0.004},
                {"z": 1.41, "rx": 0.052, "ry": 0.052, "cy": 0.004},
                {"z": 1.49, "rx": 0.048, "ry": 0.049, "cy": 0.002},
                {"z": 1.53, "rx": 0.060, "ry": 0.075, "cy": -0.008},
                {"z": 1.60, "rx": 0.072, "ry": 0.088, "cy": -0.007},
                {"z": 1.66, "rx": 0.071, "ry": 0.088, "cy": 0.000},
                {"z": 1.70, "rx": 0.050, "ry": 0.062, "cy": 0.004},
                {"z": 1.72, "rx": 0.015, "ry": 0.017, "cy": 0.004},
            ],
            "arm_upper_pts": lambda s: [
                (Vector((s * 0.148, 0.006, 1.365)), 0.050, 0.052),
                (Vector((s * 0.184, 0.007, 1.30)), 0.046, 0.048),
                (Vector((s * 0.210, 0.009, 1.20)), 0.040, 0.042),
                (Vector((s * 0.224, 0.012, 1.12)), 0.036, 0.037),
            ],
            "arm_lower_pts": lambda s: [
                (Vector((s * 0.224, 0.012, 1.13)), 0.036, 0.037),
                (Vector((s * 0.246, 0.000, 0.99)), 0.032, 0.032),
                (Vector((s * 0.266, -0.016, 0.85)), 0.024, 0.021),
            ],
            "hand_pts": lambda s: [
                (Vector((s * 0.260, -0.012, 0.885)), 0.024, 0.019),
                (Vector((s * 0.268, -0.018, 0.845)), 0.025, 0.017),
                (Vector((s * 0.274, -0.022, 0.795)), 0.028, 0.014),
                (Vector((s * 0.280, -0.024, 0.725)), 0.018, 0.010),
            ],
            "thigh_pts": lambda s: [
                (Vector((s * 0.092, 0.008, 0.82)), 0.084, 0.088),
                (Vector((s * 0.094, 0.003, 0.65)), 0.072, 0.074),
                (Vector((s * 0.095, 0.004, 0.47)), 0.052, 0.054),
            ],
            "calf_pts": lambda s: [
                (Vector((s * 0.095, 0.004, 0.48)), 0.052, 0.054),
                (Vector((s * 0.095, 0.012, 0.32)), 0.050, 0.054),
                (Vector((s * 0.095, 0.008, 0.18)), 0.037, 0.041),
                (Vector((s * 0.095, 0.007, 0.080)), 0.032, 0.036),
            ],
            "foot_center_x": 0.095,
        }


def build_foot_mesh(name, center_x, mat):
    pts = [
        (Vector((center_x, 0.035, 0.045)), 0.034, 0.042),
        (Vector((center_x, -0.010, 0.036)), 0.038, 0.032),
        (Vector((center_x, -0.080, 0.026)), 0.041, 0.022),
        (Vector((center_x, -0.140, 0.018)), 0.030, 0.014),
    ]
    return build_limb_from_points(name, pts, n_seg=16, material=mat)


def build_mannequin(gender):
    clear_scene()
    spec = get_body_spec(gender)
    skin_mat = make_pbr_material(
        "Mannequin_Sculpt_Ivory",
        (0.895, 0.882, 0.855, 1.0),
        roughness=0.40,
        metallic=0.05,
    )
    trim_mat = make_pbr_material(
        "Mannequin_Titanium_Collar",
        (0.66, 0.68, 0.71, 1.0),
        roughness=0.25,
        metallic=0.88,
    )

    objs = []

    head = build_lofted_tube("Mannequin_HeadNeck", spec["head"], n_seg=28, cap_bottom=True, cap_top=True, material=skin_mat)
    # Subtle titanium neck collar ring at base of visible neck
    z_collar = spec["head"][1]["z"] + 0.015
    collar = build_lofted_tube(
        "CollarTmp",
        [
            {"z": z_collar - 0.008, "rx": 0.062, "ry": 0.060, "cy": 0.004},
            {"z": z_collar + 0.008, "rx": 0.060, "ry": 0.058, "cy": 0.004},
        ],
        n_seg=28,
        cap_bottom=True,
        cap_top=True,
        material=trim_mat,
    )
    head = join_objects("Mannequin_HeadNeck", [head, collar])
    add_subsurf_and_smooth(head, levels=2)
    objs.append(head)

    torso = build_lofted_tube("Mannequin_TorsoUpper", spec["torso"], n_seg=30, cap_bottom=True, cap_top=True, material=skin_mat)
    add_subsurf_and_smooth(torso, levels=2)
    objs.append(torso)

    pelvis = build_lofted_tube("Mannequin_Pelvis", spec["pelvis"], n_seg=28, cap_bottom=True, cap_top=True, material=skin_mat)
    add_subsurf_and_smooth(pelvis, levels=2)
    objs.append(pelvis)

    arms_u = join_objects(
        "Mannequin_ArmsUpper",
        [
            build_limb_from_points("ArmUL", spec["arm_upper_pts"](-1), material=skin_mat),
            build_limb_from_points("ArmUR", spec["arm_upper_pts"](1), material=skin_mat),
        ],
    )
    add_subsurf_and_smooth(arms_u, levels=2)
    objs.append(arms_u)

    arms_l = join_objects(
        "Mannequin_ArmsLower",
        [
            build_limb_from_points("ArmLL", spec["arm_lower_pts"](-1), material=skin_mat),
            build_limb_from_points("ArmLR", spec["arm_lower_pts"](1), material=skin_mat),
        ],
    )
    add_subsurf_and_smooth(arms_l, levels=2)
    objs.append(arms_l)

    hands = join_objects(
        "Mannequin_Hands",
        [
            build_limb_from_points("HandL", spec["hand_pts"](-1), material=skin_mat),
            build_limb_from_points("HandR", spec["hand_pts"](1), material=skin_mat),
        ],
    )
    add_subsurf_and_smooth(hands, levels=2)
    objs.append(hands)

    thighs = join_objects(
        "Mannequin_Thighs",
        [
            build_limb_from_points("ThighL", spec["thigh_pts"](-1), material=skin_mat),
            build_limb_from_points("ThighR", spec["thigh_pts"](1), material=skin_mat),
        ],
    )
    add_subsurf_and_smooth(thighs, levels=2)
    objs.append(thighs)

    calves = join_objects(
        "Mannequin_Calves",
        [
            build_limb_from_points("CalfL", spec["calf_pts"](-1), material=skin_mat),
            build_limb_from_points("CalfR", spec["calf_pts"](1), material=skin_mat),
        ],
    )
    add_subsurf_and_smooth(calves, levels=2)
    objs.append(calves)

    feet = join_objects(
        "Mannequin_Feet",
        [
            build_foot_mesh("FootL", -spec["foot_center_x"], skin_mat),
            build_foot_mesh("FootR", spec["foot_center_x"], skin_mat),
        ],
    )
    add_subsurf_and_smooth(feet, levels=2)
    objs.append(feet)

    for obj in objs:
        apply_modifiers(obj)

    out_path = os.path.join(PUBLIC_MODELS_DIR, "mannequins", f"{gender}_mannequin.glb")
    export_glb(objs, out_path, draco=True)


def _offset_stations(stations, drx, dry, z_min=None, z_max=None, extra_bottom_flare=0.0):
    out = []
    for idx, st in enumerate(stations):
        if z_min is not None and st["z"] < z_min:
            continue
        if z_max is not None and st["z"] > z_max:
            continue
        copy = dict(st)
        flare = extra_bottom_flare if idx == 0 else 0.0
        copy["rx"] = st["rx"] + drx + flare
        copy["ry"] = st["ry"] + dry + flare * 0.7
        out.append(copy)
    return out


def _interpolate_torso_station(stations, target_z):
    for i in range(len(stations) - 1):
        a, b = stations[i], stations[i + 1]
        if a["z"] <= target_z <= b["z"]:
            t = (target_z - a["z"]) / max(1e-5, b["z"] - a["z"])
            return {
                "z": target_z,
                "rx": a["rx"] + (b["rx"] - a["rx"]) * t,
                "ry": a["ry"] + (b["ry"] - a["ry"]) * t,
                "cy": a.get("cy", 0.0) + (b.get("cy", 0.0) - a.get("cy", 0.0)) * t,
                "bust": a.get("bust", 0.0) + (b.get("bust", 0.0) - a.get("bust", 0.0)) * t,
            }
    return dict(stations[0])


def build_upper_garment(gender, kind):
    clear_scene()
    spec = get_body_spec(gender)
    torso = spec["torso"]
    dir_name = "men" if gender == "male" else "women"

    primary = make_pbr_material("Fabric_Primary", (0.14, 0.145, 0.16, 1.0), roughness=0.72, metallic=0.02)
    secondary = make_pbr_material("Fabric_Secondary", (0.20, 0.21, 0.23, 1.0), roughness=0.78, metallic=0.02)
    hardware = make_pbr_material("Trim_Hardware", (0.72, 0.74, 0.77, 1.0), roughness=0.25, metallic=0.88)

    parts = []
    if kind in ("tshirt", "shirt", "blouse", "hoodie"):
        clear_r = 0.025 if kind == "tshirt" else (0.026 if kind in ("shirt", "blouse") else 0.034)
        z_hem = torso[0]["z"] - (0.075 if kind == "hoodie" else 0.055)
        hem_st = _interpolate_torso_station(torso, torso[0]["z"])
        hem_st["z"] = z_hem
        hem_st["rx"] += clear_r + (0.016 if kind in ("tshirt", "hoodie") else 0.012)
        hem_st["ry"] += clear_r + (0.014 if kind in ("tshirt", "hoodie") else 0.010)

        body_stations = [hem_st] + _offset_stations(torso[:-1], clear_r, clear_r)
        neck_top = dict(torso[-1])
        neck_top["rx"] += 0.018
        neck_top["ry"] += 0.018
        neck_top["z"] -= 0.022
        neck_top["v_drop"] = 0.032 if kind in ("tshirt", "blouse") else 0.020
        body_stations.append(neck_top)

        body = build_lofted_tube("Garment_Body", body_stations, n_seg=32, material=primary)
        add_subsurf_and_smooth(body, levels=2, solidify=0.004)
        parts.append(body)

        # Sleeves: start smoothly tucked inside shoulder contour, crisp open cuff at wrist
        for s in (-1, 1):
            u_pts = spec["arm_upper_pts"](s)
            l_pts = spec["arm_lower_pts"](s)
            shoulder_anchor = Vector((u_pts[0][0].x * 0.78, u_pts[0][0].y, u_pts[0][0].z - 0.018))
            if kind == "tshirt":
                sleeve_pts = [
                    (shoulder_anchor, u_pts[0][1] * 0.85, u_pts[0][2] * 0.85),
                    (u_pts[1][0], u_pts[1][1] + 0.022, u_pts[1][2] + 0.022),
                    (u_pts[2][0], u_pts[2][1] + 0.024, u_pts[2][2] + 0.024),
                    (u_pts[2][0].lerp(u_pts[3][0], 0.45), u_pts[2][1] + 0.025, u_pts[2][2] + 0.025),
                ]
            else:
                wrist_pre = l_pts[1][0].lerp(l_pts[2][0], 0.86)
                sleeve_pts = [
                    (shoulder_anchor, u_pts[0][1] * 0.88, u_pts[0][2] * 0.88),
                    (u_pts[1][0], u_pts[1][1] + clear_r + 0.004, u_pts[1][2] + clear_r + 0.004),
                    (u_pts[2][0], u_pts[2][1] + clear_r + 0.005, u_pts[2][2] + clear_r + 0.005),
                    (u_pts[3][0], u_pts[3][1] + clear_r + 0.005, u_pts[3][2] + clear_r + 0.005),
                    (l_pts[1][0], l_pts[1][1] + clear_r + 0.004, l_pts[1][2] + clear_r + 0.004),
                    (wrist_pre, l_pts[2][1] + 0.018, l_pts[2][2] + 0.018),
                    (l_pts[2][0], l_pts[2][1] + 0.017, l_pts[2][2] + 0.017),
                ]
            sl = build_limb_from_points(
                f"Sleeve_{s}", sleeve_pts, n_seg=18, cap_bottom=False, cap_top=True, material=primary
            )
            add_subsurf_and_smooth(sl, levels=2, solidify=0.0035)
            parts.append(sl)

        # Collar / Hood / Buttons detail
        if kind in ("shirt", "blouse"):
            c_z = neck_top["z"]
            collar = build_lofted_tube(
                "Shirt_Collar",
                [
                    {"z": c_z - 0.005, "rx": neck_top["rx"] + 0.004, "ry": neck_top["ry"] + 0.004, "cy": 0.004, "v_drop": 0.026},
                    {"z": c_z + 0.032, "rx": neck_top["rx"] + 0.012, "ry": neck_top["ry"] + 0.012, "cy": 0.004, "v_drop": 0.020},
                ],
                n_seg=26,
                material=secondary,
                open_front_angle=0.22,
            )
            add_subsurf_and_smooth(collar, levels=1, solidify=0.003)
            parts.append(collar)

            # Minimalist button dots along front placket
            for i in range(4):
                bz = c_z - 0.07 - i * 0.11
                st_b = _interpolate_torso_station(body_stations, bz)
                bpy.ops.mesh.primitive_cylinder_add(
                    vertices=12, radius=0.006, depth=0.004,
                    location=(0.0, -(st_b["ry"] - st_b.get("cy", 0.0) + st_b.get("bust", 0.0)) - 0.004, bz),
                    rotation=(math.pi / 2, 0, 0),
                )
                btn = bpy.context.active_object
                btn.data.materials.append(hardware)
                parts.append(btn)

        elif kind == "hoodie":
            # Sculpted draped hood at back of neck
            hz = torso[-1]["z"]
            hood = build_lofted_tube(
                "Hoodie_Hood",
                [
                    {"z": hz - 0.02, "rx": 0.092, "ry": 0.090, "cy": 0.030},
                    {"z": hz + 0.07, "rx": 0.112, "ry": 0.125, "cy": 0.055},
                    {"z": hz + 0.18, "rx": 0.105, "ry": 0.120, "cy": 0.050},
                    {"z": hz + 0.24, "rx": 0.070, "ry": 0.085, "cy": 0.040},
                ],
                n_seg=24,
                cap_top=True,
                material=secondary,
                open_front_angle=0.85,
            )
            add_subsurf_and_smooth(hood, levels=2, solidify=0.005)
            parts.append(hood)

            # Front kangaroo pocket
            p_z0 = z_hem + 0.04
            p_z1 = z_hem + 0.20
            st0 = _interpolate_torso_station(body_stations, p_z0)
            st1 = _interpolate_torso_station(body_stations, p_z1)

            # Build front kangaroo pocket arc cleanly
            bm = bmesh.new()
            p_rings = []
            for pz, rx_f, st_ref in ((p_z0, 0.62, st0), (p_z1, 0.48, st1)):
                r = []
                for k in range(11):
                    th = -math.pi * 0.5 + (k - 5) * (0.14 * rx_f)
                    x, y = _superellipse_point(th, st_ref["rx"] + 0.008, st_ref["ry"] + 0.012)
                    r.append(bm.verts.new((x, st_ref["cy"] + y, pz)))
                p_rings.append(r)
            for k in range(10):
                bm.faces.new((p_rings[0][k], p_rings[0][k + 1], p_rings[1][k + 1], p_rings[1][k]))
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
            pmesh = bpy.data.meshes.new("Hoodie_Pocket")
            bm.to_mesh(pmesh)
            bm.free()
            pobj = bpy.data.objects.new("Hoodie_Pocket", pmesh)
            bpy.context.collection.objects.link(pobj)
            pobj.data.materials.append(secondary)
            add_subsurf_and_smooth(pobj, levels=1, solidify=0.004)
            parts.append(pobj)

    elif kind == "jacket":
        # Open-front tailored jacket/coat with generous clearance over base layer
        clear_r = 0.036
        z_hem = torso[0]["z"] - 0.14
        hem_st = _interpolate_torso_station(torso, torso[0]["z"])
        hem_st["z"] = z_hem
        hem_st["rx"] += clear_r + 0.016
        hem_st["ry"] += clear_r + 0.014

        body_stations = [hem_st] + _offset_stations(torso[:-1], clear_r, clear_r)
        neck_top = dict(torso[-1])
        neck_top["rx"] += 0.036
        neck_top["ry"] += 0.036
        neck_top["z"] -= 0.018
        body_stations.append(neck_top)

        # Open front so inner t-shirt/shirt/dress shows cleanly underneath!
        coat = build_lofted_tube(
            "Jacket_Shell",
            body_stations,
            n_seg=30,
            material=primary,
            open_front_angle=0.42,
        )
        add_subsurf_and_smooth(coat, levels=2, solidify=0.0055)
        parts.append(coat)

        # Structured notched lapel collar band
        lapel = build_lofted_tube(
            "Jacket_Lapel",
            [
                {"z": torso[-2]["z"] - 0.08, "rx": torso[-2]["rx"] + clear_r + 0.006, "ry": torso[-2]["ry"] + clear_r + 0.006, "cy": 0.002},
                {"z": neck_top["z"] + 0.025, "rx": neck_top["rx"] + 0.016, "ry": neck_top["ry"] + 0.016, "cy": 0.004},
            ],
            n_seg=26,
            material=secondary,
            open_front_angle=0.45,
        )
        add_subsurf_and_smooth(lapel, levels=1, solidify=0.005)
        parts.append(lapel)

        for s in (-1, 1):
            u_pts = spec["arm_upper_pts"](s)
            l_pts = spec["arm_lower_pts"](s)
            shoulder_anchor = Vector((u_pts[0][0].x * 0.80, u_pts[0][0].y, u_pts[0][0].z - 0.015))
            wrist_pre = l_pts[1][0].lerp(l_pts[2][0], 0.86)
            sleeve_pts = [
                (shoulder_anchor, u_pts[0][1] + 0.016, u_pts[0][2] + 0.016),
                (u_pts[1][0], u_pts[1][1] + 0.032, u_pts[1][2] + 0.032),
                (u_pts[2][0], u_pts[2][1] + 0.033, u_pts[2][2] + 0.033),
                (u_pts[3][0], u_pts[3][1] + 0.033, u_pts[3][2] + 0.033),
                (l_pts[1][0], l_pts[1][1] + 0.031, l_pts[1][2] + 0.031),
                (wrist_pre, l_pts[2][1] + 0.027, l_pts[2][2] + 0.027),
                (l_pts[2][0], l_pts[2][1] + 0.026, l_pts[2][2] + 0.026),
            ]
            sl = build_limb_from_points(
                f"Jacket_Sleeve_{s}", sleeve_pts, n_seg=18, cap_bottom=False, cap_top=True, material=primary
            )
            add_subsurf_and_smooth(sl, levels=2, solidify=0.005)
            parts.append(sl)

    for p in parts:
        apply_modifiers(p)

    asset_name = f"{dir_name}_{kind}"
    out_path = os.path.join(PUBLIC_MODELS_DIR, "clothing", dir_name, f"{asset_name}.glb")
    export_glb(parts, out_path, draco=True)


def build_lower_garment(gender, kind):
    clear_scene()
    spec = get_body_spec(gender)
    pelvis = spec["pelvis"]
    dir_name = "men" if gender == "male" else "women"

    primary = make_pbr_material("Fabric_Primary", (0.16, 0.17, 0.19, 1.0), roughness=0.75, metallic=0.02)
    secondary = make_pbr_material("Fabric_Secondary", (0.22, 0.23, 0.25, 1.0), roughness=0.80, metallic=0.02)

    clear_r = 0.011
    waist_top = dict(pelvis[-1])
    waist_top["z"] += 0.005
    waist_top["rx"] += clear_r
    waist_top["ry"] += clear_r

    hip_mid = dict(pelvis[1])
    hip_mid["rx"] += clear_r + 0.004
    hip_mid["ry"] += clear_r + 0.004

    hip_low = dict(pelvis[0])
    hip_low["rx"] += clear_r + 0.006
    hip_low["ry"] += clear_r + 0.006

    parts = []
    pelvis_shell = build_lofted_tube(
        "Lower_Pelvis", [hip_low, hip_mid, waist_top], n_seg=30, cap_top=False, material=primary
    )
    add_subsurf_and_smooth(pelvis_shell, levels=2, solidify=0.0035)
    parts.append(pelvis_shell)

    # Snug waistband sitting cleanly underneath untucked tops
    wb = build_lofted_tube(
        "Lower_Waistband",
        [
            {"z": waist_top["z"] - 0.015, "rx": waist_top["rx"] + 0.001, "ry": waist_top["ry"] + 0.001, "cy": waist_top["cy"]},
            {"z": waist_top["z"] + 0.016, "rx": waist_top["rx"] + 0.001, "ry": waist_top["ry"] + 0.001, "cy": waist_top["cy"]},
        ],
        n_seg=28,
        material=secondary,
    )
    add_subsurf_and_smooth(wb, levels=1, solidify=0.0025)
    parts.append(wb)

    for s in (-1, 1):
        th = spec["thigh_pts"](s)
        ca = spec["calf_pts"](s)
        if kind == "shorts":
            leg_pts = [
                (th[0][0], th[0][1] + clear_r + 0.008, th[0][2] + clear_r + 0.008),
                (th[1][0], th[1][1] + clear_r + 0.016, th[1][2] + clear_r + 0.016),
                (th[2][0] + Vector((0, 0, 0.04)), th[2][1] + 0.028, th[2][2] + 0.028),
            ]
        elif kind == "jeans":
            leg_pts = [
                (th[0][0], th[0][1] + clear_r, th[0][2] + clear_r),
                (th[1][0], th[1][1] + clear_r + 0.004, th[1][2] + clear_r + 0.004),
                (th[2][0], th[2][1] + 0.016, th[2][2] + 0.016),
                (ca[1][0], ca[1][1] + 0.016, ca[1][2] + 0.016),
                (ca[2][0], ca[2][1] + 0.022, ca[2][2] + 0.022),
                (ca[3][0] + Vector((0, 0, 0.015)), 0.072, 0.072),
            ]
        else:  # tailored wide-straight trousers
            leg_pts = [
                (th[0][0], th[0][1] + 0.020, th[0][2] + 0.020),
                (th[1][0], th[1][1] + 0.026, th[1][2] + 0.026),
                (th[2][0], th[2][1] + 0.036, th[2][2] + 0.036),
                (ca[1][0], ca[1][1] + 0.038, ca[1][2] + 0.038),
                (ca[2][0], ca[2][1] + 0.048, ca[2][2] + 0.048),
                (ca[3][0] + Vector((0, 0, 0.012)), 0.095, 0.095),
            ]
        leg = build_limb_from_points(
            f"Leg_{s}", leg_pts, n_seg=20, cap_bottom=False, cap_top=False, material=primary
        )
        add_subsurf_and_smooth(leg, levels=2, solidify=0.004)
        parts.append(leg)

    for p in parts:
        apply_modifiers(p)

    out_path = os.path.join(PUBLIC_MODELS_DIR, "clothing", dir_name, f"{dir_name}_{kind}.glb")
    export_glb(parts, out_path, draco=True)


def build_women_dress():
    clear_scene()
    spec = get_body_spec("female")
    torso = spec["torso"]
    pelvis = spec["pelvis"]

    primary = make_pbr_material("Fabric_Primary", (0.10, 0.105, 0.12, 1.0), roughness=0.62, metallic=0.04)
    secondary = make_pbr_material("Fabric_Secondary", (0.85, 0.78, 0.65, 1.0), roughness=0.45, metallic=0.15)

    # Seamless architectural column midi dress from calf (z=0.38) up to collarbone
    stations = [
        {"z": 0.36, "rx": 0.255, "ry": 0.190, "cy": 0.012},
        {"z": 0.56, "rx": 0.232, "ry": 0.168, "cy": 0.012},
        {"z": 0.78, "rx": pelvis[0]["rx"] + 0.028, "ry": pelvis[0]["ry"] + 0.026, "cy": pelvis[0]["cy"]},
        {"z": 0.88, "rx": pelvis[1]["rx"] + 0.022, "ry": pelvis[1]["ry"] + 0.022, "cy": pelvis[1]["cy"]},
        {"z": 0.96, "rx": torso[1]["rx"] + 0.016, "ry": torso[1]["ry"] + 0.016, "cy": torso[1]["cy"]},
        {"z": 1.07, "rx": torso[2]["rx"] + 0.015, "ry": torso[2]["ry"] + 0.015, "cy": torso[2]["cy"]},
        {"z": 1.20, "rx": torso[3]["rx"] + 0.015, "ry": torso[3]["ry"] + 0.015, "cy": torso[3]["cy"], "bust": torso[3]["bust"]},
        {"z": 1.31, "rx": torso[4]["rx"] + 0.014, "ry": torso[4]["ry"] + 0.014, "cy": torso[4]["cy"], "bust": torso[4]["bust"]},
        {"z": 1.37, "rx": torso[5]["rx"] + 0.014, "ry": torso[5]["ry"] + 0.014, "cy": torso[5]["cy"]},
        {"z": 1.405, "rx": torso[6]["rx"] + 0.026, "ry": torso[6]["ry"] + 0.026, "cy": torso[6]["cy"], "v_drop": 0.045},
    ]

    dress = build_lofted_tube("Women_Dress_Body", stations, n_seg=34, material=primary)
    add_subsurf_and_smooth(dress, levels=2, solidify=0.004)

    # Subtle waist belt trim
    belt = build_lofted_tube(
        "Women_Dress_Belt",
        [
            {"z": 0.945, "rx": torso[1]["rx"] + 0.021, "ry": torso[1]["ry"] + 0.021, "cy": torso[1]["cy"]},
            {"z": 0.975, "rx": torso[1]["rx"] + 0.021, "ry": torso[1]["ry"] + 0.021, "cy": torso[1]["cy"]},
        ],
        n_seg=32,
        material=secondary,
    )
    add_subsurf_and_smooth(belt, levels=1, solidify=0.003)

    # Subtle tucked cap sleeves (clear of outerwear sleeves)
    parts = [dress, belt]
    for s in (-1, 1):
        u_pts = spec["arm_upper_pts"](s)
        cap_start = Vector((u_pts[0][0].x * 0.80, u_pts[0][0].y, u_pts[0][0].z - 0.015))
        cap_end = u_pts[0][0].lerp(u_pts[1][0], 0.35)
        sl = build_limb_from_points(
            f"Dress_Cap_{s}",
            [
                (cap_start, u_pts[0][1] * 0.85, u_pts[0][2] * 0.85),
                (cap_end, u_pts[0][1] + 0.010, u_pts[0][2] + 0.010),
            ],
            n_seg=18,
            cap_bottom=False,
            cap_top=True,
            material=primary,
        )
        add_subsurf_and_smooth(sl, levels=2, solidify=0.003)
        parts.append(sl)

    for p in parts:
        apply_modifiers(p)

    out_path = os.path.join(PUBLIC_MODELS_DIR, "clothing", "women", "women_dress.glb")
    export_glb(parts, out_path, draco=True)


def build_sneakers(gender):
    clear_scene()
    spec = get_body_spec(gender)
    dir_name = "men" if gender == "male" else "women"
    cx = spec["foot_center_x"]

    primary = make_pbr_material("Fabric_Primary", (0.93, 0.92, 0.89, 1.0), roughness=0.48, metallic=0.02)
    secondary = make_pbr_material("Fabric_Secondary", (0.66, 0.68, 0.71, 1.0), roughness=0.38, metallic=0.15)
    sole_mat = make_pbr_material("Sole_Base", (0.95, 0.94, 0.91, 1.0), roughness=0.62, metallic=0.0)
    hardware = make_pbr_material("Trim_Hardware", (0.74, 0.89, 0.96, 1.0), roughness=0.25, metallic=0.75)

    parts = []
    for s in (-1, 1):
        fx = s * cx
        # Sculpted architectural sole
        sole = build_lofted_tube(
            f"Sole_{s}",
            [
                {"z": 0.001, "rx": 0.050, "ry": 0.132, "cx": fx, "cy": -0.052},
                {"z": 0.028, "rx": 0.053, "ry": 0.136, "cx": fx, "cy": -0.052},
                {"z": 0.036, "rx": 0.049, "ry": 0.130, "cx": fx, "cy": -0.050},
            ],
            n_seg=24,
            cap_bottom=True,
            cap_top=True,
            material=sole_mat,
            power=2.6,
        )
        add_subsurf_and_smooth(sole, levels=2)
        parts.append(sole)

        # Upper shoe body
        upper = build_lofted_tube(
            f"Upper_{s}",
            [
                {"z": 0.032, "rx": 0.048, "ry": 0.128, "cx": fx, "cy": -0.050},
                {"z": 0.068, "rx": 0.045, "ry": 0.112, "cx": fx, "cy": -0.034},
                {"z": 0.098, "rx": 0.040, "ry": 0.058, "cx": fx, "cy": 0.006},
            ],
            n_seg=24,
            cap_bottom=True,
            cap_top=True,
            material=primary,
            power=2.4,
        )
        add_subsurf_and_smooth(upper, levels=2)
        parts.append(upper)

        # Heel tab accent
        heel = build_lofted_tube(
            f"HeelTab_{s}",
            [
                {"z": 0.042, "rx": 0.030, "ry": 0.016, "cx": fx, "cy": 0.066},
                {"z": 0.105, "rx": 0.026, "ry": 0.014, "cx": fx, "cy": 0.058},
            ],
            n_seg=14,
            cap_bottom=True,
            cap_top=True,
            material=secondary,
        )
        add_subsurf_and_smooth(heel, levels=1)
        parts.append(heel)

        # Minimalist tongue / lace bar accent
        lace = build_lofted_tube(
            f"LacePanel_{s}",
            [
                {"z": 0.062, "rx": 0.022, "ry": 0.024, "cx": fx, "cy": -0.072},
                {"z": 0.102, "rx": 0.020, "ry": 0.020, "cx": fx, "cy": -0.036},
            ],
            n_seg=14,
            cap_bottom=True,
            cap_top=True,
            material=hardware,
        )
        add_subsurf_and_smooth(lace, levels=1)
        parts.append(lace)

    for p in parts:
        apply_modifiers(p)

    out_path = os.path.join(PUBLIC_MODELS_DIR, "clothing", dir_name, f"{dir_name}_sneakers.glb")
    export_glb(parts, out_path, draco=True)


def build_hanger():
    clear_scene()
    titanium = make_pbr_material("Hanger_Titanium", (0.68, 0.70, 0.74, 1.0), roughness=0.22, metallic=0.92)
    obsidian = make_pbr_material("Hanger_Obsidian", (0.09, 0.095, 0.11, 1.0), roughness=0.45, metallic=0.1)

    # Sculpted curved shoulder bar
    bar_pts = [
        (Vector((-0.21, 0.0, -0.07)), 0.010, 0.014),
        (Vector((-0.11, 0.0, -0.02)), 0.012, 0.016),
        (Vector((0.0, 0.0, 0.00)), 0.013, 0.016),
        (Vector((0.11, 0.0, -0.02)), 0.012, 0.016),
        (Vector((0.21, 0.0, -0.07)), 0.010, 0.014),
    ]
    bar = build_limb_from_points("Hanger_Bar", bar_pts, n_seg=14, material=obsidian)
    add_subsurf_and_smooth(bar, levels=1)

    # Titanium neck & hook
    hook_pts = [
        (Vector((0.0, 0.0, 0.005)), 0.006, 0.006),
        (Vector((0.0, 0.0, 0.055)), 0.004, 0.004),
        (Vector((-0.022, 0.0, 0.088)), 0.0038, 0.0038),
        (Vector((0.0, 0.0, 0.118)), 0.0038, 0.0038),
        (Vector((0.026, 0.0, 0.102)), 0.0035, 0.0035),
    ]
    hook = build_limb_from_points("Hanger_Hook", hook_pts, n_seg=12, material=titanium)
    add_subsurf_and_smooth(hook, levels=1)

    for p in (bar, hook):
        apply_modifiers(p)

    out_path = os.path.join(PUBLIC_MODELS_DIR, "studio", "hanger.glb")
    export_glb([bar, hook], out_path, draco=True)


def render_verification_preview(gender, glb_paths, png_name, hidden=None):
    """Import mannequin + layered garments and render a quick inspection PNG."""
    clear_scene()
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_WORKBENCH"
    scene.display.shading.light = "STUDIO"
    scene.display.shading.color_type = "MATERIAL"
    scene.render.resolution_x = 900
    scene.render.resolution_y = 1100
    scene.render.filepath = os.path.join(SCRATCH_DIR, png_name)

    for path in glb_paths:
        bpy.ops.import_scene.gltf(filepath=path)

    if hidden is None:
        hidden = {
            "Mannequin_TorsoUpper",
            "Mannequin_Pelvis",
            "Mannequin_Thighs",
            "Mannequin_Calves",
            "Mannequin_ArmsUpper",
            "Mannequin_ArmsLower",
            "Mannequin_Feet",
        }
    for obj in bpy.data.objects:
        if obj.name in hidden:
            obj.hide_render = True

    cam_data = bpy.data.cameras.new("Cam")
    cam_obj = bpy.data.objects.new("Cam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    cam_obj.location = (0.75, -2.85, 1.05)
    direction = Vector((0.0, 0.0, 0.92)) - cam_obj.location
    cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    scene.camera = cam_obj
    bpy.ops.render.render(write_still=True)
    print(f"[PREVIEW] Rendered {scene.render.filepath}")


def main():
    ensure_dirs()
    print("=== WEARSPACE Blender 5.2 Asset Generation ===")
    build_mannequin("male")
    build_mannequin("female")
    build_hanger()

    for kind in ("tshirt", "shirt", "hoodie", "jacket"):
        build_upper_garment("male", kind)
    for kind in ("jeans", "trousers", "shorts"):
        build_lower_garment("male", kind)
    build_sneakers("male")

    for kind in ("tshirt", "blouse", "hoodie", "jacket"):
        build_upper_garment("female", kind)
    for kind in ("jeans", "trousers", "shorts"):
        build_lower_garment("female", kind)
    build_women_dress()
    build_sneakers("female")

    # Visual verification renders
    render_verification_preview(
        "male",
        [
            os.path.join(PUBLIC_MODELS_DIR, "mannequins", "male_mannequin.glb"),
            os.path.join(PUBLIC_MODELS_DIR, "clothing", "men", "men_tshirt.glb"),
            os.path.join(PUBLIC_MODELS_DIR, "clothing", "men", "men_jacket.glb"),
            os.path.join(PUBLIC_MODELS_DIR, "clothing", "men", "men_trousers.glb"),
            os.path.join(PUBLIC_MODELS_DIR, "clothing", "men", "men_sneakers.glb"),
        ],
        "verify_male_outfit.png",
    )
    render_verification_preview(
        "female",
        [
            os.path.join(PUBLIC_MODELS_DIR, "mannequins", "female_mannequin.glb"),
            os.path.join(PUBLIC_MODELS_DIR, "clothing", "women", "women_dress.glb"),
            os.path.join(PUBLIC_MODELS_DIR, "clothing", "women", "women_jacket.glb"),
            os.path.join(PUBLIC_MODELS_DIR, "clothing", "women", "women_sneakers.glb"),
        ],
        "verify_female_outfit.png",
        hidden={
            "Mannequin_TorsoUpper",
            "Mannequin_Pelvis",
            "Mannequin_Thighs",
            "Mannequin_ArmsUpper",
            "Mannequin_ArmsLower",
            "Mannequin_Feet",
        },
    )
    print("=== Asset Generation Complete ===")


if __name__ == "__main__":
    main()
