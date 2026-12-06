import React, {useMemo} from 'react';
import * as THREE from 'three';
import {FacetLathe} from './look';
import {B} from './kit';
import {rnd} from './depth';

/** KIT ĐỒ 1, bối cảnh kolkata (tập kyhuyen-1, phiếu P1204-02). Ba món KHỐI dựng hoàn toàn bằng B và đa giác đùn:
 *  NhaVoiBong (nhà vôi bong hai tầng, vàng và xanh ngọc), MaiTon (mái tôn gỉ), CuaSoChanSong (cửa sổ chấn song).
 *  Không ảnh gen, không KhoiDun/KhoiTien, không gradient. Đơn vị mét; mặt trước +z; chân ở y = 0. */
type V3 = [number, number, number];

const KE = {
  toi: '#3a322c', khung: '#6e5b47', gio: '#d9ceb4', chan: '#8c7f68', sat: '#3e3f41', ri: '#8a4a34',
  go: ['#6f5640', '#5d4733', '#7a6249'], vai: ['#c99a30', '#b5404a', '#2fa192'], gach: ['#9a5a42', '#8c4f3a', '#a76650'],
  ton: ['#8a4a3a', '#7d4132', '#96553f', '#6f382c'], tonSang: '#a96a56', tonRi: '#5e2f26',
};

/** Đa giác đùn: pts trong mặt xy, dày d, tâm dày ở z. Cho mảng bong, tam giác đầu hồi. */
const Da: React.FC<{pts: [number, number][]; z: number; d: number; c: string; r?: V3; p?: [number, number]}> = ({pts, z, d, c, r, p = [0, 0]}) => { // kho:ok Da là đa giác đùn (mảng bong, đầu hồi), không phải đá
  const g = useMemo(() => {
    const sh = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
    const gg = new THREE.ExtrudeGeometry(sh, {depth: d, bevelEnabled: false}); gg.translate(0, 0, -d / 2); return gg;
  }, [JSON.stringify(pts), d]);
  return <mesh geometry={g} position={[p[0], p[1], z]} rotation={r} castShadow receiveShadow><meshLambertMaterial color={c} /></mesh>;
};

/** Mảng bong vôi: đa giác lởm chởm, có thể lộ gạch bên dưới. Nằm sát mặt tường z = zf. */
const Vet: React.FC<{x: number; y: number; zf: number; rx: number; ry: number; seed: number; c: string; gach?: boolean}> = ({x, y, zf, rx, ry, seed, c, gach}) => {
  const r = rnd(seed), n = 13;
  const ring = (m: number): [number, number][] => Array.from({length: n}, (_, i) => {
    const a = (i / n) * Math.PI * 2, k = (i % 5 === 2 ? 0.5 + r() * 0.2 : 0.8 + r() * 0.3) * m;
    return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k * (a > Math.PI ? 1.5 : 1)];
  });
  const bricks: React.ReactNode[] = [];
  if (gach) {
    for (let j = 0; j < Math.floor((ry * 1.5) / 0.09); j++) for (let i = 0; i < Math.floor((rx * 1.5) / 0.24); i++) {
      const bx = x - rx * 0.7 + i * 0.24 + (j % 2) * 0.12 + (r() - 0.5) * 0.02, by = y - ry * 0.6 + j * 0.09;
      if (((bx - x) / (rx * 0.75)) ** 2 + ((by - y) / (ry * 0.75)) ** 2 < 1 && r() > 0.12)
        bricks.push(<B key={`${i}-${j}`} p={[bx, by, zf + 0.04]} s={[0.22, 0.075, 0.02]} c={KE.gach[Math.floor(r() * 3)]} cast={false} />);
    }
  }
  return <group><Da pts={ring(1)} z={zf + 0.012} d={0.016} c={c} />{gach && <Da pts={ring(0.7)} z={zf + 0.026} d={0.016} c="#6f4a3a" />}{bricks}</group>;
};

type Ho = {x: number; fl: number; y0: number; w: number; h: number};
/** Mặt tường dày t, ô cửa là LỖ thật (nền tối sâu phía sau). x giữa mặt, y từ chân, mặt trước ở z = +t/2. */
const Tuong: React.FC<{w: number; fl: number[]; holes: Ho[]; c: string[]; t?: number}> = ({w, fl, holes, c, t = 0.4}) => {
  const out: React.ReactNode[] = []; let k = 0, y = 0;
  const box = (x0: number, x1: number, ya: number, yb: number, col: string) => { if (x1 - x0 > 0.02 && yb - ya > 0.02) out.push(<B key={k++} p={[(x0 + x1) / 2, (ya + yb) / 2, 0]} s={[x1 - x0, yb - ya, t]} c={col} />); };
  const H = fl.reduce((s, f) => s + f, 0);
  out.push(<B key={k++} p={[0, H / 2, -t / 2 + 0.06]} s={[w, H, 0.05]} c={KE.toi} cast={false} />);
  fl.forEach((h, i) => {
    const hs = holes.filter((o) => o.fl === i).sort((a, b) => a.x - b.x); let cur = -w / 2; const col = c[i % c.length];
    hs.forEach((o) => { const a = o.x - o.w / 2, b = o.x + o.w / 2; box(cur, a, y, y + h, col); box(a, b, y, y + o.y0, col); box(a, b, y + o.y0 + o.h, y + h, col); cur = b; });
    box(cur, w / 2, y, y + h, col); y += h;
  });
  return <group>{out}</group>;
};

/** Ô cửa sổ chấn song đặt trong lỗ của tường: khung, bậu nhô, song sắt không đều (một song cong), thanh ngang, rèm vá, chớp gỗ mở, vệt gỉ chảy. */
const OCuaSong: React.FC<{x: number; y: number; w: number; h: number; zf: number; seed: number; bars?: number; chop?: boolean; rem?: boolean; ván?: boolean}> = ({x, y, w, h, zf, seed, bars = 5, chop, rem, ván}) => {
  const r = rnd(seed), yc = y + h / 2, zi = zf - 0.14;
  const gaps = Array.from({length: bars}, (_, i) => -w / 2 + (w * (i + 1)) / (bars + 1) + (r() - 0.5) * (w / (bars + 1)) * 0.5);
  return (
    <group>
      <B p={[x - w / 2 + 0.05, yc, zf + 0.02]} s={[0.1, h + 0.02, 0.07]} c={KE.khung} cast={false} />
      <B p={[x + w / 2 - 0.05, yc, zf + 0.02]} s={[0.1, h + 0.02, 0.07]} c={KE.khung} cast={false} />
      <B p={[x, y + h - 0.05, zf + 0.02]} s={[w, 0.1, 0.07]} c={KE.khung} cast={false} />
      <B p={[x, y + 0.05, zf + 0.02]} s={[w, 0.1, 0.07]} c={KE.khung} cast={false} />
      <B p={[x, y - 0.04, zf + 0.1]} s={[w + 0.28, 0.08, 0.22]} c={KE.gio} />
      <B p={[x, y + h + 0.06, zf + 0.06]} s={[w + 0.2, 0.1, 0.14]} c={KE.gio} cast={false} />
      {ván ? Array.from({length: Math.round(h / 0.28)}, (_, i) => <B key={i} p={[x + (r() - 0.5) * 0.05, y + 0.18 + i * 0.28, zi + 0.06]} s={[w - 0.1, 0.25, 0.05]} c={KE.go[Math.floor(r() * 3)]} r={[0, 0, (r() - 0.5) * 0.06]} cast={false} />) : <>
        {gaps.map((gx, i) => (i === 2 && bars > 3)
          ? <B key={i} p={[x + gx + 0.05, yc, zi]} s={[0.035, h - 0.12, 0.035]} c={KE.sat} r={[0, 0, 0.13]} cast={false} />
          : <B key={i} p={[x + gx, yc, zi]} s={[0.035, h - 0.1, 0.035]} c={KE.sat} cast={false} />)}
        <B p={[x, y + h * 0.3, zi + 0.01]} s={[w - 0.1, 0.035, 0.035]} c={KE.sat} cast={false} />
        <B p={[x, y + h * 0.72, zi + 0.01]} s={[w - 0.1, 0.035, 0.035]} c={KE.sat} cast={false} />
      </>}
      {rem && <><B p={[x - w * 0.22, y + h - 0.35, zi - 0.05]} s={[w * 0.34, 0.6, 0.02]} c={KE.vai[1]} r={[0, 0, 0.05]} cast={false} /><B p={[x + w * 0.2, y + h - 0.22, zi - 0.05]} s={[w * 0.26, 0.34, 0.02]} c={KE.vai[0]} r={[0, 0, -0.08]} cast={false} /></>}
      {chop && [-1, 1].map((sd) => <group key={sd} position={[x + sd * (w / 2 + 0.21), yc, zf + 0.05]} rotation={[0, sd * 0.1, 0]}>
        {Array.from({length: 7}, (_, i) => <B key={i} p={[0, -h / 2 + 0.1 + i * ((h - 0.1) / 7), 0]} s={[0.38, (h - 0.1) / 7 - 0.03, 0.04]} c={KE.go[(i + (sd > 0 ? 1 : 0)) % 3]} r={[0, 0, i === 4 && sd < 0 ? 0.1 : 0]} />)}
        <B p={[-0.15, 0, -0.03]} s={[0.04, h, 0.03]} c={KE.go[1]} cast={false} /><B p={[0.15, 0, -0.03]} s={[0.04, h, 0.03]} c={KE.go[1]} cast={false} />
      </group>)}
      {[0.3, 0.62].map((o, i) => <B key={`ri${i}`} p={[x - w * 0.25 + o * w * 0.5, y - 0.3 - i * 0.12, zf + 0.012]} s={[0.05 + i * 0.03, 0.4 + i * 0.1, 0.01]} c={KE.ri} cast={false} />)}
    </group>
  );
};

/** Cửa gỗ ván nứt, một ván ngắn, một ván lệch, khung, bậc thềm. */
const CuaGo: React.FC<{x: number; w: number; h: number; zf: number; seed: number}> = ({x, w, h, zf, seed}) => {
  const r = rnd(seed), n = 4, bw = (w - 0.2) / n;
  return (
    <group>
      <B p={[x - w / 2 + 0.06, h / 2, zf + 0.02]} s={[0.12, h, 0.08]} c={KE.khung} cast={false} /><B p={[x + w / 2 - 0.06, h / 2, zf + 0.02]} s={[0.12, h, 0.08]} c={KE.khung} cast={false} />
      <B p={[x, h - 0.06, zf + 0.02]} s={[w, 0.12, 0.08]} c={KE.khung} cast={false} />
      {Array.from({length: n}, (_, i) => { const hh = h - 0.14 - (i === 2 ? 0.28 : 0) - r() * 0.05; return <B key={i} p={[x - w / 2 + 0.1 + bw * (i + 0.5), hh / 2, zf - 0.1 + (i === 1 ? 0.05 : 0)]} s={[bw - 0.025, hh, 0.05]} c={KE.go[i % 3]} r={[0, 0, (r() - 0.5) * 0.03]} cast={false} />; })}
      <B p={[x, h * 0.35, zf - 0.06]} s={[w - 0.2, 0.09, 0.03]} c={KE.go[1]} cast={false} /><B p={[x, h * 0.78, zf - 0.06]} s={[w - 0.2, 0.09, 0.03]} c={KE.go[1]} cast={false} />
      <B p={[x + w * 0.28, h * 0.5, zf - 0.03]} s={[0.07, 0.07, 0.04]} c={KE.sat} cast={false} />
      <B p={[x, 0.08, zf + 0.4]} s={[w + 0.5, 0.16, 0.75]} c={KE.chan} /><B p={[x + 0.1, 0.03, zf + 0.9]} s={[w + 0.1, 0.06, 0.3]} c="#7c705c" />
    </group>
  );
};

/* ---------- 2. MÁI TÔN GỈ ---------- */
/** Một dốc mái tôn: các tấm sóng dài ngắn lệch nhau ở mép, hai tông gỉ xen kẽ, gân sáng, mảng gỉ, một góc tấm vênh. */
const Doc: React.FC<{w: number; L: number; seed: number}> = ({w, L, seed}) => {
  const r = rnd(seed), n = Math.ceil(w / 0.52), sw = w / n, out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const len = L + 0.1 + r() * 0.3, cx = -w / 2 + sw * (i + 0.5), tone = KE.ton[(i + (r() > 0.8 ? 1 : 0)) % 4];
    out.push(<B key={`s${i}`} p={[cx, 0, len / 2 - 0.1]} s={[sw - 0.012, 0.03, len]} c={tone} />);
    [-0.33, 0, 0.33].forEach((o, j) => out.push(<B key={`g${i}-${j}`} p={[cx + o * sw, 0.034, len / 2 - 0.1]} s={[0.05, 0.035, len - 0.02]} c={j === 1 ? tone : KE.tonSang} cast={false} />));
    if (r() > 0.45) out.push(<B key={`r${i}`} p={[cx + (r() - 0.5) * sw * 0.4, 0.052, 0.3 + r() * (L - 0.6)]} s={[0.1 + r() * 0.2, 0.012, 0.25 + r() * 0.55]} c={KE.tonRi} cast={false} />);
    if (i === 3) out.push(<B key="venh" p={[cx, 0.12, len - 0.22]} s={[sw - 0.02, 0.025, 0.4]} c={KE.tonSang} r={[-0.5, 0, 0.08]} cast={false} />);
  }
  return <group>{out}</group>;
};
/** Mái tôn hai dốc: sống dọc trục x ở y = 0 (chân mái ở y = -rise), chạy w, mỗi dốc nhô d theo chiều sâu. */
const MaiTon: React.FC<{w: number; d: number; rise: number; seed?: number}> = ({w, d, rise, seed = 5}) => {
  const L = Math.hypot(d, rise), th = Math.atan2(rise, d), r = rnd(seed + 40);
  return (
    <group>
      <group rotation={[0, 0, 0]}><group position={[0, 0, 0]} rotation={[th, 0, 0]}><Doc w={w} L={L} seed={seed} /></group></group>
      <group rotation={[0, Math.PI, 0]}><group rotation={[th, 0, 0]}><Doc w={w} L={L} seed={seed + 7} /></group></group>
      <B p={[0, 0.07, 0]} s={[w + 0.1, 0.09, 0.42]} c={KE.tonRi} />
      {[0.35, 0.8, 1.3].map((o, i) => <B key={i} p={[-w * 0.3 + o * w * 0.35, -0.36 + 0.05 * i, o * 0.0 + d * 0.5 * (i % 2 ? 1 : -1)]} s={[0.42 + r() * 0.12, 0.16, 0.34]} c={i === 1 ? '#7d7a72' : '#938f84'} r={[0, r() * 3, 0]} />)}
    </group>
  );
};
/** Món 2: NGÔI NHÀ một tầng tường vữa xanh ngọc bong lộ gạch (bốn phía), cửa gỗ, cửa sổ chấn song, mái tôn gỉ dốc hai mái chìa ra. */
export const NhaMotTangMaiTon: React.FC<{pos?: V3; rotY?: number}> = ({pos = [0, 0, 0], rotY = 0}) => {
  const W = 4.8, D = 3.6, H = 2.6, rise = 1.0, t = 0.36, XN = ['#58948f', '#528e89'];
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <group position={[0, 0, D / 2 - t / 2]}>
        <Tuong w={W} fl={[H]} c={XN} t={t} holes={[{x: -0.9, fl: 0, y0: 0.95, w: 1.1, h: 1.2}, {x: 1.3, fl: 0, y0: 0, w: 0.95, h: 2.05}]} />
        <OCuaSong x={-0.9} y={0.95} w={1.1} h={1.2} zf={t / 2} seed={71} bars={5} chop />
        <CuaGo x={1.3} w={0.95} h={2.05} zf={t / 2} seed={72} />
        <B p={[0, H - 0.03, 0.04]} s={[W + 0.1, 0.12, t + 0.12]} c={KE.gio} />
        <B p={[0, 0.12, 0.03]} s={[W + 0.06, 0.24, t + 0.06]} c={KE.chan} />
        <Vet x={0.15} y={1.95} zf={t / 2} rx={0.8} ry={0.4} seed={73} c="#c2b48c" gach />
        <Vet x={-1.9} y={0.6} zf={t / 2} rx={0.25} ry={0.45} seed={74} c="#c2b48c" />
        <Vet x={2.05} y={1.5} zf={t / 2} rx={0.2} ry={0.55} seed={75} c="#c2b48c" gach />
      </group>
      <B p={[0, H / 2, -D / 2 + t / 2]} s={[W, H, t]} c={XN[0]} />
      <B p={[0, 0.12, -D / 2 + t / 2]} s={[W + 0.06, 0.24, t + 0.06]} c={KE.chan} />
      {[-1, 1].map((sd) => <group key={sd} position={[sd * (W / 2 - t / 2), 0, 0]} rotation={[0, sd * Math.PI / 2, 0]}>
        <B p={[0, H / 2, 0]} s={[D - 0.02, H, t]} c={XN[1]} />
        <B p={[0, 0.12, 0.02]} s={[D + 0.06, 0.24, t + 0.06]} c={KE.chan} />
        {sd > 0 && <><OCuaSong x={0.2} y={0.95} w={0.8} h={1.1} zf={t / 2} seed={76} bars={4} />
          <Vet x={-0.8} y={1.7} zf={t / 2} rx={0.5} ry={0.4} seed={77} c="#b5b08a" gach /></>}
        <Da pts={[[-D / 2 - 0.05, 0], [D / 2 + 0.05, 0], [0, rise]]} z={0} d={t} p={[0, H]} c={XN[1]} />
      </group>)}
      <group position={[0, H + rise, 0]}><MaiTon w={W + 0.8} d={D / 2 + 0.55} rise={rise} seed={5} /></group>
      <B p={[-1.9, 0.5, D / 2 + 0.3]} s={[0.5, 0.7, 0.4]} c="#a3744c" /><B p={[-1.9, 0.9, D / 2 + 0.3]} s={[0.4, 0.14, 0.34]} c="#8a6038" />
    </group>
  );
};

/* ---------- 1. NHÀ VÔI BONG HAI TẦNG ---------- */
export const NhaVoiBong: React.FC<{pos?: V3; rotY?: number}> = ({pos = [0, 0, 0], rotY = 0}) => {
  const WY = 5.2, D = 3.4, t = 0.4, Hs = [3.0, 2.8], H = 5.8, VANG = ['#c9a23c', '#c19b3a'], XANH = ['#58948f', '#528e89'];
  const AW = 2.6, AH = [3.0, 2.3], AZ = -0.25;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* nhà vàng */}
      <Tuong w={WY} fl={Hs} c={VANG} t={t} holes={[
        {x: -1.5, fl: 0, y0: 0, w: 1.05, h: 2.15}, {x: 0.55, fl: 0, y0: 0.95, w: 0.9, h: 1.25}, {x: 1.95, fl: 0, y0: 1.1, w: 0.7, h: 1.1},
        {x: -1.9, fl: 1, y0: 0.9, w: 0.9, h: 1.3}, {x: -0.1, fl: 1, y0: 0.1, w: 1.0, h: 2.0}, {x: 1.75, fl: 1, y0: 0.9, w: 0.85, h: 1.3},
      ]} />
      <group position={[-WY / 2 + t / 2, 0, -t / 2 - D / 2]} rotation={[0, -Math.PI / 2, 0]}>
        <Tuong w={D} fl={Hs} c={VANG} t={t} holes={[{x: -0.7, fl: 0, y0: 1.0, w: 0.8, h: 1.2}, {x: 0.9, fl: 0, y0: 0.9, w: 0.9, h: 1.3}, {x: -0.2, fl: 1, y0: 0.9, w: 0.85, h: 1.3}, {x: 1.1, fl: 1, y0: 1.0, w: 0.7, h: 1.1}]} />
        <OCuaSong x={-0.7} y={1.0} w={0.8} h={1.2} zf={t / 2} seed={31} bars={4} />
        <OCuaSong x={0.9} y={0.9} w={0.9} h={1.3} zf={t / 2} seed={32} bars={5} ván />
        <OCuaSong x={-0.2} y={3.9} w={0.85} h={1.3} zf={t / 2} seed={33} bars={4} rem />
        <OCuaSong x={1.1} y={3.8} w={0.7} h={1.1} zf={t / 2} seed={34} bars={3} />
        <B p={[0, 3.0, t / 2 + 0.05]} s={[D + 0.1, 0.14, 0.12]} c={KE.gio} />
        <Vet x={0.2} y={2.6} zf={t / 2} rx={0.6} ry={0.4} seed={41} c="#b79f6e" gach />
      </group>
      <B p={[0, -t / 2 - D - t / 2 + 0.0, 0]} s={[0, 0, 0]} c="#000" cast={false} />
      <B p={[0, H / 2, -t / 2 - D - t / 2]} s={[WY, H, t]} c={VANG[0]} />
      <B p={[0, 3.0, t / 2 + 0.05]} s={[WY + 0.12, 0.14, 0.12]} c={KE.gio} /><B p={[0, 5.74, t / 2 + 0.07]} s={[WY + 0.2, 0.14, 0.18]} c={KE.gio} />
      <CuaGo x={-1.5} w={1.05} h={2.15} zf={t / 2} seed={2} />
      <OCuaSong x={0.55} y={0.95} w={0.9} h={1.25} zf={t / 2} seed={6} bars={4} />
      <OCuaSong x={1.95} y={1.1} w={0.7} h={1.1} zf={t / 2} seed={7} bars={3} ván />
      <OCuaSong x={-1.9} y={3.9} w={0.9} h={1.3} zf={t / 2} seed={8} bars={4} rem />
      <OCuaSong x={1.75} y={3.9} w={0.85} h={1.3} zf={t / 2} seed={9} bars={5} chop />
      {/* ban công sàn bê tông, lan can sắt, vải phơi */}
      <B p={[-0.1, 3.03, t / 2 + 0.4]} s={[1.9, 0.14, 0.8]} c={KE.chan} />
      {[-0.9, -0.63, -0.3, 0.08, 0.36, 0.66, 0.78].map((o, i) => <B key={i} p={[-0.1 + o, 3.62, t / 2 + 0.72]} s={[0.035, 1.1 - (i === 3 ? 0.25 : 0), 0.035]} c={KE.sat} r={[0, 0, i === 3 ? 0.18 : 0]} cast={false} />)}
      <B p={[-0.1, 4.16, t / 2 + 0.72]} s={[1.85, 0.05, 0.05]} c={KE.sat} cast={false} /><B p={[-0.1, 3.3, t / 2 + 0.72]} s={[1.85, 0.04, 0.04]} c={KE.sat} cast={false} />
      <B p={[-0.5, 3.75, t / 2 + 0.76]} s={[0.55, 0.8, 0.03]} c={KE.vai[0]} r={[0, 0, 0.04]} cast={false} /><B p={[0.3, 3.82, t / 2 + 0.76]} s={[0.5, 0.65, 0.03]} c={KE.vai[2]} r={[0, 0, -0.06]} cast={false} />
      {/* vôi bong, gạch lộ */}
      <Vet x={-0.7} y={2.55} zf={t / 2} rx={0.5} ry={0.35} seed={51} c="#b79f6e" gach />
      <Vet x={2.2} y={2.7} zf={t / 2} rx={0.35} ry={0.6} seed={52} c="#b79f6e" />
      <Vet x={-2.2} y={0.7} zf={t / 2} rx={0.3} ry={0.4} seed={53} c="#b79f6e" gach />
      <Vet x={0.5} y={5.35} zf={t / 2} rx={0.8} ry={0.2} seed={54} c="#b79f6e" />
      <Vet x={0.9} y={0.45} zf={t / 2} rx={0.5} ry={0.3} seed={55} c="#b79f6e" />
      {/* KÍN: tường PHẢI của nhà vàng ở đoạn không dính nhà xanh (z sau nhà xanh) và phần trên nhà xanh */}
      <B p={[WY / 2 - t / 2, H / 2, -t / 2 - D / 2]} s={[t, H, D + t]} c={VANG[1]} />
      {/* mái tôn trên nhà vàng, đầu hồi lấp tam giác */}
      {[-1, 1].map((s) => <group key={s} position={[s * (WY / 2 - 0.1), H, -t / 2 - D / 2 + t / 2]} rotation={[0, s * Math.PI / 2, 0]}><Da pts={[[-D / 2 - 0.05, 0], [D / 2 + 0.05, 0], [0, 0.95]]} z={0} d={0.2} c={VANG[1]} /></group>)}
      <group position={[0, H + 0.95, -t / 2 - D / 2 + 0.1]}><MaiTon w={WY + 0.6} d={D / 2 + 0.5} rise={0.95} seed={11} /></group>
      {/* nhà xanh ngọc bên phải, lùi sau một chút */}
      <group position={[WY / 2 + AW / 2, 0, AZ]}>
        <Tuong w={AW} fl={AH} c={XANH} t={t} holes={[{x: -0.35, fl: 0, y0: 1.0, w: 0.85, h: 1.25}, {x: 0.3, fl: 1, y0: 0.7, w: 0.8, h: 1.2}]} />
        <B p={[0, 5.3 / 2, -t / 2 - 1.2]} s={[AW, 5.3, 2.4]} c={XANH[0]} />
        <OCuaSong x={-0.35} y={1.0} w={0.85} h={1.25} zf={t / 2} seed={61} bars={4} chop />
        <OCuaSong x={0.3} y={3.7} w={0.8} h={1.2} zf={t / 2} seed={62} bars={5} />
        <B p={[0, 3.0, t / 2 + 0.05]} s={[AW + 0.1, 0.14, 0.12]} c={KE.gio} />
        <B p={[0, 5.4, 0.04]} s={[AW + 0.14, 0.24, t + 0.2]} c={KE.gio} />
        <B p={[-0.5, 5.55, -0.7]} s={[0.5, 0.3, 0.4]} c={KE.gach[0]} /><B p={[0.3, 5.5, -1.3]} s={[0.8, 0.2, 0.5]} c="#938f84" />
        <Vet x={0.7} y={2.2} zf={t / 2} rx={0.4} ry={0.55} seed={63} c="#b5b08a" gach />
        <Vet x={-0.9} y={4.7} zf={t / 2} rx={0.35} ry={0.3} seed={64} c="#b5b08a" />
        <Vet x={0.1} y={0.5} zf={t / 2} rx={0.6} ry={0.25} seed={65} c="#b5b08a" />
        <B p={[0.6, 0.25, t / 2 + 0.3]} s={[0.5, 0.5, 0.45]} c="#a3744c" /><B p={[0.6, 0.62, t / 2 + 0.3]} s={[0.36, 0.26, 0.34]} c="#8a6038" />
      </group>
    </group>
  );
};
const C = {
  go: '#a06a3e', goToi: '#6e4529', goSang: '#b98350',
  dat: ['#b3643b', '#a45a35', '#bf7045'], datToi: '#6f3b25',
  xo: '#9b9c9e', xoToi: '#5b5c5f', binh: '#b4b4b0',
  khung: '#6c6a4e', khungSang: '#837f5c', lop: '#2f2b27', mam: '#aaa294', yen: '#2d2824', ri: '#8a4f2f', vai: '#b9923a', den: '#c9c19a', rom: '#d6b25e',
};

/** thanh tròn/vuông từ a tới b (3D), dày t */
const T: React.FC<{a: V3; b: V3; t?: number; c: string; cast?: boolean}> = ({a, b, t = 0.03, c, cast = true}) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), d = vb.clone().sub(va), len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  const m = va.clone().add(vb).multiplyScalar(0.5);
  return <mesh position={[m.x, m.y, m.z]} quaternion={q} castShadow={cast} receiveShadow><boxGeometry args={[t, len, t]} /><meshLambertMaterial color={c} /></mesh>;
};
/** đa giác phẳng đùn dày d (mặt xy, tâm dày ở z) */
// kho:ok đa giác đùn mỏng cho vành bánh, tay cầm, chắn bùn: kho chưa có helper này (không phải đá)
const Da_2: React.FC<{shape: THREE.Shape; z?: number; d: number; c: string; cast?: boolean}> = /* kho:ok đa giác đùn mỏng, không phải đá */ ({shape, z = 0, d, c, cast = true}) => {
  const g = useMemo(() => { const gg = new THREE.ExtrudeGeometry(shape, {depth: d, bevelEnabled: false, curveSegments: 14}); gg.translate(0, 0, -d / 2); return gg; }, [shape, d]);
  return <mesh geometry={g} position={[0, 0, z]} castShadow={cast} receiveShadow><meshLambertMaterial color={c} /></mesh>;
};
const ring = (R: number, r: number, a0 = 0, a1 = Math.PI * 2, n = 28) => {
  const s = new THREE.Shape(); const full = a1 - a0 > Math.PI * 2 - 0.01;
  if (full) { s.absarc(0, 0, R, 0, Math.PI * 2, false); const h = new THREE.Path(); h.absarc(0, 0, r, 0, Math.PI * 2, true); s.holes.push(h); }
  else { s.absarc(0, 0, R, a0, a1, false); s.absarc(0, 0, r, a1, a0, true); }
  return s;
};

// ------------------------------------------------------------------ 1. GHẾ ĐẨU
/** Ghế đẩu gỗ mặt vuông hai ván (khe giữa, một ván hơi lệch), bốn chân doãng, một thanh giằng, hai đinh, vết mòn sáng ở mép. */
// kho:ok ghế mặt vuông hai ván có thanh giằng như tranh mẫu; Stool của kho mặt tròn
export const KolGheDau: React.FC<{pos?: V3; rotY?: number; seed?: number}> = /* kho:ok mặt vuông hai ván như tranh; Stool kho mặt tròn */ ({pos = [0, 0, 0], rotY = 0, seed = 3}) => {
  const r = rnd(seed), H = 0.44;
  const legs: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <B p={[0, H, -0.085]} s={[0.5, 0.045, 0.16]} c={C.go} r={[0, 0.02, 0]} />
      <B p={[0.01, H + 0.004, 0.09]} s={[0.5, 0.045, 0.17]} c={C.goSang} r={[0, -0.015, 0]} />
      <B p={[0.0, H - 0.05, 0]} s={[0.4, 0.05, 0.3]} c={C.goToi} />
      {legs.map(([sx, sz], i) => <T key={i} a={[sx * 0.17, H - 0.04, sz * 0.12]} b={[sx * (0.215 + r() * 0.015), 0, sz * (0.165 + r() * 0.015)]} t={0.045} c={i % 2 ? C.goToi : '#7d5030'} />)}
      <T a={[-0.19, 0.17, -0.14]} b={[0.19, 0.17, -0.14]} t={0.03} c={C.goToi} />
      <T a={[-0.19, 0.19, 0.14]} b={[0.19, 0.15, 0.14]} t={0.03} c={C.goToi} />
      <B p={[-0.2, H + 0.025, 0.12]} s={[0.07, 0.006, 0.05]} c="#cfa070" cast={false} />
      <B p={[0.12, H + 0.025, -0.1]} s={[0.012, 0.008, 0.012]} c="#3c3a38" cast={false} />
      <B p={[-0.14, H + 0.025, 0.1]} s={[0.012, 0.008, 0.012]} c="#3c3a38" cast={false} />
      <B p={[0.1, H + 0.024, -0.005]} s={[0.12, 0.004, 0.02]} c="#6a4126" cast={false} />
    </group>
  );
};

// ------------------------------------------------------------------ 2. CHUM, XÔ, BÌNH
const Chum: React.FC<{pos: V3; s: number; seed: number; tone?: number}> = ({pos, s, seed, tone = 0}) => {
  const rot = rnd(seed)() * 3;
  return (
    <group position={pos} rotation={[0, rot, 0]} scale={s}>
      <FacetLathe profile={[[0.17, 0], [0.31, 0.12], [0.38, 0.3], [0.33, 0.5], [0.22, 0.6], [0.25, 0.65], [0.26, 0.69], [0.2, 0.69]]} sides={10} color={C.dat[tone]} tones={[0.82, 1, 1.12, 0.96, 0.8, 1.14, 0.7]} seed={seed} wobble={0.015} />
      <B p={[0.0, 0.4, 0.37]} s={[0.1, 0.18, 0.012]} c={C.datToi} cast={false} r={[0, 0, 0.4]} />
    </group>
  );
};
const Xo: React.FC<{pos: V3; s?: number}> = ({pos, s = 1}) => {
  const hand = useMemo(() => ring(0.22, 0.205, 0, Math.PI), []);
  return (
    <group position={pos} scale={s}>
      <FacetLathe profile={[[0.16, 0], [0.2, 0.14], [0.235, 0.34], [0.245, 0.37]]} sides={12} color={C.xo} tones={[0.88, 1, 1.1]} />
      <FacetLathe profile={[[0.0, 0.36], [0.225, 0.36]]} sides={12} color={C.xoToi} contact={false} />
      <group position={[0, 0.37, 0]} rotation={[0, 0.5, 0]}><group rotation={[0, 0, -0.18]}><Da_2 shape={hand} d={0.014} c={C.xoToi} /></group></group>
      <B p={[0.12, 0.2, 0.2]} s={[0.15, 0.02, 0.008]} c="#c0c0be" cast={false} r={[0, 0.5, 0.2]} />
    </group>
  );
};
const Binh: React.FC<{pos: V3}> = ({pos}) => {
  const hand = useMemo(() => { const s = ring(0.1, 0.08, -Math.PI / 2, Math.PI / 2); return s; }, []);
  return (
    <group position={pos}>
      <FacetLathe profile={[[0.1, 0], [0.12, 0.04], [0.125, 0.24], [0.085, 0.32], [0.06, 0.35], [0.075, 0.37], [0.075, 0.385]]} sides={10} color={C.binh} tones={[0.86, 1, 1.05, 0.95, 1.12, 0.9]} />
      <FacetLathe profile={[[0.08, 0.385], [0.085, 0.4], [0.05, 0.43], [0.02, 0.44]]} sides={10} color={C.xoToi} contact={false} />
      <group position={[0.115, 0.24, 0]} rotation={[0, 0.2, 0]} scale={[1, 1.3, 1]}><Da_2 shape={hand} d={0.025} c={C.xo} /></group>
      <B p={[0.0, 0.14, 0.125]} s={[0.1, 0.07, 0.006]} c="#7c7d7e" cast={false} />
    </group>
  );
};
const Coc: React.FC<{pos: V3}> = ({pos}) => <FacetLathe pos={pos} profile={[[0.045, 0], [0.058, 0.08], [0.062, 0.12]]} sides={9} color="#b7b8b6" tones={[0.9, 1.1]} />;
/** Cụm đồ đặt ở chân tường: hai cốc thiếc, ba chum đất nung ba cỡ, xô, bình nước, vài cọng rơm. Trải dọc theo x. */
export const KolChumXoBinh: React.FC<{pos?: V3; rotY?: number}> = ({pos = [0, 0, 0], rotY = 0}) => {
  const rom = [[-0.35, 0.3, 0.7], [0.1, 0.52, -0.4], [0.55, 0.62, 0.3], [-0.05, 0.45, 1.2], [0.8, 0.33, -0.9]];
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Coc pos={[-1.15, 0, 0.1]} /><Coc pos={[-1.03, 0, -0.05]} />
      <Chum pos={[-0.62, 0, 0]} s={0.92} seed={5} tone={0} />
      <Chum pos={[-0.02, 0, 0.08]} s={0.72} seed={8} tone={1} />
      <Chum pos={[0.42, 0, 0.14]} s={0.58} seed={11} tone={2} />
      <Xo pos={[0.97, 0, 0.02]} />
      <Binh pos={[1.55, 0, 0.06]} />
      {rom.map(([x, , a], i) => <B key={i} p={[x - 0.3, 0.004, 0.55 + (i - 2) * 0.09]} s={[0.26, 0.004, 0.012]} c={C.rom} cast={false} r={[0, a - 0.6, 0]} />)}
    </group>
  );
};

// ------------------------------------------------------------------ 3. XE ĐẠP CŨ
const Banh: React.FC<{x: number; R?: number; seed: number}> = ({x, R = 0.34, seed}) => {
  const lop = useMemo(() => ring(R, R - 0.04), [R]), mam = useMemo(() => ring(R - 0.04, R - 0.058), [R]), chan = useMemo(() => ring(R + 0.035, R + 0.015, 0.25, Math.PI - 0.25), [R]);
  const hub = useMemo(() => ring(0.03, 0.0), []);
  const r = rnd(seed);
  return (
    <group position={[x, R, 0]}>
      <Da_2 shape={lop} d={0.05} c={C.lop} /><Da_2 shape={mam} d={0.034} c={C.mam} />
      <Da_2 shape={chan} d={0.09} c={C.khung} />
      {Array.from({length: 9}, (_, i) => <B key={i} p={[0, 0, (i % 2 ? 0.006 : -0.006)]} s={[(R - 0.05) * 2, 0.007, 0.007]} c={C.mam} cast={false} r={[0, 0, (i / 9) * Math.PI + r() * 0.02]} />)}
      <Da_2 shape={hub} z={0} d={0.07} c={C.xoToi} />
    </group>
  );
};
/** Xe đạp thồ cũ nhìn ngang, dọc theo x (đầu xe về +x): hai bánh dẹt có mâm và nan, khung sơn nâu ô-liu bong tróc, ghi đông cong, yên đen, giá sau có bọc vải, đèn, chân chống. */
export const KolXeDap: React.FC<{pos?: V3; rotY?: number}> = ({pos = [0, 0, 0], rotY = 0}) => {
  const R = 0.34, bb: V3 = [-0.02, 0.3, 0], st: V3 = [-0.24, 0.86, 0], ht: V3 = [0.4, 0.93, 0], hb: V3 = [0.46, 0.76, 0], rh: V3 = [-0.58, R, 0], fh: V3 = [0.6, R, 0];
  const f = C.khung, g = C.khungSang;
  const caNhan = useMemo(() => ring(0.1, 0.085), []);
  const sw = (a: V3, b: V3, t = 0.03, c = f) => <>
    <T a={[a[0], a[1], 0.045]} b={[b[0], b[1], 0.045]} t={t} c={c} /><T a={[a[0], a[1], -0.045]} b={[b[0], b[1], -0.045]} t={t} c={c} />
  </>;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Banh x={rh[0]} seed={2} /><Banh x={fh[0]} seed={7} />
      {/* khung */}
      <T a={bb} b={st} t={0.034} c={f} /><T a={st} b={ht} t={0.034} c={g} /><T a={bb} b={hb} t={0.04} c={f} /><T a={ht} b={hb} t={0.045} c={f} />
      {sw(rh, bb, 0.022)}{sw(rh, st, 0.022, g)}
      <T a={[hb[0], hb[1], 0.05]} b={[fh[0], fh[1], 0.05]} t={0.026} c={f} /><T a={[hb[0], hb[1], -0.05]} b={[fh[0], fh[1], -0.05]} t={0.026} c={f} />
      <T a={[hb[0], hb[1] + 0.02, -0.05]} b={[hb[0], hb[1] + 0.02, 0.05]} t={0.03} c={f} />
      {/* cổ, ghi đông cong */}
      <T a={ht} b={[0.36, 1.04, 0]} t={0.03} c={C.xoToi} />
      <T a={[0.36, 1.04, -0.23]} b={[0.36, 1.04, 0.23]} t={0.022} c={C.xoToi} />
      <T a={[0.36, 1.04, 0.23]} b={[0.27, 1.07, 0.28]} t={0.022} c={C.xoToi} /><T a={[0.36, 1.04, -0.23]} b={[0.27, 1.07, -0.28]} t={0.022} c={C.xoToi} />
      <T a={[0.27, 1.07, 0.26]} b={[0.27, 1.07, 0.34]} t={0.036} c={C.yen} /><T a={[0.27, 1.07, -0.26]} b={[0.27, 1.07, -0.34]} t={0.036} c={C.yen} />
      <B p={[0.43, 1.0, 0.0]} s={[0.07, 0.06, 0.06]} c={C.den} r={[0, 0, -0.1]} />
      {/* yên */}
      <T a={st} b={[-0.25, 0.95, 0]} t={0.025} c={C.xoToi} />
      <B p={[-0.2, 0.975, 0]} s={[0.3, 0.05, 0.15]} c={C.yen} r={[0, 0, 0.05]} /><B p={[-0.07, 0.99, 0]} s={[0.1, 0.04, 0.07]} c="#3a342f" r={[0, 0, 0.05]} />
      {/* giá sau, bọc vải */}
      <B p={[-0.6, 0.72, 0]} s={[0.38, 0.025, 0.15]} c={C.xoToi} />
      <T a={[-0.55, 0.72, 0.06]} b={[-0.58, R, 0.06]} t={0.014} c={C.xoToi} /><T a={[-0.55, 0.72, -0.06]} b={[-0.58, R, -0.06]} t={0.014} c={C.xoToi} />
      <B p={[-0.62, 0.78, 0.0]} s={[0.22, 0.1, 0.12]} c={C.vai} r={[0, 0, 0.04]} />
      <B p={[-0.5, 0.74, 0.0]} s={[0.04, 0.025, 0.17]} c="#7d6a30" cast={false} />
      {/* bàn đạp, đĩa xích, chắn xích, chân chống */}
      <group position={[bb[0], bb[1], 0.075]}><Da_2 shape={caNhan} d={0.014} c={C.mam} /><T a={[0, 0, 0.02]} b={[0.06, -0.14, 0.02]} t={0.022} c={C.xoToi} /><B p={[0.06, -0.14, 0.06]} s={[0.12, 0.02, 0.07]} c={C.yen} /></group>
      <B p={[-0.28, 0.33, 0.065]} s={[0.5, 0.03, 0.012]} c={C.xoToi} cast={false} r={[0, 0, 0.05]} />
      <T a={[-0.1, 0.28, -0.04]} b={[-0.28, 0.0, -0.04]} t={0.022} c={C.xoToi} />
      {/* vệt rỉ */}
      <B p={[0.15, 0.88, 0.0]} s={[0.1, 0.037, 0.038]} c={C.ri} cast={false} />
      <B p={[0.22, 0.53, 0.025]} s={[0.12, 0.03, 0.008]} c={C.ri} cast={false} r={[0, 0, 0.82]} />
    </group>
  );
};
