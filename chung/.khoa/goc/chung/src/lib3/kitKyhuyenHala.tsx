import React, {useMemo} from 'react';
import * as THREE from 'three';
import {FacetLathe} from './look';
import {B} from './kit';
import {rnd} from './depth';

/** KIT ĐỒ 1, bối cảnh hala (tập kyhuyen-1, lượt lam_do 04/12/2026). Ba món KHỐI dựng HOÀN TOÀN bằng code, không ảnh gen:
 *   HalaThap  (tháp nhọn xanh lục / xanh dương: chân bậc, thân hai đoạn thu nhỏ, hai đai bạc hà, cửa sổ tròn lệch nhịp, ô tắt, cờ phướn ở chân)
 *   CauVom    (cầu vòm phẳng: tấm đùn có một hoặc hai vòm, ô ốp trên mặt hông, lan can cọc không đều, đèn lồng và cờ nhỏ)
 *   TriTueToiCao (cỗ máy xanh thẫm năm tầng lệch nhau, lõi sáng lõm ở tầng giữa, khe sáng, thang bảo trì, dây cáp thả ra sàn)
 *  Mọi khối là lăng trụ cụt (hàm `lang`) hoặc đa giác đùn, mặt phẳng; sáng tối do đèn, không gradient. Đơn vị mét, chân ở y = 0.
 *  kho:ok kho chỉ có nen-xa/chua-thap-nam-tang-mai-cong (chùa Á Đông) và nen-xa/thap-cau-treo-da-hai-vom-nhon-day-cap (cầu treo thế kỷ 19): sai kiểu cho thành phố viễn tưởng Kree. */
type V3 = [number, number, number];

/** Lăng trụ cụt chữ nhật: nửa rộng/nửa sâu đáy (wb, db), đỉnh (wt, dt), cao h, đỉnh lệch (ox, oz). Pháp tuyến phẳng từng mặt, mặt nhọn cũng được (wt = 0). */
const lang = (wb: number, db: number, wt: number, dt: number, h: number, ox = 0, oz = 0) => {
  const b: V3[] = [[-wb, 0, -db], [wb, 0, -db], [wb, 0, db], [-wb, 0, db]];
  const t: V3[] = [[-wt + ox, h, -dt + oz], [wt + ox, h, -dt + oz], [wt + ox, h, dt + oz], [-wt + ox, h, dt + oz]];
  const quads: V3[][] = [[b[3], b[2], b[1], b[0]], [t[0], t[1], t[2], t[3]]];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quads.push([b[i], b[j], t[j], t[i]]); }
  const c = new THREE.Vector3(ox / 2, h / 2, oz / 2), pos: number[] = [];
  const tri = (a: V3, bb: V3, cc: V3, flip: boolean) => {
    const A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...bb), C = new THREE.Vector3(...cc);
    const n = Bv.clone().sub(A).cross(C.clone().sub(A));
    if (n.length() < 1e-9) return;
    const cen = A.clone().add(Bv).add(C).divideScalar(3).sub(c);
    const outward = n.dot(cen) >= 0;
    if (outward !== flip) pos.push(...a, ...bb, ...cc); else pos.push(...a, ...cc, ...bb);
  };
  for (const q of quads) { tri(q[0], q[1], q[2], false); tri(q[0], q[2], q[3], false); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
};
const Lang: React.FC<{p?: V3; wb: number; db?: number; wt: number; dt?: number; h: number; ox?: number; oz?: number; c: string; cast?: boolean}> =
  ({p = [0, 0, 0], wb, db, wt, dt, h, ox = 0, oz = 0, c, cast = true}) => {
    const g = useMemo(() => lang(wb, db ?? wb, wt, dt ?? wt, h, ox, oz), [wb, db, wt, dt, h, ox, oz]);
    return <mesh geometry={g} position={p} castShadow={cast} receiveShadow><meshLambertMaterial color={c} /></mesh>;
  };
/** Đèn sáng (cửa sổ, lõi): tự phát sáng nhẹ, mỗi mảng một màu phẳng. */
const Sang: React.FC<{c?: string; r: number; h?: number; p: V3; rot?: V3}> = ({c = '#ffe3a0', r, h = 0.04, p, rot = [Math.PI / 2, 0, 0]}) =>
  <mesh position={p} rotation={rot}><cylinderGeometry args={[r, r, h, 20]} /><meshLambertMaterial color={c} emissive={c} emissiveIntensity={0.75} /></mesh>;

// ====================================================================== 1. THÁP
const BAC_TH = 0.45;   // chiều cao hai bậc chân
const thapHw = (w0: number, h: number, y: number) => {   // nửa rộng thân tại độ cao y (tính từ chân thân)
  const h1 = h * 0.5, w1 = w0 * 0.46;
  if (y <= h1) return w0 + (w1 - w0) * (y / h1);
  return Math.max(0.03, w1 * (1 - (y - h1) / (h - h1)));
};
const MINT = '#9fe6c4';
export const HalaThap: React.FC<{pos?: V3; rotY?: number; seed?: number; h?: number; w0?: number; c?: string; cs?: string; co?: boolean; flag?: boolean}> =
  ({pos = [0, 0, 0], rotY = 0, seed = 1, h = 8, w0 = 1, c = '#1c6b4b', cs = '#134d38', flag = false}) => {
    const k = rnd(seed), hw = (y: number) => thapHw(w0, h, y), h1 = h * 0.5;
    const doDoc = (y0: number, y1: number) => {   // độ dốc mặt (góc nghiêng so với phương đứng)
      return Math.atan((hw(y0) - hw(y1)) / (y1 - y0));
    };
    const wins = useMemo(() => {
      const out: {y: number; x: number; r: number; on: boolean; f: number}[] = [];
      for (let f = 0; f < 2; f++) {
        const n = 6 + Math.floor(k() * 2);
        for (let i = 0; i < n; i++) {
          const y = h * (0.1 + 0.5 * ((i + 0.3 + k() * 0.6) / n));
          out.push({y, x: (k() - 0.5) * 0.85 * hw(y), r: 0.075 + k() * 0.05, on: k() > 0.17, f});
        }
      }
      return out;
    }, [seed, h, w0]);
    const bandY = [h * (0.26 + k() * 0.04), h * (0.56 + k() * 0.05)], bt = 0.2;
    const th = doDoc(0, h1), thU = doDoc(h1, h);
    return (
      <group position={pos} rotation={[0, rotY, 0]}>
        {/* hai bậc chân: tối hơn thân */}
        <Lang wb={w0 * 1.38} wt={w0 * 1.16} h={BAC_TH * 0.6} c={cs} />
        <Lang p={[0, BAC_TH * 0.6, 0]} wb={w0 * 1.16} wt={w0 * 1.04} h={BAC_TH * 0.4} c={cs} />
        <group position={[0, BAC_TH, 0]}>
          <Lang wb={w0} wt={hw(h1)} h={h1} c={c} />
          <Lang p={[0, h1, 0]} wb={hw(h1)} wt={0.03} h={h - h1} c={c} />
          {/* đai bạc hà ôm thân (lệch nhau, đoạn trên mỏng hơn) */}
          {bandY.map((y, i) => <Lang key={i} p={[0, y, 0]} wb={hw(y) + 0.07} wt={hw(y + bt) + 0.07} h={bt} c={MINT} />)}
          {/* gờ bạc hà chéo ở chân mặt trước, kiểu tranh mẫu */}
          <group position={[-hw(0.9) * 0.25, 0.9, hw(0.9) + 0.02]} rotation={[-th, 0, 0]}>
            <B p={[0, 0, 0]} s={[w0 * 1.15, 0.1, 0.06]} c={MINT} r={[0, 0, -0.32]} cast={false} />
          </group>
          {/* cửa sổ tròn: hai mặt thấy được (+z và +x) */}
          {[0, 1].map((f) => (
            <group key={f} rotation={[0, f * Math.PI / 2, 0]}>
              {wins.filter((w) => w.f === f).map((w, i) => {
                const t = w.y < h1 ? th : thU;
                return <group key={i} position={[w.x, w.y, hw(w.y) + 0.012]} rotation={[-t, 0, 0]}>
                  {w.on ? <Sang r={w.r} p={[0, 0, 0]} /> : <Sang c={cs} r={w.r} p={[0, 0, 0]} />}
                </group>;
              })}
            </group>
          ))}
        </group>
        {/* cờ phướn ở chân: cột, tay ngang, lá cờ chẻ đuôi */}
        {flag && (
          <group position={[w0 * 1.75, 0, w0 * 1.5]} rotation={[0, -0.2, 0]}>
            <B p={[0, 1.15, 0]} s={[0.07, 2.3, 0.07]} c="#1c2540" />
            <B p={[0, 0.06, 0]} s={[0.28, 0.12, 0.28]} c="#1c2540" />
            <B p={[0.22, 2.12, 0]} s={[0.46, 0.04, 0.04]} c="#1c2540" cast={false} />
            <B p={[0.24, 1.72, 0]} s={[0.4, 0.72, 0.03]} c="#1e8a5e" />
            <B p={[0.13, 1.28, 0]} s={[0.14, 0.2, 0.03]} c="#1e8a5e" />
            <B p={[0.35, 1.3, 0]} s={[0.1, 0.26, 0.03]} c="#1e8a5e" />
          </group>
        )}
      </group>
    );
  };

// ====================================================================== 2. CẦU VÒM
export const CauVom: React.FC<{pos?: V3; rotY?: number; span?: number; seed?: number; arches?: 1 | 2; c?: string}> = ({pos = [0, 0, 0], rotY = 0, span = 5, seed = 3, arches = 1, c = '#2c6e96'}) => {
  const L = span, H = 1.15, D = 0.85, e = 0.5, k0 = rnd(seed);
  const geo = useMemo(() => {
    const k = rnd(seed), s = new THREE.Shape(), N = 28;
    s.moveTo(0, 0); s.lineTo(e, 0);
    const arch = (x0: number, x1: number, ry: number) => {
      const cx = (x0 + x1) / 2, rx = (x1 - x0) / 2;
      for (let i = 0; i <= N; i++) { const a = Math.PI - (i / N) * Math.PI; s.lineTo(cx + rx * Math.cos(a), ry * Math.sin(a)); }
    };
    if (arches === 1) arch(e, L - e, 0.52 + k() * 0.06);
    else { const p = 0.55; arch(e, L / 2 - p / 2, 0.46 + k() * 0.05); s.lineTo(L / 2 + p / 2, 0); arch(L / 2 + p / 2, L - e, 0.52 + k() * 0.05); }
    s.lineTo(L - e, 0); s.lineTo(L, 0); s.lineTo(L, H); s.lineTo(0, H); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {depth: D, bevelEnabled: false}); g.translate(0, 0, -D / 2); return g;
  }, [L, seed, arches]);
  const posts = useMemo(() => { const k = rnd(seed + 9), a: number[] = []; let x = 0.35 + k() * 0.2; while (x < L - 0.3) { a.push(x); x += 0.55 + k() * 0.5; } return a; }, [L, seed]);
  const panels = useMemo(() => { const k = rnd(seed + 4), a: {x: number; w: number}[] = []; let x = e + 0.2; while (x < L - e - 0.5) { const w = 0.35 + k() * 0.5; a.push({x: x + w / 2, w}); x += w + 0.25 + k() * 0.5; } return a; }, [L, seed]);
  const lampX = L * (0.36 + k0() * 0.1);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <mesh geometry={geo} castShadow receiveShadow><meshLambertMaterial color={c} /></mesh>
      {/* mép trên bạc hà */}
      <B p={[L / 2, H + 0.04, 0]} s={[L + 0.08, 0.08, D + 0.1]} c={MINT} />
      {/* ô ốp lõm trên mặt hông, hai phía, bề ngang không đều */}
      {panels.map((q, i) => [1, -1].map((sd) => <B key={`${i}-${sd}`} p={[q.x, H - 0.28, sd * (D / 2 + 0.008)]} s={[q.w, 0.2 + (i % 2) * 0.05, 0.016]} c="#1f5578" cast={false} />))}
      {/* lan can: tay vịn và cọc cách nhau không đều, hai phía */}
      {[1, -1].map((sd) => (
        <group key={sd}>
          <B p={[L / 2, H + 0.5, sd * (D / 2 - 0.06)]} s={[L - 0.1, 0.06, 0.06]} c={MINT} cast={false} />
          {posts.map((x, i) => <B key={i} p={[x, H + 0.26, sd * (D / 2 - 0.06)]} s={[0.05, 0.46 - (i % 3) * 0.015, 0.05]} c={MINT} cast={false} />)}
        </group>
      ))}
      {/* đèn lồng trên đầu cọc, mặt sáng ấm */}
      <B p={[lampX, H + 0.62, D / 2 - 0.06]} s={[0.08, 0.52, 0.08]} c="#1c2540" />
      <B p={[lampX, H + 0.98, D / 2 - 0.06]} s={[0.24, 0.26, 0.24]} c="#ffe3a0" cast={false} />
      <B p={[lampX, H + 1.14, D / 2 - 0.06]} s={[0.3, 0.06, 0.3]} c="#1c2540" cast={false} />
      {/* cờ nhỏ buộc vào lan can */}
      <B p={[L * 0.74, H + 0.36, -(D / 2 - 0.02)]} s={[0.3, 0.2, 0.025]} c="#1e8a5e" cast={false} />
    </group>
  );
};

// ====================================================================== 3. TRÍ TUỆ TỐI CAO
const TIERS: {w: number; d: number; h: number; ox: number; oz: number; tp: number; c: string}[] = [
  {w: 2.9, d: 2.0, h: 0.95, ox: 0.18, oz: 0, tp: 0.9, c: '#2b5b9c'},
  {w: 3.5, d: 2.5, h: 1.05, ox: -0.22, oz: 0.05, tp: 0.92, c: '#23508c'},
  {w: 3.0, d: 2.2, h: 1.0, ox: 0.3, oz: -0.05, tp: 0.88, c: '#2d5fa0'},
  {w: 4.0, d: 2.8, h: 1.7, ox: 0, oz: 0.1, tp: 1.0, c: '#285693'},   // tầng giữa, có lõi sáng
  {w: 3.4, d: 2.4, h: 1.0, ox: -0.28, oz: 0, tp: 0.93, c: '#20497f'},
  {w: 4.5, d: 3.1, h: 0.9, ox: 0.1, oz: 0.08, tp: 0.9, c: '#1d4274'},
];
export const TriTueToiCao: React.FC<{pos?: V3; rotY?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0, seed = 5}) => {
  const k = rnd(seed), els: React.ReactNode[] = [];
  let y = 0.34;   // sau bậc chân
  const cx: number[] = [];
  TIERS.slice().reverse().forEach((t, ri) => {   // dựng từ đáy lên
    const i = TIERS.length - 1 - ri, j = (k() - 0.5) * 0.12;
    const wb = t.w / 2, db = t.d / 2, wt = wb * t.tp, dt = db * t.tp;
    els.push(<Lang key={`t${i}`} p={[t.ox + j, y, t.oz]} wb={wb} db={db} wt={wt} dt={dt} h={t.h} c={t.c} />);
    // khe sáng ngang trên mặt trước, độ dài không đều
    if (i !== 3) {
      const n = 1 + Math.floor(k() * 2);
      for (let q = 0; q < n; q++) {
        const L = 0.5 + k() * 0.9, xq = t.ox + j + (k() - 0.5) * (t.w - L - 0.4);
        els.push(<B key={`s${i}${q}`} p={[xq, y + t.h * (0.35 + 0.3 * k()), t.oz + db * (1 - (1 - t.tp) * 0.3) + 0.012]} s={[L, 0.07, 0.03]} c="#ffe3a0" cast={false} />);
      }
    }
    cx.push(y);
    y += t.h + 0.03;
  });
  const tg = TIERS[3], yCore = cx[2] + tg.h / 2, zf = tg.d / 2 + tg.oz + 0.02;   // tầng giữa là phần tử thứ 3 từ dưới lên? tìm theo chỉ số dưới
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* chân: hai bậc rộng */}
      <Lang wb={2.7} db={1.95} wt={2.45} dt={1.75} h={0.2} c="#183760" />
      <Lang p={[0.05, 0.2, 0]} wb={2.45} db={1.75} wt={2.3} dt={1.62} h={0.14} c="#1b3d6c" />
      {els}
      {/* lõi sáng lõm trên tầng giữa: vành tối, vành bạc, lõi ấm, tâm nhạt */}
      <Sang c="#10264a" r={1.02} h={0.1} p={[tg.ox, yCore, zf + 0.0]} />
      <Sang c="#66b7c9" r={0.88} h={0.06} p={[tg.ox, yCore, zf + 0.03]} />
      <Sang c="#ffd98a" r={0.76} h={0.06} p={[tg.ox, yCore, zf + 0.06]} />
      <Sang c="#fff1c4" r={0.46} h={0.06} p={[tg.ox, yCore, zf + 0.09]} />
      {/* thang bảo trì bên trái mặt trước: hai thanh, bậc thang cách không đều */}
      <group position={[-2.2, 0, 1.6]}>
        <B p={[-0.17, 1.2, 0]} s={[0.05, 2.4, 0.05]} c="#8b9bb0" />
        <B p={[0.17, 1.2, 0]} s={[0.05, 2.4, 0.05]} c="#8b9bb0" />
        {[0.25, 0.62, 0.95, 1.38, 1.7, 2.1].map((yy, i) => <B key={i} p={[0, yy, 0]} s={[0.34, 0.035, 0.035]} c="#8b9bb0" cast={false} />)}
      </group>
      {/* ống dẫn đứng sát mép phải tầng dưới */}
      <B p={[2.35, 1.0, 1.25]} s={[0.16, 1.7, 0.16]} c="#16335c" />
      <B p={[2.35, 1.9, 1.25]} s={[0.22, 0.1, 0.22]} c="#66b7c9" cast={false} />
      {/* cáp nối thả ra sàn rồi kết thúc ở phích cắm */}
      <Cap from={[2.35, 0, 1.3]} seed={seed + 2} />
    </group>
  );
};
const Cap: React.FC<{from: V3; seed: number}> = ({from, seed}) => {
  const k = rnd(seed), segs: React.ReactNode[] = [];
  let x = from[0], z = from[2], a = 0.9;
  for (let i = 0; i < 6; i++) {
    a += (k() - 0.4) * 0.5;
    const L = 0.3, nx = x + Math.cos(a) * L, nz = z + Math.sin(a) * L;
    segs.push(<B key={i} p={[(x + nx) / 2, 0.05, (z + nz) / 2]} s={[L + 0.02, 0.09, 0.09]} c="#14233a" r={[0, -a, 0]} />);
    x = nx; z = nz;
  }
  return <group>{segs}<group position={[x, 0, z]} rotation={[0, -a, 0]}><B p={[0.12, 0.07, 0]} s={[0.22, 0.14, 0.16]} c="#8b9bb0" /></group></group>;
};
const C = {
  tuong: '#95b6e6', tuongToi: '#6f96cc', mu: '#b4cdf0', vach: '#46ad8b', vachToi: '#2f7f69', chan: '#6f8fbd', ve: '#b0c9ee',
  chauDat: '#1d5f58', chauVien: '#5db79c', chauMat: '#10413f', tl1: '#5fdcc4', tl2: '#3db9a8', tl3: '#79e8d2', tlToi: '#27917f',
  cot: '#2a2d57', cotSang: '#3d4175', den: '#fffef6', denVien: '#e6ecf2', dai: '#3aa585', da: '#7f93aa',
};

/** khối đùn từ một hình phẳng (x, y), dày d theo z, tâm ở z = 0 */
const Dun: React.FC<{pts: [number, number][]; d: number; c: string; z?: number; cast?: boolean}> = ({pts, d, c, z = 0, cast = true}) => {
  const g = useMemo(() => {
    const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath();
    const gg = new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: false}); gg.translate(0, 0, -d / 2); return gg;
  }, [JSON.stringify(pts), d]);
  return <mesh geometry={g} position={[0, 0, z]} castShadow receiveShadow><meshLambertMaterial color={c} /></mesh>;
};

// ------------------------------------------------------------------ 1. TƯỜNG ĐÁ THẤP
/** Tường dài L, cao ~1,4 m, mặt trên VÁT dốc (một đầu cao hơn); mũ tường nhạt hơn nhô ra phía trước; một vạch lục chạy dọc mũ,
 *  một vạch lục mảnh trên mặt trước; chân tường là bệ tối hơn; một đầu tường có mảng sứt, mặt trước có hai tấm ốp lệch nhau và một vệt ố. */
export const HalaTuongThap: React.FC<{pos?: V3; rotY?: number; L?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0, L = 4.2, seed = 3}) => {
  const r = rnd(seed), d = 0.8, hA = 1.5, hB = 1.3;   // cao hai đầu: dốc xuống
  const x0 = -L / 2, x1 = L / 2;
  // thân: đầu phải (x1) bị sứt một góc nhọn lớn
  const sut = 0.34 + r() * 0.1;
  const than: [number, number][] = [[x0, 0], [x1, 0], [x1, hB - 0.5], [x1 - sut, hB - 0.5 + 0.12], [x1 - sut * 0.7, hB - 0.04], [x0, hA]];
  // mũ tường: mảnh vát nhạt hơn, dày 0.12, nhô ra 0.08 mỗi bên
  const mu: [number, number][] = [[x0 - 0.03, hA - 0.04], [x1 - sut * 0.7 + 0.02, hB - 0.08], [x1 - sut * 0.7 + 0.02, hB + 0.06], [x0 - 0.03, hA + 0.1]];
  // vạch lục chạy dọc mặt trước, song song mép trên, thấp hơn 0.3
  const vach: [number, number][] = [[x0, hA - 0.34], [x1 - sut * 0.7 - 0.02, hB - 0.34], [x1 - sut * 0.7 - 0.02, hB - 0.4], [x0, hA - 0.4]];
  // hai tấm ốp mặt trước, lệch nhau
  const taps = [{a: 0.12, b: 0.46, h: 0.52, c: C.ve}, {a: 0.5, b: 0.82, h: 0.46, c: C.tuongToi}];
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Dun pts={than} d={d} c={C.tuong} />
      <Dun pts={mu} d={d + 0.16} c={C.mu} z={0.02} />
      <Dun pts={vach} d={0.04} c={C.vach} z={d / 2 + 0.01} />
      {/* vạch lục thứ hai trên mũ tường, nằm ngay mặt trên */}
      <B p={[0, (hA + hB) / 2 + 0.07, 0.0]} s={[L - sut * 0.7 - 0.1, 0.02, 0.22]} c={C.vach} r={[0, 0, -Math.atan2(hA - hB, L)]} cast={false} />
      {/* bệ chân tối hơn, nhô ra */}
      <B p={[0, 0.09, 0.03]} s={[L + 0.1, 0.18, d + 0.1]} c={C.chan} />
      {/* tấm ốp mặt trước lệch nhau */}
      {taps.map((t, i) => (
        <B key={i} p={[x0 + L * (t.a + t.b) / 2 + (r() - 0.5) * 0.1, 0.18 + t.h / 2 + 0.06, d / 2 + 0.012 + i * 0.012]} s={[L * (t.b - t.a), t.h, 0.025]} c={t.c} cast={false} />
      ))}
      <B p={[x0 + L * 0.2, 0.18 + 0.5 / 2 + 0.06, d / 2 + 0.05]} s={[0.12, 0.08, 0.02]} c={C.vachToi} cast={false} />
      {/* vệt ố loang lổ ở chân, một mảng phẳng một màu */}
      <B p={[x0 + L * 0.66, 0.34, d / 2 + 0.006]} s={[0.7, 0.3, 0.012]} c="#a3b2c4" cast={false} />
      {/* dấu vết đời sống: tấm biển hiệu nhỏ có đèn báo lục bắt vít vào tường, và dây rêu ngọc mọc ở khe chân */}
      <B p={[x0 + L * 0.36, 0.95, d / 2 + 0.03]} s={[0.26, 0.14, 0.03]} c={C.cot} cast={false} />
      <B p={[x0 + L * 0.36 + 0.07, 0.95, d / 2 + 0.05]} s={[0.05, 0.05, 0.02]} c={C.tl3} cast={false} />
      {[0, 1, 2].map((i) => (
        <B key={i} p={[x0 + 0.9 + i * 0.13 + r() * 0.05, 0.22 + r() * 0.04, d / 2 + 0.08]} s={[0.05, 0.12 + r() * 0.1, 0.04]} c={C.vachToi} r={[0, 0, (r() - 0.5) * 0.6]} cast={false} />
      ))}
      {/* mảnh đá vỡ rơi cạnh chỗ sứt */}
      <FacetLathe profile={[[0.13, 0], [0.12, 0.09], [0.06, 0.13]]} sides={5} color={C.tuongToi} pos={[x1 - 0.1, 0, d / 2 + 0.28]} seed={seed + 2} wobble={0.2} cast />
      <FacetLathe profile={[[0.07, 0], [0.065, 0.05], [0.03, 0.07]]} sides={5} color={C.da} pos={[x1 - 0.42, 0, d / 2 + 0.2]} seed={seed + 5} wobble={0.2} cast />
    </group>
  );
};

// ------------------------------------------------------------------ 2. CHẬU PHA LÊ
/** tinh thể: khối tiện sáu mặt, thân thẳng, đỉnh vát nhọn; nghiêng nhẹ */
const TinhThe: React.FC<{pos: V3; h: number; w: number; tilt?: [number, number]; c: string; seed: number}> = ({pos, h, w, tilt = [0, 0], c, seed}) => (
  <group position={pos} rotation={[tilt[0], 0, tilt[1]]}>
    <FacetLathe profile={[[w * 0.9, 0], [w, h * 0.15], [w, h * 0.78], [w * 0.12, h]]} sides={6} color={c} seed={seed} wobble={0.03} soft={0.35} tones={[0.88, 1, 1.12]} contact={false} />
  </group>
);
/** Chậu: lòng chậu tối (lớp đất xanh thẫm) trong khung viền ngọc nhạt hơn; ba cụm tinh thể cao thấp khác nhau, một tinh thể gãy ngọn,
 *  vài mảnh vụn trên đất; chân chậu có bậc. */
export const HalaChauPhaLe: React.FC<{pos?: V3; rotY?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0, seed = 5}) => {
  const r = rnd(seed), Lx = 2.3, Lz = 1.05;
  const cum: {x: number; z: number; n: number; hmax: number}[] = [{x: -0.65, z: -0.05, n: 5, hmax: 1.25}, {x: 0.45, z: 0.1, n: 4, hmax: 0.85}, {x: 0.95, z: -0.2, n: 3, hmax: 0.55}];
  const cols = [C.tl1, C.tl2, C.tl3, C.tl1, C.tl2];
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* bệ chậu hai bậc */}
      <B p={[0, 0.07, 0]} s={[Lx + 0.18, 0.14, Lz + 0.18]} c={C.chan} />
      <B p={[0, 0.2, 0]} s={[Lx, 0.2, Lz]} c={C.chauVien} />
      {/* lòng chậu: tấm đất tối nằm lọt giữa viền */}
      <B p={[0, 0.315, 0]} s={[Lx - 0.22, 0.05, Lz - 0.22]} c={C.chauMat} />
      <B p={[0, 0.3, 0.0]} s={[Lx - 0.12, 0.02, Lz - 0.12]} c={C.chauDat} cast={false} />
      {cum.map((cu, ci) => Array.from({length: cu.n}, (_, i) => {
        const a = (i / cu.n) * Math.PI * 2 + r(), rad = i === 0 ? 0 : 0.1 + r() * 0.12;
        const hh = (i === 0 ? cu.hmax : cu.hmax * (0.35 + r() * 0.45));
        const ww = 0.07 + r() * 0.05 + hh * 0.05;
        return <TinhThe key={`${ci}-${i}`} pos={[cu.x + Math.cos(a) * rad, 0.33, cu.z + Math.sin(a) * rad * 0.7]} h={hh} w={ww}
          tilt={[(r() - 0.5) * 0.3, (r() - 0.5) * 0.45 + (cu.x < 0 ? 0.08 : -0.08) * i]} c={cols[(i + ci) % 5]} seed={seed * 10 + ci * 7 + i} />;
      }))}
      {/* tinh thể gãy ngọn: thân cụt, mặt cắt phẳng sáng */}
      <group position={[-0.15, 0.33, 0.28]} rotation={[0.05, 0, -0.1]}>
        <FacetLathe profile={[[0.09, 0], [0.1, 0.1], [0.1, 0.36], [0.085, 0.4]]} sides={6} color={C.tl2} seed={seed + 40} wobble={0.03} soft={0.35} contact={false} />
      </group>
      {/* mảnh vụn trên đất, một mảnh rơi ra ngoài chậu chạm đất */}
      {[[-0.95, 0.32, 0.32], [0.2, 0.32, -0.3], [1.0, 0.32, 0.25]].map(([x, y, z], i) => (
        <FacetLathe key={i} profile={[[0.05, 0], [0.045, 0.05], [0.01, 0.1]]} sides={5} color={C.tlToi} pos={[x, y, z]} seed={seed + 60 + i} wobble={0.2} soft={0.35} contact={false} />
      ))}
      <FacetLathe profile={[[0.06, 0], [0.055, 0.08], [0.01, 0.14]]} sides={5} color={C.tl2} pos={[1.4, 0, 0.55]} rotY={0.6} seed={seed + 70} wobble={0.2} soft={0.35} />
      {/* dấu vết đời sống: đèn bảo trì nhỏ gắn ở mép chậu */}
      <B p={[0.4, 0.2, Lz / 2 + 0.03]} s={[0.12, 0.08, 0.05]} c={C.cot} cast={false} />
      <B p={[0.4, 0.2, Lz / 2 + 0.06]} s={[0.05, 0.04, 0.02]} c={C.den} cast={false} />
    </group>
  );
};

// ------------------------------------------------------------------ 3. CỘT ĐÈN TRÒN TRẮNG
/** Cột tròn viễn tưởng: đế tiện hai bậc, thân mảnh tối, một đai ngọc, cổ loe, đầu đèn tròn trắng ngà (khối tiện tám mặt bo) có vành ôm. */
export const HalaCotDen: React.FC<{pos?: V3; rotY?: number; h?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0, h = 1.25, seed = 2}) => {
  const k = h / 1.25, lean = (rnd(seed)() - 0.5) * 0.03;
  return (
    <group position={pos} rotation={[0, rotY, lean]} scale={[k, k, k]}>
      <FacetLathe profile={[[0.17, 0], [0.17, 0.05], [0.11, 0.08], [0.09, 0.15], [0.05, 0.19]]} sides={12} color={C.cotSang} soft={0.6} />
      <FacetLathe profile={[[0.05, 0.18], [0.045, 0.7], [0.05, 0.9]]} sides={12} color={C.cot} soft={0.7} contact={false} />
      {/* đai ngọc */}
      <FacetLathe profile={[[0.062, 0.52], [0.062, 0.58]]} sides={12} color={C.dai} soft={0.6} contact={false} />
      {/* cổ loe nâng đầu đèn */}
      <FacetLathe profile={[[0.05, 0.9], [0.09, 0.96], [0.1, 1.0]]} sides={12} color={C.cotSang} soft={0.6} contact={false} />
      {/* đầu đèn tròn trắng ngà */}
      <FacetLathe profile={[[0.1, 1.0], [0.17, 1.06], [0.205, 1.16], [0.17, 1.27], [0.08, 1.33]]} sides={14} color={C.den} soft={0.85} tones={[1, 1, 1, 1]} contact={false} />
      {/* vành ôm đầu đèn */}
      <FacetLathe profile={[[0.11, 1.0], [0.19, 1.045], [0.19, 1.07]]} sides={14} color={C.denVien} soft={0.7} contact={false} />
      {/* dấu vết đời sống: dải ngọc tuột một nửa vòng cổ cột, tem số bảo trì */}
      <B p={[0, 0.34, 0.052]} s={[0.05, 0.1, 0.012]} c={C.dai} cast={false} />
    </group>
  );
};
