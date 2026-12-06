import React, {useMemo} from 'react';
import * as THREE from 'three';
import {B} from './kit';
import {Halo, FacetLathe} from './look';

type V3 = [number, number, number];
type V2 = [number, number];
const rnd = (seed: number) => { let a = (Math.floor(seed * 9301 + 49297) >>> 0) % 233280 + 1; return () => { a = (a * 9301 + 49297) % 233280; return a / 233280; }; };

const Mat: React.FC<{c: string}> = ({c}) => <meshBasicMaterial color={c} fog={false} toneMapped={false} side={THREE.DoubleSide} />;

/** mảng đa giác phẳng một màu; `holes` là các lỗ; pos/rot/s đặt trong mặt phẳng của nhóm cha */
const Poly: React.FC<{pts: V2[]; c: string; z?: number; pos?: V2; rot?: number; s?: number | V2; holes?: V2[][]}> = ({pts, c, z = 0, pos = [0, 0], rot = 0, s = 1, holes}) => {
  const key = pts.map((p) => p[0].toFixed(3) + ',' + p[1].toFixed(3)).join(';') + '|' + (holes ?? []).map((h) => h.map((p) => p[0].toFixed(3) + ',' + p[1].toFixed(3)).join(';')).join('#');
  const g = useMemo(() => {
    const sh = new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], p[1])));
    (holes ?? []).forEach((h) => sh.holes.push(new THREE.Path(h.map((p) => new THREE.Vector2(p[0], p[1])))));
    return new THREE.ShapeGeometry(sh);
  }, [key]);
  const sc: V3 = typeof s === 'number' ? [s, s, 1] : [s[0], s[1], 1];
  return <mesh geometry={g} position={[pos[0], pos[1], z]} rotation={[0, 0, rot]} scale={sc}><Mat c={c} /></mesh>;
};
const Dia: React.FC<{r: number; c: string; z?: number; pos?: V2; seg?: number; sy?: number; rot?: number}> = ({r, c, z = 0, pos = [0, 0], seg = 40, sy = 1, rot = 0}) =>
  <mesh position={[pos[0], pos[1], z]} rotation={[0, 0, rot]} scale={[1, sy, 1]}><circleGeometry args={[r, seg]} /><Mat c={c} /></mesh>;

/** đa giác sao: n cánh, đỉnh ở bán kính R, hõm ở r, đỉnh đầu tiên ở góc rot */
const saoPts = (n: number, R: number, r: number, rot = Math.PI / 2): V2[] => Array.from({length: n * 2}, (_, i) => { const a = rot + (i * Math.PI) / n, q = i % 2 ? r : R; return [Math.cos(a) * q, Math.sin(a) * q] as V2; });

/** CUỐN DARKHOLD như trong phim (tập kyhuyen-1, chương 4, góp ý ga1cf0ce8 "darkhold này làm chưa ổn, cần làm chuẩn hơn"). Khối dày: bìa đá đen xám sần (vài mảng phẳng sáng tối),
 *  khung kim loại xám có gai nhọn ở bốn góc và dọc gáy, dấu phù khắc nổi giữa bìa (vòng kim loại, hai hình thoi chồng nhau, mắt tối ở tâm), mép giấy nâu cũ ở ba cạnh;
 *  mỗi mảng MỘT màu phẳng. Cuốn sách nằm trên đá, nứt vỡ: vài vết nứt đen mảnh, một góc bìa mẻ. Gốc toạ độ: giữa cuốn sách, mặt bìa quay về +z; rộng 0,64, cao 0,86, dày 0,2 (m). */
const KL = '#8b9096', KL2 = '#6a6f76', DA = '#3b3c40', DA2 = '#2c2d31', DA3 = '#4a4b50', GIAY = '#8f6e48', GIAY2 = '#6d5236', NUT = '#141416';
const Gai: React.FC<{p: [number, number, number]; rz: number; L: number; r?: number}> = ({p, rz, L, r = 0.032}) =>
  <mesh position={p} rotation={[0, 0, rz]}><coneGeometry args={[r, L, 4]} /><meshLambertMaterial color={KL} flatShading /></mesh>;

/** BẢN MỞ (tuỳ chọn mo, góp ý gfd7674b0): hai nửa cùng vật liệu với bản đóng (bìa đá đen xám, khung kim loại gai ở góc ngoài, mép giấy nâu), trang giấy cũ nhạt ở giữa, gáy đá ở giữa.
 *  Gốc toạ độ: giữa gáy, trang quay về +z; rộng 1,28 (hai nửa), cao 0,86. Nửa trái và phải hơi chếch về phía người xem (chữ V). */
const TRANG = '#cdb78e', TRANG2 = '#b39a70', CHU = '#7a2a26';
const NuaMo: React.FC<{sx: number; ang: number}> = ({sx, ang}) => {
  const W = 0.64, H = 0.86, f = 0.045;
  return <group rotation={[0, ang, 0]}>
    <B p={[sx * W / 2, 0, -0.045]} s={[W, H, 0.045]} c={DA2} />
    <B p={[sx * W / 2, 0, -0.012]} s={[W - 0.05, H - 0.05, 0.03]} c={GIAY} />
    <B p={[sx * W / 2, 0, 0.012]} s={[W - 0.07, H - 0.07, 0.014]} c={TRANG} />
    <B p={[sx * (W / 2 + 0.02), 0, 0.021]} s={[W - 0.15, H - 0.16, 0.004]} c={TRANG2} />
    {[0.3, 0.2, 0.1, 0.0, -0.1, -0.2, -0.3].map((y, i) => <B key={i} p={[sx * (W / 2 + 0.02 + (i % 3) * 0.01), y, 0.026]} s={[0.36 - (i % 2) * 0.06, 0.018, 0.004]} c={CHU} />)}
    <B p={[sx * W / 2, H / 2 - f / 2, -0.012]} s={[W, f, 0.04]} c={sx > 0 ? KL : KL2} /><B p={[sx * W / 2, -H / 2 + f / 2, -0.012]} s={[W, f, 0.04]} c={KL2} />
    <B p={[sx * (W - f / 2), 0, -0.012]} s={[f, H, 0.04]} c={KL} />
    {[1, -1].map((sy) => <group key={sy}>
      <B p={[sx * (W - 0.05), sy * (H / 2 - 0.05), 0.0]} s={[0.1, 0.1, 0.03]} c={KL2} />
      <Gai p={[sx * (W + 0.05), sy * (H / 2 + 0.05), 0.0]} rz={Math.atan2(-sx, sy)} L={0.17} r={0.035} />
    </group>)}
    {[-0.28, 0, 0.28].map((y, i) => <Gai key={i} p={[sx * (W + 0.1), y, -0.012]} rz={-sx * Math.PI / 2} L={0.15} />)}
  </group>;
};
const DarkholdMo: React.FC = () => <group>
  <B p={[0, 0, -0.04]} s={[0.07, 0.88, 0.1]} c={DA2} />
  <NuaMo sx={-1} ang={0.2} /><NuaMo sx={1} ang={-0.2} />
</group>;

export const Darkhold: React.FC<{p?: [number, number, number]; s?: number; rot?: [number, number, number]; mo?: boolean}> = ({p = [0, 0, 0], s = 1, rot = [0, 0, 0], mo = false}) => {
  const W = 0.64, H = 0.86, T = 0.2, f = 0.05;
  if (mo) return <group position={p} rotation={rot} scale={s}><DarkholdMo /></group>;
  return <group position={p} rotation={rot} scale={s}>
    {/* ruột giấy: mép nâu cũ (thấy ở cạnh phải, cạnh dưới, cạnh trên) */}
    <B p={[0.01, 0, 0]} s={[W - 0.06, H - 0.06, T - 0.04]} c={GIAY} />
    {[-0.07, -0.02, 0.03, 0.07].map((z, i) => <B key={i} p={[0.0, 0, z]} s={[W - 0.04, H - 0.04, 0.006]} c={GIAY2} />)}
    {/* bìa trước: đá đen xám sần */}
    <B p={[0, 0, T / 2]} s={[W, H, 0.045]} c={DA} />
    <B p={[-0.12, 0.22, T / 2 + 0.024]} s={[0.26, 0.2, 0.006]} c={DA3} /><B p={[0.14, -0.2, T / 2 + 0.024]} s={[0.24, 0.26, 0.006]} c={DA2} />
    <B p={[0.15, 0.27, T / 2 + 0.024]} s={[0.16, 0.12, 0.006]} c={DA2} /><B p={[-0.16, -0.24, T / 2 + 0.024]} s={[0.2, 0.14, 0.006]} c={DA3} />
    {/* bìa sau */}
    <B p={[0, 0, -T / 2]} s={[W, H, 0.045]} c={DA2} />
    {/* gáy: khối đá và khung kim loại */}
    <B p={[-W / 2 - 0.012, 0, 0]} s={[0.07, H + 0.02, T + 0.04]} c={DA2} />
    <B p={[-W / 2 - 0.012, 0, T / 2 + 0.01]} s={[0.075, H + 0.02, 0.02]} c={KL2} />
    {/* khung kim loại quanh mép bìa trước */}
    <B p={[0, H / 2 - f / 2, T / 2 + 0.03]} s={[W, f, 0.03]} c={KL} /><B p={[0, -H / 2 + f / 2, T / 2 + 0.03]} s={[W, f, 0.03]} c={KL2} />
    <B p={[W / 2 - f / 2, 0, T / 2 + 0.03]} s={[f, H, 0.03]} c={KL} /><B p={[-W / 2 + f / 2, 0, T / 2 + 0.03]} s={[f, H, 0.03]} c={KL} />
    {/* bốn góc: miếng gia cố và gai nhọn chĩa chéo ra ngoài */}
    {([[1, 1], [-1, 1], [1, -1], [-1, -1]] as [number, number][]).map(([sx, sy], i) => <group key={i}>
      <B p={[sx * (W / 2 - 0.05), sy * (H / 2 - 0.05), T / 2 + 0.05]} s={[0.1, 0.1, 0.03]} c={KL2} />
      <Gai p={[sx * (W / 2 + 0.05), sy * (H / 2 + 0.05), T / 2 + 0.05]} rz={Math.atan2(-sx, sy)} L={0.17} r={0.035} />
    </group>)}
    {/* gai dọc gáy (chĩa sang trái) */}
    {[-0.28, 0, 0.28].map((y, i) => <Gai key={i} p={[-W / 2 - 0.1, y, T / 2 + 0.03]} rz={Math.PI / 2} L={0.15} />)}
    {/* dấu phù khắc nổi giữa bìa: vòng ngoài, hai hình thoi chồng, mắt tối ở tâm */}
    <group position={[0.015, 0, T / 2 + 0.05]}>
      <mesh><torusGeometry args={[0.2, 0.014, 6, 28]} /><meshLambertMaterial color={KL} flatShading /></mesh>
      <mesh><torusGeometry args={[0.135, 0.01, 6, 24]} /><meshLambertMaterial color={KL2} flatShading /></mesh>
      <B p={[0, 0, 0.004]} s={[0.17, 0.17, 0.014]} c={KL} r={[0, 0, Math.PI / 4]} />
      <B p={[0, 0, 0.012]} s={[0.17, 0.17, 0.012]} c={KL2} r={[0, 0, 0]} />
      <B p={[0, 0, 0.02]} s={[0.07, 0.07, 0.012]} c={NUT} r={[0, 0, Math.PI / 4]} />
      {[0, 1, 2, 3].map((i) => <Gai key={i} p={[Math.cos(i * Math.PI / 2) * 0.235, Math.sin(i * Math.PI / 2) * 0.235, 0.0]} rz={i * Math.PI / 2 - Math.PI / 2} L={0.07} r={0.016} />)}
    </group>
    {/* nứt vỡ: vết nứt đen mảnh và một góc bìa mẻ */}
    <B p={[0.12, 0.3, T / 2 + 0.028]} s={[0.012, 0.32, 0.006]} c={NUT} r={[0, 0, 0.35]} /><B p={[0.2, 0.12, T / 2 + 0.028]} s={[0.01, 0.2, 0.006]} c={NUT} r={[0, 0, -0.5]} />
    <B p={[-0.2, -0.3, T / 2 + 0.028]} s={[0.012, 0.28, 0.006]} c={NUT} r={[0, 0, -0.25]} /><B p={[-0.13, -0.18, T / 2 + 0.028]} s={[0.01, 0.16, 0.006]} c={NUT} r={[0, 0, 0.7]} />
    <B p={[W / 2 - 0.03, -H / 2 + 0.03, T / 2 + 0.02]} s={[0.1, 0.1, 0.06]} c={GIAY2} r={[0, 0, Math.PI / 4]} />
  </group>;
};

// ---------------------------------------------------------------- dụng cụ khối
/** tấm đa giác (x, y) đùn dày d theo z, tâm ở p; xoay r để nằm ngang (cánh) */
const Ext: React.FC<{pts: V2[]; d: number; c: string; p?: V3; r?: V3}> = ({pts, d, c, p = [0, 0, 0], r = [0, 0, 0]}) => {
  const key = pts.map((q) => q[0].toFixed(3) + ',' + q[1].toFixed(3)).join(';') + '|' + d;
  const g = useMemo(() => { const e = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map((q) => new THREE.Vector2(q[0], q[1]))), {depth: d, bevelEnabled: false}); e.translate(0, 0, -d / 2); return e; }, [key]);
  return <mesh geometry={g} position={p} rotation={r} castShadow receiveShadow><meshLambertMaterial color={c} /></mesh>;
};
/** hiện con ở hai mặt bên (z và -z) */
const Hai: React.FC<{z: number; children: React.ReactNode}> = ({z, children}) => <><group position={[0, 0, z]}>{children}</group><group position={[0, 0, -z]} scale={[1, 1, -1]}>{children}</group></>;

// ---------------------------------------------------------------- máy bay thử nghiệm
const M = {than: '#c9cdd4', toi: '#9aa0aa', canh: '#aeb4bd', dong: '#4a505a', den: '#2b3038', kinh: '#8fb9d2', soc: '#b8362e', xanh: '#2f4670', ghe: '#6b2f2b'};
/** phản lực cơ thử nghiệm của Không quân Mỹ, nhìn ngang, mũi +x. Thân FacetLathe dài 6,8 m (x −3,4 … 3,4), tâm thân y 0,45; mặt trên thân ở buồng lái y 0,9.
 *  Buồng lái HỞ: người ngồi đặt ở p + [0, −0,25, 0]; thành buồng lái hai bên cao quá ngực */
export const MayBayThu: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (
  <group position={p} scale={s}>
    {/* thân tròn thon, mũi nhọn */}
    <group position={[-3.4, 0.45, 0]} rotation={[0, 0, -Math.PI / 2]}>
      <FacetLathe profile={[[0.16, 0], [0.26, 0.4], [0.38, 1.2], [0.46, 2.2], [0.47, 3.6], [0.42, 4.8], [0.3, 5.7], [0.14, 6.4], [0.03, 6.8]]} sides={10} color={M.than} tones={[0.8, 0.95, 1, 1, 0.95, 0.9, 0.85, 0.8]} contact={false} />
    </group>
    <group position={[2.2, 0.45, 0]} rotation={[0, 0, -Math.PI / 2]}>
      <FacetLathe profile={[[0.31, 0], [0.23, 0.5], [0.11, 0.95], [0.03, 1.2]]} sides={10} color={M.dong} contact={false} />
    </group>
    {/* ống phụt */}
    <group position={[-3.75, 0.45, 0]} rotation={[0, 0, -Math.PI / 2]}>
      <FacetLathe profile={[[0.27, 0], [0.24, 0.18], [0.2, 0.42]]} sides={10} color={M.den} contact={false} />
    </group>
    <B p={[-3.74, 0.45, 0]} s={[0.05, 0.3, 0.3]} c="#ff9a3a" cast={false} />
    {/* buồng lái hở: lòng tối, ghế, thành hai bên, gờ trước, kính chắn gió */}
    <B p={[0.3, 0.9, 0]} s={[1.4, 0.1, 0.55]} c={M.den} />
    <B p={[-0.4, 0.99, 0]} s={[0.12, 0.2, 0.4]} c={M.toi} />
    <B p={[0.3, 0.98, 0.34]} s={[1.5, 0.12, 0.08]} c={M.toi} /><B p={[0.3, 0.98, -0.34]} s={[1.5, 0.12, 0.08]} c={M.toi} />
    <B p={[1.08, 1.0, 0]} s={[0.12, 0.12, 0.76]} c={M.toi} />
    <Hai z={0.34}><Ext pts={[[1.04, 1.04], [1.5, 0.99], [1.2, 1.26], [1.1, 1.26]]} d={0.04} c={M.kinh} /></Hai>
    <B p={[1.15, 1.27, 0]} s={[0.1, 0.04, 0.7]} c={M.toi} />
    {/* cánh chính xuôi sau (tam giác vát) */}
    <Ext pts={[[1.6, 0], [-0.5, 2.1], [-1.35, 2.1], [-1.5, 0], [-1.35, -2.1], [-0.5, -2.1]]} d={0.07} c={M.canh} p={[0, 0.3, 0]} r={[-Math.PI / 2, 0, 0]} />
    <Ext pts={[[0.7, 0], [-0.4, 1.9], [-0.8, 1.9], [-0.8, 0], [-0.8, -1.9], [-0.4, -1.9]]} d={0.075} c={M.toi} p={[0, 0.305, 0]} r={[-Math.PI / 2, 0, 0]} />
    {/* đuôi đứng xuôi sau, cánh đuôi ngang */}
    <Ext pts={[[-1.9, 0.7], [-2.9, 1.95], [-3.4, 1.95], [-3.4, 0.62]]} d={0.1} c={M.than} />
    <Ext pts={[[-2.65, 1.5], [-2.9, 1.95], [-3.4, 1.95], [-3.4, 1.7]]} d={0.12} c={M.soc} />
    <Ext pts={[[-2.4, 0], [-3.45, 1.15], [-3.7, 1.15], [-3.6, 0], [-3.7, -1.15], [-3.45, -1.15]]} d={0.06} c={M.canh} p={[0, 0.5, 0]} r={[-Math.PI / 2, 0, 0]} />
    {/* cửa hút gió, vạch, phù hiệu */}
    <Ext pts={[[1.15, 0.58], [1.9, 0.52], [1.85, 0.3], [1.2, 0.28]]} d={0.03} c={M.den} p={[0, 0, 0.45]} />
    <B p={[1.55, 0.6, 0.45]} s={[0.78, 0.04, 0.03]} c={M.toi} />
    <B p={[-0.2, 0.3, 0.465]} s={[3.6, 0.06, 0.02]} c={M.soc} />
    <B p={[-0.5, 0.5, 0.485]} s={[2.4, 0.02, 0.02]} c={M.toi} cast={false} />
    <group position={[-1.5, 0.52, 0.5]}><Dia r={0.2} c={M.xanh} z={0} seg={20} /><Poly pts={saoPts(5, 0.15, 0.06, Math.PI / 2)} c="#f2f2f2" z={0.004} /></group>
    <Hai z={0.04}><Ext pts={[[-3.3, 1.0], [-2.7, 1.6], [-2.4, 1.6], [-2.0, 1.1]]} d={0.01} c={M.xanh} p={[0, -0.1, 0]} /></Hai>
    {/* bụng tối và ván che cửa hút gió dưới bụng */}
    <B p={[1.4, 0.07, 0]} s={[1.5, 0.16, 0.5]} c={M.toi} />
  </group>
);

// ---------------------------------------------------------------- chiến hạm Kree
const K = {than: '#2c6a55', toi: '#1d4a3b', tang: '#255c49', sang: '#4f9a7e', vien: '#8fe0bc', bung: '#142c24', so: '#ffe9a0', lua: '#ffb84a', den: '#0f1f19'};
/** chiến hạm Kree dài khoảng 6,5 m (nhân s), mũi nhọn +x: thân đầu mũi tên, ba tầng tấm giáp chồng lớp, vây xuôi sau, cụm động cơ phát sáng ở đuôi, bụng tối.
 *  Muốn mũi quay về trái màn hình thì yaw = π (cửa sổ có ở cả hai mặt) */
export const ChienHamKree: React.FC<{p: V3; s?: number; yaw?: number}> = ({p, s = 1, yaw = 0}) => (
  <group position={p} scale={s} rotation={[0, yaw, 0]}>
    <Ext pts={[[-2.5, -0.5], [1.0, -0.52], [2.2, -0.3], [0.6, -0.98], [-1.9, -0.92]]} d={0.9} c={K.bung} />
    <Ext pts={[[-3.0, 0.45], [-2.55, 0.62], [-0.8, 0.7], [1.2, 0.56], [2.8, 0.14], [3.55, 0.0], [2.7, -0.3], [0.8, -0.5], [-1.5, -0.55], [-3.0, -0.42]]} d={1.3} c={K.than} />
    <Ext pts={[[-2.3, 0.62], [-1.6, 0.98], [0.8, 0.92], [1.9, 0.5], [0.4, 0.6]]} d={0.95} c={K.tang} />
    <Ext pts={[[-1.3, 0.95], [-0.7, 1.3], [0.5, 1.22], [1.1, 0.9]]} d={0.55} c={K.toi} />
    <Ext pts={[[2.3, 0.22], [3.55, 0.0], [2.4, -0.22]]} d={0.5} c={K.sang} />
    {/* tấm giáp chồng lớp ở hai mặt bên */}
    <Hai z={0.67}>
      <Ext pts={[[-2.8, 0.35], [-0.4, 0.5], [0.9, 0.4], [-0.2, 0.1], [-2.7, 0.0]]} d={0.06} c="#3a7e66" />
      <Ext pts={[[-0.5, 0.2], [1.5, 0.36], [2.9, 0.08], [1.0, -0.2]]} d={0.06} c="#336f5a" p={[0, 0, 0.02]} />
      <Ext pts={[[-2.6, -0.12], [0.2, -0.05], [1.8, -0.25], [0.4, -0.45], [-2.4, -0.38]]} d={0.06} c="#26594a" />
      <Ext pts={[[-2.8, 0.375], [-0.4, 0.525], [-0.4, 0.49], [-2.8, 0.34]]} d={0.07} c={K.vien} />
      <Ext pts={[[-0.5, 0.215], [1.5, 0.375], [1.5, 0.34], [-0.5, 0.18]]} d={0.09} c={K.vien} />
      {[-2.1, -1.5, -0.9, -0.3, 0.3, 0.9, 1.5].map((x, i) => <B key={i} p={[x, 0.2 - (i % 2) * 0.07, 0.04]} s={[0.24, 0.12, 0.02]} c={K.so} cast={false} />)}
    </Hai>
    <Hai z={0.5}><Ext pts={[[-1.7, 1.1], [-0.4, 1.17], [-0.4, 1.12], [-1.7, 1.06]]} d={0.04} c={K.so} /><Ext pts={[[-2.2, 0.78], [0.6, 0.82], [0.6, 0.78], [-2.2, 0.74]]} d={0.04} c={K.vien} /></Hai>
    {/* vây xuôi sau và vây lưng */}
    <Ext pts={[[1.0, 0], [-2.2, 2.1], [-3.1, 2.1], [-2.9, 0], [-3.1, -2.1], [-2.2, -2.1]]} d={0.09} c={K.toi} p={[0, -0.08, 0]} r={[-Math.PI / 2, 0, 0]} />
    <Ext pts={[[0.2, 0], [-2.0, 1.5], [-2.5, 1.5], [-2.5, 0], [-2.5, -1.5], [-2.0, -1.5]]} d={0.1} c={K.sang} p={[0, -0.07, 0]} r={[-Math.PI / 2, 0, 0]} />
    <Ext pts={[[-1.5, 0.6], [-3.0, 1.85], [-3.5, 1.85], [-3.25, 0.5]]} d={0.12} c={K.tang} />
    <Ext pts={[[-2.95, 1.7], [-3.0, 1.85], [-3.5, 1.85], [-3.45, 1.7]]} d={0.14} c={K.vien} />
    {/* cụm ba động cơ phát sáng */}
    {([[0.15, 0], [-0.22, 0.46], [-0.22, -0.46]] as [number, number][]).map(([y, z], i) => <group key={i} position={[-3.0, y, z]} rotation={[0, 0, Math.PI / 2]}>
      <FacetLathe profile={[[0.24, 0], [0.3, 0.3], [0.34, 0.5]]} sides={8} color={K.den} contact={false} />
    </group>)}
    {([[0.15, 0], [-0.22, 0.46], [-0.22, -0.46]] as [number, number][]).map(([y, z], i) => <B key={i} p={[-3.52, y, z]} s={[0.06, 0.5, 0.5]} c={K.lua} cast={false} />)}
    <Halo pos={[-4.0, 0, 0]} r={2.0} color="#ffb84a" strength={0.75} bui={false} />
  </group>
);

// ---------------------------------------------------------------- chiến hạm lớn của Thanos
const T = {than: '#4a423c', tang: '#3d3732', cao: '#332e2a', thap: '#2b2623', gan: '#5b524a', vien: '#756a5e', phao: '#1f1b19', cam: '#ffb347', den: '#201c19'};
/** chiến hạm lớn của Thanos (kiểu Sanctuary II): xám đen ngả nâu, dài khoảng 13,6 m ở s = 1 (x −6,2 … 7,4), mũi +x. Thân nhiều tầng, sườn gân, dãy pháo chĩa xuống, nhiều cửa sổ cam nhỏ, gờ viền */
export const ChienHamLon: React.FC<{p: V3; s?: number; yaw?: number}> = ({p, s = 1, yaw = 0}) => {
  const q = rnd(11);
  const ca = React.useMemo(() => Array.from({length: 46}, () => [-5.6 + q() * 12.2, q()] as [number, number]), []);
  return (
    <group position={p} scale={s} rotation={[0, yaw, 0]}>
      <Ext pts={[[-6.2, 1.0], [-5.5, 1.6], [-1, 1.9], [3, 1.5], [6.5, 0.4], [7.4, -0.4], [6.0, -1.0], [2, -1.6], [-3, -1.7], [-6.2, -1.2]]} d={3.0} c={T.than} />
      <Ext pts={[[-5.3, 1.55], [-3.5, 2.5], [0.5, 2.6], [3.5, 1.9], [1, 1.75]]} d={2.1} c={T.tang} />
      <Ext pts={[[-4.2, 2.4], [-3, 3.2], [-0.5, 3.2], [0.8, 2.55]]} d={1.3} c={T.cao} />
      <Ext pts={[[-6.0, 0.8], [-5.9, 3.6], [-4.6, 3.8], [-4.4, 1.5]]} d={2.2} c={T.thap} />
      <Ext pts={[[3.2, 1.55], [5.3, 0.9], [4.6, 0.55], [2.4, 1.0]]} d={2.0} c={T.gan} />
      <Ext pts={[[5.6, 0.6], [7.4, -0.4], [6.6, -0.7], [5.4, -0.2]]} d={2.4} c={T.den} />
      {/* sườn gân, gờ viền, cửa sổ cam trên mặt bên */}
      <Hai z={1.5}>
        <Ext pts={[[-5.8, 0.95], [-3, 1.62], [3.5, 1.36], [6.0, 0.3], [3, 0.35], [-3, 0.4]]} d={0.07} c="#574c44" />
        <Ext pts={[[-5.0, -0.15], [3, -0.05], [6.6, -0.42], [5.6, -0.95], [2, -1.45], [-3, -1.55]]} d={0.07} c="#352f2a" />
        <Ext pts={[[-5.0, 0.38], [3, 0.4], [6.0, 0.3], [6.6, -0.42], [3, -0.05], [-5.0, -0.15]]} d={0.05} c="#4a4038" p={[0, 0, 0.02]} />
      </Hai>
      <Hai z={1.56}>
        {Array.from({length: 18}, (_, i) => <B key={i} p={[-5.3 + i * 0.68, 0.35 - (i % 3) * 0.05, 0]} s={[0.14, 1.3, 0.08]} c={T.gan} cast={false} />)}
        <B p={[0.4, 1.78, 0]} s={[11.4, 0.12, 0.1]} c={T.vien} cast={false} />
        <B p={[0.2, -0.38, 0]} s={[11.6, 0.1, 0.1]} c={T.vien} cast={false} />
        {ca.map(([x, k], i) => <B key={i} p={[x, 1.25 - k * 1.3, 0.06]} s={[0.16, 0.1, 0.03]} c={T.cam} cast={false} />)}
      </Hai>
      <Hai z={1.08}>{[-3.9, -3.2, -2.5, -1.8, -1.1, -0.4, 0.3, 1.0].map((x, i) => <B key={i} p={[x, 2.1 + (i % 2) * 0.3, 0]} s={[0.15, 0.1, 0.03]} c={T.cam} cast={false} />)}</Hai>
      <Hai z={1.0}>{[-5.4, -5.1, -4.8].map((x, i) => <B key={i} p={[x, 3.0 - i * 0.5, 0.28]} s={[0.14, 0.1, 0.03]} c={T.cam} cast={false} />)}</Hai>
      {/* dãy pháo chĩa xuống ở sườn */}
      <Hai z={1.25}>{[-4.4, -3.2, -2.0, -0.8, 0.4, 1.6, 2.8].map((x, i) => <group key={i} position={[x, -1.35, 0]}>
        <B p={[0, 0.0, 0]} s={[0.6, 0.34, 0.5]} c={T.gan} />
        <B p={[0.1, -0.25, 0]} s={[0.24, 0.36, 0.24]} c={T.gan} r={[0, 0, 0.45]} />
        <B p={[0.26, -0.45, 0]} s={[0.3, 0.12, 0.3]} c={T.phao} r={[0, 0, 0.45]} />
      </group>)}</Hai>
      <Halo pos={[-6.5, 0.2, 0]} r={3.2} color="#ffa040" strength={0.35} bui={false} />
    </group>
  );
};

// ---------------------------------------------------------------- Tesseract
const TS = {mat: '#3d9bff', matSang: '#a6dcff', khung: '#2b3340', khungSang: '#7a8798', loi: '#e8fbff'};
/** khối Tesseract đứng: lập phương xanh dương, tám góc kim loại, bốn thanh khung; mặt trước có ô sáng và lõi Đá Không gian. Cạnh khoảng `a` mét */
export const Tesseract: React.FC<{p: V3; a?: number; yaw?: number; pitch?: number}> = ({p, a = 0.5, yaw = 0.6, pitch = 0.32}) => {
  const h = a / 2, k = a * 0.22;
  return <group position={p} rotation={[pitch, yaw, 0]}>
    <B p={[0, 0, 0]} s={[a * 0.96, a * 0.96, a * 0.96]} c={TS.mat} />
    <B p={[0, 0, h * 0.99]} s={[a * 0.62, a * 0.62, a * 0.03]} c={TS.matSang} />
    <B p={[0, 0, h * 1.03]} s={[a * 0.3, a * 0.3, a * 0.03]} c={TS.loi} r={[0, 0, Math.PI / 4]} />
    {[-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => <B key={`${x}${y}${z}`} p={[x * h, y * h, z * h]} s={[k, k, k]} c={TS.khung} />)))}
    {[-1, 1].flatMap((y) => [-1, 1].map((z) => <B key={`ex${y}${z}`} p={[0, y * h, z * h]} s={[a * 0.74, k * 0.4, k * 0.4]} c={TS.khungSang} />))}
    {[-1, 1].flatMap((x) => [-1, 1].map((z) => <B key={`ey${x}${z}`} p={[x * h, 0, z * h]} s={[k * 0.4, a * 0.74, k * 0.4]} c={TS.khungSang} />))}
    <Halo pos={[0, 0, a]} r={a * 3.2} color="#58b4ff" strength={0.45} bui={false} />
  </group>;
};
const KD_MUC = [{kinh: '#79e3a0', sang: '#a5f2c2', toi: '#4fb77c'}, {kinh: '#4aa877', sang: '#62c08f', toi: '#378a60'}, {kinh: '#22503c', sang: '#2c6249', toi: '#1b4030'}];   // ba mức phẳng theo `sang`: sáng, vừa, nguội (không chuyển sắc)
const KD = {da: '#5d6872', daToi: '#4a545e', daSang: '#6f7b86', daNen: '#3f4851', kinh: '#79e3a0', kinhSang: '#a5f2c2', kinhToi: '#4fb77c', hu: '#2a8a5a', rune: '#2c353d'};
export const GuongKhungDa: React.FC<{pos?: V3; rotY?: number; sang?: number}> = ({pos = [0, 0, 0], rotY = 0, sang = 0.6}) => { // kho:ok gương lớn khung đá (hai trụ, xà đá, mặt tự sáng): kho chưa có gương, gương khung đồng của Thánh điện là món khác (kitDo1)
  const mk = sang >= 0.6 ? KD_MUC[0] : sang >= 0.25 ? KD_MUC[1] : KD_MUC[2];
  const W = 2.3, H = 2.9, T = 0.34, Dz = 0.46, gh = H - 0.22 - T, gw = W - 2 * T;
  return <group position={pos} rotation={[0, rotY, 0]}>
    {/* bệ: hai bậc đá */}
    <B p={[0, 0.07, 0]} s={[W + 0.5, 0.14, Dz + 0.5]} c={KD.daNen} />
    <B p={[0, 0.19, 0]} s={[W + 0.2, 0.1, Dz + 0.2]} c={KD.daToi} />
    {/* hai trụ đá và xà ngang, mũ trụ nhô ra */}
    {[-1, 1].map((s) => <React.Fragment key={s}>
      <B p={[s * (W / 2 - T / 2), 0.24 + (H - 0.24) / 2, 0]} s={[T, H - 0.24, Dz]} c={KD.da} />
      <B p={[s * (W / 2 - T / 2), H + 0.04, 0]} s={[T + 0.12, 0.12, Dz + 0.1]} c={KD.daSang} />
      {[0.7, 1.35, 2.0].map((y, i) => <B key={i} p={[s * (W / 2 - T / 2), y, Dz / 2 + 0.005]} s={[T * 0.5, 0.16, 0.012]} c={KD.rune} cast={false} />)}
    </React.Fragment>)}
    <B p={[0, H - T / 2 + 0.0, 0]} s={[W, T, Dz]} c={KD.da} />
    <B p={[0, H - T + 0.0, Dz / 2 + 0.005]} s={[W * 0.5, 0.08, 0.012]} c={KD.rune} cast={false} />
    {/* mặt gương tự sáng, ba vệt sáng phẳng chéo, lòng khung tối viền quanh */}
    <B p={[0, 0.24 + gh / 2, -0.08]} s={[gw + 0.06, gh + 0.06, 0.08]} c={KD.daNen} />
    <mesh position={[0, 0.24 + gh / 2, -0.02]}><boxGeometry args={[gw, gh, 0.04]} /><meshBasicMaterial color={mk.kinh} /></mesh>
    {[[-0.45, 0.62, 0.22], [0.15, 0.4, 0.12], [0.5, -0.5, 0.16]].map(([x, y, w], i) => <mesh key={i} position={[x, 0.24 + gh / 2 + y, 0.006]} rotation={[0, 0, 0.78]}><boxGeometry args={[w, gh * 0.55, 0.01]} /><meshBasicMaterial color={i === 1 ? mk.toi : mk.sang} /></mesh>)}
    {sang > 0.02 ? <Halo pos={[0, 0.24 + gh / 2, 0.5]} r={1.3 + 1.7 * sang} color="#7dff9a" strength={0.1 + 0.3 * sang} /> : null}
    {sang > 0.02 ? <pointLight position={[0, 1.6, 1.4]} color="#7dff9a" intensity={4.5 * sang} distance={9} decay={1.5} /> : null}
  </group>;
};
const Q = {than: '#a9b2bb', thanToi: '#8a949e', bung: '#6f7a85', canh: '#7d8892', canhToi: '#5f6a74', kinh: '#3d5f78', kinhSang: '#7fb0cc', den: '#2f3841', do: '#a8362e', den2: '#c8d0d6'};
export const Quinjet: React.FC<{p: V3; s?: number; yaw?: number}> = ({p, s = 1, yaw = 0.5}) => { // kho:ok Quinjet khối (kho chưa có phi cơ)
  return <group position={p} scale={s} rotation={[0, yaw, 0]}>
    {/* thân: khối dài, nửa trên sáng, bụng tối */}
    <B p={[0, 0.0, 0]} s={[3.6, 0.8, 1.1]} c={Q.than} />
    <B p={[-0.1, -0.46, 0]} s={[3.3, 0.22, 0.95]} c={Q.thanToi} />
    <B p={[-0.2, 0.43, 0]} s={[2.6, 0.12, 0.9]} c={Q.den2} />
    {/* mũi vát và buồng lái */}
    <B p={[2.0, -0.08, 0]} s={[1.0, 0.56, 0.9]} c={Q.than} r={[0, 0, -0.22]} />
    <B p={[2.45, -0.22, 0]} s={[0.5, 0.3, 0.6]} c={Q.thanToi} r={[0, 0, -0.3]} />
    <B p={[1.55, 0.32, 0]} s={[1.0, 0.34, 0.86]} c={Q.kinh} r={[0, 0, -0.32]} />
    <B p={[1.65, 0.4, 0.0]} s={[0.55, 0.12, 0.88]} c={Q.kinhSang} r={[0, 0, -0.32]} cast={false} />
    {/* cửa sổ hông và vạch đỏ */}
    {[-1.2, -0.55, 0.1, 0.75].map((x) => <B key={x} p={[x, 0.12, 0.555]} s={[0.36, 0.2, 0.02]} c={Q.kinh} cast={false} />)}
    <B p={[-0.2, -0.12, 0.556]} s={[2.9, 0.07, 0.02]} c={Q.do} cast={false} />
    {/* hai cánh chéo */}
    {[1, -1].map((k) => <React.Fragment key={k}>
      <B p={[-0.1, -0.12, k * 1.45]} s={[1.5, 0.1, 1.9]} c={Q.canh} r={[0, k * 0.5, 0]} />
      <B p={[-0.5, -0.12, k * 2.2]} s={[0.9, 0.09, 0.9]} c={Q.canhToi} r={[0, k * 0.5, 0]} />
      <B p={[0.3, -0.38, k * 1.15]} s={[0.9, 0.34, 0.34]} c={Q.canhToi} />
      <B p={[0.78, -0.38, k * 1.15]} s={[0.1, 0.26, 0.26]} c={Q.den} cast={false} />
    </React.Fragment>)}
    {/* hai đuôi đứng và cánh đuôi ngang */}
    {[1, -1].map((k) => <B key={k} p={[-1.85, 0.62, k * 0.42]} s={[0.95, 0.95, 0.09]} c={Q.thanToi} r={[0, 0, -0.35]} />)}
    <B p={[-1.95, 0.25, 0]} s={[0.7, 0.07, 1.1]} c={Q.canh} />
    <B p={[-1.95, -0.05, 0]} s={[0.35, 0.5, 0.7]} c={Q.den} />
  </group>;
};
