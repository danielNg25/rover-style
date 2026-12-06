import React, {useMemo} from 'react';
import * as THREE from 'three';
import {FacetLathe} from './look';
import {B} from './kit';
import {rnd} from './depth';

/** KIT ĐỒ (lượt lam_do), bối cảnh wundagore, tập kyhuyen-1. Ba món KHỐI dựng HOÀN TOÀN bằng code, không ảnh gen, không KhoiDun/KhoiTien, không gradient:
 *   CuaDenKhoetNui (hai trụ vuông xếp tầng đá, xà chạm băng, ô cửa tối lồng hai lớp khung, vách núi tối khoét phía sau)
 *   DayBacDa       (chín bậc đá rộng cao thấp không đều, hai thành bậc dốc theo bậc có nắp sáng, bệ chân, sàn đỉnh)
 *   TuongDaTrumMu  (bệ thấp hai tầng, áo choàng và mũ trùm tròn đùn từ hình bóng, hốc mặt giọt ngược, kiếm chống xuống bệ, hai tay chồng lên chuôi)
 *  Màu đá theo tranh chung/gen/kyhuyen-1-wundagore-canh.png: xám nâu tím, 2 đến 3 sắc gần nhau, mặt sáng tối do đèn. Đơn vị mét, mặt trước +z, chân ở y = 0.
 *  kho:ok kho không có cửa đền, bậc đá, tượng (kho đá chỉ có đống đá, tảng tròn, mỏm đá của kit wundagore 1). */
type V3 = [number, number, number];

const DA = {sang: '#a79b98', vua: '#978b8d', toi: '#80757b', rat: '#6b6071', cot: '#bdb2b0', khe: '#4f4657', cua: '#2b2530', cuaSau: '#1a161e', cuaKhung: '#40384a', nui: '#5d5170', reu: '#76735f'};

/** Đa giác đùn (mép vỡ, vách núi): tiết diện trong mặt XY, dày d quanh z = 0. */
const Da: React.FC<{pts: [number, number][]; d: number; c: string; pos?: V3; ry?: number; cast?: boolean}> = ({pts, d, c, pos = [0, 0, 0], ry = 0, cast = true}) => { // kho:ok đá đùn đa giác của chính ba món này; kho đá là đá thiên nhiên
  const g = useMemo(() => {
    const sh = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
    const gg = new THREE.ExtrudeGeometry(sh, {depth: d, bevelEnabled: false}); gg.translate(0, 0, -d / 2); return gg;
  }, [JSON.stringify(pts), d]);
  return <mesh geometry={g} position={pos} rotation={[0, ry, 0]} castShadow={cast} receiveShadow><meshLambertMaterial color={c} /></mesh>;
};
const Crack: React.FC<{p: V3; len: number; rz: number}> = ({p, len, rz}) => <B p={p} s={[0.035, len, 0.02]} c={DA.khe} r={[0, 0, rz]} cast={false} recv={false} />;
const Reu: React.FC<{p: V3; s: V3; r?: V3}> = ({p, s, r}) => <B p={p} s={s} c={DA.reu} r={r} recv={false} />;

// ====================================================================== 1. CỬA ĐỀN KHOÉT NÚI
const Tru: React.FC<{x: number; seed: number; h?: number}> = ({x, seed, h = 4.3}) => {
  const k = rnd(seed);
  const rows = useMemo(() => {
    const hs = [1.12, 0.9, 1.05, 0.86, 0.82]; const tot = hs.reduce((a, b) => a + b, 0), out: {y: number; h: number; dx: number; dz: number; w: number}[] = [];
    let y = 0.34; hs.forEach((q, i) => { const hh = q * (h - 0.34 - 0.3) / tot; out.push({y, h: hh, dx: (k() - 0.5) * 0.05, dz: (k() - 0.5) * 0.05, w: 0.9 + (k() - 0.5) * 0.05}); y += hh; });
    return out;
  }, [seed, h]);
  return (
    <group position={[x, 0, 0]}>
      <B p={[0, 0.17, 0]} s={[1.3, 0.34, 1.4]} c={DA.toi} />
      {rows.map((r, i) => <B key={i} p={[r.dx, r.y + r.h / 2, r.dz]} s={[r.w, r.h - 0.02, 1.0]} c={i % 2 ? DA.vua : DA.sang} />)}
      <B p={[0, h - 0.15, 0]} s={[1.16, 0.3, 1.26]} c={DA.sang} />
    </group>
  );
};
export const CuaDenKhoetNui: React.FC<{pos?: V3; rotY?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0, seed = 4}) => { // kho:ok cửa đền xây, kho núi là lớp nền xa
  const k = rnd(seed), X = 1.85, H = 4.3;
  const relief = useMemo(() => {
    const out: {x: number; h: number; w: number; z: number}[] = []; let x = -2.3;
    while (x < 2.1) { const w = 0.16 + k() * 0.26; out.push({x: x + w / 2, h: 0.16 + k() * 0.3, w, z: k() * 0.03}); x += w + 0.1 + k() * 0.14; }
    return out;
  }, [seed]);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* vách núi tối khoét: một khối đa giác đùn, đỉnh lởm chởm, đứng sau hai trụ */}
      <Da pts={[[-3.3, 0], [3.5, 0], [3.2, 2.6], [2.7, 4.0], [2.0, 5.0], [0.9, 5.9], [-0.5, 5.7], [-1.6, 5.1], [-2.5, 3.8], [-3.1, 2.3]]} d={1.2} c={DA.nui} pos={[0, 0, -1.25]} />
      <Da pts={[[1.2, 0], [3.5, 0], [3.2, 2.6], [2.7, 4.0], [2.0, 5.0], [0.9, 5.9], [1.6, 3.4]]} d={0.1} c={DA.rat} pos={[0, 0, -0.62]} />
      {/* ô cửa: hốc tối, khung ngoài, khung trong lùi sâu, lõi đen */}
      <B p={[0, 2.15, -0.45]} s={[2.7, 4.3, 0.1]} c={DA.cua} />
      <B p={[-1.1, 1.8, -0.1]} s={[0.12, 3.6, 0.6]} c={DA.cuaKhung} />
      <B p={[1.1, 1.8, -0.1]} s={[0.12, 3.6, 0.6]} c={DA.cuaKhung} />
      <B p={[0, 3.52, -0.1]} s={[2.34, 0.3, 0.6]} c={DA.cuaKhung} />
      <B p={[0, 3.7, -0.02]} s={[2.1, 0.12, 0.7]} c={DA.rat} />
      <B p={[0, 1.66, -0.4]} s={[1.78, 3.3, 0.1]} c={DA.cuaSau} />
      <B p={[-0.92, 1.66, -0.18]} s={[0.16, 3.3, 0.36]} c={DA.rat} />
      <B p={[0.92, 1.66, -0.18]} s={[0.16, 3.3, 0.36]} c={DA.rat} />
      {/* ngưỡng cửa */}
      <B p={[0, 0.07, 0.15]} s={[2.9, 0.14, 1.2]} c={DA.toi} />
      <Tru x={-X - 0.2} seed={seed + 1} h={H} />
      <Tru x={X + 0.2} seed={seed + 2} h={H - 0.12} />
      {/* xà chạm băng: thân xà, dải phù điêu cao thấp không đều, bảng nhỏ giữa, gờ trên */}
      <B p={[0, H + 0.3, 0]} s={[5.5, 0.6, 1.25]} c={DA.vua} />
      {relief.map((r, i) => <B key={i} p={[r.x, H + 0.3, 0.64 + r.z]} s={[r.w, r.h, 0.05]} c={i % 3 === 1 ? DA.rat : DA.toi} cast={false} />)}
      <B p={[0.1, H + 0.3, 0.68]} s={[0.46, 0.3, 0.06]} c={DA.rat} cast={false} />
      <B p={[-0.35, H + 0.62, 0.64]} s={[4.6, 0.06, 0.05]} c={DA.sang} cast={false} />
      <B p={[-0.4, H + 0.74, 0]} s={[5.0, 0.2, 1.4]} c={DA.sang} />
      <B p={[-0.4, H + 0.9, 0.0]} s={[4.5, 0.14, 1.5]} c={DA.vua} />
      {/* góc phải xà bị gãy: tảng thấp hơn, nhô ra, mép vỡ đùn đa giác */}
      <Da pts={[[0, 0], [0.9, 0], [0.9, 0.2], [0.55, 0.26], [0.3, 0.2], [0.1, 0.3]]} d={1.4} c={DA.sang} pos={[2.15, H + 0.64, 0]} />
      {/* vết đời sống: rêu ở chân trụ trái, nến cụt trong hốc trụ phải, vết nứt */}
      <Reu p={[-X - 0.2 - 0.1, 0.36, 0.72]} s={[0.5, 0.1, 0.03]} />
      <Reu p={[-X - 0.2 + 0.18, 0.6, 0.52]} s={[0.22, 0.12, 0.03]} />
      <Reu p={[-X - 0.45, 1.15, 0.52]} s={[0.12, 0.34, 0.03]} r={[0, 0, 0.1]} />
      <Crack p={[-X - 0.3, 2.9, 0.52]} len={0.8} rz={0.25} />
      <Crack p={[X + 0.3, 1.6, 0.52]} len={0.9} rz={-0.3} />
      <Crack p={[X + 0.12, 2.3, 0.52]} len={0.45} rz={0.5} />
      <B p={[X + 0.5, 0.52, 0.8]} s={[0.1, 0.2, 0.1]} c="#d8cbb4" />
      <B p={[X + 0.5, 0.66, 0.8]} s={[0.04, 0.1, 0.04]} c="#ffe3a0" cast={false} recv={false} />
      {/* tảng xà rơi dưới chân trái */}
      <Da pts={[[0, 0], [0.9, 0], [0.8, 0.34], [0.2, 0.4]]} d={0.6} c={DA.toi} pos={[-3.1, 0, 1.4]} ry={0.5} />
    </group>
  );
};

// ====================================================================== 2. DÃY BẬC ĐÁ
export const DayBacDa: React.FC<{pos?: V3; rotY?: number; seed?: number; n?: number; W?: number}> = ({pos = [0, 0, 0], rotY = 0, seed = 6, n = 9, W = 4.8}) => { // kho:ok bậc đá xây, không có trong kho
  const k = rnd(seed), TR = 0.5;
  const st = useMemo(() => {
    const out: {top: number; w: number; dz: number}[] = []; let y = 0;
    for (let i = 0; i < n; i++) { y += 0.2 + k() * 0.06; out.push({top: y, w: W - (k() - 0.5) * 0.12, dz: (k() - 0.5) * 0.04}); }
    return out;
  }, [seed, n, W]);
  const Hh = st[n - 1].top, D = n * TR;
  const wall = useMemo(() => {   // thành bậc: mặt cắt (u dọc theo bậc, y) đùn ngang
    const sh = new THREE.Shape();
    [[0, 0], [D, 0], [D, Hh + 0.34], [0, 0.34]].forEach(([u, y], i) => (i ? sh.lineTo(u, y) : sh.moveTo(u, y)));
    const g = new THREE.ExtrudeGeometry(sh, {depth: 0.5, bevelEnabled: false}); g.translate(0, 0, -0.25); return g;
  }, [D, Hh]);
  const ang = Math.atan2(Hh, D), L = Math.hypot(D, Hh);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <group position={[0, 0, D / 2]}>
        {st.map((s, i) => {
          const z = -(i + 0.5) * TR, nick = i === 3;   // bậc 4 mẻ một góc
          return (
            <group key={i}>
              <B p={[nick ? -0.3 : 0, s.top / 2, z + s.dz]} s={[nick ? s.w - 0.6 : s.w, s.top, TR - 0.02]} c={i % 2 ? DA.sang : DA.vua} />
              {nick ? <B p={[s.w / 2 - 0.3, s.top / 2 - 0.1, z + s.dz]} s={[0.6, s.top - 0.2, TR - 0.02]} c={DA.toi} /> : null}
              {nick ? <Da pts={[[0, 0], [0.34, 0], [0.18, 0.1], [0.08, 0.06]]} d={0.2} c={DA.rat} pos={[s.w / 2 - 0.55, s.top - 0.1, z + 0.4]} /> : null}
            </group>
          );
        })}
        {/* vết nứt trên mặt bậc */}
        <B p={[0.7, st[4].top + 0.004, -4.5 * TR]} s={[1.1, 0.012, 0.03]} c={DA.khe} r={[0, 0.2, 0]} cast={false} recv={false} />
        <B p={[-1.2, st[6].top + 0.004, -6.5 * TR]} s={[0.8, 0.012, 0.03]} c={DA.khe} r={[0, -0.3, 0]} cast={false} recv={false} />
        {/* rêu trên bậc thấp */}
        <Reu p={[-1.6, st[1].top + 0.01, -1.5 * TR]} s={[0.7, 0.014, 0.3]} />
        <Reu p={[-1.1, st[1].top + 0.01, -1.5 * TR + 0.1]} s={[0.3, 0.014, 0.2]} r={[0, 0.5, 0]} />
        {/* hai thành bậc: khối dốc theo bậc, nắp sáng nghiêng, trụ đầu thành, chân bệ */}
        {[-1, 1].map((sd) => (
          <group key={sd} position={[sd * (W / 2 + 0.28), 0, 0]}>
            <mesh geometry={wall} rotation={[0, Math.PI / 2, 0]} position={[0, 0, 0]} castShadow receiveShadow><meshLambertMaterial color={DA.vua} /></mesh>
            <group position={[0, (Hh + 0.34 + 0.34) / 2 + 0.12, -D / 2]} rotation={[ang, 0, 0]}>
              <B p={[0, 0, 0]} s={[0.78, 0.17, L + 0.1]} c={DA.cot} />
            </group>
            <B p={[0, 0.34, 0.05]} s={[0.84, 0.68, 0.7]} c={DA.sang} />
            <B p={[0, 0.74, 0.05]} s={[0.9, 0.12, 0.76]} c={DA.cot} />
          </group>
        ))}
        <Crack p={[-(W / 2 + 0.28), 0.9, 0.4]} len={0.5} rz={0.3} />
      </group>
      {/* sàn đỉnh bậc */}
      <B p={[0, Hh + 0.08, -D / 2 - 0.9]} s={[W, 0.16, 1.5]} c={DA.toi} />
      {/* tảng rơi dưới chân */}
      <Da pts={[[0, 0], [0.8, 0], [0.74, 0.3], [0.1, 0.36]]} d={0.55} c={DA.toi} pos={[-1.8, 0, D / 2 + 0.7]} ry={0.4} />
      <Da pts={[[0, 0], [0.45, 0], [0.4, 0.2], [0.05, 0.24]]} d={0.4} c={DA.sang} pos={[1.2, 0, D / 2 + 0.9]} ry={-0.5} />
    </group>
  );
};

// ====================================================================== 3. TƯỢNG ĐÁ TRÙM MŨ
export const TuongDaTrumMu: React.FC<{pos?: V3; rotY?: number; seed?: number; s?: number}> = ({pos = [0, 0, 0], rotY = 0, seed = 8, s = 1}) => { // kho:ok tượng người, không có trong kho
  const k = rnd(seed), PH = 0.44;
  const j = (k() - 0.5) * 0.04;
  return (
    <group position={pos} rotation={[0, rotY, 0]} scale={s}>
      {/* bệ thấp hai tầng, hơi rộng hơn chân áo */}
      <B p={[0, 0.11, 0]} s={[1.75, 0.22, 1.2]} c={DA.toi} />
      <B p={[j, 0.33, 0]} s={[1.5, 0.22, 1.0]} c={DA.vua} />
      <Crack p={[0.5, 0.12, 0.61]} len={0.18} rz={0.3} />
      <group position={[0, PH, 0]}>
        {/* áo khoác ngoài phía sau: rộng hơn thân, loe ra ở gấu */}
        <Da pts={[[-0.8, 0], [-0.66, 0.6], [-0.5, 1.2], [-0.44, 1.62], [0, 1.78], [0.44, 1.62], [0.5, 1.2], [0.66, 0.6], [0.8, 0]]} d={0.26} c={DA.toi} pos={[0, 0, -0.2]} />
        {/* thân áo choàng thon, vai xuôi, dài chạm bệ, loe ở gấu */}
        <Da pts={[[-0.66, 0], [-0.52, 0.55], [-0.4, 1.1], [-0.38, 1.46], [-0.24, 1.68], [0, 1.74], [0.24, 1.68], [0.38, 1.46], [0.4, 1.1], [0.52, 0.55], [0.66, 0]]} d={0.4} c={DA.vua} />
        {/* nếp dọc lớn, độ sâu khác nhau: vạt giữa lùi, hai nếp bên nhô ra trước */}
        <Da pts={[[-0.16, 1.1], [0.16, 1.1], [0.24, 0], [-0.24, 0]]} d={0.1} c={DA.rat} pos={[0, 0, 0.2]} />
        <Da pts={[[-0.46, 1.0], [-0.3, 1.0], [-0.34, 0.5], [-0.5, 0.02], [-0.68, 0.02], [-0.52, 0.5]]} d={0.2} c={DA.sang} pos={[0, 0, 0.2]} />
        <Da pts={[[0.46, 1.0], [0.3, 1.0], [0.34, 0.5], [0.5, 0.02], [0.68, 0.02], [0.52, 0.5]]} d={0.16} c={DA.toi} pos={[0, 0, 0.21]} />
        <Da pts={[[-0.1, 0.6], [0.04, 0.6], [0.12, 0.02], [-0.02, 0.02]]} d={0.16} c={DA.vua} pos={[0.04, 0, 0.26]} />
        {/* mũ trùm: chóp nhọn đỉnh gập sang một bên, vạt mũ rủ ôm vai thành cổ áo */}
        <Da pts={[[-0.46, 1.6], [-0.4, 1.8], [-0.3, 2.0], [-0.2, 2.24], [-0.08, 2.46], [0.1, 2.58], [0.22, 2.5], [0.14, 2.4], [0.2, 2.2], [0.3, 2.0], [0.4, 1.8], [0.46, 1.6], [0.2, 1.52], [-0.2, 1.52]]} d={0.46} c={DA.sang} />
        <Da pts={[[-0.5, 1.5], [-0.4, 1.72], [-0.22, 1.74], [0, 1.6], [0.22, 1.74], [0.4, 1.72], [0.5, 1.5], [0.3, 1.34], [0, 1.4], [-0.3, 1.34]]} d={0.5} c={DA.vua} />
        {/* hốc mặt tối sâu, vòm nhọn, không có mặt */}
        <Da pts={[[-0.17, 1.72], [-0.15, 1.92], [-0.08, 2.1], [0, 2.22], [0.08, 2.1], [0.15, 1.92], [0.17, 1.72], [0, 1.64]]} d={0.06} c={DA.cuaSau} pos={[0, 0, 0.24]} />
        {/* kiếm chống xuống bệ: lưỡi, thanh chắn, chuôi, núm */}
        <B p={[0, 0.65, 0.36]} s={[0.09, 1.3, 0.05]} c={DA.cot} />
        <B p={[0, 0.98, 0.36]} s={[0.5, 0.08, 0.07]} c={DA.toi} />
        {/* hai tay áo rộng loe dạng chuông, rủ từ khuỷu, gặp nhau trước ngực */}
        <Da pts={[[-0.06, 1.5], [-0.3, 1.46], [-0.5, 1.14], [-0.66, 0.62], [-0.52, 0.44], [-0.36, 0.56], [-0.2, 0.76], [-0.12, 1.1]]} d={0.14} c={DA.sang} pos={[0, 0, 0.3]} />
        <Da pts={[[0.06, 1.5], [0.3, 1.46], [0.5, 1.14], [0.64, 0.62], [0.5, 0.44], [0.34, 0.56], [0.2, 0.76], [0.12, 1.1]]} d={0.14} c={DA.vua} pos={[0, 0, 0.3]} />
        {/* hai bàn tay dẹt ôm chuôi, ngang ngực */}
        <Da pts={[[-0.2, 1.1], [-0.12, 1.06], [0.1, 1.06], [0.18, 1.12], [0.16, 1.2], [0.0, 1.23], [-0.16, 1.2]]} d={0.1} c={DA.cot} pos={[-0.02, 0, 0.42]} />
        <Da pts={[[-0.16, 1.24], [-0.08, 1.2], [0.14, 1.2], [0.22, 1.26], [0.2, 1.34], [0.04, 1.37], [-0.12, 1.33]]} d={0.1} c={DA.sang} pos={[0.02, 0, 0.47]} />
        {/* rêu: vài mảng nhỏ không đều ở chân áo */}
        <Da pts={[[0, 0], [0.18, 0.02], [0.24, 0.1], [0.08, 0.14], [-0.04, 0.07]]} d={0.04} c={DA.reu} pos={[0.3, 0.02, 0.3]} />
        <Da pts={[[0, 0], [0.1, -0.01], [0.13, 0.08], [0.02, 0.1]]} d={0.04} c={DA.reu} pos={[-0.5, 0.06, 0.28]} />
      </group>
      <Da pts={[[0, 0], [0.3, 0.01], [0.34, 0.07], [0.12, 0.1]]} d={0.04} c={DA.reu} pos={[-0.3, 0.44, 0.52]} />
      {/* vết đời sống: chén đá và nến cụt đang cháy dưới chân bệ */}
      <FacetLathe profile={[[0.16, 0], [0.2, 0.06], [0.24, 0.16], [0.2, 0.18], [0.14, 0.15], [0.14, 0.14]]} sides={8} pos={[1.15, 0, 0.9]} color={DA.sang} contact={false} />
      <B p={[1.15, 0.22, 0.9]} s={[0.07, 0.14, 0.07]} c="#d8cbb4" />
      <B p={[1.15, 0.34, 0.9]} s={[0.035, 0.08, 0.035]} c="#ffe3a0" cast={false} recv={false} />
      {/* mẻ vỡ rơi dưới bệ */}
      <Da pts={[[0, 0], [0.5, 0], [0.46, 0.22], [0.06, 0.26]]} d={0.4} c={DA.toi} pos={[-1.3, 0, 1.0]} ry={0.6} />
    </group>
  );
};
const C = {
  da: '#b3a9a1', daSang: '#c9c0b8', daToi: '#8e8590', gay: '#6f6677', chan: '#9d948f', khe: '#6a6270', reu: '#7d8466', toi: '#4f4757',
};

/** đa giác phẳng đùn dày d (mặt xy, dày theo z, tâm ở z=0); rotX = -PI/2 thì đa giác nằm ngang (x, -z) */
// kho:ok đa giác đùn cho mép vỡ và vòm, kho chưa có helper này
const Da_2: React.FC<{pts: [number, number][]; d: number; c: string; pos?: V3; rotY?: number; rotX?: number; cast?: boolean}> = /* kho:ok đa giác đùn mép vỡ, không phải đá */ ({pts, d, c, pos = [0, 0, 0], rotY = 0, rotX = 0, cast = true}) => {
  const g = useMemo(() => {
    const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath();
    const gg = new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: false}); gg.translate(0, 0, -d / 2); return gg;
  }, [JSON.stringify(pts), d]);
  return <mesh geometry={g} position={pos} rotation={[rotX, rotY, 0]} castShadow={cast} receiveShadow><meshLambertMaterial color={c} /></mesh>;
};

// ------------------------------------------------------------------ 1. DÃY BA CỘT CÓ XÀ NGANG
const Cot: React.FC<{x: number; z?: number; h: number[]; ton: string[]; seed: number}> = ({x, z = 0, h, ton, seed}) => {
  const r = rnd(seed);
  let y = 0.2;
  const drums = h.map((hh, i) => { const y0 = y; y += hh; return {y0, y1: y, c: ton[i % ton.length], rad: 0.235 - 0.012 * i - r() * 0.006}; });
  const top = y;
  return (
    <group position={[x, 0, z]} rotation={[0, (r() - 0.5) * 0.06, 0]}>
      {/* bệ vuông và gờ tròn chân cột */}
      <B p={[0, 0.06, 0]} s={[0.66 + r() * 0.04, 0.12, 0.64]} c={C.chan} />
      <FacetLathe profile={[[0.3, 0.12], [0.3, 0.16], [0.26, 0.2]]} sides={10} color={C.daSang} tones={[1, 0.92]} contact={false} />
      {drums.map((d, i) => (
        <group key={i}>
          <FacetLathe profile={[[d.rad, d.y0], [d.rad - 0.012, d.y1 - 0.012]]} sides={10} color={d.c} tones={[1.0, 0.94, 0.88]} contact={false} />
          {/* khe giữa hai đốt: vòng tối mảnh, lệch nhịp */}
          {i > 0 ? <FacetLathe profile={[[d.rad + 0.006, d.y0 - 0.012], [d.rad + 0.006, d.y0 + 0.012]]} sides={10} color={C.khe} contact={false} /> : null}
        </group>
      ))}
      {/* đầu cột: cổ loe và bản đỉnh vuông */}
      <FacetLathe profile={[[0.2, top], [0.24, top + 0.05], [0.33, top + 0.16]]} sides={10} color={C.daSang} tones={[1, 0.95]} contact={false} />
      <B p={[0, top + 0.21, 0]} s={[0.76, 0.1, 0.74]} c={C.da} />
      {/* một vệt rêu ở chân cột */}
      {seed % 2 ? <B p={[0.12, 0.125, 0.31]} s={[0.22, 0.025, 0.03]} c={C.reu} cast={false} /> : null}
    </group>
  );
};

/** Dãy ba cột tròn đỡ một đoạn xà ngang, đầu xà bên phải gãy lởm chởm; một khối đá rụng nằm chân cột ngoài cùng. */
// kho:ok dãy cột nguyên ngoài trời, kho chưa có
export const WdgDayCot: React.FC<{pos?: V3; rotY?: number; seed?: number}> = /* kho:ok dãy cột nguyên ngoài trời */ ({pos = [0, 0, 0], rotY = 0, seed = 7}) => {
  const xs = [-1.75, -0.05, 1.7];
  const topY = 0.2 + 1.86 + 0.26;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Cot x={xs[0]} h={[0.62, 0.66, 0.58]} ton={[C.da, C.daSang, C.da]} seed={seed} />
      <Cot x={xs[1]} h={[0.66, 0.58, 0.62]} ton={[C.daSang, C.da, C.daSang]} seed={seed + 1} />
      <Cot x={xs[2]} h={[0.58, 0.68, 0.6]} ton={[C.da, C.daSang, C.da]} seed={seed + 2} />
      {/* xà ngang hai tầng: thân xà và gờ trên nhô ra */}
      <B p={[-0.5, topY + 0.13, 0]} s={[3.5, 0.26, 0.56]} c={C.da} />
      <B p={[-0.55, topY + 0.3, 0]} s={[3.2, 0.1, 0.62]} c={C.daSang} />
      {/* mặt trước xà: hai đường mạch dọc không đều */}
      <B p={[-1.2, topY + 0.13, 0.285]} s={[0.012, 0.24, 0.01]} c={C.khe} cast={false} />
      <B p={[0.35, topY + 0.13, 0.285]} s={[0.012, 0.24, 0.01]} c={C.khe} cast={false} />
      {/* đầu xà gãy: hai mảng nhọn lớn một sắc tối, lộ chiều dày */}
      <Da_2 pts={[[0, 0], [0.62, 0], [0.62, 0.1], [0.5, 0.19], [0.55, 0.26], [0.3, 0.2], [0.14, 0.26], [0, 0.26]]} d={0.56} c={C.gay} pos={[1.25, topY, 0]} />
      <Da_2 pts={[[0, 0], [0.4, 0], [0.34, 0.1], [0.18, 0.06], [0.08, 0.1]]} d={0.62} c={C.toi} pos={[1.2, topY + 0.26, 0]} />
      {/* khối đá rụng nằm chân cột ngoài cùng, và mảnh vụn */}
      <B p={[2.25, 0.14, 0.55]} s={[0.55, 0.28, 0.4]} c={C.gay} r={[0, 0.5, 0.08]} />
      <B p={[2.55, 0.06, 0.2]} s={[0.22, 0.12, 0.18]} c={C.daToi} r={[0.1, 1.0, 0.05]} />
      <B p={[-2.35, 0.05, 0.4]} s={[0.2, 0.1, 0.16]} c={C.daToi} r={[0, 0.3, 0.1]} />
    </group>
  );
};

// ------------------------------------------------------------------ 2. HAI VÒM CUỐN ĐỔ
const arc = (cx: number, cy: number, R: number, a0: number, a1: number, n = 10): [number, number][] =>
  Array.from({length: n + 1}, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + R * Math.cos(a), cy + R * Math.sin(a)] as [number, number]; });

/** Hai vòm cuốn liền nhau chung một trụ giữa; vòm phải gãy mất nửa trên, chỉ còn gốc trụ cụt; vòm trái nứt một đá đỉnh. */
// kho:ok vòm cuốn đổ, kho chưa có
export const WdgHaiVomDo: React.FC<{pos?: V3; rotY?: number; seed?: number}> = /* kho:ok vòm cuốn đổ */ ({pos = [0, 0, 0], rotY = 0, seed = 5}) => {
  const r = rnd(seed);
  const Ro = 1.05, Ri = 0.75, ys = 1.3, d = 0.5, cx2 = Ro + Ri, xm = cx2 / 2;
  const aM = Math.acos(xm / Ro), thC = 1.2, thI = 0.95;
  const wall = useMemo<[number, number][]>(() => [
    [-Ro, 0], [-Ro, ys],
    ...arc(0, ys, Ro, Math.PI, aM),
    ...arc(cx2, ys, Ro, Math.PI - aM, thC),
    [cx2 + Ro * Math.cos(thC) - 0.06, ys + Ro * Math.sin(thC) - 0.13],
    [cx2 + Ro * Math.cos(thC) - 0.18, ys + Ro * Math.sin(thC) - 0.22],
    [cx2 + Ri * Math.cos(thI) + 0.05, ys + Ri * Math.sin(thI) + 0.1],
    ...arc(cx2, ys, Ri, thI, Math.PI),
    [Ro, 0], [Ri, 0], [Ri, ys],
    ...arc(0, ys, Ri, 0, Math.PI),
    [-Ri, 0],
  ], []);
  const mach = useMemo(() => {
    const out: {cx: number; a: number}[] = [];
    [[0, 0.2, Math.PI - 0.25], [cx2, Math.PI - aM + 0.1, thC + 0.4]].forEach(([cx, a0, a1], k) => {
      for (let a = a0 + 0.12; a < a1; a += 0.28 + r() * 0.1) out.push({cx, a: k ? Math.min(a, Math.PI - 0.2) : a});
    });
    return out.filter((m) => !(m.cx > 0 && m.a < thC - 0.05));
  }, []);
  const rm = (Ro + Ri) / 2, bt = Ro - Ri;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <group position={[-1.5, 0, 0]}>
        {/* tường vòm đùn: hai vòm chung trụ giữa, vòm phải gãy */}
        <Da_2 pts={wall} d={d} c={C.da} />
        {/* gốc trụ phải cụt, mép vỡ nhọn */}
        <Da_2 pts={[[cx2 + Ri, 0], [cx2 + Ro, 0], [cx2 + Ro, 0.62], [cx2 + Ro - 0.1, 0.9], [cx2 + Ro - 0.17, 0.72], [cx2 + Ri + 0.1, 1.02], [cx2 + Ri, 0.7]]} d={d} c={C.da} />
        {/* gờ đỡ vòm (impost) nhô ra ở chỗ vòm bắt đầu cong */}
        <B p={[-Ro + 0.0, ys - 0.04, 0]} s={[bt + 0.16, 0.1, d + 0.1]} c={C.daSang} />
        <B p={[xm, ys - 0.04, 0]} s={[bt + 0.16, 0.1, d + 0.1]} c={C.daSang} />
        {/* mạch đá xuyên tâm trên mặt trước vòm (không đều) */}
        {mach.map((m, i) => (
          <B key={i} p={[m.cx + rm * Math.cos(m.a), ys + rm * Math.sin(m.a), d / 2 + 0.006]} s={[bt * 0.98, 0.012, 0.01]} c={C.khe} cast={false} r={[0, 0, m.a]} />
        ))}
        {/* đá đỉnh vòm trái nứt, lệch xuống */}
        <B p={[0.02, ys + (Ro + Ri) / 2 + 0.02, 0.0]} s={[0.26, bt + 0.06, d + 0.06]} c={C.daSang} r={[0, 0, 0.05]} />
        <B p={[0.02, ys + Ro + 0.01, 0.0]} s={[0.08, 0.1, d + 0.07]} c={C.gay} cast={false} r={[0, 0, 0.2]} />
        {/* đá bậc nền chạy dưới chân vòm */}
        <B p={[1.35, 0.05, 0]} s={[4.3, 0.1, d + 0.14]} c={C.chan} />
        <B p={[-Ro + 0.02, 0.15, d / 2 + 0.01]} s={[0.012, 0.3, 0.01]} c={C.khe} cast={false} />
        {/* đá vòm rụng nằm dưới vòm phải và mảnh vụn */}
        <B p={[2.35, 0.17, 0.75]} s={[0.55, 0.34, 0.42]} c={C.gay} r={[0, 0.6, 0.15]} />
        <B p={[2.8, 0.09, 0.55]} s={[0.26, 0.17, 0.2]} c={C.daToi} r={[0.2, 0.3, 0.1]} />
        <B p={[1.7, 0.05, 0.62]} s={[0.15, 0.09, 0.12]} c={C.daToi} r={[0.1, 1.1, 0]} />
        {/* rêu ở chân trụ giữa */}
        <B p={[xm - 0.1, 0.115, d / 2 + 0.07]} s={[0.32, 0.03, 0.04]} c={C.reu} cast={false} />
      </group>
    </group>
  );
};

// ------------------------------------------------------------------ 3. KHỐI ĐÁ CHẠM BĂNG RĂNG
/** Khối đá cận trái: bệ rộng, thân chia hai tầng, giữa là băng răng (dải tối có hàng khối nhỏ nhô ra, mất mấy chiếc), nắp trên vát cạnh, sứt một góc. */
// kho:ok khối đá chạm băng răng, kho chưa có
export const WdgKhoiDaBangRang: React.FC<{pos?: V3; rotY?: number; seed?: number}> = /* kho:ok khối đá chạm băng răng */ ({pos = [0, 0, 0], rotY = 0, seed = 3}) => {
  const r = rnd(seed);
  const W = 1.5, D = 1.05;
  const rangFront = useMemo(() => Array.from({length: 9}, (_, i) => ({x: -W / 2 + 0.13 + i * 0.158 + (r() - 0.5) * 0.012, miss: i === 6, h: 0.17 - r() * 0.02})), []);
  const rangSide = useMemo(() => Array.from({length: 6}, (_, i) => ({z: -D / 2 + 0.14 + i * 0.165 + (r() - 0.5) * 0.012, miss: i === 1})), []);
  const yDen = 0.5, hDen = 0.28;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* bệ thấp */}
      <B p={[0, 0.07, 0]} s={[W + 0.2, 0.14, D + 0.2]} c={C.chan} />
      {/* thân dưới */}
      <B p={[0, 0.25, 0]} s={[W, 0.22, D]} c={C.da} />
      {/* băng răng: dải tối thụt vào, rồi hàng răng nhô ở hai mặt thấy */}
      <B p={[0, yDen + 0.0, 0]} s={[W - 0.02, hDen, D - 0.02]} c={C.daToi} />
      {rangFront.map((t, i) => t.miss ? null : <B key={`f${i}`} p={[t.x, yDen, D / 2 - 0.015]} s={[0.1, t.h, 0.07]} c={C.daSang} />)}
      {rangSide.map((t, i) => t.miss ? null : <B key={`s${i}`} p={[W / 2 - 0.015, yDen, t.z]} s={[0.07, 0.17, 0.1]} c={C.daSang} />)}
      {/* dải gờ dưới và trên băng răng */}
      <B p={[0, 0.37, 0]} s={[W + 0.06, 0.04, D + 0.06]} c={C.daSang} />
      <B p={[0, yDen + hDen / 2 + 0.02, 0]} s={[W + 0.06, 0.04, D + 0.06]} c={C.daSang} />
      {/* thân trên */}
      <B p={[0, yDen + hDen / 2 + 0.04 + 0.19, 0]} s={[W, 0.38, D]} c={C.da} />
      {/* nắp trên: tấm sáng, vát cạnh trước (mặt nghiêng) và sứt một góc phải sau */}
      <Da_2 pts={[[-W / 2 - 0.1, -D / 2 - 0.1], [W / 2 + 0.1, -D / 2 - 0.1], [W / 2 + 0.1, D / 2 - 0.15], [W / 2 - 0.05, D / 2 + 0.1], [-W / 2 - 0.1, D / 2 + 0.1]].map(([x, z]) => [x, -z] as [number, number])} d={0.14} c={C.daSang} pos={[0, 1.13, 0]} rotX={-Math.PI / 2} />
      <B p={[0, 1.07, D / 2 + 0.06]} s={[W + 0.2, 0.06, 0.12]} c={C.da} r={[0.5, 0, 0]} />
      {/* vết nứt tối chạy từ nắp xuống và một mảng mất ở mép trên */}
      <B p={[-0.42, 0.9, D / 2 + 0.006]} s={[0.012, 0.3, 0.01]} c={C.khe} cast={false} r={[0, 0, 0.12]} />
      <B p={[0.2, 1.205, D / 2 - 0.1]} s={[0.35, 0.02, 0.22]} c={C.reu} cast={false} />
      {/* mảnh đá sứt rơi dưới chân */}
      <B p={[W / 2 + 0.28, 0.07, 0.4]} s={[0.26, 0.14, 0.2]} c={C.gay} r={[0, 0.5, 0.1]} />
      <B p={[-W / 2 - 0.2, 0.04, 0.55]} s={[0.14, 0.08, 0.11]} c={C.daToi} r={[0.1, 1.0, 0]} />
    </group>
  );
};

const DA_2 = {sang: '#908699', vua: '#857b8e', toi: '#7a7083', rat: '#6c6277', mang: '#5d5469', cot: '#c9c0cf', cotToi: '#b3a9bb', soi: ['#6f6575', '#827787', '#675e6e']};

/** Khối đá bo: tiết diện đa giác lớn (ít cạnh, mảng phẳng to) đùn dày d, mép bo nhẹ bằng bevel. rz = nghiêng trước mặt, ry = xoay quanh trục đứng.
 *  Tự hạ xuống để điểm thấp nhất chạm y0. Kèm MỘT mảng tối phẳng mỏng trên mặt trước (mang: đa giác nhỏ, toạ độ cùng hệ tiết diện). */
const Khoi: React.FC<{pts: [number, number][]; d: number; c: string; pos: V3; rz?: number; ry?: number; mang?: [number, number][]; cm?: string; bo?: number}> =
  ({pts, d, c, pos, rz = 0, ry = 0, mang, cm = DA_2.mang, bo = 0.09}) => {
    const g = useMemo(() => {
      const sh = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
      const gg = new THREE.ExtrudeGeometry(sh, {depth: d, bevelEnabled: true, bevelThickness: bo, bevelSize: bo, bevelSegments: 2, curveSegments: 1});
      gg.translate(0, 0, -d / 2); return gg;
    }, [JSON.stringify(pts), d, bo]);
    const mg = useMemo(() => {
      if (!mang) return null;
      const sh = new THREE.Shape(); mang.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
      return new THREE.ExtrudeGeometry(sh, {depth: 0.02, bevelEnabled: false});
    }, [JSON.stringify(mang)]);
    const minY = Math.min(...pts.map(([x, y]) => x * Math.sin(rz) + y * Math.cos(rz))) - bo;
    return (
      <group position={[pos[0], pos[1] - minY, pos[2]]} rotation={[0, ry, 0]}>
        <group rotation={[0, 0, rz]}>
          <mesh geometry={g} castShadow receiveShadow><meshLambertMaterial color={c} /></mesh>
          {mg ? <mesh geometry={mg} position={[0, 0, d / 2 + bo + 0.004]} receiveShadow><meshLambertMaterial color={cm} /></mesh> : null}
        </group>
      </group>
    );
  };

/** Đá nhỏ vỡ rơi dưới chân: một khối tiện thấp, một sắc. */
const Vun: React.FC<{pos: V3; r: number; seed: number; c?: string}> = ({pos, r, seed, c = DA_2.soi[seed % 3]}) =>
  <FacetLathe profile={[[r, 0], [r * 1.1, r * 0.35], [r * 0.8, r * 0.7], [0, r * 0.78]]} sides={7} color={c} pos={pos} rotY={seed} wobble={0.12} seed={seed} squash={0.8} tones={[0.86, 1, 1.1]} contact={false} />;

/** Đoạn cột đá cổ nằm nghiêng (dấu vết người): ba đoạn tiện xám nhạt, đầu gãy, một đốt chân vuông. Nằm theo trục x. */
const DoanCot: React.FC<{pos: V3; len: number; r: number; ry?: number; seed?: number}> = ({pos, len, r, ry = 0, seed = 3}) => (
  <group position={pos} rotation={[0, ry, 0]}>
    <group position={[-len / 2, r * 0.98, 0]} rotation={[0, 0, -Math.PI / 2]}>
      <FacetLathe profile={[[r * 1.12, 0], [r * 1.12, 0.07], [r, 0.12], [r, len * 0.5]]} sides={12} color={DA_2.cot} contact={false} tones={[1.0, 1.08, 0.88]} wobble={0.01} seed={seed} />
      <FacetLathe profile={[[r, len * 0.5], [r * 0.97, len * 0.8], [r * 0.9, len * 0.97]]} sides={12} color={DA_2.cotToi} contact={false} tones={[0.95, 0.82]} wobble={0.05} seed={seed + 2} />
    </group>
    <B p={[-len / 2 - 0.02, r * 0.18, 0]} s={[0.24, r * 0.36, r * 2.5]} c={DA_2.cotToi} r={[0, 0.1, 0]} />
  </group>
);

/* ---------- 1. ĐỐNG ĐÁ ĐỔ THẤP ---------- */
/** Năm khối đá tựa vào nhau: hai nằm đáy, một tảng cao nghiêng ở giữa, một gối lên trên bên phải, một thấp phía trước; mỗi khối đa giác 4–6 cạnh, một mảng tối phẳng. */
export const DongDaDo: React.FC<{pos?: V3; rotY?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0, seed = 11}) => { // kho:ok đống đá khối bo xám tím dựng bằng code; món kho là ảnh gen, sai loại (đồ cứng phải dựng lại)
  const r = rnd(seed), j = (k: number) => (r() - 0.5) * k;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* khối đáy trái: dẹt, dài */}
      <Khoi pts={[[-1.15, 0], [1.1, 0], [1.2, 0.8], [0.4, 1.05], [-1.0, 0.95]]} d={1.5} c={DA_2.vua} pos={[-1.7, 0, 0.1]} rz={0.17} ry={0.35 + j(0.1)} mang={[[0.1, 0.0], [1.15, 0.0], [1.2, 0.8], [0.9, 0.5]]} />
      {/* khối đáy phải */}
      <Khoi pts={[[-0.9, 0], [1.0, 0], [1.05, 0.7], [0.3, 0.95], [-0.8, 0.8]]} d={1.4} c={DA_2.toi} pos={[1.6, 0, 0.55]} rz={-0.1} ry={-0.3 + j(0.1)} />
      {/* tảng cao nghiêng giữa */}
      <Khoi pts={[[-0.7, 0], [0.7, 0], [0.82, 2.2], [-0.1, 2.55], [-0.62, 2.1]]} d={1.5} c={DA_2.sang} pos={[-0.15, 0, -0.35]} rz={-0.17} ry={0.2 + j(0.1)} mang={[[0.1, 0.0], [0.7, 0.0], [0.82, 2.2], [0.5, 2.3], [0.25, 1.2]]} cm={DA_2.rat} />
      {/* khối gối lên cao bên phải */}
      <Khoi pts={[[-0.85, 0], [0.85, 0], [1.0, 0.75], [0.1, 1.05], [-0.7, 0.85]]} d={1.2} c={DA_2.sang} pos={[1.0, 0.95, -0.2]} rz={0.3} ry={-0.2} />
      {/* khối thấp phía trước */}
      <Khoi pts={[[-0.8, 0], [0.8, 0], [0.9, 0.62], [0.2, 0.85], [-0.7, 0.72]]} d={1.1} c={DA_2.vua} pos={[-0.2, 0, 1.35]} rz={-0.06} ry={0.15} />
      {/* dấu vết đời sống: đoạn cột đá cổ nằm dưới chân đống, đá vụn rơi quanh */}
      <DoanCot pos={[0.6, 0, 2.5]} len={1.9} r={0.2} ry={0.1} />
      <Vun pos={[-2.9, 0, 1.4]} r={0.2} seed={3} /><Vun pos={[3.0, 0, 1.6]} r={0.15} seed={4} /><Vun pos={[2.4, 0, 2.3]} r={0.1} seed={5} />
    </group>
  );
};

/* ---------- 2. TẢNG ĐÁ TRÒN LỚN CẬN TRÁI ---------- */
/** MỘT khối tiện bo tròn: chân rộng, vai phình, đỉnh cắt dốc; ba dải tông (tối, vừa, sáng) tạo 3 mảng lớn; một tảng nhỏ bong ra nằm cạnh. */
export const TangDaTron: React.FC<{pos?: V3; rotY?: number; s?: number}> = ({pos = [0, 0, 0], rotY = 0, s = 1}) => ( // kho:ok tảng đá tròn khối tiện xám tím; món kho tang-da-tron là ảnh gen, đồ cứng phải dựng lại
  <group position={pos} rotation={[0, rotY, 0]} scale={s}>
    <FacetLathe profile={[[1.2, 0], [1.55, 0.4], [1.6, 0.95], [1.3, 1.5], [0.8, 1.8], [0.3, 1.9], [0, 1.9]]} sides={8} color={DA_2.vua} wobble={0.06} seed={7} squash={0.88} soft={0.7} tones={[0.8, 0.8, 0.93, 1.06, 1.12, 1.12]} />
    <FacetLathe profile={[[0.5, 0], [0.7, 0.2], [0.55, 0.45], [0, 0.5]]} sides={6} color={DA_2.toi} pos={[2.3, 0, -0.9]} wobble={0.1} seed={9} squash={0.85} tones={[0.85, 1, 1.1]} contact={false} />
    <Vun pos={[-1.9, 0, 1.0]} r={0.13} seed={6} /><Vun pos={[1.3, 0, 1.6]} r={0.09} seed={8} /><Vun pos={[-1.0, 0, 1.7]} r={0.07} seed={10} />
  </group>
);

/* ---------- 3. MỎM ĐÁ VAI VUÔNG ---------- */
/** Mỏm đá: thân vuông vức đáy rộng, mặt trên PHẲNG rộng cho người đứng, vai (mép trên) bo; một bậc đá thấp ở chân bên trái; mảng tối trên mặt trước; một đoạn cột nằm dưới chân. */
export const MomDaVaiVuong: React.FC<{pos?: V3; rotY?: number}> = ({pos = [0, 0, 0], rotY = 0}) => ( // kho:ok mỏm đá vai vuông mặt trên phẳng; món kho mom-da-vo-chai là đá vỏ chai viền lửa, sai kiểu
  <group position={pos} rotation={[0, rotY, 0]}>
    <Khoi pts={[[-1.7, 0], [1.75, 0], [1.68, 1.5], [1.25, 1.68], [1.2, 2.3], [-1.35, 2.3], [-1.55, 2.12]]} d={2.6} c={DA_2.vua} pos={[0, 0, 0]} bo={0.14}
      mang={[[-1.6, 0.0], [-0.5, 0.0], [-1.55, 1.1]]} cm={DA_2.toi} />
    {/* bậc đá thấp ở chân trái */}
    <Khoi pts={[[-1.0, 0], [1.0, 0], [0.9, 0.62], [-0.8, 0.7]]} d={1.5} c={DA_2.sang} pos={[-2.2, 0, 0.7]} rz={0.05} ry={0.2} bo={0.07} />
    {/* tảng nhỏ gãy dựa chân bên phải */}
    <Khoi pts={[[-0.55, 0], [0.6, 0], [0.55, 0.55], [-0.4, 0.6]]} d={0.9} c={DA_2.toi} pos={[2.1, 0, 1.2]} rz={-0.08} ry={-0.3} bo={0.06} />
    <DoanCot pos={[0.2, 0, 2.4]} len={2.0} r={0.19} ry={0.2} seed={5} />
    <Vun pos={[-3.2, 0, 1.8]} r={0.12} seed={12} /><Vun pos={[2.9, 0, 2.2]} r={0.1} seed={13} />
  </group>
);
const C_2 = {
  da: '#c9c0cf', daToi: '#9d93a6', daSang: '#d8d0dd', gay: '#7e7488', chan: '#b3a9bb', rung: '#8d8396', sanh: '#6f6575', reu: '#7d8466',
};

/** đa giác phẳng đùn dày d (mặt xy, dày theo z, tâm ở z=0) */
// kho:ok đa giác đùn cho mép vỡ, kho chưa có helper này (không phải đá)
const Da_3: React.FC<{pts: [number, number][]; d: number; c: string; pos?: V3; rotY?: number; cast?: boolean}> = /* kho:ok đa giác đùn mép vỡ, không phải đá */ ({pts, d, c, pos = [0, 0, 0], rotY = 0, cast = true}) => {
  const g = useMemo(() => {
    const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath();
    const gg = new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: false}); gg.translate(0, 0, -d / 2); return gg;
  }, [JSON.stringify(pts), d]);
  return <mesh geometry={g} position={pos} rotation={[0, rotY, 0]} castShadow={cast} receiveShadow><meshLambertMaterial color={c} /></mesh>;
};

/** Cột đá cổ gãy: bệ vuông hai bậc, thân tiện tám cạnh có rãnh dọc (rãnh lệch nhịp, không đều), thân gãy ở khoảng ba phần tư chiều cao:
 *  mép vỡ là hai mảng nhọn lớn một sắc tối, một mảng đá rụng nằm dưới chân, mảnh vụn, một vết rêu ở chân. */
// kho:ok cột gãy ngoài trời, kho chỉ có cột trong nhà đầu đệm
export const WdgCotDaGay: React.FC<{pos?: V3; rotY?: number; seed?: number}> = /* kho:ok cột gãy ngoài trời; kho chỉ có cột trong nhà đầu đệm */ ({pos = [0, 0, 0], rotY = 0, seed = 4}) => {
  const r = rnd(seed);
  const Rr = 0.2, apo = Rr * Math.cos(Math.PI / 8);
  const rainh = useMemo(() => {
    const out: {a: number; y0: number; y1: number}[] = [];
    for (let k = 0; k < 8; k++) {
      const a = 0.26 + Math.PI / 8 + (k * Math.PI) / 4;
      const dy = r() * 0.1;
      out.push({a, y0: 0.5 + dy * 0.4, y1: 1.1 + dy});
    }
    return out;
  }, [seed]);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* bệ hai bậc */}
      <B p={[0, 0.07, 0]} s={[0.78, 0.14, 0.74]} c={C_2.chan} r={[0, 0.03, 0]} />
      <B p={[0, 0.2, 0]} s={[0.56, 0.12, 0.54]} c={C_2.da} r={[0, -0.02, 0]} />
      <B p={[0, 0.275, 0]} s={[0.46, 0.03, 0.46]} c={C_2.daSang} cast={false} />
      {/* thân tiện: hơi thon lên trên */}
      <FacetLathe profile={[[0.2, 0.26], [0.2, 1.5]]} sides={8} color={C_2.da} tones={[1.0, 0.95, 0.9]} contact={false} />
      {/* rãnh dọc: dải tối mảnh trên mặt, cao thấp lệch */}
      {rainh.map((k, i) => {
        const cx = Math.cos(k.a), sz = Math.sin(k.a), h = k.y1 - k.y0, off = apo + 0.002;
        return [-0.045, 0.045].map((dd, j) => (
          <B key={`${i}-${j}`} p={[cx * off - sz * dd, 0.27 + k.y0 + h / 2, sz * off + cx * dd]} s={[0.01, h, 0.024]} c={C_2.daToi} cast={false} r={[0, -k.a, 0]} />
        ));
      })}
      {/* vòng gờ ở chỗ nối thân */}
      <FacetLathe profile={[[0.215, 0.58], [0.215, 0.64]]} sides={8} color={C_2.daSang} contact={false} />
      {/* phần gãy: hai mảng nhọn lớn, một sắc, mép vát chéo và lệch */}
      <Da_3 pts={[[-0.17, 0], [0.17, 0], [0.17, 0.05], [0.1, 0.1], [0.12, 0.22], [0.02, 0.07], [-0.06, 0.3], [-0.17, 0.12]]} d={0.26} c={C_2.gay} pos={[0, 1.5, 0]} />
      <Da_3 pts={[[-0.1, 0], [0.12, 0], [0.04, 0.09], [-0.03, 0.2]]} d={0.12} c={C_2.rung} pos={[0.04, 1.5, 0.13]} />
      {/* khe sáng nơi thân gãy tách */}
      <B p={[0.0, 1.5, 0.0]} s={[0.3, 0.015, 0.3]} c={C_2.sanh} cast={false} />
      {/* mảng đá rụng ngả bên chân: một đoạn thân ngắn nằm nghiêng */}
      <group position={[0.5, 0.17, 0.32]} rotation={[0, 0.5, Math.PI / 2 - 0.05]}>
        <FacetLathe profile={[[0.19, 0], [0.19, 0.36]]} sides={8} color={C_2.da} tones={[0.95]} contact={false} />
        <Da_3 pts={[[-0.17, 0.35], [0.17, 0.35], [0.1, 0.4], [0.03, 0.37], [-0.06, 0.45], [-0.12, 0.38]]} d={0.26} c={C_2.gay} pos={[0, 0, 0]} />
      </group>
      {/* mảnh vụn */}
      <B p={[-0.5, 0.05, 0.38]} s={[0.17, 0.1, 0.14]} c={C_2.rung} r={[0.1, 0.6, 0.15]} />
      <B p={[0.3, 0.04, -0.52]} s={[0.12, 0.07, 0.1]} c={C_2.gay} r={[0.2, 0.2, 0.1]} />
      <B p={[-0.2, 0.025, 0.55]} s={[0.08, 0.05, 0.07]} c={C_2.rung} r={[0.1, 1.1, 0]} />
      {/* rêu ở chân bệ */}
      <B p={[-0.2, 0.015, 0.38]} s={[0.3, 0.03, 0.09]} c={C_2.reu} cast={false} r={[0, 0.03, 0]} />
      <B p={[0.3, 0.145, 0.275]} s={[0.12, 0.03, 0.02]} c={C_2.reu} cast={false} />
    </group>
  );
};
