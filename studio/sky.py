"""Paint the shared dusk sky at pixel resolution. Run from the repository root."""
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates
import random as R
W,H=1200,540
Y,X=np.mgrid[0:H,0:W]
x=X/H-1.111
y=Y/H
def rgb(c):return np.array(list(bytes.fromhex(c)),float)
def mix(a,b,t):return a+(b-a)*np.clip(t,0,1)[...,None]
def noise(scale,sy=None):
    nx,ny=int(W/scale),int(H/(sy or scale))
    return map_coordinates(np.random.randn(ny+6,nx+6),[Y*ny/H+3,X*nx/W+3],order=3)
def gradient(pal,t):
    return np.dstack([np.interp(t,list(pal),ch) for ch in np.array(list(map(rgb,pal.values()))).T])
# sky, backlit cloud bank, haze and mountain silhouettes
def paint():
    sky='100e38 292167 6347ac cb64b0 ff9576 ffd990'
    clouds='302462 5a3992 9a4ca1 f98694 ffd9a4'
    mt='c27299 8a518c 5b3b7c 382965'
    R.seed(72)
    np.random.seed(469)
    a=noise(150,80)*.022+noise(90,25)*.008+noise(38,10)*.005+noise(12,5)*.003
    b=noise(200,40)*.025+noise(65,13)*.02+noise(40,8)*.012+noise(17,5)*.008+noise(5,2)*.004+noise(2)*.002
    t=y+a*.55-.05*x*x
    img=gradient(dict(zip([0,.12,.233,.337,.439,.534],sky.split())),t)
    # faint milky way
    img+=np.maximum(0,(a*13+.4)*np.exp(-((y+.42*x-.16)*9)**2))[...,None]*[21,29,53]
    # sculpt clouds with rippling edges and bands of sunset light
    for cx,cy,r,h in [(0,.46,1.3,.12),(-.83,.31,.52,.155),(.74,.37,.45,.205),(.4,.36,.25,.055),(-.24,.39,.2,.04),(.92,.165,.29,.092),(-.67,.17,.24,.035),(.34,.24,.16,.017)]:
        line=np.ones(W)*2
        for i in range(52):
            u=R.uniform(-1,1)
            w=R.uniform(.04,.27)*r
            z=R.uniform(.1,.69)*h
            f=(x[0]-cx-u*r)/w
            line=np.minimum(line,np.where(abs(f)<1,cy-(1-u*u)*h*.47-z*np.sqrt(np.maximum(0,1-f*f)),2))
        d=(y-line+.83*b+0.38*a)
        v=d/max(.06,h)
        intensity=.35+.44*np.clip(v,0,1)+.19*(y-.3)/.19+.45*b/.07-.27*abs(x)
        intensity=np.floor(intensity*5)/5
        col=gradient(dict(zip([-.6,-.18,.34,.82,1.4],clouds.split())),intensity)
        glow=np.clip((.65-abs(x))*.8+.4,0,1)
        col+=np.where((d<.007)&(b>.003),1.,0.)[...,None]*glow[...,None]*[45,33,14]
        opacity=np.clip((1.04-abs(x-cx)/r)*4.,0,1)
        img=mix(img,col,opacity*np.where(d>0,np.clip(1-v*.65,0,1),0)*(.68 if h<.14 else .89))
    # stars and bright crosses
    for i in range(1850):
        u,v=R.randrange(6,W-6),R.randrange(2,228)
        if R.random()<(v/209)**2:continue
        color=R.choice([[180,209,255],[255,216,156],[242,222,255]])
        n=R.random()**3
        img[v,u]+=np.array(color)*(.1+n*.82)
        if n>.915 and v>5:
            img[v-4:v+5,u-4:u+5]+=np.exp(-.19*np.add.outer(np.arange(-4,5)**2,np.arange(-4,5)**2))[...,None]*[48,37,48]
            img[v-1:v+2,u]+=np.array(color)*.67
            img[v,u-1:u+2]+=np.array(color)*.57
            if i%4==0:img[v-3:v+4,u]+=np.array(color)*.6
    # distant jagged ridges with atmospheric depth
    for k,color in enumerate(mt.split()):
        ridge=.425+.048*k-abs(x[0])*.145+sum(noise(size)[0]*.026*(size/60)**.69 for size in [71,29,12,5,2])
        heights=y-ridge
        snow=heights<.022+np.sin(x*92)*.004+b*.15
        rock=rgb(color)+((.6*a+b)*160)[...,None]
        rock+=np.where(snow,1.,0.)[...,None]*[26,19,24]
        img=mix(img,rock,(heights>0)*1.)
    Image.fromarray(np.uint8(np.clip(img,0,255))).save('assets/sky.webp',lossless=True,method=5)

if __name__=="__main__":
    paint()
