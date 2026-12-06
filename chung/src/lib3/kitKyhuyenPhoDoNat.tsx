import React, {useMemo} from 'react';
import * as THREE from 'three';
import {FacetLathe} from './look';
import {B, Label} from './kit';
import {rnd} from './depth';

/** KIT ĐỒ 1 của bối cảnh pho-do-nat (tập kyhuyen-1, 04/12/2026). Ba món KHỐI dựng hoàn toàn bằng code (B + đa giác đùn):
 *   1. NhaBeTongNhieuTang  (johannesburg: nhà bê tông 4 tầng vỡ góc, cửa cuốn, ban công gãy, máy lạnh, dây phơi)
 *   2. NhaNgoiVaThapNhaTho (sokovia: nhà mái ngói thủng một mảng + nhà thờ có tháp chuông, chóp nứt, cửa vòm nhọn)
 *   3. BienHieuNghieng     (biển hiệu treo một dây, mảng tường gãy, cột đèn cong)
 *  Không ảnh gen, không KhoiDun/KhoiTien/Pic2D/Sprite, không gradient: mỗi mảng MỘT màu phẳng; mặt sáng tối do đèn. Đơn vị mét.
 *  Mặt tường là `Tuong`: cửa sổ là LỖ thật (nền tối sâu phía sau, khung và bậu nổi), vết vỡ là hàm cắt bậc nên mép gãy lộ chiều dày tường. */
type V3 = [number, number, number];
type P2 = [number, number];

const K = {
  toi: '#3b332d', toi2: '#4d4339', khung: '#6e6050', gio: '#d9cfba', chan: '#8c806c', gay: '#a89a7c', thep: '#3f4042',
  go: ['#8a7256', '#7a6449', '#957d5e'], vai: ['#a8826a', '#8f9a8e', '#b59a74'], kinh: '#6d716e', may: '#c8c2b4',
  vun: ['#b4a58b', '#a39375', '#c2b49a', '#8d8068'], ngoi: ['#9d5a43', '#8e4f3b', '#a96a50', '#85493a'], ngoiToi: '#4a3a31',
  duongNong: '#d8cdb6',
};

/** kho:ok đa giác đùn là mảng nhọn/vỡ của khối dựng, kho không có hàm này (không phải món đá). Đa giác đùn: pts trong mặt xy, dày d, tâm dày ở z. Cho mảng nhọn, răng cưa, lỗ gãy, ô vòm. */
const Da: React.FC<{pts: P2[]; z?: number; d: number; c: string; cast?: boolean; p?: V3; r?: V3}> = ({pts, z = 0, d, c, cast = true, p, r}) => {   // kho:ok mảng nhọn/vỡ của khối dựng, không phải món đá
  const g = useMemo(() => {
    const sh = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
    const gg = new THREE.ExtrudeGeometry(sh, {depth: d, bevelEnabled: false}); gg.translate(0, 0, -d / 2); return gg;
  }, [JSON.stringify(pts), d]);
  return <mesh geometry={g} position={p ?? [0, 0, z]} rotation={r} castShadow={cast} receiveShadow><meshLambertMaterial color={c} /></mesh>;
};

/** ô cửa vòm nhọn (đỉnh nhọn kiểu nhà thờ): đáy rộng w, cao h, vòm bắt đầu ở 0,55 h */
const vomNhon = (cx: number, y0: number, w: number, h: number): P2[] => {
  const sp = y0 + h * 0.55, m: P2[] = [[cx - w / 2, y0], [cx - w / 2, sp]];
  for (let i = 1; i <= 5; i++) { const a = i / 6; m.push([cx - w / 2 + (w / 2) * a * 1.0, sp + (h * 0.45) * Math.sin(a * Math.PI / 2) * 0.9 + h * 0.0 ]); }
  m.push([cx, y0 + h]);
  for (let i = 5; i >= 1; i--) { const a = i / 6; m.push([cx + w / 2 - (w / 2) * a * 1.0, sp + (h * 0.45) * Math.sin(a * Math.PI / 2) * 0.9]); }
  m.push([cx + w / 2, sp], [cx + w / 2, y0]);
  return m;
};

type Win = {x: number; w: number; y0?: number; h?: number; st?: 'board' | 'broken' | 'shutter' | 'tomtoi'; ac?: boolean; cloth?: boolean; pot?: boolean};
type Floor = {h: number; wins: Win[]};
type Step = [number, number, number];   // x0, x1, đỉnh tường còn lại trong khoảng đó

type Hole = {x: number; y: number; R: number; seed: number};
/** LỖ GÃY trên mặt tường (zf = mặt trước): viền vỡ sáng, vành tối vừa, lỗ tối sâu cạnh nhọn, vài vết nứt, sàn bê tông chìa ra, một cốt thép. */
const LoGay: React.FC<{h: Hole; zf: number}> = ({h, zf}) => {
  const r = rnd(h.seed), n = 10, A = Array.from({length: n}, (_, i) => (i / n) * Math.PI * 2 + (r() - 0.5) * 0.25);
  const R = A.map((_, i) => (i % 3 === 1 ? 0.45 + r() * 0.15 : i % 3 === 2 ? 0.8 + r() * 0.2 : 1.0 + r() * 0.5));
  const ring = (m: number, dx = 0, dy = 0): P2[] => A.map((a, i): P2 => [h.x + dx + Math.cos(a) * h.R * R[i] * m, h.y + dy + Math.sin(a) * h.R * R[i] * m * 1.1]);
  return (
    <group>
      <Da pts={ring(1.24)} z={zf + 0.01} d={0.02} c="#9a8c73" />
      <Da pts={ring(1.0, 0.04)} z={zf + 0.03} d={0.02} c="#4a4037" />
      <Da pts={ring(0.62, 0.1, -0.05)} z={zf + 0.05} d={0.02} c={K.toi} />
      {[0, 3, 7].map((i) => { const a = A[i], L = h.R * 0.9; return <B key={i} p={[h.x + Math.cos(a) * (h.R * 1.2 + L / 2), h.y + Math.sin(a) * (h.R * 1.2 + L / 2), zf + 0.015]} s={[L, 0.05, 0.02]} c="#6b5f50" r={[0, 0, a + (r() - 0.5) * 0.3]} cast={false} />; })}
      <B p={[h.x + 0.1, h.y - h.R * 0.75, zf + 0.35]} s={[h.R * 1.5, 0.2, 0.7]} c={K.gio} r={[0.04, 0, -0.08]} />
      <B p={[h.x + h.R * 0.5, h.y - h.R * 0.55, zf + 0.75]} s={[0.045, 0.9, 0.045]} c={K.thep} r={[0.15, 0, 0.35]} cast={false} />
    </group>
  );
};

/** Một mặt tường nhìn từ +z: x giữa mặt, y từ chân, mặt trước ở z = +t/2. Cửa sổ là lỗ thật; nhịp cửa KHÔNG đều (người gọi khai từng ô). */
const Tuong: React.FC<{w: number; floors: Floor[]; steps?: Step[]; t?: number; tones?: string[]; seed?: number; teeth?: boolean; holes?: Hole[]}> = ({w, floors, steps = [], t = 0.45, tones = ['#cbbfa8', '#d0c4ad', '#c5b9a1', '#d4c8b1'], seed = 1, teeth = true, holes = []}) => {
  const out: React.ReactNode[] = []; let k = 0;
  const r = rnd(seed), H = floors.reduce((s, f) => s + f.h, 0);
  const capAt = (x: number) => steps.reduce((m, [a, b, tp]) => (x >= a && x < b ? Math.min(m, tp) : m), Infinity);
  const xs = (a: number, b: number) => { const p = [a, b]; steps.forEach(([s0, s1]) => { if (s0 > a && s0 < b) p.push(s0); if (s1 > a && s1 < b) p.push(s1); }); return p.sort((m, n) => m - n); };
  const box = (a: number, b: number, ya: number, yb: number, z: number, d: number, c: string, cast = true) => {
    const p = xs(a, b);
    for (let i = 0; i + 1 < p.length; i++) {
      const m = (p[i] + p[i + 1]) / 2, tp = Math.min(yb, capAt(m));
      if (p[i + 1] - p[i] > 0.02 && tp - ya > 0.04) out.push(<B key={k++} p={[m, (ya + tp) / 2, z]} s={[p[i + 1] - p[i], tp - ya, d]} c={c} cast={cast} />);
    }
  };
  const B2 = (p: V3, s: V3, c: string, rr?: V3, cast = false) => out.push(<B key={k++} p={p} s={s} c={c} r={rr} cast={cast} />);
  box(-w / 2, w / 2, 0, H, -t / 2 + 0.06, 0.05, K.toi, false);   // nền tối sâu phía sau: thấy qua mọi ô cửa
  let y = 0;
  floors.forEach((f, fi) => {
    const y0 = y, y1 = y + f.h, tone = tones[fi % tones.length], ws = [...f.wins].sort((a, b) => a.x - b.x);
    let cur = -w / 2;
    ws.forEach((wn) => {
      const a = wn.x - wn.w / 2, b = wn.x + wn.w / 2, hh = wn.h ?? 1.4, wy0 = y0 + (wn.y0 ?? 0.95), wy1 = wy0 + hh;
      box(cur, a, y0, y1, 0, t, tone); box(a, b, y0, wy0, 0, t, tone); box(a, b, wy1, y1, 0, t, tone);
      cur = b;
      if (Math.min(capAt(a + 0.01), capAt(b - 0.01)) < wy1 + 0.05) return;   // ô nằm trong vùng vỡ: không còn khung
      const fz = t / 2 + 0.02, zi = t / 2 - 0.14;
      B2([a + 0.04, (wy0 + wy1) / 2, fz], [0.08, hh, 0.05], K.khung); B2([b - 0.04, (wy0 + wy1) / 2, fz], [0.08, hh, 0.05], K.khung);
      B2([wn.x, wy1 - 0.04, fz], [wn.w, 0.08, 0.05], K.khung); B2([wn.x, wy0 + 0.04, fz], [wn.w, 0.08, 0.05], K.khung);
      B2([wn.x, wy0 - 0.035, t / 2 + 0.1], [wn.w + 0.26, 0.07, 0.2], K.gio, undefined, true);   // bậu nhô
      if (wn.st === 'board') {   // bít ván: tấm ván lệch, hai nẹp chéo
        const n = Math.max(2, Math.round(hh / 0.3));
        for (let i = 0; i < n; i++) B2([wn.x + (r() - 0.5) * 0.06, wy0 + 0.12 + i * ((hh - 0.2) / n), zi], [wn.w - 0.04, 0.24, 0.06], K.go[Math.floor(r() * 3)], [0, 0, (r() - 0.5) * 0.05]);
        B2([wn.x - wn.w * 0.28, (wy0 + wy1) / 2, zi + 0.05], [0.09, hh + 0.1, 0.05], K.go[1], [0, 0, 0.05]);
        B2([wn.x + wn.w * 0.28, (wy0 + wy1) / 2, zi + 0.05], [0.09, hh + 0.1, 0.05], K.go[1], [0, 0, -0.04]);
      } else if (wn.st === 'broken') {   // kính vỡ: song dọc ngang, mảng kính còn lại, mảnh nhọn
        B2([wn.x, (wy0 + wy1) / 2, zi], [0.07, hh, 0.05], K.khung); B2([wn.x, wy0 + hh * 0.45, zi], [wn.w, 0.07, 0.05], K.khung);
        B2([wn.x - wn.w * 0.25, wy0 + hh * 0.22, zi - 0.02], [wn.w * 0.42, hh * 0.38, 0.03], K.kinh);
        B2([wn.x + wn.w * 0.28, wy1 - hh * 0.2, zi - 0.02], [0.12, hh * 0.4, 0.03], K.kinh, [0, 0, 0.35]);
      } else if (wn.st === 'shutter') {   // cửa cuốn kéo xuống nửa chừng: các nan ngang, một nan vênh
        const nh = hh * 0.62, n = Math.round(nh / 0.12);
        for (let i = 0; i < n; i++) B2([wn.x, wy1 - 0.06 - i * 0.12, zi + 0.04], [wn.w - 0.02, 0.1, 0.05], i === n - 1 ? '#7a7d7c' : '#8c908e', i === n - 1 ? [0, 0, 0.05] : undefined);
        B2([wn.x - wn.w / 2 + 0.05, wy1 - nh / 2, zi + 0.02], [0.08, nh + 0.1, 0.07], K.thep);
        B2([wn.x + wn.w / 2 - 0.05, wy1 - nh / 2, zi + 0.02], [0.08, nh + 0.1, 0.07], K.thep);
      }
      if (wn.cloth) {   // dây phơi chăng tới ô kế bên, hai mảnh vải
        B2([wn.x + 0.9, wy1 - 0.1, t / 2 + 0.28], [1.9, 0.02, 0.02], K.thep, [0, 0, -0.04]);
        B2([wn.x + 0.5, wy1 - 0.45, t / 2 + 0.28], [0.34, 0.62, 0.02], K.vai[0], [0, 0, -0.04]);
        B2([wn.x + 1.15, wy1 - 0.4, t / 2 + 0.28], [0.3, 0.5, 0.02], K.vai[1], [0, 0, -0.04]);
      }
      if (wn.pot) {   // chậu cây khô trên bậu
        B2([wn.x - wn.w * 0.2, wy0 + 0.14, t / 2 + 0.12], [0.26, 0.26, 0.2], '#8f5d44', undefined, true);
        B2([wn.x - wn.w * 0.2, wy0 + 0.42, t / 2 + 0.12], [0.06, 0.34, 0.06], '#6d6a4b');
      }
      if (wn.ac) {   // máy lạnh cũ dưới bậu, dây điện thả xuống
        B2([wn.x, wy0 - 0.42, t / 2 + 0.2], [0.72, 0.44, 0.34], K.may, undefined, true);
        B2([wn.x, wy0 - 0.42, t / 2 + 0.375], [0.54, 0.26, 0.02], K.thep);
        B2([wn.x + 0.4, wy0 - 0.85, t / 2 + 0.05], [0.035, 0.7, 0.035], K.thep, [0, 0, 0.12]);
      }
    });
    box(cur, w / 2, y0, y1, 0, t, tone);
    box(-w / 2 - 0.08, w / 2 + 0.08, y1 - 0.09, y1 + 0.09, t / 2 + 0.05, 0.12, K.gio, true);   // gờ sàn / gờ mái
    y = y1;
  });
  box(-w / 2 - 0.04, w / 2 + 0.04, 0, 0.6, t / 2 + 0.03, 0.06, K.chan);   // chân tường sẫm hơn
  if (teeth) {   // đỉnh tường sót cắt răng cưa thật: mỗi bậc thêm một tam giác đùn cùng sắc tầng; hai bậc cao nhất có mảnh tối nhọn phía sau
    const toneAt = (yy: number) => { let a0 = 0, fi = 0; for (let i = 0; i < floors.length; i++) { if (yy < a0 + floors[i].h + 0.001) { fi = i; break; } a0 += floors[i].h; fi = i; } return tones[fi % tones.length]; };
    steps.forEach(([a, b, tp], i) => {
      if (!isFinite(tp) || i % 3 === 1) return;
      const apex = a + (b - a) * (0.25 + r() * 0.5), hh = 0.2 + r() * 0.35;
      out.push(<Da key={k++} pts={[[a, tp - 0.01], [b, tp - 0.01], [apex, tp + hh]]} z={0} d={t} c={toneAt(tp - 0.1)} />);
    });
    const fin = steps.filter(([, , tp]) => isFinite(tp)).sort((p, q) => q[2] - p[2]).slice(0, 2);
    fin.forEach(([a, b, tp], i) => out.push(<Da key={k++} pts={[[a - 0.15, tp - 0.3], [b + 0.35, tp - 0.3], [a + (b - a) * (0.3 + 0.4 * i), tp + 1.1]]} z={-t / 2 + 0.1} d={0.1} c="#463c33" />));
    if (fin[0]) { const [a, b, tp] = fin[0]; B2([(a + b) / 2 + 0.3, tp + 1.0, 0.0], [0.045, 1.0, 0.045], K.thep, [0, 0, 0.12]); B2([(a + b) / 2 + 0.4, tp + 1.62, 0.0], [0.045, 0.35, 0.045], K.thep, [0, 0, 0.8]); }
  }
  holes.forEach((h, i) => out.push(<LoGay key={'h' + i} h={h} zf={t / 2} />));
  return <group>{out}</group>;
};

/** đống mảnh vỡ: tảng bê tông cạnh thẳng, lệch hướng, gom cụm; thêm vài mảnh nhọn đa giác */
const Vun: React.FC<{seed: number; n: number; x: [number, number]; z: [number, number]; big?: number; nhon?: number}> = ({seed, n, x, z, big = 1, nhon = 2}) => {
  const r = rnd(seed);
  return <group>
    {Array.from({length: n}, (_, i) => {
      const s = (0.18 + r() * 0.5) * big, hh = s * (0.45 + r() * 0.5);
      return <B key={i} p={[x[0] + r() * (x[1] - x[0]), hh / 2 - 0.02, z[0] + r() * (z[1] - z[0])]} s={[s * (1 + r() * 0.8), hh, s]} c={K.vun[Math.floor(r() * 4)]} r={[(r() - 0.5) * 0.3, r() * 3, (r() - 0.5) * 0.3]} />;
    })}
    {Array.from({length: nhon}, (_, i) => {
      const w = (0.5 + r() * 0.5) * big, hh = (0.35 + r() * 0.4) * big, px = x[0] + r() * (x[1] - x[0]), pz = z[0] + r() * (z[1] - z[0]);
      return <Da key={'n' + i} pts={[[0, 0], [w, 0.02], [w * 0.7, hh], [w * 0.2, hh * 0.6]]} d={0.18 * big + 0.08} c={K.vun[(i + 1) % 4]} p={[px, 0.0, pz]} r={[-0.1, r() * 3, 0]} />;
    })}
  </group>;
};

/* ================= 1. NHÀ BÊ TÔNG NHIỀU TẦNG VỠ GÓC (johannesburg) ================= */
const W1 = 6.6, D1 = 4.8, T = 0.45;
const F1: Floor[] = [
  {h: 3.3, wins: [{x: -2.35, w: 1.3, y0: 0.2, h: 2.4, st: 'shutter'}, {x: -0.7, w: 1.0, y0: 0.7, h: 1.8, st: 'board'}, {x: 1.1, w: 1.6, y0: 0.15, h: 2.5}, {x: 2.6, w: 0.7, y0: 0.9, h: 1.2, st: 'board'}]},
  {h: 3, wins: [{x: -2.4, w: 0.9, ac: true}, {x: -1.0, w: 1.2, cloth: true}, {x: 0.9, w: 0.8, st: 'board'}, {x: 2.3, w: 1.1, pot: true}]},
  {h: 3, wins: [{x: -2.0, w: 1.3, st: 'broken'}, {x: -0.5, w: 0.9, y0: 0.2, h: 2.0}, {x: 1.0, w: 1.0}]},
  {h: 3, wins: [{x: -2.5, w: 0.9}, {x: -1.1, w: 1.1, st: 'broken'}, {x: 0.35, w: 0.8}, {x: 1.9, w: 1.2}]},
];
const STEP_F1: Step[] = [[0.9, 1.5, 11.5], [1.5, 2.15, 10.4], [2.15, 2.6, 9.0], [2.6, 3.0, 8.2], [3.0, 3.3, 7.9]];
const STEP_S1: Step[] = [[-2.3, -1.6, 8.2], [-1.6, -1.0, 9.5], [-1.0, -0.4, 10.8], [-0.4, 0.4, 11.7]];
const SIDE_F1: Floor[] = [
  {h: 3.3, wins: [{x: -1.1, w: 1.0, y0: 0.8, h: 1.4, st: 'board'}, {x: 0.9, w: 1.2, y0: 0.8}]},
  {h: 3, wins: [{x: -1.15, w: 1.1}, {x: 0.35, w: 0.9, st: 'board'}, {x: 1.6, w: 0.8}]},
  {h: 3, wins: [{x: -1.0, w: 1.0}, {x: 0.6, w: 1.2, st: 'broken'}]},
  {h: 3, wins: [{x: -1.2, w: 1.0}, {x: 0.3, w: 1.1}, {x: 1.6, w: 0.9}]},
];
const SIDE_L1: Floor[] = [
  {h: 3.3, wins: [{x: -1.0, w: 0.9, y0: 0.9, h: 1.3, st: 'board'}, {x: 0.8, w: 1.1, y0: 0.9}]},
  {h: 3, wins: [{x: -0.9, w: 0.8}, {x: 0.5, w: 1.0, st: 'broken'}, {x: 1.7, w: 0.6}]},
  {h: 3, wins: [{x: -1.1, w: 1.0, st: 'board'}, {x: 0.9, w: 0.9}]},
  {h: 3, wins: [{x: -0.7, w: 1.1}, {x: 1.0, w: 0.9, st: 'broken'}]},
];
const BACK_F1: Floor[] = [
  {h: 3.3, wins: [{x: -1.9, w: 0.9, y0: 0.9, h: 1.3, st: 'board'}, {x: -0.3, w: 1.0, y0: 0.0, h: 2.2}, {x: 1.5, w: 1.1, y0: 0.9, h: 1.3}]},
  {h: 3, wins: [{x: -1.5, w: 1.0}, {x: 0.1, w: 0.8, st: 'broken'}, {x: 1.6, w: 1.0}]},
  {h: 3, wins: [{x: -1.7, w: 0.9}, {x: -0.2, w: 1.2, cloth: true}, {x: 1.5, w: 0.8, st: 'board'}]},
  {h: 3, wins: [{x: -1.4, w: 1.1}, {x: 0.4, w: 0.8}, {x: 1.7, w: 0.9}]},
];
export const NhaBeTongNhieuTang: React.FC<{pos?: V3; rotY?: number}> = ({pos = [0, 0, 0], rotY = -0.5}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <group position={[0, 0, D1 / 2 - T / 2]}><Tuong w={W1} floors={F1} steps={STEP_F1} seed={3} holes={[{x: 1.5, y: 7.7, R: 1.15, seed: 4}]} /></group>
    <group position={[W1 / 2 - T / 2, 0, -T / 2]} rotation={[0, Math.PI / 2, 0]}><Tuong w={D1 - T} floors={SIDE_F1} steps={STEP_S1} seed={8} tones={['#a99a82', '#b0a188', '#a49580', '#b3a58b']} /></group>
    {/* KÍN (04/12/2026): tường TRÁI và tường SAU dựng cùng kiểu Tuong, sắc tối hơn tường phải; mái phẳng che phần chưa vỡ. Mặt trước và tường phải giữ nguyên. */}
    <group position={[-(W1 / 2 - T / 2), 0, -T / 2]} rotation={[0, -Math.PI / 2, 0]}><Tuong w={D1 - T} floors={SIDE_L1} seed={18} tones={['#a29379', '#a99a80', '#9d8e78', '#ab9d84']} teeth={false} /></group>
    <group position={[0, 0, -D1 / 2 + T / 2]} rotation={[0, Math.PI, 0]}><Tuong w={W1 - 2 * T} floors={BACK_F1} seed={19} tones={['#9c8d75', '#a39479', '#988972', '#a69880']} teeth={false} /></group>
    <B p={[-1.2, 12.3 - 0.12, 0]} s={[4.2, 0.24, D1 - 0.1]} c={K.chan} />
    <B p={[2.1, 12.3 - 0.12, -1.5]} s={[2.4, 0.24, 1.8]} c={K.chan} />
    {/* sàn bê tông tầng 3 gãy chìa ra ở góc vỡ, một đầu rũ xuống, cốt thép thò ra */}
    <group position={[1.6, 8.95, -0.2]} rotation={[0, 0, -0.1]}>
      <B p={[0.9, 0, 0]} s={[2.3, 0.22, 3.6]} c={K.gio} />
      <B p={[2.3, -0.3, 0.4]} s={[1.3, 0.2, 2.6]} c={K.gio} r={[0.05, 0.1, -0.5]} />
      <B p={[2.75, -0.8, 1.4]} s={[0.04, 1.2, 0.04]} c={K.thep} r={[0.1, 0, 0.5]} cast={false} />
      <B p={[2.1, 0.55, -1.7]} s={[0.04, 1.1, 0.04]} c={K.thep} r={[0, 0, 0.25]} cast={false} />
    </group>
    {/* ban công gãy treo trước ô cửa tầng 3: đầu phải rũ xuống, lan can mất nửa */}
    <group position={[-1.2, 6.15, D1 / 2 + 0.05]} rotation={[0, 0, -0.3]}>
      <B p={[1.0, 0, 0.55]} s={[2.1, 0.16, 1.1]} c={K.gio} />
      <B p={[1.0, -0.2, 0.55]} s={[2.0, 0.24, 1.0]} c={K.chan} />
      <B p={[0.05, 0.5, 1.05]} s={[0.06, 0.95, 0.06]} c={K.thep} cast={false} />
      <B p={[0.75, 0.5, 1.05]} s={[0.06, 0.95, 0.06]} c={K.thep} cast={false} />
      <B p={[0.4, 0.98, 1.05]} s={[1.0, 0.06, 0.06]} c={K.thep} r={[0, 0, 0.04]} cast={false} />
      <B p={[1.85, 0.3, 1.05]} s={[0.06, 0.7, 0.06]} c={K.thep} r={[0, 0, 0.5]} cast={false} />
    </group>
    <Vun seed={11} n={11} x={[1.5, 5.2]} z={[0.8, 4.2]} nhon={3} />
    <Vun seed={12} n={6} x={[-3.8, -2.8]} z={[2.6, 3.4]} big={0.8} />
    <B p={[4.6, 0.3, 2.9]} s={[1.6, 0.18, 0.9]} c={K.gio} r={[0, 0.5, 0.18]} />
  </group>
);

/* ================= 2. NHÀ MÁI NGÓI CỔ + NHÀ THỜ CÓ THÁP (sokovia) ================= */
/** Mái hai dốc, sống mái chạy theo z. Ngói là hàng hộp mỏng ba sắc gạch, thiếu từng mảng lộ vì kèo tối; một mảng thủng. */
const MaiNgoi: React.FC<{a: number; rise: number; d: number; base: number; seed: number; thung?: {side: 1 | -1; row: number; col: number; rows: number; cols: number}}> = ({a, rise, d, base, seed, thung}) => {
  const r = rnd(seed), th = Math.atan2(rise, a), L = Math.hypot(a, rise) + 0.35, nR = Math.round(L / 0.42), nC = Math.round(d / 0.5);
  return <group position={[0, base, 0]}>
    {([1, -1] as const).map((sd) => (
      <group key={sd} position={[(sd * a) / 2, rise / 2, 0]} rotation={[0, 0, -sd * th]}>
        <B p={[0, 0, 0]} s={[L, 0.14, d + 0.5]} c={K.ngoiToi} />
        {Array.from({length: nR}, (_, i) => Array.from({length: nC}, (_, j) => {
          const hole = thung && thung.side === sd && i >= thung.row && i < thung.row + thung.rows && j >= thung.col && j < thung.col + thung.cols;
          if (hole || r() < 0.08) return null;
          const lx = -L / 2 + (i + 0.5) * (L / nR), lz = -d / 2 - 0.2 + (j + 0.5) * ((d + 0.4) / nC) + (i % 2 ? 0.12 : 0);
          return <B key={i + '-' + j} p={[lx, 0.09 + r() * 0.015, lz]} s={[L / nR * 0.95, 0.05, (d + 0.4) / nC * 0.94]} c={K.ngoi[Math.floor(r() * 4)]} r={[0, 0, (r() - 0.5) * 0.05]} cast={false} />;
        }))}
        {thung && thung.side === sd && [0, 1, 2].map((q) => <B key={'k' + q} p={[-L / 2 + (thung.row + 0.5 + q * 1.1) * (L / nR), 0.0, -d / 2 + (thung.col + 0.5) * 0.5 + 0.4 * q]} s={[0.1, 0.1, 1.9]} c="#5d4a39" r={[0, 0.3 * q - 0.2, 0]} cast={false} />)}
      </group>
    ))}
    <B p={[0, rise + 0.05, 0]} s={[0.35, 0.12, d + 0.5]} c={K.ngoi[1]} cast={false} />
  </group>;
};

/** Tường hồi (đầu hồi) tam giác: mặt trước nhìn từ +z, đáy rộng w, đỉnh cao rise; khuyết một góc đỉnh nếu `vo`. */
const Hoi: React.FC<{w: number; rise: number; t: number; c: string; vo?: boolean}> = ({w, rise, t, c, vo}) => {
  const pts: P2[] = vo ? [[-w / 2, 0], [w / 2, 0], [w / 2, rise * 0.15], [w * 0.2, rise * 0.45], [w * 0.28, rise * 0.62], [w * 0.05, rise * 0.82], [-w * 0.08, rise]] : [[-w / 2, 0], [w / 2, 0], [0, rise]];
  return <Da pts={pts} z={0} d={t} c={c} />;
};

/** Nhà ở hai tầng mái ngói, hồi sau và hai tường bên kín, mái và tường vỡ, đống vụn trước nhà. Tách từ NhaNgoiVaThapNhaTho (cùng hình, cùng màu). Gốc: tâm nhà, mặt trước quay +z. */
export const NhaMaiNgoiVo: React.FC<{pos?: V3; rotY?: number}> = ({pos = [0, 0, 0], rotY = 0}) => {
  const tn = ['#c3a98c', '#b99f82'];                    // nhà ở: be hồng
  const Wn = 4.6, Dn = 4.6, Hn = 6.3, Tn = 0.45;        // nhà ở hai tầng
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* ---------- nhà mái ngói ở bên trái ---------- */}
      <group position={[0, 0, 0]}>
        <group position={[0, 0, Dn / 2 - Tn / 2]}>
          <Tuong w={Wn} t={Tn} tones={tn} seed={21} teeth={false}
            floors={[{h: 3.1, wins: [{x: -1.4, w: 0.9, y0: 0.9, h: 1.5, st: 'board'}, {x: 0.1, w: 1.0, y0: 0.0, h: 2.3}, {x: 1.5, w: 0.8, y0: 0.9, h: 1.4, pot: true}]},
                     {h: 3.0, wins: [{x: -1.1, w: 0.8, y0: 0.6, h: 1.6, cloth: true}, {x: 0.55, w: 0.9, y0: 0.6, h: 1.6, st: 'broken'}, {x: 1.7, w: 0.6, y0: 0.7, h: 1.4}]}]} />
        </group>
        <group position={[0, Hn, Dn / 2 - Tn / 2]}><Hoi w={Wn + 0.2} rise={2.0} t={Tn} c="#bfa688" vo /></group>
        <group position={[Wn / 2 - Tn / 2, 0, -Tn / 2]} rotation={[0, Math.PI / 2, 0]}>
          <Tuong w={Dn - Tn} t={Tn} tones={['#b39a7e', '#aa9176']} seed={22} teeth={false}
            floors={[{h: 3.1, wins: [{x: -0.9, w: 0.9, y0: 0.9, h: 1.4}, {x: 0.9, w: 0.9, y0: 0.9, h: 1.4, st: 'board'}]}, {h: 3.0, wins: [{x: -1.0, w: 0.8, y0: 0.7, h: 1.5}, {x: 0.6, w: 0.9, y0: 0.7, h: 1.5, st: 'broken'}]}]} />
        </group>
        {/* KÍN: tường TRÁI, tường SAU và hồi sau của nhà ở (cùng kiểu Tuong, sắc tối hơn tường phải) */}
        <group position={[-(Wn / 2 - Tn / 2), 0, -Tn / 2]} rotation={[0, -Math.PI / 2, 0]}>
          <Tuong w={Dn - Tn} t={Tn} tones={['#ab9278', '#a28a70']} seed={23} teeth={false}
            floors={[{h: 3.2, wins: [{x: -1.0, w: 0.8, y0: 0.9, h: 1.4, st: 'board'}, {x: 0.8, w: 0.9, y0: 0.9, h: 1.4}]}, {h: 3.1, wins: [{x: -0.7, w: 0.9, y0: 0.7, h: 1.5, cloth: true}, {x: 1.0, w: 0.7, y0: 0.7, h: 1.5}]}]} />
        </group>
        <group position={[0, 0, -Dn / 2 + Tn / 2]} rotation={[0, Math.PI, 0]}>
          <Tuong w={Wn - 2 * Tn} t={Tn} tones={['#a58c72', '#9c846b']} seed={24} teeth={false}
            floors={[{h: 3.2, wins: [{x: -0.9, w: 0.8, y0: 0.9, h: 1.4}, {x: 0.9, w: 0.9, y0: 0.0, h: 2.2}]}, {h: 3.1, wins: [{x: -0.8, w: 0.8, y0: 0.7, h: 1.5, st: 'broken'}, {x: 0.9, w: 0.8, y0: 0.7, h: 1.5, st: 'board'}]}]} />
        </group>
        <group position={[0, Hn, -Dn / 2 + Tn / 2]} rotation={[0, Math.PI, 0]}><Hoi w={Wn + 0.2} rise={2.0} t={Tn} c="#a58c72" /></group>
        <MaiNgoi a={Wn / 2 + 0.2} rise={2.0} d={Dn - 0.1} base={Hn} seed={5} thung={{side: 1, row: 1, col: 2, rows: 2, cols: 4}} />
        <B p={[-0.9, Hn + 2.4, -0.5]} s={[0.5, 1.4, 0.5]} c="#a3866c" />{/* ống khói gạch */}
        <B p={[-0.9, Hn + 3.15, -0.5]} s={[0.62, 0.14, 0.62]} c={K.gio} />
        <Vun seed={31} n={7} x={[1.6, 3.4]} z={[1.4, 3.6]} big={0.7} nhon={2} />
      </group>

    </group>
  );
};

/** Gian nhà thờ mái ngói (cửa vòm nhọn, hai cửa sổ vòm một vỡ, ô tròn dưới hồi) kèm tháp chuông bên trái, chóp gạch bị gãy đỉnh, thanh sắt thò ra. Tách từ NhaNgoiVaThapNhaTho (cùng hình, cùng màu). Gốc: tâm gian chính; tháp ở x âm. */
export const NhaThoVaThapNut: React.FC<{pos?: V3; rotY?: number}> = ({pos = [0, 0, 0], rotY = 0}) => {
  const tc = ['#cdbfa3', '#c4b699', '#bfb195'];         // nhà thờ: be xám sáng hơn
  const Wc = 4.2, Dc = 6.4, Hc = 5.4, Wt = 2.6, Ht = 11.0;   // nhà thờ: gian chính + tháp
  const xTho = 0.0, xThap = -Wc / 2 - Wt / 2 + 0.2;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* ---------- nhà thờ: gian chính, mái, hồi ---------- */}
      <group position={[xTho, 0, 0]}>
        <group position={[0, 0, Dc / 2 - 0.25]}>
          <B p={[0, Hc / 2, 0]} s={[Wc, Hc, 0.5]} c={tc[0]} />
          {/* cửa chính vòm nhọn: khung sáng, vòm tối, bậc thềm */}
          <Da pts={vomNhon(0.2, 0.0, 1.5, 3.1)} z={0.27} d={0.04} c={K.gio} />
          <Da pts={vomNhon(0.2, 0.0, 1.15, 2.85)} z={0.31} d={0.04} c={K.toi} />
          <B p={[0.2, 0.08, 0.6]} s={[1.9, 0.16, 0.7]} c={K.chan} />
          <B p={[-0.2, 0.25, 0.62]} s={[0.5, 0.18, 0.45]} c={K.vun[1]} r={[0, 0.3, 0]} />
          {/* hai cửa sổ vòm: một còn khung chì, một vỡ gần hết */}
          <Da pts={vomNhon(-1.35, 1.8, 0.85, 2.2)} z={0.27} d={0.04} c={K.gio} />
          <Da pts={vomNhon(-1.35, 1.8, 0.6, 1.95)} z={0.31} d={0.04} c="#5b6568" />
          <B p={[-1.35, 3.0, 0.34]} s={[0.04, 1.7, 0.03]} c={K.khung} cast={false} /><B p={[-1.35, 3.4, 0.34]} s={[0.6, 0.04, 0.03]} c={K.khung} cast={false} />
          <B p={[-1.35, 1.78, 0.45]} s={[1.1, 0.12, 0.28]} c={K.gio} />
          <Da pts={vomNhon(1.55, 1.8, 0.85, 2.2)} z={0.27} d={0.04} c={K.gio} />
          <Da pts={vomNhon(1.55, 1.8, 0.6, 1.95)} z={0.31} d={0.04} c={K.toi} />
          <Da pts={[[1.3, 3.1], [1.55, 3.9], [1.62, 3.2], [1.82, 3.7], [1.84, 3.0]]} z={0.35} d={0.03} c={K.kinh} />
          <B p={[1.55, 1.78, 0.45]} s={[1.1, 0.12, 0.28]} c={K.gio} />
          {/* ô tròn dưới hồi */}
          <mesh position={[0.2, 4.55, 0.3]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.38, 0.38, 0.06, 14]} /><meshLambertMaterial color={K.khung} /></mesh>
          <mesh position={[0.2, 4.55, 0.34]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.26, 0.26, 0.06, 14]} /><meshLambertMaterial color={K.toi} /></mesh>
          {/* gờ chân tường và gờ dưới hồi */}
          <B p={[0, 0.3, 0.28]} s={[Wc + 0.12, 0.6, 0.06]} c={K.chan} />
          <B p={[0, Hc + 0.02, 0.28]} s={[Wc + 0.2, 0.14, 0.14]} c={K.gio} />
          {/* mảng tường bong ở góc phải: lộ lớp tối */}
          <Da pts={[[1.6, 0.3], [2.1, 0.3], [2.1, 3.9], [1.85, 3.0], [1.65, 3.4]]} z={0.3} d={0.04} c="#6d6050" />
        </group>
        <group position={[0, Hc, Dc / 2 - 0.25]}><Hoi w={Wc + 0.3} rise={2.7} t={0.5} c={tc[1]} /></group>
        <MaiNgoi a={Wc / 2 + 0.25} rise={2.7} d={Dc} base={Hc} seed={9} thung={{side: -1, row: 2, col: 3, rows: 2, cols: 3}} />
        <B p={[Wc / 2 - 0.2, Hc / 2, -0.1]} s={[0.4, Hc, Dc - 0.5]} c={tc[2]} />{/* tường bên */}
        {/* KÍN: tường trái, tường sau, hồi sau; cửa sổ vòm nhọn tối ở hai mặt mới (không lỗ xuyên) */}
        <B p={[-(Wc / 2 - 0.2), Hc / 2, -0.1]} s={[0.4, Hc, Dc - 0.5]} c="#b4a78a" />
        <B p={[0, Hc / 2, -Dc / 2 + 0.2]} s={[Wc - 0.04, Hc, 0.4]} c="#b9ab8f" />
        <group position={[0, Hc, -Dc / 2 + 0.2]} rotation={[0, Math.PI, 0]}><Hoi w={Wc + 0.3} rise={2.7} t={0.4} c="#b4a78a" /></group>
        {[0.3, -1.9].map((zc, i) => <group key={i}>
          <Da pts={vomNhon(zc, 1.7, 0.85, 2.3)} p={[-Wc / 2 - 0.0, 0, 0]} r={[0, -Math.PI / 2, 0]} d={0.04} c={K.gio} />
          <Da pts={vomNhon(zc, 1.7, 0.6, 2.05)} p={[-Wc / 2 - 0.03, 0, 0]} r={[0, -Math.PI / 2, 0]} d={0.04} c={K.toi} />
        </group>)}
        {[-1.3, 0.9].map((cx, i) => <group key={'r' + i}>{/* tường bên phải đã có: thêm hai cửa sổ vòm tối cho mặt không trống trơn */}
          <Da pts={vomNhon(cx, 1.7, 0.85, 2.3)} p={[Wc / 2, 0, 0]} r={[0, Math.PI / 2, 0]} d={0.04} c={K.gio} />
          <Da pts={vomNhon(cx, 1.7, 0.6, 2.05)} p={[Wc / 2 + 0.03, 0, 0]} r={[0, Math.PI / 2, 0]} d={0.04} c={K.toi} />
        </group>)}
        <Da pts={vomNhon(0, 1.9, 0.9, 2.4)} p={[0, 0, -Dc / 2]} r={[0, Math.PI, 0]} d={0.04} c={K.gio} />
        <Da pts={vomNhon(0, 1.9, 0.65, 2.15)} p={[0, 0, -Dc / 2 - 0.03]} r={[0, Math.PI, 0]} d={0.04} c={K.toi} />
        <B p={[0, 0.1, -0.1]} s={[Wc + 0.1, 0.2, Dc]} c={K.chan} cast={false} />
        <Vun seed={41} n={9} x={[-1.8, 2.4]} z={[3.7, 5.6]} big={0.8} nhon={3} />
      </group>

      {/* ---------- tháp chuông bên trái gian chính ---------- */}
      <group position={[xThap, 0, Dc / 2 - 0.4]}>
        <B p={[0, Ht / 2, 0]} s={[Wt, Ht, Wt]} c="#c9b99c" />
        {/* hai gờ ngang quanh thân tháp */}
        <B p={[0, 4.4, 0]} s={[Wt + 0.18, 0.18, Wt + 0.18]} c={K.gio} /><B p={[0, 8.0, 0]} s={[Wt + 0.18, 0.18, Wt + 0.18]} c={K.gio} />
        {/* khe sáng hẹp ở thân giữa */}
        <Da pts={vomNhon(0, 5.0, 0.4, 1.9)} z={Wt / 2 + 0.02} d={0.04} c={K.toi} />
        {/* tầng chuông: ô vòm hở bốn phía, chuông còn một quả */}
        <Da pts={vomNhon(0, 8.5, 1.1, 2.1)} z={Wt / 2 + 0.02} d={0.04} c={K.gio} />
        <Da pts={vomNhon(0, 8.5, 0.82, 1.9)} z={Wt / 2 + 0.06} d={0.04} c={K.toi} />
        <Da pts={vomNhon(0, 8.5, 1.1, 2.1)} z={Wt / 2 + 0.02} d={0.04} c={K.gio} p={[Wt / 2 + 0.02, 0, 0]} r={[0, Math.PI / 2, 0]} />
        <Da pts={vomNhon(0, 8.5, 0.82, 1.9)} z={0} d={0.04} c={K.toi} p={[Wt / 2 + 0.06, 0, 0]} r={[0, Math.PI / 2, 0]} />
        <mesh position={[0, 9.7, 0.2]}><cylinderGeometry args={[0.16, 0.34, 0.5, 8]} /><meshLambertMaterial color="#6a5d3c" /></mesh>
        <B p={[0, 10.0, 0.2]} s={[1.0, 0.08, 0.08]} c={K.thep} cast={false} />
        {/* chóp: bốn mặt gạch đỏ, đỉnh bị gãy, mảnh nhọn tối lòi ra, một mặt thủng */}
        <mesh position={[0, Ht + 1.7, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[Wt * 0.86, 3.4, 4]} /><meshLambertMaterial color={K.ngoi[0]} /></mesh>
        <B p={[0, Ht + 0.06, 0]} s={[Wt + 0.3, 0.14, Wt + 0.3]} c={K.gio} />
        <Da pts={[[-0.5, 0], [0.5, 0], [0.25, 1.1], [0.55, 0.9], [0.1, 1.8], [-0.3, 1.0]]} p={[0.05, Ht + 3.0, 0.0]} d={0.3} c={K.ngoi[3]} r={[0.1, 0.5, -0.12]} />
        <Da pts={[[-0.35, 0], [0.35, 0], [0.0, 1.0]]} p={[0.0, Ht + 4.1, 0.1]} d={0.14} c={K.toi2} r={[0.2, 0.2, 0.3]} />
        <Da pts={[[-0.4, 0], [0.3, 0], [0.45, 0.7], [-0.1, 0.5]]} p={[0.2, Ht + 1.6, Wt * 0.43 - 0.1]} d={0.08} c={K.toi} r={[0.5, 0, 0.1]} />
        {/* cốt thép/thanh sắt thò ra từ chỗ gãy */}
        <B p={[0.2, Ht + 4.6, 0.1]} s={[0.04, 0.8, 0.04]} c={K.thep} r={[0, 0, 0.5]} cast={false} />
      </group>
    </group>
  );
};

/* ================= 3. BIỂN HIỆU NGHIÊNG ================= */
/** Mảng tường gãy (đứng một mình) + cần sắt chìa ra + biển treo một dây: đầu kia sổ dây rơi nghiêng; cột đèn cong bên cạnh. */
export const BienHieuNghieng: React.FC<{pos?: V3; rotY?: number}> = ({pos = [0, 0, 0], rotY = -0.62}) => {
  const r = rnd(7);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* KHỐI nhà gãy: mặt trước + hồi phải dày 0,55 vuông góc nhau, đỉnh gãy bậc cả hai mặt, sàn tầng 1 chìa ra chỗ vỡ, mảng vỡ nhọn tối lộ lõi */}
      <group position={[0, 0, 0]}>
        <Tuong w={3.4} t={0.55} seed={13} tones={['#b9ab93', '#c0b29a']}
          floors={[{h: 3.0, wins: [{x: -0.8, w: 0.9, y0: 0.0, h: 2.3, st: 'board'}, {x: 0.9, w: 0.9, y0: 0.9, h: 1.3}]}, {h: 2.8, wins: [{x: -0.7, w: 0.8, y0: 0.7, h: 1.4, st: 'broken'}, {x: 1.0, w: 0.8, y0: 0.7, h: 1.4}]}]}
          steps={[[-1.7, -0.9, 5.3], [-0.9, -0.2, 4.2], [-0.2, 0.7, 5.0], [0.7, 1.2, 3.7], [1.2, 1.7, 4.6]]} />
        {/* hồi phải: tường dày chạy lùi về sau, đỉnh gãy dốc xuống phía sau, ô cửa lõm thật */}
        <group position={[1.7 - 0.275, 0, -1.55]} rotation={[0, Math.PI / 2, 0]}>
          <Tuong w={2.9} t={0.55} seed={21} tones={['#a99b83', '#b0a28a']} teeth={false}
            floors={[{h: 3.0, wins: [{x: -0.3, w: 0.9, y0: 0.7, h: 1.6}]}, {h: 2.8, wins: [{x: 0.9, w: 0.8, y0: 0.7, h: 1.4, st: 'broken'}]}]}
            steps={[[-1.45, -0.7, 4.7], [-0.7, 0.1, 3.5], [0.1, 0.75, 2.5], [0.75, 1.25, 1.5], [1.25, 1.45, 0.7]]} />
        </group>
        {/* mép vỡ nhọn của hồi: tam giác đùn cùng dày với tường, lộ mặt cắt */}
        <Da pts={[[-0.7, 3.45], [0.1, 3.45], [-0.3, 4.15]]} p={[1.425, 0.0, -0.7]} r={[0, Math.PI / 2, 0]} d={0.55} c="#a99b83" />
        {/* sàn tầng 1: tấm bê tông dày chìa từ tường ra phía sau, một góc rũ xuống, mép dưới sẫm */}
        <B p={[0, 3.0, -1.55]} s={[3.1, 0.24, 2.6]} c={K.gio} />
        <B p={[0, 2.84, -1.55]} s={[3.0, 0.1, 2.5]} c={K.chan} cast={false} />
        <B p={[1.2, 2.75, -2.95]} s={[1.5, 0.22, 1.5]} c={K.gio} r={[0.0, 0.1, 0.38]} />
        <B p={[1.55, 2.2, -3.4]} s={[0.04, 1.3, 0.04]} c={K.thep} r={[0.1, 0, 0.3]} cast={false} />
        <B p={[-1.0, 3.55, -2.6]} s={[0.04, 1.0, 0.04]} c={K.thep} r={[0, 0, -0.2]} cast={false} />
        {/* mảng vỡ nhọn LỚN một sắc tối: mảnh tường sau lộ lõi, đứng sau đỉnh trước, dày 0,35 */}
        <Da pts={[[-1.55, 0], [1.2, 0], [1.2, 3.4], [0.7, 5.2], [0.3, 4.4], [-0.3, 6.8], [-0.8, 4.8], [-1.55, 4.9]]} z={-2.9} d={0.35} c="#4d4339" p={[0.3, 0, -1.5]} />
        <B p={[-1.5, 2.2, -2.0]} s={[0.4, 4.4, 1.7]} c="#9a8c74" />
      </group>
      {/* cần sắt NHÔ RA khỏi mặt tường: ổ gắn tường, cần dài vuông góc với tường, thanh chống chéo, xà ngang ở đầu */}
      <B p={[0.35, 4.1, 0.34]} s={[0.26, 0.5, 0.14]} c={K.toi2} />
      <B p={[0.35, 4.1, 1.0]} s={[0.1, 0.1, 1.7]} c={K.thep} />
      <B p={[0.35, 3.62, 0.72]} s={[0.07, 0.07, 1.3]} c={K.thep} r={[0.62, 0, 0]} />
      <B p={[1.2, 4.1, 1.85]} s={[1.9, 0.1, 0.1]} c={K.thep} r={[0, 0.0, -0.02]} />
      <B p={[2.15, 4.1, 1.85]} s={[0.12, 0.12, 0.12]} c={K.thep} cast={false} />
      {/* biển: treo bằng MỘT dây ở góc trái, đầu phải sổ xuống nghiêng; khung nâu, mặt kem, chữ thật, góc mặt bị mẻ */}
      <group position={[0.55, 3.2, 1.9]} rotation={[0, 0.3, -0.38]}>
        <B p={[0, 0, 0]} s={[2.0, 0.95, 0.12]} c="#4a3727" />
        <B p={[0, 0, 0.05]} s={[1.82, 0.77, 0.08]} c="#d9c9a5" cast={false} />
        <Label text="HOTEL" p={[0, 0, 0.1]} w={1.5} h={0.5} ink="#4a3727" />
        <Da pts={[[0, 0], [0.34, 0], [0.34, 0.3]]} p={[0.64, 0.18, 0.1]} d={0.05} c="#4a3727" />
        <B p={[-0.78, 0.7, 0.04]} s={[0.025, 0.95, 0.025]} c="#3b3029" cast={false} r={[0, 0, 0.0]} />
        <B p={[0.8, 0.5, 0.04]} s={[0.025, 0.3, 0.025]} c="#3b3029" cast={false} r={[0, 0, 0.5]} />
      </group>
      {/* đoạn dây còn lại lủng lẳng từ cần xuống tới biển */}
      <B p={[0.0, 3.7, 1.9]} s={[0.025, 0.9, 0.025]} c="#3b3029" cast={false} r={[0, 0, -0.1]} />
      <B p={[1.5, 4.0, 1.9]} s={[0.025, 0.4, 0.025]} c="#3b3029" cast={false} r={[0, 0, 0.15]} />
      {/* cột đèn cong bên phải */}
      <group position={[4.9, 0, 0.6]} rotation={[0, 0, -0.07]}>
        <B p={[0, 0.25, 0]} s={[0.55, 0.5, 0.55]} c="#555a60" />
        <B p={[0, 3.0, 0]} s={[0.16, 5.5, 0.16]} c="#4d5258" r={[0, 0, 0.0]} />
        <group position={[0, 5.7, 0]} rotation={[0, 0, 0.55]}>
          <B p={[0, 0.5, 0]} s={[0.14, 1.1, 0.14]} c="#4d5258" />
          <B p={[-0.45, 1.05, 0]} s={[1.0, 0.11, 0.14]} c="#4d5258" r={[0, 0, -0.25]} />
          <B p={[-0.95, 1.0, 0]} s={[0.55, 0.12, 0.28]} c="#c9cdc6" cast={false} r={[0, 0, -0.25]} />
        </group>
      </group>
      {/* mảnh vỡ dưới chân + vài tảng rời */}
      <Vun seed={51} n={9} x={[-1.9, 2.8]} z={[0.9, 3.0]} big={0.7} nhon={3} />
      <B p={[-0.5 + r() * 0.1, 0.12, 1.6]} s={[1.3, 0.25, 0.7]} c={K.gio} r={[0.05, 0.4, 0.1]} />
    </group>
  );
};

const M = {
  be: '#c4bba8', beTren: '#d2c9b6', beLoi: '#7d7566', beToi: '#9a917f', beTo: '#867d6d',
  thep: '#66493b', thepToi: '#4b3329', cot: '#4a4f63', dat: '#8a8274',
  xe: '#8a3f2c', xeToi: '#64301f', xeBo: '#4a4a52', xeBoSang: '#6a6a73', kinh: '#2b2724', kinhVo: '#5a5249', muoi: '#352b27',
  lop: '#2d2b2c', mam: '#8f8a82', den: '#d6c49c', ao: '#6d7080',
};

/** đa giác đùn: plane 'xy' = hình nhìn từ bên (đùn theo z, giữa ở z=0); 'xz' = hình nhìn từ trên (đùn lên theo +y từ y=0, hình y thành -z). */
const Poly: React.FC<{pts: P2[]; t: number; c: string; p?: V3; r?: V3; plane?: 'xy' | 'xz'}> = ({pts, t, c, p = [0, 0, 0], r = [0, 0, 0], plane = 'xy'}) => {
  const g = useMemo(() => {
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), {depth: t, bevelEnabled: false});
    if (plane === 'xy') geo.translate(0, 0, -t / 2);
    return geo;
  }, [pts, t, plane]);
  return <group position={p} rotation={r}><mesh geometry={g} rotation={plane === 'xz' ? [-Math.PI / 2, 0, 0] : [0, 0, 0]} castShadow receiveShadow><meshLambertMaterial color={c} flatShading /></mesh></group>;
};
const tron = (r: number, n = 9, k = 0): P2[] => Array.from({length: n}, (_, i) => [Math.cos(((i + k) / n) * 6.283) * r, Math.sin(((i + k) / n) * 6.283) * r]);

/** thanh thép cong (cốt thép): hai đoạn, đoạn hai gập lên. */
const Thep: React.FC<{p: V3; l1?: number; l2?: number; rz?: number; bend?: number; ry?: number; d?: number; c?: string}> = ({p, l1 = 0.6, l2 = 0.5, rz = 0.2, bend = 0.9, ry = 0, d = 0.06, c = M.thep}) => (
  <group position={p} rotation={[0, ry, rz]}>
    <B p={[l1 / 2, 0, 0]} s={[l1, d, d]} c={c} cast={false} />
    <group position={[l1, 0, 0]} rotation={[0, 0, bend]}><B p={[l2 / 2, 0, 0]} s={[l2, d, d]} c={M.thepToi} cast={false} /></group>
  </group>
);

/* ============================ 1. XÁC XE LẬT CHÁY ============================ */
/** Thân xe đứng, +x là đầu xe: dáng cạnh đùn từ đa giác, kính, trụ, bánh dẹt có mâm, gầm lộ. Sau đó cả khối lật ngửa. */
const THAN: P2[] = [[-2.15, 0.42], [2.15, 0.42], [2.22, 0.8], [2.1, 0.98], [1.0, 1.05], [0.5, 1.55], [-0.62, 1.55], [-1.0, 1.05], [-1.9, 1.0], [-2.15, 0.9]];
const KINH_SAU: P2[] = [[-0.92, 1.1], [-0.6, 1.5], [-0.14, 1.5], [-0.14, 1.1]];
const KINH_TRUOC: P2[] = [[-0.04, 1.1], [-0.04, 1.5], [0.46, 1.5], [0.86, 1.1]];
const MANH_KINH: P2[] = [[0.1, 1.12], [0.22, 1.3], [0.16, 1.46], [0.38, 1.38], [0.46, 1.2], [0.3, 1.14]];
const MUOI_BEN: P2[] = [[1.0, 1.04], [2.08, 0.97], [2.2, 0.78], [1.7, 0.7], [1.5, 0.86], [1.2, 0.74], [0.9, 0.9]];

const Banh: React.FC<{x: number; side: 1 | -1}> = ({x, side}) => (
  <group position={[x, 0.42, side * 0.7]} rotation={[side * Math.PI / 2, 0, 0]}>
    <FacetLathe profile={[[0.24, 0], [0.38, 0.01], [0.42, 0.05], [0.42, 0.14], [0.38, 0.18], [0.24, 0.19]]} sides={11} color={M.lop} tones={[0.95, 1.2, 1.0, 0.9, 1.1]} contact={false} />
    <FacetLathe profile={[[0.27, 0.15], [0.27, 0.19], [0.14, 0.21], [0, 0.21]]} sides={9} color={M.mam} contact={false} />
    <FacetLathe profile={[[0.07, 0.21], [0.07, 0.24], [0, 0.24]]} sides={6} color={M.xeBoSang} contact={false} />
  </group>
);
const XeDung: React.FC = () => (
  <group>
    <Poly pts={THAN} t={1.7} c={M.xe} />
    {/* kính hai bên: ô sau còn nguyên, ô trước vỡ chỉ còn mảnh */}
    {([1, -1] as const).map((sd) => <group key={sd}>
      <Poly pts={KINH_SAU} t={0.02} c={M.kinh} p={[0, 0, sd * 0.861]} />
      <Poly pts={sd === 1 ? KINH_TRUOC : KINH_TRUOC} t={0.02} c={sd === 1 ? M.kinh : M.kinhVo} p={[0, 0, sd * 0.861]} />
      {sd === 1 && <Poly pts={MANH_KINH} t={0.02} c={M.kinhVo} p={[0, 0, 0.872]} />}
      {/* vòm bánh tối + vạch cửa + tay nắm */}
      {[-1.3, 1.3].map((x) => <Poly key={x} pts={tron(0.5, 10, 0.5)} t={0.02} c={M.kinh} p={[x, 0.42, sd * 0.861]} />)}
      <B p={[-0.09, 0.82, sd * 0.865]} s={[0.05, 0.62, 0.012]} c={M.xeToi} cast={false} />
      <B p={[0.3, 0.9, sd * 0.87]} s={[0.26, 0.04, 0.012]} c={M.xeBo} cast={false} />
      <B p={[0, 0.5, sd * 0.866]} s={[3.2, 0.04, 0.012]} c={M.xeToi} cast={false} />
    </group>)}
    {/* kính chắn gió và cửa sổ sau; một vệt nứt */}
    <B p={[0.75, 1.31, 0]} s={[0.68, 0.025, 1.42]} c={M.kinh} r={[0, 0, -0.75]} cast={false} />
    <B p={[0.76, 1.318, 0.2]} s={[0.5, 0.012, 0.05]} c={M.kinhVo} r={[0, 0.5, -0.75]} cast={false} />
    <B p={[-0.81, 1.3, 0]} s={[0.62, 0.025, 1.42]} c={M.kinh} r={[0, 0, 0.92]} cast={false} />
    {/* mui, mép cabin, vệt cháy xém trên nắp ca-pô và hai bên */}
    <B p={[-0.05, 1.56, 0]} s={[1.12, 0.03, 1.5]} c={M.xeToi} cast={false} />
    <B p={[1.55, 1.015, 0.05]} s={[1.0, 0.012, 1.2]} c={M.muoi} r={[0, 0, -0.06]} cast={false} />
    {([1, -1] as const).map((sd) => <Poly key={sd} pts={MUOI_BEN} t={0.02} c={M.muoi} p={[0, 0, sd * 0.868]} />)}
    {/* cản, đèn (một đèn vỡ), lưới */}
    <B p={[2.26, 0.56, 0]} s={[0.14, 0.2, 1.84]} c={M.xeBo} />
    <B p={[-2.2, 0.56, 0]} s={[0.12, 0.18, 1.8]} c={M.xeBo} />
    <B p={[2.26, 0.84, 0.58]} s={[0.05, 0.15, 0.36]} c={M.den} cast={false} />
    <B p={[2.26, 0.84, -0.58]} s={[0.05, 0.15, 0.2]} c={M.kinhVo} cast={false} />
    <B p={[2.26, 0.74, 0]} s={[0.04, 0.1, 0.5]} c={M.kinh} cast={false} />
    <B p={[-2.17, 0.86, 0.6]} s={[0.04, 0.14, 0.3]} c="#a8332a" cast={false} />
    <B p={[-2.17, 0.86, -0.6]} s={[0.04, 0.14, 0.3]} c="#a8332a" cast={false} />
    {/* gầm: sàn, gờ giữa, hai trục, ống xả, bình xăng, thanh rơi */}
    <B p={[0, 0.37, 0]} s={[4.0, 0.1, 1.5]} c={M.xeBo} />
    <B p={[0, 0.3, 0]} s={[3.2, 0.1, 0.36]} c={M.xeBoSang} />
    {[1.3, -1.3].map((x) => <B key={x} p={[x, 0.36, 0]} s={[0.12, 0.12, 1.6]} c={M.xeBoSang} />)}
    <B p={[0.1, 0.24, 0.45]} s={[2.8, 0.08, 0.08]} c="#5a4a42" />
    <B p={[-1.3, 0.24, 0.45]} s={[0.7, 0.2, 0.26]} c="#463a34" />
    <B p={[0.9, 0.26, -0.5]} s={[0.5, 0.2, 0.42]} c={M.xeBoSang} />
    {/* hai bánh bên gần máy còn đủ, bánh sau bên xa còn; bánh trước bên xa rụng, chỉ còn đầu trục */}
    <Banh x={1.3} side={-1} />
    <Banh x={-1.3} side={-1} />
    <Banh x={-1.3} side={1} />
  </group>
);
/** XE CON LẬT NGỬA, CHÁY XÉM. pos = chân; rotY nên ~ -0.5 để thấy hai mặt. */
export const XeLatChay2: React.FC<{pos?: V3; rotY?: number; s?: number}> = ({pos = [0, 0, 0], rotY = -0.5, s = 1}) => {
  const R = rnd(21);
  return (
    <group position={pos} rotation={[0, rotY, 0]} scale={s}>
      {/* khối xe lật, nghiêng, một mép mui chạm đất, mép kia gối lên tảng bê tông */}
      <group position={[0, 1.58, 0.0]} rotation={[Math.PI + 0.2, 0, 0]}><XeDung /></group>
      {/* vệt cháy trên đất, mảnh kính, vụn gạch */}
      <B p={[0, 0.006, 0.1]} s={[4.9, 0.012, 2.3]} c={M.muoi} cast={false} />
      <B p={[2.3, 0.05, 1.2]} s={[0.3, 0.1, 0.22]} r={[0, 0.5, 0]} c={M.kinhVo} />
      <B p={[-2.0, 0.04, 1.4]} s={[0.25, 0.08, 0.3]} r={[0, 1.1, 0]} c={M.kinh} />
      <Poly pts={[[0, 0], [0.7, 0.05], [0.9, 0.4], [0.35, 0.58], [-0.1, 0.35]]} t={0.8} c={M.beToi} p={[-3.0, 0, 1.1]} r={[0, 0.4 + R() * 0.2, 0]} />
      <Poly pts={[[0, 0], [0.45, 0.03], [0.55, 0.24], [0.12, 0.3]]} t={0.45} c={M.be} p={[2.5, 0, 1.0]} r={[0, 1.0, 0]} />
      <B p={[-2.7, 0.3, 0.3]} s={[0.12, 0.6, 0.12]} r={[0.2, 0, 0.1]} c={M.xeBo} />
      <B p={[-2.7, 0.62, 0.3]} s={[0.3, 0.07, 0.07]} r={[0.2, 0, 0.1]} c={M.xeBo} cast={false} />
    </group>
  );
};

/* ===================== 2. ĐỐNG BÊ TÔNG GÃY VÀ CỌC SẮT ===================== */
/** Tấm sàn lớn nhìn từ trên: mép vỡ một đầu có mảng nhọn và khía. Hai lớp: lõi tối dày, mặt sáng mỏng. */
const SAN_A: P2[] = [[0, -0.9], [3.5, -0.9], [3.95, -0.62], [3.58, -0.32], [4.35, -0.05], [3.72, 0.2], [4.0, 0.55], [3.45, 0.9], [0, 0.9]];
const SAN_B: P2[] = [[0, -0.8], [0.4, -0.8], [0.4, 0.8], [0, 0.8]];
const SAN_NHO: P2[] = [[0, -0.7], [1.6, -0.7], [2.0, -0.35], [1.55, 0.0], [2.05, 0.4], [1.5, 0.72], [0, 0.72]];
/** mảng bê tông gãy dựng đứng nhìn bên: đa giác nhọn, một sắc tối, lộ chiều dày */
const MANG_1: P2[] = [[0, 0], [1.1, 0], [1.25, 0.75], [0.72, 1.45], [0.38, 0.95], [0.1, 1.2]];
const MANG_2: P2[] = [[0, 0], [0.9, 0.05], [0.8, 0.65], [0.5, 0.45], [0.25, 0.85]];
const MANG_3: P2[] = [[0, 0], [0.6, 0], [0.7, 0.35], [0.2, 0.5]];
const VAI: P2[] = [[0, 0], [0.7, -0.08], [0.55, -0.45], [0.32, -0.72], [0.05, -0.4]];

export const DongBeTongCocSat: React.FC<{pos?: V3; rotY?: number; s?: number}> = ({pos = [0, 0, 0], rotY = -0.5, s = 1}) => (
  <group position={pos} rotation={[0, rotY, 0]} scale={s}>
    {/* gò gạch vụn dưới đầu gãy của tấm sàn */}
    <FacetLathe profile={[[1.5, 0], [1.3, 0.16], [0.8, 0.36], [0.3, 0.5], [0, 0.52]]} sides={7} wobble={0.14} seed={4} squash={0.7} color={M.beTo} tones={[0.9, 1, 1.1]} pos={[1.3, 0, 0.1]} />
    {/* tấm sàn chính: chân thấp nằm đất, đầu gãy gác lên gò. Hai lớp để lộ chiều dày. */}
    <group position={[-2.7, 0.0, 0.1]} rotation={[0, 0.1, 0.17]}>
      <Poly plane="xz" pts={SAN_A} t={0.18} c={M.beToi} p={[0, 0, 0]} />
      <Poly plane="xz" pts={SAN_A.map(([x, y]) => [x * 0.985, y * 0.94] as P2)} t={0.16} c={M.be} p={[0, 0.18, 0]} />
      <Poly plane="xz" pts={SAN_B} t={0.02} c={M.beLoi} p={[0.15, 0.345, 0]} />
      {/* thép cốt thò ra từ đầu gãy */}
      <Thep p={[4.0, 0.2, -0.45]} l1={0.5} l2={0.4} rz={0.5} bend={0.9} ry={0.3} />
      <Thep p={[3.7, 0.22, 0.05]} l1={0.7} l2={0.35} rz={0.1} bend={-0.9} ry={-0.2} />
      <Thep p={[3.55, 0.2, 0.6]} l1={0.45} l2={0.5} rz={0.8} bend={0.8} ry={-0.5} />
    </group>
    {/* mảnh sàn nhỏ thứ hai nằm chéo phía trước, ló ra khỏi gò */}
    <group position={[-1.2, 0.0, 1.5]} rotation={[0, -0.5, 0.06]}>
      <Poly plane="xz" pts={SAN_NHO} t={0.14} c={M.beToi} />
      <Poly plane="xz" pts={SAN_NHO.map(([x, y]) => [x * 0.98, y * 0.93] as P2)} t={0.12} c="#b9b09d" p={[0, 0.14, 0]} />
    </group>
    {/* ba mảng nhọn dựng đứng, một sắc tối, lộ chiều dày */}
    <Poly pts={MANG_1} t={0.55} c={M.beTo} p={[1.5, 0.0, -0.9]} r={[0, 0.7, 0.06]} />
    <Poly pts={MANG_2} t={0.4} c={M.beLoi} p={[2.7, 0.0, 0.5]} r={[0, -0.6, -0.1]} />
    <Poly pts={MANG_3} t={0.4} c={M.beToi} p={[0.5, 0.0, 1.9]} r={[0, 0.3, 0.2]} />
    {/* cột đèn gục nằm chéo trên sàn và đất */}
    <group position={[-3.4, 0.62, 0.3]} rotation={[0, 0.75, 0.16]}>
      <mesh position={[2.3, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.07, 0.09, 4.6, 7]} /><meshLambertMaterial color={M.cot} flatShading /></mesh>
      <B p={[4.6, 0.05, 0]} s={[0.5, 0.1, 0.1]} c={M.cot} />
    </group>
    {/* dấu vết đời sống: mảnh vải rách vắt lên mép sàn, xô thiếc bẹp trên gò */}
    <Poly pts={VAI} t={0.02} c={M.ao} p={[0.0, 0.66, 1.1]} r={[0.3, -0.5, 0.3]} />
    <FacetLathe profile={[[0.1, 0], [0.16, 0.02], [0.18, 0.3], [0.2, 0.32], [0.1, 0.3]]} sides={8} color="#6b7078" pos={[0.6, 0.5, -0.1]} contact={false} />
    {/* gạch, mảnh vụn rải quanh chân */}
    {[[3.4, 1.4, 0.2, 0.15], [-3.3, -0.5, 0.3, 0.1], [0.4, 2.3, 0.18, 0.12], [-1.7, -1.2, 0.22, 0.11], [2.2, -1.8, 0.2, 0.12]].map(([x, z, a, h], i) =>
      <B key={i} p={[x, h / 2, z]} s={[a + 0.1, h, a]} r={[0, i * 1.1, 0.12]} c={i % 2 ? '#9b5a45' : M.beTo} />)}
  </group>
);
