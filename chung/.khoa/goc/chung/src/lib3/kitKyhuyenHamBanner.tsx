import React, {useMemo} from 'react';
import * as THREE from 'three';
import {FacetLathe} from './look';
import {B} from './kit';
import {rnd} from './depth';

/** KIT ĐỒ 1, bối cảnh ham-banner (tập kyhuyen-1, phiếu P1204-02). Ba món KHỐI dựng hoàn toàn bằng code:
 *  CuaThepTron (cửa két tròn trên tấm tường), BanLamViecKimLoai (bàn phẳng hiện đại), ManHinhNhipTim (màn hình y tế trên xe đẩy).
 *  Không ảnh gen, không KhoiDun/KhoiTien/Pic2D/Sprite, không gradient. Đơn vị mét; mặt trước +z; chân ở y = 0. */
type V3 = [number, number, number];

const KE = {
  thepToi: '#46545f', thepGroove: '#37424c', thep: '#6c8092', thepSang: '#8499ab', thepTam: '#5b6e7f',
  tuong: '#8c9195', tuongToi: '#6f757a', nuoc: '#b4bdb7', xam: '#767d84', xamToi: '#5a6168', xamSang: '#9099a1',
  manHinh: '#2c4b3a', net: '#9ee0a8', luoi: '#3d6650', den: '#2b2f33', giay: '#d8d9d2', coc: '#8a7f6a',
};

/** Trụ tròn trục z, tâm p, bán kính r, dày d. */
const Cz: React.FC<{p: V3; r: number; d: number; c: string; n?: number; cast?: boolean}> = ({p, r, d, c, n = 40, cast = true}) => (
  <mesh position={p} rotation={[Math.PI / 2, 0, 0]} castShadow={cast} receiveShadow><cylinderGeometry args={[r, r, d, n]} /><meshLambertMaterial color={c} flatShading /></mesh>
);
/** Hình chữ nhật bo góc đùn, tâm (0,0), dày d, đặt ở p. */
const Rr: React.FC<{p: V3; w: number; h: number; rad: number; d: number; c: string; cast?: boolean}> = ({p, w, h, rad, d, c, cast = true}) => {
  const g = useMemo(() => {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2, r = Math.min(rad, w / 2, h / 2);
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false); s.lineTo(x + w, y + h - r);
    s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
    s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
    const gg = new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: false, curveSegments: 6}); gg.translate(0, 0, -d / 2); return gg;
  }, [w, h, rad, d]);
  return <mesh geometry={g} position={p} castShadow={cast} receiveShadow><meshLambertMaterial color={c} /></mesh>;
};
/** Đa giác đùn trong mặt xy (vệt nước, mảng nhọn). */
const Da: React.FC<{pts: [number, number][]; z: number; d: number; c: string}> = ({pts, z, d, c}) => { // kho:ok Da là đa giác đùn cho vệt, không phải đá
  const g = useMemo(() => {
    const sh = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
    const gg = new THREE.ExtrudeGeometry(sh, {depth: d, bevelEnabled: false}); gg.translate(0, 0, -d / 2); return gg;
  }, [JSON.stringify(pts), d]);
  return <mesh geometry={g} position={[0, 0, z]} receiveShadow><meshLambertMaterial color={c} /></mesh>;
};
/** Đoạn thẳng dày trong mặt xy, từ a tới b. */
const Seg: React.FC<{a: [number, number]; b: [number, number]; z: number; t: number; d: number; c: string; basic?: boolean}> = ({a, b, z, t, d, c, basic}) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  return <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z]} rotation={[0, 0, ang]}><boxGeometry args={[L + t * 0.6, t, d]} />{basic ? <meshBasicMaterial color={c} /> : <meshLambertMaterial color={c} />}</mesh>;
};

/* ============ 1. CỬA THÉP TRÒN KIỂU KÉT SẮT ============ */
export const CuaThepTron: React.FC<{pos?: V3; rotY?: number}> = ({pos = [0, 0, 0], rotY = 0}) => {
  const r = rnd(41), cy = 1.85, R = 1.45;
  const dinh = Array.from({length: 22}, (_, i) => {
    const a = (i / 22) * Math.PI * 2 + 0.07, k = 1.36 + (r() - 0.5) * 0.03;
    return {x: Math.cos(a) * k, y: Math.sin(a) * k, s: 0.034 + r() * 0.01, skip: i === 15};
  });
  const nan = [0, 1, 2, 3, 4, 5].map((i) => ({a: (i / 6) * Math.PI * 2 + 0.22}));
  const chot = (y: number) => <group position={[0.45, y, 0.62]}>
    <B p={[0, 0, 0]} s={[0.46, 0.34, 0.1]} c={KE.thepToi} />
    {[[-0.14, -0.1], [0.14, -0.1], [-0.14, 0.1], [0.14, 0.1], [0, 0.0]].map(([x, yy], i) => <Cz key={i} p={[x, yy, 0.07]} r={0.03} d={0.04} c={KE.thepSang} n={10} />)}
  </group>;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* tấm tường bê tông có chân đế */}
      <B p={[0, 1.9, 0]} s={[3.9, 3.8, 0.5]} c={KE.tuong} />
      <B p={[0, 0.07, 0.04]} s={[4.0, 0.14, 0.6]} c={KE.tuongToi} />
      <B p={[-1.95, 1.9, 0.27]} s={[0.1, 3.8, 0.06]} c={KE.tuongToi} />
      <Da pts={[[-1.55, 3.8], [-1.38, 3.8], [-1.42, 3.0], [-1.34, 2.5], [-1.4, 2.3], [-1.5, 2.9], [-1.58, 3.3]]} z={0.26} d={0.03} c={KE.nuoc} />
      <Da pts={[[1.2, 3.8], [1.4, 3.8], [1.34, 3.2], [1.28, 2.9], [1.2, 3.3]]} z={0.26} d={0.03} c={KE.nuoc} />
      {/* khung cửa: vành ngoài, rãnh, lá cửa */}
      <Cz p={[0, cy, 0.3]} r={R} d={0.2} c={KE.thepToi} />
      <Cz p={[0, cy, 0.4]} r={1.33} d={0.2} c={KE.thepGroove} />
      <Cz p={[0, cy, 0.46]} r={1.26} d={0.24} c={KE.thep} />
      <Cz p={[0, cy, 0.6]} r={1.1} d={0.06} c={KE.thepSang} />
      {dinh.map((d, i) => !d.skip && <group key={i} position={[d.x, cy + d.y, 0.42]}><Cz p={[0, 0, 0]} r={d.s} d={0.05} c={KE.thepSang} n={10} /></group>)}
      {/* tấm chữ D nổi, bên phải mở rộng hơn bên trái */}
      <group position={[0.05, cy, 0.64]}>
        <Rr p={[-0.12, 0, 0]} w={1.75} h={1.78} rad={0.42} d={0.07} c={KE.thepTam} />
        <Rr p={[-0.12, 0, 0.045]} w={1.5} h={1.52} rad={0.34} d={0.03} c={KE.thep} />
      </group>
      {chot(cy + 0.95)}{chot(cy - 0.95)}
      {/* vô lăng sáu cánh */}
      <group position={[0, cy, 0.72]}>
        <mesh castShadow receiveShadow><torusGeometry args={[0.36, 0.05, 8, 28]} /><meshLambertMaterial color={KE.thepSang} flatShading /></mesh>
        <Cz p={[0, 0, 0.0]} r={0.43} d={0.05} c={KE.thepToi} n={30} />
        {nan.map((n, i) => <Seg key={i} a={[0, 0]} b={[Math.cos(n.a) * 0.34, Math.sin(n.a) * 0.34]} z={0.05} t={0.045} d={0.05} c={KE.thepSang} />)}
        <Cz p={[0, 0, 0.09]} r={0.13} d={0.09} c={KE.thepToi} n={18} />
        <Cz p={[0, 0, 0.14]} r={0.06} d={0.03} c={KE.thepSang} n={12} />
      </group>
      {/* bản lề bên trái */}
      {[cy + 0.9, cy - 0.9].map((y, i) => <group key={i} position={[-R - 0.05, y, 0.42]}>
        <B p={[0.12, 0, 0]} s={[0.3, 0.5, 0.16]} c={KE.thepToi} />
        <mesh position={[-0.02, 0, 0.02]} castShadow><cylinderGeometry args={[0.1, 0.1, 0.6, 12]} /><meshLambertMaterial color={KE.thepGroove} flatShading /></mesh>
        <B p={[0.28, 0, 0.06]} s={[0.4, 0.3, 0.1]} c={KE.thepTam} />
      </group>)}
      {/* dấu vết đời sống: vệt trầy sáng trên lá cửa và hộp bảng điện bám tường */}
      <Seg a={[0.62, cy - 0.42]} b={[0.9, cy - 0.5]} z={0.78} t={0.015} d={0.01} c={KE.thepSang} />
      <B p={[1.75, 1.6, 0.36]} s={[0.22, 0.3, 0.12]} c={KE.xamToi} />
      <Cz p={[1.75, 1.7, 0.43]} r={0.025} d={0.03} c="#9ee0a8" n={8} />
    </group>
  );
};

/* ============ 2. BÀN LÀM VIỆC KIM LOẠI XÁM (hiện đại) ============ */
export const BanLamViecKimLoai: React.FC<{pos?: V3; rotY?: number}> = ({pos = [0, 0, 0], rotY = 0}) => { // kho:ok bàn phẳng hiện đại, kho chỉ có bàn kiểu cũ (có máy vô tuyến) hoặc bàn gỗ
  const r = rnd(52), W = 2.8, D = 1.0, H = 0.9;
  const chan = [[-W / 2 + 0.1, D / 2 - 0.1], [W / 2 - 0.1, D / 2 - 0.1], [-W / 2 + 0.1, -D / 2 + 0.1], [W / 2 - 0.1, -D / 2 + 0.1]];
  const giay = [0, 1, 2].map((i) => ({x: -0.5 + i * 0.07 + r() * 0.05, z: 0.1 + r() * 0.1, rot: (r() - 0.5) * 0.5, y: 0.012 * i}));
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* mặt bàn: tấm lớn và gờ dày thép gập */}
      <B p={[0, H - 0.03, 0]} s={[W, 0.06, D]} c={KE.xamSang} />
      <B p={[0, H - 0.11, 0.0]} s={[W - 0.06, 0.1, D - 0.06]} c={KE.xam} />
      {/* chân vuông, đế có tấm chân, thanh giằng thấp */}
      {chan.map(([x, z], i) => <group key={i}>
        <B p={[x, (H - 0.16) / 2, z]} s={[0.07, H - 0.16, 0.07]} c={KE.xamToi} />
        <B p={[x, 0.015, z]} s={[0.14, 0.03, 0.14]} c={KE.den} />
      </group>)}
      <B p={[0, 0.28, D / 2 - 0.1]} s={[W - 0.2, 0.05, 0.04]} c={KE.xam} />
      <B p={[0, 0.28, -D / 2 + 0.1]} s={[W - 0.2, 0.05, 0.04]} c={KE.xam} />
      <B p={[-W / 2 + 0.1, 0.28, 0]} s={[0.04, 0.05, D - 0.2]} c={KE.xam} />
      <B p={[W / 2 - 0.1, 0.28, 0]} s={[0.04, 0.05, D - 0.2]} c={KE.xam} />
      {/* ngăn kéo mỏng treo dưới mặt, lệch phải */}
      <B p={[0.75, H - 0.25, 0.0]} s={[0.8, 0.22, D - 0.14]} c={KE.xamToi} />
      <B p={[0.75, H - 0.25, D / 2 - 0.06]} s={[0.7, 0.16, 0.02]} c={KE.xam} />
      <B p={[0.75, H - 0.2, D / 2 - 0.045]} s={[0.22, 0.025, 0.02]} c={KE.xamSang} cast={false} />
      {/* việc làm dở: giấy xếp lệch, cốc, dây nguồn thòng xuống */}
      {giay.map((g, i) => <B key={i} p={[g.x, H + 0.006 + g.y, g.z]} s={[0.3, 0.004, 0.22]} r={[0, g.rot, 0]} c={KE.giay} />)}
      <FacetLathe profile={[[0.0, 0], [0.04, 0], [0.05, 0.02], [0.05, 0.1], [0.04, 0.1], [0.04, 0.02], [0.0, 0.02]]} sides={10} color={KE.coc} pos={[-0.95, H, -0.05]} />
      <B p={[1.2, H + 0.015, -0.2]} s={[0.28, 0.03, 0.2]} c={KE.den} />
      <B p={[1.2, H + 0.034, -0.2]} s={[0.24, 0.008, 0.16]} c={KE.xamToi} cast={false} />
      <B p={[W / 2 - 0.35, 0.5, -D / 2 + 0.06]} s={[0.012, 0.8, 0.012]} c={KE.den} cast={false} />
    </group>
  );
};

/* ============ 3. MÀN HÌNH NHỊP TIM (xe đẩy y tế) ============ */
export const ManHinhNhipTim: React.FC<{pos?: V3; rotY?: number}> = ({pos = [0, 0, 0], rotY = 0}) => {
  const W = 0.95, Hm = 0.72, cy = 1.5, zf = 0.075;
  const ecg: [number, number][] = [[-0.38, 0], [-0.28, 0], [-0.24, 0.05], [-0.2, 0], [-0.15, 0], [-0.12, -0.04], [-0.08, 0.24], [-0.03, -0.12], [0.01, 0], [0.1, 0], [0.15, 0.06], [0.2, 0], [0.26, 0], [0.3, -0.04], [0.33, 0.24], [0.37, -0.12], [0.4, 0]];
  const tay = [0, 1, 2, 3, 4].map((i) => (i / 5) * Math.PI * 2 + 0.3);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* chân sao năm cánh có bánh xe, cột trụ */}
      <Cz p={[0, 0.13, 0]} r={0.09} d={0.1} c={KE.den} n={12} />
      {tay.map((a, i) => <group key={i} rotation={[0, a, 0]}>
        <B p={[0.3, 0.1, 0]} s={[0.6, 0.06, 0.07]} c={KE.xamToi} />
        <mesh position={[0.58, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.05, 0.05, 0.04, 10]} /><meshLambertMaterial color={KE.den} flatShading /></mesh>
      </group>)}
      <mesh position={[0, 0.75, 0]} castShadow receiveShadow><cylinderGeometry args={[0.035, 0.04, 1.3, 10]} /><meshLambertMaterial color={KE.xam} flatShading /></mesh>
      {/* khớp nghiêng và thân máy: khung bo góc xám, kính tối, hộp sau */}
      <B p={[0, cy - 0.38, -0.02]} s={[0.2, 0.12, 0.1]} c={KE.xamToi} />
      <group position={[0, cy, 0]} rotation={[-0.07, 0, 0]}>
        <B p={[0, 0, -0.07]} s={[W - 0.2, Hm - 0.2, 0.12]} c={KE.xamToi} />
        <Rr p={[0, 0, 0]} w={W} h={Hm} rad={0.07} d={0.1} c={KE.xamSang} />
        <Rr p={[0, 0.03, zf]} w={W - 0.14} h={Hm - 0.2} rad={0.04} d={0.03} c={KE.den} />
        <Rr p={[0, 0.03, zf + 0.018]} w={W - 0.2} h={Hm - 0.26} rad={0.03} d={0.012} c={KE.manHinh} />
        {/* lưới mờ và đường điện tim, xanh lá sáng */}
        {[-0.14, 0.0, 0.14].map((y, i) => <Seg key={i} a={[-0.4, y + 0.03]} b={[0.4, y + 0.03]} z={zf + 0.026} t={0.004} d={0.002} c={KE.luoi} basic />)}
        {ecg.slice(1).map((pt, i) => <Seg key={i} a={[ecg[i][0], ecg[i][1] * 0.8 + 0.03]} b={[pt[0], pt[1] * 0.8 + 0.03]} z={zf + 0.03} t={0.016} d={0.004} c={KE.net} basic />)}
        {[-0.34, -0.2].map((x, i) => <Seg key={i} a={[x, 0.27]} b={[x + 0.09, 0.27]} z={zf + 0.03} t={0.012} d={0.004} c={KE.net} basic />)}
        {/* dải nút và đèn báo dưới màn */}
        <B p={[-0.3, -Hm / 2 + 0.045, zf]} s={[0.1, 0.03, 0.02]} c={KE.xamToi} />
        <B p={[-0.17, -Hm / 2 + 0.045, zf]} s={[0.1, 0.03, 0.02]} c={KE.xamToi} />
        <Cz p={[0.38, -Hm / 2 + 0.045, zf + 0.005]} r={0.016} d={0.02} c="#8fe39a" n={8} />
        <B p={[W / 2 - 0.04, 0.0, 0]} s={[0.05, 0.3, 0.02]} c={KE.xam} cast={false} />
      </group>
      {/* dây cáp cảm biến thòng từ thân máy xuống sàn */}
      <mesh castShadow><tubeGeometry args={[new THREE.CatmullRomCurve3([new THREE.Vector3(0.1, cy - 0.34, -0.08), new THREE.Vector3(0.26, cy - 0.8, -0.1), new THREE.Vector3(0.3, 0.3, 0.1), new THREE.Vector3(0.55, 0.03, 0.35), new THREE.Vector3(0.85, 0.02, 0.2)]), 30, 0.012, 6, false]} /><meshLambertMaterial color={KE.den} /></mesh>
    </group>
  );
};
const C = {
  tu: '#6f7f90', tuSang: '#7f90a1', tuToi: '#4d5a68', tuDam: '#3b4550', tay: '#a9b2ba', nhan: '#c9b45a', vet: '#8d9aa6',
  thung: '#8a846f', thungSang: '#9b957e', thungToi: '#5d5949', nep: '#6f6a58', chu: '#3f3c32', giay: '#c7c2ac', bang: '#b3a15c',
  ghe: '#8892a0', gheSang: '#9aa4b0', gheToi: '#5a6370', cao: '#2f353d',
};

/** thanh từ a tới b (3D), dày t */
const T: React.FC<{a: V3; b: V3; t?: number; c: string; cast?: boolean}> = ({a, b, t = 0.03, c, cast = true}) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), d = vb.clone().sub(va), len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  const m = va.clone().add(vb).multiplyScalar(0.5);
  return <mesh position={[m.x, m.y, m.z]} quaternion={q} castShadow={cast} receiveShadow><boxGeometry args={[t, len, t]} /><meshLambertMaterial color={c} /></mesh>;
};

// ------------------------------------------------------------------ 1. TỦ KIM LOẠI CAO
/** Tủ sắt cao hai cánh: chân đế tối, thân xanh xám, hai cánh lõm khung gờ, năm khe thoáng trên mỗi cánh, tay nắm đứng, ổ khoá,
 *  gờ nóc, sườn dọc bên hông, vết trầy sáng, nhãn vàng dán lệch, một cánh hơi lệch bản lề. */
export const HbTuKim: React.FC<{pos?: V3; rotY?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0, seed = 4}) => {
  const r = rnd(seed), W = 1.0, H = 1.9, D = 0.5, z = D / 2;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <B p={[0, 0.05, 0]} s={[W - 0.06, 0.1, D - 0.06]} c={C.tuDam} />
      <B p={[0, 0.1 + (H - 0.1) / 2, 0]} s={[W, H - 0.1, D]} c={C.tu} />
      <B p={[0, H + 0.02, 0.005]} s={[W + 0.04, 0.04, D + 0.04]} c={C.tuSang} />
      {/* hai cánh: tấm lồi nhẹ, khung gờ tối, tấm lõm bên trong */}
      {[-1, 1].map((s, i) => {
        const cx = s * 0.235, lech = i === 1 ? 0.012 : 0;
        return (
          <group key={i} position={[cx, 0.1 + 0.88, z + 0.012 + lech]}>
            <B p={[0, 0, 0]} s={[0.46, 1.74, 0.024]} c={i ? C.tuSang : '#78899a'} />
            <B p={[0, 0, 0.014]} s={[0.4, 1.68, 0.006]} c={C.tuToi} cast={false} />
            <B p={[0, 0, 0.019]} s={[0.375, 1.645, 0.006]} c={i ? '#7a8b9c' : '#72838f'} cast={false} />
            {/* khe thoáng trên */}
            {[0, 1, 2, 3, 4].map((k) => <B key={k} p={[0, 0.7 - k * 0.05, 0.024]} s={[0.26, 0.016, 0.006]} c={C.tuDam} cast={false} />)}
            {/* tay nắm đứng sát mép giữa */}
            <B p={[-s * 0.19, -0.05, 0.04]} s={[0.035, 0.2, 0.035]} c={C.tay} />
            <B p={[-s * 0.19, 0.06, 0.028]} s={[0.03, 0.03, 0.02]} c={C.tuToi} cast={false} />
            <B p={[-s * 0.19, -0.16, 0.028]} s={[0.03, 0.03, 0.02]} c={C.tuToi} cast={false} />
            {/* vết trầy */}
            <B p={[s * 0.07, -0.55 + r() * 0.1, 0.024]} s={[0.12 + r() * 0.06, 0.012, 0.005]} c={C.vet} cast={false} r={[0, 0, 0.3]} />
          </group>
        );
      })}
      <B p={[0, 0.98, z + 0.026]} s={[0.012, 1.72, 0.016]} c={C.tuDam} cast={false} />
      {/* ổ khoá + nhãn vàng dán lệch */}
      <B p={[0.055, 1.0, z + 0.055]} s={[0.04, 0.05, 0.02]} c={C.tuDam} cast={false} />
      <B p={[-0.3, 1.48, z + 0.04]} s={[0.12, 0.08, 0.004]} c={C.nhan} cast={false} r={[0, 0, 0.08]} />
      {/* sườn dọc hai bên hông */}
      {[-1, 1].map((s) => <B key={s} p={[s * (W / 2 + 0.008), 1.0, 0.0]} s={[0.012, 1.65, 0.07]} c={C.tuSang} cast={false} />)}
      {[-1, 1].map((s) => <B key={'f' + s} p={[s * (W / 2 + 0.008), 0.5, -0.12]} s={[0.012, 0.8, 0.07]} c={C.tuToi} cast={false} />)}
      {/* chân đế nhô, gạch chân đất */}
      {[-1, 1].map((s) => <B key={'c' + s} p={[s * 0.42, 0.015, z - 0.04]} s={[0.1, 0.03, 0.1]} c={C.cao} />)}
    </group>
  );
};

// ------------------------------------------------------------------ 2. CHỒNG THÙNG XÁM
/** Một thùng khaki xám: thân, nắp có gờ nhô, bốn nẹp góc, hai đai ngang, ván đóng chéo, tem chữ đen tối, lệch ngẫu nhiên. */
const Thung: React.FC<{pos: V3; s: V3; rotY?: number; seed: number; tem?: boolean}> = /* kho:ok thùng khaki xám có nẹp và nắp lệch như tranh; thùng kho là gỗ nâu */ ({pos, s, rotY = 0, seed, tem = true}) => {
  const r = rnd(seed), [w, h, d] = s, zf = d / 2, xf = w / 2;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <B p={[0, h / 2, 0]} s={[w, h, d]} c={C.thung} />
      {/* nắp nhô, lệch chút */}
      <B p={[(r() - 0.5) * 0.04, h + 0.025, (r() - 0.5) * 0.03]} s={[w + 0.07, 0.05, d + 0.07]} c={C.thungSang} />
      <B p={[0, 0.03, 0]} s={[w + 0.04, 0.06, d + 0.04]} c={C.thungToi} />
      {/* nẹp góc đứng */}
      {[[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([sx, sz], i) => <B key={i} p={[sx * (xf - 0.03), h / 2, sz * (zf - 0.03)]} s={[0.09, h - 0.02, 0.09]} c={C.nep} />)}
      {/* đai ngang mặt trước và mặt phải */}
      <B p={[0, h * 0.28, zf + 0.012]} s={[w - 0.1, 0.07, 0.024]} c={C.nep} />
      <B p={[0, h * 0.72, zf + 0.012]} s={[w - 0.1, 0.07, 0.024]} c={C.nep} />
      <B p={[xf + 0.012, h * 0.28, 0]} s={[0.024, 0.07, d - 0.1]} c={C.thungToi} />
      <B p={[xf + 0.012, h * 0.72, 0]} s={[0.024, 0.07, d - 0.1]} c={C.thungToi} />
      {/* ván chéo mặt trước */}
      <B p={[0, h * 0.5, zf + 0.018]} s={[Math.hypot(w - 0.16, h * 0.4), 0.05, 0.018]} c={C.nep} r={[0, 0, Math.atan2(h * 0.4, w - 0.16) * (r() > 0.5 ? 1 : -1)]} />
      {tem ? <>
        <B p={[-w * 0.2, h * 0.5 + 0.12, zf + 0.027]} s={[w * 0.22, 0.05, 0.004]} c={C.chu} cast={false} />
        <B p={[-w * 0.2, h * 0.5 + 0.12 - 0.07, zf + 0.027]} s={[w * 0.14, 0.03, 0.004]} c={C.chu} cast={false} />
        <B p={[w * 0.22, h * 0.5 - 0.15, zf + 0.027]} s={[0.14, 0.09, 0.004]} c={C.giay} cast={false} r={[0, 0, -0.06]} />
      </> : null}
      {/* vệt bẩn sáng ở cạnh */}
      <B p={[-xf + 0.03, h * 0.9, zf + 0.026]} s={[0.1, 0.012, 0.004]} c={C.thungSang} cast={false} />
    </group>
  );
};
/** Hai thùng xám lớn chồng lệch nhau (thùng trên xoay nhẹ, nhô ra một bên), một hộp bìa nhỏ trên cùng, một cuộn băng dính vàng rơi cạnh chân. */
export const HbChongThung: React.FC<{pos?: V3; rotY?: number}> = /* kho:ok chồng hai thùng xám lệch + hộp bìa, kho chưa có */ ({pos = [0, 0, 0], rotY = 0}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <Thung pos={[0, 0, 0]} s={[1.25, 0.66, 0.9]} seed={11} />
    <Thung pos={[0.1, 0.72, 0.02]} s={[1.05, 0.58, 0.8]} rotY={0.1} seed={17} tem={false} />
    <B p={[-0.2, 1.3 + 0.1, 0.0]} s={[0.4, 0.2, 0.34]} c={C.giay} r={[0, -0.25, 0]} />
    <B p={[-0.2, 1.3 + 0.2, 0.0]} s={[0.43, 0.025, 0.37]} c="#d6d1bb" r={[0, -0.25, 0]} />
    <B p={[-0.2, 1.3 + 0.1, 0.175]} s={[0.1, 0.05, 0.004]} c={C.chu} cast={false} r={[0, -0.25, 0]} />
    <FacetLathe pos={[0.75, 0, 0.62]} profile={[[0.05, 0], [0.07, 0.01], [0.07, 0.05], [0.05, 0.055]]} sides={9} color={C.bang} tones={[0.9, 1.1]} />
  </group>
);

// ------------------------------------------------------------------ 3. GHẾ ĐẨU KIM LOẠI
/** Ghế đẩu sắt mặt tròn đệm mỏng, bốn chân ống doãng, vòng giằng ở giữa, bốn mũ cao su ở chân, mặt có vết tróc sơn sáng. */
export const HbGheDau: React.FC<{pos?: V3; rotY?: number; seed?: number}> = /* kho:ok ghế sắt xám mặt tròn có vòng giằng; ghế kho là gỗ/du mục */ ({pos = [0, 0, 0], rotY = 0, seed = 6}) => {
  const r = rnd(seed), H = 0.62;
  const legs = [0, 1, 2, 3].map((i) => (i / 4) * Math.PI * 2 + 0.4 + r() * 0.05);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <FacetLathe profile={[[0.0, H], [0.2, H], [0.215, H + 0.02], [0.2, H + 0.05], [0.0, H + 0.05]]} sides={14} color={C.gheSang} tones={[1.12, 1, 0.82]} contact={false} />
      <FacetLathe profile={[[0.0, H - 0.02], [0.19, H - 0.02], [0.2, H]]} sides={14} color={C.gheToi} contact={false} />
      {legs.map((a, i) => (
        <T key={i} a={[Math.cos(a) * 0.15, H - 0.02, Math.sin(a) * 0.15]} b={[Math.cos(a) * (0.24 + r() * 0.01), 0.02, Math.sin(a) * (0.24 + r() * 0.01)]} t={0.035} c={i % 2 ? C.ghe : C.gheToi} />
      ))}
      {legs.map((a, i) => <B key={'m' + i} p={[Math.cos(a) * 0.245, 0.012, Math.sin(a) * 0.245]} s={[0.06, 0.024, 0.06]} c={C.cao} />)}
      {/* vòng giằng: bốn thanh nối bốn chân ở độ cao 0.24 */}
      {legs.map((a, i) => {
        const a1 = legs[(i + 1) % 4], R = 0.206;
        return <T key={'v' + i} a={[Math.cos(a) * R, 0.24, Math.sin(a) * R]} b={[Math.cos(a1) * R, 0.24, Math.sin(a1) * R]} t={0.028} c={C.gheToi} />;
      })}
      <B p={[0.08, H + 0.052, 0.06]} s={[0.07, 0.004, 0.035]} c="#b9c1c9" cast={false} r={[0, 0.5, 0]} />
      <B p={[-0.1, H + 0.052, -0.05]} s={[0.04, 0.004, 0.02]} c="#b9c1c9" cast={false} r={[0, -0.3, 0]} />
    </group>
  );
};

const M = {
  than: '#6d7580', thanToi: '#4b525b', thanSang: '#8b939d', ong: '#3c4249', kinh: '#2a3037', den: '#a5d17c',
  chan: '#59616b', chanSang: '#7a838e', dau: '#454c55', cap: '#2f3237', capSang: '#4a4e55',
  lo: '#8993a0', loToi: '#667180', loTam: '#4f5864', khung: '#59626d',
};

/** thanh nối hai điểm: B quay theo hướng từ a tới b (cho chân ba chân, tay quay). */
const Bar: React.FC<{a: V3; b: V3; w: number; c: string; d?: number; cast?: boolean}> = ({a, b, w, c, d, cast = true}) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), dir = vb.clone().sub(va), len = dir.length();
  const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()));
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  return <B p={[mid.x, mid.y, mid.z]} s={[w, len, d ?? w]} r={[e.x, e.y, e.z]} c={c} cast={cast} />;
};

/* ============================ 1. MÁY QUAY TRÊN CHÂN BA CHÂN ============================ */
/** Ống kính: khối tiện nằm ngang (trục z), vành loe phía trước. */
const OngKinh: React.FC<{pos: V3}> = ({pos}) => (
  <group position={pos} rotation={[Math.PI / 2, 0, 0]}>
    <FacetLathe profile={[[0.085, 0], [0.085, 0.14], [0.1, 0.16], [0.125, 0.3]]} sides={10} color={M.ong} tones={[1, 0.9, 1.1]} contact={false} />
    <FacetLathe profile={[[0.1, 0.3], [0.1, 0.31], [0.05, 0.31]]} sides={10} color={M.kinh} contact={false} />
  </group>
);

/** Đầu máy: thân hộp, khung ngắm lồi sau, quai xách, đèn báo, pin phía sau, vành che nắng hình hộp loe. */
const DauMay: React.FC = () => (
  <group>
    <B p={[0, 0, 0]} s={[0.3, 0.3, 0.52]} c={M.than} />
    <B p={[0, -0.145, 0]} s={[0.26, 0.02, 0.5]} c={M.thanToi} cast={false} />
    <B p={[-0.02, 0.19, 0.0]} s={[0.22, 0.08, 0.34]} c={M.thanSang} />
    <B p={[0, 0.245, 0.0]} s={[0.04, 0.04, 0.3]} c={M.thanToi} cast={false} />
    <B p={[0, 0.205, 0.17]} s={[0.04, 0.06, 0.03]} c={M.thanToi} cast={false} />
    <B p={[0, 0.205, -0.17]} s={[0.04, 0.06, 0.03]} c={M.thanToi} cast={false} />
    {/* khung ngắm gác sau bên trái */}
    <B p={[-0.17, 0.07, -0.14]} s={[0.1, 0.1, 0.24]} c={M.thanToi} />
    <B p={[-0.17, 0.07, -0.28]} s={[0.12, 0.12, 0.05]} c={M.ong} cast={false} />
    {/* pin phía sau và tấm hông */}
    <B p={[0.02, -0.02, -0.33]} s={[0.24, 0.22, 0.14]} c={M.thanToi} />
    <B p={[0.02, 0.05, -0.405]} s={[0.17, 0.02, 0.01]} c={M.thanSang} cast={false} />
    <B p={[0.156, 0.02, 0.06]} s={[0.012, 0.16, 0.26]} c={M.thanSang} cast={false} />
    <B p={[0.162, 0.02, 0.06]} s={[0.012, 0.06, 0.12]} c={M.ong} cast={false} />
    {/* hộp băng phía trước và đèn báo */}
    <B p={[0, 0.0, 0.3]} s={[0.22, 0.2, 0.1]} c={M.thanToi} />
    <B p={[0.05, 0.08, 0.356]} s={[0.025, 0.025, 0.012]} c={M.den} cast={false} />
    <OngKinh pos={[0, -0.01, 0.34]} />
    {/* vành che nắng: hai tấm loe */}
    <B p={[0, 0.115, 0.58]} s={[0.26, 0.012, 0.18]} c={M.ong} r={[-0.18, 0, 0]} cast={false} />
    <B p={[-0.12, 0.0, 0.58]} s={[0.012, 0.22, 0.18]} c={M.ong} r={[0, 0.18, 0]} cast={false} />
  </group>
);

/** MÁY QUAY CŨ TRÊN CHÂN BA CHÂN. pos = tâm ba chân dưới đất; máy nhìn về +z; rotY ~ 0.5 để thấy hai mặt. */
export const MayQuayChanBa: React.FC<{pos?: V3; rotY?: number; s?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0.5, s = 1, seed = 3}) => {
  const R = rnd(seed), top = 1.34;
  const feet: V3[] = [[0.0, 0, 0.68 + R() * 0.06], [-0.62 - R() * 0.06, 0, -0.34], [0.58 + R() * 0.06, 0, -0.38 - R() * 0.05]];
  return (
    <group position={pos} rotation={[0, rotY, 0]} scale={s}>
      {/* chân: ba thanh thép, mỗi chân hai đoạn (ống ngoài to, ống trong mảnh) và đầu cao su */}
      {feet.map((f, i) => {
        const t: V3 = [f[0] * 0.07, top - 0.06, f[2] * 0.07], m: V3 = [f[0] * 0.55, top * 0.45, f[2] * 0.55];
        return <group key={i}>
          <Bar a={t} b={m} w={0.05} c={M.chan} />
          <Bar a={m} b={[f[0], 0.04, f[2]]} w={0.034} c={M.chanSang} />
          <B p={[m[0], m[1], m[2]]} s={[0.07, 0.05, 0.07]} c={M.dau} cast={false} />
          <B p={[f[0], 0.02, f[2]]} s={[0.07, 0.04, 0.09]} c={M.cap} />
        </group>;
      })}
      {/* thanh giằng giữa chân (tam giác nằm thấp) */}
      {feet.map((f, i) => { const g = feet[(i + 1) % 3], u = (top - 0.06 - 0.55) / (top - 0.06 - 0.04), k = 0.07 * (1 - u) + u;
        return <Bar key={i} a={[f[0] * k, 0.55, f[2] * k]} b={[g[0] * k, 0.55, g[2] * k]} w={0.018} c={M.dau} />; })}
      {/* đế đầu ba chân, trục giữa, đầu xoay */}
      <B p={[0, top - 0.09, 0]} s={[0.2, 0.06, 0.2]} c={M.dau} />
      <FacetLathe profile={[[0.05, top - 0.06], [0.05, top + 0.02], [0.075, top + 0.04], [0.075, top + 0.08]]} sides={8} color={M.chan} contact={false} />
      <B p={[0, top + 0.1, 0]} s={[0.22, 0.04, 0.3]} c={M.thanToi} />
      {/* tay quay: thanh dài chúc xuống phía sau bên trái, đầu cầm đen */}
      <Bar a={[-0.08, top + 0.04, -0.04]} b={[-0.5, top - 0.2, -0.3]} w={0.024} c={M.dau} />
      <Bar a={[-0.42, top - 0.15, -0.25]} b={[-0.62, top - 0.28, -0.38]} w={0.04} c={M.cap} />
      <group position={[0, top + 0.27, 0.03]} rotation={[0.04, 0, 0.02]}><group scale={1.3}><DauMay /></group></group>
    </group>
  );
};

/* ============================ 2. CUỘN DÂY CÁP ============================ */
/** CUỘN DÂY CÁP ĐIỆN TRÊN KHUNG: tang quấn dây (khối tiện, trục z), hai má, lõi, khung chân và quai xách, đầu dây buông ra sàn. */
export const CuonDayCap: React.FC<{pos?: V3; rotY?: number; s?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0.5, s = 1, seed = 5}) => {
  const R = rnd(seed), cy = 0.5;
  /** đường dây trên sàn: chuỗi đoạn nối nhau, uốn nhẹ, mỗi đoạn dài ngắn khác nhau */
  const day: {a: V3; b: V3}[] = [];
  let x = 0.05, z = 0.38, ang = 0.5;
  for (let i = 0; i < 11; i++) { const l = 0.16 + R() * 0.14; ang = 0.5 + Math.sin(i * 0.9 + R()) * 1.1; const nx = x + Math.cos(ang) * l, nz = z + Math.sin(ang) * l; day.push({a: [x, 0.022, z], b: [nx, 0.022, nz]}); x = nx; z = nz; }
  return (
    <group position={pos} rotation={[0, rotY, 0]} scale={s}>
      {/* tang: má sau, lõi, dây quấn, má trước (trục z) */}
      <group position={[0, cy, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <FacetLathe profile={[[0.0, -0.17], [0.42, -0.17], [0.42, -0.14], [0.0, -0.14]]} sides={14} color={M.lo} tones={[1, 1.1, 0.9]} contact={false} />
        <FacetLathe profile={[[0.17, -0.14], [0.17, 0.14]]} sides={10} color={M.loTam} contact={false} />
        <FacetLathe profile={[[0.35, -0.14], [0.35, -0.04], [0.33, 0.0], [0.35, 0.05], [0.35, 0.14]]} sides={14} color={M.cap} tones={[0.95, 1.1, 0.9, 1.05]} contact={false} />
        <FacetLathe profile={[[0.0, 0.14], [0.42, 0.14], [0.42, 0.17], [0.0, 0.17]]} sides={14} color={M.lo} tones={[1, 1.1, 0.9]} contact={false} />
        {/* mâm giữa: moay-ơ và ba cánh cứng ở má trước */}
        <FacetLathe profile={[[0.0, 0.17], [0.09, 0.17], [0.09, 0.2], [0.0, 0.2]]} sides={8} color={M.loToi} contact={false} />
      </group>
      {[0, 1, 2].map((k) => <B key={k} p={[Math.cos(k * 2.094 + 0.5) * 0.2, cy + Math.sin(k * 2.094 + 0.5) * 0.2, 0.176]} s={[0.05, 0.2, 0.012]} r={[0, 0, k * 2.094 + 0.5 - Math.PI / 2]} c={M.loToi} cast={false} />)}
      {/* khung: hai chân chữ A hai bên má, đế dài chạm đất, quai xách trên */}
      {([1, -1] as const).map((sd) => <group key={sd}>
        <B p={[0, 0.025, sd * 0.25]} s={[0.78, 0.05, 0.05]} c={M.khung} />
        <B p={[-0.3, 0.025, sd * 0.25]} s={[0.05, 0.05, 0.14]} c={M.cap} />
        <B p={[0.3, 0.025, sd * 0.25]} s={[0.05, 0.05, 0.14]} c={M.cap} />
        <Bar a={[-0.3, 0.05, sd * 0.25]} b={[0, cy, sd * 0.25]} w={0.035} c={M.khung} />
        <Bar a={[0.3, 0.05, sd * 0.25]} b={[0, cy, sd * 0.25]} w={0.035} c={M.khung} />
        <Bar a={[0, cy, sd * 0.25]} b={[0, cy + 0.5, sd * 0.2]} w={0.03} c={M.khung} />
      </group>)}
      <B p={[0, cy + 0.52, 0]} s={[0.04, 0.04, 0.46]} c={M.cap} />
      <B p={[0, cy, 0.0]} s={[0.04, 0.04, 0.54]} c={M.loToi} cast={false} />
      {/* ổ cắm trên má trước và tay quay gập */}
      <B p={[0.26, cy - 0.28, 0.2]} s={[0.1, 0.1, 0.05]} c={M.loTam} />
      <B p={[0.26, cy - 0.28, 0.226]} s={[0.06, 0.03, 0.01]} c={M.kinh} cast={false} />
      <Bar a={[0.0, cy, 0.22]} b={[-0.3, cy - 0.12, 0.22]} w={0.03} c={M.cap} />
      <B p={[-0.32, cy - 0.12, 0.22]} s={[0.05, 0.05, 0.12]} c={M.capSang} />
      {/* dây buông xuống sàn từ đáy tang */}
      <Bar a={[0.02, cy - 0.34, 0.2]} b={[0.05, 0.03, 0.38]} w={0.04} c={M.cap} />
      {day.map((d, i) => <Bar key={i} a={d.a} b={d.b} w={0.04} d={0.04} c={i % 3 === 0 ? M.capSang : M.cap} />)}
      <B p={[day[day.length - 1].b[0], 0.03, day[day.length - 1].b[2]]} s={[0.06, 0.05, 0.07]} c={M.loToi} cast={false} />
    </group>
  );
};
