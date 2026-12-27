from shapely.geometry import box, Polygon
from shapely.ops import unary_union
from shapely import affinity
S=21; C=30; H=100
C2=C-0.586*S
def tri(pts): return Polygon(pts)
def cut_tr(g,W,y0=0): return g.difference(tri([(W-C,y0-1),(W+1,y0-1),(W+1,y0+C)]))
def m():
    W=152; g=box(0,0,W,H).difference(box(S,S,W/2-S/2,H+1)).difference(box(W/2+S/2,S,W-S,H+1))
    g=cut_tr(g,W); g=g.union(tri([(W-S-C2,S),(W-S,S),(W-S,S+C2)]))
    # small chamfer on middle shoulder for rhythm
    return g,W
def u():
    W=100; g=box(0,0,W,H).difference(box(S,-1,W-S,H-S))
    g=g.difference(tri([(-1,H-C),(-1,H+1),(C,H+1)])); g=g.union(tri([(S,H-S-C2),(S,H-S),(S+C2,H-S)]))
    return g,W
def l():
    W=62; g=box(0,0,S,H).union(box(0,H-S,W,H))
    g=g.difference(tri([(-1,H-C),(-1,H+1),(C,H+1)])); return g,W
def e():
    W=100; M=H/2
    g=box(0,0,W,H).difference(box(S,S,W-S,M-S/2)).difference(box(S,M+S/2,W+1,H-S))
    g=g.difference(tri([(-1,-1),(C,-1),(-1,C)])).difference(tri([(-1,H-C),(-1,H+1),(C,H+1)]))
    g=g.union(tri([(S,S),(S+C2,S),(S,S+C2)])).union(tri([(S,H-S-C2),(S,H-S),(S+C2,H-S)]))
    g=g.difference(tri([(W-C,-1),(W+1,-1),(W+1,C)])).union(tri([(W-S-C2,S),(W-S,S),(W-S,S+C2)]))
    return g,W
def r():
    W=78; g=box(0,0,W,S).union(box(0,0,S,H))
    g=g.difference(tri([(-1,-1),(C,-1),(-1,C)])).union(tri([(S,S),(S+C2,S),(S,S+C2)]))
    return g,W
def s():
    W=98; M=H/2
    g=unary_union([box(0,0,W,S),box(0,0,S,M+S/2),box(0,M-S/2,W,M+S/2),box(W-S,M-S/2,W,H),box(0,H-S,W,H)])
    g=g.difference(tri([(-1,-1),(C,-1),(-1,C)])).union(tri([(S,S),(S+C2,S),(S,S+C2)]))
    g=g.difference(tri([(W+1,H-C),(W+1,H+1),(W-C,H+1)])).union(tri([(W-S,H-S-C2),(W-S,H-S),(W-S-C2,H-S)]))
    return g,W
def word(gap=17):
    parts=[];x=0
    for fn in (m,u,l,e,r,s):
        g,W=fn(); parts.append(affinity.translate(g,x,0)); x+=W+gap
    return unary_union(parts), x-gap
def to_d(g,k=1,ox=0,oy=0):
    polys=[g] if g.geom_type=='Polygon' else list(g.geoms)
    d=""
    for p in polys:
        for ring in [p.exterior,*p.interiors]:
            cs=list(ring.coords)[:-1]
            d+="M"+" L".join(f"{ox+x*k:.2f} {oy+y*k:.2f}" for x,y in cs)+"Z"
    return d
