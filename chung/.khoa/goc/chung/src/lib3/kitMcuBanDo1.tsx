import React, {useMemo} from 'react';
import * as THREE from 'three';
import {B, Label} from './kit';
import {FacetLathe, Halo} from './look';
import {Sprite, rnd} from './depth';
import type {Ctx} from './depth';
import {paint} from '../mould/draw';
import type {Spec} from '../mould/draw';

/** KIT ĐỒ KHO CHUNG từ tập phim-tv/mcu-ban-do-1 (Daniel 10/12/2026: "có đưa"): 10 món đã lên hình, giữ nguyên hình (cỡ, màu, seed mặc định).
 *  Bom và lò phản ứng: BomStark (khối tiện, cánh đuôi, chữ STARK), LoPhanUng (mảng phẳng tự sáng, mỗi mảng một màu).
 *  Hình chiếu và bệ găng: HinhChieuAI (khối lưới xanh lơ xoay chậm), BeGang (bệ thép và găng vô cực úp). Mặt phố: ManHinhLon, DayDen, TuyetDong.
 *  Khói, nổ, hố: KhoiCot, VuNoPhang (hình phẳng ba sắc lởm), HoNo (mảng phẳng sát đất). Không gradient, không ảnh gen.
 *  Khác bản trong tập: ManHinhLon nhận bộ khuôn mặt qua `matSpec` (kho chung không import cast của kênh); hình 'peter' mà không có `matSpec` thì vẽ nhiễu. */
type V3 = [number, number, number];
type P2 = [number, number];

/** đa giác phẳng tự sáng trong mặt phẳng xy của nhóm cha, đặt ở độ cao z */
const Pg: React.FC<{pts: P2[]; z: number; mau: string}> = ({pts, z, mau}) => {
  const g = useMemo(() => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return new THREE.ShapeGeometry(s); }, [JSON.stringify(pts)]);
  return <mesh geometry={g} position={[0, 0, z]} userData={{noRecv: true}}><meshBasicMaterial color={mau} /></mesh>;
};
const rect = (cx: number, cy: number, w: number, h: number): P2[] => [[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w / 2, cy + h / 2], [cx - w / 2, cy + h / 2]];
const dieu = (cx: number, cy: number, r: number, n = 8, rot = 0.3): P2[] => Array.from({length: n}, (_, i) => [cx + Math.cos(rot + (i / n) * Math.PI * 2) * r, cy + Math.sin(rot + (i / n) * Math.PI * 2) * r * 0.9]);

/** BOM STARK: thân giọt nước dài khoảng 1,2 m (khối tiện 12 mặt, mũi bọc một dải sậm), đuôi có hộp và hai cánh chéo, chữ STARK trắng đậm chạy dọc thân.
 *  pos = mũi bom (nằm chìm trong đống gạch); `nghieng` âm: đuôi ngả sang phải. */
export const BomStark: React.FC<{pos: V3; nghieng?: number; rotY?: number}> = ({pos, nghieng = -0.4, rotY = 0}) => (
  <group position={pos} rotation={[0, rotY, nghieng]}>
    <FacetLathe profile={[[0.03, 0], [0.13, 0.07], [0.2, 0.2], [0.235, 0.38], [0.235, 0.62], [0.2, 0.84], [0.13, 1.0], [0.1, 1.08]]} sides={12} color="#4a5058" cast contact={false} />
    <FacetLathe profile={[[0.031, 0], [0.134, 0.072], [0.206, 0.206]]} sides={12} color="#2f343b" cast contact={false} />
    <B p={[0, 1.12, 0]} s={[0.18, 0.1, 0.18]} c="#2f343b" />
    <B p={[0, 1.2, 0]} s={[0.4, 0.16, 0.02]} c="#6c727a" r={[0, 0, 0]} />
    <B p={[0, 1.2, 0]} s={[0.02, 0.16, 0.4]} c="#7a8088" />
    <group position={[0, 0.56, 0.238]} rotation={[0, 0, Math.PI / 2]}>
      <Label text="STARK" p={[0, 0, 0]} w={0.62} h={0.2} ink="#f6f2e8" />
    </group>
  </group>
);

/** LÒ PHẢN ỨNG nhỏ trong mặt phẳng xy của nhóm cha (nằm cùng mặt phẳng với vòng hoa): vỏ xám thép, vòng sáng lơ, lõi lơ nhạt, ba nan tối. Mảng phẳng tự sáng, mỗi mảng một màu. r = bán kính ngoài (m). */
export const LoPhanUng: React.FC<{r?: number}> = ({r = 0.3}) => (
  <group>
    <Pg pts={dieu(0, 0, r, 24, 0)} z={0.002} mau="#4f5a64" />
    <Pg pts={dieu(0, 0, r * 0.84, 24, 0)} z={0.004} mau="#7fe4f2" />
    <Pg pts={dieu(0, 0, r * 0.62, 24, 0)} z={0.006} mau="#4f5a64" />
    <Pg pts={dieu(0, 0, r * 0.52, 24, 0)} z={0.008} mau="#d9fbff" />
    {[0, 1, 2].map((i) => <Pg key={i} pts={rect(0, 0, r * 1.62, r * 0.09).map(([x, y]) => [x * Math.cos(i * 1.047) - y * Math.sin(i * 1.047), x * Math.sin(i * 1.047) + y * Math.cos(i * 1.047)] as P2)} z={0.005} mau="#4f5a64" />)}
  </group>
);


const PI = Math.PI;

/** cạnh sáng: thanh mỏng tự sáng một màu */
const Canh: React.FC<{a: V3; b: V3; w: number; c: string}> = ({a, b, w, c}) => {
  const {mid, q, L} = useMemo(() => { const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), d = vb.clone().sub(va); return {mid: va.clone().add(vb).multiplyScalar(0.5), L: d.length(), q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())}; }, [a.join(), b.join()]);
  return <mesh position={mid} quaternion={q}><boxGeometry args={[w, L, w]} /><meshBasicMaterial color={c} fog={false} /></mesh>;
};
const KhungLapPhuong: React.FC<{h: number; w: number; c: string; cMat?: string; oMat?: number}> = ({h, w, c, cMat, oMat = 0.1}) => {
  const P = (x: number, y: number, z: number): V3 => [x * h, y * h, z * h];
  const e: [V3, V3][] = [];
  const dinh = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [x, y, z] as [number, number, number])));
  dinh.forEach((p, i) => dinh.forEach((q, j) => { if (j > i && (+(p[0] !== q[0]) + +(p[1] !== q[1]) + +(p[2] !== q[2])) === 1) e.push([P(...p), P(...q)]); }));
  return (
    <group>
      {e.map(([a, b], i) => <Canh key={i} a={a} b={b} w={w} c={c} />)}
      {dinh.map((p, i) => <mesh key={'v' + i} position={P(...p)} scale={w * 2.2}><octahedronGeometry args={[1]} /><meshBasicMaterial color="#ecfbff" fog={false} /></mesh>)}
      {cMat ? [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]].map(([x, y, z], i) =>
        <mesh key={'f' + i} position={P(x, y, z)} rotation={[y ? PI / 2 : 0, x ? PI / 2 : 0, 0]}><boxGeometry args={[2 * h, 2 * h, 0.004]} /><meshBasicMaterial color={cMat} transparent opacity={oMat} depthWrite={false} fog={false} /></mesh>) : null}
    </group>
  );
};

/** KHỐI HÌNH CHIẾU của trí tuệ nhân tạo: tâm ở pos, cạnh 0,5 m x s. f = khung (xoay chậm); hanhTinh = đĩa hành tinh nâu vàng nhạt có chấm tím (c8); qua = đĩa Trái Đất xanh lam nhỏ (c5, tiếng "Trái Đất"). */
export const HinhChieuAI: React.FC<{pos: V3; s?: number; f?: number; hanhTinh?: boolean; qua?: boolean; quang?: boolean}> = ({pos, s = 1, f = 0, hanhTinh, qua, quang = true}) => {
  const XL = '#8fe8ff', XL_SANG = '#d6f6ff';
  return (
    <group position={pos} scale={s}>
      <group rotation={[0, f * 0.022, 0]}>
        <KhungLapPhuong h={0.25} w={0.012} c={XL} cMat="#8fe8ff" oMat={0.1} />
        <group rotation={[0.6, 0.78, 0]}><KhungLapPhuong h={0.115} w={0.008} c={XL_SANG} /></group>
      </group>
      {/* đĩa nằm trong khối, luôn quay mặt về máy (nhóm không xoay theo khối) */}
      {hanhTinh ? <group position={[0, 0, 0.02]}>
        <mesh><circleGeometry args={[0.15, 40]} /><meshBasicMaterial color="#c79a5a" fog={false} /></mesh>
        <mesh position={[-0.03, 0.03, 0.002]}><circleGeometry args={[0.1, 32]} /><meshBasicMaterial color="#b58648" fog={false} /></mesh>
        <mesh position={[0.07, -0.05, 0.004]}><circleGeometry args={[0.035, 20]} /><meshBasicMaterial color="#9a68e0" fog={false} /></mesh>
        <mesh position={[0.07, -0.05, 0.006]}><circleGeometry args={[0.016, 16]} /><meshBasicMaterial color="#e8d8ff" fog={false} /></mesh>
      </group> : null}
      {qua ? <group position={[0, 0, 0.02]}>
        <mesh><circleGeometry args={[0.1, 36]} /><meshBasicMaterial color="#4a82de" fog={false} /></mesh>
        <mesh position={[-0.03, 0.02, 0.002]}><circleGeometry args={[0.04, 8]} /><meshBasicMaterial color="#6fae6a" fog={false} /></mesh>
        <mesh position={[0.04, -0.035, 0.002]}><circleGeometry args={[0.03, 8]} /><meshBasicMaterial color="#6fae6a" fog={false} /></mesh>
      </group> : null}
      {quang ? <Halo pos={[0, 0, 0.1]} r={0.55} color="#8fe8ff" strength={0.1} bui={false} /> : null}
    </group>
  );
};

/** GĂNG VÔ CỰC úp trên đỉnh bệ: tay găng vàng thẳng đứng, mu bàn tay quay ra trước, bàn tay tiện ngón; sáu ô đá màu tự sáng. */
const DA_MAU = {lam: '#3d78e8', vang: '#f4d03c', do: '#e04040', tim: '#9a56d8', cam: '#f28c2c', luc: '#46c878'};
const VANG = '#d6a93a', VANG_TOI = '#a97f1e', VANG_SANG = '#ecc860', XANH_NEN = '#3a4f8c', DEN = '#2b3136';
const VienNgoc: React.FC<{p: V3; c: string; s?: number}> = ({p, c, s = 0.022}) => <group position={p}>
  <mesh scale={[s, s * 1.25, s * 0.7]}><octahedronGeometry args={[1]} /><meshBasicMaterial color={c} fog={false} /></mesh>
  <Halo pos={[0, 0, 0.04]} r={0.1} color={c} strength={0.14} bui={false} />
</group>;
export const BeGang: React.FC<{pos?: V3; rotY?: number; cao?: number}> = ({pos = [0, 0, 0], rotY = 0, cao = 0.9}) => {
  const THEP = '#8d98a0', THEP_TOI = '#5d6770', THEP_SANG = '#b7c1c7';
  const t = cao;   // mặt trên của bệ
  const ngon = [[-0.066, 0.155, 0.02], [-0.022, 0.175, 0], [0.022, 0.168, 0.01], [0.066, 0.145, 0.03]] as [number, number, number][];
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* bệ thép: đế rộng, thân vuông, mặt trên có gờ vàng */}
      <B p={[0, 0.02, 0]} s={[0.5, 0.04, 0.5]} c={THEP_TOI} />
      <B p={[0, t / 2, 0]} s={[0.2, t - 0.04, 0.2]} c={THEP} />
      <B p={[0, t * 0.62, 0.101]} s={[0.12, 0.05, 0.004]} c={VANG} />
      <B p={[0, t - 0.02, 0]} s={[0.34, 0.04, 0.34]} c={THEP_SANG} />
      <B p={[0, t + 0.0015, 0]} s={[0.345, 0.003, 0.345]} c={VANG} />
      {/* găng: cổ tay loe, mu bàn tay, bốn ngón thẳng và ngón cái chếch ra ngoài */}
      <group position={[0, t, 0]}>
        <FacetLathe profile={[[0.1, 0], [0.1, 0.045], [0.085, 0.09]]} sides={10} color={VANG_TOI} contact={false} tones={[0.9, 1.05]} />
        <FacetLathe profile={[[0.104, 0.045], [0.104, 0.058]]} sides={10} color={DEN} contact={false} tones={[1.0]} />
        <B p={[0, 0.155, 0]} s={[0.2, 0.14, 0.1]} c={VANG} />
        <B p={[0, 0.155, 0.052]} s={[0.15, 0.1, 0.006]} c={XANH_NEN} />
        {ngon.map(([x, y, z], i) => <group key={i}>
          <B p={[x, 0.27 + (y - 0.155) * 0.4, z * 0.0]} s={[0.044, 0.15 + (y - 0.155) * 0.6, 0.06]} c={i % 2 ? VANG_SANG : VANG} r={[0, 0, (i - 1.5) * -0.035]} />
          <B p={[x, 0.27 + (y - 0.155) * 0.4 + 0.075 + (y - 0.155) * 0.3, 0.0]} s={[0.048, 0.012, 0.064]} c={VANG_TOI} r={[0, 0, (i - 1.5) * -0.035]} />
        </group>)}
        <B p={[-0.135, 0.21, 0]} s={[0.05, 0.13, 0.06]} c={VANG} r={[0, 0, 0.75]} />
        <B p={[-0.17, 0.255, 0]} s={[0.052, 0.014, 0.064]} c={VANG_TOI} r={[0, 0, 0.75]} />
        {/* sáu ô đá: bốn viên ở khớp ngón, một viên giữa mu bàn tay, một viên ở ngón cái */}
        <VienNgoc p={[-0.066, 0.215, 0.07]} c={DA_MAU.lam} />
        <VienNgoc p={[-0.022, 0.222, 0.07]} c={DA_MAU.do} />
        <VienNgoc p={[0.022, 0.218, 0.07]} c={DA_MAU.tim} />
        <VienNgoc p={[0.066, 0.208, 0.07]} c={DA_MAU.luc} />
        <VienNgoc p={[0, 0.14, 0.074]} c={DA_MAU.vang} s={0.03} />
        <VienNgoc p={[-0.15, 0.225, 0.04]} c={DA_MAU.cam} />
      </group>
    </group>
  );
};

/** ------------------------------------------------------------------ màn hình lớn ------------------------------------------------------------------ */
const BG_MAN = '#2b3560', BG_MAN2 = '#3a4678';
/** nhiễu: các dải ngang sáng tối lệch nhau, vài khối vuông, mảng phẳng */
const paintNhieu = (seed: number) => (c: Ctx, W: number, H: number) => {
  const g = rnd(seed), mau = ['#4a5578', '#aab4d0', '#2a3050', '#d8def0', '#6a7698', '#1c2038'];
  c.fillStyle = BG_MAN; c.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 10 + Math.floor(g() * 14)) { c.fillStyle = mau[Math.floor(g() * mau.length)]; const x0 = g() * W * 0.5; c.fillRect(x0, y, W * (0.3 + g() * 0.7), 4 + g() * 12); }
  for (let i = 0; i < 26; i++) { c.fillStyle = mau[Math.floor(g() * mau.length)]; c.fillRect(g() * W, g() * H, 14 + g() * 40, 8 + g() * 22); }
};
/** người đeo mặt nạ Spider-Man: vai áo lam đỏ, mặt nạ đỏ, lưới đen, hai mắt trắng viền đen */
const paintMatNa = (c: Ctx, W: number, H: number) => {
  c.fillStyle = BG_MAN; c.fillRect(0, 0, W, H);
  c.fillStyle = BG_MAN2; c.fillRect(0, H * 0.78, W, H * 0.22);
  const cx = W / 2;
  // vai và thân áo: lam ở hai bên, đỏ ở giữa ngực
  c.fillStyle = '#2f4f9a'; c.beginPath(); c.ellipse(cx, H * 1.02, W * 0.34, H * 0.34, 0, Math.PI, 0); c.fill();
  c.fillStyle = '#c0382f'; c.beginPath(); c.ellipse(cx, H * 1.02, W * 0.2, H * 0.3, 0, Math.PI, 0); c.fill();
  c.strokeStyle = '#14141c'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(cx, H * 0.72); c.lineTo(cx, H); c.stroke();
  // cổ
  c.fillStyle = '#9c2a25'; c.fillRect(cx - W * 0.07, H * 0.62, W * 0.14, H * 0.16);
  // đầu: sẫm lệch phải, sáng ở giữa
  const hx = cx, hy = H * 0.37, rx = H * 0.25, ry = H * 0.31;
  c.fillStyle = '#9c2a25'; c.beginPath(); c.ellipse(hx + rx * 0.06, hy + ry * 0.03, rx, ry, 0, 0, 7); c.fill();
  c.fillStyle = '#c0382f'; c.beginPath(); c.ellipse(hx - rx * 0.05, hy, rx * 0.94, ry * 0.97, 0, 0, 7); c.fill();
  // lưới: tia từ đỉnh đầu và ba cung ngang
  c.strokeStyle = '#14141c'; c.lineWidth = 2.4;
  for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(hx + i * 5, hy - ry * 0.96); c.quadraticCurveTo(hx + i * rx * 0.22, hy, hx + i * rx * 0.3, hy + ry * 0.98); c.stroke(); }
  for (const k of [0.45, 0.2, 0.62]) { c.beginPath(); c.ellipse(hx, hy + ry * (k - 0.32), rx * (1 - k * 0.2), ry * 0.2 * (1 + k), 0, 0.05 * Math.PI, 0.95 * Math.PI); c.stroke(); }
  // mắt: hai mảnh trắng vát, viền đen
  const mat = (s: number) => { c.beginPath(); c.moveTo(hx + s * rx * 0.08, hy - ry * 0.02); c.lineTo(hx + s * rx * 0.78, hy - ry * 0.2); c.lineTo(hx + s * rx * 0.66, hy + ry * 0.1); c.lineTo(hx + s * rx * 0.2, hy + ry * 0.16); c.closePath(); };
  c.fillStyle = '#14141c'; c.lineWidth = 7; c.strokeStyle = '#14141c'; mat(-1); c.fill(); c.stroke(); mat(1); c.fill(); c.stroke();
  c.fillStyle = '#f2f4f8'; c.save(); c.translate(hx, hy); c.scale(0.86, 0.82); c.translate(-hx, -hy + 2); mat(-1); c.fill(); mat(1); c.fill(); c.restore();
};
/** mặt Peter Parker: vẽ bằng bộ khuôn `spec` (trong tập là PETER: mắt chuẩn, da từ SKINS) rồi cắt lấy đầu và vai đặt lên nền màn hình */
const paintPeter = (spec: Spec) => (c: Ctx, W: number, H: number) => {
  c.fillStyle = BG_MAN2; c.fillRect(0, 0, W, H);
  c.fillStyle = BG_MAN; c.fillRect(0, H * 0.82, W, H * 0.18);
  const tam = document.createElement('canvas'), sc = 0.6; paint(tam, spec, sc);
  const sx = (272 - 215 + 240) * sc, sy = (4 + 24) * sc, sw = 430 * sc, sh = 600 * sc, dh = H * 0.98, dw = (sw / sh) * dh;
  c.drawImage(tam, sx, sy, sw, sh, (W - dw) / 2, H * 0.03, dw, dh);
};

/** MÀN HÌNH LỚN gắn mặt phố: tâm ở pos (x của mặt khung, y tâm, z), quay rotY (±π/2 cho mặt phố trái/phải), rộng w, tỉ lệ 16:10. Khung tối dày 0,22; tấm hình tự sáng. */
export type HinhMan = 'nhieu' | 'mat-na' | 'peter';
const MAN_PX: [number, number] = [512, 320];
export const ManHinhLon: React.FC<{pos: V3; rotY: number; w: number; hinh: HinhMan; seed?: number; matSpec?: Spec}> = ({pos, rotY, w, hinh, seed = 1, matSpec}) => {
  const h = (w * MAN_PX[1]) / MAN_PX[0], KH = 0.22, KHUNG = '#25272f', KHUNG2 = '#3a3d48';
  const art = hinh === 'nhieu' ? paintNhieu(seed) : hinh === 'mat-na' ? paintMatNa : matSpec ? paintPeter(matSpec) : paintNhieu(seed);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* khung: bốn thanh và tấm lưng, nhô ra khỏi mặt phố */}
      <B p={[0, 0, -0.1]} s={[w + 2 * KH, h + 2 * KH, 0.2]} c={KHUNG} />
      <B p={[0, h / 2 + KH / 2, 0.03]} s={[w + 2 * KH, KH, 0.08]} c={KHUNG2} />
      <B p={[0, -h / 2 - KH / 2, 0.03]} s={[w + 2 * KH, KH, 0.08]} c={KHUNG2} />
      <B p={[-w / 2 - KH / 2, 0, 0.03]} s={[KH, h, 0.08]} c={KHUNG2} />
      <B p={[w / 2 + KH / 2, 0, 0.03]} s={[KH, h, 0.08]} c={KHUNG2} />
      <Sprite name={`mcubd1-man-${hinh === 'peter' && !matSpec ? 'nhieu' : hinh}-${seed}`} art={art} px={MAN_PX} w={w} pos={[0, -h / 2, 0.08]} shade={0} che={false} bui={false} />
    </group>
  );
};

/** DÂY ĐÈN căng từ a tới b, võng xuống `vong` mét ở giữa; n bóng nhỏ tự sáng xen kẽ đỏ vàng, cách nhau không đều. */
export const DayDen: React.FC<{a: V3; b: V3; vong: number; n?: number; seed?: number}> = ({a, b, vong, n = 19, seed = 5}) => {
  const k = useMemo(() => {
    const r = rnd(seed), ts: number[] = []; let t = 0.02;
    for (let i = 0; i < n; i++) { ts.push(t); t += (0.96 / n) * (0.7 + r() * 0.6); }
    const m = Math.max(...ts) / 0.98; return ts.map((x) => x / m);
  }, [n, seed]);
  const at = (t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - vong * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
  const seg = Array.from({length: 14}, (_, i) => i / 14);
  return (
    <group>
      {seg.map((t, i) => <Canh key={i} a={at(t)} b={at(Math.min(1, t + 1 / 14))} w={0.012} c="#2f3a2e" />)}
      {k.map((t, i) => { const p = at(t); return <group key={i} position={[p[0], p[1] - 0.05, p[2]]}>
        <mesh><boxGeometry args={[0.065, 0.085, 0.065]} /><meshBasicMaterial color={i % 2 ? '#f2c24a' : '#e04a3c'} fog={false} /></mesh>
        <B p={[0, 0.05, 0]} s={[0.04, 0.02, 0.04]} c="#2f3a2e" />
      </group>; })}
      {[0.25, 0.5, 0.75].map((t, i) => { const p = at(t); return <Halo key={i} pos={[p[0], p[1] - 0.05, p[2] + 0.15]} r={0.5} color={i === 1 ? '#f2c24a' : '#f08a6a'} strength={0.1} bui={false} />; })}
    </group>
  );
};

/** TUYẾT GIẤY đọng trên gờ: mảng trắng dày 8 cm, hai lớp lệch nhau (mép trên không phẳng tuyệt đối) */
export const TuyetDong: React.FC<{p: V3; w: number; d: number; rotY?: number}> = ({p, w, d, rotY = 0}) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <B p={[0, 0.04, 0]} s={[w, 0.08, d]} c="#e9eef5" />
    <B p={[-w * 0.12, 0.1, 0]} s={[w * 0.62, 0.06, d * 0.74]} c="#f7f9fc" />
  </group>
);


const blob = (c: Ctx, cx: number, cy: number, r: number, g: () => number, fill: string, n = 17, j = 0.42) => {
  c.fillStyle = fill; c.beginPath();
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, k = 1 - j / 2 + j * g(), x = cx + Math.cos(a) * r * k, y = cy + Math.sin(a) * r * k * 0.92; i ? c.lineTo(x, y) : c.moveTo(x, y); }
  c.closePath(); c.fill();
};
export type BaSac = {light: string; mid: string; dark: string};
export const KHOI_XAM: BaSac = {light: '#bbb6bd', mid: '#a09ba5', dark: '#847f8b'};       // khói xám tím của cảnh mẫu m375
export const KHOI_THAN: BaSac = {light: '#a19995', mid: '#857d79', dark: '#6a6360'};      // khói cỏ cháy: xám than ngả nâu
/** một cột khói: các cụm lởm xếp từ chân (hẹp) lên đỉnh (rộng), cụm nào cũng ba sắc phẳng */
export const paintKhoiCot = (c: Ctx, W: number, H: number, t: BaSac, seed: number) => {
  const g = rnd(seed), n = 7;
  // cổ khói hẹp ở chân, bung thành đầu nấm nhiều thuỳ ở đỉnh; ba lượt: cả khối sẫm, mảng giữa lệch lên trái, hai mảng sáng ở đỉnh: các cụm hoà thành MỘT khối khói
  const cum = Array.from({length: n}, (_, i) => { const k = i / (n - 1), dau = k > 0.62; return {x: W * (0.5 + (g() - 0.5) * 0.1 + (dau ? (i % 2 ? 0.2 : -0.2) * (k - 0.5) * 2 : 0)), y: H * (0.9 - k * 0.64 + (dau ? 0.06 : 0)), r: W * (dau ? 0.2 + (k - 0.6) * 0.3 : 0.14 + k * 0.1), k}; });
  cum.forEach((q) => blob(c, q.x + q.r * 0.12, q.y + q.r * 0.1, q.r, g, t.dark, 17, 0.3));
  cum.forEach((q) => blob(c, q.x - q.r * 0.14, q.y - q.r * 0.14, q.r * 0.82, g, t.mid, 17, 0.3));
  cum.filter((q) => q.k > 0.7).forEach((q) => blob(c, q.x - q.r * 0.3, q.y - q.r * 0.34, q.r * 0.46, g, t.light, 15, 0.3));
};
/** KHÓI PHẲNG: một cột khói đứng trên mặt đất (chân ở pos), rộng w, cao h; `che` tắt vì khói trong mờ */
export const KhoiCot: React.FC<{id: string; pos: V3; w: number; h: number; t?: BaSac; seed?: number}> = ({id, pos, w, h, t = KHOI_XAM, seed = 3}) =>
  <Sprite name={`khoi-cot-${id}`} art={(c, W, H) => paintKhoiCot(c, W, H, t, seed)} px={[360, Math.round(360 * h / w)]} w={w} pos={pos} shade={0} che={false} bui={false} />;   // kho:ok khói đa giác lởm ba sắc kiểu m375; kho chỉ có khói tròn (paintSmoke) và khói đầu máy

/** VỤ NỔ PHẲNG: ba cụm đồng tâm đỏ, cam, vàng, lõi kem, lởm như cảnh mẫu m375 (chữ "glow" không dùng: mảng phẳng, không quầng) */
export const paintVuNo = (c: Ctx, W: number, H: number, seed: number) => {
  const g = rnd(seed), cum: [number, number, number][] = [[0.5, 0.52, 0.3], [0.27, 0.6, 0.2], [0.74, 0.58, 0.21], [0.55, 0.27, 0.17], [0.36, 0.3, 0.12], [0.68, 0.8, 0.13]];
  const lop: [string, number][] = [['#e5452c', 1], ['#ef8a2b', 0.72], ['#f6b63a', 0.46], ['#fbe07c', 0.22]];
  lop.forEach(([f, k]) => cum.forEach(([x, y, r]) => blob(c, W * x - W * r * (1 - k) * 0.25, H * y - H * r * (1 - k) * 0.3, W * r * k, g, f, 13)));
};
export const VuNoPhang: React.FC<{id: string; pos: V3; w: number; seed?: number}> = ({id, pos, w, seed = 5}) =>
  <Sprite name={`vu-no-phang-${id}`} art={(c, W, H) => paintVuNo(c, W, H, seed)} px={[420, 420]} w={w} pos={pos} shade={0} che={false} bui={false} />;   // kho:ok quả nổ giữa trời (kho hieu-ung/vu-no-phut-ra-tu-o-cua là vụ nổ phụt từ ô cửa, sai kiểu)

/** MẢNG PHẲNG NẰM SÁT ĐẤT: đa giác (x, z) một màu, không nhận bóng (hố nổ, vệt nước, vết cháy) */
export const MangPhang: React.FC<{pts: [number, number][]; y: number; mau: string}> = ({pts, y, mau}) => {
  const g = useMemo(() => { const sh = new THREE.Shape(); pts.forEach(([x, z], i) => (i ? sh.lineTo(x, -z) : sh.moveTo(x, -z))); sh.closePath(); return new THREE.ShapeGeometry(sh); }, [JSON.stringify(pts)]);
  return <mesh geometry={g} position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]} userData={{noRecv: true}}><meshBasicMaterial color={mau} /></mesh>;
};
const bauDuc = (cx: number, cz: number, rx: number, rz: number, seed: number, rot = 0): [number, number][] => {
  const g = rnd(seed), n = 14;
  return Array.from({length: n}, (_, i) => { const a = (i / n) * Math.PI * 2, k = 0.84 + 0.2 * g(), x = Math.cos(a) * rx * k, z = Math.sin(a) * rz * k; return [cx + x * Math.cos(rot) - z * Math.sin(rot), cz + x * Math.sin(rot) + z * Math.cos(rot)] as [number, number]; });
};
/** HỐ NỔ trên đất: bầu dục nâu xám ba mảng (vành sáng, lòng sẫm, đáy sẫm nhất), vài mảnh đất văng ở vành */
export const HoNo: React.FC<{pos: [number, number]; r: [number, number]; seed?: number; rot?: number}> = ({pos, r, seed = 1, rot = 0}) => (
  <group>
    <MangPhang pts={bauDuc(pos[0], pos[1], r[0] * 1.18, r[1] * 1.18, seed, rot)} y={0.006} mau="#8f8372" />
    <MangPhang pts={bauDuc(pos[0], pos[1], r[0], r[1], seed + 1, rot)} y={0.008} mau="#5d5044" />
    <MangPhang pts={bauDuc(pos[0] + r[0] * 0.08, pos[1] - r[1] * 0.05, r[0] * 0.55, r[1] * 0.52, seed + 2, rot)} y={0.01} mau="#3f352c" />
    <B p={[pos[0] - r[0] * 1.3, 0.05, pos[1] + r[1] * 0.4]} s={[0.22, 0.1, 0.16]} r={[0, 0.5, 0.2]} c="#6f6252" />
    <B p={[pos[0] + r[0] * 1.35, 0.04, pos[1] - r[1] * 0.3]} s={[0.16, 0.08, 0.2]} r={[0, 1.1, -0.2]} c="#7d6f5d" />
  </group>
);
