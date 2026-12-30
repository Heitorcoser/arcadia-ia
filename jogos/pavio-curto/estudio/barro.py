"""Barro digital: campos de distância que se fundem (veio do estúdio do Four Nights in Forest)."""
import numpy as np, math, json, sys, os, subprocess, tempfile
from numba import njit, prange
from skimage.measure import marching_cubes

@njit(fastmath=True, inline='always')
def _prim(P, x, y, z):
    t = P[0]
    if t == 0.:  # cápsula com dois raios
        bax = P[5]-P[1]; bay = P[6]-P[2]; baz = P[7]-P[3]
        pax = x-P[1]; pay = y-P[2]; paz = z-P[3]
        bb = bax*bax+bay*bay+baz*baz+1e-9
        h = (pax*bax+pay*bay+paz*baz)/bb
        h = 0. if h < 0. else (1. if h > 1. else h)
        dx = pax-bax*h; dy = pay-bay*h; dz = paz-baz*h
        return math.sqrt(dx*dx+dy*dy+dz*dz)-(P[4]+(P[8]-P[4])*h)
    if t == 3.:  # cilindro de quina arredondada, de a até b
        bax = P[5]-P[1]; bay = P[6]-P[2]; baz = P[7]-P[3]; L = math.sqrt(bax*bax+bay*bay+baz*baz)+1e-9; bax /= L; bay /= L; baz /= L
        qx = x-(P[1]+P[5])*.5; qy = y-(P[2]+P[6])*.5; qz = z-(P[3]+P[7])*.5; h = qx*bax+qy*bay+qz*baz; rr = math.sqrt(max(qx*qx+qy*qy+qz*qz-h*h,0.)); rd = P[8]
        u = rr-P[4]+rd; v = abs(h)-L*.5+rd; a = max(u,0.); b = max(v,0.); return math.sqrt(a*a+b*b)+min(max(u,v),0.)-rd
    px = x-P[1]; py = y-P[2]; pz = z-P[3]
    lx = P[12]*px+P[15]*py+P[18]*pz
    ly = P[13]*px+P[16]*py+P[19]*pz
    lz = P[14]*px+P[17]*py+P[20]*pz
    if t == 1.:  # elipsoide
        k0 = math.sqrt((lx/P[5])**2+(ly/P[6])**2+(lz/P[7])**2)
        k1 = math.sqrt((lx/P[5]**2)**2+(ly/P[6]**2)**2+(lz/P[7]**2)**2)+1e-9
        return k0*(k0-1.)/k1
    # caixa arredondada
    r = P[8]
    qx = abs(lx)-P[5]+r; qy = abs(ly)-P[6]+r; qz = abs(lz)-P[7]+r
    ax = max(qx,0.); ay = max(qy,0.); az = max(qz,0.)
    return math.sqrt(ax*ax+ay*ay+az*az)+min(max(qx,max(qy,qz)),0.)-r

@njit(fastmath=True)
def _campo(PR, x, y, z):
    d = 1e3
    for i in range(PR.shape[0]):
        P = PR[i]; e = _prim(P, x, y, z); k = P[9]
        if P[10] == 0.:
            h = max(k-abs(d-e),0.)/k; d = min(d,e)-h*h*k*.25
        else:
            h = max(k-abs(-d-e),0.)/k; d = max(d,-e)+h*h*k*.25
    return d

@njit(parallel=True, fastmath=True)
def _grade(PR, o, s, n):
    G = np.empty((n[0],n[1],n[2]), np.float32)
    for i in prange(n[0]):
        for j in range(n[1]):
            for k in range(n[2]):
                G[i,j,k] = _campo(PR, o[0]+i*s, o[1]+j*s, o[2]+k*s)
    return G

@njit(parallel=True, fastmath=True)
def _pontos(PR, V):
    R = np.empty(V.shape[0], np.float32)
    for i in prange(V.shape[0]): R[i] = _campo(PR, V[i,0], V[i,1], V[i,2])
    return R

@njit(parallel=True, fastmath=True)
def _cada(PR, V):
    R = np.empty((V.shape[0], PR.shape[0]), np.float32)
    for i in prange(V.shape[0]):
        for j in range(PR.shape[0]): R[i,j] = _prim(PR[j], V[i,0], V[i,1], V[i,2])
    return R

# --------- ruído ---------
@njit(fastmath=True, inline='always')
def _h(i, j, k, s):
    n = (i*374761393 + j*668265263 + k*2147483647 + s*1274126177) & 0xffffffff
    n = ((n ^ (n >> 13))*1274126177) & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffff)/65535.
@njit(fastmath=True)
def _vn(x, y, z, s):
    i = math.floor(x); j = math.floor(y); k = math.floor(z); fx = x-i; fy = y-j; fz = z-k
    i = int(i); j = int(j); k = int(k)
    fx = fx*fx*(3-2*fx); fy = fy*fy*(3-2*fy); fz = fz*fz*(3-2*fz); r = 0.
    for a in range(2):
        for b in range(2):
            for c in range(2):
                r += _h(i+a,j+b,k+c,s)*(fx if a else 1-fx)*(fy if b else 1-fy)*(fz if c else 1-fz)
    return r*2-1
@njit(parallel=True, fastmath=True)
def ruido(V, esc, s=1, oit=3):
    R = np.empty(V.shape[0], np.float32)
    for i in prange(V.shape[0]):
        a = 1.; f = 1.; r = 0.; t = 0.
        for o in range(oit):
            r += a*_vn(V[i,0]*esc[0]*f, V[i,1]*esc[1]*f, V[i,2]*esc[2]*f, s+o*17); t += a; a *= .5; f *= 2.03
        R[i] = r/t
    return R

def rot(rx=0, ry=0, rz=0):
    cx,sx,cy,sy,cz,sz = math.cos(rx),math.sin(rx),math.cos(ry),math.sin(ry),math.cos(rz),math.sin(rz)
    X = np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]]); Y = np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]]); Z = np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])
    return Y@X@Z

