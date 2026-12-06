import React, {useMemo} from 'react';
import * as THREE from 'three';
import {FacetLathe} from './look';
import {B} from './kit';
import {rnd} from './depth';

/** KIT ĐỒ 1 của bối cảnh tau-asgard (tập kyhuyen-1, 04/12/2026). Ba món KHỐI dựng hoàn toàn bằng code (B + đa giác đùn), theo tranh chung/gen/kyhuyen-1-tau-asgard-canh.png:
 *   1. CuaSoVuTru     (tường thép xanh đen có ô cửa vòm nhọn, khung vàng đồng hai lớp, nan hoa văn, vũ trụ có sao và cạnh hành tinh, bậu, vá hàn, vết cháy)
 *   2. VomGanTran     (một đoạn mái vòm nhọn ba gân vàng đồng, mái thép giữa các gân, mặt đá chốt, chân vòm, dầm gãy rủ xuống)
 *   3. CotVangDong    (cột vuông chân bậc, thân có khung nổi và các vạch chữ V khắc, đầu cột bậc, vết cháy, mẻ góc, mảnh rơi)
 *  Không ảnh gen, không KhoiDun/KhoiTien/Pic2D/Sprite, không gradient: mỗi mảng MỘT màu phẳng; mặt sáng tối do đèn. Đơn vị mét. */
type V3 = [number, number, number];
type P2 = [number, number];

const K = {
  tuong: ['#4d5c7a', '#52617f', '#485673', '#586885', '#4f5e7b'], tuongToi: '#39455e', dinh: '#7384a4', tuongSau: '#3c4862',
  vang: '#a58b50', vangSang: '#c0a45c', vangToi: '#7a6232', vangRat: '#5c4a26',
  dong: '#9b6b3a', dongSang: '#b8824a', dongToi: '#74502c', dongRat: '#523620',
  vuTru: '#0b1020', sao: '#f0e0c8', chay: '#2c2a30', thep: '#6a768c', thepToi: '#46506a',
};

/** kho:ok đa giác đùn là mảng nhọn/vòm/vỡ của khối dựng; kho không có hàm này. Đa giác đùn trong mặt xy, dày d (tâm ở z). */
const Da: React.FC<{pts: P2[]; z?: number; d: number; c: string; cast?: boolean; p?: V3; r?: V3}> = ({pts, z = 0, d, c, cast = true, p, r}) => {   // kho:ok mảng nhọn/vòm của khối dựng
  const g = useMemo(() => {
    const sh = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
    const gg = new THREE.ExtrudeGeometry(sh, {depth: d, bevelEnabled: false}); gg.translate(0, 0, -d / 2); return gg;
  }, [JSON.stringify(pts), d]);
  return <mesh geometry={g} position={p ?? [0, 0, z]} rotation={r} castShadow={cast} receiveShadow><meshLambertMaterial color={c} /></mesh>;
};
/** như Da nhưng có lỗ (cho tường có ô cửa) */
const DaLo: React.FC<{pts: P2[]; lo: P2[]; d: number; c: string; z?: number}> = ({pts, lo, d, c, z = 0}) => {   // kho:ok tường có lỗ vòm của khối dựng
  const g = useMemo(() => {
    const sh = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
    const pa = new THREE.Path(); lo.forEach(([x, y], i) => (i ? pa.lineTo(x, y) : pa.moveTo(x, y))); sh.holes.push(pa);
    const gg = new THREE.ExtrudeGeometry(sh, {depth: d, bevelEnabled: false}); gg.translate(0, 0, -d / 2); return gg;
  }, [JSON.stringify(pts), JSON.stringify(lo), d]);
  return <mesh geometry={g} position={[0, 0, z]} castShadow receiveShadow><meshLambertMaterial color={c} /></mesh>;
};

/** nửa vòm NHỌN đều (hai cung bán kính 2R): từ (cx-R, bot) lên (cx-R, y0), qua đỉnh y0+√3·R, xuống (cx+R, bot) */
const arch = (cx: number, y0: number, R: number, bot = 0, n = 14): P2[] => {
  const m: P2[] = [[cx - R, bot], [cx - R, y0]];
  for (let i = 1; i <= n; i++) { const t = Math.PI - (i / n) * (Math.PI / 3); m.push([cx + R + 2 * R * Math.cos(t), y0 + 2 * R * Math.sin(t)]); }
  for (let i = 1; i <= n; i++) { const t = Math.PI / 3 - (i / n) * (Math.PI / 3); m.push([cx - R + 2 * R * Math.cos(t), y0 + 2 * R * Math.sin(t)]); }
  m.push([cx + R, bot]); return m;
};
/** vành vòm nhọn: giữa vòm bán kính R và R+w, hai chân kéo xuống bot */
const ring = (cx: number, y0: number, R: number, w: number, bot = 0, n = 14): P2[] => {
  const o = arch(cx, y0, R + w, bot, n), i = arch(cx, y0, R, bot, n);
  return [...o, ...i.reverse()];
};
const dia = (w: number, h: number): P2[] => [[0, h], [w, 0], [0, -h], [-w, 0]];
/** cắt đa giác lồi bằng đa giác lồi (Sutherland–Hodgman), để vẽ cạnh hành tinh gọn trong ô cửa */
const cat = (sub: P2[], clip: P2[]): P2[] => {
  let area = 0; clip.forEach(([x, y], i) => { const [a, b] = clip[(i + 1) % clip.length]; area += x * b - a * y; });
  const sg = area > 0 ? 1 : -1; let out = sub;
  for (let i = 0; i < clip.length; i++) {
    const A = clip[i], Bp = clip[(i + 1) % clip.length], inp = out; out = [];
    const side = (p: P2) => sg * ((Bp[0] - A[0]) * (p[1] - A[1]) - (Bp[1] - A[1]) * (p[0] - A[0]));
    inp.forEach((p, j) => {
      const q = inp[(j + 1) % inp.length], sp = side(p), sq = side(q);
      if (sp >= 0) out.push(p);
      if ((sp >= 0) !== (sq >= 0)) { const t = sp / (sp - sq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
    });
    if (!out.length) break;
  }
  return out;
};
const dia2 = (cx: number, cy: number, r: number, n = 40): P2[] => Array.from({length: n}, (_, i) => [cx + Math.cos((i / n) * 6.2832) * r, cy + Math.sin((i / n) * 6.2832) * r] as P2);

/* ================= 1. CỬA SỔ LỚN NHÌN RA VŨ TRỤ ================= */
const WX = 3.8, WH = 7.0, Y0 = 3.0, R0 = 1.1, SILL = 0.95;
/** `tuong`: bật thì dựng cả mảng tường thép khoét lỗ, tấm thép chồng, vá hàn, vết cháy, chân tường; mặc định tắt: chỉ còn ô cửa (vũ trụ, hành tinh, sao, khung vàng đồng, nan, bậu). */
export const CuaSoVuTru: React.FC<{pos?: V3; rotY?: number; tuong?: boolean}> = ({pos = [0, 0, 0], rotY = 0.5, tuong = false}) => {
  const r = rnd(7), out: React.ReactNode[] = []; let k = 0;
  const hole = arch(0, Y0, R0, SILL);
  /* tấm thép chồng trên mặt tường hai bên: mỗi ô một tông, khe tối, đinh tán; ô cao thấp KHÔNG đều */
  for (const sgn of [-1, 1]) {
    let y = 0.35; const xs = sgn < 0 ? [-WX + 0.15, -2.65, -1.8] : [1.8, 2.75, WX - 0.15];
    for (let c = 0; c < 2; c++) {
      y = 0.35 + (c ? r() * 0.3 : 0);
      while (y < WH - 0.8) {
        const ph = 1.0 + r() * 1.2, hh = Math.min(ph, WH - 0.5 - y), w = xs[c + 1] - xs[c] - 0.06, cx = (xs[c] + xs[c + 1]) / 2;
        out.push(<B key={k++} p={[cx, y + hh / 2, 0.19]} s={[w, hh - 0.07, 0.04]} c={K.tuong[Math.floor(r() * 5)]} cast={false} />);
        for (const [dx, dy] of [[0.14, 0.14], [w - 0.14, 0.14], [0.14, hh - 0.2], [w - 0.14, hh - 0.2]]) out.push(<B key={k++} p={[cx - w / 2 + dx, y + dy, 0.225]} s={[0.06, 0.06, 0.03]} c={K.dinh} cast={false} />);
        y += ph;
      }
    }
  }
  /* dải dưới ô cửa (dưới bậu) */
  out.push(<B key={k++} p={[0, 0.5, 0.19]} s={[3.2, 0.9, 0.04]} c={K.tuong[1]} cast={false} />);
  out.push(<B key={k++} p={[0, 0.5, 0.215]} s={[2.8, 0.05, 0.03]} c={K.tuongToi} cast={false} />);
  const Rf = R0 + 0.12, Ro = R0 + 0.42;
  /* vũ trụ: tấm đen xanh sau ô cửa, sao, cạnh hành tinh cắt gọn trong ô */
  const stars: [number, number, number][] = [[-0.55, 4.55, 0.1], [0.5, 4.2, 0.07], [-0.35, 3.1, 0.06], [0.2, 3.7, 0.12], [-0.7, 1.9, 0.05], [0.65, 2.9, 0.06], [-0.2, 1.6, 0.07]];
  const pl = [[0.9, 0.85, 2.0, '#2c4a8c'], [0.9, 0.85, 1.9, '#6aa0dc'], [0.9, 0.85, 1.83, '#7fae6a'], [0.9, 0.85, 1.74, '#3f6db0'], [1.0, 0.55, 1.3, '#dfe8ee']] as [number, number, number, string][];
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {tuong && <>
      <DaLo pts={[[-WX, 0], [WX, 0], [WX, WH], [-WX, WH]]} lo={hole} d={0.36} c={K.tuongSau} />
      {out}
      </>}
      {/* vũ trụ phía sau */}
      <Da pts={hole} d={0.04} z={-0.12} c={K.vuTru} />
      {pl.map(([cx, cy, rr, c], i) => <Da key={i} pts={cat(dia2(cx, cy, rr), hole)} d={0.02} z={-0.09 + i * 0.012} c={c} />)}
      {stars.map(([x, y, s], i) => <Da key={i} pts={dia(s * 0.45, s * 1.5)} d={0.02} z={-0.06} p={[x, y, -0.06]} c={K.sao} />)}
      {stars.map(([x, y, s], i) => <Da key={'b' + i} pts={dia(s * 1.5, s * 0.45)} d={0.02} p={[x, y, -0.059]} c={K.sao} />)}
      {/* khung vàng đồng hai lớp: vành trong, vành ngoài, mỗi lớp một độ nhô */}
      <Da pts={ring(0, Y0, R0, 0.12, SILL)} d={0.26} z={0.22} c={K.vangToi} />
      <Da pts={ring(0, Y0, Rf, 0.1, SILL)} d={0.2} z={0.26} c={K.vang} />
      <Da pts={ring(0, Y0, Ro - 0.14, 0.4, SILL - 0.1)} d={0.12} z={0.24} c={K.vangSang} />
      <Da pts={ring(0, Y0, Ro - 0.02, 0.1, SILL - 0.1)} d={0.16} z={0.3} c={K.vangToi} />
      {/* các hình thoi khắc dọc vành ngoài, cách nhau hơi khác */}
      {Array.from({length: 12}, (_, i) => {
        const side = i < 6 ? 0 : 1, f = ((i % 6) + 0.5 + (r() - 0.5) * 0.5) / 6, Rs = R0 + 0.58;
        const t = side === 0 ? Math.PI - f * (Math.PI / 3) : Math.PI / 3 - f * (Math.PI / 3);
        const cx = side === 0 ? Rs : -Rs;
        return <Da key={i} pts={dia(0.055 + r() * 0.02, 0.12 + r() * 0.03)} d={0.04} p={[cx + 2 * Rs * Math.cos(t), Y0 + 2 * Rs * Math.sin(t), 0.33]} r={[0, 0, t]} c={K.vangRat} />;
      })}
      {/* nan: trụ giữa, vòm nhỏ giữa, hai nan chéo, hai nan đứng chân vòm nhỏ */}
      <B p={[0, (SILL + Y0 + 1.85) / 2, 0.2]} s={[0.1, Y0 + 1.85 - SILL, 0.12]} c={K.vang} />
      <Da pts={ring(0, Y0 - 0.1, 0.55, 0.09, SILL)} d={0.12} z={0.2} c={K.vang} />
      {[-1, 1].map((s) => <B key={s} p={[s * 0.4, Y0 + 1.55, 0.2]} s={[0.07, 1.2, 0.1]} c={K.vang} r={[0, 0, s * 0.52]} />)}
      {[-1, 1].map((s) => <B key={'v' + s} p={[s * 0.88, Y0 + 0.55, 0.2]} s={[0.07, 1.2, 0.1]} c={K.vang} r={[0, 0, s * -0.12]} />)}
      {/* bậu cửa: tấm thép nhô và gờ vàng đồng */}
      <B p={[0, SILL - 0.08, 0.38]} s={[2 * (Ro + 0.02), 0.16, 0.5]} c={K.thepToi} />
      <B p={[0, SILL + 0.02, 0.42]} s={[2 * R0 + 0.3, 0.06, 0.4]} c={K.vang} cast={false} />
      {tuong && <>
      <B p={[0, 0.14, 0.32]} s={[WX * 2 + 0.1, 0.28, 0.4]} c="#2f3a52" />
      {/* vá hàn lệch tông, đinh tán, và vết cháy bốc lên từ gờ phải */}
      <B p={[-2.9, 2.2, 0.235]} s={[0.9, 0.7, 0.04]} c="#6a6f7e" r={[0, 0, 0.04]} cast={false} />
      {[[-3.25, 1.95], [-2.55, 1.95], [-3.25, 2.45], [-2.55, 2.45]].map(([x, y], i) => <B key={i} p={[x, y, 0.26]} s={[0.06, 0.06, 0.03]} c={K.dinh} cast={false} />)}
      <Da pts={[[0, 0], [0.45, 0.2], [0.35, 1.1], [0.6, 2.2], [0.2, 2.9], [-0.2, 1.6], [-0.4, 0.5]]} d={0.02} p={[2.55, 1.2, 0.205]} c={K.chay} />
      {/* chân tường: bậc và vụn */}
      <B p={[0, 0.07, 0.62]} s={[WX * 2 - 0.4, 0.14, 0.6]} c={K.vangToi} />
      <B p={[-2.7, 0.1, 1.1]} s={[0.6, 0.2, 0.4]} c={K.thepToi} r={[0, 0.5, 0.05]} />
      <B p={[3.2, 0.1, 0.85]} s={[0.5, 0.15, 0.3]} c={K.vangToi} r={[0, -0.4, 0.1]} />
      </>}
    </group>
  );
};

/* ================= 3. CỘT VÀNG ĐỒNG KHẮC HOA VĂN ================= */
const CW = 1.0, CH = 6.2;
const chevron = (w: number, h: number, t: number): P2[] => [[-w, 0], [0, -h], [w, 0], [w, -t], [0, -h - t], [-w, -t]];
/** một mặt cột (nhìn từ ngoài vào, mặt ở z = CW/2): khung nổi, rãnh đứng và các vạch chữ V khắc, cao thấp hơi khác nhau */
const MatCot: React.FC<{seed: number}> = ({seed}) => {
  const r = rnd(seed), z = CW / 2, ys = [4.55, 3.55, 2.5 + r() * 0.15];
  return <group>
    <B p={[0, 3.05, z + 0.02]} s={[0.78, 4.4, 0.05]} c={K.dongSang} cast={false} />
    <B p={[0, 3.05, z + 0.05]} s={[0.6, 4.1, 0.04]} c={K.dong} cast={false} />
    {[-0.17, 0.17].map((x) => <B key={x} p={[x, 3.7, z + 0.08]} s={[0.05, 2.2, 0.03]} c={K.dongToi} cast={false} />)}
    {ys.map((y, i) => <React.Fragment key={i}>
      <Da pts={chevron(0.27 - i * 0.02, 0.2 + r() * 0.04, 0.09)} d={0.04} p={[0, y, z + 0.1]} c={K.dongToi} />
      <Da pts={chevron(0.17, 0.12, 0.05)} d={0.04} p={[0, y - 0.3, z + 0.1]} c={K.dongRat} />
    </React.Fragment>)}
    <Da pts={dia(0.14, 0.26)} d={0.04} p={[0, 5.15, z + 0.1]} c={K.dongToi} />
    <Da pts={dia(0.07, 0.13)} d={0.04} p={[0, 5.15, z + 0.12]} c={K.vangToi} />
    <B p={[0, 1.15, z + 0.06]} s={[0.5, 0.06, 0.03]} c={K.dongToi} cast={false} />
    <B p={[0, 1.4, z + 0.06]} s={[0.34, 0.06, 0.03]} c={K.dongToi} cast={false} />
  </group>;
};
export const CotVangDong: React.FC<{pos?: V3; rotY?: number}> = ({pos = [0, 0, 0], rotY = 0.5}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    {/* chân bậc */}
    <B p={[0, 0.13, 0]} s={[1.56, 0.26, 1.56]} c={K.dongToi} />
    <B p={[0, 0.44, 0]} s={[1.3, 0.36, 1.3]} c={K.dong} />
    <B p={[0, 0.7, 0]} s={[1.14, 0.16, 1.14]} c={K.dongSang} cast={false} />
    {/* thân */}
    <B p={[0, 3.2, 0]} s={[CW, 4.9, CW]} c={K.dong} />
    {[0, 1, 2, 3].map((i) => <group key={i} rotation={[0, (i * Math.PI) / 2, 0]}><MatCot seed={5 + i * 3} /></group>)}
    {/* gờ cổ cột */}
    <B p={[0, 5.72, 0]} s={[1.12, 0.14, 1.12]} c={K.dongSang} cast={false} />
    <B p={[0, 5.58, 0]} s={[1.08, 0.1, 1.08]} c={K.dongRat} cast={false} />
    {/* đầu cột bậc */}
    <B p={[0, 5.92, 0]} s={[1.3, 0.3, 1.3]} c={K.dong} />
    <B p={[0, 6.2, 0]} s={[1.56, 0.26, 1.56]} c={K.dongToi} />
    <B p={[0, 6.38, 0]} s={[1.3, 0.1, 1.3]} c={K.dongSang} cast={false} />
    {/* dấu vết đời sống: vết cháy ở chân, mẻ góc đầu cột, mảnh rơi dưới chân, dây điện rủ */}
    <Da pts={[[0, 0], [0.34, 0.1], [0.28, 0.5], [0.06, 0.78], [-0.26, 0.4]]} d={0.02} p={[0.1, 0.8, 0.535]} c={K.chay} />
    <B p={[0.74, 6.28, 0.74]} s={[0.34, 0.32, 0.34]} c={K.dongRat} r={[0.2, 0.5, 0.3]} />
    <B p={[1.3, 0.1, 0.9]} s={[0.46, 0.2, 0.34]} c={K.dongToi} r={[0, 0.5, 0.1]} />
    <B p={[1.0, 0.07, 1.3]} s={[0.3, 0.14, 0.22]} c={K.dongRat} r={[0.1, -0.5, 0]} />
    {Array.from({length: 5}, (_, n) => <B key={n} p={[-0.3 + 0.03 * n, 5.3 - n * 0.2, 0.62]} s={[0.04, 0.22, 0.04]} c={K.thepToi} r={[0.2, 0, n % 2 ? 0.5 : -0.3]} cast={false} />)}
  </group>
);
const C = {
  thep: '#4d5d73', thepSang: '#60728a', thepToi: '#36445a', thepDam: '#232d3d', loi: '#171e2b', chay: '#2a3342',
  dong: '#a07f45', dongSang: '#bb9a5c', dongToi: '#76592c', ham: '#8793a3', hamToi: '#68768a',
  hoPhach: '#f0a23a', xanhMan: '#4a86cc', manToi: '#121823', co: '#7a2a3b', day: '#1c212b', sanh: '#8a9099',
};

/** đa giác đùn dày t, đỉnh theo mặt phẳng XY, đùn quanh z=0; holes: các đường lỗ. */
const Poly: React.FC<{pts: [number, number][]; t?: number; c: string; pos?: V3; rot?: V3; holes?: [number, number][][]; cast?: boolean}> = ({pts, t = 0.04, c, pos = [0, 0, 0], rot = [0, 0, 0], holes = [], cast = true}) => {
  const geo = React.useMemo(() => {
    const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
    holes.forEach((h) => sh.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y)))));
    const g = new THREE.ExtrudeGeometry(sh, {depth: t, bevelEnabled: false});
    g.translate(0, 0, -t / 2);
    return g;
  }, [JSON.stringify(pts), JSON.stringify(holes), t]);
  return <mesh geometry={geo} position={pos} rotation={rot} castShadow={cast} receiveShadow><meshLambertMaterial color={c} flatShading side={THREE.DoubleSide} /></mesh>;
};
/** dầm chữ I gãy khúc, xoắn dần quanh trục dọc: mỗi đoạn xoay thêm một góc. cable: dây tròn mảnh không xoắn. */
const Beam: React.FC<{pts: V3[]; tw?: number; w?: number; c: string; c2?: string; cable?: boolean}> = ({pts, tw = 0, w = 0.1, c, c2, cable = false}) => (
  <group>
    {pts.slice(0, -1).map((a, i) => {
      const b = pts[i + 1];
      const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const L = d.length();
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), d.clone().normalize());
      const t = tw * (i + 0.5) / (pts.length - 1);
      return (
        <group key={i} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q}>
          {cable ? <B p={[0, 0, 0]} s={[L + 0.01, w, w]} c={c} cast={false} /> : (
            <group rotation={[t, 0, 0]}>
              <B p={[0, 0, 0]} s={[L + 0.012, w * 1.2, 0.028]} c={c} />
              <B p={[0, w * 0.6, 0]} s={[L + 0.012, 0.028, w]} c={c2 ?? c} />
              <B p={[0, -w * 0.6, 0]} s={[L + 0.012, 0.028, w]} c={c2 ?? c} />
            </group>
          )}
        </group>
      );
    })}
  </group>
);
const around = (pts: [number, number][], k: number, cx: number, cy: number): [number, number][] => pts.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]);

// ------------------------------------------------------------------ 1. MẢNG TƯỜNG SẬP VỚI DẦM XOẮN
/** Mảng tường thép dày 20 cm, đỉnh gãy bậc thang (trái cao, phải sập), lỗ vỡ giữa mép nhọn không vuông, đùn từ đa giác có lỗ; trong lỗ thấy lớp
 *  tường sau tối và hai dầm chữ I xoắn: một dầm kẹt ngang lỗ, một dầm thò ra, võng xuống sàn. Vành cháy sẫm quanh lỗ, đường nối tấm và đinh tán không đều
 *  (thiếu một đinh), chân tường ốp đồng, mảng tường rơi nằm sàn, một mảnh cờ đỏ vướng dầm, một cờ lê rơi, dây điện thòng. */
export const TaTuongSap: React.FC<{pos?: V3; rotY?: number; seed?: number}> = /* kho:ok tường thép đinh tán sập lộ dầm xoắn; kho chỉ có tường vỡ ngoài trời */ ({pos = [0, 0, 0], rotY = 0, seed = 7}) => {
  const r = rnd(seed);
  const outer: [number, number][] = [[-1.3, 0], [1.3, 0], [1.3, 1.55], [1.12, 1.78], [0.98, 1.6], [0.74, 1.9], [0.5, 1.72], [0.3, 2.12], [-0.1, 2.2], [-1.3, 2.2]];
  const hole: [number, number][] = [[-0.55, 0.55], [-0.35, 0.44], [-0.1, 0.6], [0.2, 0.42], [0.5, 0.62], [0.42, 0.95], [0.62, 1.2], [0.36, 1.5], [0.1, 1.34], [-0.15, 1.62], [-0.45, 1.4], [-0.4, 1.05], [-0.62, 0.86]];
  const scorch = around(hole, 1.28, -0.05, 1.0);
  const rivets: React.ReactNode[] = [];
  const xs = [-1.2, -1.04, -0.9, -0.76, 0.78, 0.92, 1.06, 1.2];
  xs.forEach((x, i) => {
    if (i === 5) return;   // thiếu một đinh
    rivets.push(<B key={`rh${i}`} p={[x + (r() - 0.5) * 0.01, 0.9 + (r() - 0.5) * 0.008, 0.108]} s={[0.026, 0.026, 0.02]} c={C.thepSang} cast={false} />);
    rivets.push(<B key={`rt${i}`} p={[x, 1.78 + (r() - 0.5) * 0.01, 0.108]} s={[0.026, 0.026, 0.02]} c={C.thepSang} cast={false} />);
  });
  [0.1, 0.34, 0.58, 0.8, 1.02, 1.24, 1.46].forEach((y, i) => {
    if (y > 0.4 && y < 1.5) { /* gần lỗ: chỉ đinh phía ngoài */ }
    rivets.push(<B key={`rv${i}`} p={[-0.95 + (r() - 0.5) * 0.01, y, 0.108]} s={[0.026, 0.026, 0.02]} c={C.thepSang} cast={false} />);
    if (i !== 3) rivets.push(<B key={`rw${i}`} p={[0.95 + (r() - 0.5) * 0.01, y, 0.108]} s={[0.026, 0.026, 0.02]} c={C.thepSang} cast={false} />);
  });
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* tấm tường dày có lỗ vỡ */}
      <Poly pts={outer} holes={[hole]} t={0.2} c={C.thep} pos={[0, 0, 0]} />
      {/* lớp tường sau tối, lùi sâu để lộ chiều dày mép lỗ */}
      <Poly pts={around(hole, 1.06, -0.05, 1.0)} t={0.06} c={C.loi} pos={[0, 0, -0.17]} />
      <Poly pts={around(hole, 0.8, -0.05, 1.0)} t={0.05} c={C.thepDam} pos={[0.06, -0.02, -0.12]} />
      {/* vành cháy sẫm quanh lỗ */}
      <Poly pts={scorch} holes={[hole]} t={0.012} c={C.chay} pos={[0, 0, 0.106]} />
      {/* đường nối tấm (chỉ ngoài vùng lỗ) */}
      <B p={[-0.95, 1.1, 0.104]} s={[0.022, 2.2, 0.012]} c={C.thepToi} cast={false} />
      <B p={[0.95, 0.78, 0.104]} s={[0.022, 1.56, 0.012]} c={C.thepToi} cast={false} />
      <B p={[-1.12, 0.9, 0.104]} s={[0.36, 0.022, 0.012]} c={C.thepToi} cast={false} />
      <B p={[1.12, 0.9, 0.104]} s={[0.36, 0.022, 0.012]} c={C.thepToi} cast={false} />
      <B p={[1.12, 1.78 - 0.1, 0.104]} s={[0.36, 0.022, 0.012]} c={C.thepToi} cast={false} />
      {rivets}
      {/* chân tường ốp đồng */}
      <B p={[0, 0.07, 0.15]} s={[2.64, 0.14, 0.12]} c={C.dong} />
      <B p={[0, 0.145, 0.15]} s={[2.64, 0.016, 0.125]} c={C.dongSang} cast={false} />
      <B p={[-0.2, 0.07, 0.213]} s={[0.5, 0.05, 0.006]} c={C.dongToi} cast={false} />
      {/* dầm kẹt ngang lỗ, xoắn */}
      <Beam pts={[[-0.72, 0.38, -0.02], [-0.42, 0.7, 0.0], [-0.12, 0.95, -0.03], [0.18, 1.12, 0.0], [0.5, 1.46, -0.02], [0.72, 1.62, -0.02]]} tw={2.4} w={0.1} c={C.ham} c2={C.hamToi} />
      {/* dầm thò ra khỏi lỗ, võng xuống sàn, xoắn mạnh */}
      <Beam pts={[[0.0, 0.72, 0.0], [0.2, 0.82, 0.22], [0.42, 0.7, 0.42], [0.66, 0.42, 0.6], [0.86, 0.17, 0.72], [1.04, 0.06, 0.8]]} tw={3.3} w={0.11} c={C.dongSang} c2={C.dong} />
      {/* dầm ngắn gãy, chĩa lên mép trái lỗ */}
      <Beam pts={[[-0.5, 1.36, 0.0], [-0.34, 1.62, 0.06], [-0.26, 1.88, 0.12]]} tw={1.6} w={0.08} c={C.thepSang} c2={C.thep} />
      {/* mảnh cờ đỏ vướng dầm */}
      <Poly pts={[[0, 0], [0.22, -0.04], [0.2, -0.2], [0.1, -0.15], [0.03, -0.3], [-0.02, -0.12]]} t={0.012} c={C.co} pos={[0.5, 0.74, 0.62]} rot={[0.3, 0.7, 0.1]} />
      {/* dây điện thòng khỏi mép lỗ */}
      <Beam pts={[[-0.3, 0.46, 0.12], [-0.28, 0.3, 0.24], [-0.4, 0.14, 0.36], [-0.52, 0.02, 0.5]]} w={0.02} c={C.day} cable />
      <Beam pts={[[0.2, 0.43, 0.12], [0.3, 0.3, 0.2], [0.26, 0.15, 0.3], [0.34, 0.015, 0.42]]} w={0.016} c={C.hoPhach} cable />
      {/* mảng tường rơi nằm sàn */}
      <Poly pts={[[0, 0], [0.62, -0.1], [0.84, 0.2], [0.58, 0.52], [0.12, 0.44], [-0.08, 0.22]]} t={0.09} c={C.thepSang} pos={[-1.0, 0.045, 0.85]} rot={[-Math.PI / 2, 0, 0.4]} />
      <Poly pts={[[0, 0], [0.3, -0.05], [0.36, 0.2], [0.08, 0.26]]} t={0.06} c={C.thep} pos={[0.1, 0.03, 1.15]} rot={[-Math.PI / 2, 0, -0.5]} />
      <Poly pts={[[0, 0], [0.16, 0.02], [0.1, 0.14]]} t={0.04} c={C.thepToi} pos={[-0.5, 0.02, 1.25]} rot={[-Math.PI / 2, 0, 1.1]} />
      {/* cờ lê rơi (dấu vết đời sống) */}
      <group position={[0.3, 0.012, 1.45]} rotation={[0, 0.6, 0]}>
        <B p={[0, 0, 0]} s={[0.3, 0.02, 0.04]} c={C.dongSang} />
        <B p={[-0.17, 0, 0.0]} s={[0.07, 0.02, 0.09]} c={C.dongSang} />
        <B p={[0.17, 0, 0.0]} s={[0.06, 0.02, 0.07]} c={C.dong} />
      </group>
    </group>
  );
};

// ------------------------------------------------------------------ 2. BÀN ĐIỀU KHIỂN HỎNG CÓ ĐÈN HỔ PHÁCH
/** Bàn điều khiển mặt nghiêng: thân đùn từ sườn đa giác, nửa phải vỡ thấp mép nhọn lộ ruột và dây, nửa trái còn nguyên mặt nghiêng có màn tối
 *  với vài dòng chữ hổ phách (thiếu một dòng), màn xanh nứt, hàng nút (một nút chết), núm, công tắc, đèn hổ phách nhô chính giữa. Nắp bảo trì dưới
 *  bản lề gãy treo hở, khe thông gió dài ngắn khác nhau, vệt cháy trên mặt, dây thòng xuống sàn, viền đồng ở mép trước. */
export const TaBanDieuKhien: React.FC<{pos?: V3; rotY?: number; seed?: number}> = /* kho:ok bàn điều khiển tàu mặt nghiêng vỡ nửa; kho chưa có */ ({pos = [0, 0, 0], rotY = 0, seed = 11}) => {
  const r = rnd(seed), TH = 0.5;   // TH: góc mặt nghiêng, atan(0.33 / 0.6) ≈ 0.50
  const body = (W: number, prof: [number, number][], cx: number, c: string, key: string) => <Poly key={key} pts={prof} t={W} c={c} pos={[cx, 0, 0]} rot={[0, Math.PI / 2, 0]} />;
  const left: [number, number][] = [[-0.3, 0.12], [0.3, 0.12], [0.3, 0.95], [-0.3, 0.62]];
  const right: [number, number][] = [[-0.3, 0.12], [0.3, 0.12], [0.3, 0.74], [0.14, 0.64], [0.02, 0.77], [-0.12, 0.58], [-0.3, 0.5]];
  const dots = [-0.28, -0.2, -0.13, -0.04, 0.04];
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* chân đế tối chạm đất */}
      <B p={[0, 0.06, 0]} s={[1.36, 0.12, 0.66]} c={C.thepDam} />
      {body(0.8, left, -0.25, C.ham, 'l')}
      {body(0.5, right, 0.4, C.hamToi, 'r')}
      {/* lộ ruột ở mặt cắt bên trái nửa vỡ */}
      <B p={[0.152, 0.78, 0.02]} s={[0.012, 0.08, 0.2]} c={C.manToi} cast={false} />
      <B p={[0.152, 0.72, -0.1]} s={[0.012, 0.05, 0.1]} c={C.xanhMan} cast={false} />
      <B p={[0.152, 0.86, 0.1]} s={[0.012, 0.06, 0.07]} c={C.hoPhach} cast={false} />
      <B p={[0.152, 0.88, -0.14]} s={[0.012, 0.14, 0.03]} c={C.dong} cast={false} />
      {/* mặt nghiêng nửa trái */}
      <group position={[-0.25, 0.785, 0]} rotation={[TH, 0, 0]}>
        {/* tấm mặt nhô */}
        <B p={[0, 0.006, 0]} s={[0.76, 0.014, 0.66]} c={C.hamToi} cast={false} />
        {/* màn tối với dòng hổ phách */}
        <B p={[-0.2, 0.02, -0.12]} s={[0.34, 0.02, 0.22]} c={C.manToi} />
        <B p={[-0.26, 0.032, -0.2]} s={[0.2, 0.006, 0.014]} c={C.hoPhach} cast={false} />
        <B p={[-0.22, 0.032, -0.16]} s={[0.26, 0.006, 0.014]} c={C.hoPhach} cast={false} />
        <B p={[-0.28, 0.032, -0.08]} s={[0.12, 0.006, 0.014]} c={C.hoPhach} cast={false} />
        <B p={[-0.17, 0.032, -0.04]} s={[0.22, 0.006, 0.014]} c={C.hoPhach} cast={false} />
        {/* màn xanh nứt */}
        <B p={[0.07, 0.02, -0.12]} s={[0.16, 0.02, 0.13]} c={C.xanhMan} />
        <B p={[0.075, 0.032, -0.12]} s={[0.17, 0.004, 0.012]} c={C.manToi} cast={false} r={[0, 0.9, 0]} />
        <B p={[0.04, 0.032, -0.08]} s={[0.08, 0.004, 0.01]} c={C.manToi} cast={false} r={[0, -0.5, 0]} />
        {/* hàng nút, một nút chết */}
        {dots.map((x, i) => <B key={i} p={[x - 0.1 + (r() - 0.5) * 0.01, 0.02, 0.1]} s={[0.04, 0.02, 0.04]} c={i === 3 ? C.manToi : C.hoPhach} />)}
        {/* núm xoay và công tắc */}
        <FacetLathe pos={[0.18, 0.012, 0.06]} profile={[[0, 0], [0.04, 0], [0.036, 0.034], [0, 0.04]]} sides={8} color={C.thepDam} contact={false} />
        <FacetLathe pos={[0.1, 0.012, 0.14]} profile={[[0, 0], [0.03, 0], [0.026, 0.03], [0, 0.034]]} sides={8} color={C.dong} contact={false} />
        <B p={[-0.28, 0.025, 0.2]} s={[0.03, 0.03, 0.06]} c={C.thepDam} />
        <B p={[-0.2, 0.025, 0.2]} s={[0.03, 0.03, 0.06]} c={C.thepDam} r={[0.5, 0, 0]} />
        <B p={[-0.12, 0.025, 0.2]} s={[0.03, 0.03, 0.06]} c={C.thepDam} />
        {/* đèn hổ phách nhô */}
        <FacetLathe pos={[0.2, 0.012, -0.2]} profile={[[0, 0], [0.07, 0], [0.065, 0.025], [0.04, 0.05], [0, 0.06]]} sides={10} color={C.hoPhach} tones={[1.1, 0.9]} contact={false} />
        <FacetLathe pos={[0.2, 0.012, -0.2]} profile={[[0.073, 0], [0.085, 0], [0.085, 0.014], [0.073, 0.014]]} sides={10} color={C.dongToi} contact={false} />
        {/* vệt cháy */}
        <B p={[0.28, 0.016, 0.1]} s={[0.2, 0.004, 0.26]} c={C.chay} cast={false} r={[0, 0.3, 0]} />
        {/* viền đồng mép trước */}
        <B p={[0, 0.018, 0.325]} s={[0.78, 0.04, 0.03]} c={C.dong} />
      </group>
      {/* khe thông gió mặt trước, dài ngắn khác nhau */}
      {[0.28, 0.23, 0.18, 0.13].map((y, i) => <B key={i} p={[-0.55 + i * 0.012 + 0.3, y, 0.304]} s={[0.4 - i * 0.07, 0.016, 0.01]} c={C.thepDam} cast={false} />)}
      {/* nắp bảo trì treo hở, bản lề gãy */}
      <B p={[-0.05, 0.46, 0.296]} s={[0.36, 0.2, 0.012]} c={C.manToi} cast={false} />
      <group position={[-0.05, 0.56, 0.31]} rotation={[0.85, 0, 0.06]}>
        <B p={[0, -0.1, 0]} s={[0.36, 0.2, 0.025]} c={C.ham} />
        <B p={[0, -0.1, 0.016]} s={[0.3, 0.14, 0.006]} c={C.hamToi} cast={false} />
        <B p={[0.14, -0.02, 0.016]} s={[0.04, 0.04, 0.008]} c={C.dong} cast={false} />
      </group>
      {/* dây thòng ra từ phần vỡ */}
      <Beam pts={[[0.52, 0.6, 0.12], [0.62, 0.5, 0.22], [0.7, 0.3, 0.3], [0.64, 0.12, 0.44], [0.72, 0.014, 0.52]]} w={0.026} c={C.day} cable />
      <Beam pts={[[0.46, 0.66, 0.0], [0.58, 0.5, -0.06], [0.74, 0.3, -0.02], [0.8, 0.014, 0.08]]} w={0.018} c={C.hoPhach} cable />
      {/* mảnh vỏ vỡ rơi */}
      <Poly pts={[[0, 0], [0.2, 0.02], [0.14, 0.14], [0.02, 0.1]]} t={0.03} c={C.ham} pos={[0.85, 0.016, 0.3]} rot={[-Math.PI / 2, 0, 0.5]} />
      <Poly pts={[[0, 0], [0.1, 0], [0.04, 0.09]]} t={0.025} c={C.hamToi} pos={[0.62, 0.014, 0.66]} rot={[-Math.PI / 2, 0, -0.7]} />
    </group>
  );
};

// ------------------------------------------------------------------ 3. THÙNG KIM LOẠI ĐỔ
/** Thùng kim loại nằm nghiêng mặt mở quay ra trước (đổ từ thế đứng): năm tấm dày, khung đồng bốn góc, đai nẹp chéo ở hông, gờ gân dọc, quai đồng
 *  trên nắp hông, một góc móp, bên trong tối. Nắp văng nằm sàn tựa lên ống, ba ống hàng rơi ra (đai hổ phách), vài gói vuông, vệt kéo sờn ở mép đáy. */
export const TaThungDo: React.FC<{pos?: V3; rotY?: number; seed?: number}> = /* kho:ok thùng kim loại đổ; thùng gỗ đai sắt của kho sai kiểu */ ({pos = [0, 0, 0], rotY = 0, seed = 13}) => {
  const r = rnd(seed), W = 0.95, H = 0.7, D = 0.8, t = 0.045;
  const canister = (x: number, z: number, rot: number, lying: boolean, key: string) => (
    <group key={key} position={[x, lying ? 0.09 : 0, z]} rotation={lying ? [Math.PI / 2, 0, rot] : [0, rot, 0]}>
      <group position={[0, lying ? -0.16 : 0, 0]}>
        <FacetLathe profile={[[0, 0], [0.09, 0], [0.09, 0.3], [0.068, 0.325], [0, 0.325]]} sides={10} color={C.hamToi} tones={[1.1, 0.85]} contact={false} />
        <FacetLathe profile={[[0.092, 0.1], [0.101, 0.1], [0.101, 0.15], [0.092, 0.15]]} sides={10} color={C.hoPhach} contact={false} />
      </group>
    </group>
  );
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <group position={[0, H / 2, 0]} rotation={[0, 0.2, 0]}>
        {/* thân: lưng, đáy, nóc, hai hông */}
        <B p={[0, 0, -D / 2 + t / 2]} s={[W, H, t]} c={C.thepDam} />
        <B p={[0, -H / 2 + t / 2, 0]} s={[W, t, D]} c={C.thepToi} />
        <B p={[0, H / 2 - t / 2, 0]} s={[W, t, D]} c={C.thep} />
        <B p={[-W / 2 + t / 2, 0, 0]} s={[t, H, D]} c={C.thep} />
        <B p={[W / 2 - t / 2, 0, 0]} s={[t, H, D]} c={C.thepSang} />
        {/* khung đồng quanh miệng thùng và bốn góc */}
        <B p={[0, H / 2 - 0.03, D / 2]} s={[W + 0.04, 0.07, 0.06]} c={C.dong} />
        <B p={[0, -H / 2 + 0.03, D / 2]} s={[W + 0.04, 0.07, 0.06]} c={C.dongToi} />
        <B p={[-W / 2 + 0.03, 0, D / 2]} s={[0.07, H, 0.06]} c={C.dong} />
        <B p={[W / 2 - 0.03, 0, D / 2]} s={[0.07, H, 0.06]} c={C.dongSang} />
        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], i) => <B key={i} p={[sx * (W / 2), sy * (H / 2), D / 2 - 0.02]} s={[0.1, 0.1, 0.1]} c={C.dongToi} />)}
        {/* bên trong tối và hai tấm ngăn */}
        <B p={[0, 0, -D / 2 + t + 0.01]} s={[W - 0.12, H - 0.12, 0.012]} c={C.loi} cast={false} />
        <B p={[-0.16, -0.12, -0.1]} s={[0.012, H - 0.26, 0.5]} c={C.thepDam} cast={false} />
        {/* hông phải: đai nẹp chéo, gân dọc, quai */}
        <B p={[W / 2 + 0.006, 0, 0.0]} s={[0.014, 0.05, 0.9]} c={C.thepToi} cast={false} r={[0.62, 0, 0]} />
        <B p={[W / 2 + 0.006, 0, 0.0]} s={[0.014, 0.05, 0.9]} c={C.thepToi} cast={false} r={[-0.62, 0, 0]} />
        {[-0.28, 0.28].map((z, i) => <B key={i} p={[W / 2 + 0.01, 0, z]} s={[0.018, H - 0.1, 0.04]} c={C.thepSang} cast={false} />)}
        <B p={[W / 2 + 0.04, 0.12, -0.02]} s={[0.05, 0.03, 0.2]} c={C.dong} />
        <B p={[W / 2 + 0.018, 0.12, 0.07]} s={[0.04, 0.03, 0.03]} c={C.dongToi} cast={false} />
        <B p={[W / 2 + 0.018, 0.12, -0.11]} s={[0.04, 0.03, 0.03]} c={C.dongToi} cast={false} />
        {/* góc móp trên-phải: mảnh lõm tối và mép nhô */}
        <B p={[W / 2 - 0.02, H / 2 - 0.06, D / 2 - 0.1]} s={[0.012, 0.16, 0.2]} c={C.thepDam} cast={false} r={[0.3, 0, 0]} />
        {/* đinh tán dọc khung */}
        {[-0.34, -0.17, 0, 0.17, 0.34].map((x, i) => i !== 2 && <B key={i} p={[x, H / 2 - 0.03, D / 2 + 0.034]} s={[0.026, 0.026, 0.014]} c={C.dongSang} cast={false} />)}
        {/* vệt sờn sáng ở mép đáy */}
        <B p={[0.1, -H / 2 + 0.012, D / 2 + 0.034]} s={[0.4, 0.012, 0.01]} c={C.dongSang} cast={false} />
      </group>
      {/* nắp văng nằm sàn tựa vào ống */}
      <group position={[-0.78, 0.13, 0.78]} rotation={[0, 0.5, 0.12]}>
        <B p={[0, 0, 0]} s={[W - 0.05, 0.045, D - 0.1]} c={C.thepSang} />
        <B p={[0, 0.03, 0]} s={[W - 0.2, 0.012, D - 0.26]} c={C.thep} cast={false} />
        <B p={[0.0, 0.04, 0.0]} s={[0.05, 0.02, 0.5]} c={C.dong} cast={false} />
        <B p={[-0.46, 0.0, -0.28]} s={[0.08, 0.06, 0.05]} c={C.dongToi} cast={false} />
      </group>
      {/* hàng rơi ra */}
      {canister(-0.18, 1.0, 0.0, true, 'c1')}
      {canister(0.34, 0.86, 0.5, true, 'c2')}
      <group position={[0.86, 0, 0.88]} rotation={[0, 0.7, 0]}>{canister(0, 0, 0, false, 'c3')}</group>
      <B p={[0.55, 0.06, 1.12]} s={[0.2, 0.12, 0.16]} c={C.dong} r={[0, 0.5, 0]} />
      <B p={[0.76, 0.045, 1.2]} s={[0.14, 0.09, 0.12]} c={C.dongToi} r={[0, -0.3, 0]} />
      <B p={[0.0, 0.015, 1.2]} s={[0.12, 0.03, 0.12]} c={C.hoPhach} cast={false} r={[0, 0.4, 0]} />
      {/* vệt bẩn tối dưới miệng thùng */}
      <B p={[0.2, 0.004, 0.7]} s={[0.7, 0.004, 0.3]} c={C.chay} cast={false} r={[0, 0.2, 0]} />
    </group>
  );
};

const M = {
  mat: '#a08a58', matSang: '#b49c64', canh: '#5f5030', long: '#463a24', vach: '#7d6a40', bu: '#8c7a4e', sam: '#2b2519',
  dong: '#8f5a34', dongSang: '#b3753f', dongToi: '#5d3a22', gay: '#c98a4e', dinh: '#4a3f28',
};

/** Tấm đa giác đùn nằm ngang: pts là (x, z) trên mặt sàn, dày d, mặt trên ở y = d (cộng y0). */
const Tam: React.FC<{pts: P2[]; d: number; c: string; y0?: number; cast?: boolean}> = ({pts, d, c, y0 = 0, cast = true}) => {
  const g = React.useMemo(() => {
    const s = new THREE.Shape(); pts.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])));
    return new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: false});
  }, [pts, d]);
  return <mesh geometry={g} position={[0, y0, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow={cast} receiveShadow><meshLambertMaterial color={c} /></mesh>;
};

/** Một mảnh sàn vỡ: tấm mặt vàng nâu, phía dưới một tấm tối hơn nhỏ hơn (lộ chiều dày và lõi), vạch khắc, đinh tán. */
const ManhSan: React.FC<{pts: P2[]; d?: number; pos?: V3; rot?: V3; vach?: boolean; dinh?: P2[]}> = ({pts, d = 0.07, pos = [0, 0, 0], rot = [0, 0, 0], vach = true, dinh = []}) => {
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cz = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  const lui = pts.map(([x, z]): P2 => [cx + (x - cx) * 0.86, cz + (z - cz) * 0.86]);
  return (
    <group position={pos} rotation={rot}>
      <Tam pts={lui} d={d * 0.55} c={M.long} y0={0} />
      <Tam pts={pts} d={d * 0.45} c={M.canh} y0={d * 0.55} />
      <Tam pts={lui.map(([x, z]): P2 => [cx + (x - cx) * 1.0, cz + (z - cz) * 1.0])} d={0.012} c={M.mat} y0={d} />
      {vach && <>
        <B p={[cx - 0.05, d + 0.012, cz + 0.02]} s={[(Math.max(...pts.map(p => p[0])) - Math.min(...pts.map(p => p[0]))) * 0.55, 0.006, 0.025]} c={M.vach} cast={false} />
        <B p={[cx + 0.2, d + 0.012, cz]} s={[0.025, 0.006, (Math.max(...pts.map(p => p[1])) - Math.min(...pts.map(p => p[1]))) * 0.45]} c={M.vach} cast={false} />
      </>}
      {dinh.map((p, i) => <B key={i} p={[p[0], d + 0.03, p[1]]} s={[0.045, 0.03, 0.045]} c={M.dinh} cast={false} />)}
    </group>
  );
};

/** Dầm đồng xoắn: chuỗi đoạn tiết diện chữ nhật dẹt gấp khúc, mỗi đoạn xoay quanh trục dọc một chút (xoắn), mặt bích sáng, đầu gãy lộ lõi sáng. */
const DamXoan: React.FC<{pts: V3[]; w?: number; seed?: number}> = ({pts, w = 0.09, seed = 1}) => {
  const R = rnd(seed);
  return <group>
    {pts.slice(0, -1).map((a, i) => {
      const b = pts[i + 1], tw = (R() - 0.5) * 1.1;
      const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), dir = vb.clone().sub(va), len = dir.length();
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), tw));
      const e = new THREE.Euler().setFromQuaternion(q), mid = va.clone().add(vb).multiplyScalar(0.5);
      return <group key={i} position={[mid.x, mid.y, mid.z]} rotation={[e.x, e.y, e.z]}>
        <B p={[0, 0, 0]} s={[w, len, w * 0.4]} c={i % 2 ? M.dong : M.dongToi} />
        <B p={[0, 0, w * 0.22]} s={[w * 0.9, len * 0.97, 0.012]} c={M.dongSang} cast={false} />
        <B p={[w * 0.5, 0, 0]} s={[0.014, len * 0.97, w * 0.4]} c={M.dongToi} cast={false} />
      </group>;
    })}
    {/* đầu gãy: tấm lõi sáng ở đầu cuối */}
    <B p={[pts[pts.length - 1][0], pts[pts.length - 1][1], pts[pts.length - 1][2]]} s={[w * 1.05, 0.03, w * 0.5]} c={M.gay} cast={false} r={[0.3, 0.5, 0.2]} />
  </group>;
};

/* ============================ 1. MẢNH SÀN VỠ VÀ DẦM ĐỒNG XOẮN ============================ */
/** MẢNH SÀN VỠ VÀ DẦM ĐỒNG XOẮN: ba mảnh sàn mép vỡ nhọn (một mảnh tựa nghiêng lên mảnh kia), hai dầm đồng gấp khúc vắt qua, vệt cháy, một cái đinh tán rơi. pos = tâm trên sàn. */
export const SanVoDamXoan: React.FC<{pos?: V3; rotY?: number; s?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0.5, s = 1, seed = 7}) => {
  const R = rnd(seed), j = (k = 0.06) => (R() - 0.5) * 2 * k;
  const A: P2[] = [[-0.85 + j(), -0.5 + j()], [0.62 + j(), -0.55 + j()], [0.86, -0.08 + j()], [0.5, 0.0], [0.42, 0.38 + j()], [0.08, 0.2], [-0.05, 0.62 + j()], [-0.45, 0.3], [-0.9 + j(), 0.45 + j()]];
  const Bm: P2[] = [[-0.5, -0.4], [0.35 + j(), -0.42], [0.55, 0.0 + j()], [0.15, 0.1], [-0.15, 0.45 + j()], [-0.55, 0.12]];
  const C: P2[] = [[0, 0], [0.5, 0.08], [0.18 + j(), 0.34], [-0.1, 0.2]];
  const Dm: P2[] = [[0, 0], [0.34, -0.1], [0.5, 0.18], [0.12, 0.3], [-0.1, 0.12]];
  return (
    <group position={pos} rotation={[0, rotY, 0]} scale={s}>
      {/* mảnh lớn nằm trên sàn, hơi nghiêng */}
      <ManhSan pts={A} d={0.08} rot={[0.025, 0, -0.03]} dinh={[[-0.65, -0.32], [0.45, -0.38], [0.6, -0.14], [-0.7, 0.3]]} />
      {/* mảnh thứ hai tựa lên mép mảnh lớn, dốc về phía sau */}
      <ManhSan pts={Bm} d={0.07} pos={[0.1, 0.09, -0.5]} rot={[0.45, 0.2, 0.05]} dinh={[[-0.35, -0.28], [0.25, -0.28]]} />
      {/* mảnh nhỏ bật ra trước, lật nghiêng thấy mặt dưới */}
      <ManhSan pts={C} d={0.05} pos={[0.55, 0.02, 0.5]} rot={[0.0, 0.7, 0.18]} vach={false} dinh={[[0.2, 0.1]]} />
      <ManhSan pts={Dm} d={0.045} pos={[-1.05, 0.0, 0.55]} rot={[0.02, -0.5, -0.12]} vach={false} />
      {/* vệt cháy trên mảnh lớn (mảng phẳng sẫm, mép gãy) */}
      <Tam pts={[[-0.25, -0.3], [0.1, -0.38], [0.28, -0.2], [0.12, -0.05], [-0.1, 0.0], [-0.3, -0.12]]} d={0.004} c={M.sam} y0={0.09} />
      {/* dầm đồng thứ nhất: vắt từ sàn lên mảnh dốc rồi gập xuống, đầu gãy chỏng lên */}
      <DamXoan seed={3} w={0.1} pts={[[-1.0, 0.05, -0.1], [-0.45, 0.07, 0.15], [-0.05, 0.12, 0.05], [0.3, 0.33, -0.38], [0.7, 0.28, -0.6], [0.95, 0.52, -0.55]]} />
      {/* dầm đồng thứ hai: ngắn hơn, xoắn xéo qua mảnh nhỏ phía trước */}
      <DamXoan seed={5} w={0.08} pts={[[-0.35, 0.05, 0.75], [0.15, 0.1, 0.55], [0.5, 0.06, 0.62], [0.95, 0.04, 0.4], [1.2, 0.2, 0.28]]} />
      {/* dấu vết đời sống: mảnh cờ đỏ viền vàng rơi trên sàn */}
      <group position={[1.15, 0, 0.3]} rotation={[0, 0.4, 0]}>
      <Tam pts={[[-0.75, 0.78], [-0.3, 0.7], [-0.12, 0.9], [-0.4, 1.02], [-0.7, 0.98]]} d={0.012} c="#8a3348" y0={0.0} />
      <Tam pts={[[-0.62, 0.82], [-0.34, 0.77], [-0.22, 0.9], [-0.42, 0.96], [-0.62, 0.93]]} d={0.006} c="#c9a45a" y0={0.012} />
      </group>
    </group>
  );
};
