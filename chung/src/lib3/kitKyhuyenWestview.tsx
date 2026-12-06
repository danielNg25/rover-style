import React, {useMemo} from 'react';
import * as THREE from 'three';
import {B} from './kit';
import {rnd} from './depth';

/** KIT ĐỒ 1 của bối cảnh westview (tập kyhuyen-1, 04/12/2026). Ba món KHỐI dựng hoàn toàn bằng code (B + đa giác đùn):
 *   1. NhaGoHaiTang   (nhà ván gỗ hai tầng mái hồi bên, hiên cột, lan can, cửa chính; 4 ngôi đổi màu qua `v`)
 *   2. NhaWanda       (nhà to nhất, mái hồi trước, ống khói gạch, hiên trải hết mặt, cửa đôi)
 *   3. HangRaoTrang   (rào cọc trắng thẳng kiểu ngoại ô: cổng hé mở, đoạn quặt ra sau, hộp thư)
 *  Không ảnh gen, không KhoiDun/KhoiTien/Pic2D/Sprite, không gradient: mỗi mảng MỘT màu phẳng; mặt sáng tối do đèn. Đơn vị mét.
 *  Kho có nha-cua/nha-khung-go-mai-ngoi-do-co-ong-khoi (nhà khung gỗ châu Âu mái ngói đỏ) và do-ngoai-troi/hang-rao-go-coc-va-thanh-ngang
 *  (gỗ nâu cọc nghiêng): sai kiểu so với nhà ván gỗ Mỹ có hiên và rào trắng thẳng, nên làm mới (kho:ok). */
type V3 = [number, number, number];
type P2 = [number, number];

/** kho:ok đa giác đùn cho mảng nhọn của khối dựng (hồi mái, đầu cọc rào); kho không có hàm này. pts trong mặt xy, dày d, tâm dày ở z. */
const Da: React.FC<{pts: P2[]; z?: number; d: number; c: string; cast?: boolean; p?: V3; r?: V3}> = ({pts, z = 0, d, c, cast = true, p, r}) => {   // kho:ok mảng nhọn của khối dựng
  const g = useMemo(() => {
    const sh = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
    const gg = new THREE.ExtrudeGeometry(sh, {depth: d, bevelEnabled: false}); gg.translate(0, 0, -d / 2); return gg;
  }, [JSON.stringify(pts), d]);
  return <mesh geometry={g} position={p ?? [0, 0, z]} rotation={r} castShadow={cast} receiveShadow><meshLambertMaterial color={c} /></mesh>;
};

/* ---------- bảng màu: mỗi ngôi MỘT bộ, mảng phẳng ---------- */
type Pal = {tuong: string; moi: string; mai: string; maiHang: string; cuaChop: string; cua: string; hien: string; khung: string; kinh: string; kinh2: string};
const KHUNG = '#f1ead8';
const PAL: Record<string, Pal> = {
  vang: {tuong: '#e6cf84', moi: '#d4bc6e', mai: '#55504d', maiHang: '#47433f', cuaChop: '#5d504a', cua: '#6a4a38', hien: '#5a5551', khung: KHUNG, kinh: '#4d6076', kinh2: '#6f869b'},
  xanhLa: {tuong: '#a9d4bb', moi: '#97c3a8', mai: '#6d8196', maiHang: '#5f7388', cuaChop: '#6b8296', cua: '#6e4a3a', hien: '#66798c', khung: '#e9f1e4', kinh: '#4d6076', kinh2: '#6f869b'},
  xanhNhat: {tuong: '#b7c9e6', moi: '#a4b8d8', mai: '#a2594a', maiHang: '#904b3e', cuaChop: '#a2554a', cua: '#9a4a3c', hien: '#8e4a3e', khung: KHUNG, kinh: '#4d6076', kinh2: '#6f869b'},
  kem: {tuong: '#efe3c0', moi: '#ddd0a8', mai: '#cdbc93', maiHang: '#bfae84', cuaChop: '#725c44', cua: '#6a5038', hien: '#7d6549', khung: '#f6efd9', kinh: '#4d6076', kinh2: '#6f869b'},
};

/* ---------- mái: hai mảnh dốc, hàng ngói mảnh, ván diềm; ridge dọc theo trục x hoặc z ---------- */
/** Mai: đặt ở y = đỉnh tường. half = nửa bề rộng vuông góc với sống mái, len = chiều dài dọc sống, rise = độ cao sống, o = chìa mái. */
const Mai: React.FC<{ax: 'x' | 'z'; half: number; len: number; rise: number; o?: number; c: string; hang: string; trim: string; seed?: number}> = ({ax, half, len, rise, o = 0.45, c, hang, trim, seed = 1}) => {
  const r = rnd(seed), a = Math.atan2(rise, half), t = 0.14, s1 = (half + o) / Math.cos(a), s0 = -0.1, L = s1 - s0, sc = (s0 + s1) / 2, Ln = len + 2 * o;
  const sides = [1, -1].map((sg) => {
    const q = sg * (Math.cos(a) * sc + Math.sin(a) * t / 2), y = rise - Math.sin(a) * sc + Math.cos(a) * t / 2;
    const nRow = Math.floor(L / 0.34);
    const rows = Array.from({length: nRow}, (_, i) => {
      const loc = -L / 2 + 0.2 + i * 0.34, cut = (r() - 0.5) * 0.5;   // hàng dài ngắn lệch nhau
      return ax === 'x'
        ? <B key={i} p={[cut * 0.2, t / 2 + 0.008, loc]} s={[Ln - Math.abs(cut), 0.016, 0.035]} c={hang} cast={false} />
        : <B key={i} p={[loc, t / 2 + 0.008, cut * 0.2]} s={[0.035, 0.016, Ln - Math.abs(cut)]} c={hang} cast={false} />;
    });
    const pos: V3 = ax === 'x' ? [0, y, q] : [q, y, 0], rot: V3 = ax === 'x' ? [sg * a, 0, 0] : [0, 0, -sg * a];
    const slab: V3 = ax === 'x' ? [Ln, t, L] : [L, t, Ln];
    // ván diềm trắng ở hai đầu sống mái
    const e1: V3 = ax === 'x' ? [Ln / 2 - 0.02, -0.02, 0] : [0, -0.02, Ln / 2 - 0.02], e2: V3 = ax === 'x' ? [-Ln / 2 + 0.02, -0.02, 0] : [0, -0.02, -Ln / 2 + 0.02];
    const es: V3 = ax === 'x' ? [0.05, t + 0.1, L] : [L, t + 0.1, 0.05];
    return (
      <group key={sg} position={pos} rotation={rot}>
        <B p={[0, 0, 0]} s={slab} c={c} />
        {rows}
        <B p={e1} s={es} c={trim} cast={false} /><B p={e2} s={es} c={trim} cast={false} />
      </group>
    );
  });
  return <group>{sides}<B p={[0, rise + 0.13, 0]} s={ax === 'x' ? [Ln, 0.1, 0.34] : [0.34, 0.1, Ln]} c={hang} /></group>;
};

/* ---------- ô cửa sổ: khung nổi, bậu, lanh tô, cánh trên và dưới hai sắc, chấn song, chớp ---------- */
type Win = {x: number; y: number; w: number; h: number; chop?: 0 | 1 | 2; man?: string; lech?: number};
const CuaSo: React.FC<{win: Win; zf: number; pal: Pal; seed: number}> = ({win, zf, pal, seed}) => {
  const {x, y, w, h} = win, r = rnd(seed), cy = y + h / 2, f = 0.07;
  const out: React.ReactNode[] = []; let k = 0;
  const b = (p: V3, s: V3, c: string, cast = false, rr?: V3) => out.push(<B key={k++} p={p} s={s} c={c} cast={cast} r={rr} />);
  b([x, cy, zf + 0.012], [w, h, 0.04], pal.kinh);                                      // kính tối
  b([x, y + h * 0.27, zf + 0.036], [w - 0.1, h * 0.5, 0.012], pal.kinh2);              // cánh dưới kéo lên: kính sáng hơn
  if (win.man) b([x - w * 0.22, cy + h * 0.22, zf + 0.042], [w * 0.5, h * 0.55, 0.015], win.man);   // rèm kéo lệch nửa ô
  b([x - w / 2 + f / 2, cy, zf + 0.05], [f, h, 0.07], pal.khung); b([x + w / 2 - f / 2, cy, zf + 0.05], [f, h, 0.07], pal.khung);
  b([x, y + h - f / 2, zf + 0.05], [w, f, 0.07], pal.khung); b([x, y + f / 2, zf + 0.05], [w, f, 0.07], pal.khung);
  b([x, cy + (r() - 0.5) * 0.08, zf + 0.05], [w, 0.05, 0.06], pal.khung);               // thanh giữa hai cánh, lệch nhẹ
  const nv = w > 0.95 ? 2 : 1;
  for (let i = 1; i <= nv; i++) b([x - w / 2 + (w * i) / (nv + 1), cy, zf + 0.05], [0.035, h - f, 0.05], pal.khung);
  b([x, y - 0.04, zf + 0.12], [w + 0.28, 0.08, 0.2], pal.khung, true);                  // bậu nhô
  b([x, y + h + 0.1, zf + 0.07], [w + 0.2, 0.14, 0.1], pal.khung, true);                 // lanh tô
  if (win.chop) {
    const sw = 0.3, c = pal.cuaChop;
    [-1, 1].forEach((sg, j) => {
      const lean = win.lech && j === 1 ? win.lech : 0;   // một cánh chớp hé ra
      const px = x + sg * (w / 2 + 0.06 + sw / 2) + (lean ? sg * 0.05 : 0);
      out.push(<group key={k++} position={[px, cy, zf + 0.05]} rotation={[0, sg * lean, 0]}>
        <B p={[0, 0, 0]} s={[sw, h, 0.05]} c={c} />
        {Array.from({length: Math.round(h / 0.17)}, (_, i) => <B key={i} p={[0, -h / 2 + 0.12 + i * 0.17, 0.03]} s={[sw - 0.08, 0.035, 0.02]} c={pal.moi} cast={false} />)}
      </group>);
    });
  }
  return <group>{out}</group>;
};

/** Cara: phần trang trí của MỘT mặt tường (z = 0 là mặt tường): mạch ván ngang, cạnh góc, ô cửa. w rộng, y0..y0+h. Mạch ván đứt quãng, không đều. */
const Cara: React.FC<{w: number; y0: number; h: number; tone: string; mach: string; wins: Win[]; pal: Pal; seed: number; goc?: boolean}> = ({w, y0, h, tone, mach, wins, pal, seed, goc = true}) => {
  const r = rnd(seed), n = Math.floor(h / 0.21);
  return <group>
    {Array.from({length: n}, (_, i) => { const sh = (r() - 0.5) * 0.3; return <B key={i} p={[sh * 0.1, y0 + 0.16 + i * 0.21, 0.01]} s={[w - 0.14 - Math.abs(sh), 0.026, 0.022]} c={mach} cast={false} />; })}
    {goc && <><B p={[-w / 2 + 0.06, y0 + h / 2, 0.04]} s={[0.13, h, 0.08]} c={pal.khung} /><B p={[w / 2 - 0.06, y0 + h / 2, 0.04]} s={[0.13, h, 0.08]} c={pal.khung} /></>}
    {wins.map((wn, i) => <CuaSo key={i} win={wn} zf={0} pal={pal} seed={seed * 7 + i} />)}
  </group>;
};

/** Cửa chính: khung trắng, cánh có ô lõm, tay nắm, vòng hoa; double = cửa đôi */
const CuaChinh: React.FC<{x: number; y0: number; w: number; h: number; zf: number; c: string; pal: Pal; double?: boolean; hoa?: boolean}> = ({x, y0, w, h, zf, c, pal, double, hoa}) => {
  const cy = y0 + h / 2, pn = '#00000022';
  const leaf = (lx: number, lw: number, i: number) => (
    <group key={i}>
      <B p={[lx, cy, zf + 0.03]} s={[lw, h - 0.08, 0.05]} c={c} />
      <B p={[lx, cy + h * 0.22, zf + 0.062]} s={[lw * 0.62, h * 0.26, 0.02]} c={pal.cuaChop === c ? pal.moi : c} cast={false} />
      <B p={[lx, cy - h * 0.2, zf + 0.062]} s={[lw * 0.62, h * 0.34, 0.02]} c={pal.cuaChop === c ? pal.moi : c} cast={false} />
      <B p={[lx, cy + h * 0.22, zf + 0.074]} s={[lw * 0.5, h * 0.2, 0.012]} c={pal.kinh} cast={false} />
    </group>
  );
  void pn;
  return <group>
    {double ? <>{leaf(x - w / 4, w / 2 - 0.02, 0)}{leaf(x + w / 4, w / 2 - 0.02, 1)}</> : leaf(x, w - 0.12, 0)}
    <B p={[x - w / 2 + 0.05, cy, zf + 0.05]} s={[0.1, h, 0.08]} c={pal.khung} /><B p={[x + w / 2 - 0.05, cy, zf + 0.05]} s={[0.1, h, 0.08]} c={pal.khung} />
    <B p={[x, y0 + h - 0.02, zf + 0.05]} s={[w + 0.1, 0.12, 0.09]} c={pal.khung} /><B p={[x, y0 + h + 0.2, zf + 0.06]} s={[w + 0.34, 0.1, 0.12]} c={pal.khung} />
    <B p={[x + (double ? 0.1 : w / 2 - 0.22), cy - 0.05, zf + 0.09]} s={[0.07, 0.07, 0.05]} c="#c4a24a" cast={false} />
    <B p={[x, y0 + 0.02, zf + 0.12]} s={[w + 0.1, 0.05, 0.22]} c="#b9b3a6" cast={false} />
    {hoa && <group position={[x - (double ? 0.5 : 0), y0 + h * 0.62, zf + 0.1]}>   {/* vòng hoa treo cửa: bốn mảng lá, mấy chấm đỏ */}
      <B p={[0, 0.17, 0]} s={[0.34, 0.07, 0.04]} c="#5f8a52" cast={false} /><B p={[0, -0.17, 0]} s={[0.34, 0.07, 0.04]} c="#5f8a52" cast={false} />
      <B p={[-0.17, 0, 0]} s={[0.07, 0.34, 0.04]} c="#5f8a52" cast={false} /><B p={[0.17, 0, 0]} s={[0.07, 0.34, 0.04]} c="#5f8a52" cast={false} />
      <B p={[0.14, 0.14, 0.03]} s={[0.07, 0.07, 0.03]} c="#b8483a" cast={false} /><B p={[-0.13, -0.15, 0.03]} s={[0.06, 0.06, 0.03]} c="#b8483a" cast={false} />
    </group>}
  </group>;
};

/** Chậu hoa: chậu đất nung, đất, bụi lá khối, vài bông */
const Chau: React.FC<{p: V3; s?: number; seed: number}> = ({p, s = 1, seed}) => {
  const r = rnd(seed), cols = ['#d9534a', '#e8c14a', '#e58a9b'];
  return <group position={p} scale={s}>
    <B p={[0, 0.17, 0]} s={[0.36, 0.34, 0.36]} c="#b4694a" /><B p={[0, 0.35, 0]} s={[0.42, 0.06, 0.42]} c="#a65f43" />
    <B p={[0, 0.5, 0]} s={[0.32, 0.26, 0.32]} c="#5f8a52" /><B p={[0.08, 0.64, -0.04]} s={[0.2, 0.2, 0.2]} c="#6f9a5c" />
    {[0, 1, 2, 3].map((i) => <B key={i} p={[(r() - 0.5) * 0.3, 0.6 + r() * 0.15, 0.17]} s={[0.07, 0.07, 0.05]} c={cols[i % 3]} cast={false} />)}
  </group>;
};

/* ---------- hiên: sàn, bậc, cột, lan can có khoảng hở ở bậc thang, mái hiên dốc nhẹ ---------- */
const Hien: React.FC<{w: number; z0: number; depth: number; stepX: number; stepW: number; cols: number[]; roofY: number; roofC: string; roofRow: string; colC: string; seed: number}> = ({w, z0, depth, stepX, stepW, cols, roofY, roofC, roofRow, colC, seed}) => {
  const r = rnd(seed), zc = z0 + depth / 2, zf = z0 + depth, deck = 0.55, rail = 0.9;
  const bal: React.ReactNode[] = [];
  const spans: [number, number][] = [];
  const xs = [-w / 2, ...cols, w / 2].sort((a, b) => a - b);
  for (let i = 0; i + 1 < xs.length; i++) {
    let a = xs[i], b = xs[i + 1];
    if (stepX > a && stepX < b) { spans.push([a, stepX - stepW / 2]); spans.push([stepX + stepW / 2, b]); } else spans.push([a, b]);
  }
  spans.forEach(([a, b], si) => {
    if (b - a < 0.3) return;
    bal.push(<B key={'t' + si} p={[(a + b) / 2, deck + rail, zf - 0.08]} s={[b - a, 0.07, 0.1]} c={colC} cast={false} />);
    bal.push(<B key={'u' + si} p={[(a + b) / 2, deck + 0.14, zf - 0.08]} s={[b - a, 0.06, 0.08]} c={colC} cast={false} />);
    const n = Math.floor((b - a) / 0.14);
    for (let i = 0; i < n; i++) bal.push(<B key={'b' + si + '_' + i} p={[a + 0.07 + i * ((b - a) / n), deck + rail / 2 + 0.08, zf - 0.08]} s={[0.045, rail - 0.2, 0.045]} c={colC} cast={false} />);
  });
  const Ln = Math.sqrt(depth * depth + 0.2), ang = 0.12;
  return <group>
    <B p={[0, deck - 0.1, zc]} s={[w, 0.2, depth]} c="#b7ae9c" /><B p={[0, 0.2, zc]} s={[w - 0.2, 0.4, depth - 0.1]} c="#8b8579" />
    {[0, 1].map((i) => <B key={i} p={[stepX, 0.18 * (i + 1) * 0.5 + 0.0, zf + 0.35 * (1.5 - i) - 0.1]} s={[stepW, 0.18 * (i + 1) + (i ? 0.18 : 0), 0.34]} c="#c3bcab" />)}
    {cols.map((x, i) => <group key={i}>
      <B p={[x, deck + 1.15, zf - 0.12]} s={[0.16 + (r() - 0.5) * 0.0, 2.3, 0.16]} c={colC} /><B p={[x, deck + 0.1, zf - 0.12]} s={[0.26, 0.2, 0.26]} c={colC} /><B p={[x, deck + 2.3, zf - 0.12]} s={[0.26, 0.14, 0.26]} c={colC} />
    </group>)}
    {bal}
    <B p={[0, roofY - 0.05, zf - 0.12]} s={[w + 0.1, 0.22, 0.2]} c={colC} />
    <group position={[0, roofY + 0.1, z0 + depth / 2 + 0.1]} rotation={[ang, 0, 0]}>
      <B p={[0, 0, 0]} s={[w + 0.5, 0.13, depth + 0.45]} c={roofC} />
      {Array.from({length: Math.floor((depth + 0.45) / 0.3)}, (_, i) => <B key={i} p={[0, 0.075, -(depth + 0.45) / 2 + 0.18 + i * 0.3]} s={[w + 0.46 - r() * 0.3, 0.014, 0.03]} c={roofRow} cast={false} />)}
    </group>
    <Chau p={[stepX + stepW / 2 + 0.7, deck, zf - 0.45]} seed={seed + 3} />
    <B p={[stepX - 0.3, deck + 0.03, z0 + 0.15]} s={[0.8, 0.03, 0.5]} c="#7d5a3c" cast={false} />
  </group>;
};

/* ================= 1. NHÀ GỖ HAI TẦNG (4 ngôi) ================= */
export const NhaGoHaiTang: React.FC<{pos?: V3; rotY?: number; v?: keyof typeof PAL; seed?: number}> = ({pos = [0, 0, 0], rotY = 0, v = 'vang', seed = 5}) => {
  const pal = PAL[v], w = 7.4, d = 6, y1 = 0.5, h1 = 2.7, h2 = 2.6, top = y1 + h1 + h2, zf = d / 2, rise = 2.3;
  const f1: Win[] = [{x: -2.5 + seed * 0 , y: 1.15, w: 1.0, h: 1.55, chop: 2, man: '#e8dcc0'}, {x: 2.5, y: 1.15, w: 1.15, h: 1.5, chop: 2, lech: 0.5}];
  const f2: Win[] = [{x: -2.45, y: 3.75, w: 0.98, h: 1.5, chop: 2}, {x: 0.15, y: 3.85, w: 0.8, h: 1.3, chop: 0}, {x: 2.25, y: 3.7, w: 1.08, h: 1.55, chop: 2, man: '#d9c6b0'}];
  const side: Win[] = [{x: -1.4, y: 1.25, w: 0.9, h: 1.4, chop: 0}, {x: 1.5, y: 1.2, w: 1.0, h: 1.5, chop: 0}, {x: -1.2, y: 3.75, w: 0.9, h: 1.4, chop: 0}, {x: 1.6, y: 3.8, w: 0.85, h: 1.35, chop: 0, man: '#e8dcc0'}];
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <B p={[0, y1 / 2, 0]} s={[w + 0.12, y1, d + 0.12]} c="#8d8a84" />
      <B p={[0, y1 + (h1 + h2) / 2, 0]} s={[w, h1 + h2, d]} c={pal.tuong} />
      <B p={[0, y1 + h1, zf + 0.04]} s={[w + 0.14, 0.17, 0.1]} c={pal.khung} cast={false} /><B p={[w / 2 + 0.04, y1 + h1, 0]} s={[0.1, 0.17, d + 0.14]} c={pal.khung} cast={false} />
      {/* hai hồi mái: lăng trụ tam giác cùng sắc tường */}
      <Da pts={[[-d / 2, 0], [d / 2, 0], [0, rise]]} p={[0, top, 0]} r={[0, Math.PI / 2, 0]} d={w} c={pal.tuong} />
      <group position={[0, 0, zf]}><Cara w={w} y0={y1} h={h1 + h2} tone={pal.tuong} mach={pal.moi} wins={[...f1, ...f2]} pal={pal} seed={seed} />
        <CuaChinh x={0.35} y0={0.55} w={1.0} h={2.1} zf={0} c={pal.cua} pal={pal} hoa /></group>
      <group position={[w / 2, 0, 0]} rotation={[0, Math.PI / 2, 0]}><Cara w={d} y0={y1} h={h1 + h2} tone={pal.tuong} mach={pal.moi} wins={side} pal={pal} seed={seed + 40} /></group>
      <group position={[0, top, 0]}><Mai ax="x" half={d / 2} len={w} rise={rise} c={pal.mai} hang={pal.maiHang} trim={pal.khung} seed={seed + 2} /></group>
      <Hien w={w - 0.4} z0={zf} depth={1.7} stepX={0.35} stepW={1.7} cols={[-w / 2 + 0.4, -1.5, 2.2, w / 2 - 0.5]} roofY={y1 + h1 - 0.1} roofC={pal.hien} roofRow={pal.maiHang} colC={pal.khung} seed={seed + 9} />
    </group>
  );
};

/* ================= 3. HÀNG RÀO TRẮNG THẤP ================= */
const TRANG = '#f2eee2', TRANG2 = '#ddd8c8';
/** một đoạn rào dài n cọc, chạy theo +x từ x = 0; cọc cao thấp lệch, một cọc nghiêng, một cọc ngắn */
const Doan: React.FC<{n: number; seed: number; nghieng?: number; ngan?: number; postL?: boolean; postR?: boolean}> = ({n, seed, nghieng = -1, ngan = -1, postL = true, postR = true}) => {
  const r = rnd(seed), sp = 0.17, len = n * sp;
  return <group>
    <B p={[len / 2, 0.3, -0.05]} s={[len, 0.07, 0.04]} c={TRANG2} cast={false} /><B p={[len / 2, 0.72, -0.05]} s={[len, 0.07, 0.04]} c={TRANG2} cast={false} />
    {Array.from({length: n}, (_, i) => {
      const h = (i === ngan ? 0.78 : 0.95) + (r() - 0.5) * 0.04, x = i * sp + sp / 2, hw = 0.045;
      const tilt = i === nghieng ? 0.07 : (r() - 0.5) * 0.008;
      return <Da key={i} pts={[[-hw, 0], [hw, 0], [hw, h - 0.07], [0, h + 0.015], [-hw, h - 0.07]]} p={[x, 0, 0]} r={[0, 0, tilt]} d={0.03} c={TRANG} />;
    })}
    {postL && <><B p={[0, 0.55, 0.0]} s={[0.12, 1.1, 0.12]} c={TRANG} /><B p={[0, 1.13, 0]} s={[0.17, 0.05, 0.17]} c={TRANG} /></>}
    {postR && <><B p={[len, 0.55, 0.0]} s={[0.12, 1.1, 0.12]} c={TRANG} /><B p={[len, 1.13, 0]} s={[0.17, 0.05, 0.17]} c={TRANG} /></>}
  </group>;
};
export const HangRaoTrang: React.FC<{pos?: V3; rotY?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0, seed = 3}) => {   // kho:ok rào trắng cọc nhọn thẳng kiểu ngoại ô; kho chỉ có rào tre và rào gỗ nâu cọc nghiêng
  const sp = 0.17, nL = 18, nG = 6, nR = 16, nB = 11;
  const wL = nL * sp, wG = nG * sp, wR = nR * sp;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* luống đất dưới chân rào */}
      <B p={[wL + wG + wR + 0.7 - (wL + wG + wR + 1.6) / 2 - 0.05, 0.03, 0.05]} s={[wL + wG + wR + 1.6, 0.06, 0.55]} c="#7a6650" cast={false} />
      <Doan n={nL} seed={seed} nghieng={7} />
      {/* cổng hé mở quanh bản lề bên trái */}
      <group position={[wL, 0, 0]}>
        <group rotation={[0, -0.42, 0]}>
          <Doan n={nG} seed={seed + 5} postL={false} postR={false} ngan={2} />
          <B p={[wG / 2, 0.58, -0.09]} s={[Math.hypot(wG, 0.4), 0.07, 0.03]} c={TRANG2} r={[0, 0, Math.atan2(0.4, wG)]} cast={false} />
          <B p={[wG - 0.1, 0.5, 0.04]} s={[0.05, 0.12, 0.04]} c="#3b3b3d" cast={false} />
        </group>
      </group>
      <group position={[wL + wG, 0, 0]}><Doan n={nR} seed={seed + 9} postL postR /></group>
      {/* đoạn quặt ra sau ở đầu phải: mặt cọc quay ra +x */}
      <group position={[wL + wG + wR, 0, 0]} rotation={[0, Math.PI / 2, 0]}><Doan n={nB} seed={seed + 13} postL={false} /></group>
      {/* hộp thư: cột gỗ, hộp xám, cờ đỏ dựng lên */}
      <group position={[-0.8, 0, 0.45]}>
        <B p={[0, 0.55, 0]} s={[0.1, 1.1, 0.1]} c="#5c4a3a" /><B p={[0, 1.2, 0.06]} s={[0.3, 0.27, 0.52]} c="#6e6c6a" />
        <B p={[0.17, 1.3, 0.06]} s={[0.025, 0.24, 0.07]} c="#b8483a" cast={false} /><B p={[0, 1.075, 0.06]} s={[0.34, 0.04, 0.56]} c="#555452" cast={false} />
      </group>
    </group>
  );
};
const C = {
  do: '#b8433b', doToi: '#8a2f2c', doSang: '#cf5a4c', co: '#d9a93a',
  cot: '#8f6b47', cotToi: '#6a4e34', cotDinh: '#4f3a28', thep: '#7b7f82', trang: '#f2ede0', thu: '#efe8d2', dat: '#8a7a5c', cor: '#5f8a4c', corToi: '#4a7040', da: '#a6a39a',
  vom: '#d9334a', vomGo: '#8f1f33', vomSang: '#ff8c92',
};

/** thanh vuông từ a tới b, dày t */
const T: React.FC<{a: V3; b: V3; t?: number; c: string; cast?: boolean}> = ({a, b, t = 0.03, c, cast = true}) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), d = vb.clone().sub(va), len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  const m = va.clone().add(vb).multiplyScalar(0.5);
  return <mesh position={[m.x, m.y, m.z]} quaternion={q} castShadow={cast} receiveShadow><boxGeometry args={[t, len, t]} /><meshLambertMaterial color={c} /></mesh>;
};
/** mặt cắt ngang đùn dọc trục z (dài L, tâm ở z=0) */
// kho:ok đa giác đùn mỏng cho thân hộp nắp cong, không phải đá
const Dun: React.FC<{shape: THREE.Shape; L: number; c: string; pos?: V3; cast?: boolean}> = /* kho:ok thân hộp thư nắp cong */ ({shape, L, c, pos = [0, 0, 0], cast = true}) => {
  const g = useMemo(() => { const gg = new THREE.ExtrudeGeometry(shape, {depth: L, bevelEnabled: false, curveSegments: 12}); gg.translate(0, 0, -L / 2); return gg; }, [shape, L]);
  return <mesh geometry={g} position={pos} castShadow={cast} receiveShadow><meshLambertMaterial color={c} /></mesh>;
};
/** thân hộp: đáy phẳng, hai vách thẳng, nóc nửa tròn */
const thanHop = (w: number, h: number) => {
  const s = new THREE.Shape(), r = w / 2;
  s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h - r); s.absarc(0, h - r, r, 0, Math.PI, false); s.lineTo(-r, 0);
  return s;
};

// ------------------------------------------------------------------ 1. HỘP THƯ ĐỎ TRÊN CỘT
/** Hộp thư nắp cong sơn đỏ gạch trên cột gỗ vuông sơn kem, hơi nghiêng; cánh cờ đỏ dựng đứng, nắp trước hé một khe với lá thư thò ra,
 *  bảng số trắng, đai kim loại, tay đỡ, bậu đá và búi cỏ ở chân. Lệch theo rnd(seed). */
export const WvHopThu: React.FC<{pos?: V3; rotY?: number; seed?: number; co?: boolean}> = ({pos = [0, 0, 0], rotY = 0, seed = 4, co = true}) => {
  const r = rnd(seed), nghieng = (r() - 0.5) * 0.05;
  const H = 1.1, W = 0.3, HB = 0.3, L = 0.62, yb = H + 0.08;   // cao cột, rộng hộp, cao hộp, dài hộp, đáy hộp
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* chân: bậu đá thấp và búi cỏ */}
      <B p={[0, 0.04, 0]} s={[0.46, 0.08, 0.4]} c={C.da} r={[0, 0.2, 0]} />
      <B p={[0.12, 0.09, 0.1]} s={[0.16, 0.06, 0.12]} c="#8f8c84" r={[0, 0.5, 0]} />
      {[[-0.26, 0.2], [-0.3, -0.08], [0.28, 0.16], [0.24, -0.2], [-0.05, 0.28]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, i * 0.9, 0]}>
          <B p={[0, 0.07, 0]} s={[0.05, 0.14 + r() * 0.06, 0.04]} c={C.cor} r={[0.15 * (r() - 0.5) * 2, 0, 0.3]} cast={false} />
          <B p={[0.03, 0.06, 0.01]} s={[0.04, 0.11 + r() * 0.05, 0.035]} c={C.corToi} r={[0, 0, -0.35]} cast={false} />
        </group>
      ))}
      <group rotation={[0, 0, nghieng]}>
        {/* cột: thân vuông, mặt sáng và mặt tối rõ, mũ cột, gờ chân */}
        <B p={[0, H / 2, 0]} s={[0.16, H, 0.16]} c={C.cot} />
        <B p={[0.055, H / 2, 0.081]} s={[0.04, H * 0.96, 0.006]} c={C.cotToi} cast={false} />
        <B p={[0, 0.12, 0]} s={[0.19, 0.08, 0.19]} c={C.cotToi} />
        <B p={[0, H - 0.02, 0]} s={[0.2, 0.05, 0.2]} c={C.cotDinh} />
        <B p={[0, 0.5, 0.074]} s={[0.1, 0.022, 0.008]} c={C.cotDinh} cast={false} />
        {/* tay đỡ chéo hai bên cột và bệ gỗ */}
        <B p={[0, H + 0.012, 0]} s={[0.24, 0.03, L * 0.8]} c={C.cotToi} />
        <T a={[0, H * 0.84, 0.07]} b={[0, H, 0.2]} t={0.035} c={C.cotToi} />
        <T a={[0, H * 0.84, -0.07]} b={[0, H, -0.2]} t={0.035} c={C.cotToi} />
        {/* thân hộp */}
        <Dun shape={thanHop(W, HB)} L={L} c={C.do} pos={[0, yb, 0]} />
        {/* mặt bên tối (một dải phẳng thứ hai) để đọc ra khối */}
        <B p={[W / 2 + 0.004, yb + 0.1, 0]} s={[0.006, 0.17, L * 0.97]} c={C.doToi} cast={false} />
        {/* đai kim loại */}
        {[-0.14, 0.12].map((z, i) => <Dun key={i} shape={thanHop(W + 0.022, HB + 0.011)} L={0.03} c={C.thep} pos={[0, yb - 0.005, z]} />)}
        {/* nắp trước hé mở: đĩa cong nghiêng xuống, lá thư thò ra */}
        <Dun shape={thanHop(W - 0.02, HB - 0.02)} L={0.03} c={C.doSang} pos={[0, yb + 0.01, L / 2 + 0.03]} />
        <B p={[0, yb + HB * 0.5, L / 2 + 0.05]} s={[W * 0.7, 0.014, 0.04]} c="#4a1f1d" r={[0.25, 0, 0]} cast={false} />
        <B p={[0.01, yb + 0.06, L / 2 + 0.11]} s={[0.17, 0.11, 0.008]} c={C.thu} r={[0.9, 0.12, 0.08]} />
        <B p={[0.01, yb + 0.058, L / 2 + 0.114]} s={[0.1, 0.006, 0.006]} c="#9b8f70" cast={false} r={[0.9, 0.12, 0.08]} />
        {/* chốt nắp */}
        <B p={[0, yb + HB - 0.03, L / 2 + 0.028]} s={[0.04, 0.03, 0.025]} c={C.thep} cast={false} />
        {/* bảng số trắng trên vách hộp */}
        <B p={[-W / 2 - 0.006, yb + 0.1, -0.05]} s={[0.008, 0.08, 0.15]} c={C.trang} cast={false} />
        <B p={[-W / 2 - 0.011, yb + 0.1, -0.075]} s={[0.006, 0.05, 0.02]} c="#3a3a3a" cast={false} />
        <B p={[-W / 2 - 0.011, yb + 0.1, -0.03]} s={[0.006, 0.05, 0.02]} c="#3a3a3a" cast={false} />
        {/* cánh cờ đỏ dựng đứng ở vách phải */}
        <B p={[W / 2 + 0.02, yb + 0.07, -0.18]} s={[0.04, 0.04, 0.05]} c={C.thep} />
        {co ? <>
          <B p={[W / 2 + 0.04, yb + 0.25, -0.18]} s={[0.026, 0.4, 0.038]} c={C.do} />
          <B p={[W / 2 + 0.04, yb + 0.42, -0.1]} s={[0.022, 0.11, 0.18]} c={C.doSang} />
          <B p={[W / 2 + 0.052, yb + 0.42, -0.1]} s={[0.006, 0.05, 0.1]} c={C.doToi} cast={false} />
        </> : null}
      </group>
    </group>
  );
};

// ------------------------------------------------------------------ 2. VÒM ĐỎ TRONG SUỐT
/** Nửa cầu đỏ trong suốt úp lên mặt đất: vỏ cắt mặt phẳng (flatShading, vài múi lớn), vành đáy dày một sắc đỏ sẫm, bốn gờ khung kinh tuyến,
 *  hai mảng phản chiếu phẳng sáng, một vết rạn thẳng gãy khúc, búi cỏ bị vành đè. Vật phía sau vẫn đọc xuyên qua. Lệch theo rnd(seed). */
export const WvVom: React.FC<{pos?: V3; R?: number; seed?: number}> = ({pos = [0, 0, 0], R = 3, seed = 6}) => {
  const r = rnd(seed);
  const N = 22, RIB = 5;
  const vanh = useMemo(() => Array.from({length: N}, (_, i) => {
    const a0 = (i / N) * Math.PI * 2, a1 = ((i + 1) / N) * Math.PI * 2, am = (a0 + a1) / 2;
    return {x: Math.cos(am) * R, z: Math.sin(am) * R, ry: -am + Math.PI / 2, len: 2 * R * Math.sin(Math.PI / N) * 1.02, dh: 0.015 * ((i * 7) % 3)};
  }), [R]);
  const gan = (th: number, ph: number): V3 => [R * Math.sin(th) * Math.cos(ph), R * Math.cos(th), R * Math.sin(th) * Math.sin(ph)];
  const phiGo = [0.1, 1.45, 2.8, 4.3, 5.4].map((p) => p + r() * 0.2);
  return (
    <group position={pos}>
      {/* vỏ: hai lớp phẳng trong suốt */}
      <mesh castShadow={false} receiveShadow={false} userData={{noRecv: true}}>
        <sphereGeometry args={[R, 22, 9, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshLambertMaterial color={C.vom} transparent opacity={0.3} side={THREE.DoubleSide} depthWrite={false} flatShading />
      </mesh>
      {/* mảng phản chiếu phẳng sáng (hai múi lớn) */}
      <mesh castShadow={false} receiveShadow={false} userData={{noRecv: true}}>
        <sphereGeometry args={[R * 1.004, 22, 9, 0.55, 0.9, 0.25, 0.7]} />
        <meshBasicMaterial color={C.vomSang} transparent opacity={0.38} side={THREE.FrontSide} depthWrite={false} />
      </mesh>
      <mesh castShadow={false} receiveShadow={false} userData={{noRecv: true}}>
        <sphereGeometry args={[R * 1.004, 22, 9, 0.55 + 0.9 + 0.12, 0.3, 0.45, 0.4]} />
        <meshBasicMaterial color={C.vomSang} transparent opacity={0.32} side={THREE.FrontSide} depthWrite={false} />
      </mesh>
      {/* gờ khung kinh tuyến */}
      {phiGo.map((ph, k) => Array.from({length: 7}, (_, i) => {
        const a = gan((i / 7) * (Math.PI / 2), ph), b = gan(((i + 1) / 7) * (Math.PI / 2), ph);
        return <T key={k + '-' + i} a={a} b={b} t={0.05 + 0.02 * (1 - i / 7)} c={C.vomGo} cast={false} />; // bong:ok gờ khung mỏng trên vỏ trong suốt, vỏ không đổ bóng nên gờ cũng không
      }))}
      {/* vết rạn gãy khúc, sáng, ở sườn trước phải */}
      {[[0.75, 4.95], [0.88, 5.12], [0.8, 5.28], [0.95, 5.4]].slice(0, 3).map((p, i, arr) => {
        const q = arr[i + 1] ?? [1.0, 5.5];
        return <T key={'rn' + i} a={gan(p[0], p[1])} b={gan(q[0], q[1])} t={0.035} c="#ffd0d0" cast={false} />; // bong:ok vết rạn mỏng sáng trên vỏ trong suốt
      })}
      {/* vành đáy: dải đỏ sẫm dày, từng đoạn lệch nhẹ, đặt trên nền đất */}
      {vanh.map((v, i) => <group key={i} position={[v.x, 0, v.z]} rotation={[0, v.ry, 0]}>
        <B p={[0, 0.1 + v.dh, 0]} s={[v.len, 0.2 + v.dh * 2, 0.42]} c={i % 2 ? C.vomGo : '#a12a3c'} />
        <B p={[0, 0.215 + v.dh * 2, -0.05]} s={[v.len * 0.98, 0.03, 0.18]} c="#c1485a" cast={false} />
      </group>)}
      {/* búi cỏ bị vành đè, vài hòn đá nhỏ */}
      {Array.from({length: 11}, (_, i) => {
        const a = 0.4 + i * 0.57, rr = R + 0.45 + r() * 0.2;
        return <group key={'c' + i} position={[Math.cos(a) * rr, 0, Math.sin(a) * rr]} rotation={[0, i, 0]}>
          <B p={[0, 0.1, 0]} s={[0.07, 0.2 + r() * 0.12, 0.05]} c={C.cor} r={[0, 0, 0.3 * (r() - 0.5)]} cast={false} />
          <B p={[0.05, 0.08, 0.02]} s={[0.06, 0.15 + r() * 0.08, 0.04]} c={C.corToi} r={[0, 0, 0.35]} cast={false} />
        </group>;
      })}
      <B p={[R + 0.7, 0.07, 0.4]} s={[0.28, 0.14, 0.22]} c={C.da} r={[0, 0.5, 0]} />
    </group>
  );
};
