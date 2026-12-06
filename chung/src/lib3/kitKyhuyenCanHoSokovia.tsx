import React, {useMemo} from 'react';
import * as THREE from 'three';
import {FacetLathe} from './look';
import {B} from './kit';
import {rnd} from './depth';

/** KIT ĐỒ 1, bối cảnh can-ho-sokovia (tập kyhuyen-1, phiếu P1204-02). Ba món KHỐI dựng hoàn toàn bằng code:
 *  LoThungRangCua (tường sau có lỗ thủng răng cưa), KhungCuaSoNut (khung cửa sổ nứt trên mảng tường), GiuongSatTroKhung (giường sắt có chân cao).
 *  Không ảnh gen, không KhoiDun/KhoiTien/Pic2D/Sprite, không gradient. Đơn vị mét; mặt trước +z; chân ở y = 0. */
type V3 = [number, number, number];
type P2 = [number, number];

const KE = {
  tuong: '#5d6d7a', tuongToi: '#46535e', rim: '#8d857d', chay: '#363c42', giayNen: '#8fa08a', giayKe: '#b08a86',
  khung: '#8a7e74', khungToi: '#6a5f57', kinh: '#c7d4dc', kinhToi: '#a9bac4', nut: '#2f363c', sat: '#3a3f44', gi: '#6b4a3a',
  nem: '#9a948b', nemToi: '#7f7a72', chan: '#7d8084', goi: '#a9a79f', gach: '#8a6f66', gachToi: '#6e5851', bang: '#cdd0c6',
  go: '#6b4a38', nau: '#8c6a4c', chanToi: '#6a6d71', rimToi: '#5f5a55',
};

/** Đa giác đùn trong mặt xy (có thể có lỗ), dày d, tâm dày ở z. */
const Poly: React.FC<{pts: P2[]; holes?: P2[][]; z: number; d: number; c: string; cast?: boolean}> = ({pts, holes = [], z, d, c, cast = true}) => { // kho:ok mảnh đa giác đùn cho mép vỡ, không phải đá
  const g = useMemo(() => {
    const sh = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
    holes.forEach((h) => { const p = new THREE.Path(); h.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); sh.holes.push(p); });
    const gg = new THREE.ExtrudeGeometry(sh, {depth: d, bevelEnabled: false}); gg.translate(0, 0, -d / 2); return gg;
  }, [JSON.stringify(pts), JSON.stringify(holes), d]);
  return <mesh geometry={g} position={[0, 0, z]} castShadow={cast} receiveShadow><meshLambertMaterial color={c} /></mesh>;
};
const Cy: React.FC<{p: V3; r: number; h: number; c: string; rot?: V3; n?: number}> = ({p, r, h, c, rot = [0, 0, 0], n = 10}) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow><cylinderGeometry args={[r, r, h, n]} /><meshLambertMaterial color={c} flatShading /></mesh>
);

/* ============ 3. GIƯỜNG SẮT TRƠ KHUNG ============ */
export const GiuongSatTroKhung: React.FC<{pos?: V3; rotY?: number}> = ({pos = [0, 0, 0], rotY = 0}) => { // kho:ok giường sắt chân cao trơ khung, đệm trần; kho có IronBed chân thấp có gối chăn đủ bộ
  const L = 1.95, W = 0.95, hh = 1.15, hf = 0.86, yR = 0.5;
  const r = rnd(83);
  const rc = rnd(84), ph = rc() * 6, chanPts: P2[] = Array.from({length: 40}, (_, i) => { const t = (i / 40) * Math.PI * 2, c = Math.cos(t), sn = Math.sin(t), k = 1 + 0.05 * Math.sin(3 * t + ph) + 0.035 * Math.sin(5 * t + 2 * ph) + (rc() - 0.5) * 0.03;
    return [0.12 + 0.58 * k * Math.sign(c) * Math.pow(Math.abs(c), 0.5), 0.03 + 0.44 * k * Math.sign(sn) * Math.pow(Math.abs(sn), 0.5)] as P2; });
  const drape: P2[] = ([[0.28, 0.69], [0.66, 0.69], [0.7, 0.5], [0.64, 0.3], [0.72, 0.12], [0.55, 0.015], [0.42, 0.07], [0.33, 0.015], [0.22, 0.2], [0.27, 0.4]] as P2[]).map(([x, y]) => [x - 0.3, y] as P2);
  const rungs = Array.from({length: 8}, (_, i) => ({z: -W / 2 + 0.07 + (i * (W - 0.14)) / 7, miss: i === 5, bent: i === 2, a: (r() - 0.5) * 0.02}));
  const slats = Array.from({length: 11}, (_, i) => ({x: -L / 2 + 0.12 + (i * (L - 0.24)) / 10, dz: (r() - 0.5) * 0.02, dr: (r() - 0.5) * 0.06}));
  const end = (x: number, h: number, key: string) => <group key={key} position={[x, 0, 0]}>
    {[-W / 2, W / 2].map((z) => <group key={z}><Cy p={[0, h / 2, z]} r={0.024} h={h} c={KE.sat} /><Cy p={[0, h + 0.012, z]} r={0.034} h={0.04} c={KE.sat} /><B p={[0, 0.015, z]} s={[0.08, 0.03, 0.08]} c="#26292c" /></group>)}
    <B p={[0, h, 0]} s={[0.032, 0.032, W + 0.03]} c={KE.sat} />
    <B p={[0, yR + 0.03, 0]} s={[0.03, 0.03, W]} c={KE.sat} />
    <B p={[0, yR + 0.3, 0]} s={[0.03, 0.03, W]} c={KE.sat} />
    {rungs.map((g, i) => !(g.miss && key === 'head') && <B key={i} p={[0, (yR + 0.03 + h) / 2, g.z]} s={[0.016, h - yR - 0.03, 0.016]} r={[g.bent && key === 'head' ? 0.0 : 0, 0, g.bent && key === 'head' ? 0.12 : g.a]} c={KE.sat} cast={false} />)}
  </group>;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {end(-L / 2, hh, 'head')}{end(L / 2, hf, 'foot')}
      {/* thanh dọc sườn giường: sắt góc */}
      {[-W / 2, W / 2].map((z) => <group key={z}><B p={[0, yR, z]} s={[L, 0.055, 0.03]} c={KE.sat} /><B p={[0, yR - 0.03, z + (z > 0 ? -0.025 : 0.025)]} s={[L, 0.02, 0.05]} c={KE.sat} cast={false} /></group>)}
      {/* lưới nan ngang và hai dây dọc */}
      {slats.map((s, i) => <B key={i} p={[s.x, yR + 0.005, s.dz]} s={[0.03, 0.014, W - 0.04]} r={[0, s.dr, 0]} c={KE.sat} cast={false} />)}
      {[-0.15, 0.2].map((z, i) => <B key={i} p={[0, yR - 0.005, z]} s={[L - 0.1, 0.012, 0.014]} c={KE.sat} cast={false} />)}
      {/* đệm trần ố, đường may, một vệt ố, mép sờn */}
      <B p={[0.02, yR + 0.1, 0]} s={[L - 0.12, 0.12, W - 0.08]} c={KE.nem} />
      {[-0.6, 0.0, 0.6].map((x, i) => <B key={i} p={[x, yR + 0.162, 0]} s={[0.012, 0.004, W - 0.1]} c={KE.nemToi} cast={false} />)}
      <mesh position={[0.45, yR + 0.166, 0.1]} rotation={[-Math.PI / 2, 0, 0.3]} receiveShadow><circleGeometry args={[0.15, 7]} /><meshLambertMaterial color={KE.nemToi} /></mesh>
      {/* chăn xám nhàu: đa giác đùn mỏng mép lượn, vài nếp tối, một vạt rũ xuống mép trước chạm sàn, lệch về một bên */}
      <group position={[0, yR + 0.172, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <Poly pts={chanPts} z={0} d={0.03} c={KE.chan} />
        <group position={[-0.3, 0, 0]}>
        <Poly pts={[[0.3, -0.22], [0.62, -0.12], [0.8, 0.06], [0.6, 0.0], [0.4, -0.08]]} z={-0.0165} d={0.01} c={KE.chanToi} />
        <Poly pts={[[0.12, 0.1], [0.34, 0.16], [0.5, 0.3], [0.28, 0.24]]} z={-0.0165} d={0.01} c={KE.chanToi} />
        <Poly pts={[[0.7, -0.3], [0.9, -0.2], [0.95, -0.02], [0.8, -0.14]]} z={-0.0165} d={0.01} c={KE.chanToi} />
        </group>
      </group>
      <Poly pts={drape} z={W / 2 - 0.03} d={0.02} c={KE.chan} />
      <group position={[-0.3, 0, 0]}>
      <Poly pts={[[0.36, 0.6], [0.5, 0.4], [0.46, 0.2], [0.55, 0.1], [0.5, 0.35], [0.54, 0.55]]} z={W / 2 - 0.016} d={0.006} c={KE.chanToi} />
      <Poly pts={[[0.6, 0.62], [0.68, 0.4], [0.64, 0.2], [0.7, 0.4]]} z={W / 2 - 0.016} d={0.006} c={KE.chanToi} />
      </group>
      <B p={[-0.7, yR + 0.19, 0]} s={[0.46, 0.08, 0.34]} r={[0.02, 0.1, 0.04]} c={KE.goi} />
      {/* gỉ ở chân giường */}
      {[[-L / 2, W / 2], [L / 2, -W / 2]].map(([x, z], i) => <B key={i} p={[x, 0.2, z + (z > 0 ? 0.0 : 0.0)]} s={[0.056, 0.14, 0.056]} c={KE.gi} cast={false} />)}
      {/* dưới gầm, nơi trẻ trốn: chiếc giày nhỏ lật nghiêng và cái cốc thiếc */}
      <B p={[0.3, 0.035, 0.12]} s={[0.17, 0.07, 0.07]} r={[0, 0.4, 0]} c={KE.go} />
      <B p={[0.24, 0.03, 0.16]} s={[0.06, 0.05, 0.06]} r={[0, 0.4, 0]} c={KE.khungToi} />
      <FacetLathe profile={[[0.0, 0], [0.045, 0], [0.05, 0.09], [0.04, 0.09], [0.04, 0.01], [0.0, 0.01]]} sides={8} color={KE.chan} pos={[-0.25, 0, -0.2]} />
    </group>
  );
};

const GO = {sang: '#85563f', than: '#774c37', toi: '#5a3727', long: '#33200f', vien: '#8f6048'};
const GACH = ['#8b7d79', '#766966', '#9a8d88', '#6a5e5c'];
const VAI = '#8b8d86';

/** Mảng nhọn đùn từ đa giác (mét, mặt xy), dày d, đặt giữa theo z */
const Mang: React.FC<{pts: [number, number][]; d: number; c: string; p?: V3; r?: V3}> = ({pts, d, c, p = [0, 0, 0], r}) => {
  const g = useMemo(() => {
    const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    const e = new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: false}); e.translate(0, 0, -d / 2); return e;
  }, [pts, d]);
  return <mesh geometry={g} position={p} rotation={r} castShadow receiveShadow><meshLambertMaterial color={c} /></mesh>;
};

/** TỦ GỖ NGHIÊNG, một cánh mở: thân rỗng (hai hông, nóc, đáy, lưng, một tầng giá, thanh treo áo), gờ nóc nhô ra, bốn chân thấp,
 *  cánh trái đóng hơi vênh, cánh phải bật mở xoay quanh bản lề; tà áo vải thò ra khỏi khe. */
export const TuGoNghieng: React.FC<{seed?: number}> = ({seed = 11}) => { // kho:ok tu-sach-go-canh-kinh là tủ sách cánh kính, không phải tủ quần áo hai cánh
  const r = rnd(seed), j = () => r() - 0.5;
  const W = 1.3, H = 1.95, D = 0.58, t = 0.05;
  return (
    <group rotation={[0, 0, 0.05]}>
      {[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz], i) => <B key={i} p={[sx * 0.55, 0.05, sz * 0.2]} s={[0.1, 0.1, 0.1]} c={GO.toi} />)}
      {/* thân rỗng */}
      <B p={[-W / 2 + t / 2, 0.1 + H / 2 - 0.05, 0]} s={[t, H - 0.1, D]} c={GO.than} />
      <B p={[W / 2 - t / 2, 0.1 + H / 2 - 0.05, 0]} s={[t, H - 0.1, D]} c={GO.toi} />
      <B p={[0, 0.2, 0]} s={[W, 0.2, D]} c={GO.than} />
      <B p={[0, H - 0.02, 0]} s={[W, 0.06, D]} c={GO.sang} />
      <B p={[0, 1.05, -D / 2 + 0.03]} s={[W - 0.1, H - 0.2, 0.04]} c={GO.long} />
      <B p={[0, 1.55, 0]} s={[W - 0.1, 0.035, D - 0.1]} c={GO.toi} />
      <B p={[0, 1.45, 0.0]} s={[0.025, 0.025, D - 0.14]} c="#3a3a38" cast={false} />
      {/* gờ nóc nhô ra và gờ chân */}
      <B p={[0, H + 0.05, 0.02]} s={[W + 0.14, 0.1, D + 0.1]} c={GO.sang} />
      <B p={[0, H + 0.115, 0.02]} s={[W + 0.06, 0.03, D + 0.02]} c={GO.vien} cast={false} />
      <B p={[0, 0.14, D / 2 + 0.01]} s={[W, 0.12, 0.03]} c={GO.toi} />
      {/* cánh trái đóng vênh, hơi hé ra phía trước */}
      <group position={[-W / 2 + 0.02, 0, D / 2 + 0.02]} rotation={[0, -0.06, 0.012]}>
        <B p={[W / 4, 1.07, 0]} s={[W / 2 - 0.03, 1.72, 0.04]} c={GO.than} />
        <B p={[W / 4, 1.07, 0.025]} s={[W / 2 - 0.2, 1.5, 0.012]} c={GO.sang} cast={false} />
        <B p={[W / 2 - 0.1, 1.05, 0.04]} s={[0.025, 0.2, 0.03]} c={GO.vien} cast={false} />
      </group>
      {/* cánh phải bật mở ra, nghiêng một góc, mép dưới lệch khỏi bản lề */}
      <group position={[W / 2 - 0.02, 0, D / 2 + 0.02]} rotation={[0, 0.7, -0.02]}>
        <B p={[-W / 4, 1.07, 0]} s={[W / 2 - 0.03, 1.72, 0.04]} c={GO.sang} />
        <B p={[-W / 4, 1.07, 0.025]} s={[W / 2 - 0.2, 1.5, 0.012]} c={GO.vien} cast={false} />
        <B p={[-W / 2 + 0.1, 1.05, 0.04]} s={[0.025, 0.2, 0.03]} c={GO.toi} cast={false} />
      </group>
      {/* dấu vết đời sống: tà áo vải thò ra khỏi khe cửa, vắt lên gờ chân */}
      <B p={[-0.15, 0.55, D / 2 - 0.02]} s={[0.12, 0.6 + j() * 0.05, 0.03]} c={VAI} r={[0.05, 0, 0.06]} />
      <B p={[-0.12, 0.23, D / 2 + 0.05]} s={[0.16, 0.06, 0.1]} c="#767870" r={[0.3, 0.2, 0]} />
    </group>
  );
};

/** GHẾ GỖ GÃY, đúng dáng tranh mẫu: mặt ghế và tựa vẫn dính thành một khối, lật nghiêng dựng lệch (thấy mặt dưới mặt ghế, tựa chĩa chéo lên);
 *  một chân gãy còn chĩa ngang, một chân gãy rời nằm trên sàn phía trước, một chân cụt ngắn đầu gãy nhọn, vài mảnh vụn. */
export const GheGoDo: React.FC<{seed?: number}> = ({seed = 5}) => { // kho:ok ghe-dau-ba-chan là ghế đẩu cao không tựa
  const r = rnd(seed), j = () => r() - 0.5;
  const t = 0.06;
  /** que gỗ dọc trục y (từ 0 lên L), đầu trên gãy nhọn lệch */
  const Que = ({L, c, p = [0, 0, 0], r: rr = [0, 0, 0], w = t}: {L: number; c: string; p?: V3; r?: V3; w?: number}) => (
    <Mang pts={[[-w / 2, 0], [w / 2, 0], [w / 2, L * 0.93], [w * 0.1, L], [-w / 2, L * 0.9]]} d={w} c={c} p={p} r={rr} />
  );
  return (
    <group>
      {/* KHỐI GHẾ: mặt + tựa dính nhau, lật nghiêng */}
      <group position={[0.1, 0.22, -0.1]} rotation={[0.85, 0.1, -0.45]}>
        <B p={[0, 0.46, 0]} s={[0.46, 0.05, 0.46]} c={GO.sang} />
        <B p={[0, 0.425, 0.2]} s={[0.4, 0.03, 0.04]} c={GO.toi} cast={false} />
        <B p={[0, 0.425, -0.2]} s={[0.4, 0.03, 0.04]} c={GO.toi} cast={false} />
        {/* tựa ghế: hai thanh đứng sau dài từ sàn cũ, hai nan ngang */}
        <B p={[-0.2, 0.4, -0.2]} s={[t, 0.8, t]} c={GO.than} />
        <B p={[0.2, 0.4, -0.2]} s={[t, 0.8, t]} c={GO.toi} />
        <B p={[0, 0.75, -0.2]} s={[0.4, 0.09, 0.04]} c={GO.sang} />
        <B p={[0, 0.58, -0.2]} s={[0.4, 0.06, 0.04]} c={GO.than} />
        {/* chân trước phải gãy cụt ngắn, đầu nhọn */}
        <Que L={0.14} c={GO.toi} p={[0.2, 0.3, 0.2]} r={[0, 0, Math.PI]} w={t} />
        {/* chân trước trái gãy chĩa ngang ra ngoài mặt ghế */}
        <Mang pts={[[0, -0.03], [-0.5, -0.03], [-0.53, 0.0], [-0.5, 0.03], [0, 0.03]]} d={t} c={GO.than} p={[-0.22, 0.43, 0.2]} />
      </group>
      {/* chân gãy rời nằm trên sàn phía trước */}
      <Mang pts={[[-0.28, -0.03], [0.26, -0.03], [0.3, 0.0], [0.25, 0.03], [-0.28, 0.03]]} d={t} c={GO.sang} p={[-0.1, 0.03, 0.75]} r={[0, 0.2, 0]} />
      {/* vụn gỗ */}
      <Mang pts={[[0, 0], [0.13, 0.01], [0.06, 0.04]]} d={0.025} c={GO.toi} p={[0.55, 0.02, 0.45]} r={[-Math.PI / 2, 0, 0.5]} />
      <Mang pts={[[0, 0], [0.1, 0], [0.04, 0.03]]} d={0.02} c={GO.sang} p={[-0.7, 0.015, 0.7 + j() * 0.05]} r={[-Math.PI / 2, 0, -0.4]} />
      <B p={[0.8, 0.015, 0.3]} s={[0.08, 0.03, 0.04]} c={GO.toi} r={[0, 0.7, 0]} />
    </group>
  );
};

/** ĐỐNG GẠCH VỮA VỤN: các viên gạch chữ nhật xếp đổ, vài mảng vữa nhọn đùn, mặt trên sáng hơn mặt bên; tàn giấy dán tường sọc xanh hồng kẹt giữa. */
export const DongGachVuaVun: React.FC<{seed?: number}> = ({seed = 7}) => { // kho:ok dong-gach-vun-kem-co-cot-nghieng là KhoiDun (bị cấm) và màu kem, tranh cần nâu xám
  const r = rnd(seed), j = () => r() - 0.5;
  const rows: {p: V3; s: V3; ry: number; rz: number; c: string}[] = [];
  const L = 0.42, Hh = 0.14, Dd = 0.2;
  // hàng đáy 5 viên, hàng giữa 3, hàng đỉnh 2: lệch, xoay nhẹ
  [[5, 0, 0.0], [4, 1, 0.12], [3, 2, 0.2], [2, 3, 0.18]].forEach(([n, row, off]) => {
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * (L + 0.02) + off * (j() * 1.5) + (row ? j() * 0.1 : 0);
      rows.push({p: [x, Hh / 2 + row * (Hh + 0.012) + j() * 0.02, j() * 0.12 + (row % 2) * 0.05], s: [L * (0.8 + r() * 0.35), Hh * (0.85 + r() * 0.3), Dd * (0.9 + r() * 0.3)], ry: j() * 0.8, rz: j() * (0.12 + row * 0.08), c: GACH[Math.floor(r() * 4)]});
    }
  });
  return (
    <group>
      {rows.map((b, i) => <B key={i} p={b.p} s={b.s} c={b.c} r={[0, b.ry, b.rz]} />)}
      {/* viên rơi ra ngoài và lệch nằm trên sàn */}
      <B p={[0.78, 0.06, 0.28]} s={[0.36, 0.12, 0.18]} c={GACH[2]} r={[0, 0.5, 0]} />
      <B p={[-0.82, 0.06, 0.3]} s={[0.34, 0.12, 0.17]} c={GACH[1]} r={[0, -0.4, 0.05]} />
      {/* mảng vữa nhọn đùn: vài tảng lớn một sắc, lộ chiều dày */}
      <Mang pts={[[-0.28, 0], [0.3, 0], [0.34, 0.16], [0.06, 0.3], [-0.16, 0.22], [-0.3, 0.1]]} d={0.26} c={GACH[0]} p={[-0.35, 0, 0.3]} r={[0, 0.3, 0]} />
      <Mang pts={[[-0.2, 0], [0.26, 0], [0.2, 0.2], [-0.04, 0.26], [-0.22, 0.12]]} d={0.22} c={GACH[3]} p={[0.4, 0, 0.32]} r={[0, -0.5, 0]} />
      <Mang pts={[[0, 0], [0.18, 0.02], [0.12, 0.1], [0.02, 0.08]]} d={0.1} c={GACH[2]} p={[0.0, 0, 0.55]} r={[0, 0.9, 0]} />
      {/* dấu vết đời sống: tàn giấy dán tường sọc xanh hồng kẹt giữa các viên */}
      <B p={[-0.1, 0.62, 0.12]} s={[0.26, 0.2, 0.012]} c="#8fa488" r={[0.2, 0.1, 0.3]} cast={false} />
      <B p={[-0.14, 0.62, 0.126]} s={[0.03, 0.2, 0.01]} c="#b0786f" r={[0.2, 0.1, 0.3]} cast={false} />
      <B p={[-0.04, 0.6, 0.126]} s={[0.03, 0.2, 0.01]} c="#b0786f" r={[0.2, 0.1, 0.3]} cast={false} />
    </group>
  );
};

const M = {
  go: '#7d4c36', goToi: '#5e3827', goSang: '#8f5c42', vet: '#4a2c20', mat: '#b08a68',
  dinh: '#3d3a3a', ri: '#6e4430', vua: '#645d57', vuaToi: '#4d4743', gach: '#7c6560',
};

/** đa giác phẳng đùn dày d, nằm trong mặt xy, tâm dày ở z=0 */
// kho:ok đa giác đùn cho mép gãy của ván: kho chưa có ván gãy (không phải đá)
const Da: React.FC<{shape: THREE.Shape; d: number; c: string; cast?: boolean}> = /* kho:ok đa giác đùn mép gãy, không phải đá */ ({shape, d, c, cast = true}) => {
  const g = useMemo(() => { const gg = new THREE.ExtrudeGeometry(shape, {depth: d, bevelEnabled: false}); gg.translate(0, 0, -d / 2); return gg; }, [shape, d]);
  return <mesh geometry={g} castShadow={cast} receiveShadow><meshLambertMaterial color={c} /></mesh>;
};

/** Một tấm ván: dài L (trục x), rộng w, dày t, nằm trên sàn (tâm ở y = 0). Đầu gãy là chuỗi mũi nhọn lệch nhau; không có mặt trên thì dùng mảng phụ.
 *  snap: [đầu -x gãy, đầu +x gãy]; mép gãy lệch theo seed. Có đầu đinh, hai vệt thớ, một vết nứt dọc. */
const Van: React.FC<{L: number; w: number; t: number; snap: [boolean, boolean]; seed: number; c?: string; nail?: boolean}> = ({L, w, t, snap, seed, c = M.go, nail = true}) => {
  const shape = useMemo(() => {
    const R = rnd(seed), s = new THREE.Shape(), h = L / 2, hw = w / 2;
    const end = (sign: 1 | -1, broken: boolean) => {
      if (!broken) return [[sign * h, sign * hw * 0 + (sign > 0 ? -hw : hw)] as [number, number]];
      // mũi nhọn: 4 điểm từ mép dưới lên mép trên (hoặc ngược lại), lùi vào tối đa 0.16 m
      const pts: [number, number][] = [];
      const n = 4;
      for (let i = 0; i <= n; i++) {
        const y = -hw + (w * i) / n, back = i % 2 === 0 ? R() * 0.05 : 0.07 + R() * 0.12;
        pts.push([sign * (h - back), y]);
      }
      return sign > 0 ? pts : pts.reverse();
    };
    // đi ngược chiều kim đồng hồ: đáy -> đầu +x -> mép trên -> đầu -x
    const A = snap[1] ? end(1, true) : [[h, -hw], [h, hw]] as [number, number][];
    const Bq = snap[0] ? end(-1, true) : [[-h, hw], [-h, -hw]] as [number, number][];
    const seq: [number, number][] = [[-h + (snap[0] ? 0.1 : 0), -hw], ...A, ...(Bq.slice().sort(() => 0)), ];
    s.moveTo(seq[0][0], seq[0][1]);
    for (let i = 1; i < seq.length; i++) s.lineTo(seq[i][0], seq[i][1]);
    s.closePath();
    return s;
  }, [L, w, seed, snap[0], snap[1]]);
  const R = rnd(seed + 11);
  return (
    <group rotation={[-Math.PI / 2, 0, 0]}>
      <Da shape={shape} d={t} c={c} />
      {/* thớ gỗ: hai vệt tối dài ngắn khác nhau trên mặt trên (mặt trên là +z của nhóm sau khi xoay) */}
      <B p={[-L * 0.1 + R() * 0.1, w * 0.17, t / 2 + 0.004]} s={[L * (0.35 + R() * 0.2), 0.012, 0.004]} c={M.goToi} cast={false} r={[0, 0, 0]} />
      <B p={[L * 0.12 + R() * 0.08, -w * 0.2, t / 2 + 0.004]} s={[L * (0.2 + R() * 0.2), 0.01, 0.004]} c={M.goToi} cast={false} />
      <B p={[-L * 0.25, -w * 0.05, t / 2 + 0.008]} s={[0.22, 0.008, 0.004]} c={M.vet} cast={false} />
      {nail && <B p={[-L * 0.38, w * 0.02, t / 2 + 0.01]} s={[0.022, 0.022, 0.012]} c={M.dinh} cast={false} />}
      {nail && <B p={[-L * 0.38, w * 0.02, t / 2 + 0.018]} s={[0.012, 0.012, 0.012]} c={M.ri} cast={false} />}
    </group>
  );
};

/* ============================ VÁN RƠI ============================ */
/** VÁN RƠI: đống ba tấm ván gỗ cũ, tấm dài gãy một đầu nằm sàn, tấm vừa gác lên cục vữa chếch lên một đầu,
 *  tấm ngắn gãy hai đầu gác chéo lên tấm dài; cạnh đó một cục vữa và một mảnh gạch vỡ, một cây đinh gỉ nhô lên ở đầu ván. pos = tâm đống dưới đất. */
export const VanRoi: React.FC<{pos?: V3; rotY?: number; s?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0.5, s = 1, seed = 7}) => {
  const R = rnd(seed), t = 0.034;
  return (
    <group position={pos} rotation={[0, rotY, 0]} scale={s}>
      {/* tấm dài gãy đầu +x, nằm sàn */}
      <group position={[0.0, t / 2, 0.0]} rotation={[0, 0.05, 0]}><Van L={1.75} w={0.2} t={t} snap={[false, true]} seed={seed + 1} /></group>
      {/* tấm vừa: đầu -x gác lên cục vữa nên chếch lên, đầu +x gãy chạm sàn */}
      <group position={[0.22, 0.064, -0.42]} rotation={[0, -0.3 - R() * 0.05, -0.072]}><Van L={1.25} w={0.17} t={t - 0.004} snap={[false, true]} seed={seed + 2} c={M.goSang} nail={false} /></group>
      <B p={[-0.38, 0.032, -0.6]} s={[0.2, 0.064, 0.13]} c={M.vua} r={[0, 0.5, 0]} />
      <B p={[-0.38, 0.0645, -0.6]} s={[0.12, 0.012, 0.08]} c={M.vuaToi} r={[0, 0.5, 0]} cast={false} />
      <B p={[-0.52, 0.02, -0.66]} s={[0.1, 0.04, 0.08]} c={M.vuaToi} r={[0, 0.1, 0]} />
      {/* tấm ngắn gãy hai đầu, nằm chéo trước tấm dài, một đầu gác lên mảnh gạch */}
      <group position={[0.1, 0.02, 0.36]} rotation={[0, 0.75, -0.06]}>
        <Van L={0.82} w={0.15} t={t - 0.006} snap={[true, true]} seed={seed + 3} c={M.goToi} nail={false} />
      </group>
      <B p={[0.38, 0.02, 0.5]} s={[0.13, 0.04, 0.09]} c={M.gach} r={[0, 0.7, 0]} />
      {/* vụn: mảnh gạch, mảnh vữa trên sàn */}
      <B p={[0.92, 0.032, 0.14]} s={[0.15, 0.064, 0.1]} c={M.gach} r={[0, 0.7, 0]} />
      <B p={[0.92, 0.065, 0.14]} s={[0.09, 0.01, 0.05]} c={M.vuaToi} r={[0, 0.7, 0]} cast={false} />
      <B p={[-0.88, 0.014, -0.16]} s={[0.1, 0.028, 0.07]} c={M.vua} r={[0, 0.2, 0]} />
      {/* cây đinh gỉ nhô lên khỏi tấm vừa: dấu vết đời sống */}
      <B p={[0.7, 0.04, -0.46]} s={[0.012, 0.09, 0.012]} c={M.ri} r={[0.2, 0, 0.1]} cast={false} />
    </group>
  );
};
