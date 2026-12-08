"""Build the ATSOC headset and render its scroll poses with Blender 4.3+.

blender -b -t 8 -P tools/render-headset.py -- public/logo-transparent.png /tmp/atsoc-frames
The first angle is also the static, accessible poster.
"""
import argparse
import math

import sys
from pathlib import Path

import bpy
from mathutils import Vector

parser = argparse.ArgumentParser()
parser.add_argument("logo")
parser.add_argument("output")
parser.add_argument("--frames", type=int, default=48)
parser.add_argument("--indices", default="")
parser.add_argument("--size", type=int, default=768)
parser.add_argument("--samples", type=int, default=38)
parser.add_argument("--depth-mask", action="store_true", help="Render only material between the lettering plane and camera.")
args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:])
out = Path(args.output)
out.mkdir(parents=True, exist_ok=True)
pi, sin, cos = math.pi, math.sin, math.cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
root = bpy.data.objects.new("ATSOC / assembly", None)
scene.collection.objects.link(root)

def material(name, color, roughness, metal=0, grain=0, strength=.13):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    bs = nodes.get("Principled BSDF")
    bs.inputs["Base Color"].default_value = (*color, 1)
    bs.inputs["Metallic"].default_value = metal
    bs.inputs["Roughness"].default_value = roughness
    if grain:
        coord = nodes.new("ShaderNodeTexCoord")
        noise = nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = grain
        noise.inputs["Detail"].default_value = 2.6
        links.new(coord.outputs["Object"], noise.inputs["Vector"])
        bump = nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = strength
        bump.inputs["Distance"].default_value = .0028
        links.new(noise.outputs["Fac"], bump.inputs["Height"])
        links.new(bump.outputs["Normal"], bs.inputs["Normal"])
        rough = nodes.new("ShaderNodeMapRange")
        rough.inputs["To Min"].default_value = roughness * .76
        rough.inputs["To Max"].default_value = min(1, roughness * 1.24)
        links.new(noise.outputs["Fac"], rough.inputs["Value"])
        links.new(rough.outputs["Result"], bs.inputs["Roughness"])
    return mat

band = material("Midnight / full-grain leather", (.013,.020,.035), .415, .04, 235, .28)
pads = material("Nappa / ear cushions", (.014,.020,.030), .47, 0, 180, .32)
pads.node_tree.nodes.get("Principled BSDF").inputs["Sheen Weight"].default_value = .13
thread = material("Tonal stitching", (.083,.105,.14), .54)
alloy = material("Satin titanium / yokes and bright cuts", (.29,.35,.43), .245, .92, 630, .035)
shell = material("Anodized midnight aluminium", (.042,.065,.105), .315, .82, 430, .052)
face = material("Graphite / turned aluminium", (.078,.106,.148), .265, .89)
bs = face.node_tree.nodes.get("Principled BSDF")
bs.inputs["Anisotropic"].default_value = .61
tangent = face.node_tree.nodes.new("ShaderNodeTangent")
tangent.direction_type = 'RADIAL'
tangent.axis = 'X'
face.node_tree.links.new(tangent.outputs["Tangent"],bs.inputs["Tangent"])
coords = face.node_tree.nodes.new("ShaderNodeTexCoord")
radial = face.node_tree.nodes.new("ShaderNodeVectorMath")
radial.operation = 'MULTIPLY'
radial.inputs[1].default_value = (0, 2.04, 1.575)
links = face.node_tree.links
links.new(coords.outputs["Object"], radial.inputs[0])
length = face.node_tree.nodes.new("ShaderNodeVectorMath")
length.operation = 'LENGTH'
links.new(radial.outputs[0], length.inputs[0])
frequency = face.node_tree.nodes.new("ShaderNodeMath")
frequency.operation = 'MULTIPLY'
frequency.inputs[1].default_value = 920
links.new(length.outputs["Value"], frequency.inputs[0])
groove = face.node_tree.nodes.new("ShaderNodeMath")
groove.operation = 'SINE'
links.new(frequency.outputs[0],groove.inputs[0])
micro = face.node_tree.nodes.new("ShaderNodeBump")
micro.inputs["Distance"].default_value = .00028
micro.inputs["Strength"].default_value = .15
links.new(groove.outputs[0],micro.inputs["Height"])
links.new(micro.outputs[0],bs.inputs["Normal"])
# Radial machining scatters the light differently along and across the brushing.
split = face.node_tree.nodes.new("ShaderNodeSeparateXYZ")
links.new(coords.outputs["Object"],split.inputs[0])
angle = face.node_tree.nodes.new("ShaderNodeMath")
angle.operation = 'ARCTAN2'
links.new(split.outputs["Z"],angle.inputs[0])
links.new(split.outputs["Y"],angle.inputs[1])
twice = face.node_tree.nodes.new("ShaderNodeMath")
twice.operation = 'MULTIPLY_ADD'
twice.inputs[1].default_value=2
twice.inputs[2].default_value=-.65
links.new(angle.outputs[0],twice.inputs[0])
direction = face.node_tree.nodes.new("ShaderNodeMath")
direction.operation = 'COSINE'
links.new(twice.outputs[0],direction.inputs[0])
ramp = face.node_tree.nodes.new("ShaderNodeMapRange")
ramp.inputs["From Min"].default_value=-1
ramp.inputs["To Min"].default_value=.17
ramp.inputs["To Max"].default_value=.37
links.new(direction.outputs[0],ramp.inputs["Value"])
links.new(ramp.outputs[0],bs.inputs["Roughness"])
tint=face.node_tree.nodes.new("ShaderNodeMixRGB")
tint.inputs[1].default_value=(.036,.054,.081,1)
tint.inputs[2].default_value=(.16,.21,.28,1)
fac=face.node_tree.nodes.new("ShaderNodeMapRange")
fac.inputs["From Min"].default_value=-1
links.new(direction.outputs[0],fac.inputs["Value"])
links.new(fac.outputs[0],tint.inputs[0])
links.new(tint.outputs[0],bs.inputs["Base Color"])
rubber = material("Rubber / acoustic gasket",(.008,.012,.019),.50,0,250)
fabric = material("Woven acoustic textile",(.012,.017,.027),.79,0,420,.45)
graphite = material("Graphite controls",(.038,.049,.066),.34,.53,300,.07)

def mesh(name, vertices, faces, mat, parent=root):
    data=bpy.data.meshes.new(name)
    data.from_pydata(vertices,[],faces)
    data.update()
    obj=bpy.data.objects.new(name,data)
    scene.collection.objects.link(obj)
    obj.parent=parent
    obj.data.materials.append(mat)
    for face_poly in data.polygons:
        face_poly.use_smooth=True
    return obj

def sweep(name, rings, samples, surface, mat, parent=root, closed=False):
    verts=[surface(i/rings, 2*pi*j/samples) for i in range(rings+(not closed)) for j in range(samples)]
    nr = rings if closed else rings+1
    quads=[(i*samples+j,i*samples+(j+1)%samples,((i+1)%nr)*samples+(j+1)%samples,((i+1)%nr)*samples+j)
           for i in range(rings) for j in range(samples)]
    if not closed:
        quads += [tuple(reversed(range(samples))),tuple(rings*samples+j for j in range(samples))]
    return mesh(name,verts,quads,mat,parent)

def cord(name, points, radius, mat, parent=root, smooth=True):
    data=bpy.data.curves.new(name,'CURVE')
    data.dimensions='3D'
    data.resolution_u=12
    data.bevel_depth=radius
    data.bevel_resolution=3
    data.use_fill_caps=True
    if smooth:
        spline=data.splines.new('BEZIER')
        spline.bezier_points.add(len(points)-1)
        for b,p in zip(spline.bezier_points,points):
            b.co=p
            b.handle_left_type=b.handle_right_type='AUTO'
    else:
        spline=data.splines.new('POLY')
        spline.points.add(len(points)-1)
        for b,p in zip(spline.points,points): b.co=(*p,1)
    obj=bpy.data.objects.new(name,data)
    scene.collection.objects.link(obj)
    obj.parent=parent
    obj.data.materials.append(mat)
    return obj

def signed(v,p): return math.copysign(abs(v)**p,v)

def headband(start,end,half_height,half_width,material_,name):
    def arc(u,v):
        a=start+(end-start)*u
        bevel = min(1,.71+min(u,1-u)*38)
        offset=half_height*signed(cos(v),.60)*bevel
        width=half_width*(.85+.15*sin(a))*bevel
        return ((1.04+offset)*cos(a),width*signed(sin(v),.60),.22+(1.20+offset)*sin(a))
    return sweep(name,104,36,arc,material_)

headband(-.085,pi+.085,.045,.145,alloy,"Spring steel / adjustable spine")
headband(.29,pi-.29,.087,.208,band,"Wrapped leather / headband")
for a,b in [(.255,.32),(pi-.32,pi-.255)]:
    headband(a,b,.078,.19,graphite,"Headband end ferrule")
for side in [-1,1]:
    def seam(t): return ((1.04+.053)*cos(t),side*.192*(.85+.15*sin(t)),.22+(1.20+.053)*sin(t))
    cord("Rolled welt", [seam(.321+(pi-.642)*i/80) for i in range(81)],.0064,band)
    vertices, faces=[],[]
    for i in range(92):
        st=.34+(pi-.68)*i/92
        for j in range(5):
            a=st+j*.0039
            for k in range(6):
                ph=2*pi*k/6
                r=.061+.0033*cos(ph)
                vertices.append(((1.04+r)*cos(a),side*(.181*(.85+.15*sin(a))+.0033*sin(ph)),.22+(1.20+r)*sin(a)))
        base=i*30
        for j in range(4):
            for k in range(6):
                faces.append((base+j*6+k,base+j*6+(k+1)%6,base+(j+1)*6+(k+1)%6,base+(j+1)*6+k))
    mesh("Saddle stitch",vertices,faces,thread)

# UV print with the existing, exact brand artwork.
logo = bpy.data.materials.new("ATSOC / official signature")
logo.use_nodes=True
nodes, links=logo.node_tree.nodes,logo.node_tree.links
image=nodes.new("ShaderNodeTexImage")
image.image=bpy.data.images.load(str(Path(args.logo).resolve()))
bs=nodes.get("Principled BSDF")
links.new(image.outputs["Color"],bs.inputs["Base Color"])
bs.inputs["Metallic"].default_value=.39
bs.inputs["Roughness"].default_value=.32
mix=nodes.new("ShaderNodeMixShader")
trans=nodes.new("ShaderNodeBsdfTransparent")
links.new(image.outputs["Alpha"],mix.inputs[0])
links.new(trans.outputs[0],mix.inputs[1])
links.new(bs.outputs[0],mix.inputs[2])
links.new(mix.outputs[0],nodes.get("Material Output").inputs["Surface"])

def ellipsoid(name,center,scale,mat,parent,rotation=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24)
    obj=bpy.context.object
    obj.name=name
    obj.parent=parent
    obj.location=center
    obj.scale=scale
    if rotation: obj.rotation_euler=rotation
    obj.data.materials.append(mat)
    for f in obj.data.polygons:f.use_smooth=True
    return obj

for side in [-1,1]:
    cup=bpy.data.objects.new("Left assembly" if side<0 else "Right assembly",None)
    scene.collection.objects.link(cup)
    cup.parent=root
    cup.location=(side*.98,0,-.36)
    cup.rotation_euler[1]=side*math.radians(4)
    # Cross sections are ordered from the ear-facing side towards the cover.
    def lathe(name, profile, mat, texture=False):
        def sample(u,v):
            x,r=profile[round(u*(len(profile)-1))]
            fold=0
            if texture:
                fold=(.0033*sin(17*v+9*x)+.0032*sin(29*v-11*x)+.0018*sin(41*v))*sin(pi*u)**2
            return (side*(x+fold*.48),(.49*r+fold)*signed(cos(v),.90),(.635*r+fold)*signed(sin(v),.91))
        return sweep(name,len(profile)-1,144,sample,mat,cup)
    lathe("Memory foam / rolled cushion",
          [(-.095,.52),(-.17,.52),(-.24,.555),(-.282,.62),(-.299,.72),(-.298,.82),
           (-.282,.90),(-.25,.962),(-.20,.99),(-.145,1.00),(-.098,.975),(-.065,.92),(-.058,.78),(-.095,.52)],pads,True)
    lathe("Cushion retaining welt",[(-.112,.972),(-.107,.986),(-.099,.988),(-.094,.974)],rubber)
    lathe("Acoustic scrim",[(-.15,.001),(-.15,.57),(-.139,.64)],fabric)
    lathe("Seal",[(-.093,.87),(-.088,.947),(-.057,.966),(-.032,.944)],rubber)
    lathe("Ear cup / deep drawn housing",[(-.064,.72),(-.060,.923),(-.042,.973),(-.013,.994),
        (.036,1.00),(.094,.986),(.148,.956),(.187,.914),(.207,.87),(.209,.81)],shell)
    lathe("Machined detail / edge",[(.145,.96),(.151,.96),(.163,.948),(.165,.939)],alloy)
    lathe("Cover / gasket",[(.195,.89),(.204,.888),(.214,.876),(.214,.84)],rubber)
    lathe("Radially brushed face",[(.208,.872),(.222,.87),(.236,.849),(.248,.82),(.253,.77),(.254,.64),(.254,.001)],face)
    # A second edge catches a thin light at grazing angles.
    lathe("Inner bevel",[(.223,.87),(.229,.865),(.231,.858)],alloy)
    width=.445
    height=width*612/1600
    coords=[(side*.2548,side*y,z-.035) for y,z in [(-width/2,-height/2),(width/2,-height/2),(width/2,height/2),(-width/2,height/2)]]
    decal=mesh("Signature inlay",coords,[(0,1,2,3)],logo,cup)
    uv=decal.data.uv_layers.new()
    for i,p in enumerate([(0,0),(1,0),(1,1),(0,1)]): uv.data[i].uv=p
    # A continuous fork and two captive pivots mechanically join the cup to the headband.
    def fork(u,v):
        a=-.06+(pi+.12)*u
        offset=.037*signed(cos(v),.65)
        return (side*(.030+.039*signed(sin(v),.63)),(.511+offset)*cos(a),.042+(.565+offset)*sin(a))
    sweep("Suspension fork / satin titanium",66,22,fork,alloy,cup)
    for front in [-1,1]:
        ellipsoid("Pivot bezel",(side*.029,front*.500,.018),(.083,.039,.085),graphite,cup)
        ellipsoid("Flush titanium pin",(side*.029,front*.533,.018),(.048,.015,.048),alloy,cup)
    if side==1:
        ellipsoid("Boom hinge",(.105,-.383,-.28),(.108,.083,.098),graphite,cup)
        ellipsoid("Boom hinge / bearing",(.143,-.393,-.28),(.078,.085,.077),alloy,cup)
        cord("Articulated microphone arm",[(.120,-.399,-.28),(.104,-.574,-.33),(.040,-.83,-.405),
             (-.138,-1.075,-.448),(-.334,-1.268,-.448),(-.482,-1.374,-.420)],.031,graphite,cup)
        cord("Microphone arm / metallic edge",[(.130,-.419,-.26),(.111,-.578,-.31),(.047,-.83,-.385),
             (-.135,-1.075,-.428),(-.335,-1.268,-.428),(-.477,-1.36,-.402)],.009,alloy,cup)
        foam=ellipsoid("Windshield",(-.529,-1.410,-.413),(.074,.073,.16),fabric,cup)
        foam.rotation_euler=Vector((-.79,-.57,.15)).to_track_quat('Z','Y').to_euler()
    for i in range(6):
        a=4.9+i*.075
        ellipsoid("Lower acoustic vent",(side*.104,.482*cos(a),.617*sin(a)),(.023,.008,.010),rubber,cup)

world=bpy.data.worlds.new("Studio / reflected environment")
scene.world=world
world.use_nodes=True
wn=world.node_tree.nodes
wl=world.node_tree.links
hdri=next((p for p in (Path(bpy.utils.system_resource('DATAFILES'))/'studiolights/world/studio.exr',
                        Path('/usr/share/blender/datafiles/studiolights/world/studio.exr')) if p.exists()),None)
bg=wn.get("Background")
if hdri:
    env=wn.new("ShaderNodeTexEnvironment")
    env.image=bpy.data.images.load(str(hdri))
    wl.new(env.outputs["Color"],bg.inputs["Color"])
bg.inputs["Strength"].default_value=.40

def aim(obj,target):obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
def softbox(name,location,target,power,width,height,color):
    lamp=bpy.data.lights.new(name,'AREA')
    lamp.shape='RECTANGLE'
    lamp.energy=power
    lamp.size=width
    lamp.size_y=height
    lamp.color=color
    obj=bpy.data.objects.new(name,lamp)
    scene.collection.objects.link(obj)
    obj.location=location
    aim(obj,target)

softbox("Key / overhead silk",(-2.0,-4.0,5.0),(0,0,.1),510,4.0,2.8,(.91,.95,1))
softbox("Face / vertical strip",(4.0,-1.8,2.7),(1,0,0),320,.95,4.4,(.87,.92,1))
softbox("Cool rim",(-2,2.1,2.6),(0,0,.35),540,1.5,3.5,(.56,.70,1))
softbox("Rear silver sweep",(2.0,3.8,1.2),(0,0,.1),390,.85,3.5,(.9,.95,1))
softbox("Low fill",(0,-4.1,-2.4),(0,0,-.25),130,3.2,1.2,(.76,.82,1))
camera=bpy.data.cameras.new("Product portrait")
cam=bpy.data.objects.new("Camera",camera)
scene.collection.objects.link(cam)
cam.location=(4.45,-6.9,2.65)
aim(cam,(0,-.13,.18))
camera.type='ORTHO'
camera.ortho_scale=3.35
scene.camera=cam
scene.render.engine='CYCLES'
scene.cycles.samples=args.samples
scene.cycles.use_denoising=False
scene.cycles.max_bounces=5
scene.cycles.transparent_max_bounces=4
scene.render.film_transparent=True
scene.render.use_persistent_data=True
scene.render.resolution_x=scene.render.resolution_y=args.size
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGBA'
scene.render.image_settings.color_depth='8'
scene.view_settings.view_transform='AgX'
scene.view_settings.exposure=.10
if args.depth_mask:
    # Slice the assembled model in world space. This stays registered to the beauty
    # render as the near earcup and the headband swing across the text.
    matte = bpy.data.materials.new("Lettering / near-side matte")
    matte.use_nodes = True
    nodes, links = matte.node_tree.nodes, matte.node_tree.links
    position = nodes.new("ShaderNodeNewGeometry")
    distance = nodes.new("ShaderNodeVectorMath")
    distance.operation = 'DOT_PRODUCT'
    distance.inputs[1].default_value = (cam.location - Vector((0,-.13,.18))).normalized()
    links.new(position.outputs["Position"], distance.inputs[0])
    near = nodes.new("ShaderNodeMath")
    near.operation = 'GREATER_THAN'
    near.inputs[1].default_value = .06
    links.new(distance.outputs["Value"], near.inputs[0])
    layers = nodes.new("ShaderNodeMixShader")
    links.new(near.outputs[0], layers.inputs[0])
    links.new(nodes.new("ShaderNodeBsdfTransparent").outputs[0], layers.inputs[1])
    links.new(nodes.new("ShaderNodeEmission").outputs[0], layers.inputs[2])
    links.new(layers.outputs[0], nodes.get("Material Output").inputs["Surface"])
    bpy.context.view_layer.material_override = matte
    scene.cycles.transparent_max_bounces = 24
    scene.view_settings.view_transform = 'Raw'
    scene.view_settings.exposure = 0
indices = [int(i) for i in args.indices.split(',') if i] or range(args.frames)
for i in indices:
    p=i/(args.frames-1)
    # The camera and softboxes stay fixed: silhouette, earcup occlusion, inlay and reflections change with the object.
    root.rotation_euler=tuple(math.radians(x) for x in (-5+21*p, -14+32*p, -20+83*p))
    scene.render.filepath=str(out/f"{i:02d}.png")
    bpy.ops.render.render(write_still=True)
