"""The view from within the aperture, also used in the 3-D print."""
import numpy as np
from functools import lru_cache
from blocking import sample
@lru_cache(2)
def axes(h,w):
    return np.linspace(-1,1,w,dtype='f')[None,:],np.linspace(-1,1,h,dtype='f')[:,None]
def eyelight(plate,t,curve=None):
    # A first-person view of the reverse face of the incision.
    # The actor draws the camera out with the weapon.
    curve=curve or [(0,.09,-.091,-.12),(7,.42,-.15,-.17),(16,.71,-.064,-.21),
                    (24,.889,.014,-.22),(31,1.25,.055,-.27),(36,2.5,.079,-.298)]
    if t>=curve[-1][0]:return plate
    w0,dy,slant=sample(curve,t)
    h,w=plate.shape[:2]
    x,y=axes(h,w)
    d=np.abs(y-dy-x*slant)-w0*(1-.238*x*x/(1+.2*w0))
    lip=np.clip(.5+(d-.004)*h*.6,0,1)[:,:,None]
    line=np.clip(.5+(d+.003)*h*.6,0,1)[:,:,None]
    wall=np.float32([8.,5.,22.])[None,None,:]+np.clip(1-np.abs(d)[:,:,None]*9,0,1)*np.float32([29,18,38])
    rim=np.float32([249,211,131])[None,None,:]*np.clip(.61+x[:,:,None]*.32+.2*np.cos(7.64*x[:,:,None]-t*.39),.47,1)
    return np.uint8((plate*(1-line)+rim*line)*(1-lip)+lip*wall)
