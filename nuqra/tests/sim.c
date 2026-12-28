/* نُقرة | نسخة C من js/sim.js للمختبر وحده: تجرّب ملايين الضربات بسرعة.
   نفس العمليات بنفس الترتيب، و tests/same.js يثبت أن النتيجة متطابقة بت ببت مع نسخة المتصفح.
   gcc -O3 -march=native -ffp-contract=off -pthread sim.c -o /tmp/nqsim -lm */
#include <math.h>
#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stddef.h>
#define R 0.1
#define G 14.0
#define TPS 60
#define SUB 4
#define DT (1.0 / (TPS * SUB))
#define VMAX 16.0
#define CUP 0.215
#define DEEP 0.34
#define TRANS 72
#define TAU 6.283185307179586
#define PI 3.141592653589793
#define REST 18
#define LONGT (13 * TPS)
#define FORCE (7 * TPS)
#define OUTT 42
#define NB 8
static const double ME[14] = {.34, .40, .12, .05, .46, .66, .22, 1.12, .52, .36, .26, .96, .56, .74}, MU[14] = {.42, .07, .60, .80, .34, .10, .20, .04, .25, .30, .45, .20, .25, .12}, ROLL[14] = {.13, .028, .42, .85, .085, .13, .13, .13, .15, .03, .13, .13, .13, .13};
typedef struct { int ty, n; double v[64]; double off, per, ph, d0, dur; } Val;
typedef struct { double x, y, r, r1, z0, z1; int m; } Post;
typedef struct { int n; double *v; int *mat, *belt; } Tris;
typedef struct { int live, state, hr, hm, ho; double ax[3], piv[3], mov[3], u[3], w[3]; Val rot, by, a; Tris T; int np; Post *P; double box[6], reach[4]; int hg; double gx, gy, gc; int gw, gh, *at, *list; } Mover;
typedef struct { int poly, n; double x, y, r, *p; } Shape;
typedef struct { Shape s; Val z; double lo, top; } Pool;
typedef struct { Shape s; double a[3], z0, z1; int on; Val f; } Wind;
typedef struct { double v[2]; int on; Val f; } Belt;
typedef struct { double x, y, z, r, t, out[3], d[3], v0, v1, k; int per, ph; int op; Val open; } Gate;
typedef struct { int K, slow, ns, hm; double mat[7]; double *st; double tee[3], cup[3], low, box[4]; Tris T; double gx, gy, gc; int gw, gh, *at, *list; int np; Post *P; int nm; Mover *M; int nl; Pool *L; int nw; Wind *W; int nb; Belt *B; int ng; Gate *Q; } Course;
typedef struct { int m, on, rest, t, pt, cool, hot, g, why, own, lf, fl, mt; double x, y, z, vx, vy, vz, wx, wy, wz, sx, sy, sz, lx, ly, lz; } Ball;
typedef struct { double m[12], p[12]; int go, set; } MV;
typedef struct { const Course *C; int tick, clock, sab, k, from, n, busy; double t0; Ball b[NB]; MV mv[24]; double cP, cX, cY, cZ, cQx, cQy, cQz; int cM, cI, cn, gather, cand[4096]; } Sim;

static double dsin(double x) { x = x - TAU * floor(x / TAU); double s = 1; if (x > PI) { x -= PI; s = -1; } if (x > PI / 2) x = PI - x; double y = x * x; return s * x * (1 + y * (-1.0 / 6 + y * (1.0 / 120 + y * (-1.0 / 5040 + y * (1.0 / 362880 + y * (-1.0 / 39916800 + y * (1.0 / 6227020800))))))); }
static double dcos(double x) { return dsin(x + PI / 2); }
static double ease(double x) { return x <= 0 ? 0 : x >= 1 ? 1 : x * x * x * (x * (x * 6 - 15) + 10); }
static double speedOf(double pw) { double p = pw < 0 ? 0 : pw > 1000 ? 1 : pw / 1000; return 10.5 * p * (0.4 + 0.6 * p); }
static double val(const Val *v, double t, const Sim *S) {
  if (v->ty == 0) return v->v[0];
  if (v->ty == 1) { double a = v->v[S->from], b = v->v[S->k]; if (a == b) return b; return a + (b - a) * ease((t - S->t0 - v->d0) / v->dur); }
  if (v->ty == 2) return v->off + v->v[0] * dsin(TAU * (t / v->per + v->ph));
  if (v->ty == 3) return v->v[0] * TAU * (t / v->per + v->ph - floor(t / v->per + v->ph));
  double u = t + v->ph * v->per; u -= v->per * floor(u / v->per);
  for (int i = v->n - 1; i >= 0; i--) if (u >= v->v[2 * i]) { double nt = i + 1 < v->n ? v->v[2 * i + 2] : v->per, b = i + 1 < v->n ? v->v[2 * i + 3] : v->v[1], a = v->v[2 * i + 1]; return a == b ? a : a + (b - a) * ease((u - v->v[2 * i]) / (nt - v->v[2 * i])); }
  return v->v[1];
}
static double ang(const Val *v, double t, const Sim *S) { // تلف من الجهة الأقصر
  if (v->ty != 1) return val(v, t, S); double b = v->v[S->k], d = b - v->v[S->from]; if (d == 0) return b;
  if (d > PI) d -= TAU; else if (d < -PI) d += TAU; return b - d * (1 - ease((t - S->t0 - v->d0) / v->dur));
}
static void pose(const Mover *m, double t, const Sim *S, double *o) {
  double a = m->hr ? ang(&m->rot, t, S) : 0; const double *p = m->piv; double tx = 0, ty = 0, tz = 0;
  if (m->hm) { double s = val(&m->by, t, S); tx = m->mov[0] * s; ty = m->mov[1] * s; tz = m->mov[2] * s; }
  if (m->ho) { double w = val(&m->a, t, S), c = dcos(w), s = dsin(w); tx += m->u[0] * c + m->w[0] * s; ty += m->u[1] * c + m->w[1] * s; tz += m->u[2] * c + m->w[2] * s; }
  if (a == 0) { o[0] = 1; o[1] = 0; o[2] = 0; o[3] = 0; o[4] = 1; o[5] = 0; o[6] = 0; o[7] = 0; o[8] = 1; o[9] = tx; o[10] = ty; o[11] = tz; return; }
  double c = dcos(a), s = dsin(a), k = 1 - c, x = m->ax[0], y = m->ax[1], z = m->ax[2];
  o[0] = c + x * x * k; o[1] = x * y * k - z * s; o[2] = x * z * k + y * s; o[3] = y * x * k + z * s; o[4] = c + y * y * k; o[5] = y * z * k - x * s; o[6] = z * x * k - y * s; o[7] = z * y * k + x * s; o[8] = c + z * z * k;
  o[9] = p[0] + tx - (o[0] * p[0] + o[1] * p[1] + o[2] * p[2]); o[10] = p[1] + ty - (o[3] * p[0] + o[4] * p[1] + o[5] * p[2]); o[11] = p[2] + tz - (o[6] * p[0] + o[7] * p[1] + o[8] * p[2]);
}
static int inside(const Shape *z, double x, double y) {
  if (!z->poly) { double a = x - z->x, b = y - z->y; return a * a + b * b < z->r * z->r; }
  int c = 0; const double *P = z->p; for (int i = 0, j = z->n - 1; i < z->n; j = i++) if ((P[2 * i + 1] > y) != (P[2 * j + 1] > y) && x < (P[2 * j] - P[2 * i]) * (y - P[2 * i + 1]) / (P[2 * j + 1] - P[2 * i + 1]) + P[2 * i]) c = !c; return c;
}
static void tris(Sim *S, const Tris *T, const int *list, int a, int b, double px, double py, double pz) {
  const double *V = T->v;
  for (int k = a; k < b; k++) {
    int i = list ? list[k] : k; const double *o = V + i * 16; double nx = o[9], ny = o[10], nz = o[11], ax = o[0], ay = o[1], az = o[2], dx = px - ax, dy = py - ay, dz = pz - az, s = nx * dx + ny * dy + nz * dz;
    if (S->gather && s < 0.19 && s > -0.07) S->cand[S->cn++] = i;
    if (s >= R - S->cP || s < -0.07) continue;
    double kx = px - o[12], ky = py - o[13], kz = pz - o[14]; if (kx * kx + ky * ky + kz * kz > o[15]) continue;
    double bx = o[3], by = o[4], bz = o[5], qx = o[6], qy = o[7], qz = o[8], e0x = bx - ax, e0y = by - ay, e0z = bz - az, e1x = qx - bx, e1y = qy - by, e1z = qz - bz, e2x = ax - qx, e2y = ay - qy, e2z = az - qz, f1x = px - bx, f1y = py - by, f1z = pz - bz, f2x = px - qx, f2y = py - qy, f2z = pz - qz;
    double w0 = nx * (e0y * dz - e0z * dy) + ny * (e0z * dx - e0x * dz) + nz * (e0x * dy - e0y * dx), w1 = nx * (e1y * f1z - e1z * f1y) + ny * (e1z * f1x - e1x * f1z) + nz * (e1x * f1y - e1y * f1x), w2 = nx * (e2y * f2z - e2z * f2y) + ny * (e2z * f2x - e2x * f2z) + nz * (e2x * f2y - e2y * f2x);
    if (w0 >= 0 && w1 >= 0 && w2 >= 0) { S->cP = R - s; S->cX = nx; S->cY = ny; S->cZ = nz; S->cM = T->mat[i]; S->cQx = px - nx * s; S->cQy = py - ny * s; S->cQz = pz - nz * s; S->cI = i; continue; }
    if (s < 0) continue;
    double best = (R - S->cP) * (R - S->cP), gx = 0, gy = 0, gz = 0; int hit = 0;
    for (int e = 0; e < 3; e++) {
      if ((e == 0 ? w0 : e == 1 ? w1 : w2) >= 0) continue;
      double sx = e == 0 ? ax : e == 1 ? bx : qx, sy = e == 0 ? ay : e == 1 ? by : qy, sz = e == 0 ? az : e == 1 ? bz : qz, ex = e == 0 ? e0x : e == 1 ? e1x : e2x, ey = e == 0 ? e0y : e == 1 ? e1y : e2y, ez = e == 0 ? e0z : e == 1 ? e1z : e2z;
      double hx = px - sx, hy = py - sy, hz = pz - sz, u = (hx * ex + hy * ey + hz * ez) / (ex * ex + ey * ey + ez * ez); u = u < 0 ? 0 : u > 1 ? 1 : u;
      double rx = hx - ex * u, ry = hy - ey * u, rz = hz - ez * u, d2 = rx * rx + ry * ry + rz * rz; if (d2 < best && d2 > 1e-12) { best = d2; gx = rx; gy = ry; gz = rz; hit = 1; }
    }
    if (hit) { double d = sqrt(best); S->cP = R - d; S->cX = gx / d; S->cY = gy / d; S->cZ = gz / d; S->cM = T->mat[i]; S->cQx = px - gx; S->cQy = py - gy; S->cQz = pz - gz; S->cI = i; }
  }
}
static void posts(Sim *S, const Post *P, int n, double px, double py, double pz) {
  for (int i = 0; i < n; i++) { const Post *c = P + i; double dx = px - c->x, dy = py - c->y, far = (c->r > c->r1 ? c->r : c->r1) + R;
    if (dx > far || dx < -far || dy > far || dy < -far || pz < c->z0 - R || pz > c->z1 + c->r1 + R) continue;
    double d = sqrt(dx * dx + dy * dy);
    if (pz > c->z1) { double dz = pz - c->z1, q = sqrt(d * d + dz * dz), pen = c->r1 + R - q; if (pen > S->cP && q > 1e-6) { S->cP = pen; S->cX = dx / q; S->cY = dy / q; S->cZ = dz / q; S->cM = c->m; S->cQx = px - S->cX * R; S->cQy = py - S->cY * R; S->cQz = pz - S->cZ * R; S->cI = -2; } continue; }
    if (d < 1e-6 || pz < c->z0) continue;
    double k = (c->r1 - c->r) / (c->z1 - c->z0), rr = c->r + k * (pz - c->z0), nn = sqrt(1 + k * k), pen = (rr - d) / nn + R;
    if (pen > S->cP) { S->cP = pen; S->cX = dx / d / nn; S->cY = dy / d / nn; S->cZ = -k / nn; S->cM = c->m; S->cQx = px - S->cX * R; S->cQy = py - S->cY * R; S->cQz = pz - S->cZ * R; S->cI = -2; } }
}
static void cupTris(Sim *S, const int *L, int a, int b, double px, double py, double pz) {
  const double *c = S->C->cup; double dx = px - c[0], dy = py - c[1], d = sqrt(dx * dx + dy * dy), top = c[2];
  if (d >= CUP || pz > top + 1.2 || pz < top - DEEP - 0.2) { tris(S, &S->C->T, L, a, b, px, py, pz); return; }
  double h = pz - top; if (d < 1e-7) { if (h + DEEP < R) { S->cP = R - h - DEEP; S->cX = 0; S->cY = 0; S->cZ = 1; S->cM = 6; S->cQx = px; S->cQy = py; S->cQz = top - DEEP; S->cI = -3; } return; }
  double ux = dx / d, uy = dy / d;
  if (h > 0) { double e = CUP - d, q = sqrt(e * e + h * h); if (q < R && R - q > S->cP) { S->cP = R - q; S->cX = -ux * e / q; S->cY = -uy * e / q; S->cZ = h / q; S->cM = 0; S->cQx = c[0] + ux * CUP; S->cQy = c[1] + uy * CUP; S->cQz = top; S->cI = -3; } }
  else { if (CUP - d < R) { S->cP = R - (CUP - d); S->cX = -ux; S->cY = -uy; S->cZ = 0; S->cM = 6; S->cQx = c[0] + ux * CUP; S->cQy = c[1] + uy * CUP; S->cQz = pz; S->cI = -3; }
    if (h + DEEP < R && R - h - DEEP > S->cP) { S->cP = R - h - DEEP; S->cX = 0; S->cY = 0; S->cZ = 1; S->cM = 6; S->cQx = px; S->cQy = py; S->cQz = top - DEEP; S->cI = -3; } }
}
static int near_(Sim *S, double px, double py, double pz, int still) {
  const Course *C = S->C; int cx = (int)floor((px - C->gx) / C->gc), cy = (int)floor((py - C->gy) / C->gc), who = -1; if (still == 3) S->cn = -1;
  if (cx >= 0 && cy >= 0 && cx < C->gw && cy < C->gh) { int k = cy * C->gw + cx, a = C->at[k], b = C->at[k + 1]; if (a < b) { double dx = px - C->cup[0], dy = py - C->cup[1];
    if (dx * dx + dy * dy < CUP * CUP) cupTris(S, C->list, a, b, px, py, pz); else if (still == 2) tris(S, &C->T, S->cand, 0, S->cn, px, py, pz); else { if (still == 3) { S->cn = 0; S->gather = 1; } tris(S, &C->T, C->list, a, b, px, py, pz); S->gather = 0; } } }
  if (C->np) posts(S, C->P, C->np, px, py, pz);
  for (int i = 0; i < C->nm; i++) { const double *q = S->mv[i].m, *B = C->M[i].box; double dx = px - q[9], dy = py - q[10], dz = pz - q[11], lx = q[0] * dx + q[3] * dy + q[6] * dz, ly = q[1] * dx + q[4] * dy + q[7] * dz, lz = q[2] * dx + q[5] * dy + q[8] * dz;
    if (lx < B[0] || lx > B[3] || ly < B[1] || ly > B[4] || lz < B[2] || lz > B[5]) continue;
    double was = S->cP; const Mover *h = C->M + i; if (h->hg) { int u = (int)floor((lx - h->gx) / h->gc), v = (int)floor((ly - h->gy) / h->gc); if (u >= 0 && v >= 0 && u < h->gw && v < h->gh) tris(S, &h->T, h->list, h->at[v * h->gw + u], h->at[v * h->gw + u + 1], lx, ly, lz); } else tris(S, &h->T, 0, 0, h->T.n, lx, ly, lz); if (C->M[i].np) posts(S, C->M[i].P, C->M[i].np, lx, ly, lz);
    if (S->cP > was) { double nx = S->cX, ny = S->cY, nz = S->cZ, x = S->cQx, y = S->cQy, z = S->cQz; who = i;
      S->cX = q[0] * nx + q[1] * ny + q[2] * nz; S->cY = q[3] * nx + q[4] * ny + q[5] * nz; S->cZ = q[6] * nx + q[7] * ny + q[8] * nz;
      S->cQx = q[0] * x + q[1] * y + q[2] * z + q[9]; S->cQy = q[3] * x + q[4] * y + q[5] * z + q[10]; S->cQz = q[6] * x + q[7] * y + q[8] * z + q[11]; } }
  return who;
}
static int wet(const Sim *S, double x, double y, double z, double t) { const Course *C = S->C; for (int i = 0; i < C->nl; i++) if (z < val(&C->L[i].z, t, S) + R * 0.4 && z > C->L[i].lo && inside(&C->L[i].s, x, y)) return 1; return 0; }
static int okAt(Sim *S, double x, double y, double z, int me) {
  for (int j = 0; j < S->n; j++) { Ball *o = S->b + j; if (j == me || o->m != 1) continue; double a = o->x - x, b = o->y - y, c = o->z - z; if (a * a + b * b + c * c < 4.4 * R * R) return 0; }
  if (wet(S, x, y, z, S->tick)) return 0; S->cP = 0; near_(S, x, y, z + 0.004, 1); if (S->cP > 0.01) return 0; S->cP = 0; near_(S, x, y, z - 0.03, 1); return S->cP > 0 && S->cZ > 0.9;
}
static void freeAt(Sim *S, double x, double y, double z, int me, double *o) {
  o[0] = x; o[1] = y; o[2] = z; if (okAt(S, x, y, z, me)) return;
  for (int r = 1; r < 9; r++) for (int k = 0; k < 8; k++) { double a = TAU * (k / 8.0 + r * 0.07), qx = x + dcos(a) * r * 0.13, qy = y + dsin(a) * r * 0.13; if (okAt(S, qx, qy, z, me)) { o[0] = qx; o[1] = qy; return; } }
}
static void out_(Ball *b, int why) { if (why == 3) { b->sx = b->lx; b->sy = b->ly; b->sz = b->lz; } b->m = 3; b->t = 0; b->fl++; b->why = why; b->vx = b->vy = b->vz = b->wx = b->wy = b->wz = 0; }
static int calm(const Sim *S, const Ball *b) { const Course *C = S->C;
  if (S->busy) for (int k = 0; k < C->nm; k++) { const double *B = C->M[k].reach; if (S->mv[k].go && b->x > B[0] - 0.15 && b->x < B[2] + 0.15 && b->y > B[1] - 0.15 && b->y < B[3] + 0.15) return 0; }
  for (int k = 0; k < C->nw; k++) if (inside(&C->W[k].s, b->x, b->y)) return 0; return 1; }
static void sub(Sim *S, Ball *b, double t) {
  const Course *C = S->C; if (b->rest >= REST && b->on < 0 && calm(S, b)) return; double ax = 0, ay = 0, az = 0;
  if (b->fl < 2) for (int k = 0; k < C->nw; k++) { const Wind *w = C->W + k; if (b->z > w->z0 && b->z < w->z1 && inside(&w->s, b->x, b->y)) { double f = w->on ? val(&w->f, t, S) : 1; ax += w->a[0] * f; ay += w->a[1] * f; az += w->a[2] * f; } }
  double qx = C->cup[0] - b->x, qy = C->cup[1] - b->y, qd = qx * qx + qy * qy;
  if (qd < 0.16 && qd > 1e-6 && b->z < C->cup[2] + 0.2 && b->z > C->cup[2]) { double v2 = b->vx * b->vx + b->vy * b->vy; if (v2 < 5) { double q = sqrt(qd); ax += qx / q * 0.9; ay += qy / q * 0.9; } }
  b->vx += ax * DT; b->vy += ay * DT; b->vz += (az - G) * DT;
  double sp = b->vx * b->vx + b->vy * b->vy + b->vz * b->vz; if (sp > VMAX * VMAX) { sp = VMAX / sqrt(sp); b->vx *= sp; b->vy *= sp; b->vz *= sp; }
  b->x += b->vx * DT; b->y += b->vy * DT; b->z += b->vz * DT;
  double gz = 0, ux = 0, uy = 0, uz = 0; int gm = -1, gw = -1, it = 0;
  for (; it < 6; it++) {
    S->cP = 1e-9; S->cI = -1; int who = near_(S, b->x, b->y, b->z, it && S->cn >= 0 ? 2 : 3); if (S->cP <= 1e-9) break;
    double nx = S->cX, ny = S->cY, nz = S->cZ, sx = 0, sy = 0, sz = 0, cP = S->cP; int M = S->cM, tri = S->cI;
    if (who >= 0) { const MV *q = S->mv + who; if (q->go) { const double *m = q->m, *p = q->p; double dx = S->cQx - m[9], dy = S->cQy - m[10], dz = S->cQz - m[11], lx = m[0] * dx + m[3] * dy + m[6] * dz, ly = m[1] * dx + m[4] * dy + m[7] * dz, lz = m[2] * dx + m[5] * dy + m[8] * dz;
      sx = (S->cQx - (p[0] * lx + p[1] * ly + p[2] * lz + p[9])) / DT; sy = (S->cQy - (p[3] * lx + p[4] * ly + p[5] * lz + p[10])) / DT; sz = (S->cQz - (p[6] * lx + p[7] * ly + p[8] * lz + p[11])) / DT; } }
    if (who < 0 && tri >= 0 && C->nb && b->fl < 2) { int bl = C->T.belt[tri]; if (bl) { const Belt *B = C->B + bl - 1; double f = B->on ? val(&B->f, t, S) : 1; sx = B->v[0] * f; sy = B->v[1] * f; } }
    b->x += nx * cP; b->y += ny * cP; b->z += nz * cP;
    double rx = b->vx - sx, ry = b->vy - sy, rz = b->vz - sz, vn = rx * nx + ry * ny + rz * nz;
    if (vn < 0) { double e = vn < -0.45 ? ME[M] : 0, jn = -(1 + e) * vn; b->vx += jn * nx; b->vy += jn * ny; b->vz += jn * nz;
      double cx = -R * nx, cy = -R * ny, cz = -R * nz, tx = b->vx - sx + b->wy * cz - b->wz * cy, ty = b->vy - sy + b->wz * cx - b->wx * cz, tz = b->vz - sz + b->wx * cy - b->wy * cx, tn = tx * nx + ty * ny + tz * nz; tx -= tn * nx; ty -= tn * ny; tz -= tn * nz; double tl = sqrt(tx * tx + ty * ty + tz * tz);
      if (tl > 1e-7) { double j = tl * 2 / 7, mx = MU[M] * jn; if (j > mx) j = mx; double f = -j / tl, jx = tx * f, jy = ty * f, jz = tz * f, k = 2.5 / (R * R); b->vx += jx; b->vy += jy; b->vz += jz; b->wx += (cy * jz - cz * jy) * k; b->wy += (cz * jx - cx * jz) * k; b->wz += (cx * jy - cy * jx) * k; } }
    if (nz > 0.6 && tri > -3) { gz = nz; gm = M; gw = who; ux = sx; uy = sy; uz = sz; }
  }
  if (it == 6) { S->cP = 1e-9; near_(S, b->x, b->y, b->z, 0); if (S->cP > 0.025) { b->hot += S->cP > 0.036 ? 9 : 2; if (b->hot > 8) { b->hot = 0; out_(b, 4); return; } } else if (b->hot) b->hot--; } else if (b->hot) b->hot--;
  b->g = 0;
  if (gm >= 0) { double rl = ROLL[gm]; if (b->t > S->C->slow) rl += (b->t - S->C->slow) * 0.002; double rx = b->vx - ux, ry = b->vy - uy, rz = b->vz - uz, v = sqrt(rx * rx + ry * ry + rz * rz); if (S->C->hm) { const double *H = S->C->mat; double px = b->x - H[0], py = b->y - H[1], pz = b->z - H[6], s = px * H[2] + py * H[3], l = px * H[3] - py * H[2]; if (s < -1.5 || s > H[4] || l < -H[5] || l > H[5] || pz < -0.6 || pz > 0.6) b->mt = 0; else if (s < 0) { if (b->mt == 0) b->mt = 1; } else if (b->mt == 1) { if (v < 0.25) b->mt = 2; else rl = ROLL[3]; } }
    double d = rl * G * gz * DT, f = v > d ? 1 - d / v : 0;
    b->vx = ux + rx * f; b->vy = uy + ry * f; b->vz = uz + rz * f; b->wx *= f; b->wy *= f; b->wz *= f * 0.994; b->g = 1; b->on = gw; if (v * f < 0.03 && (gw >= 0 || (ux == 0 && uy == 0))) b->g = 2; }
  else b->on = -1;
}
static void poseAll(Sim *S, double t) { S->busy = 0; for (int i = 0; i < S->C->nm; i++) { MV *q = S->mv + i; const Mover *d = S->C->M + i; int tr = d->state && t < S->t0 + TRANS + 1 && t >= S->t0 && S->t0 >= 0;
  if (!d->live && !tr && q->set == S->k && !q->go) continue; memcpy(q->p, q->m, sizeof q->m); pose(d, t, S, q->m); int g = 0; for (int k = 0; k < 12; k++) if (q->m[k] != q->p[k]) { g = 1; break; } q->go = g; q->set = S->k; if (g) S->busy = 1; } }
static void mark(Sim *S, Ball *b, int roll) {
  const Course *C = S->C; S->cP = 0; near_(S, b->x, b->y, b->z - 0.01, 1); if (!(S->cP > 0 && S->cZ > 0.985)) return; const int flat = S->cZ > 0.9999;
  for (int k = 0; k < C->nl; k++) if (b->z < C->L[k].top + R && inside(&C->L[k].s, b->x, b->y)) return;
  for (int k = 0; k < 4; k++) { S->cP = 0; if (near_(S, b->x + (k == 0 ? 0.16 : k == 1 ? -0.16 : 0), b->y + (k == 2 ? 0.16 : k == 3 ? -0.16 : 0), b->z - 0.02, 1) >= 0 || S->cP <= 0) return; }
  for (int k = 0; k < C->nm; k++) { const double *B = C->M[k].reach; if (b->x > B[0] - 0.13 && b->x < B[2] + 0.13 && b->y > B[1] - 0.13 && b->y < B[3] + 0.13) return; }
  b->lx = b->x; b->ly = b->y; b->lz = b->z; b->lf = flat; if (roll && b->own) { int ok = 0; for (int k = 0; flat && k < C->ns && !ok; k++) { const double *q = C->st + k * 4; double x = b->x - q[0], y = b->y - q[1], z = b->z - q[2]; if (x * x + y * y < q[3] * q[3] && z > -0.6 && z < 0.6) ok = 1; } if (!ok) return; } b->sx = b->x; b->sy = b->y; b->sz = b->z;
}
static int held(const Course *C, const Ball *b) { for (int k = 0; k < C->ng; k++) { const Gate *q = C->Q + k; if (q->per) { double x = b->x - q->x, y = b->y - q->y, z = b->z - q->z; if (x * x + y * y + z * z < q->r * q->r) return 1; } } return 0; }
static void step(Sim *S) {
  const Course *C = S->C; S->tick++; if (S->clock) { int n = S->tick / S->clock, K = C->K; S->k = n % K; S->from = n ? (n + K - 1) % K : 0; S->t0 = n ? n * S->clock : -9999; }
  int n = S->n; Ball *B = S->b;
  for (int s = 1; s <= SUB; s++) { double t = S->tick - 1 + s / (double)SUB; poseAll(S, t); for (int i = 0; i < n; i++) if (B[i].m == 1) sub(S, B + i, t);
    if (S->sab) for (int i = 0; i < n; i++) { Ball *a = B + i; if (a->m != 1) continue; for (int j = i + 1; j < n; j++) { Ball *b = B + j; if (b->m != 1) continue; double dx = b->x - a->x, dy = b->y - a->y, dz = b->z - a->z, d2 = dx * dx + dy * dy + dz * dz; if (d2 >= 4 * R * R || d2 < 1e-12) continue;
      double d = sqrt(d2), nx = dx / d, ny = dy / d, nz = dz / d, p = (2 * R - d) / 2; a->x -= nx * p; a->y -= ny * p; a->z -= nz * p; b->x += nx * p; b->y += ny * p; b->z += nz * p; double v = (b->vx - a->vx) * nx + (b->vy - a->vy) * ny + (b->vz - a->vz) * nz; if (v < 0) { double k = -v * 0.96; a->vx -= nx * k; a->vy -= ny * k; a->vz -= nz * k; b->vx += nx * k; b->vy += ny * k; b->vz += nz * k; } if (a->rest >= REST) a->own = 0; if (b->rest >= REST) b->own = 0; a->rest = b->rest = 0; } } }
  for (int i = 0; i < n; i++) { Ball *b = B + i;
    if (b->m == 1) { if (!(b->x == b->x && b->z == b->z)) { out_(b, 2); continue; } int still = b->rest >= REST && b->on < 0; if (b->cool) b->cool--; if (still) { b->t = 0; if (!S->busy && !C->nl) continue; } double dx = b->x - C->cup[0], dy = b->y - C->cup[1];
      if (b->z < C->cup[2] - 0.02 && b->z > C->cup[2] - DEEP - 0.1 && dx * dx + dy * dy < CUP * CUP) { b->m = 2; b->t = 0; continue; }
      if (wet(S, b->x, b->y, b->z, S->tick)) { out_(b, b->rest >= REST ? 3 : 1); continue; }
      if (b->z < C->low || b->x < C->box[0] || b->x > C->box[2] || b->y < C->box[1] || b->y > C->box[3]) { out_(b, 2); continue; }
      int gone = 0; if (!b->cool) for (int k = 0; k < C->ng; k++) { const Gate *q = C->Q + k; double x = b->x - q->x, y = b->y - q->y, z = b->z - q->z; if (x * x + y * y + z * z < q->r * q->r && (!q->op || val(&q->open, S->tick, S) > 0.5)) { double v = sqrt(b->vx * b->vx + b->vy * b->vy + b->vz * b->vz); b->m = 4; b->pt = k; b->t = 0; b->wx = v; gone = 1; break; } }
      if (gone) continue; if (!still) b->t++; if (b->g == 2) { if (b->rest < (held(C, b) ? REST - 1 : REST)) b->rest++; } else b->rest = 0;
      if (b->t > S->C->slow + FORCE && b->rest < REST) { b->vx = b->vy = b->vz = b->wx = b->wy = b->wz = 0; if (b->g) b->rest = REST; else { out_(b, 2); continue; } }
      if (b->g && b->on < 0 && S->tick % 6 == 0 && !still) mark(S, b, 1); if (b->rest == REST && !still) { if (b->on < 0) mark(S, b, 0); if (b->lf && (b->on >= 0 || b->lx != b->x || b->ly != b->y)) { b->sx = b->lx; b->sy = b->ly; b->sz = b->lz; } }
    } else if (b->m == 3) { if (++b->t >= OUTT) { double p[3]; const double *T = C->tee; if (b->fl < 4) freeAt(S, b->sx, b->sy, b->sz, i, p); else freeAt(S, T[0], T[1], T[2] + R, i, p); b->m = 1; b->x = p[0]; b->y = p[1]; b->z = p[2]; b->t = 0; b->rest = 0; b->on = -1; b->hot = 0; b->cool = 0; }
    } else if (b->m == 4) { const Gate *q = C->Q + b->pt; b->t++; if (q->per ? b->t > 8 && S->tick % q->per == q->ph : b->t >= q->t) { double v = b->wx * q->k, w = v < q->v0 ? q->v0 : v > q->v1 ? q->v1 : v; b->m = 1; b->x = q->out[0]; b->y = q->out[1]; b->z = q->out[2]; b->vx = q->d[0] * w; b->vy = q->d[1] * w; b->vz = q->d[2] * w; b->wx = -b->vy / R; b->wy = b->vx / R; b->wz = 0; b->t = 0; b->rest = 0; b->cool = 24; } } }
}
static void strike(Sim *S, int i, double a, double pw) { Ball *b = S->b + i;
  if (b->m == 0) { double p[3]; const double *T = S->C->tee; freeAt(S, T[0], T[1], T[2] + R, i, p); b->m = 1; b->x = p[0]; b->y = p[1]; b->z = p[2]; b->vx = b->vy = b->vz = b->wx = b->wy = b->wz = 0; b->rest = REST; b->sx = p[0]; b->sy = p[1]; b->sz = p[2]; b->on = -1; }
  if (b->m != 1) return; double w = TAU * a / 16384, v = speedOf(pw), c = dcos(w), s = dsin(w), vx = c * v, vy = s * v, vz = 0; S->cP = 0; near_(S, b->x, b->y, b->z - 0.012, 1);
  if (S->cP > 0 && S->cZ > 0.6) { double d = vx * S->cX + vy * S->cY; vz = -d / S->cZ; double L = sqrt(vx * vx + vy * vy + vz * vz), f = L > 0 ? v / L : 0; vx *= f; vy *= f; vz *= f; }
  b->vx += vx; b->vy += vy; b->vz += vz; b->wx += -vy / R; b->wy += vx / R; b->rest = 0; b->t = 0; b->cool = 0; b->own = 1; b->fl = 0; b->mt = 2; b->lx = b->sx; b->ly = b->sy; b->lz = b->sz; b->lf = 1; }
static int quiet(const Sim *S) { for (int i = 0; i < S->n; i++) { const Ball *b = S->b + i; if (b->m == 3 || b->m == 4 || (b->m == 1 && b->rest < REST)) return 0; } return !(S->tick < S->t0 + TRANS + 1); }

/* كاشف الاختراق المستقل */
static int crosses(const Tris *T, const double *a, const double *b, const double *cup) {
  for (int i = 0; i < T->n; i++) { const double *o = T->v + i * 16; double nx = o[9], ny = o[10], nz = o[11], s0 = nx * (a[0] - o[0]) + ny * (a[1] - o[1]) + nz * (a[2] - o[2]), s1 = nx * (b[0] - o[0]) + ny * (b[1] - o[1]) + nz * (b[2] - o[2]); if (!(s0 > 1e-6 && s1 < -1e-6)) continue;
    double u = s0 / (s0 - s1), x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, z = a[2] + (b[2] - a[2]) * u; if (cup && (x - cup[0]) * (x - cup[0]) + (y - cup[1]) * (y - cup[1]) < CUP * CUP * 1.02) continue; int ok = 1;
    for (int e = 0; e < 3 && ok; e++) { const double *p = o + e * 3, *q = o + ((e + 1) % 3) * 3; double ex = q[0] - p[0], ey = q[1] - p[1], ez = q[2] - p[2], dx = x - p[0], dy = y - p[1], dz = z - p[2]; if (nx * (ey * dz - ez * dy) + ny * (ez * dx - ex * dz) + nz * (ex * dy - ey * dx) < 1e-7) ok = 0; } if (ok) return i; }
  return -1;
}
static void loc(const double *q, const double *p, double *o) { double x = p[0] - q[9], y = p[1] - q[10], z = p[2] - q[11]; o[0] = q[0] * x + q[3] * y + q[6] * z; o[1] = q[1] * x + q[4] * y + q[7] * z; o[2] = q[2] * x + q[5] * y + q[8] * z; }

/* ضربة: 20 رقمًا داخلة (from3 safe3 on lp3 has k t0 a pw watch after x3) و16 خارجة (m p3 on lp3 safe3 wet n bad deep t) */
#define IN 20
#define OU 16
static Course C;
static void shoot(Sim *S, const double *q, double *r) {
  memset(S, 0, offsetof(Sim, cand)); S->C = &C; S->tick = (int)q[12]; S->k = S->from = (int)q[11]; S->t0 = -9999; S->sab = 1; for (int i = 0; i < C.nm; i++) { S->mv[i].set = -1; pose(C.M + i, S->tick, S, S->mv[i].m); memcpy(S->mv[i].p, S->mv[i].m, 96); }
  S->n = 1; Ball *b = S->b; b->on = -1; b->pt = -1; double F[3] = {q[0], q[1], q[2]}; int on = (int)q[6]; if (on >= 0) { const double *m = S->mv[on].m, *l = q + 7; F[0] = m[0] * l[0] + m[1] * l[1] + m[2] * l[2] + m[9]; F[1] = m[3] * l[0] + m[4] * l[1] + m[5] * l[2] + m[10]; F[2] = m[6] * l[0] + m[7] * l[1] + m[8] * l[2] + m[11]; b->on = on; }
  if (q[10] || on >= 0) { b->m = 1; b->x = F[0]; b->y = F[1]; b->z = F[2]; b->sx = q[3]; b->sy = q[4]; b->sz = q[5]; b->rest = REST; }
  strike(S, 0, q[13], q[14]); int watch = (int)q[15], after = (int)q[16], n = 0, wt = 0, bad = 0, pm = b->m, shifted = 0; double deep = 0, pre[3] = {b->x, b->y, b->z}, pq[24][12]; for (int i = 0; i < C.nm; i++) memcpy(pq[i], S->mv[i].m, 96);
  for (;;) { step(S); n++; if (b->m == 3 && pm != 3) wt++;
    if (watch && b->m == 1 && pm == 1) { double now[3] = {b->x, b->y, b->z}, A[3], B[3]; if (crosses(&C.T, pre, now, C.cup) >= 0 && !bad) bad = 1; for (int i = 0; i < C.nm; i++) { loc(pq[i], pre, A); loc(S->mv[i].m, now, B); if (crosses(&C.M[i].T, A, B, 0) >= 0 && !bad) bad = 10 + i; } S->cP = 0; near_(S, b->x, b->y, b->z, 1); if (S->cP > deep) deep = S->cP; }
    pre[0] = b->x; pre[1] = b->y; pre[2] = b->z; pm = b->m; if (watch) for (int i = 0; i < C.nm; i++) memcpy(pq[i], S->mv[i].m, 96);
    if (b->m == 2) break; if (n > 40 * TPS) { if (!bad) bad = 2; break; }
    if (quiet(S)) { if (!shifted && after && C.K > 1) { shifted = 1; S->from = S->k; S->k = (S->k + 1) % C.K; S->t0 = S->tick; continue; } break; } }
  if (deep > 0.045 && !bad) bad = 3; r[0] = b->m; r[1] = b->x; r[2] = b->y; r[3] = b->z; r[4] = b->m == 1 ? b->on : -1; if (r[4] >= 0) loc(S->mv[b->on].m, r + 1, r + 5); else r[5] = r[6] = r[7] = 0; r[8] = b->sx; r[9] = b->sy; r[10] = b->sz; r[11] = wt; r[12] = n; r[13] = bad; r[14] = deep; r[15] = S->tick;
}
/* عدة كرات معًا بساعة مشتركة أو بلا ساعة: للمقارنة مع المتصفح */
static void many(Sim *S, const double *q, int len, double *r) { memset(S, 0, offsetof(Sim, cand)); S->C = &C; S->t0 = -9999; S->sab = 1; S->clock = (int)q[0]; S->n = (int)q[1]; int ticks = (int)q[2], ns = (int)q[3]; const double *h = q + 4; for (int i = 0; i < S->n; i++) S->b[i].on = S->b[i].pt = -1; for (int i = 0; i < C.nm; i++) { S->mv[i].set = -1; pose(C.M + i, 0, S, S->mv[i].m); memcpy(S->mv[i].p, S->mv[i].m, 96); }
  int j = 0; for (int t = 0; t < ticks; t++) { while (j < ns && h[j * 4] == t) { strike(S, (int)h[j * 4 + 1], h[j * 4 + 2], h[j * 4 + 3]); j++; } step(S); } for (int i = 0; i < 8; i++) { Ball *b = S->b + i; r[i * 4] = b->m; r[i * 4 + 1] = b->x; r[i * 4 + 2] = b->y; r[i * 4 + 3] = b->z; } }

static const double *P_; static double nx(void) { return *P_++; } static void nv(double *o, int n) { for (int i = 0; i < n; i++) o[i] = nx(); }
static void rdV(Val *v) { v->ty = (int)nx(); v->n = (int)nx(); nv(v->v, v->ty == 4 ? 2 * v->n : v->n); v->off = nx(); v->per = nx(); v->ph = nx(); v->d0 = nx(); v->dur = nx(); }
static void rdT(Tris *T) { T->n = (int)nx(); T->v = malloc(sizeof(double) * 16 * (T->n + 1)); T->mat = malloc(sizeof(int) * (T->n + 1)); T->belt = malloc(sizeof(int) * (T->n + 1)); for (int i = 0; i < T->n; i++) { nv(T->v + i * 16, 16); T->mat[i] = (int)nx(); T->belt[i] = (int)nx(); } }
static Post *rdP(int *n) { *n = (int)nx(); Post *p = calloc(*n + 1, sizeof(Post)); for (int i = 0; i < *n; i++) { p[i].x = nx(); p[i].y = nx(); p[i].r = nx(); p[i].r1 = nx(); p[i].z0 = nx(); p[i].z1 = nx(); p[i].m = (int)nx(); } return p; }
static void rdS(Shape *s) { s->poly = (int)nx(); if (s->poly) { s->n = (int)nx(); s->p = malloc(16 * s->n); nv(s->p, 2 * s->n); } else { s->x = nx(); s->y = nx(); s->r = nx(); } }
static void load(const double *d, long n) { P_ = d; memset(&C, 0, sizeof C); C.K = (int)nx(); nv(C.tee, 3); nv(C.cup, 3); C.low = nx(); nv(C.box, 4); rdT(&C.T); C.gx = nx(); C.gy = nx(); C.gc = nx(); C.gw = (int)nx(); C.gh = (int)nx(); int m = C.gw * C.gh; C.at = malloc(4 * (m + 1)); for (int i = 0; i <= m; i++) C.at[i] = (int)nx(); C.list = malloc(4 * (C.at[m] + 1)); for (int i = 0; i < C.at[m]; i++) C.list[i] = (int)nx(); C.P = rdP(&C.np);
  C.nm = (int)nx(); C.M = calloc(C.nm + 1, sizeof(Mover)); for (int i = 0; i < C.nm; i++) { Mover *q = C.M + i; q->live = (int)nx(); q->state = (int)nx(); nv(q->ax, 3); nv(q->piv, 3); if ((q->hr = (int)nx())) rdV(&q->rot); if ((q->hm = (int)nx())) { nv(q->mov, 3); rdV(&q->by); } if ((q->ho = (int)nx())) { nv(q->u, 3); nv(q->w, 3); rdV(&q->a); } rdT(&q->T); q->P = rdP(&q->np); nv(q->box, 6); nv(q->reach, 4); if ((q->hg = (int)nx())) { q->gx = nx(); q->gy = nx(); q->gc = nx(); q->gw = (int)nx(); q->gh = (int)nx(); int k = q->gw * q->gh; q->at = malloc(4 * (k + 1)); for (int j = 0; j <= k; j++) q->at[j] = (int)nx(); q->list = malloc(4 * (q->at[k] + 1)); for (int j = 0; j < q->at[k]; j++) q->list[j] = (int)nx(); } }
  C.nl = (int)nx(); C.L = calloc(C.nl + 1, sizeof(Pool)); for (int i = 0; i < C.nl; i++) { rdS(&C.L[i].s); rdV(&C.L[i].z); C.L[i].lo = nx(); C.L[i].top = nx(); } C.nw = (int)nx(); C.W = calloc(C.nw + 1, sizeof(Wind)); for (int i = 0; i < C.nw; i++) { rdS(&C.W[i].s); nv(C.W[i].a, 3); C.W[i].z0 = nx(); C.W[i].z1 = nx(); if ((C.W[i].on = (int)nx())) rdV(&C.W[i].f); }
  C.nb = (int)nx(); C.B = calloc(C.nb + 1, sizeof(Belt)); for (int i = 0; i < C.nb; i++) { nv(C.B[i].v, 2); if ((C.B[i].on = (int)nx())) rdV(&C.B[i].f); } C.ng = (int)nx(); C.Q = calloc(C.ng + 1, sizeof(Gate)); for (int i = 0; i < C.ng; i++) { Gate *g = C.Q + i; g->x = nx(); g->y = nx(); g->z = nx(); g->r = nx(); g->t = nx(); nv(g->out, 3); nv(g->d, 3); g->v0 = nx(); g->v1 = nx(); g->k = nx(); g->per = (int)nx(); g->ph = (int)nx(); if ((g->op = (int)nx())) rdV(&g->open); } C.slow = LONGT; if (P_ - d < n) { C.slow = (int)nx(); C.ns = (int)nx(); C.st = malloc(32 * (C.ns + 1)); nv(C.st, 4 * C.ns); C.hm = (int)nx(); if (C.hm) nv(C.mat, 7); } }

static double *inb, *oub; static int N; static volatile int cur; static pthread_mutex_t mx = PTHREAD_MUTEX_INITIALIZER;
static void *work(void *u) { Sim *S = malloc(sizeof(Sim)); for (;;) { pthread_mutex_lock(&mx); int a = cur; cur += 32; pthread_mutex_unlock(&mx); if (a >= N) break; for (int i = a; i < a + 32 && i < N; i++) shoot(S, inb + i * IN, oub + i * OU); } free(S); return u; }
static int rd(void *p, size_t n) { char *c = p; while (n) { size_t k = fread(c, 1, n, stdin); if (!k) return 0; c += k; n -= k; } return 1; }
int main(int argc, char **argv) { int th = argc > 1 ? atoi(argv[1]) : 2; double h[2]; while (rd(h, 16)) { int cmd = (int)h[0]; long n = (long)h[1]; double *d = malloc(8 * (n + 1)); if (!rd(d, 8 * n)) break;
    if (cmd == 0) { load(d, n); double o = 1; fwrite(&o, 8, 1, stdout); }
    else if (cmd == 1) { N = n / IN; inb = d; oub = malloc(8L * N * OU + 8); cur = 0; pthread_t t[16]; for (int i = 0; i < th; i++) pthread_create(t + i, 0, work, 0); for (int i = 0; i < th; i++) pthread_join(t[i], 0); fwrite(oub, 8, (size_t)N * OU, stdout); free(oub); }
    else { static Sim S; double r[32]; many(&S, d, n, r); fwrite(r, 8, 32, stdout); }
    fflush(stdout); free(d); } return 0; }
