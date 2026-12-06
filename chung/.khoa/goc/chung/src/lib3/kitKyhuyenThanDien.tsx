import React, {useMemo} from 'react';
import * as THREE from 'three';
import {FacetLathe, Halo} from './look';
import {B} from './kit';
import {rnd} from './depth';

/** KIT ĐỒ 1, bối cảnh than-dien-new-york (tập kyhuyen-1, phiếu lam_do). Ba món KHỐI dựng hoàn toàn bằng B, FacetLathe và đa giác đùn:
 *  GuongDong (gương lớn khung đồng, nguyên hoặc vỡ ba mảnh), CotDaDai (cột đá tròn có đai đồng), DenDauSat (đèn dầu sắt gắn tường).
 *  Không ảnh gen, không KhoiDun/KhoiTien/Pic2D/Sprite, không gradient. Đơn vị mét; mặt trước +z; chân ở y = 0.
 *  Kho: den-long-treo-tuong-bong-cam là đèn lồng sắt bóng cam (đèn đuốc trong tranh là kiểu chậu lửa có chấu, khác dáng) nên làm món mới. */
type V3 = [number, number, number];

const KE = {
  dong: '#b07a3e', dongToi: '#8a5a2c', dongSang: '#c9954f', kinh: '#b2dcb8', kinhSang: '#d2efd4', kinhToi: '#98c4a0', hu: '#1c2628',
  da: '#6f8591', daToi: '#5c717d', daSang: '#7f96a2', daNen: '#566a74', daNen2: '#4d616c', daNen3: '#5f7681',
  sat: '#2d2c30', satSang: '#47464b', lua: '#f2a23a', luaTrong: '#ffd36b', rong: '#7d8a7a', vai: '#9a958b',
};

/** Đa giác đùn: pts trong mặt xy, dày d, tâm dày ở z. basic = vật tự sáng (ngọn lửa). */
const Da: React.FC<{pts: [number, number][]; z?: number; d: number; c: string; r?: V3; p?: [number, number]; basic?: boolean; cast?: boolean}> = ({pts, z = 0, d, c, r, p = [0, 0], basic, cast = true}) => { // kho:ok Da là đa giác đùn (mảnh kính vỡ, ngọn lửa), không phải đá
  const g = useMemo(() => {
    const sh = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
    const gg = new THREE.ExtrudeGeometry(sh, {depth: d, bevelEnabled: false}); gg.translate(0, 0, -d / 2); return gg;
  }, [JSON.stringify(pts), d]);
  return <mesh geometry={g} position={[p[0], p[1], z]} rotation={r} castShadow={cast && !basic} receiveShadow={!basic}>
    {basic ? <meshBasicMaterial color={c} /> : <meshLambertMaterial color={c} side={THREE.DoubleSide} />}</mesh>;
};

/* ---------- 1. GƯƠNG LỚN KHUNG ĐỒNG ---------- */
const GW = 1.6, GH = 2.6, FW = 0.17, FD = 0.13;
/** Gương lớn khung đồng đứng trên bệ đá, có thanh chống sau lưng. vo = true: kính vỡ ba mảnh, lộ nền tối, mảnh rơi dưới chân. */
export const GuongDong: React.FC<{pos?: V3; rotY?: number; vo?: boolean}> = ({pos = [0, 0, 0], rotY = 0, vo = false}) => {
  const r = rnd(11), hw = (GW - 2 * FW) / 2, hh = (GH - 2 * FW) / 2, cy = 0.28 + GH / 2, KZ = 0.0;
  // kính nguyên: hai vệt sáng chéo (góc trên trái, góc dưới phải)
  const vet = (s: number, a: number, b: number, w: number): [number, number][] => [[s * -hw, s * (hh - a)], [s * (-hw + 0.65 * (a / 1.35)), s * hh], [s * (-hw + 0.65 * (a / 1.35) - w), s * hh], [s * -hw, s * (hh - a + w * 1.9)]].map(([x, y]) => [x, y] as [number, number]);
  const guongNguyen = (
    <group position={[0, cy, KZ]}>
      <B p={[0, 0, 0]} s={[hw * 2, hh * 2, 0.04]} c={KE.kinh} />
      <Da pts={vet(1, 1.35, 0, 0.16)} z={0.03} d={0.012} c={KE.kinhSang} />
      <Da pts={vet(1, 0.95, 0, 0.1)} z={0.03} d={0.012} c={KE.kinhSang} />
      <Da pts={vet(-1, 1.35, 0, 0.16).map(([x, y]) => [x, y] as [number, number])} z={0.03} d={0.012} c={KE.kinhSang} />
      <Da pts={vet(-1, 0.95, 0, 0.1)} z={0.03} d={0.012} c={KE.kinhSang} />
      <B p={[-hw + 0.3, hh - 0.42, 0.028]} s={[0.07, 0.1, 0.006]} c={KE.kinhToi} cast={false} />
    </group>
  );
  // kính vỡ: ba mảnh quanh điểm nứt C, mép gãy zigzag, mỗi mảnh nghiêng nhẹ và lùi/tiến khác nhau
  const C: [number, number] = [-0.12, 0.18], A: [number, number] = [0.22, hh], Bp: [number, number] = [hw, -0.5], D: [number, number] = [-hw, -0.12];
  const zz = (p: [number, number], q: [number, number], sd: number): [number, number][] => {
    const rr = rnd(sd), n = 3, out: [number, number][] = [];
    for (let i = 1; i <= n; i++) { const t = i / (n + 1), nx = -(q[1] - p[1]), ny = q[0] - p[0], L = Math.hypot(nx, ny), o = (i % 2 ? 1 : -1) * (0.05 + rr() * 0.07); out.push([p[0] + (q[0] - p[0]) * t + (nx / L) * o, p[1] + (q[1] - p[1]) * t + (ny / L) * o]); }
    return out;
  };
  const CA = zz(C, A, 3), CB = zz(C, Bp, 4), CD = zz(C, D, 5);
  const rev = <T,>(a: T[]) => [...a].reverse();
  const shards: {pts: [number, number][]; c: string; z: number; rot: number; dx: number; dy: number}[] = [
    {pts: [D, [-hw, hh], A, ...rev(CA), C, ...CD], c: KE.kinh, z: 0.015, rot: 0.025, dx: -0.02, dy: 0.0},
    {pts: [A, [hw, hh], Bp, ...CB, C, ...CA], c: KE.kinhSang, z: 0.04, rot: -0.03, dx: 0.03, dy: 0.015},
    {pts: [D, ...rev(CD), C, ...rev(CB), Bp, [hw, -hh], [-hw, -hh]], c: KE.kinhToi, z: 0.0, rot: 0.02, dx: 0.0, dy: -0.04},
  ];
  const cen = (pts: [number, number][]) => pts.reduce<[number, number]>((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]);
  const guongVo = (
    <group position={[0, cy, KZ]}>
      <B p={[0, 0, -0.05]} s={[hw * 2, hh * 2, 0.03]} c={KE.hu} />
      {shards.map((s, i) => {
        const [mx, my] = cen(s.pts), pts = s.pts.map(([x, y]) => [(x - mx) * 0.965, (y - my) * 0.965] as [number, number]);
        return <group key={i} position={[mx + s.dx, my + s.dy, 0]} rotation={[0, 0, s.rot]}><Da pts={pts} z={s.z} d={0.035} c={s.c} /></group>;
      })}
      <Da pts={[[0.5, hh - 0.02], [0.78, hh - 0.02], [0.7, hh - 0.34]]} z={0.02} d={0.03} c={KE.kinhSang} />
    </group>
  );
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* bệ đá hai bậc, chân đồng */}
      <B p={[0, 0.07, 0.02]} s={[GW + 0.7, 0.14, 0.85]} c={KE.daToi} />
      <B p={[0, 0.2, 0.0]} s={[GW + 0.34, 0.12, 0.6]} c={KE.da} />
      {[-1, 1].map((s) => <B key={s} p={[s * (GW / 2 - 0.12), 0.31, 0.02]} s={[0.26, 0.1, 0.3]} c={KE.dongToi} />)}
      {/* khung: cạnh ngoài sáng, gờ trong tối nhô ra (hai lớp), góc cắt vát bằng mảng riêng */}
      <B p={[-(GW / 2 - FW / 2), cy, 0.0]} s={[FW, GH, FD]} c={KE.dong} />
      <B p={[GW / 2 - FW / 2, cy, 0.0]} s={[FW, GH, FD]} c={KE.dongToi} />
      <B p={[0, cy + GH / 2 - FW / 2, 0.0]} s={[GW - 2 * FW, FW, FD]} c={KE.dongSang} />
      <B p={[0, cy - GH / 2 + FW / 2, 0.0]} s={[GW - 2 * FW, FW, FD]} c={KE.dongToi} />
      <B p={[-(GW / 2 - FW - 0.025), cy, 0.07]} s={[0.05, GH - 2 * FW, 0.04]} c={KE.dongToi} cast={false} />
      <B p={[GW / 2 - FW - 0.025, cy, 0.07]} s={[0.05, GH - 2 * FW, 0.04]} c={KE.dong} cast={false} />
      <B p={[0, cy + GH / 2 - FW - 0.025, 0.07]} s={[GW - 2 * FW, 0.05, 0.04]} c={KE.dongSang} cast={false} />
      <B p={[0, cy - GH / 2 + FW + 0.025, 0.07]} s={[GW - 2 * FW, 0.05, 0.04]} c={KE.dongToi} cast={false} />
      {/* ngọn khung: bậc đồng nhô, một nấc bị móp */}
      <B p={[0, cy + GH / 2 + 0.07, 0]} s={[0.7, 0.14, 0.1]} c={KE.dongSang} />
      <B p={[0.04, cy + GH / 2 + 0.17, 0]} s={[0.38, 0.1, 0.09]} c={KE.dong} r={[0, 0, 0.05]} />
      {/* nền kính */}
      {vo ? guongVo : guongNguyen}
      {/* thanh chống sau lưng */}
      <B p={[-0.5, 1.2, -0.62]} s={[0.1, 2.5, 0.08]} c={KE.satSang} r={[0.34, 0, 0]} />
      <B p={[0.5, 1.2, -0.62]} s={[0.1, 2.5, 0.08]} c={KE.sat} r={[0.34, 0, 0]} />
      <B p={[0, 0.5, -0.38]} s={[1.1, 0.07, 0.07]} c={KE.sat} />
      {/* dấu vết đời sống: tấm vải phủ bụi tụt khỏi góc khung, mạng nhện bụi ở chân bệ */}
      <B p={[-0.5, cy + GH / 2 + 0.26, -0.02]} s={[0.55, 0.05, 0.3]} c={KE.vai} r={[0, 0, 0.1]} />
      <B p={[-0.62, cy + GH / 2 - 0.12, 0.09]} s={[0.4, 0.62, 0.025]} c={KE.vai} r={[0, 0, 0.06]} />
      <B p={[-0.5, cy + GH / 2 - 0.5, 0.1]} s={[0.22, 0.2, 0.02]} c={'#857f75'} r={[0, 0, -0.1]} cast={false} />
      {vo && [[-0.45, 0.17, 0.52, 0.5, 0.9], [0.3, 0.16, 0.5, -0.3, 1.9]].map(([x, y, z, a, b], i) => <Da key={i} pts={[[0, 0], [0.22 + r() * 0.1, 0.03], [0.1, 0.18]]} p={[x, y]} z={z} d={0.025} c={i ? KE.kinhSang : KE.kinh} r={[-1.35, a, b - 0.9]} />)}
    </group>
  );
};

/* ---------- 2. CỘT ĐÁ TRÒN CÓ ĐAI ĐỒNG ---------- */
/** Một đai đồng: vòng tiện hơi nhô, hai mép vát. */
const Dai: React.FC<{y: number; r: number; h?: number}> = ({y, r, h = 0.13}) =>
  <FacetLathe profile={[[r, y], [r + 0.045, y + 0.035], [r + 0.045, y + h - 0.035], [r, y + h]]} sides={16} color={KE.dong} wobble={0} cast contact={false} tones={[0.92, 1.0, 0.86]} />;

/** Cột đá tròn to: chân vát hai bậc, thân ba đoạn đá ghép (mỗi đoạn một sắc, mối nhô nhẹ), ba đai đồng, đầu cột loe có phiến vuông. */
export const CotDaDai: React.FC<{pos?: V3; rotY?: number}> = ({pos = [0, 0, 0], rotY = 0}) => { // kho:ok cột đá tròn TO có ba đai đồng; kho chỉ có cột mảnh chân vuông đầu đen (bảng thiết kế đã ghi sai kiểu)
  const R = 0.44, r = rnd(23);
  const profile: [number, number][] = [[0.78, 0], [0.78, 0.16], [0.6, 0.3], [R + 0.03, 0.42], [R + 0.03, 1.3], [R + 0.01, 1.32], [R, 1.34], [R, 2.5], [R - 0.01, 2.52], [R - 0.02, 2.54], [R - 0.02, 3.5], [R + 0.12, 3.72], [R + 0.28, 3.98]];
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <FacetLathe profile={profile} sides={14} color={KE.da} wobble={0.012} seed={4} tones={[0.9, 0.95, 1.0, 1.06, 1.0, 1.04, 0.98, 1.04, 0.98, 1.04, 1.1, 1.16]} />
      {/* đai đồng: dưới, giữa, sát cổ cột */}
      <Dai y={0.62} r={R + 0.03} />
      <Dai y={2.0} r={R + 0.0} />
      <Dai y={3.28} r={R - 0.02} h={0.16} />
      {/* phiến đỉnh vuông, mẻ một góc */}
      <B p={[0, 4.08, 0]} s={[1.28, 0.2, 1.28]} c={KE.daSang} r={[0, 0.12, 0]} />
      <B p={[0, 4.21, 0]} s={[1.0, 0.07, 1.0]} c={KE.da} r={[0, 0.12, 0]} />
      <B p={[0.55, 4.07, 0.5]} s={[0.22, 0.22, 0.22]} c={'#2a373d'} r={[0.5, 0.7, 0.2]} />
      {/* vết nứt dọc thân: ba đoạn lệch, tối */}
      <B p={[0.1, 1.9, R + 0.012]} s={[0.025, 0.46, 0.02]} c={'#3a4a53'} r={[0, 0, 0.18]} cast={false} />
      <B p={[0.15, 1.54, R + 0.012]} s={[0.025, 0.34, 0.02]} c={'#3a4a53'} r={[0, 0, -0.22]} cast={false} />
      <B p={[0.07, 1.28, R + 0.01]} s={[0.025, 0.26, 0.02]} c={'#3a4a53'} r={[0, 0, 0.3]} cast={false} />
      {/* vết mẻ ở chân, đá vụn rơi, rêu */}
      <B p={[0.72, 0.1, 0.55]} s={[0.3, 0.2, 0.24]} c={KE.daToi} r={[0.1, 0.5, 0.15]} />
      <B p={[0.95, 0.06, 0.2]} s={[0.16, 0.12, 0.14]} c={KE.da} r={[0.3, 1.1, 0.2]} />
      <B p={[-0.8, 0.05, 0.5]} s={[0.2, 0.1, 0.18]} c={KE.daSang} r={[0.2, 0.4, 0.1]} />
      <B p={[-0.18, 0.2, 0.675 + r() * 0.01]} s={[0.4, 0.22, 0.04]} c={KE.rong} r={[-0.5, 0.3, 0.05]} cast={false} />
    </group>
  );
};

/* ---------- 3. ĐÈN DẦU SẮT GẮN TƯỜNG ---------- */
/** Đèn dầu sắt: đế treo bắt tường, cánh tay chìa, thân sắt, chén dầu, sáu chấu loe có vòng, ngọn lửa hai tấm cắt chéo.
 *  Mặt tường ở z = 0 (đèn chìa ra +z). y0 = độ cao của đế. */
const DenSat: React.FC<{y0: number; sang?: boolean}> = ({y0, sang = true}) => { // kho:ok đèn dầu chấu loe gắn tường kiểu tranh mẫu; kho chỉ có đèn lồng kín và đèn cột gang
  const nCh = 6, yb = y0 + 0.02, ych = yb + 0.42;
  return (
    <group position={[0, 0, 0]}>
      {/* đế bắt tường: tấm đứng, hai đinh tán */}
      <B p={[0, y0, 0.03]} s={[0.2, 0.44, 0.05]} c={KE.sat} />
      {[-0.15, 0.15].map((o) => <B key={o} p={[0, y0 + o, 0.065]} s={[0.07, 0.07, 0.03]} c={KE.satSang} cast={false} />)}
      {/* cánh tay chìa ra và thanh chống chéo */}
      <B p={[0, y0 + 0.02, 0.2]} s={[0.07, 0.07, 0.32]} c={KE.sat} />
      <B p={[0, y0 - 0.14, 0.14]} s={[0.05, 0.05, 0.36]} c={KE.satSang} r={[0.62, 0, 0]} />
      {/* thân đứng, hai khoanh trang trí, núm dưới */}
      <FacetLathe profile={[[0.03, 0], [0.034, 0.22], [0.03, 0.44]]} sides={8} color={KE.sat} pos={[0, yb - 0.26, 0.37]} contact={false} wobble={0} />
      <FacetLathe profile={[[0.04, 0], [0.065, 0.03], [0.065, 0.06], [0.04, 0.09]]} sides={8} color={KE.satSang} pos={[0, yb - 0.1, 0.37]} contact={false} />
      <FacetLathe profile={[[0.0, 0], [0.06, 0.03], [0.07, 0.09], [0.0, 0.14]]} sides={8} color={KE.sat} pos={[0, yb - 0.4, 0.37]} contact={false} />
      {/* chén dầu tiện */}
      <FacetLathe profile={[[0.05, 0], [0.11, 0.06], [0.14, 0.16], [0.145, 0.2]]} sides={10} color={KE.sat} pos={[0, yb, 0.37]} contact={false} tones={[0.9, 1.0, 1.1]} />
      {/* sáu chấu loe quanh chén, hai vòng sắt */}
      {Array.from({length: nCh}, (_, i) => {
        const a = (i / nCh) * Math.PI * 2 + 0.3, lean = 0.26;
        return <group key={i} position={[Math.cos(a) * 0.13, yb + 0.2, 0.37 + Math.sin(a) * 0.13]} rotation={[Math.sin(a) * lean, 0, -Math.cos(a) * lean]}>
          <B p={[0, 0.12, 0]} s={[0.03, 0.26, 0.03]} c={i % 2 ? KE.satSang : KE.sat} cast={false} />
          <B p={[0, 0.27, 0]} s={[0.05, 0.05, 0.05]} c={KE.satSang} cast={false} /></group>;
      })}
      <FacetLathe profile={[[0.185, 0], [0.19, 0.025]]} sides={12} color={KE.satSang} pos={[0, yb + 0.3, 0.37]} contact={false} />
      {/* ngọn lửa: hai tấm đùn cắt chéo, tự sáng; tim vàng bên trong */}
      {sang && <group position={[0, ych + 0.02, 0.37]}>
        {[0, Math.PI / 2].map((a, i) => <group key={i} rotation={[0, a + 0.3, 0]}>
          <Da basic pts={[[-0.075, 0], [0.075, 0], [0.06, 0.1], [0.02, 0.2], [0.005, 0.32], [-0.03, 0.2], [-0.07, 0.1]]} d={0.012} c={KE.lua} />
          <Da basic pts={[[-0.035, 0], [0.035, 0], [0.025, 0.08], [0.0, 0.15], [-0.03, 0.08]]} z={0.008} d={0.012} c={KE.luaTrong} /></group>)}
        <Halo pos={[0, 0.14, 0.04]} r={0.5} color="#ffb860" strength={0.3} bui={false} />
      </group>}
    </group>
  );
};

/** Món 3: đoạn tường đá hầm (ba hàng đá khối, mỗi tảng một sắc, chân ăn xuống đất) có đèn dầu sắt gắn lên, vết khói ám phía trên, vệt dầu chảy phía dưới. */
/** `tuong`: bật thì dựng cả đoạn tường đá hầm (ba hàng đá khối, mảng nền, ô hốc, đá vụn chân tường); mặc định tắt: chỉ còn đèn đầu sắt gắn tường (đèn ở y 1,2 so với sàn). */
export const DenDauSat: React.FC<{pos?: V3; rotY?: number; tuong?: boolean}> = ({pos = [0, 0, 0], rotY = 0, tuong = false}) => { // kho:ok xem DenSat
  const rows: {y: number; h: number; blocks: [number, number, string][]}[] = [
    {y: 0, h: 0.62, blocks: [[-0.7, 0.62, KE.daNen], [-0.12, 0.5, KE.daNen2], [0.4, 0.62, KE.daNen3], [0.9, 0.32, KE.daNen]]},
    {y: 0.62, h: 0.7, blocks: [[-0.78, 0.45, KE.daNen2], [-0.3, 0.55, KE.daNen3], [0.25, 0.62, KE.daNen], [0.82, 0.48, KE.daNen2]]},
    {y: 1.32, h: 0.58, blocks: [[-0.62, 0.7, KE.daNen3], [0.08, 0.7, KE.daNen2], [0.72, 0.6, KE.daNen]]},
    {y: 1.9, h: 0.62, blocks: [[-0.74, 0.5, KE.daNen], [-0.2, 0.56, KE.daNen3], [0.38, 0.6, KE.daNen2], [0.9, 0.36, KE.daNen3]]},
  ];
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {tuong && <>
      <B p={[0, 1.2, -0.28]} s={[2.0, 2.4, 0.3]} c={'#34454d'} />
      {rows.map((row, ri) => row.blocks.map(([x, w, c], bi) => <B key={`${ri}${bi}`} p={[x, row.y + row.h / 2, ((ri * 7 + bi * 3) % 4) * 0.012 - 0.01]} s={[w - 0.04, row.h - 0.04, 0.28 + ((ri + bi) % 3) * 0.02]} c={c} />))}
      <B p={[-0.1, 1.82, 0.152]} s={[0.46, 0.7, 0.01]} c={'#33424a'} cast={false} />
      <B p={[-0.02, 1.2, 0.152]} s={[0.05, 0.3, 0.01]} c={'#8a5a2c'} cast={false} />
      </>}
      <DenSat y0={1.2} />
      {tuong && <B p={[-0.88, 0.05, 0.3]} s={[0.22, 0.1, 0.18]} c={KE.daNen3} r={[0.1, 0.5, 0.1]} />}
    </group>
  );
};
const C = {
  da: '#7b8da0', daSang: '#93a5b6', daToi: '#5b6c7f', daDam: '#47566a', reu: '#5f7a72', ro: '#3e4a5a',
  go: '#9a6a3c', goSang: '#b4824b', goToi: '#6a4527', goDam: '#4b301b', dinh: '#3a2a1c', vai: '#8c7a62', sap: '#d9cfa6', chu: '#3b2a1b',
};

// ------------------------------------------------------------------ 1. CẦU THANG ĐÁ
/** Sáu bậc đá xây, bậc đi lên về phía -x. Mỗi bậc là một cột khối đá chồng hàng (mạch ngang, mạch đứng lệch nhau), mặt bậc sáng nhô mép,
 *  bậc mòn lõm, góc bậc mẻ, rêu ở chân, một mẩu nến đã cháy dở trên bậc thứ ba, đá vụn rơi dưới chân. */
export const TdCauThangDa: React.FC<{pos?: V3; rotY?: number; seed?: number}> = /* kho:ok cầu thang đá xây trong hầm; kho chỉ có đá rời và thang sắt ngoài trời */ ({pos = [0, 0, 0], rotY = 0, seed = 5}) => {
  const r = rnd(seed), N = 6, RISE = 0.2, TREAD = 0.34, D = 1.4;
  const tones = [C.da, C.daToi, C.da, C.daSang, C.daToi];
  const blocks: React.ReactNode[] = [];
  for (let i = 0; i < N; i++) {
    const cx = (N / 2 - i - 0.5) * TREAD; // bậc 0 ở phía +x, thấp nhất
    const tW = TREAD + (r() - 0.5) * 0.03;
    for (let j = 0; j < i + 1; j++) {
      const last = j === i;
      const h = RISE - 0.012 - r() * 0.012;
      const y = j * RISE + h / 2 + 0.006;
      // hàng chia hai khối lệch mạch đứng theo chiều sâu z
      const split = (r() - 0.5) * 0.5;
      const dz1 = D / 2 + split * 0.5, dz2 = D - dz1;
      const col = tones[(i * 2 + j * 3) % tones.length];
      blocks.push(<B key={`a${i}_${j}`} p={[cx + (r() - 0.5) * 0.02, y, -D / 2 + dz1 / 2]} s={[tW, h, dz1 - 0.01]} c={col} />);
      blocks.push(<B key={`b${i}_${j}`} p={[cx + (r() - 0.5) * 0.02, y, -D / 2 + dz1 + dz2 / 2]} s={[tW - 0.015 * (j % 2), h - 0.008, dz2 - 0.01]} c={tones[(i + j * 2 + 1) % tones.length]} />);
      if (last) {
        // mặt bậc: tấm sáng nhô mép trước, mòn lõm giữa
        blocks.push(<B key={`t${i}`} p={[cx + 0.012, (i + 1) * RISE + 0.012, 0]} s={[tW + 0.04, 0.026, D + 0.03]} c={C.daSang} />);
        blocks.push(<B key={`m${i}`} p={[cx, (i + 1) * RISE + 0.027, 0.05 + (r() - 0.5) * 0.2]} s={[tW * 0.5, 0.004, D * 0.5]} c={C.da} cast={false} />);
      }
    }
  }
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {blocks}
      {/* nền móng tối sát đất ở chân thang */}
      <B p={[0, 0.02, 0]} s={[N * TREAD + 0.1, 0.04, D + 0.06]} c={C.daDam} />
      {/* rêu ở chân bậc thấp */}
      <B p={[N * TREAD / 2 - 0.2, 0.07, D / 2 + 0.006]} s={[0.34, 0.07, 0.01]} c={C.reu} cast={false} />
      <B p={[N * TREAD / 2 - 0.62, 0.05, D / 2 + 0.006]} s={[0.2, 0.05, 0.01]} c={C.reu} cast={false} />
      {/* góc bậc mẻ: hai mảnh tối ở mép */}
      <B p={[0.03, 3 * RISE + 0.05, D / 2 + 0.022]} s={[0.09, 0.07, 0.004]} c={C.daDam} cast={false} r={[0, 0, 0.3]} />
      <B p={[-N * TREAD / 2 + 0.5, 5 * RISE + 0.03, D / 2 + 0.022]} s={[0.07, 0.05, 0.004]} c={C.ro} cast={false} />
      {/* nến cháy dở trên bậc thứ ba (dấu vết đời sống) */}
      <FacetLathe pos={[(N / 2 - 2.5) * TREAD, 3 * RISE + 0.026, 0.3]} profile={[[0.0, 0], [0.03, 0], [0.028, 0.07], [0.0, 0.075]]} sides={8} color={C.sap} tones={[1.05, 0.85]} contact={false} />
      <FacetLathe pos={[(N / 2 - 2.5) * TREAD, 3 * RISE + 0.026, 0.3]} profile={[[0.0, 0], [0.05, 0], [0.045, 0.006], [0.0, 0.006]]} sides={8} color={C.sap} contact={false} />
      {/* đá vụn rơi dưới chân */}
      <B p={[N * TREAD / 2 + 0.2, 0.04, 0.4]} s={[0.2, 0.08, 0.14]} c={C.da} r={[0, 0.5, 0.1]} />
      <B p={[N * TREAD / 2 + 0.42, 0.025, 0.15]} s={[0.1, 0.05, 0.08]} c={C.daToi} r={[0, -0.4, 0]} />
      <B p={[N * TREAD / 2 + 0.05, 0.02, 0.75]} s={[0.07, 0.04, 0.06]} c={C.daSang} r={[0, 0.9, 0]} />
    </group>
  );
};

// ------------------------------------------------------------------ 2. GHẾ DÀI GỖ THẤP
/** Ghế dài thấp: mặt ván dày hai tấm ghép (mạch giữa), hai chân tấm ván có khoét chữ U, thanh giằng dọc xuyên chân, thanh ốp mép dưới,
 *  mép mặt sờn sáng, chốt gỗ ló, một mảnh vải gấp vắt trên mặt, vệt nước tối, chân chạm đất lệch nhẹ. */
export const TdGheDaiGo: React.FC<{pos?: V3; rotY?: number; seed?: number}> = /* kho:ok ghế dài gỗ thấp hai chân ván; kho chỉ có ghế đẩu, ghế sân ga */ ({pos = [0, 0, 0], rotY = 0, seed = 8}) => {
  const r = rnd(seed), L = 1.3, Dp = 0.36, H = 0.42;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* mặt ghế: hai ván ghép */}
      <B p={[0, H - 0.03, -Dp / 4]} s={[L, 0.06, Dp / 2 - 0.004]} c={C.go} />
      <B p={[0.02, H - 0.032, Dp / 4]} s={[L - 0.03, 0.062, Dp / 2 - 0.004]} c={C.goSang} />
      {/* mép sờn sáng */}
      <B p={[-0.1, H + 0.001, Dp / 2 + 0.002]} s={[0.5 + r() * 0.2, 0.006, 0.01]} c="#c99a62" cast={false} />
      {/* thanh ốp dưới mặt */}
      <B p={[0, H - 0.095, Dp / 2 - 0.045]} s={[L - 0.28, 0.07, 0.03]} c={C.goToi} />
      <B p={[0, H - 0.095, -Dp / 2 + 0.045]} s={[L - 0.28, 0.07, 0.03]} c={C.goToi} />
      {/* hai chân tấm ván khoét chữ U */}
      {[-1, 1].map((s, i) => (
        <group key={i} position={[s * (L / 2 - 0.15), 0, 0]}>
          <B p={[0, (H - 0.06) / 2, 0]} s={[0.05, H - 0.06, Dp - 0.06]} c={i ? C.goToi : C.go} />
          {/* khoét U: hai chân hai bên và tấm tối ở giữa */}
          <B p={[0, 0.08, 0]} s={[0.052, 0.16, Dp * 0.4]} c={C.goDam} cast={false} />
          <B p={[s * 0.03, 0.01, 0.0]} s={[0.07, 0.02, Dp - 0.04]} c={C.goDam} />
          {/* chốt gỗ ló */}
          <B p={[s * 0.03, H - 0.18, 0.05 + r() * 0.04]} s={[0.04, 0.025, 0.025]} c={C.goSang} cast={false} />
        </group>
      ))}
      {/* thanh giằng dọc xuyên chân, ló hai đầu */}
      <B p={[0, 0.17, 0]} s={[L - 0.05, 0.045, 0.05]} c={C.go} />
      <B p={[-(L / 2 - 0.1), 0.17, 0]} s={[0.04, 0.03, 0.03]} c={C.goSang} />
      {/* mảnh vải gấp vắt trên mặt ghế (dấu vết đời sống) */}
      <B p={[0.28, H + 0.012, 0.02]} s={[0.32, 0.024, 0.2]} c={C.vai} r={[0, 0.2, 0]} />
      <B p={[0.28, H + 0.028, 0.02]} s={[0.26, 0.012, 0.15]} c="#a08c70" r={[0, 0.2, 0]} cast={false} />
      {/* vệt nước tối trên mặt */}
      <B p={[-0.3, H + 0.002, -0.05]} s={[0.18, 0.003, 0.09]} c={C.goToi} cast={false} r={[0, 0.3, 0]} />
    </group>
  );
};

// ------------------------------------------------------------------ 3. THÙNG GỖ
/** Một thùng: khung bốn cột góc + hai thanh ngang trên dưới + nẹp chéo mỗi mặt, giữa là ván nền hơi lõm; đinh, nắp có gờ. */
const Thung: React.FC<{pos: V3; s: V3; rotY?: number; seed: number; chu?: boolean}> = /* kho:ok thùng khung nẹp chéo như tranh; thùng kho là một khối nâu */ ({pos, s, rotY = 0, seed, chu = false}) => {
  const r = rnd(seed), [w, h, d] = s, zf = d / 2, xf = w / 2, e = 0.075;
  const diag = (len: number, ang: number, p: V3, k: string, rot: V3) => <B key={k} p={p} s={[len, 0.07, 0.022]} c={C.goSang} r={rot} />;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* lõi ván nền (hơi lõm so với khung) */}
      <B p={[0, h / 2, 0]} s={[w - 0.02, h - 0.02, d - 0.02]} c={C.go} />
      {/* nắp: tấm nhô, chia ván */}
      <B p={[(r() - 0.5) * 0.02, h + 0.015, 0]} s={[w + 0.03, 0.03, d + 0.03]} c={C.goToi} />
      <B p={[0, h + 0.032, -d * 0.25]} s={[w - 0.06, 0.012, d * 0.45]} c={C.goSang} cast={false} />
      <B p={[0.02, h + 0.032, d * 0.24]} s={[w - 0.1, 0.012, d * 0.45]} c={C.go} cast={false} />
      {/* bốn cột góc */}
      {[[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([sx, sz], i) => <B key={i} p={[sx * (xf - e / 2), h / 2, sz * (zf - e / 2)]} s={[e, h, e]} c={i % 2 ? C.goToi : C.goSang} />)}
      {/* thanh ngang trên dưới, mặt trước và mặt phải */}
      {[0.045, h - 0.045].map((y, k) => <B key={'f' + k} p={[0, y, zf + 0.004]} s={[w - 2 * e + 0.01, 0.075, 0.03]} c={C.goSang} />)}
      {[0.045, h - 0.045].map((y, k) => <B key={'s' + k} p={[xf + 0.004, y, 0]} s={[0.03, 0.075, d - 2 * e + 0.01]} c={C.goToi} />)}
      {/* nẹp chéo mặt trước và mặt phải */}
      {(() => { const iw = w - 2 * e, ih = h - 0.18, a = Math.atan2(ih, iw); return diag(Math.hypot(iw, ih), a, [0, h / 2, zf + 0.006], 'df', [0, 0, a]); })()}
      {(() => { const iw = d - 2 * e, ih = h - 0.18, a = Math.atan2(ih, iw); return <B key="ds" p={[xf + 0.006, h / 2, 0]} s={[0.022, 0.07, Math.hypot(iw, ih)]} c={C.go} r={[a, 0, 0]} />; })()}
      {/* khe ván trên mặt trước (hai bên nẹp chéo) */}
      {[0.28, 0.72].map((t, k) => <B key={'k' + k} p={[(k ? 0.26 : -0.26) * w, h * t, zf - 0.002]} s={[w * 0.28, 0.008, 0.006]} c={C.goDam} cast={false} />)}
      {/* đinh */}
      {[-1, 1].map((sx) => [0.045, h - 0.045].map((y, k) => <B key={`n${sx}${k}`} p={[sx * (xf - 0.2), y, zf + 0.021]} s={[0.014, 0.014, 0.006]} c={C.dinh} cast={false} />))}
      {chu ? <>
        <B p={[-w * 0.2, h * 0.76, zf + 0.0] } s={[w * 0.2, 0.002, 0.002]} c={C.chu} cast={false} />
        <B p={[w * 0.22, h * 0.34, zf + 0.018]} s={[0.17, 0.07, 0.004]} c={C.chu} cast={false} />
        <B p={[w * 0.22, h * 0.34 - 0.0, zf + 0.021]} s={[0.12, 0.012, 0.003]} c={C.sap} cast={false} />
      </> : null}
    </group>
  );
};
/** Hai thùng chồng lệch: thùng dưới lớn có chữ sơn tối, thùng trên nhỏ hơn xoay lệch, nắp hở một ván. Một ván long ra dựa chân, sợi rơm rơi. */
export const TdThungGo: React.FC<{pos?: V3; rotY?: number}> = /* kho:ok hai thùng khung nẹp chéo chồng lệch như tranh; kho chưa có */ ({pos = [0, 0, 0], rotY = 0}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <Thung pos={[0, 0, 0]} s={[0.9, 0.74, 0.7]} seed={21} chu />
    <Thung pos={[-0.05, 0.77, 0.02]} s={[0.76, 0.5, 0.6]} rotY={0.12} seed={29} />
    {/* ván long ra dựa chân thùng */}
    <B p={[0.62, 0.22, 0.42]} s={[0.07, 0.46, 0.02]} c={C.goToi} r={[0.1, 0.4, 0.2]} />
    {/* mẩu rơm / dây rơi */}
    <B p={[0.5, 0.008, 0.62]} s={[0.22, 0.012, 0.015]} c={C.vai} cast={false} r={[0, 0.5, 0]} />
    <B p={[0.58, 0.008, 0.66]} s={[0.14, 0.012, 0.012]} c="#a08c70" cast={false} r={[0, -0.4, 0]} />
  </group>
);

const KT3 = {
  da1: '#7b4a2c', da2: '#9a4b32', da3: '#b3823f', da4: '#5d4a38', gay: '#4a3023', gayMau: '#c9a45a', giay: '#dccfa6', giayToi: '#bfb088', bang: '#c8452f',
  sat: '#2c2f38', satSang: '#434854', satToi: '#1d2027', kinh: '#f0c27a', nen: '#ffe3a6', lua: '#f08a2a', luaTrong: '#ffd860', sap: '#e6dcc0',
  go: '#8f643a', goToi: '#6a4528', goSang: '#a9784a', dai: '#3a3f4a', daiSang: '#505664', phan: '#d8d2bc', nut: '#2a1c12',
};

/* ───────── 1. CHỒNG SÁCH DA ───────── */
/** Một cuốn sách nằm: dài theo x, gáy quay +z. Hai bìa dày, khối giấy lùi vào (thấy dải kem ở hai đầu), gáy có ba gờ gồ và hai vạch vàng, góc bìa sờn. */
const Sach: React.FC<{p: V3; ry?: number; L: number; D: number; t: number; c: string; vach?: boolean; nhan?: string; seed?: number}> = ({p, ry = 0, L, D, t, c, vach = true, nhan, seed = 1}) => {
  const r = rnd(seed), bc = 0.011, pad = 0.012;
  const gx = [-0.26, 0.0, 0.26].map((k) => k * L + (r() - 0.5) * 0.02);
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <B p={[0, bc / 2, 0]} s={[L, bc, D]} c={c} />
      <B p={[0, t - bc / 2, 0]} s={[L, bc, D]} c={c} />
      <B p={[0, t / 2, -0.004]} s={[L - pad * 1.4, t - 2 * bc + 0.002, D - bc - 0.012]} c={KT3.giay} />
      <B p={[0, t * 0.5, -D / 2 + 0.006]} s={[L - pad * 1.4, 0.004, 0.004]} c={KT3.giayToi} cast={false} />
      {/* gáy */}
      <B p={[0, t / 2, D / 2 - 0.007]} s={[L, t, 0.016]} c={c} />
      {gx.map((x, i) => <B key={i} p={[x, t / 2, D / 2 + 0.002]} s={[0.026, t + 0.004, 0.012]} c={KT3.gay} />)}
      {vach ? [-0.4, 0.4].map((k, i) => <B key={i} p={[k * L, t / 2, D / 2 + 0.009]} s={[0.012, t * 0.9, 0.003]} c={KT3.gayMau} cast={false} />) : null}
      {nhan ? <B p={[(gx[0] + gx[1]) / 2, t / 2, D / 2 + 0.009]} s={[Math.abs(gx[1] - gx[0]) * 0.55, t * 0.5, 0.003]} c={nhan} cast={false} /> : null}
      {/* góc sờn: bốn mảnh nhỏ sáng hơn một chút trên bìa trên */}
      {[[-1, -1], [1, -1], [1, 1]].map(([sx, sz], i) => <B key={i} p={[sx * (L / 2 - 0.02), t + 0.001, sz * (D / 2 - 0.02)]} s={[0.04, 0.003, 0.04]} c={KT3.da4} cast={false} />)}
    </group>
  );
};

/* kho:ok sách da chồng lên nhau không phải đá (khớp nhầm từ 'đá' trong tên) */
export const ChongSachDa: React.FC<{pos?: V3; rotY?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0, seed = 5}) => {
  const r = rnd(seed);
  // bốn cuốn chồng, mỗi cuốn một cỡ, lệch tay và xoay khác nhau
  const L1 = 0.46, D1 = 0.32, t1 = 0.095, L2 = 0.4, D2 = 0.28, t2 = 0.07, L3 = 0.42, D3 = 0.29, t3 = 0.058, L4 = 0.3, D4 = 0.21, t4 = 0.046;
  const y2 = t1, y3 = y2 + t2, y4 = y3 + t3;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Sach p={[0, 0, 0]} L={L1} D={D1} t={t1} c={KT3.da4} nhan={KT3.gayMau} seed={seed} />
      <Sach p={[0.03, y2, -0.01]} ry={0.16 + r() * 0.06} L={L2} D={D2} t={t2} c={KT3.da2} seed={seed + 1} />
      <Sach p={[-0.04, y3, 0.015]} ry={-0.2 - r() * 0.08} L={L3} D={D3} t={t3} c={KT3.da1} nhan={KT3.bang} seed={seed + 2} />
      <Sach p={[0.02, y4, 0.0]} ry={0.38 + r() * 0.1} L={L4} D={D4} t={t4} c={KT3.da3} vach={false} seed={seed + 3} />
      {/* huy hiệu tròn vàng trên bìa cuốn trên cùng */}
      <group position={[0.02, y4 + t4 + 0.002, 0.0]} rotation={[0, 0.38, 0]}>
        <FacetLathe profile={[[0, 0], [0.05, 0], [0.05, 0.004], [0, 0.004]]} sides={12} color={KT3.gayMau} contact={false} />
        <FacetLathe profile={[[0, 0.004], [0.028, 0.004], [0.028, 0.007], [0, 0.007]]} sides={12} color={KT3.da3} contact={false} />
        {/* khung vàng mảnh quanh bìa */}
        {[[0, 0.088, 0.24, 0.004], [0, -0.088, 0.24, 0.004], [0.118, 0, 0.004, 0.172], [-0.118, 0, 0.004, 0.172]].map(([x, z, w, d], i) => <B key={i} p={[x, 0.002, z]} s={[w, 0.003, d === 0.004 && w === 0.24 ? 0.004 : d]} c={KT3.gayMau} cast={false} />)}
      </group>
      {/* dải đánh dấu đỏ thò ra khỏi cuốn thứ hai và rũ xuống */}
      <B p={[0.205, y2 + t2 * 0.45, 0.04]} s={[0.012, 0.006, 0.09]} c={KT3.bang} r={[0, 0.16, 0]} cast={false} />
      <B p={[0.22, y2 + t2 * 0.2, 0.095]} s={[0.012, 0.05, 0.006]} c={KT3.bang} r={[0, 0.16, 0]} cast={false} />
      {/* mảnh giấy ghi chú kẹp giữa hai cuốn dưới */}
      <B p={[-0.2, y2 - 0.004, 0.14]} s={[0.08, 0.004, 0.06]} c={KT3.giay} r={[0, 0.5, 0]} cast={false} />
      {/* cuốn thứ năm dựa nghiêng vào mặt hông chồng, đứng trên sàn: gáy quay ra trước */}
      <group position={[0.315, 0, 0.0]} rotation={[0, -0.12, 0.2]}>
        <group position={[0.0, 0.17, 0]} rotation={[0, 0, Math.PI / 2]}>
          <group position={[0, 0.0, 0]}>
            <Sach p={[0.0, 0.0, 0]} L={0.34} D={0.24} t={0.062} c={KT3.da2} nhan={KT3.gayMau} seed={seed + 7} />
          </group>
        </group>
      </group>
    </group>
  );
};

/* ───────── 2. ĐÈN LỒNG SẮT ĐẶT ĐẤT ───────── */
/** Đa giác đùn: ngọn lửa hình giọt (đường cong bậc hai, một sắc), đùn mỏng. */
const NgonLua: React.FC<{p: V3; h: number; w: number; c: string}> = ({p, h, w, c}) => {
  const geo = React.useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0); s.quadraticCurveTo(w, 0.1 * h, w * 0.55, 0.45 * h); s.quadraticCurveTo(w * 0.35, 0.7 * h, 0.05 * w, h); s.quadraticCurveTo(-w * 0.1, 0.62 * h, -w * 0.5, 0.42 * h); s.quadraticCurveTo(-w, 0.08 * h, 0, 0);
    return new THREE.ExtrudeGeometry(s, {depth: 0.012, bevelEnabled: false, curveSegments: 10});
  }, [h, w]);
  return <mesh geometry={geo} position={p}><meshBasicMaterial color={c} fog={false} /></mesh>;
};
const VongSat: React.FC<{p: V3; R: number; tube: number; rot?: V3; c: string}> = ({p, R, tube, rot = [0, 0, 0], c}) => (
  <mesh position={p} rotation={rot} castShadow><torusGeometry args={[R, tube, 6, 14]} /><meshLambertMaterial color={c} /></mesh>
);

/* kho:ok đèn lồng sắt đặt đất có cửa hé, nến và lửa; kho chỉ có đèn treo cọc/cột */
export const DenLongSat: React.FC<{pos?: V3; rotY?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0, seed = 3}) => {
  const r = rnd(seed), w = 0.115, y0 = 0.04, hb = 0.28, y1 = y0 + hb;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* đế: bệ vuông dày hai bậc, chân thấp */}
      <B p={[0, 0.02, 0]} s={[0.27, 0.04, 0.27]} c={KT3.satToi} />
      <B p={[0, y0 + 0.012, 0]} s={[0.235, 0.024, 0.235]} c={KT3.sat} />
      {/* bốn cột góc, đai ngang giữa */}
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => <B key={i} p={[sx * w, y0 + hb / 2 + 0.01, sz * w]} s={[0.026, hb, 0.026]} c={KT3.satSang} />)}
      {[0.4, 0.62].map((k, i) => <B key={i} p={[0, y0 + hb * k, w]} s={[2 * w, 0.014, 0.014]} c={KT3.sat} />)}
      {[0.4].map((k, i) => <B key={i} p={[w, y0 + hb * k, 0]} s={[0.014, 0.014, 2 * w]} c={KT3.sat} />)}
      {/* khung thanh đứng giữa mặt trước chia ô kính, mặt hông có song chéo */}
      <B p={[0, y0 + hb / 2 + 0.01, w]} s={[0.012, hb, 0.012]} c={KT3.sat} />
      <B p={[w, y0 + hb / 2 + 0.01, 0]} s={[0.012, hb * 0.92, 0.012]} c={KT3.sat} />
      <B p={[-w, y0 + hb / 2 + 0.01, 0]} s={[0.012, hb * 0.92, 0.012]} c={KT3.sat} />
      {/* kính ấm hai bên (hông) và nền sau sáng; mặt trước để hở lộ nến và lửa */}
      <B p={[-w + 0.0, y0 + hb / 2 + 0.01, 0]} s={[0.008, hb - 0.03, 2 * w - 0.03]} c={KT3.kinh} cast={false} recv={false} />
      <B p={[0, y0 + hb / 2 + 0.01, -w]} s={[2 * w - 0.03, hb - 0.03, 0.008]} c={KT3.kinh} cast={false} recv={false} />
      <B p={[w - 0.0, y0 + hb / 2 + 0.01, 0.0]} s={[0.008, hb - 0.03, 2 * w - 0.03]} c={KT3.kinh} cast={false} recv={false} />
      {/* nến + giọt sáp + lửa */}
      <FacetLathe profile={[[0.034, 0], [0.034, 0.1], [0.026, 0.108], [0, 0.108]]} sides={9} color={KT3.sap} pos={[0, y0 + 0.024, 0]} contact={false} />
      <FacetLathe profile={[[0.05, 0], [0.05, 0.012], [0.03, 0.02], [0, 0.02]]} sides={9} color={KT3.sap} pos={[0, y0 + 0.024, 0]} contact={false} />
      <B p={[0.028, y0 + 0.095, 0.02]} s={[0.012, 0.045, 0.012]} c={KT3.sap} cast={false} />
      <B p={[0, y0 + 0.158, 0]} s={[0.006, 0.026, 0.006]} c={KT3.nut} cast={false} />
      <NgonLua p={[-0.009, y0 + 0.17, 0]} h={0.105} w={0.04} c={KT3.lua} />
      <NgonLua p={[-0.006, y0 + 0.175, 0.002]} h={0.065} w={0.022} c={KT3.luaTrong} />
      {/* nắp: vành, mái chóp bốn mặt, ống khói, nút */}
      <B p={[0, y1 + 0.03, 0]} s={[0.29, 0.024, 0.29]} c={KT3.sat} />
      <FacetLathe profile={[[0.2, 0], [0.19, 0.016], [0.06, 0.11], [0.05, 0.115], [0, 0.115]]} sides={4} rotY={Math.PI / 4} color={KT3.satSang} pos={[0, y1 + 0.042, 0]} contact={false} />
      <FacetLathe profile={[[0.05, 0], [0.05, 0.045], [0.065, 0.05], [0.065, 0.062], [0.0, 0.062]]} sides={8} color={KT3.sat} pos={[0, y1 + 0.15, 0]} contact={false} />
      {/* quai xách: vòng lớn đứng và vòng nhỏ móc vào nắp, quai lệch một chút */}
      <VongSat p={[0, y1 + 0.2 + 0.05, 0]} R={0.075} tube={0.011} rot={[0, 0.25, 0]} c={KT3.sat} />
      <VongSat p={[0, y1 + 0.2 + 0.0, 0.0]} R={0.025} tube={0.01} rot={[Math.PI / 2, 0, 0]} c={KT3.satSang} />
      {/* then cài ở khung trước */}
      <B p={[-w + 0.01, y0 + hb * 0.62 + 0.01, w + 0.01]} s={[0.02, 0.012, 0.016]} c={KT3.satSang} cast={false} />
      {/* vệt đời sống: sáp chảy trên bệ, mảnh giấy dán nhãn, một mẩu nến thừa */}
      <B p={[0.07 + r() * 0.02, y0 + 0.026, 0.09]} s={[0.04, 0.004, 0.03]} c={KT3.sap} cast={false} />
      <B p={[0.0, 0.003, 0.2]} s={[0.07, 0.006, 0.05]} c={KT3.giay} r={[0, 0.4, 0]} cast={false} />
      <FacetLathe profile={[[0.02, 0], [0.02, 0.05], [0, 0.05]]} sides={8} color={KT3.sap} pos={[-0.17, 0, 0.12]} />
      {/* nguồn sáng: quầng nhẹ và một đèn điểm yếu, ấm */}
      <Halo pos={[0, y0 + 0.2, 0.18]} r={0.5} strength={0.45} />
      {/* den-diem:ok đèn lồng là nguồn sáng của chính món */}<pointLight position={[0, y0 + 0.2, 0.15]} color="#ffb860" intensity={1.2} distance={2.5} decay={2} />
    </group>
  );
};
type P2 = [number, number];

const M = {
  go: '#8a6446', goToi: '#5c3f2d', goSau: '#3f2b20', bac: '#a7805a', tuong: '#8d6e55', van: '#6e4d38', vanSang: '#7d5a42',
  tham: '#8f2d36', thamToi: '#6e2229', vang: '#d3a23f', kem: '#e8dcc0', ao: '#5f6f86', sach1: '#6d3a2f', sach2: '#3f5a4c',
  kinhTrang: '#f1ead4', chi: '#3a2a22', hongNgoc: '#c98763', hoPhach: '#e6c97a', lucNhat: '#8fb7ad', xanhBang: '#b9d3d0', da: '#a9a193',
};

/** đa giác đùn có lỗ: plane 'xy' = hình nhìn thẳng (đùn theo z, giữa ở z=0). */
const Poly: React.FC<{pts: P2[]; t: number; c: string; p?: V3; r?: V3; holes?: P2[][]}> = ({pts, t, c, p = [0, 0, 0], r = [0, 0, 0], holes = []}) => {
  const g = useMemo(() => {
    const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
    holes.forEach((h) => sh.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y)))));
    const geo = new THREE.ExtrudeGeometry(sh, {depth: t, bevelEnabled: false});
    geo.translate(0, 0, -t / 2);
    return geo;
  }, [pts, t, holes]);
  return <mesh geometry={g} position={p} rotation={r} castShadow receiveShadow><meshLambertMaterial color={c} flatShading /></mesh>;
};
const arc = (r: number, a0: number, a1: number, n: number): P2[] => Array.from({length: n + 1}, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [Math.cos(a) * r, Math.sin(a) * r] as P2; });
const circ = (r: number, n: number): P2[] => arc(r, 0, Math.PI * 2, n).slice(0, n);
const sector = (r0: number, r1: number, a0: number, a1: number, n = 4): P2[] => [...arc(r1, a0, a1, n), ...arc(r0, a1, a0, n)];

/* =================== 1. CẦU THANG LỚN HAI NHÁNH (SẢNH) =================== */
const R1 = 1.5 / 9;           // bậc nhánh giữa
const R2 = 1.4 / 8;           // bậc hai nhánh bên
const Z0 = 1.7;               // mép bậc thấp nhất
const ZB = -2.6;              // tường sau
const FR = Math.atan(R1 / 0.3), BR = Math.atan(R2 / 0.4);

const Newel: React.FC<{p: V3; h?: number}> = ({p, h = 1.0}) => (
  <group position={p}>
    <B p={[0, h / 2, 0]} s={[0.15, h, 0.15]} c={M.goToi} />
    <B p={[0, h + 0.02, 0]} s={[0.22, 0.06, 0.22]} c={M.go} cast={false} />
    <B p={[0, h + 0.1, 0]} s={[0.12, 0.12, 0.12]} c={M.vang} cast={false} r={[0.4, 0.5, 0.2]} />
  </group>
);

/** cầu thang: nhánh giữa 9 bậc lên chiếu nghỉ sát tường, hai nhánh bên đi ra hai phía lên lan can tầng trên. */
export const CauThangHaiNhanh: React.FC<{pos?: V3; rotY?: number; s?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = -0.5, s = 1, seed = 7}) => {
  const R = rnd(seed);
  const sides = [1, -1] as const;
  const lech = useMemo(() => Array.from({length: 40}, () => R()), [seed]);   // lệch cố định theo seed
  return (
    <group position={pos} rotation={[0, rotY, 0]} scale={s}>
      {/* tường sau có ván ốp thấp và gờ; tường chỉ để lưng cầu thang có chỗ tựa */}
      <B p={[0, 2.8, ZB - 0.15]} s={[12.6, 5.6, 0.3]} c={M.tuong} />
      <B p={[0, 0.7, ZB + 0.03]} s={[12.6, 1.4, 0.06]} c={M.van} cast={false} />
      <B p={[0, 1.43, ZB + 0.05]} s={[12.6, 0.07, 0.1]} c={M.goToi} cast={false} />
      <B p={[0, 0.07, ZB + 0.05]} s={[12.6, 0.14, 0.1]} c={M.goToi} cast={false} />
      <B p={[0, 3.05, ZB + 0.05]} s={[12.6, 0.08, 0.1]} c={M.goToi} cast={false} />
      {/* nhánh giữa */}
      {Array.from({length: 9}, (_, i) => {
        const top = (i + 1) * R1, zf = Z0 - i * 0.3, d = zf - ZB, w = 2.4 + Math.max(0, 3 - i) * 0.12;
        return <group key={i}>
          <B p={[0, (top - 0.05) / 2, (zf + ZB) / 2]} s={[w, top - 0.05, d]} c={M.goToi} />
          <B p={[0, top - 0.025, (zf + ZB) / 2 + 0.04]} s={[w + 0.04, 0.05, d + 0.08]} c={M.bac} />
          {i < 8 && <>
            <B p={[0, top - 0.03, zf - 0.1]} s={[1.5, 0.014, 0.3]} c={M.tham} cast={false} />
            <B p={[0, top - R1 / 2 - 0.03, zf + 0.047]} s={[1.5, R1 - 0.07, 0.012]} c={M.thamToi} cast={false} />
            {[1, -1].map((sd) => <B key={sd} p={[sd * 0.78, top - 0.01, zf + 0.0]} s={[0.05, 0.02, 0.05]} c={M.vang} cast={false} />)}
          </>}
        </group>;
      })}
      {/* hai nhánh bên */}
      {sides.map((sd) => <group key={sd}>
        {Array.from({length: 8}, (_, j) => {
          const xin = 1.2 + 0.4 * j, top = 1.5 + (j + 1) * R2, len = 5.4 - xin;
          return <group key={j}>
            <B p={[sd * (xin + 5.4) / 2, (top - 0.05) / 2, -2.0]} s={[len, top - 0.05, 1.2]} c={M.goToi} />
            <B p={[sd * ((xin + 5.4) / 2 - 0.04), top - 0.025, -2.0]} s={[len + 0.08, 0.05, 1.24]} c={j === 7 ? M.go : M.bac} />
          </group>;
        })}
        {/* thành bậc: tấm chéo kiểu "dây cung mở", hai ô ván ốp sáng hơn, một cột chia lệch */}
        <group scale={[sd, 1, 1]}>
          <Poly pts={[[1.2, 0], [5.4, 0], [5.4, 2.78], [4.0, 2.78], [1.2, 1.555]]} t={0.07} c={M.goSau} p={[0, 0, -1.37]} />
          <Poly pts={[[1.5, 0.35], [3.1, 0.35], [3.1, 2.09], [1.5, 1.4]]} t={0.02} c={M.van} p={[0, 0, -1.325]} />
          <Poly pts={[[3.3, 0.35], [5.1, 0.35], [5.1, 2.45], [4.0, 2.45], [3.3, 2.17]]} t={0.02} c={M.van} p={[0, 0, -1.325]} />
          {/* lan can nhánh bên: cột con, tay vịn nghiêng rồi ngang */}
          {Array.from({length: 11}, (_, k) => {
            const x = 1.35 + k * 0.25 + (lech[k] - 0.5) * 0.02, j = Math.min(7, Math.floor((x - 1.2) / 0.4)), base = 1.5 + (j + 1) * R2;
            const top = 1.675 + 0.4375 * (x - 1.2) + 0.84;
            return <B key={k} p={[x, (base + top) / 2, -1.45]} s={[0.05, top - base, 0.05]} c={M.go} cast={false} />;
          })}
          <B p={[2.6, 1.675 + 0.4375 * 1.4 + 0.9, -1.45]} s={[2.8 / Math.cos(BR), 0.07, 0.1]} r={[0, 0, BR]} c={M.goToi} />
          <B p={[4.7, 3.8, -1.45]} s={[1.4, 0.07, 0.1]} c={M.goToi} />
          {Array.from({length: 5}, (_, k) => <B key={k} p={[4.15 + k * 0.27, 3.34, -1.45]} s={[0.05, 0.86, 0.05]} c={M.go} cast={false} />)}
          <Newel p={[1.2, 1.675, -1.45]} />
          <Newel p={[4.0, 2.9, -1.45]} h={0.98} />
          <Newel p={[5.4, 2.9, -1.45]} h={0.98} />
        </group>
      </group>)}
      {/* thành bậc và lan can nhánh giữa */}
      {sides.map((sd) => <group key={sd}>
        <Poly pts={[[-1.75, 0], [1.0, 0], [1.0, 1.4], [0.7, 1.4], [-1.75, 0.04]]} t={0.06} c={M.goSau} p={[sd * 1.23, 0, 0]} r={[0, Math.PI / 2, 0]} />
        {Array.from({length: 8}, (_, k) => {
          const z = 1.45 - k * 0.27 + (lech[11 + k] - 0.5) * 0.02, i = Math.max(0, Math.min(8, Math.floor((Z0 - z) / 0.3))), base = (i + 1) * R1;
          const top = R1 + (Z0 - z) * (R1 / 0.3) + 0.82;
          return <B key={k} p={[sd * 1.15, (base + top) / 2, z]} s={[0.05, top - base, 0.05]} c={M.go} cast={false} />;
        })}
        <B p={[sd * 1.15, R1 + 0.9 * 0 + (Z0 - 0.45) * (R1 / 0.3) + 0.9 - 0.03, 0.45]} s={[0.1, 0.07, 3.0 / Math.cos(FR)]} r={[FR, 0, 0]} c={M.goToi} />
        <Newel p={[sd * 1.15, 0.07, 1.62]} h={1.05} />
        <Newel p={[sd * 1.15, 1.5, -0.7]} h={0.98} />
      </group>)}
      {/* cửa tủ vòm dưới nhánh phải, hơi hé */}
      <Poly pts={[[-0.35, 0], [0.35, 0], [0.35, 1.25], ...arc(0.35, 0, Math.PI, 8).map(([x, y]) => [x, y + 1.25] as P2)]} t={0.03} c={M.chi} p={[4.7, 0, -1.31]} />
      <B p={[4.52, 0.75, -1.28]} s={[0.05, 0.05, 0.04]} c={M.vang} cast={false} />
      {/* dấu vết đời sống: áo khoác vắt lên cột đầu thang, chồng sách trên bậc */}
      <Poly pts={[[0, 0], [0.34, -0.05], [0.4, -0.7], [0.2, -1.05], [0.02, -0.8]]} t={0.05} c={M.ao} p={[-1.15, 1.05, 1.6]} r={[0, 0.1, 0.06]} />
      <B p={[-0.5, R1 * 3 + 0.0, 1.0]} s={[0.36, 0.1, 0.26]} c={M.sach1} r={[0, 0.3, 0]} />
      <B p={[-0.48, R1 * 3 + 0.1, 1.0]} s={[0.3, 0.08, 0.22]} c={M.sach2} r={[0, -0.2, 0]} />
      {/* chân tường: đá dăm vụn do mái vỡ */}
      {[[-3.2, 0.3, 0.18, 0.12], [2.9, 0.6, 0.22, 0.1], [-2.0, 2.0, 0.15, 0.09]].map(([x, z, a, h], i) =>
        <B key={i} p={[x, h / 2, z]} s={[a + 0.1, h, a]} r={[0, i * 1.2, 0.1]} c={M.da} />)}
    </group>
  );
};

/* =================== 2. CỬA SỔ TRÒN HOA VĂN (SẢNH) =================== */
const CY = 3.2;
export const CuaSoTronHoaVan: React.FC<{pos?: V3; rotY?: number; s?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0.5, s = 1, seed = 5}) => {
  const R = rnd(seed);
  const pal = [M.hoPhach, M.lucNhat, M.kem, M.hongNgoc, M.xanhBang];
  const kinh = useMemo(() => {
    const out: {r0: number; r1: number; a0: number; a1: number; c: string}[] = [];
    const ring = (r0: number, r1: number, n: number, off: number, vo: number) => {
      for (let k = 0; k < n; k++) {
        const a0 = off + (k / n) * 6.2832 + 0.025, a1 = off + ((k + 1) / n) * 6.2832 - 0.025;
        out.push({r0, r1, a0, a1, c: k === vo ? M.kinhTrang : pal[Math.floor(R() * pal.length)]});
      }
    };
    ring(0.4, 0.76, 8, 0.2, -1); ring(0.84, 1.2, 16, 0, 5); ring(1.28, 1.6, 12, 0.26, -1);
    return out;
  }, [seed]);
  const wall = useMemo(() => [[-2.3, 0], [2.3, 0], [2.3, 5.6], [-2.3, 5.6]] as P2[], []);
  const hole = useMemo(() => circ(1.62, 40).map(([x, y]) => [x, y + CY] as P2), []);
  const ringGild = useMemo(() => circ(1.95, 36).map(([x, y]) => [x, y + CY] as P2), []);
  const ringDark = useMemo(() => circ(2.14, 36).map(([x, y]) => [x, y + CY] as P2), []);
  const holeG = useMemo(() => circ(1.58, 40).map(([x, y]) => [x, y + CY] as P2), []);
  const lead = (r0: number, r1: number) => useMemo(() => [circ(r1, 40).map(([x, y]) => [x, y + CY] as P2), circ(r0, 40).map(([x, y]) => [x, y + CY] as P2)], []);
  const l1 = lead(0.76, 0.84), l2 = lead(1.2, 1.28), l3 = lead(0.36, 0.4);
  return (
    <group position={pos} rotation={[0, rotY, 0]} scale={s}>
      {/* tường ván có lỗ tròn */}
      <Poly pts={wall} holes={[hole]} t={0.34} c={M.tuong} />
      <B p={[0, 0.6, 0.19]} s={[4.6, 1.2, 0.05]} c={M.van} cast={false} />
      {[[-1.55, 0.95], [-0.05, 1.5], [1.6, 0.9]].map(([x, w], i) => <B key={i} p={[x, 0.6, 0.225]} s={[w - 0.12, 0.84, 0.02]} c={M.vanSang} cast={false} />)}
      <B p={[0, 1.22, 0.2]} s={[4.6, 0.07, 0.1]} c={M.goToi} cast={false} />
      <B p={[0, 0.07, 0.2]} s={[4.6, 0.14, 0.1]} c={M.goToi} cast={false} />
      <B p={[0, 5.2, 0.2]} s={[4.6, 0.12, 0.1]} c={M.goToi} cast={false} />
      {/* khung: vòng gỗ mạ vàng dày + vòng gỗ tối ngoài; lùi vào: nền chì */}
      <Poly pts={ringDark} holes={[ringGild]} t={0.1} c={M.goSau} p={[0, 0, 0.22]} />
      <Poly pts={ringGild} holes={[holeG]} t={0.14} c={M.vang} p={[0, 0, 0.2]} />
      <Poly pts={holeG} t={0.03} c={M.chi} p={[0, 0, -0.08]} />
      {kinh.map((k, i) => <Poly key={i} pts={sector(k.r0, k.r1, k.a0, k.a1).map(([x, y]) => [x, y + CY] as P2)} t={0.03} c={k.c} p={[0, 0, -0.045]} />)}
      {/* nan chì: ba vòng và tám nan toả */}
      {[l1, l2, l3].map((l, i) => <Poly key={i} pts={l[0]} holes={[l[1]]} t={0.05} c={M.chi} p={[0, 0, -0.03]} />)}
      {Array.from({length: 8}, (_, k) => <group key={k} position={[0, CY, -0.02]} rotation={[0, 0, (k / 8) * 6.2832]}><B p={[0, 1.0, 0]} s={[0.055, 1.24, 0.05]} c={M.chi} cast={false} r={[0, 0, 0]} /></group>)}
      {/* hoa văn giữa: tám cánh và nhụy */}
      {Array.from({length: 8}, (_, k) => <Poly key={k} pts={[[0, 0.05], [0.1, 0.2], [0, 0.36], [-0.1, 0.2]]} t={0.03} c={k % 2 ? M.vang : M.hongNgoc} p={[0, CY, -0.0]} r={[0, 0, (k / 8) * 6.2832]} />)}
      <Poly pts={circ(0.09, 8)} t={0.04} c={M.thamToi} p={[0, CY, 0.0]} />
      {/* bệ cửa, mấu đỡ, chân tường */}
      <B p={[0, 1.34, 0.4]} s={[2.9, 0.1, 0.5]} c={M.go} />
      {[-1.1, 1.1].map((x) => <B key={x} p={[x, 1.2, 0.3]} s={[0.12, 0.2, 0.28]} c={M.goToi} />)}
      {/* dấu vết đời sống: chân nến đồng, nến cháy dở có giọt sáp, cuốn sách úp */}
      <FacetLathe profile={[[0.1, 0], [0.1, 0.03], [0.03, 0.09], [0.03, 0.2], [0.075, 0.24], [0.075, 0.26]]} sides={8} color={M.vang} pos={[0.55, 1.39, 0.42]} contact={false} />
      <FacetLathe profile={[[0.036, 0], [0.036, 0.15], [0.02, 0.16]]} sides={7} color={M.kem} pos={[0.55, 1.65, 0.42]} contact={false} />
      <B p={[0.59, 1.5, 0.42]} s={[0.025, 0.06, 0.025]} c={M.kem} cast={false} />
      <B p={[-0.5, 1.4, 0.4]} s={[0.4, 0.07, 0.3]} c={M.sach1} r={[0, 0.35, 0]} />
      <B p={[-0.5, 1.47, 0.4]} s={[0.36, 0.05, 0.26]} c={M.kem} r={[0, 0.35, 0]} />
      {/* ghế dài thấp dưới cửa sổ: chạm đất */}
      <B p={[0, 0.5, 0.75]} s={[2.4, 0.08, 0.5]} c={M.bac} />
      {[-1.05, 1.05].map((x) => <B key={x} p={[x, 0.23, 0.75]} s={[0.12, 0.46, 0.4]} c={M.goToi} />)}
      <B p={[0, 0.3, 0.75]} s={[2.1, 0.06, 0.06]} c={M.goToi} cast={false} />
      <B p={[-0.4, 0.58, 0.72]} s={[0.5, 0.08, 0.34]} c={M.ao} r={[0, 0.2, 0]} />
    </group>
  );
};
