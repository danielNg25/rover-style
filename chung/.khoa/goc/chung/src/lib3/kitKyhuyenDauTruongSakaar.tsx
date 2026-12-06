import React, {useMemo} from 'react';
import * as THREE from 'three';
import {FacetLathe} from './look';
import {B, Label} from './kit';
import {rnd} from './depth';

/** KIT ĐỒ 1 của bối cảnh dau-truong-sakaar (tập kyhuyen-1, 04/12/2026). Ba món KHỐI dựng hoàn toàn bằng code (B + đa giác đùn):
 *   1. TuongVongKhanDai   (đoạn tường vòng thép tấm đinh tán cong theo vòng tròn, ba bậc khán đài kem, cờ, mảnh vá, vệt rỉ, vải vắt rào)
 *   2. KhoangGrandmaster  (bệ nâu đỏ có bậc, bốn cột, mái vàng diềm tua răng cưa, rèm mận, ghế cao có vương miện, bàn nhỏ, hai cờ dọc)
 *   3. CongSatRi          (tường thép có ô vòm, vành vòm, hai cánh cổng song sắt rỉ, một cánh hé, xích khoá)
 *  Không ảnh gen, không KhoiDun/KhoiTien/Pic2D/Sprite, không gradient: mỗi mảng MỘT màu phẳng; mặt sáng tối do đèn. Đơn vị mét.
 *  Mặt tường thép (`MatSat`) dùng chung cho tường vòng và tường cổng: nền, tấm lệch tông, nẹp đứng cách không đều, đinh tán, gờ chân, gờ đỉnh. */
type V3 = [number, number, number];
type P2 = [number, number];

const K = {
  sat: ['#6b737a', '#656d74', '#707880', '#5f676e'], satToi: '#434a51', dinh: '#3a4046', mu: '#7b838b', thep: '#444a52',
  kem: '#e3d6b4', kemSang: '#efe5c8', kemToi: '#cfc09a', dai: '#a8977a', lung: '#c9ba94',
  cat: '#d9a050', vang: '#d9a83c', vangToi: '#a9772a', ri: ['#7a4a33', '#6a3f2e', '#8a5438'], riToi: '#3d2a24', riSang: '#9a5a38',
  man: '#6b3350', manToi: '#4f2540', tim: '#5d3b4a', xanh: '#3f8a8a', timCo: '#6a4c8a', hong: '#7a3a5a',
  nau: '#7d4636', nauSang: '#94553f', tuoiTim: '#6d5a72', tuoiTimToi: '#5b4a62', tuoiTimSang: '#7d6a84', toi: '#2a232c',
};
const CO = [K.vang, K.xanh, K.hong, K.timCo];

/** kho:ok đa giác đùn là mảng nhọn/vỡ/tua của khối dựng, kho không có hàm này. Đa giác đùn trong mặt xy, dày d (tâm ở z); `lo` là các lỗ. */
const Da: React.FC<{pts: P2[]; lo?: P2[][]; z?: number; d: number; c: string; cast?: boolean; p?: V3; r?: V3}> = ({pts, lo = [], z = 0, d, c, cast = true, p, r}) => {   // kho:ok mảng nhọn/vỡ của khối dựng
  const g = useMemo(() => {
    const sh = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
    lo.forEach((h) => { const pa = new THREE.Path(); h.forEach(([x, y], i) => (i ? pa.lineTo(x, y) : pa.moveTo(x, y))); sh.holes.push(pa); });
    const gg = new THREE.ExtrudeGeometry(sh, {depth: d, bevelEnabled: false}); gg.translate(0, 0, -d / 2); return gg;
  }, [JSON.stringify(pts), JSON.stringify(lo), d]);
  return <mesh geometry={g} position={p ?? [0, 0, z]} rotation={r} castShadow={cast} receiveShadow><meshLambertMaterial color={c} /></mesh>;
};

/** nửa vòm: các điểm từ (cx-R, y0) lên tới đỉnh rồi xuống (cx+R, y0) */
const vom = (cx: number, y0: number, R: number, n = 12, bot = 0): P2[] => {
  const m: P2[] = [[cx - R, bot]];
  for (let i = 0; i <= n; i++) { const a = Math.PI - (i / n) * Math.PI; m.push([cx + Math.cos(a) * R, y0 + Math.sin(a) * R]); }
  m.push([cx + R, bot]); return m;
};
/** bánh răng đặc (mảng đùn): số răng, bán kính ngoài và trong */
const banhRang = (n: number, ro: number, ri: number): P2[] => {
  const m: P2[] = [];
  for (let i = 0; i < n; i++) for (const [a, r] of [[0.0, ri], [0.22, ri], [0.3, ro], [0.7, ro], [0.78, ri]] as [number, number][]) {
    const t = ((i + a) / n) * Math.PI * 2; m.push([Math.cos(t) * r, Math.sin(t) * r]);
  }
  return m;
};

/** Mặt thép tấm dùng chung: x giữa, chân ở y=0, mặt trước ở z=0 (khối tường tự đặt riêng); nẹp đứng cách KHÔNG đều, mỗi ô một tông, đinh tán, gờ chân và gờ đỉnh.
 *  `bo` là khoảng |x| bị bỏ trống (ô vòm). */
const MatSat: React.FC<{w: number; h: number; seed: number; bo?: number; x0?: number}> = ({w, h, seed, bo = 0, x0 = 0}) => {
  const r = rnd(seed), out: React.ReactNode[] = []; let k = 0, x = -w / 2;
  while (x < w / 2 - 0.35) {
    const pw = Math.min(0.85 + r() * 0.6, w / 2 - x), mid = x0 + x + pw / 2;
    const bi = bo > 0 && Math.abs(mid) < bo + pw / 2;
    if (!bi) {
      out.push(<B key={k++} p={[mid, h * 0.5, 0.015]} s={[pw - 0.04, h - 0.7, 0.03]} c={K.sat[Math.floor(r() * 4)]} cast={false} />);
      out.push(<B key={k++} p={[x0 + x, h * 0.5, 0.03]} s={[0.07, h - 0.5, 0.04]} c={K.satToi} cast={false} />);
      for (const yy of [0.55, h - 0.5]) for (const dx of [0.14, pw - 0.14]) out.push(<B key={k++} p={[x0 + x + dx, yy, 0.05]} s={[0.07, 0.07, 0.04]} c={K.dinh} cast={false} />);
    }
    x += pw;
  }
  return <group>
    {out}
    <B p={[x0, 0.17, 0.07]} s={[w, 0.34, 0.14]} c="#3d4348" />
    <B p={[x0, h - 0.12, 0.06]} s={[w, 0.22, 0.12]} c="#4b525a" />
  </group>;
};

/** bậc cát trôi dưới chân: vài khối thấp cát cam, lệch */
const Cat: React.FC<{w: number; seed: number; z?: number}> = ({w, seed, z = 0.7}) => {
  const r = rnd(seed);
  return <group>{[0, 1].map((i) => {
    const L = 0.8 + r() * 0.8, hh = 0.12 + r() * 0.12, ww = w * (0.15 + r() * 0.1);
    return <Da key={i} pts={[[-L, 0], [L, 0], [L * 0.45, hh], [-L * 0.3, hh * 1.5]]} d={ww} c={K.cat} p={[(r() - 0.5) * w * 0.75, 0.0, z + r() * 0.5]} r={[0, Math.PI / 2 + (r() - 0.5) * 0.5, 0]} />;
  })}</group>;
};

/** Cờ phướn trên cột: cột đứng, cờ đuôi én, lệch theo seed */
const CoPhuon: React.FC<{p: V3; h?: number; c: string; seed: number; w?: number}> = ({p, h = 3.2, c, seed, w = 1.5}) => {
  const r = rnd(seed), dr = 0.15 + r() * 0.3;
  const pts: P2[] = [[0, 0], [w * 0.5, -0.05 - dr * 0.2], [w, -dr * 0.4], [w * 0.8, -0.38 - dr * 0.4], [w, -0.75 - dr * 0.2], [w * 0.45, -0.62 - dr * 0.15], [0, -0.7]];
  return <group position={p}>
    <B p={[0, h / 2, 0]} s={[0.07, h, 0.07]} c="#6b5a48" />
    <B p={[0, h + 0.04, 0]} s={[0.14, 0.1, 0.14]} c={K.vang} cast={false} />
    <Da pts={pts} d={0.04} c={c} p={[0.04, h - 0.1, 0]} />
  </group>;
};

/* ================= 1. TƯỜNG VÒNG KHÁN ĐÀI ================= */
const RV = 17, NSEG = 7, DTH = 0.17;
const rongTai = (r: number) => 2 * r * Math.tan(DTH / 2) + 0.05;
/** Một đoạn tường: tường thép ở z=0 (mặt hướng vào đấu trường là +z), ba bậc khán đài lùi dần về -z và cao dần, tường lưng ở cuối. */
const DoanTuong: React.FC<{i: number; seed: number}> = ({i, seed}) => {
  const r = rnd(seed), w = rongTai(RV), TH = 3.0, out: React.ReactNode[] = []; let k = 0;
  /* ba bậc, mỗi bậc hai tầng thấp */
  for (let t = 0; t < 3; t++) for (let j = 0; j < 2; j++) {
    const d0 = 0.5 + t * 2.6 + j * 1.3, top = 3.1 + 1.5 * t + 0.45 * j, ww = rongTai(RV + d0 + 0.65);
    out.push(<B key={k++} p={[0, top / 2, -(d0 + 0.65)]} s={[ww, top, 1.3]} c={K.kem} />);
    out.push(<B key={k++} p={[0, top + 0.03, -(d0 + 0.65)]} s={[ww, 0.06, 1.3]} c={K.kemSang} cast={false} />);
    out.push(<B key={k++} p={[0, top - 0.22 - r() * 0.04, -d0 + 0.02]} s={[ww, 0.2, 0.04]} c={j === 0 ? K.dai : K.lung} cast={false} />);
    out.push(<B key={k++} p={[0, top - 0.3, -d0 + 0.012]} s={[ww, 0.55, 0.03]} c={K.kemToi} cast={false} />);
  }
  /* gờ phân tầng giữa các bậc: băng đậm ở mặt trước mỗi bậc */
  for (let t = 1; t < 3; t++) out.push(<B key={k++} p={[0, 3.1 + 1.5 * t - 0.7, -(0.5 + t * 2.6) + 0.04]} s={[rongTai(RV + 0.5 + t * 2.6), 0.18, 0.05]} c={K.dai} cast={false} />);
  /* tường lưng trên bậc cao nhất */
  const dB = 0.5 + 7.8 + 0.25, topB = 3.1 + 3 + 0.45 + 1.7;
  out.push(<B key={k++} p={[0, topB / 2, -dB]} s={[rongTai(RV + dB + 0.25), topB, 0.5]} c="#dccfab" />);
  out.push(<B key={k++} p={[0, topB + 0.07, -dB]} s={[rongTai(RV + dB + 0.25), 0.14, 0.6]} c={K.kemToi} />);
  /* rào đỉnh tường thép */
  out.push(<B key={k++} p={[0, TH + 0.09, -0.3]} s={[w, 0.16, 0.85]} c={K.mu} />);
  for (const sx of [-w / 2 + 0.18, w / 2 - 0.18]) out.push(<B key={k++} p={[sx, TH + 0.62, -0.05]} s={[0.08, 0.95, 0.08]} c={K.thep} cast={false} />);
  for (const y of [TH + 1.05, TH + 0.7]) out.push(<B key={k++} p={[0, y, -0.05]} s={[w, 0.07, 0.07]} c={K.thep} cast={false} />);
  return (
    <group>
      <B p={[0, TH / 2, -0.25]} s={[w, TH, 0.5]} c="#59616a" />
      <MatSat w={w} h={TH} seed={seed * 7 + 3} />
      {out}
      {i === 1 && <group>
        {/* mảnh vá hàn lệch tông, chữ thật, đinh tán */}
        <B p={[0.2, 1.7, 0.09]} s={[1.15, 0.8, 0.06]} c="#8a6a58" r={[0, 0, 0.03]} />
        {[[-0.4, 1.4], [0.8, 1.4], [-0.4, 2.0], [0.8, 2.0]].map(([x, y], q) => <B key={q} p={[x, y, 0.13]} s={[0.07, 0.07, 0.04]} c={K.dinh} cast={false} />)}
        <Label text="07" p={[0.2, 1.7, 0.125]} w={0.55} h={0.4} ink="#e3d6b4" />
      </group>}
      {i === 4 && <group>{[[-0.9, 2.35, 1.1], [0.1, 2.5, 1.5], [0.9, 2.2, 0.8]].map(([x, y, l], q) => <B key={q} p={[x, y - l / 2, 0.075]} s={[0.12 + q * 0.03, l, 0.03]} c={K.ri[q % 3]} cast={false} />)}</group>}
      {i === 2 && <Da pts={[[-0.9, 0], [0.9, 0], [0.8, -0.9], [0.45, -0.55], [0.1, -1.15], [-0.35, -0.6], [-0.85, -1.0]]} d={0.05} c="#c0922f" p={[0, TH + 0.95, 0.22]} />}
      {i === 5 && <Da pts={[[0, 0], [0.9, 0], [0.35, 0.75]]} d={0.05} c="#6f777e" p={[0.7, 0.55, 0.16]} r={[0, -0.35, 0.1]} />}
      {[1, 3, 5].includes(i) && <CoPhuon p={[0.3, 3.1 + 3 + 0.45 + 1.7 + 0.14, -(0.5 + 7.8 + 0.25)]} h={3.0} c={CO[(i - 1) / 2 % 4 | 0]} seed={seed + 9} />}
      <Cat w={w} seed={seed + 21} />
    </group>
  );
};
export const TuongVongKhanDai: React.FC<{pos?: V3; rotY?: number}> = ({pos = [0, 0, 0], rotY = 0.5}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    {Array.from({length: NSEG}, (_, i) => {
      const th = (i - (NSEG - 1) / 2) * DTH;
      return <group key={i} position={[RV * Math.sin(th), 0, RV - RV * Math.cos(th)]} rotation={[0, -th, 0]}><DoanTuong i={i} seed={11 + i * 5} /></group>;
    })}
  </group>
);

/* ================= 2. KHOANG GRANDMASTER ================= */
const Rem: React.FC<{x: number; seed: number; z: number}> = ({x, seed, z}) => {
  const r = rnd(seed), s = x < 0 ? -1 : 1, a = 1.5 + r() * 0.2, b = 1.9 + r() * 0.3;
  const pts: P2[] = [[0, 5.25], [s * a, 5.25], [s * (a - 0.1), 4.2], [s * (a - 0.5 - r() * 0.15), 3.1], [s * (a - 0.2), 2.2], [s * (b + 0.25), 1.3], [0, 1.3]];
  return <group position={[x, 0, z]}>
    <Da pts={pts} d={0.14} c={K.man} />
    {[0.25, 0.7, 1.1].map((f, q) => <Da key={q} pts={[[s * a * f - 0.07, 5.2], [s * a * f + 0.07, 5.2], [s * (a * f + 0.18), 1.4], [s * (a * f - 0.02), 1.4]]} d={0.04} c={K.manToi} z={0.09} />)}
    <B p={[s * (a - 0.45), 3.1, 0.12]} s={[0.12, 0.12, 0.1]} c={K.vang} cast={false} />
  </group>;
};
export const KhoangGrandmaster: React.FC<{pos?: V3; rotY?: number}> = ({pos = [0, 0, 0], rotY = 0.5}) => {
  const r = rnd(31), valW = 8.6 / 8;
  const val = (len: number, side: 'f' | 'l' | 'r') => Array.from({length: Math.round(len / valW)}, (_, q) => {
    const x = -len / 2 + valW * (q + 0.5), dh = 0.62 + r() * 0.2;
    const pts: P2[] = [[-valW / 2, 0], [valW / 2, 0], [valW * 0.4, -dh * 0.55 - r() * 0.05], [0, -dh], [-valW * 0.4, -dh * 0.55 - r() * 0.05]];
    const c = q % 2 ? '#b88530' : K.vang;
    if (side === 'f') return <Da key={`f${q}`} pts={pts} d={0.07} c={c} p={[x, 5.42, 3.02]} />;
    return <Da key={`${side}${q}`} pts={pts} d={0.07} c={c} p={[side === 'l' ? -4.32 : 4.32, 5.42, x * 0.7]} r={[0, Math.PI / 2, 0]} />;
  });
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* bệ: hai tầng nâu đỏ, bậc kem ở giữa trước, vành bánh răng rỉ đóng vào mặt bệ */}
      <B p={[0, 0.4, 0]} s={[8.6, 0.8, 6.2]} c={K.nau} />
      <B p={[0, 1.05, -0.05]} s={[8.2, 0.5, 5.8]} c={K.nauSang} />
      <B p={[0, 1.31, -0.05]} s={[8.2, 0.04, 5.8]} c="#a8644a" cast={false} />
      {[1, 2, 3, 4].map((m) => <B key={m} p={[0, 0.325 * m / 2, 2.8 + 0.55 * (5 - m) / 2]} s={[2.8, 0.325 * m, 0.55 * (5 - m)]} c={K.kem} />)}
      {[1, 2, 3, 4].map((m) => <B key={`c${m}`} p={[0, 0.325 * m + 0.02, 2.8 + 0.55 * (5 - m) / 2]} s={[2.8, 0.04, 0.55 * (5 - m)]} c={K.kemSang} cast={false} />)}
      <Da pts={banhRang(9, 0.55, 0.42)} d={0.08} c={K.ri[0]} p={[-3.0, 0.45, 3.13]} />
      <Da pts={banhRang(9, 0.2, 0.16)} d={0.1} c={K.riToi} p={[-3.0, 0.45, 3.17]} />
      {/* bốn cột mận có đế và đầu cột vàng */}
      {([[-3.7, 2.3], [3.7, 2.3], [-3.7, -2.3], [3.7, -2.3]] as P2[]).map(([x, z], q) => <group key={q} position={[x, 0, z]}>
        <B p={[0, 3.3, 0]} s={[0.36 + (q % 2) * 0.03, 4.0, 0.36]} c={K.tim} />
        <B p={[0, 1.45, 0]} s={[0.55, 0.3, 0.55]} c={K.vang} />
        <B p={[0, 5.35, 0]} s={[0.58, 0.22, 0.58]} c={K.vang} />
        <B p={[0, 3.0, 0.2]} s={[0.1, 3.4, 0.03]} c="#7a5668" cast={false} />
      </group>)}
      {/* tường lưng kem có ô lõm */}
      <B p={[0, 3.3, -2.75]} s={[7.6, 4.0, 0.3]} c="#e8dcbd" />
      {[-2.4, 0, 2.4].map((x, q) => <B key={q} p={[x, 3.2, -2.58]} s={[1.9, 2.9, 0.04]} c="#d8c9a2" cast={false} />)}
      {/* rèm hai bên */}
      <Rem x={-3.5} seed={5} z={2.25} /><Rem x={3.5} seed={9} z={2.25} />
      {/* mái vàng: tấm lớn hơi dốc, gờ trên, diềm tua răng cưa ba mặt */}
      <B p={[0, 5.55, 0]} s={[8.8, 0.3, 6.3]} c={K.vang} r={[-0.05, 0, 0]} />
      <B p={[0, 5.9, -0.1]} s={[6.4, 0.3, 3.4]} c={K.vangToi} r={[-0.05, 0, 0]} />
      <B p={[0, 6.16, -0.1]} s={[4.0, 0.2, 1.8]} c={K.vang} r={[-0.05, 0, 0]} />
      <Da pts={banhRang(7, 0.5, 0.38)} d={0.12} c={K.ri[0]} p={[0, 6.55, -0.1]} r={[0, 0, 0]} />
      {val(8.6, 'f')}{val(6.2, 'l')}{val(6.2, 'r')}
      {/* ghế cao: đế, nệm, lưng vương miện có viền vàng, tay vịn, bệ chân */}
      <group position={[0, 1.3, -1.2]}>
        <B p={[0, 0.35, 0]} s={[1.7, 0.7, 1.5]} c={K.tuoiTim} />
        <B p={[0, 0.82, 0.05]} s={[1.4, 0.25, 1.2]} c={K.hong} />
        <Da pts={[[-0.85, 0], [0.85, 0], [0.85, 2.0], [0.65, 2.15], [0.5, 2.7], [0.18, 2.45], [0, 3.0], [-0.18, 2.45], [-0.5, 2.7], [-0.65, 2.15], [-0.85, 2.0]]} d={0.3} c={K.tuoiTimToi} p={[0, 0.9, -0.62]} />
        <Da pts={[[-0.6, 0], [0.6, 0], [0.6, 1.9], [0.4, 2.0], [0.0, 2.45], [-0.4, 2.0], [-0.6, 1.9]]} d={0.04} c={K.tuoiTimSang} p={[0, 0.95, -0.44]} />
        <B p={[0, 2.95, -0.46]} s={[1.75, 0.09, 0.06]} c={K.vang} cast={false} />
        {[-0.82, 0.82].map((x, q) => <group key={q}><B p={[x, 1.2, 0.05]} s={[0.25, 0.7, 1.1]} c={K.tuoiTim} /><B p={[x, 1.58, 0.05]} s={[0.3, 0.08, 1.15]} c={K.vang} cast={false} /></group>)}
        <B p={[0, 0.15, 1.15]} s={[1.2, 0.3, 0.7]} c={K.hong} /><B p={[0, 0.32, 1.15]} s={[1.2, 0.05, 0.7]} c={K.vang} cast={false} />
      </group>
      {/* bàn nhỏ có cốc vàng, chai xanh và một ổ bánh răng tựa chân bàn */}
      <group position={[2.5, 1.3, -1.0]}>
        <B p={[0, 0.5, 0]} s={[0.9, 0.08, 0.9]} c={K.nauSang} />
        {[[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]].map(([x, z], q) => <B key={q} p={[x, 0.25, z]} s={[0.07, 0.5, 0.07]} c={K.nau} cast={false} />)}
        <B p={[-0.2, 0.74, 0.1]} s={[0.16, 0.4, 0.04 + 0.12]} c={K.vang} /><B p={[-0.2, 0.98, 0.1]} s={[0.26, 0.12, 0.26]} c={K.vang} />
        <B p={[0.22, 0.75, -0.1]} s={[0.17, 0.42, 0.17]} c={K.xanh} r={[0, 0.3, 0.12]} />
      </group>
      {/* hai cờ dọc treo trên cột hai bên bệ */}
      {[[-5.2, K.xanh, K.vang], [5.2, K.timCo, K.vang]].map(([x, c1, c2], q) => <group key={q} position={[x as number, 0, 2.0]}>
        <B p={[0, 2.8, 0]} s={[0.12, 5.6, 0.12]} c="#6b5a48" />
        <B p={[0, 5.15, 0.03]} s={[1.2, 0.1, 0.1]} c="#6b5a48" cast={false} />
        <Da pts={[[-0.55, 0], [0.55, 0], [0.55, -2.5], [0.0, -2.0 - q * 0.1], [-0.55, -2.55]]} d={0.05} c={c1 as string} p={[0, 5.1, 0.08]} />
        <Da pts={[[-0.38, 0], [0.38, 0], [0.38, -2.2], [0.0, -1.75 - q * 0.1], [-0.38, -2.25]]} d={0.04} c={c2 as string} p={[0, 5.0, 0.13]} />
      </group>)}
      <Cat w={9} seed={44} z={3.6} />
    </group>
  );
};

/* ================= 3. HAI CỔNG SẮT RỈ ================= */
const Canh: React.FC<{s: -1 | 1; seed: number; ang: number; thieu?: number}> = ({s, seed, ang, thieu = -1}) => {
  const r = rnd(seed), out: React.ReactNode[] = []; let k = 0, x = 0.1;
  const px = s * 1.55, yS = 2.5, Rr = 1.55;
  const topAt = (xx: number) => yS + Math.sqrt(Math.max(0.01, Rr * Rr - xx * xx)) - 0.06;
  let q = 0;
  while (x < 1.5) {
    const gx = s * x, hh = topAt(gx);
    if (q !== thieu) out.push(<B key={k++} p={[gx - px, hh / 2, 0]} s={[0.07, hh, 0.07]} c={K.ri[Math.floor(r() * 3)]} r={[0, 0, q === 3 ? 0.04 : 0]} />);
    x += 0.24 + r() * 0.1; q++;
  }
  for (const y of [0.5, 1.7, 2.9]) {
    const half = y <= yS ? Rr : Math.sqrt(Math.max(0.05, Rr * Rr - (y - yS) * (y - yS)));
    const wd = half - 0.06, cx = s * (half + 0.06) / 2;
    out.push(<B key={k++} p={[cx - px, y, -0.02]} s={[wd, 0.12, 0.1]} c={K.ri[1]} />);
  }
  /* thanh vòm trên: các đoạn nghiêng theo cung bán kính 1,5 */
  for (let a = 0; a < 5; a++) {
    const t0 = (a / 5) * (Math.PI / 2), t1 = ((a + 1) / 5) * (Math.PI / 2);
    const x0 = Math.cos(t0) * 1.5, y0 = yS + Math.sin(t0) * 1.5, x1 = Math.cos(t1) * 1.5, y1 = yS + Math.sin(t1) * 1.5;
    out.push(<B key={k++} p={[s * (x0 + x1) / 2 - px, (y0 + y1) / 2, -0.02]} s={[Math.hypot(x1 - x0, y1 - y0) + 0.03, 0.1, 0.1]} c={K.ri[1]} r={[0, 0, s * Math.atan2(y1 - y0, x0 - x1) * -1 + 0]} />);
  }
  out.push(<B key={k++} p={[s * 0.06 - px, 2.0, 0]} s={[0.14, 4.0 - 0.0, 0.12]} c={K.riToi} />);
  out.push(<B key={k++} p={[s * 1.5 - px, 2.0, 0]} s={[0.14, 3.9, 0.12]} c={K.riToi} />);
  for (const y of [1.1, 2.3]) out.push(<B key={k++} p={[s * 0.62 - px, y, 0.05]} s={[1.2, 0.15, 0.06]} c={K.riToi} />);
  for (let n = 0; n < 7; n++) out.push(<B key={k++} p={[s * (0.2 + r() * 1.2) - px, 0.4 + r() * 2.9, 0.045]} s={[0.22 + r() * 0.25, 0.14 + r() * 0.2, 0.025]} c={K.riSang} cast={false} />);
  return <group position={[px, 0, -0.4]} rotation={[0, s * ang, 0]}>{out}</group>;
};
export const CongSatRi: React.FC<{pos?: V3; rotY?: number; ang?: number; seed?: number; xich?: boolean; so?: string}> = ({pos = [0, 0, 0], rotY = 0, ang = 0, seed = 1, xich = true, so = '7'}) => {
  const r = rnd(seed * 17 + 5), W = 7.6, H = 6.4;
  const inner = vom(0, 2.5, 1.6, 14), ring = vom(0, 2.5, 2.05, 14);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* khối tường thép dày 1,1 có ô vòm khoét thật */}
      <Da pts={[[-W / 2, 0], [W / 2, 0], [W / 2, H], [-W / 2, H]]} lo={[inner]} d={1.1} c="#59616a" p={[0, 0, -0.55]} />
      <MatSat w={W} h={H} seed={seed * 5 + 1} bo={2.2} />
      {/* vành vòm sáng nổi và đá chốt */}
      <Da pts={ring} lo={[inner]} d={0.14} c="#8d959c" p={[0, 0, 0.07]} />
      <B p={[0, 4.62, 0.17]} s={[0.55, 0.55, 0.16]} c="#9a8f78" />
      <B p={[0, 6.1 + 0.18, -0.25]} s={[W + 0.2, 0.3, 1.5]} c={K.mu} />
      <Label text={so} p={[0, 5.4, 0.12]} w={0.9} h={0.7} ink="#e3d6b4" />
      {/* lòng vòm tối và hai cánh */}
      <B p={[0, 2.2, -1.0]} s={[3.6, 4.6, 0.1]} c={K.toi} cast={false} />
      <Canh s={-1} seed={seed * 3 + 1} ang={ang} thieu={xich ? -1 : 2} />
      <Canh s={1} seed={seed * 3 + 2} ang={xich ? 0 : 0} />
      {/* xích và khoá chặn giữa hai cánh, hoặc xích rũ xuống khi cổng hé */}
      {xich ? <group position={[0, 1.55, -0.28]}>
        {Array.from({length: 11}, (_, n) => <B key={n} p={[-0.7 + n * 0.14, -Math.sin((n / 10) * Math.PI) * 0.12 + 0.06, 0]} s={[0.15, 0.07, 0.07]} c={K.thep} r={[n % 2 ? 0.6 : 0, 0, 0]} cast={false} />)}
        <B p={[0, -0.25, 0.03]} s={[0.24, 0.3, 0.12]} c={K.vangToi} /><B p={[0, -0.05, 0.03]} s={[0.14, 0.12, 0.1]} c={K.riToi} cast={false} />
      </group> : <group position={[-0.1, 1.6, 0.05]}>
        {Array.from({length: 6}, (_, n) => <B key={n} p={[0.04 * n, -n * 0.13, 0]} s={[0.07, 0.15, 0.07]} c={K.thep} r={[n % 2 ? 0.7 : 0, 0, 0.1]} cast={false} />)}
      </group>}
      {/* ngưỡng, vệt rỉ chảy xuống từ vành, cát trôi và vụn */}
      <B p={[0, 0.08, 0.5]} s={[4.0, 0.16, 1.2]} c="#6b737a" />
      {[[-2.55, 0.9], [2.4, 1.2]].map(([x, l], q) => <B key={q} p={[x, 3.6, 0.07]} s={[0.12, l, 0.03]} c={K.ri[q]} cast={false} />)}
      <Cat w={W} seed={seed + 70} z={1.1} />
      <B p={[-3.4 + r() * 0.2, 0.18, 1.3]} s={[0.7, 0.36, 0.5]} c="#8d8780" r={[0, 0.4, 0]} />
    </group>
  );
};
const C = {
  tam: '#6d747b', tamSang: '#7e868d', tamToi: '#4b5159', ray: '#3e434a', dinh: '#9aa1a7',
  ri: '#8f4a2a', riToi: '#6a3822', tim: '#6b3d5e', timToi: '#4c2a43', xanh: '#3f7f80', vang: '#c79a2e',
  lop: '#25272b', lopSang: '#3a3d43', bang: '#7b4f2f', bangToi: '#573820', den: '#1f2024', cam: '#c06a2c', camToi: '#8f4a1f', vangThung: '#c9a03a', vangToi: '#9a7826',
};

/** đa giác đùn dày t, đỉnh theo mặt phẳng XY, đùn theo +z. holes: các đường lỗ. */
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
const circle = (R: number, n = 18, rev = false): [number, number][] => {
  const a = Array.from({length: n}, (_, i) => [Math.cos((i / n) * Math.PI * 2) * R, Math.sin((i / n) * Math.PI * 2) * R] as [number, number]);
  return rev ? a.reverse() : a;
};

// ------------------------------------------------------------------ 1. HÀNG RÀO CHẮN KIM LOẠI THẤP
/** Rào sắt thấp: bốn tấm chắn đinh tán rộng hẹp khác nhau giữa các cột vuông có mũ, hai thanh ngang phía trên, tấm chân tối; một tấm vá màu rỉ,
 *  một tấm nghiêng lệch khỏi cột, vệt rỉ ở chân, mảnh vải tím buộc vào thanh ngang. */
export const SkRaoChan: React.FC<{pos?: V3; rotY?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0, seed = 5}) => {
  const r = rnd(seed), H = 1.0;
  const xs = [-1.7, -0.62, 0.38, 1.12, 1.78].map((x, i) => x + (i % 2 ? 0.02 : -0.03) * r());
  const mau = [C.tam, C.ri, C.tamSang, C.tam];
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* thanh ngang liền hai tầng, hơi lệch nhau */}
      <B p={[(xs[0] + xs[4]) / 2, 0.97, 0]} s={[xs[4] - xs[0] + 0.1, 0.06, 0.07]} c={C.ray} />
      <B p={[(xs[0] + xs[4]) / 2, 0.77, 0.005]} s={[xs[4] - xs[0] + 0.1, 0.05, 0.06]} c={C.tamToi} />
      {/* cột */}
      {xs.map((x, i) => (
        <group key={i} position={[x, 0, 0]}>
          <B p={[0, H / 2, 0]} s={[0.1, H, 0.1]} c={C.ray} />
          <B p={[0.012, H / 2, 0.052]} s={[0.04, H - 0.05, 0.01]} c={C.tamToi} cast={false} />
          <B p={[0, H + 0.025, 0]} s={[0.14, 0.05, 0.14]} c={C.tamSang} />
          <B p={[0, 0.03, 0]} s={[0.18, 0.06, 0.18]} c={C.tamToi} />
        </group>
      ))}
      {/* tấm chắn */}
      {mau.map((c, i) => {
        const w = xs[i + 1] - xs[i] - 0.1, cx = (xs[i] + xs[i + 1]) / 2, lech = i === 2;
        const tilt = lech ? 0.1 : 0;
        return (
          <group key={i} position={[cx + (lech ? 0.04 : 0), lech ? 0.01 : 0, lech ? 0.05 : 0]} rotation={[0, 0, -tilt]}>
            <B p={[0, 0.07, 0]} s={[w, 0.14, 0.07]} c={C.tamToi} />
            <B p={[0, 0.4, 0]} s={[w, 0.52, 0.045]} c={c} />
            <B p={[0, 0.4, 0.026]} s={[w - 0.1, 0.42, 0.006]} c={c === C.ri ? C.riToi : C.tamSang} cast={false} />
            {Array.from({length: Math.round(w / 0.16)}, (_, k) => (
              <React.Fragment key={k}>
                <B p={[-w / 2 + 0.07 + k * ((w - 0.14) / Math.max(1, Math.round(w / 0.16) - 1)), 0.62, 0.03]} s={[0.025, 0.025, 0.012]} c={C.dinh} cast={false} />
                <B p={[-w / 2 + 0.07 + k * ((w - 0.14) / Math.max(1, Math.round(w / 0.16) - 1)), 0.2, 0.03]} s={[0.025, 0.025, 0.012]} c={C.dinh} cast={false} />
              </React.Fragment>
            ))}
            {/* vệt rỉ chảy từ đinh */}
            <B p={[(r() - 0.5) * w * 0.6, 0.5, 0.032]} s={[0.03, 0.2 + r() * 0.1, 0.006]} c={C.riToi} cast={false} />
          </group>
        );
      })}
      {/* tấm vá rỉ cỡ nhỏ trên tấm đầu */}
      <B p={[xs[0] + 0.35, 0.48, 0.034]} s={[0.26, 0.2, 0.01]} c={C.ri} cast={false} r={[0, 0, 0.05]} />
      {/* mảnh vải tím buộc vào thanh ngang trên */}
      <B p={[-0.15, 0.97, 0.05]} s={[0.07, 0.07, 0.07]} c={C.timToi} />
      <Poly pts={[[-0.06, 0], [0.1, 0], [0.12, -0.3], [0.02, -0.4], [-0.08, -0.26]]} t={0.012} c={C.tim} pos={[-0.15, 0.97, 0.095]} />
    </group>
  );
};

// ------------------------------------------------------------------ 2. ĐỐNG PHẾ LIỆU
const Gear: React.FC<{R: number; teeth?: number; c: string; pos: V3; rot?: V3; t?: number}> = ({R, teeth = 10, c, pos, rot = [0, 0, 0], t = 0.1}) => {
  const pts: [number, number][] = [];
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2, d = Math.PI / teeth;
    [[a - d * 0.55, R * 0.82], [a - d * 0.3, R], [a + d * 0.3, R], [a + d * 0.55, R * 0.82]].forEach(([aa, rr]) => pts.push([Math.cos(aa) * rr, Math.sin(aa) * rr]));
  }
  return <Poly pts={pts} holes={[circle(R * 0.36, 10, true)]} t={t} c={c} pos={pos} rot={rot} />;
};
const Lop: React.FC<{pos: V3; rot?: V3; R?: number}> = ({pos, rot = [0, 0, 0], R = 0.34}) => (
  <group position={pos} rotation={rot}>
    <Poly pts={circle(R, 16)} holes={[circle(R * 0.52, 12, true)]} t={0.24} c={C.lop} />
    <Poly pts={circle(R * 0.66, 14)} holes={[circle(R * 0.56, 12, true)]} t={0.02} c={C.lopSang} pos={[0, 0, 0.125]} />
  </group>
);
/** Đống phế liệu: tấm sắt gập (hai nửa), hai tấm nhọn tím và rỉ dựng nghiêng, tấm xám đinh tán, hai lốp (một nằm, một dựa), bánh răng rỉ nằm nghiêng,
 *  bánh răng nhỏ lòi ra, thanh sắt cong chĩa lên, cọc gỗ gãy. Chạm đất bằng cạnh các tấm và lốp. */
export const SkDongPheLieu: React.FC<{pos?: V3; rotY?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0, seed = 8}) => {
  const r = rnd(seed);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* nền đống: tấm lớn xám nghiêng nằm */}
      <Poly pts={[[-0.8, 0], [0.7, 0.06], [0.95, 0.5], [0.1, 0.85], [-0.7, 0.55]]} t={0.05} c={C.tam} pos={[0, 0.07, 0.1]} rot={[-1.42, 0.1, 0.05]} />
      {/* tấm sắt gập: hai nửa gặp nhau ở sống */}
      <Poly pts={[[0, 0], [0.9, 0.02], [0.82, 0.62], [0.1, 0.7]]} t={0.04} c={C.tamSang} pos={[-0.35, 0.16, 0.25]} rot={[-0.95, 0.25, 0.1]} />
      <Poly pts={[[0, 0], [0.7, -0.05], [0.78, 0.5], [0.05, 0.56]]} t={0.04} c={C.tamToi} pos={[-0.35, 0.16, 0.25]} rot={[0.5, 0.25, 0.1]} />
      {/* hai tấm nhọn dựng */}
      <Poly pts={[[0, 0], [0.55, 0], [0.5, 0.8], [0.22, 1.05], [0.04, 0.7]]} t={0.045} c={C.tim} pos={[0.05, 0.12, -0.2]} rot={[-0.1, 0.35, -0.15]} />
      <Poly pts={[[0, 0], [0.46, 0.04], [0.38, 0.62], [0.08, 0.5]]} t={0.04} c={C.ri} pos={[0.55, 0.1, -0.05]} rot={[-0.3, -0.5, 0.2]} />
      <Poly pts={[[0, 0], [0.4, 0], [0.34, 0.55], [0.0, 0.62]]} t={0.04} c={C.xanh} pos={[-0.7, 0.1, -0.05]} rot={[-0.2, 0.5, -0.25]} />
      {/* đinh tán trên tấm xám */}
      {[0, 1, 2].map((i) => <B key={i} p={[-0.1 + i * 0.28, 0.17 + i * 0.01, 0.38]} s={[0.04, 0.02, 0.04]} c={C.dinh} cast={false} />)}
      {/* lốp nằm và lốp dựa */}
      <Lop pos={[0.85, 0.12, 0.55]} rot={[-Math.PI / 2 + 0.12, 0, 0.2]} />
      <Lop pos={[0.35, 0.34, 0.1]} rot={[-0.5, -0.5, 0]} R={0.3} />
      {/* bánh răng rỉ nằm nghiêng và bánh răng nhỏ lòi ra */}
      <Gear R={0.34} c={C.riToi} pos={[-0.75, 0.2, 0.62]} rot={[-1.2, 0, 0.3]} />
      <Gear R={0.2} teeth={8} c={C.bang} pos={[-0.1, 0.5, 0.0]} rot={[-0.3, 0.2, 0.6]} t={0.07} />
      {/* thanh sắt cong chĩa lên, cọc gỗ gãy */}
      <B p={[0.15, 0.7, -0.3]} s={[0.04, 0.9, 0.04]} c={C.ray} r={[0.2, 0, -0.35]} />
      <B p={[0.28, 1.12, -0.38]} s={[0.04, 0.35, 0.04]} c={C.ray} r={[0.2, 0, -0.9]} />
      <B p={[-1.0, 0.35, 0.1]} s={[0.07, 0.7, 0.07]} c={C.bangToi} r={[0.1, 0, 0.25]} />
      {/* vụn nhỏ rải quanh chân */}
      {Array.from({length: 4}, (_, i) => <Poly key={i} pts={[[0, 0], [0.14, 0.02], [0.1, 0.1]]} t={0.02} c={[C.tam, C.ri, C.tim, C.tamToi][i]} pos={[-1.1 + r() * 2.3, 0.02, 0.8 + r() * 0.3]} rot={[-Math.PI / 2, 0, r() * 6]} />)}
    </group>
  );
};

// ------------------------------------------------------------------ 3. THÙNG DẦU KIM LOẠI
const Drum: React.FC<{pos: V3; c: string; cs: string; seed: number; nhan?: boolean; rotY?: number}> = ({pos, c, cs, seed, nhan = false, rotY = 0}) => {
  const r = rnd(seed), R = 0.29, H = 0.88;
  const prof: [number, number][] = [[0.0, 0], [R - 0.02, 0], [R, 0.015], [R, 0.07], [R + 0.018, 0.08], [R + 0.018, 0.1], [R, 0.11], [R, H * 0.5 - 0.04], [R + 0.016, H * 0.5 - 0.03],
    [R + 0.016, H * 0.5 + 0.03], [R, H * 0.5 + 0.04], [R, H - 0.11], [R + 0.018, H - 0.1], [R + 0.018, H - 0.08], [R, H - 0.07], [R, H - 0.015], [R - 0.02, H], [0.0, H]];
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <FacetLathe profile={prof} sides={14} color={c} tones={[1.12, 1, 0.8]} />
      {/* nắp: vành tối và nút */}
      <FacetLathe profile={[[0.0, H + 0.004], [R - 0.05, H + 0.004], [R - 0.05, H + 0.02], [0.0, H + 0.02]]} sides={14} color={cs} contact={false} />
      <FacetLathe pos={[0.1, 0, 0.06]} profile={[[0.0, H + 0.02], [0.04, H + 0.02], [0.04, H + 0.045], [0.0, H + 0.045]]} sides={8} color={C.den} contact={false} />
      {/* vết rỉ chảy dọc và mảng tróc sơn */}
      {Array.from({length: 3}, (_, i) => {
        const a = r() * 6.28;
        return <B key={i} p={[Math.cos(a) * (R + 0.012), H * (0.35 + r() * 0.3), Math.sin(a) * (R + 0.012)]} s={[0.035, 0.08 + r() * 0.12, 0.012]} c={C.riToi} r={[0, -a + Math.PI / 2, 0]} cast={false} />;
      })}
      {nhan ? (
        <group position={[0, H * 0.5, R + 0.022]} rotation={[0, 0, 0]}>
          <Poly pts={[[0, 0.1], [0.07, -0.02], [0.06, -0.08], [0, -0.11], [-0.06, -0.08], [-0.07, -0.02]]} t={0.006} c={C.den} />
        </group>
      ) : null}
    </group>
  );
};
/** Hai thùng dầu sắt đứng sát nhau, một cam rỉ trơn, một vàng nghệ có giọt dầu đen; vành gân ba đai, nắp có nút, vết rỉ chảy; một giẻ tím vắt trên nắp. */
export const SkThungDau: React.FC<{pos?: V3; rotY?: number}> = /* kho:ok thùng dầu sắt rỉ vành gân, kho chỉ có thùng gỗ */ ({pos = [0, 0, 0], rotY = 0}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <Drum pos={[-0.36, 0, 0.1]} c={C.cam} cs={C.camToi} seed={3} rotY={0.3} />
    <Drum pos={[0.4, 0, -0.1]} c={C.vangThung} cs={C.vangToi} seed={9} nhan rotY={-0.45} />
    <Poly pts={[[0, 0], [0.22, 0.02], [0.16, -0.14], [0.02, -0.2]]} t={0.012} c={C.tim} pos={[-0.2, 0.9, 0.0]} rot={[-Math.PI / 2 + 0.2, 0, 0.4]} />
  </group>
);

const M = {
  da: '#a58b7c', daToi: '#85695d', daMang: '#8f7466', soi: ['#9c8272', '#8a7064', '#b09484'],
  xam: '#8b979d', xamToi: '#69757c', tim: '#6f4660', timToi: '#53344a', ri: '#a1562f', riToi: '#7b4228',
  lop: '#2c2f37', lopMam: '#6c6f77', rang: '#7d4d34', rangToi: '#5e3a29', dinh: '#c9ced1', co: '#7b8a4a',
};

/** Khối đá bo: tiết diện đa giác lớn (ít cạnh) đùn dày d, mép bo nhẹ; hạ xuống cho điểm thấp nhất chạm y0. Kèm MỘT mảng tối phẳng mỏng ở mặt trước. */
const Khoi: React.FC<{pts: [number, number][]; d: number; c: string; pos: V3; rz?: number; ry?: number; mang?: [number, number][]; cm?: string; bo?: number}> =
  ({pts, d, c, pos, rz = 0, ry = 0, mang, cm = M.daMang, bo = 0.04}) => {
    const g = useMemo(() => {
      const sh = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
      const gg = new THREE.ExtrudeGeometry(sh, {depth: d, bevelEnabled: true, bevelThickness: bo, bevelSize: bo, bevelSegments: 2, curveSegments: 1});
      gg.translate(0, 0, -d / 2); return gg;
    }, [JSON.stringify(pts), d, bo]);
    const mg = useMemo(() => {
      if (!mang) return null;
      const sh = new THREE.Shape(); mang.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
      return new THREE.ExtrudeGeometry(sh, {depth: 0.012, bevelEnabled: false});
    }, [JSON.stringify(mang)]);
    const minY = Math.min(...pts.map(([x, y]) => x * Math.sin(rz) + y * Math.cos(rz))) - bo;
    return (
      <group position={[pos[0], pos[1] - minY, pos[2]]} rotation={[0, ry, 0]}>
        <group rotation={[0, 0, rz]}>
          <mesh geometry={g} castShadow receiveShadow><meshLambertMaterial color={c} /></mesh>
          {mg ? <mesh geometry={mg} position={[0, 0, d / 2 + bo + 0.003]} receiveShadow><meshLambertMaterial color={cm} /></mesh> : null}
        </group>
      </group>
    );
  };

/** Sỏi nhỏ: khối tiện thấp, một sắc. */
const Soi: React.FC<{pos: V3; r: number; seed: number}> = ({pos, r, seed}) =>
  <FacetLathe profile={[[r, 0], [r * 1.1, r * 0.35], [r * 0.8, r * 0.7], [0, r * 0.78]]} sides={7} color={M.soi[seed % 3]} pos={pos} rotY={seed} wobble={0.14} seed={seed} squash={0.8} tones={[0.86, 1, 1.1]} contact={false} />;

/** Lốp xe: vành tiện dày có lỗ giữa, nằm dựa nghiêng; mâm xám ở lõi. rx = độ nghiêng (0 = nằm bẹp). */
const Lop_2: React.FC<{pos: V3; r: number; rx?: number; ry?: number}> = ({pos, r, rx = 0.2, ry = 0}) => (
  <group position={pos} rotation={[0, ry, 0]}>
    <group rotation={[rx, 0, 0]} position={[0, r * 0.2 + Math.sin(rx) * r * 0.9, 0]}>
      <FacetLathe profile={[[r * 0.58, -r * 0.17], [r * 0.9, -r * 0.2], [r, -r * 0.08], [r, r * 0.08], [r * 0.9, r * 0.2], [r * 0.58, r * 0.17]]} sides={14} color={M.lop} tones={[1.15, 0.9, 1.0, 1.0, 1.2]} contact={false} />
      <FacetLathe profile={[[r * 0.58, -r * 0.1], [r * 0.58, r * 0.1]]} sides={14} color={M.lopMam} contact={false} />
    </group>
  </group>
);

/** Bánh răng rỉ: đa giác đùn có răng và lỗ giữa. */
const Rang: React.FC<{pos: V3; r: number; ry?: number; rx?: number}> = ({pos, r, ry = 0, rx = -1.2}) => {
  const g = useMemo(() => {
    const sh = new THREE.Shape(), n = 9;
    for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, rr = i % 2 ? r * 0.82 : r, a2 = a + (Math.PI / (n * 2)) * 0.5; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; if (i) sh.lineTo(x, y); else sh.moveTo(x, y); sh.lineTo(Math.cos(a2) * rr, Math.sin(a2) * rr); }
    const hole = new THREE.Path(); hole.absarc(0, 0, r * 0.32, 0, Math.PI * 2, true); sh.holes.push(hole);
    return new THREE.ExtrudeGeometry(sh, {depth: r * 0.28, bevelEnabled: false, curveSegments: 8});
  }, [r]);
  return <group position={pos} rotation={[rx, ry, 0]}><mesh geometry={g} castShadow receiveShadow><meshLambertMaterial color={M.rang} /></mesh></group>;
};

/** Tấm sắt cong vênh nằm dựa đống: tấm dày mỏng, một góc cắt chéo, hàng đinh tán. */
const Tam: React.FC<{pos: V3; w: number; h: number; c: string; rx?: number; ry?: number; rz?: number; dinh?: boolean}> = ({pos, w, h, c, rx = 0, ry = 0, rz = 0, dinh = true}) => {
  const g = useMemo(() => {
    const sh = new THREE.Shape(); sh.moveTo(-w / 2, -h / 2); sh.lineTo(w / 2, -h / 2); sh.lineTo(w / 2, h * 0.18); sh.lineTo(w * 0.18, h / 2); sh.lineTo(-w / 2, h / 2); sh.lineTo(-w / 2, -h / 2);
    return new THREE.ExtrudeGeometry(sh, {depth: 0.035, bevelEnabled: false});
  }, [w, h]);
  return (
    <group position={pos} rotation={[rx, ry, rz]}>
      <mesh geometry={g} castShadow receiveShadow><meshLambertMaterial color={c} /></mesh>
      {dinh ? [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.38]].map(([u, v], i) => <B key={i} p={[u * w, v * h, 0.04]} s={[0.035, 0.035, 0.012]} c={M.dinh} cast={false} />) : null}
    </group>
  );
};

/* ============================ 1. ĐÁ NHỎ VÀ VỤN PHẾ LIỆU ============================ */
/** Một mép sàn: hai cụm đá nâu hồng (một tảng lớn nghiêng, một tảng thấp, một tảng nhỏ), ở giữa chồng tấm sắt dựa vào nhau,
 *  lốp đen nghiêng, bánh răng rỉ nằm nghiêng, một ống rỉ dài và búi cỏ khô; sỏi rải quanh. Cụm trái lệch cụm phải (rnd). */
export const DaVunPheLieu: React.FC<{pos?: V3; rotY?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0.5, seed = 4}) => { // kho:ok kho chỉ có đá đùn từ ảnh gen (trái luật 04/12) và đá phong cảnh lớn; đây là cụm đá nhỏ và phế liệu dựng bằng code
  const R = rnd(seed);
  const sỏi = Array.from({length: 11}, (_, i) => ({x: -2.4 + i * 0.46 + (R() - 0.5) * 0.5, z: (R() - 0.3) * 1.3, r: 0.05 + R() * 0.07, s: i + 2}));
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* đá: tảng lớn nghiêng bên trái, tảng thấp dài sau lưng, tảng nhỏ ở trước */}
      <Khoi pts={[[-0.55, 0], [-0.62, 0.34], [-0.2, 0.62], [0.32, 0.54], [0.62, 0.12], [0.4, -0.04]]} d={0.62} c={M.da} pos={[-1.75, 0, 0.1]} rz={0.1} ry={0.25} mang={[[0.05, 0.05], [0.4, 0.1], [0.46, 0.3], [0.1, 0.34]]} />
      <Khoi pts={[[-0.5, 0], [-0.46, 0.22], [0.0, 0.34], [0.5, 0.2], [0.58, 0]]} d={0.5} c={M.daToi} pos={[-1.05, 0, -0.55]} ry={-0.2} />
      <Khoi pts={[[-0.3, 0], [-0.26, 0.22], [0.12, 0.3], [0.32, 0.08], [0.22, -0.02]]} d={0.3} c={M.da} pos={[-1.2, 0, 0.75]} rz={-0.12} ry={0.5} />
      <Khoi pts={[[-0.32, 0], [-0.3, 0.2], [0.1, 0.28], [0.34, 0.1], [0.28, 0]]} d={0.34} c={M.daToi} pos={[2.2, 0, 0.5]} rz={0.1} ry={-0.4} />
      {/* đống phế liệu giữa: tấm sắt tựa nhau, mảng mận phía sau, xám xanh ở giữa, tấm rỉ nằm nghiêng đè lên */}
      <Tam pos={[0.0, 0.34, -0.35]} w={1.0} h={0.7} c={M.tim} rx={-0.25} ry={0.2} rz={0.12} />
      <Tam pos={[0.35, 0.3, -0.05]} w={0.9} h={0.62} c={M.xam} rx={-0.3} ry={-0.15} rz={-0.1} />
      <Tam pos={[-0.35, 0.18, 0.2]} w={0.8} h={0.5} c={M.xamToi} rx={-1.1} ry={0.35} rz={0.15} dinh={false} />
      <Tam pos={[0.55, 0.07, 0.5]} w={0.7} h={0.55} c={M.ri} rx={-1.45} ry={0.1} rz={-0.05} />
      <Tam pos={[-0.15, 0.16, 0.75]} w={0.5} h={0.34} c={M.timToi} rx={-1.5} ry={-0.3} rz={0.2} dinh={false} />
      {/* ống rỉ dài và nẹp */}
      <group position={[0.2, 0.05, 1.7]} rotation={[0, 0.25, Math.PI / 2 - 0.06]}><FacetLathe profile={[[0.05, 0], [0.05, 1.1]]} sides={7} color={M.riToi} contact={false} tones={[1]} /></group>
      <B p={[0.9, 0.05, 0.2]} s={[0.9, 0.04, 0.07]} r={[0, 0.5, 0]} c={M.riToi} />
      {/* lốp đen: một nghiêng dựa đống, một nằm bẹp phía trước */}
      <Lop_2 pos={[1.15, 0, 0.5]} r={0.38} rx={0.55} ry={0.3} />
      <Lop_2 pos={[1.05, 0.0, 0.95]} r={0.3} rx={0.04} ry={-0.2} />
      {/* bánh răng rỉ nằm nghiêng ở mép */}
      <Rang pos={[-0.15, 0.3, 1.25]} r={0.34} ry={0.35} rx={-0.4} />
      {/* búi cỏ khô và sỏi */}
      <B p={[-2.3, 0.1, 0.75]} s={[0.03, 0.22, 0.03]} r={[0, 0, 0.25]} c={M.co} cast={false} />
      <B p={[-2.2, 0.11, 0.75]} s={[0.03, 0.26, 0.03]} r={[0, 0, -0.1]} c={M.co} cast={false} />
      <B p={[-2.12, 0.09, 0.76]} s={[0.03, 0.18, 0.03]} r={[0, 0, -0.35]} c={M.co} cast={false} />
      {sỏi.map((s, i) => <Soi key={i} pos={[s.x, 0, s.z]} r={s.r} seed={s.s} />)}
    </group>
  );
};
