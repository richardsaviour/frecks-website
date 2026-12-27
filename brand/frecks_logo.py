import sys; sys.path.insert(0,'.')
from letters import *
from shapely.geometry import Polygon, box, Point
from shapely.ops import unary_union
from shapely import affinity
def f():
    W=80; M=H/2
    g=unary_union([box(0,0,W,S),box(0,0,S,H),box(0,M-S/2,W-14,M+S/2)])
    g=g.difference(tri([(-1,-1),(C,-1),(-1,C)])).union(tri([(S,S),(S+C2,S),(S,S+C2)]))
    return g,W
def c():
    W=94
    g=box(0,0,W,H).difference(box(S,S,W+1,H-S))
    g=g.difference(tri([(-1,-1),(C,-1),(-1,C)])).difference(tri([(-1,H-C),(-1,H+1),(C,H+1)]))
    g=g.union(tri([(S,S),(S+C2,S),(S,S+C2)])).union(tri([(S,H-S-C2),(S,H-S),(S+C2,H-S)]))
    return g,W
def k():
    from shapely.geometry import LineString
    M=H/2; x0=S*0.55; W=round(x0+M+S*0.72)
    stem=box(0,0,S,H)
    up=LineString([(x0-12,M+12),(x0+M+24,-24)]).buffer(S/2,cap_style=2,join_style=2)
    lo=LineString([(x0-12,M-12),(x0+M+24,H+24)]).buffer(S/2,cap_style=2,join_style=2)
    g=unary_union([stem,up,lo]).intersection(box(0,0,W,H))
    return g,W
def word(letters,gap=17):
    parts=[];x=0
    for fn in letters:
        g,W=fn(); parts.append(affinity.translate(g,x,0)); x+=W+gap
    return unary_union(parts),x-gap
# --- marks (height 150) ---
def mark_a():  # bolt-F: top arm, middle arm, 45° zig to an offset stem
    return Polygon([(30,0),(118,0),(118,34),(52,34),(52,50),(100,50),(100,84),(66,84),(66,150),(14,150),(14,104),(0,90),(0,30)]).buffer(0)
def mark_b():  # bolt-F, classic lightning tail
    return Polygon([(30,0),(118,0),(118,34),(52,34),(52,52),(104,52),(40,150),(46,86),(0,86),(0,30)]).buffer(0)
def mark_c():  # zig-zag stem like the original flag
    return Polygon([(30,0),(118,0),(118,36),(50,36),(50,50),(96,50),(96,82),(50,82),(84,116),(84,150),(30,150),(30,128),(0,98),(0,30)]).buffer(0)
def ticket(g):  # perforation bites, ticket-stub nod
    return g.difference(Point(0,67).buffer(11)).difference(Point(118,17).buffer(0))
def svg(geoms,path,w,h,bg='#fff'):
    body=''.join(f'<path fill="{col}" fill-rule="evenodd" d="{to_d(g,1,x,y)}"/>' for g,col,x,y in geoms)
    open(path,'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w*1.6:.0f}" height="{h*1.6:.0f}"><rect width="{w}" height="{h}" fill="{bg}"/>{body}</svg>')
if __name__=='__main__':
    wm,ww=word([f,r,e,c,k,s]); print('wordmark width',ww)
    RED='#E5172F'
    items=[]
    for i,m in enumerate([mark_c()]):
        items.append((affinity.scale(m,0.66,0.66,origin=(0,0)),RED,20+i*110,20))
    items.append((wm,'#0B0B0C',20,150))
    svg(items,'options.svg',ww+40,280)
    open('wm.txt','w').write(f"{ww}\n"+to_d(wm))
