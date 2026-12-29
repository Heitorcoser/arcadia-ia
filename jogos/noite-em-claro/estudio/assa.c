/* Luz pré-calculada: raios de cada vértice, 8 grupos de luz (lua, céu, TV, cozinha, ...), com rebatidas. gcc -O3 -march=native -fopenmp */
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <omp.h>
typedef struct { float x, y, z; } V; typedef struct { float a[3], b[3]; int l, n; } No;
static V *P, *N; static float *Al, *E, *E2; static int *T; static unsigned char *Tr; static int nv, nt; static No *no; static int nn; static int *id; static V *cen;
static inline V sub(V a, V b) { return (V){a.x-b.x, a.y-b.y, a.z-b.z}; } static inline float dot(V a, V b) { return a.x*b.x+a.y*b.y+a.z*b.z; } static inline V cr(V a, V b) { return (V){a.y*b.z-a.z*b.y, a.z*b.x-a.x*b.z, a.x*b.y-a.y*b.x}; } static inline V mul(V a, float k) { return (V){a.x*k, a.y*k, a.z*k}; } static inline V add(V a, V b) { return (V){a.x+b.x, a.y+b.y, a.z+b.z}; } static inline V nor(V a) { float l = sqrtf(dot(a, a))+1e-12f; return mul(a, 1/l); }
static int eixo; static int cmp(const void *a, const void *b) { float p = ((float *)&cen[*(int *)a])[eixo], q = ((float *)&cen[*(int *)b])[eixo]; return p < q ? -1 : p > q; }
static int faz(int l, int n) { int me = nn++; No o; for (int j = 0; j < 3; j++) { o.a[j] = 1e9; o.b[j] = -1e9; } for (int i = l; i < l+n; i++) for (int k = 0; k < 3; k++) { float *q = (float *)&P[T[id[i]*3+k]]; for (int j = 0; j < 3; j++) { if (q[j] < o.a[j]) o.a[j] = q[j]; if (q[j] > o.b[j]) o.b[j] = q[j]; } } if (n <= 4) { o.l = l; o.n = n; no[me] = o; return me; } int e = 0; for (int j = 1; j < 3; j++) if (o.b[j]-o.a[j] > o.b[e]-o.a[e]) e = j; eixo = e; qsort(id+l, n, sizeof(int), cmp); int m = n/2; o.n = 0; faz(l, m); o.l = faz(l+m, n-m); no[me] = o; return me; }
static inline unsigned prox(unsigned *s) { *s ^= *s<<13; *s ^= *s>>17; *s ^= *s<<5; return *s; } static inline float rf(unsigned *s) { return (prox(s)>>8)*(1.f/16777216); }
static int raio(V o, V d, float mx, float *tt, float *uu, float *vv, unsigned *s, int qualquer) {
  float inv[3] = {1/d.x, 1/d.y, 1/d.z}; float oo[3] = {o.x, o.y, o.z}; int st[64], sp = 0, best = -1; st[sp++] = 0; float t = mx;
  while (sp) { int k = st[--sp]; No *q = &no[k]; float a = 0, b = t; for (int j = 0; j < 3; j++) { float t0 = (q->a[j]-oo[j])*inv[j], t1 = (q->b[j]-oo[j])*inv[j]; if (t0 > t1) { float w = t0; t0 = t1; t1 = w; } if (t0 > a) a = t0; if (t1 < b) b = t1; } if (a > b) continue;
    if (q->n) { for (int i = q->l; i < q->l+q->n; i++) { int f = id[i]; V p0 = P[T[f*3]], e1 = sub(P[T[f*3+1]], p0), e2 = sub(P[T[f*3+2]], p0), h = cr(d, e2); float g = dot(e1, h); if (fabsf(g) < 1e-12f) continue; float w = 1/g; V sv = sub(o, p0); float u = w*dot(sv, h); if (u < 0 || u > 1) continue; V c = cr(sv, e1); float v = w*dot(d, c); if (v < 0 || u+v > 1) continue; float z = w*dot(e2, c); if (z < 1e-4f || z >= t) continue; if (Tr[f] && rf(s)*255 < Tr[f]) continue; t = z; best = f; *uu = u; *vv = v; if (qualquer) return best; } }
    else { st[sp++] = k+1; st[sp++] = q->l; } }
  *tt = t; return best; }
static void base(V n, V *a, V *b) { *a = nor(fabsf(n.x) > .8f ? cr((V){0, 1, 0}, n) : cr((V){1, 0, 0}, n)); *b = cr(n, *a); }
typedef struct { V p, u, v, n; float e; int g, tipo; } Luz; static Luz L[64]; static int nl; static V lua;
static void direta(V p, V n, float *e, unsigned *s, int m) {
  for (int g = 0; g < 8; g++) e[g] = 0; int q = m; float a = 0; if (dot(n, lua) > 0) { for (int i = 0; i < q/2; i++) { V d = nor(add(lua, (V){(rf(s)-.5f)*.03f, (rf(s)-.5f)*.03f, (rf(s)-.5f)*.03f})); float t, u, v; if (raio(p, d, 400, &t, &u, &v, s, 1) < 0) a += dot(n, d); } e[0] = a/(q/2)*3.1415f; }
  for (int l = 0; l < nl; l++) { Luz *z = &L[l]; V c = sub(z->p, p); float d2 = dot(c, c); if (d2 > 1600) continue; float ac = 0; int mm = d2 > 60 ? m/4+1 : m; for (int i = 0; i < mm; i++) { V q; float cl = 1; if (z->tipo == 0) q = add(z->p, add(mul(z->u, (rf(s)-.5f)), mul(z->v, (rf(s)-.5f)))); else { V r = nor((V){rf(s)-.5f, rf(s)-.5f, rf(s)-.5f}); q = add(z->p, mul(r, z->u.x)); } V d = sub(q, p); float dd = dot(d, d), ds = sqrtf(dd); d = mul(d, 1/ds); float cn = dot(n, d); if (cn <= 0) continue; if (z->tipo == 0) { cl = -dot(z->n, d); if (cl <= 0) continue; } float t, u, v; if (raio(p, d, ds-.02f, &t, &u, &v, s, 1) < 0) ac += cn*cl/(dd+.02f); } e[z->g] += z->e*ac/mm; } }
int main(int c, char **v) {
  FILE *f = fopen(v[1], "rb"); int h[4]; fread(h, 4, 4, f); nv = h[0]; nt = h[1]; nl = h[2]; int np = h[3]; int raios = atoi(v[3]); P = malloc(12L*nv); N = malloc(12L*nv); Al = malloc(12L*nv); T = malloc(12L*nt); Tr = malloc(nt); fread(P, 12, nv, f); fread(N, 12, nv, f); fread(Al, 12, nv, f); fread(T, 12, nt, f); fread(Tr, 1, nt, f); fread(&lua, 12, 1, f); fread(L, sizeof(Luz), nl, f); V *pr = malloc(12L*np); fread(pr, 12, np, f); fclose(f); lua = nor(lua);
  id = malloc(4L*nt); cen = malloc(12L*nt); no = malloc(sizeof(No)*2L*nt); for (int i = 0; i < nt; i++) { id[i] = i; V a = P[T[i*3]], b = P[T[i*3+1]], d = P[T[i*3+2]]; cen[i] = mul(add(add(a, b), d), 1/3.f); } faz(0, nt); fprintf(stderr, "arvore %d nos, %d vertices, %d tri\n", nn, nv, nt);
  float *D = malloc(32L*nv); E = calloc(8L*nv, 4); E2 = calloc(8L*nv, 4);
  #pragma omp parallel for schedule(dynamic, 256)
  for (int i = 0; i < nv; i++) { unsigned s = i*2654435761u+7; prox(&s); prox(&s); V n = N[i], p = add(P[i], mul(n, .006f)); direta(p, n, D+i*8L, &s, 24); }
  memcpy(E, D, 32L*nv);
  for (int b = 0; b < 4; b++) {
    #pragma omp parallel for schedule(dynamic, 128)
    for (int i = 0; i < nv; i++) { unsigned s = i*2654435761u+99; prox(&s); prox(&s); V n = N[i], p = add(P[i], mul(n, .006f)), a, q; base(n, &a, &q); float ac[8] = {0}; float r0 = rf(&s), r1 = rf(&s); for (int k = 0; k < raios; k++) { float u = (k+.5f)/raios, ph = 6.2831853f*fmodf(k*.61803398f+r0, 1); u = fmodf(u+r1/raios, 1); float r = sqrtf(u); V d = add(add(mul(a, r*cosf(ph)), mul(q, r*sinf(ph))), mul(n, sqrtf(1-u))); float t, uu, vv; int h = raio(p, d, 400, &t, &uu, &vv, &s, 0); if (h < 0) { ac[1] += d.y > -.02f ? .55f+.45f*d.y : .06f; continue; } int i0 = T[h*3], i1 = T[h*3+1], i2 = T[h*3+2]; float w = 1-uu-vv; V nn_ = add(add(mul(N[i0], w), mul(N[i1], uu)), mul(N[i2], vv)); float al = (Al[i0*3]*w+Al[i1*3]*uu+Al[i2*3]*vv); if (dot(nn_, d) > .05f) al *= .25f; for (int g = 0; g < 8; g++) ac[g] += al*(E[i0*8L+g]*w+E[i1*8L+g]*uu+E[i2*8L+g]*vv); } for (int g = 0; g < 8; g++) E2[i*8L+g] = D[i*8L+g]+ac[g]/raios; }
    float *w = E; E = E2; E2 = w; fprintf(stderr, "rebatida %d\n", b+1); }
  // sondas: 6 direções x 8 grupos
  float *S = calloc(48L*np, 4); static const V DD[6] = {{1,0,0},{-1,0,0},{0,1,0},{0,-1,0},{0,0,1},{0,0,-1}};
  #pragma omp parallel for schedule(dynamic, 16)
  for (int i = 0; i < np; i++) for (int j = 0; j < 6; j++) { unsigned s = (i*6+j)*2654435761u+5; prox(&s); prox(&s); V n = DD[j], p = pr[i], a, q; base(n, &a, &q); float e[8]; direta(p, n, e, &s, 16); float ac[8] = {0}; int R = 96; for (int k = 0; k < R; k++) { float u = (k+.5f)/R, ph = 6.2831853f*fmodf(k*.61803398f, 1), r = sqrtf(u); V d = add(add(mul(a, r*cosf(ph)), mul(q, r*sinf(ph))), mul(n, sqrtf(1-u))); float t, uu, vv; int h = raio(p, d, 400, &t, &uu, &vv, &s, 0); if (h < 0) { ac[1] += d.y > -.02f ? .55f+.45f*d.y : .06f; continue; } int i0 = T[h*3], i1 = T[h*3+1], i2 = T[h*3+2]; float w = 1-uu-vv; float al = Al[i0*3]*w+Al[i1*3]*uu+Al[i2*3]*vv; for (int g = 0; g < 8; g++) ac[g] += al*(E[i0*8L+g]*w+E[i1*8L+g]*uu+E[i2*8L+g]*vv); } for (int g = 0; g < 8; g++) S[i*48L+j*8+g] = e[g]+ac[g]/R; }
  f = fopen(v[2], "wb"); fwrite(E, 32, nv, f); fwrite(S, 192, np, f); fclose(f); return 0; }
