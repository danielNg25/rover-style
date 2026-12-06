import React, {useMemo} from 'react';
import * as THREE from 'three';
import {FacetLathe} from './look';
import {B} from './kit';
import {rnd} from './depth';

/** KIT ĐỒ 1, bối cảnh phong-thi-nghiem (tập kyhuyen-1, phiếu P1204-02). Ba món KHỐI dựng hoàn toàn bằng code (B, FacetLathe, đa giác đùn trong file này):
 *  BangTrangSoDo (bảng trắng có sơ đồ), DayTuDoTrang (dãy tủ đồ trắng kim loại), GiaMayDoXam (giá máy đo xám có màn hình).
 *  Không ảnh gen, không KhoiDun/KhoiTien/Pic2D/Sprite, không gradient: mỗi mảng MỘT màu phẳng. Đơn vị mét; gốc món ở mặt sàn, mặt trước quay về +z. */
type V3 = [number, number, number];

const KP1 = {
  tuong: '#aebfcb', tuongToi: '#8fa6b6', daoTuong: '#7f98b3', chanTuong: '#5f7893',
  nhom: '#9aa3ab', nhomToi: '#6f7a84', trang: '#f4f6f6', trangToi: '#dfe4e7', hong: '#c3cad0', khe: '#7d8790',
  muc: '#55606b', xanhMuc: '#3f6f9a', doMuc: '#c8553a', vang: '#d9a63a', carton: '#b98f66', cartonToi: '#9a7550',
  giaVo: '#a8adb2', giaHong: '#8f959b', giaToi: '#30363b', manHinh: '#17332c', soNang: '#59e08f', manSang: '#8ee0b0', mat: '#f2f2ec',
};

/** Vòng elip đùn (ExtrudeGeometry của THREE.Shape có lỗ): nét mực mỏng trên bảng. */
const VongElip: React.FC<{p: V3; rx: number; ry: number; day: number; rot: number; c: string}> = ({p, rx, ry, day, rot, c}) => {
  const geo = React.useMemo(() => {
    const sh = new THREE.Shape(); sh.absellipse(0, 0, rx, ry, 0, Math.PI * 2, false, 0);
    const lo = new THREE.Path(); lo.absellipse(0, 0, rx - day, ry - day, 0, Math.PI * 2, true, 0); sh.holes.push(lo);
    return new THREE.ExtrudeGeometry(sh, {depth: 0.005, bevelEnabled: false, curveSegments: 16});
  }, [rx, ry, day]);
  return <mesh geometry={geo} position={p} rotation={[0, 0, rot]}><meshLambertMaterial color={c} /></mesh>;
};
/** Đoạn mực nằm giữa hai điểm (x, y) trong mặt bảng: một hộp mỏng xoay. */
const Net: React.FC<{a: [number, number]; b: [number, number]; z: number; c: string; d?: number}> = ({a, b, z, c, d = 0.022}) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  return <B p={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z]} s={[L + d * 0.6, d, 0.006]} c={c} r={[0, 0, ang]} cast={false} />;
};

/** ───────── 1. BẢNG TRẮNG CÓ SƠ ĐỒ ─────────
 *  Bảng treo trên mảng tường dày (dựng từ sàn: len chân tường, dải đậm ở lưng chừng): khung nhôm xám dày, bốn mũ góc đậm, mặt trắng, khay bút nhô ra dưới
 *  với ba cây bút và cục lau; sơ đồ bằng mực: nguyên tử (hạt nhân và ba vòng elip xoay), đồ thị có trục và đường cong, hai ô nối bằng mũi tên, dòng công thức
 *  dài ngắn lệch nhau, một đường gạch chân đỏ. Dấu vết đời sống: tờ giấy vàng dán góc, vệt lau mờ, thùng các tông dựa chân tường. */
/** `tuong`: bật thì dựng cả mảng tường dày (dải đậm, len chân, ổ điện, thùng các tông dựa chân tường); mặc định tắt: chỉ còn bảng treo (khung nhôm, mặt bảng, chữ, khay bút). */
export const BangTrangSoDo: React.FC<{pos?: V3; rotY?: number; seed?: number; tuong?: boolean}> = ({pos = [0, 0, 0], rotY = 0, seed = 4, tuong = false}) => {
  const r = rnd(seed), T = 0.2, W = 4.6, H = 3.5, bw = 2.5, bh = 1.62, by = 1.15 + bh / 2, fz = T / 2, fr = 0.07;
  const z0 = fz + 0.05;   // mặt bảng
  const z1 = z0 + 0.006;  // lớp mực
  const lines: [number, number, number][] = [[-1.08, 0.62, 0.62], [-1.05, 0.54, 0.46], [-1.1, 0.46, 0.55]];
  const rows: [number, number][] = [[0.18, 0.52], [0.3, 0.38], [0.42, 0.6]];
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {tuong && <>
      {/* tường: phần dưới đậm, phần trên nhạt, len chân tường, gờ trần */}
      <B p={[0, 0.5, 0]} s={[W, 1.0, T]} c={KP1.daoTuong} />
      <B p={[0, 0.07, T / 2 + 0.02]} s={[W, 0.14, 0.04]} c={KP1.chanTuong} />
      <B p={[0, 1.0 + (H - 1.0) / 2, 0]} s={[W, H - 1.0, T]} c={KP1.tuong} />
      <B p={[0, 1.0, T / 2 + 0.005]} s={[W, 0.05, 0.012]} c={KP1.tuongToi} cast={false} />
      <B p={[-W / 2 + 0.35, 1.0 + (H - 1.0) / 2, T / 2 + 0.004]} s={[0.012, H - 1.0, 0.008]} c={KP1.tuongToi} cast={false} />
      </>}
      {/* khung nhôm dày: bốn thanh, mũ góc đậm */}
      <B p={[0, by + bh / 2 - fr / 2, fz + 0.03]} s={[bw, fr, 0.1]} c={KP1.nhom} />
      <B p={[0, by - bh / 2 + fr / 2, fz + 0.03]} s={[bw, fr, 0.1]} c={KP1.nhom} />
      <B p={[-bw / 2 + fr / 2, by, fz + 0.03]} s={[fr, bh, 0.1]} c={KP1.nhom} />
      <B p={[bw / 2 - fr / 2, by, fz + 0.03]} s={[fr, bh, 0.1]} c={KP1.nhom} />
      {[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sy], i) => <B key={i} p={[sx * (bw / 2 - 0.045), by + sy * (bh / 2 - 0.045), fz + 0.035]} s={[0.09, 0.09, 0.11]} c={KP1.nhomToi} />)}
      {/* mặt bảng trắng */}
      <B p={[0, by, fz + 0.025]} s={[bw - 2 * fr, bh - 2 * fr, 0.05]} c={KP1.trang} />
      {/* vệt lau mờ */}
      <B p={[0.55, by - 0.28, z1]} s={[0.7, 0.22, 0.004]} c={KP1.trangToi} r={[0, 0, 0.18]} cast={false} />
      {/* dòng chữ trái-trên: ba dòng dài ngắn khác nhau */}
      {lines.map(([x, y, w], i) => <B key={i} p={[x + w / 2, by + y, z1]} s={[w, 0.026, 0.006]} c={KP1.muc} cast={false} />)}
      {/* nguyên tử: hạt nhân và ba vòng elip */}
      <group position={[0.7, by + 0.38, z1 + 0.004]} rotation={[Math.PI / 2, 0, 0]}>
        <FacetLathe profile={[[0, 0], [0.06, 0], [0.065, -0.008], [0, -0.008]]} sides={10} color={KP1.doMuc} contact={false} />
      </group>
      {[0, 1.05, 2.1].map((a, i) => <VongElip key={i} p={[0.7, by + 0.38, z1 + 0.01 * i]} rx={0.27} ry={0.1} day={0.016} rot={a + 0.2} c={i === 1 ? KP1.xanhMuc : KP1.muc} />)}
      {/* đồ thị: hai trục và đường cong gấp khúc */}
      <Net a={[-1.05, by - 0.12]} b={[-1.05, by - 0.62]} z={z1} c={KP1.muc} d={0.02} />
      <Net a={[-1.05, by - 0.62]} b={[-0.45, by - 0.62]} z={z1} c={KP1.muc} d={0.02} />
      {([[-1.0, -0.5], [-0.9, -0.36], [-0.78, -0.3], [-0.68, -0.42], [-0.58, -0.22], [-0.5, -0.3]] as [number, number][]).map((q, i, arr) => i ? <Net key={i} a={[arr[i - 1][0], by + arr[i - 1][1]]} b={[q[0], by + q[1]]} z={z1 + 0.01} c={KP1.xanhMuc} /> : null)}
      {/* hai ô nối bằng mũi tên, ở giữa-trái */}
      {[[-0.25, 0.05], [0.28, -0.1]].map(([x, y], i) => (
        <group key={i}>
          <B p={[x, by + y + 0.1, z1]} s={[0.3, 0.02, 0.006]} c={KP1.muc} cast={false} /><B p={[x, by + y - 0.1, z1]} s={[0.3, 0.02, 0.006]} c={KP1.muc} cast={false} />
          <B p={[x - 0.15, by + y, z1]} s={[0.02, 0.2, 0.006]} c={KP1.muc} cast={false} /><B p={[x + 0.15, by + y, z1]} s={[0.02, 0.2, 0.006]} c={KP1.muc} cast={false} />
        </group>
      ))}
      <Net a={[-0.1, by - 0.0]} b={[0.12, by - 0.05]} z={z1 + 0.01} c={KP1.doMuc} d={0.018} />
      <Net a={[0.12, by - 0.05]} b={[0.05, by + 0.02]} z={z1 + 0.01} c={KP1.doMuc} d={0.018} />
      <Net a={[0.12, by - 0.05]} b={[0.04, by - 0.11]} z={z1 + 0.01} c={KP1.doMuc} d={0.018} />
      {/* dòng công thức phải-dưới, lệch nhau, gạch chân đỏ */}
      {rows.map(([y, w], i) => <B key={i} p={[0.3 + w / 2 + r() * 0.05, by - 0.38 - y * 0.5 - i * 0.05, z1]} s={[w, 0.028, 0.006]} c={KP1.muc} cast={false} />)}
      <B p={[0.75, by - 0.76, z1]} s={[0.55, 0.014, 0.006]} c={KP1.doMuc} r={[0, 0, -0.03]} cast={false} />
      {/* khay bút nhô ra dưới bảng: bút, cục lau */}
      <B p={[0, by - bh / 2 - 0.02, fz + 0.1]} s={[bw - 0.5, 0.04, 0.12]} c={KP1.nhom} />
      <B p={[0, by - bh / 2 - 0.045, fz + 0.04]} s={[bw - 0.5, 0.012, 0.03]} c={KP1.nhomToi} cast={false} />
      <B p={[-0.4, by - bh / 2 + 0.012, fz + 0.1]} s={[0.17, 0.024, 0.024]} c={KP1.doMuc} r={[0, 0.12, 0]} />
      <B p={[-0.17, by - bh / 2 + 0.012, fz + 0.11]} s={[0.17, 0.024, 0.024]} c="#2b2f33" r={[0, -0.08, 0]} />
      <B p={[0.0, by - bh / 2 + 0.012, fz + 0.1]} s={[0.17, 0.024, 0.024]} c={KP1.xanhMuc} r={[0, 0.2, 0]} />
      <B p={[0.55, by - bh / 2 + 0.03, fz + 0.1]} s={[0.15, 0.05, 0.06]} c="#3a3f45" />
      <B p={[0.55, by - bh / 2 + 0.058, fz + 0.1]} s={[0.15, 0.008, 0.06]} c="#d9d4c4" cast={false} />
      {/* tờ giấy vàng dán góc bảng, một góc cong lên */}
      <B p={[-1.0, by + 0.7, z1 + 0.012]} s={[0.2, 0.2, 0.004]} c={KP1.vang} r={[0, 0, 0.1]} cast={false} />
      <B p={[-1.0, by + 0.7, z1 + 0.018]} s={[0.14, 0.012, 0.003]} c={KP1.carton} r={[0, 0, 0.1]} cast={false} />
      {tuong && <>
      {/* ổ điện bên phải và thùng các tông dựa chân tường */}
      <B p={[1.9, 0.5, T / 2 + 0.01]} s={[0.1, 0.16, 0.02]} c={KP1.trangToi} cast={false} />
      <B p={[1.9, 0.5, T / 2 + 0.022]} s={[0.04, 0.05, 0.006]} c={KP1.nhomToi} cast={false} />
      <B p={[-1.55, 0.2, T / 2 + 0.28]} s={[0.62, 0.4, 0.5]} c={KP1.carton} r={[0, 0.2, 0]} />
      <B p={[-1.55, 0.405, T / 2 + 0.28]} s={[0.64, 0.012, 0.52]} c={KP1.cartonToi} r={[0, 0.2, 0]} cast={false} />
      </>}
    </group>
  );
};

/** ───────── 2. DÃY TỦ ĐỒ TRẮNG ─────────
 *  Bốn tủ kim loại trắng đứng sát nhau, đế xám lùi vào, thân tủ hơi tối hơn cánh để cánh nhô ra; mỗi cánh có ba khe thông gió trên, ba khe dưới, tay nắm xám
 *  cao thấp lệch nhau. Tủ thứ ba hé cánh (thấy lòng tủ tối và vạt áo blouse), nóc nghiêng nhẹ có thùng các tông, một nhãn vàng và một dải băng đỏ dán lên cánh. */
export const DayTuDoTrang: React.FC<{pos?: V3; rotY?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0, seed = 9}) => {
  const r = rnd(seed), n = 4, w = 0.66, H = 2.0, D = 0.56, base = 0.1, W = n * w;
  const doors = Array.from({length: n}, (_, i) => ({x: -W / 2 + w * (i + 0.5), hy: 1.0 + (r() - 0.5) * 0.12, hx: (i % 2 ? -1 : 1) * 0.2}));
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* đế xám lùi vào */}
      <B p={[0, base / 2, -0.02]} s={[W - 0.04, base, D - 0.06]} c={KP1.nhomToi} />
      {/* nóc nghiêng nhẹ về sau */}
      <B p={[0, H + 0.02, 0.0]} s={[W + 0.04, 0.05, D + 0.03]} c={KP1.trangToi} r={[0.03, 0, 0]} />
      {doors.map((d, i) => {
        const ajar = i === 2;
        return (
          <group key={i} position={[d.x, 0, 0]}>
            {/* thân tủ: rộng hơn bước tủ 2 mm để hai thân chồng lên nhau, không còn khe 4 mm (khe mảnh dưới một điểm ảnh nhấp nháy khi máy dịch) */}
            <B p={[0, (H + base) / 2, 0]} s={[w + 0.002, H - base, D]} c={KP1.trangToi} />
            {/* lòng tủ tối lộ ra khi hé cánh */}
            {ajar ? <B p={[0, (H + base) / 2, D / 2 + 0.002]} s={[w - 0.1, H - base - 0.1, 0.012]} c={KP1.khe} cast={false} /> : null}
            {ajar ? <B p={[-0.12, 1.45, 0.05]} s={[0.2, 0.9, 0.12]} c={KP1.trang} r={[0, 0, 0.03]} /> : null}
            {ajar ? <B p={[-0.12, 0.93, 0.05]} s={[0.22, 0.04, 0.13]} c={KP1.trangToi} cast={false} /> : null}
            {/* cánh: nhô ra một chút; tủ ajar xoay quanh bản lề bên trái */}
            <group position={[ajar ? -w / 2 + 0.03 : 0, 0, D / 2 + 0.012]} rotation={[0, ajar ? -0.62 : 0, 0]}>
              <group position={[ajar ? w / 2 - 0.03 : 0, 0, 0]}>
                <B p={[0, (H + base) / 2, 0]} s={[w - 0.04, H - base - 0.06, 0.024]} c={KP1.trang} />
                {/* khe thông gió trên và dưới, độ dài hơi khác nhau */}
                {[0, 1, 2].map((k) => <B key={'t' + k} p={[0, H - 0.22 - k * 0.06, 0.014]} s={[w * 0.5 + (k === 1 ? 0.02 : 0), 0.022, 0.006]} c={KP1.hong} cast={false} />)}
                {[0, 1, 2].map((k) => <B key={'b' + k} p={[0, base + 0.2 + k * 0.06, 0.014]} s={[w * 0.5 + (k === 2 ? -0.02 : 0), 0.022, 0.006]} c={KP1.hong} cast={false} />)}
                {/* tay nắm: thân đứng và hai chân */}
                <B p={[d.hx * 0.9, d.hy, 0.03]} s={[0.034, 0.18, 0.026]} c={KP1.nhom} />
                <B p={[d.hx * 0.9, d.hy + 0.07, 0.016]} s={[0.034, 0.03, 0.02]} c={KP1.nhomToi} cast={false} />
                <B p={[d.hx * 0.9, d.hy - 0.07, 0.016]} s={[0.034, 0.03, 0.02]} c={KP1.nhomToi} cast={false} />
                {/* khe giữa các cánh: viền tối bên phải; mặt trước nhô 4 mm khỏi mặt cánh (trước đây trùng mặt cánh, tranh nhau khi máy dịch) */}
                <B p={[(w - 0.04) / 2 - 0.007, (H + base) / 2, 0.006]} s={[0.008, H - base - 0.068, 0.02]} c={KP1.khe} cast={false} />
              </group>
            </group>
          </group>
        );
      })}
      {/* dấu vết đời sống: nhãn vàng, dải băng đỏ, thùng các tông trên nóc */}
      <B p={[doors[0].x + 0.12, 1.55, D / 2 + 0.03]} s={[0.16, 0.1, 0.004]} c={KP1.vang} r={[0, 0, 0.05]} cast={false} />
      <B p={[doors[1].x - 0.05, 0.62, D / 2 + 0.03]} s={[0.3, 0.04, 0.004]} c={KP1.doMuc} r={[0, 0, -0.04]} cast={false} />
      <B p={[doors[3].x - 0.02, H + 0.17, -0.02]} s={[0.5, 0.28, 0.4]} c={KP1.carton} r={[0, 0.25, 0]} />
      <B p={[doors[3].x - 0.02, H + 0.315, -0.02]} s={[0.52, 0.012, 0.42]} c={KP1.cartonToi} r={[0, 0.25, 0]} cast={false} />
    </group>
  );
};

/** ───────── 3. GIÁ MÁY ĐO XÁM CÓ MÀN HÌNH ─────────
 *  Tủ giá cao xám trên bốn chân: đỉnh có lưới thông gió, rồi các mô-đun chồng xuống: màn hình xanh lá sáng với dòng chữ, đồng hồ tròn và núm, màn dao động
 *  nền tối với sóng xanh và hàng đèn nút, hàng núm, ba thanh trượt ở độ cao lệch nhau, ngăn cuối. Mỗi mô-đun có đinh vít hai tai. Dấu vết đời sống: tờ ghi chú vàng
 *  dán lên bên giá, (bỏ dây cáp: que rời). */
export const GiaMayDoXam: React.FC<{pos?: V3; rotY?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0, seed = 6}) => {
  const r = rnd(seed), W = 1.1, H = 2.5, D = 0.7, foot = 0.12, zf = D / 2;
  const mods = [{h: 0.26, k: 'luoi'}, {h: 0.58, k: 'man'}, {h: 0.5, k: 'dao'}, {h: 0.5, k: 'nut'}, {h: 0.4, k: 'truot'}, {h: 0.16, k: 'day'}];
  let y = H; const placed = mods.map((m) => { y -= m.h; return {...m, y0: y, yc: y + m.h / 2}; });
  const cx = 0, pw = W - 0.14;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* chân và thân */}
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => <B key={i} p={[sx * (W / 2 - 0.08), foot / 2, sz * (D / 2 - 0.08)]} s={[0.1, foot, 0.1]} c={KP1.nhomToi} />)}
      <B p={[0, foot + (H - foot) / 2, 0]} s={[W, H - foot, D]} c={KP1.giaVo} />
      <B p={[-W / 2 + 0.0, foot + (H - foot) / 2, 0.0]} s={[0.012, H - foot - 0.1, D - 0.1]} c={KP1.giaHong} cast={false} />
      {/* mặt trước từng mô-đun */}
      {placed.map((m, i) => (
        <group key={i}>
          <B p={[cx, m.yc, zf + 0.012]} s={[pw, m.h - 0.03, 0.026]} c={KP1.giaHong} />
          {[-1, 1].map((sx) => [0.3, -0.3].map((sy) => <B key={sx + '_' + sy} p={[sx * (pw / 2 - 0.03), m.yc + sy * m.h / 2 * 0.72 * (m.h > 0.3 ? 1 : 0), zf + 0.027]} s={[0.025, 0.025, 0.008]} c={KP1.nhomToi} cast={false} />))}
        </group>
      ))}
      {/* 1. lưới thông gió đỉnh */}
      {[0, 1, 2, 3, 4].map((k) => <B key={k} p={[cx, placed[0].y0 + 0.05 + k * 0.04, zf + 0.03]} s={[pw - 0.2, 0.016, 0.008]} c={KP1.giaToi} cast={false} />)}
      {/* 2. màn hình xanh lá sáng + đồng hồ + núm */}
      <B p={[-0.14, placed[1].yc, zf + 0.03]} s={[0.56, 0.4, 0.02]} c={KP1.giaToi} />
      <B p={[-0.14, placed[1].yc, zf + 0.042]} s={[0.5, 0.34, 0.01]} c={KP1.manSang} cast={false} />
      {[0.7, 0.5, 0.58].map((w, i) => <B key={i} p={[-0.14 - 0.25 + 0.04 + w * 0.25, placed[1].yc + 0.1 - i * 0.07, zf + 0.05]} s={[w * 0.5, 0.025, 0.006]} c={KP1.giaToi} cast={false} />)}
      <group position={[0.31, placed[1].yc + 0.08, zf + 0.04]} rotation={[Math.PI / 2, 0, 0]}>
        <FacetLathe profile={[[0, 0], [0.11, 0], [0.11, 0.02], [0, 0.02]]} sides={14} color={KP1.nhomToi} contact={false} />
        <FacetLathe profile={[[0, 0.02], [0.088, 0.02], [0.088, 0.03], [0, 0.03]]} sides={14} color={KP1.mat} contact={false} />
      </group>
      <B p={[0.31, placed[1].yc + 0.1, zf + 0.078]} s={[0.012, 0.075, 0.006]} c={KP1.doMuc} r={[0, 0, -0.7]} cast={false} />
      <group position={[0.31, placed[1].yc - 0.13, zf + 0.04]} rotation={[Math.PI / 2, 0, 0]}>
        <FacetLathe profile={[[0, 0], [0.04, 0], [0.04, 0.03], [0, 0.03]]} sides={8} color={KP1.nhomToi} contact={false} />
      </group>
      {/* 3. màn dao động nền tối với sóng xanh + đèn nút */}
      <B p={[-0.12, placed[2].yc, zf + 0.03]} s={[0.5, 0.36, 0.02]} c={KP1.giaToi} />
      <B p={[-0.12, placed[2].yc, zf + 0.042]} s={[0.44, 0.3, 0.01]} c={KP1.manHinh} cast={false} />
      {([[-0.2, 0.0], [-0.14, 0.09], [-0.08, -0.07], [-0.02, 0.08], [0.04, -0.06], [0.1, 0.05], [0.16, -0.02]] as [number, number][]).map((q, i, a) => {
        if (!i) return null; const p0 = a[i - 1], dx = q[0] - p0[0], dy = q[1] - p0[1];
        return <B key={i} p={[-0.12 + (q[0] + p0[0]) / 2, placed[2].yc + (q[1] + p0[1]) / 2, zf + 0.05]} s={[Math.hypot(dx, dy) + 0.01, 0.014, 0.006]} c={KP1.soNang} r={[0, 0, Math.atan2(dy, dx)]} cast={false} />;
      })}
      {[['#d9453a', 0], ['#59c26a', 1], ['#d9a63a', 2], ['#59c26a', 3]].map(([c, k]) => <B key={String(k)} p={[0.26 + (Number(k) % 2) * 0.08, placed[2].yc + 0.1 - Math.floor(Number(k) / 2) * 0.08, zf + 0.04]} s={[0.035, 0.035, 0.014]} c={String(c)} cast={false} />)}
      {/* 4. hàng núm + đèn nút */}
      {[-0.34, -0.14, 0.06, 0.26].map((x, i) => (
        <group key={i} position={[x + (r() - 0.5) * 0.03, placed[3].yc + 0.07, zf + 0.04]} rotation={[Math.PI / 2, 0, 0]}>
          <FacetLathe profile={[[0, 0], [0.055, 0], [0.055, 0.03], [0.04, 0.045], [0, 0.045]]} sides={8} color={i % 2 ? KP1.nhomToi : KP1.giaToi} contact={false} />
        </group>
      ))}
      {[-0.34, -0.2, -0.06, 0.08, 0.22, 0.36].map((x, i) => <B key={i} p={[x, placed[3].yc - 0.12, zf + 0.04]} s={[0.04, 0.04, 0.014]} c={['#d9453a', '#59c26a', '#d9a63a', '#59c26a', '#59c26a', '#d9453a'][i]} cast={false} />)}
      {/* 5. ba thanh trượt ở độ cao lệch nhau */}
      {[-0.28, -0.04, 0.2].map((x, i) => (
        <group key={i}>
          <B p={[x, placed[4].yc, zf + 0.03]} s={[0.025, 0.28, 0.01]} c={KP1.giaToi} cast={false} />
          <B p={[x, placed[4].yc - 0.1 + [0.05, 0.16, 0.1][i], zf + 0.045]} s={[0.09, 0.045, 0.026]} c={i === 1 ? KP1.doMuc : KP1.nhom} />
        </group>
      ))}
      <B p={[0.38, placed[4].yc + 0.08, zf + 0.04]} s={[0.12, 0.05, 0.012]} c={KP1.giaToi} cast={false} />
      <B p={[0.38, placed[4].yc + 0.08, zf + 0.048]} s={[0.07, 0.014, 0.006]} c={KP1.soNang} cast={false} />
      {/* 6. ngăn cuối: ổ cắm */}
      <B p={[0.1, placed[5].yc, zf + 0.03]} s={[0.5, 0.06, 0.012]} c={KP1.giaToi} cast={false} />
      {/* dấu vết đời sống: ghi chú vàng bên hông và dây cáp thả xuống sàn */}
      <B p={[W / 2 + 0.004, 1.65, 0.05]} s={[0.006, 0.17, 0.17]} c={KP1.vang} r={[0.12, 0, 0]} cast={false} />
    </group>
  );
};

/** Đoạn thanh nằm trong mặt phẳng xy (a→b), dày t. */
const Seg: React.FC<{a: [number, number]; b: [number, number]; t: number; c: string; z?: number; cast?: boolean}> = ({a, b, t, c, z = 0, cast = true}) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
  return <B p={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z]} s={[L + t * 0.6, t, t]} r={[0, 0, Math.atan2(dy, dx)]} c={c} cast={cast} />;
};

/** BÀN KIM LOẠI LỚN. Gốc = giữa bàn trên sàn. Dài 2,1, sâu 0,8, cao 0,925. */
export const BanKimLoai: React.FC<{pos?: V3; rotY?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0, seed = 7}) => { // kho:ok kho có bàn gỗ đèn chụp xanh và bàn xám cổ máy vô tuyến, sai kiểu; chưa có bàn thí nghiệm kim loại thời nay
  const r = rnd(seed), MAT = '#a9b4bc', MEP = '#8896a0', CHAN = '#6f7c86', KHUNG = '#7d8993', KE = '#98a4ad', TOI = '#4f5b65';
  const lx = 0.98 + (r() - 0.5) * 0.01;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* mặt bàn xám nhạt, gờ dày bao quanh, gờ chắn thấp ở mép sau */}
      <B p={[0, 0.9, 0]} s={[2.1, 0.045, 0.8]} c={MAT} />
      <B p={[0, 0.884, 0.4]} s={[2.12, 0.075, 0.025]} c={MEP} />
      <B p={[0, 0.884, -0.4]} s={[2.12, 0.075, 0.025]} c={MEP} />
      <B p={[-1.055, 0.884, 0]} s={[0.025, 0.075, 0.8]} c={MEP} />
      <B p={[1.055, 0.884, 0]} s={[0.025, 0.075, 0.8]} c={MEP} />
      <B p={[0, 0.965, -0.375]} s={[2.1, 0.09, 0.03]} c={KE} />
      {/* bốn chân vuông, tấm đế cứng ở chân */}
      {[[-lx, 0.345], [lx, 0.345], [-lx, -0.345], [lx, -0.345]].map(([x, z], i) => (
        <group key={i}>
          <B p={[x, 0.435, z]} s={[0.065, 0.87, 0.065]} c={i % 2 ? CHAN : KHUNG} />
          <B p={[x, 0.01, z]} s={[0.11, 0.02, 0.11]} c={TOI} cast={false} />
        </group>
      ))}
      {/* khung đai dưới mặt: hai thanh dài, hai thanh ngắn */}
      <B p={[0, 0.82, 0.34]} s={[1.98, 0.08, 0.03]} c={KHUNG} />
      <B p={[0, 0.82, -0.34]} s={[1.98, 0.08, 0.03]} c={KHUNG} />
      <B p={[-lx, 0.82, 0]} s={[0.03, 0.08, 0.66]} c={KHUNG} cast={false} />
      <B p={[lx, 0.82, 0]} s={[0.03, 0.08, 0.66]} c={KHUNG} cast={false} />
      {/* kệ dưới: tấm kim loại, gờ trước, thanh giằng chéo ở hai đầu */}
      <B p={[0, 0.27, 0]} s={[1.98, 0.03, 0.68]} c={KE} />
      <B p={[0, 0.29, 0.335]} s={[1.98, 0.05, 0.018]} c={MEP} cast={false} />
      {/* ngăn kéo lệch phải: mặt ngăn, tay nắm, khe */}
      <B p={[0.42, 0.765, 0.352]} s={[0.78, 0.115, 0.022]} c="#9aa6af" />
      <B p={[0.42, 0.765, 0.366]} s={[0.26, 0.022, 0.014]} c={TOI} cast={false} />
      <B p={[0.42, 0.7, 0.352]} s={[0.8, 0.008, 0.024]} c={TOI} cast={false} />
      {/* ngăn kéo thứ hai nhỏ hơn, hé ra một khúc */}
      <B p={[-0.5, 0.765, 0.352 + 0.05]} s={[0.5, 0.115, 0.022]} c="#a2aeb7" />
      <B p={[-0.5, 0.765, 0.352 + 0.064]} s={[0.18, 0.022, 0.014]} c={TOI} cast={false} />
      {/* bu lông ở mép chân mặt */}
      {[[-0.92, 0.5], [0.3, 0.5], [0.92, 0.5]].map(([x], i) => <B key={i} p={[x, 0.926, 0.395]} s={[0.022, 0.006, 0.022]} c={TOI} cast={false} />)}
      {/* dấu vết đời sống: vệt hoá chất khô, cốc inox, cuộn dây, hộp dụng cụ, hộp bìa và lọ ở kệ dưới */}
      <B p={[-0.42, 0.9235, 0.08]} s={[0.32, 0.002, 0.2]} r={[0, 0.25, 0]} c="#8b9ca6" cast={false} />
      <FacetLathe profile={[[0.034, 0.9225], [0.04, 0.95], [0.043, 0.99]]} sides={10} color="#c8d0d6" pos={[0.8, 0, 0.1]} contact={false} tones={[0.92, 1.1]} />
      <B p={[0.8, 0.936, 0.1]} s={[0.07, 0.03, 0.07]} c="#3c4851" cast={false} />
      <FacetLathe profile={[[0.1, 0.9225], [0.108, 0.94], [0.1, 0.96], [0.04, 0.965]]} sides={12} color="#2f343b" pos={[-0.15, 0, -0.1]} contact={false} tones={[0.8, 1.0, 1.15]} />
      <B p={[0.15, 0.9575, -0.05]} s={[0.26, 0.06, 0.15]} r={[0, 0.2, 0]} c="#3d6f9a" />
      <B p={[0.15, 0.9955, -0.05]} s={[0.265, 0.014, 0.155]} r={[0, 0.2, 0]} c="#2c5578" cast={false} />
      <B p={[0.17, 0.978, 0.03]} s={[0.05, 0.02, 0.025]} r={[0, 0.2, 0]} c="#d8dde2" cast={false} />
      <B p={[-0.55, 0.42, 0.02]} s={[0.46, 0.27, 0.34]} r={[0, 0.12, 0]} c="#b58b5e" />
      <B p={[-0.55, 0.5565, 0.02]} s={[0.47, 0.012, 0.35]} r={[0, 0.12, 0]} c="#c79d6c" cast={false} />
      <FacetLathe profile={[[0.05, 0.285], [0.055, 0.3], [0.05, 0.33], [0.03, 0.345]]} sides={9} color="#b9ccd4" pos={[0.55, 0, -0.1]} contact={false} tones={[0.9, 1.05, 1.1]} />
      <B p={[0.03, 0.415, 0.08]} s={[0.3, 0.26, 0.2]} c="#6e7b86" />
    </group>
  );
};

/** KÍNH LÚP CÓ ĐÈN. Gốc = tâm đế trên mặt bàn. Cao 0,72; tay đòn hướng +x, mặt kính quay +z. */
export const KinhLupCoDen: React.FC<{pos?: V3; rotY?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0, seed = 11}) => { // kho:ok kho chưa có kính lúp đèn
  const r = rnd(seed), THAN = '#5f6b75', THAN_SANG = '#8995a0', DEN = '#2f373e', CAM = '#d9742c';
  const j0: [number, number] = [0, 0.4], j1: [number, number] = [0.42 + (r() - 0.5) * 0.02, 0.66], hx = 0.8, hy = 0.5;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* đế tròn nặng, hai bậc, đế cao su đen mỏng */}
      <FacetLathe profile={[[0.13, 0], [0.135, 0.014], [0.125, 0.034], [0.07, 0.046], [0.032, 0.06]]} sides={14} color={THAN} contact={false} tones={[0.78, 1.0, 1.12, 1.18]} />
      <FacetLathe profile={[[0.134, 0], [0.136, 0.008]]} sides={14} color={DEN} contact={false} tones={[0.9]} />
      {/* trụ đứng, chớm nghiêng, vòng khoá và núm vặn cam */}
      <B p={[0.004, 0.23, 0]} s={[0.034, 0.34, 0.034]} r={[0, 0, -0.01]} c={THAN_SANG} />
      <B p={[0, 0.1, 0]} s={[0.058, 0.04, 0.058]} c={DEN} cast={false} />
      <group position={[0, 0.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <FacetLathe profile={[[0.034, -0.03], [0.034, 0.03]]} sides={10} color={DEN} contact={false} tones={[0.9]} />
        <FacetLathe profile={[[0.02, 0.03], [0.02, 0.055], [0.014, 0.065]]} sides={8} color={CAM} contact={false} tones={[1.0, 1.1]} />
      </group>
      {/* đốt tay đòn thứ nhất lên khuỷu */}
      <Seg a={j0} b={j1} t={0.028} c={THAN_SANG} z={0} />
      <Seg a={[j0[0] + 0.0, j0[1] + 0.012]} b={[j1[0], j1[1] + 0.012]} t={0.012} c={DEN} z={0.018} />
      <group position={[j1[0], j1[1], 0]} rotation={[Math.PI / 2, 0, 0]}>
        <FacetLathe profile={[[0.03, -0.028], [0.03, 0.028]]} sides={10} color={DEN} contact={false} tones={[0.9]} />
      </group>
      {/* đốt thứ hai xuống đầu đèn */}
      <Seg a={j1} b={[hx - 0.02, hy + 0.1]} t={0.026} c={THAN_SANG} z={0} />
      {/* càng đỡ đầu: hai chạc */}
      <B p={[hx - 0.17, hy + 0.04, 0]} s={[0.014, 0.17, 0.014]} r={[0, 0, 0.2]} c={THAN} cast={false} />
      <B p={[hx + 0.01, hy + 0.14, 0]} s={[0.2, 0.02, 0.02]} c={THAN} cast={false} />
      {/* đầu: vỏ tròn, vòng đèn sáng, mặt kính (mỗi lớp cao hơn lớp dưới để không đè nhau) */}
      <group position={[hx, hy, 0]} rotation={[Math.PI / 2 + 0.16, 0, 0]}>
        <FacetLathe profile={[[0.175, -0.012], [0.178, 0.0], [0.178, 0.04]]} sides={18} color={THAN} contact={false} tones={[0.85, 1.0, 1.1]} />
        <FacetLathe profile={[[0.166, 0.0], [0.166, 0.048]]} sides={18} color={DEN} contact={false} tones={[0.9]} />
        <FacetLathe profile={[[0.15, 0.0], [0.15, 0.056]]} sides={18} color="#eef6ff" contact={false} tones={[1.12]} />
        <FacetLathe profile={[[0.125, 0.0], [0.125, 0.064]]} sides={18} color="#b7d6e8" contact={false} tones={[1.0]} />
      </group>
      {/* vệt phản chiếu trên kính: hai thanh chéo mỏng */}
      <B p={[hx - 0.03, hy + 0.045, 0.0]} s={[0.012, 0.09, 0.006]} r={[0.16, 0, 0.55]} c="#f4fbff" cast={false} />
      <B p={[hx + 0.01, hy - 0.0, 0.0]} s={[0.008, 0.05, 0.006]} r={[0.16, 0, 0.55]} c="#f4fbff" cast={false} />
      {/* dấu vết đời sống: dây điện đi ra từ mép đế, lượn trên bàn; nhãn dán trên đế */}
      {[[0.125, 0.014, 0.0], [0.19, 0.012, 0.07], [0.27, 0.012, 0.1], [0.36, 0.012, 0.2], [0.46, 0.012, 0.22]].map(([x, y, z], i, arr) => {
        if (!i) return null;
        const [x0, y0, z0] = arr[i - 1], L = Math.hypot(x - x0, y - y0, z - z0);
        return <B key={i} p={[(x + x0) / 2, (y + y0) / 2, (z + z0) / 2]} s={[0.014, 0.014, L + 0.012]} r={[0, Math.atan2(x - x0, z - z0), 0]} c="#232a30" cast={false} />;
      })}
      <B p={[-0.07, 0.0345, 0.09]} s={[0.04, 0.003, 0.02]} r={[0, 0.5, 0]} c="#d8d3c2" cast={false} />
    </group>
  );
};

/** LINH KIỆN ĐIỆN TỬ VÀ BÌNH THUỶ TINH. Gốc = giữa khay trên mặt bàn. Khay rộng 1,0, sâu 0,5. */
export const LinhKienBinh: React.FC<{pos?: V3; rotY?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0, seed = 13}) => { // kho:ok kho chưa có linh kiện điện tử, bình thuỷ tinh
  const r = rnd(seed), KHAY = '#8f9ba5', GAN = '#74808a', XANH = '#3f7f66', XANH_TOI = '#2f6350', VANG = '#caa24c', KINH = '#c7dde6';
  const chips: [number, number, number, number][] = [[-0.07, -0.04, 0.075, 0.075], [0.04, 0.04, 0.06, 0.05], [0.09, -0.06, 0.04, 0.04]];
  const caps = [[-0.13, 0.07, '#2f6fb0'], [-0.095, 0.085, '#d9742c'], [0.12, 0.075, '#2f6fb0']] as [number, number, string][];
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* khay kim loại nông có gờ */}
      <B p={[0, 0.012, 0]} s={[1.0, 0.024, 0.5]} c={KHAY} />
      <B p={[0, 0.03, 0.245]} s={[1.0, 0.025, 0.012]} c={GAN} cast={false} />
      <B p={[0, 0.03, -0.245]} s={[1.0, 0.025, 0.012]} c={GAN} cast={false} />
      <B p={[-0.494, 0.03, 0]} s={[0.012, 0.025, 0.5]} c={GAN} cast={false} />
      <B p={[0.494, 0.03, 0]} s={[0.012, 0.025, 0.5]} c={GAN} cast={false} />
      {/* bo mạch xanh nghiêng nhẹ trên khay: viền đậm, đường mạch, chip, tụ, hàng chân vàng */}
      <group position={[-0.24, 0.03, 0.02]} rotation={[0, 0.22, 0]} scale={[1.1, 1.4, 1.1]}>
        <B p={[0, 0.008, 0]} s={[0.4, 0.016, 0.28]} c={XANH_TOI} />
        <B p={[0, 0.0175, 0]} s={[0.38, 0.004, 0.26]} c={XANH} cast={false} />
        {[-0.08, 0.0, 0.07].map((z, i) => <B key={i} p={[0.0 + (i - 1) * 0.04, 0.0205, z]} s={[0.26 - i * 0.04, 0.0025, 0.007]} c="#5fa585" cast={false} />)}
        {chips.map(([x, z, w, d], i) => (
          <group key={i} position={[x + 0.02 * (r() - 0.5), 0.0195, z]}>
            <B p={[0, 0.0075, 0]} s={[w, 0.015, d]} c="#2b3139" />
            {[-1, 1].map((s) => <B key={s} p={[0, 0.002, (d / 2 + 0.004) * s]} s={[w * 0.9, 0.004, 0.008]} c="#aeb6bc" cast={false} />)}
            <B p={[-w / 2 + 0.01, 0.0158, -d / 2 + 0.01]} s={[0.008, 0.001, 0.008]} c="#d5dadd" cast={false} />
          </group>
        ))}
        {caps.map(([x, z, c], i) => <FacetLathe key={i} profile={[[0.014, 0.0195], [0.015, 0.035], [0.013, 0.048]]} sides={8} color={c} pos={[x, 0, z - 0.1]} contact={false} tones={[0.9, 1.1]} />)}
        {[0.17, 0.0, -0.17].map((x, i) => <B key={i} p={[x, 0.021, -0.115]} s={[0.07, 0.014, 0.014]} c="#2b3139" cast={false} />)}
        {Array.from({length: 7}, (_, i) => <B key={i} p={[-0.12 + i * 0.04, 0.0195, 0.12]} s={[0.014, 0.003, 0.02]} c={VANG} cast={false} />)}
      </group>
      {/* linh kiện rời nằm lỏng trên khay: điện trở be, cuộn chân, một con chip lật */}
      {[[0.04, -0.13, 0.4], [0.1, -0.11, -0.3], [0.07, -0.17, 0.9]].map(([x, z, a], i) => <B key={i} p={[x, 0.028, z]} s={[0.05, 0.01, 0.014]} r={[0, a, 0]} c={i % 2 ? '#d1b890' : '#c9a37c'} cast={false} />)}
      <B p={[0.13, 0.034, -0.15]} s={[0.05, 0.014, 0.05]} r={[0, 0.5, 0]} c="#2b3139" cast={false} />
      {/* bình tam giác: phần dịch xanh ngọc, cổ trong, miệng loe, vạch đo */}
      <group position={[0.14, 0.024, 0.07]}>
        <FacetLathe profile={[[0.06, 0], [0.065, 0.012], [0.05, 0.085], [0.028, 0.125]]} sides={11} color="#6cbfae" contact={false} tones={[0.84, 0.98, 1.1]} />
        <FacetLathe profile={[[0.028, 0.125], [0.02, 0.17], [0.021, 0.2], [0.03, 0.208]]} sides={11} color={KINH} contact={false} tones={[1.0, 1.08, 1.14]} />
        <B p={[0.0, 0.215, 0.0]} s={[0.052, 0.012, 0.052]} c="#d6e6ec" cast={false} />
        {[0.04, 0.065, 0.09].map((y, i) => <B key={i} p={[0.048 - i * 0.01, y + 0.012, 0.045 - i * 0.004]} s={[0.014, 0.003, 0.002]} r={[0, 0.7, 0]} c="#46736a" cast={false} />)}
      </group>
      {/* lọ nút bần: dịch hổ phách, nắp bần, nhãn giấy */}
      <group position={[0.34, 0.024, -0.08]}>
        <FacetLathe profile={[[0.045, 0], [0.05, 0.01], [0.05, 0.1], [0.04, 0.12]]} sides={10} color="#d9923e" contact={false} tones={[0.86, 1.0, 1.1]} />
        <FacetLathe profile={[[0.03, 0.12], [0.03, 0.145], [0.033, 0.15]]} sides={8} color={KINH} contact={false} tones={[1.0, 1.1]} />
        <FacetLathe profile={[[0.026, 0.15], [0.034, 0.17], [0.03, 0.18]]} sides={8} color="#b58b5e" contact={false} tones={[0.9, 1.1]} />
        <B p={[0.006, 0.065, 0.048]} s={[0.055, 0.05, 0.004]} r={[0, 0.1, 0]} c="#efe6cf" cast={false} />
        <B p={[0.006, 0.075, 0.051]} s={[0.035, 0.006, 0.002]} r={[0, 0.1, 0]} c="#6a5a46" cast={false} />
      </group>
      {/* giá ba ống nghiệm nghiêng nhẹ, dịch ba màu, một ống cạn */}
      <group position={[0.37, 0.024, 0.17]} rotation={[0, -0.15, 0]}>
        <B p={[0, 0.066, 0]} s={[0.2, 0.012, 0.06]} c="#b58b5e" />
        <B p={[0, 0.0, 0]} s={[0.22, 0.012, 0.07]} c="#9c774f" cast={false} />
        {[-0.065, 0, 0.065].map((x, i) => (
          <group key={i} position={[x, 0, 0]}>
            <FacetLathe profile={[[0.016, 0.006], [0.017, 0.045 + i * 0.012], [0.017, 0.062]]} sides={8} color={['#e0b94a', '#cf6f6f', '#6cbfae'][i]} contact={false} tones={[0.9, 1.08]} />
            <FacetLathe profile={[[0.017, 0.062], [0.018, 0.12], [0.02, 0.125]]} sides={8} color={KINH} contact={false} tones={[1.0, 1.12]} />
          </group>
        ))}
      </group>
      {/* dấu vết đời sống: vệt dịch tràn khô cạnh bình, một mẩu băng dán vàng trên mép khay */}
      <B p={[0.2, 0.0265, 0.13]} s={[0.1, 0.002, 0.05]} r={[0, 0.4, 0]} c="#6cbfae" cast={false} />
      <B p={[-0.42, 0.0435, 0.246]} s={[0.12, 0.003, 0.014]} r={[0, 0.0, 0]} c={VANG} cast={false} />
    </group>
  );
};
const PI = Math.PI;

/** BỆ TRÒN MÁY THỜI GIAN. Bệ bán kính 1,5, cao 0,26; vòng cổng đứng tâm y 1,55 bán kính 1,2. */
export const BeThoiGian: React.FC<{pos?: V3; rotY?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0, seed = 7}) => { // kho:ok kho chưa có bệ máy tròn, vòng cổng; kho chỉ có bàn máy vô tuyến cũ
  const r = rnd(seed), THEP = '#8d98a0', THEP_TOI = '#5d6770', THEP_SANG = '#b7c1c7', VANG = '#e2b43a', VANG_TOI = '#a97f1e', DEN = '#2f353b';
  const n = 30, ring = 16, RR = 1.2, CY = 1.58, ZR = -0.72;
  const gach = Array.from({length: n}, (_, i) => {
    const a = (i / n) * PI * 2 + (r() - 0.5) * 0.05, w = 0.2 + (r() - 0.5) * 0.04;
    return {a, w, vang: i % 2 === 0};
  });
  const seg = Array.from({length: ring}, (_, i) => ({th: (i / ring) * PI * 2 + (r() - 0.5) * 0.03, w: 0.4 + (r() - 0.5) * 0.04, tone: i % 3 === 0 ? THEP_TOI : i % 2 ? THEP : THEP_SANG}));
  const den = [[0.9, 1.15], [-1.0, 1.0], [0.1, 1.42]];
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* bệ ba bậc: viền tối, bậc thép, mặt sáng */}
      <FacetLathe profile={[[1.5, 0], [1.5, 0.1], [1.43, 0.14]]} sides={30} color={THEP_TOI} contact={false} tones={[0.9, 1.0]} />
      <FacetLathe profile={[[1.43, 0.14], [1.43, 0.145]]} sides={30} color={VANG} contact={false} tones={[1.0]} />
      <FacetLathe profile={[[1.3, 0.14], [1.3, 0.2], [1.24, 0.23]]} sides={30} color={THEP} contact={false} tones={[0.9, 1.1]} />
      <FacetLathe profile={[[1.12, 0.23], [1.12, 0.245]]} sides={30} color="#c9dee6" contact={false} tones={[1.0]} />
      <FacetLathe profile={[[0.8, 0.245], [0.8, 0.254]]} sides={26} color="#e4f0f2" contact={false} tones={[1.0]} />
      <FacetLathe profile={[[0.42, 0.254], [0.42, 0.262]]} sides={20} color={VANG} contact={false} tones={[1.0]} />
      {/* vạch vàng đen chạy quanh mép bệ, độ rộng lệch nhau */}
      {gach.map((g, i) => (
        <B key={i} p={[Math.cos(g.a) * 1.505, 0.05, -Math.sin(g.a) * 1.505]} s={[0.035, 0.085, g.w]} r={[0, g.a, 0]} c={g.vang ? VANG : DEN} cast={false} />
      ))}
      {/* hai khối đỡ vòng cổng */}
      {[-1, 1].map((sg) => (
        <group key={sg}>
          <B p={[sg * 0.95, 0.5, ZR]} s={[0.42, 0.5, 0.36]} c={THEP_TOI} />
          <B p={[sg * 0.95, 0.76, ZR + 0.19]} s={[0.3, 0.05, 0.02]} c={VANG} cast={false} />
        </group>
      ))}
      {/* vòng cổng đứng: các đoạn thép, mặt trước có đinh vàng */}
      {seg.map((s, i) => (
        <group key={i}>
          <B p={[Math.cos(s.th) * RR, CY + Math.sin(s.th) * RR, ZR]} s={[0.22, s.w, 0.3]} r={[0, 0, s.th]} c={s.tone} />
          <B p={[Math.cos(s.th) * RR, CY + Math.sin(s.th) * RR, ZR + 0.155]} s={[0.07, 0.07, 0.015]} r={[0, 0, s.th]} c={VANG} cast={false} />
        </group>
      ))}
      <B p={[0, CY + RR + 0.14, ZR]} s={[0.26, 0.1, 0.34]} c={VANG_TOI} />
      {/* mặt phép trong vòng: đĩa nhạt và vài cung xanh lá */}
      <group position={[0, CY, ZR - 0.02]} rotation={[PI / 2, 0, 0]}>
        <FacetLathe profile={[[1.06, 0], [1.06, 0.02]]} sides={28} soft={0} color="#b9dcd3" contact={false} tones={[1.0]} />
      </group>
      {[[0.1, 1.1, 0.78], [3.2, 1.0, 0.5], [4.7, 0.9, 0.34]].map(([a0, len, rad], i) => (
        Array.from({length: 4}, (_, k) => {
          const a = a0 + (k / 4) * len;
          return <B key={`${i}-${k}`} p={[Math.cos(a) * rad, CY + Math.sin(a) * rad, ZR + 0.012 + i * 0.004]} s={[0.1, 0.035, 0.012]} r={[0, 0, a + PI / 2]} c={i === 0 ? '#4fa879' : '#7dc79c'} cast={false} />;
        })
      ))}
      {/* ba trụ đèn báo quanh bệ */}
      {den.map(([x, z], i) => (
        <group key={i} position={[x, 0.245, z]}>
          <FacetLathe profile={[[0.06, 0], [0.05, 0.18], [0.04, 0.22]]} sides={8} color={THEP_TOI} contact={false} tones={[0.9, 1.0]} />
          <FacetLathe profile={[[0.05, 0.22], [0.05, 0.27], [0.025, 0.31]]} sides={8} color={i === 1 ? '#d8472f' : VANG} contact={false} tones={[1.0, 1.1]} />
        </group>
      ))}
      {/* dấu vết đời sống: dây cáp đen từ bệ ra sàn và hộp đồ nghề đỏ để quên */}
      {[[1.5, 0.12, 0.2], [1.75, 0.01, 0.45], [2.05, 0.01, 0.6], [2.3, 0.01, 0.95]].map(([x, y, z], i, arr) => {
        if (!i) return null;
        const [x0, y0, z0] = arr[i - 1], L = Math.hypot(x - x0, z - z0);
        return <B key={i} p={[(x + x0) / 2, (y + y0) / 2 + 0.02, (z + z0) / 2]} s={[L + 0.02, 0.035, 0.035]} r={[0, -Math.atan2(z - z0, x - x0), 0]} c={DEN} cast={false} />;
      })}
      <B p={[-1.85, 0.07, 0.75]} s={[0.34, 0.14, 0.2]} r={[0, 0.35, 0]} c="#b8392b" />
      <B p={[-1.85, 0.155, 0.75]} s={[0.34, 0.03, 0.05]} r={[0, 0.35, 0]} c={THEP_SANG} cast={false} />
    </group>
  );
};

/** QUYỀN TRƯỢNG TOẢ SÁNG TRÊN GIÁ. Giá hai chân dài 1,5 cao 0,9; trượng nằm ngang, đầu vuốt bên trái, ngọc xanh lá. */
export const QuyenTruong: React.FC<{pos?: V3; rotY?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0, seed = 11}) => { // kho:ok kho chưa có giá trưng bày hay quyền trượng
  const r = rnd(seed), GO = '#6a4a31', GO_TOI = '#4b3322', THEP = '#58636b', VANG = '#d6a93a', XANH = '#7ff0a8', XANH_TOI = '#2fbf72', DEN = '#2b3136';
  const SY = 0.92;
  const dai = (0.82 + (r() - 0.5) * 0.04);
  const band = [-0.55, -0.2, 0.3, 0.62, 0.78].map((y) => y + (r() - 0.5) * 0.03);
  const gem = (s: number, c: string, extra: object = {}) => (
    <mesh position={[0, 0, 0]} scale={[0.1 * s, 0.16 * s, 0.1 * s]} castShadow {...extra}><octahedronGeometry args={[1]} /><meshLambertMaterial color={c} emissive={c} emissiveIntensity={0.9} flatShading /></mesh>
  );
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* tấm thảm mỏng dưới giá */}
      <B p={[0, 0.012, 0]} s={[1.75, 0.025, 0.85]} c="#3c444a" cast={false} />
      {/* hai khung chân chữ A, một chân ngắn lệch, thanh ngang gỗ sẫm */}
      {[-0.62, 0.64].map((x, k) => (
        <group key={k}>
          {[-0.2, 0.2].map((z, j) => (
            <B key={j} p={[x, 0.46, z * 0.9]} s={[0.055, 0.92 + (k === 1 && j === 0 ? -0.02 : 0), 0.055]} r={[0, 0, 0]} c={j ? GO : GO_TOI} />
          ))}
          <B p={[x, 0.32, 0]} s={[0.04, 0.035, 0.44]} c={GO_TOI} cast={false} />
          <B p={[x, 0.87, 0]} s={[0.075, 0.05, 0.5]} c={GO} />
          {/* hai má giữ trượng, bọc đồng */}
          <B p={[x, 0.93, 0.15]} s={[0.07, 0.11, 0.035]} c={THEP} />
          <B p={[x, 0.93, -0.15]} s={[0.07, 0.11, 0.035]} c={THEP} />
          <B p={[x, 0.995, 0.15]} s={[0.075, 0.015, 0.04]} c={VANG} cast={false} />
        </group>
      ))}
      {/* thanh giằng dọc giữa hai khung */}
      <B p={[0, 0.2, 0.02]} s={[1.28, 0.04, 0.04]} c={GO_TOI} cast={false} />
      {/* thân trượng nằm ngang: đầu +y của hệ xoay hướng sang trái */}
      <group position={[0, SY + 0.06, 0]} rotation={[0, 0, PI / 2]}>
        <FacetLathe profile={[[0.03, -0.88], [0.038, -0.5], [0.032, 0.2], [0.042, 0.85]]} sides={8} color={DEN} contact={false} tones={[0.95, 1.0, 1.05]} />
        {band.map((y, i) => (
          <FacetLathe key={i} profile={[[0.05, y], [0.05, y + (i === 2 ? 0.07 : 0.04)]]} sides={8} color={i % 2 ? VANG : '#9aa4aa'} contact={false} tones={[1.0]} />
        ))}
        {/* đầu vuốt: bốn vuốt cong ôm ngọc, chân đầu loe */}
        <FacetLathe profile={[[0.042, 0.85], [0.075, 0.9], [0.065, 0.95]]} sides={8} color={VANG} contact={false} tones={[1.0, 1.1]} />
        {[0, 1, 2, 3].map((k) => (
          <group key={k} rotation={[0, (k * PI) / 2 + 0.3, 0]}>
            <B p={[0.075, 1.0, 0]} s={[0.022, 0.16, 0.03]} r={[0, 0, -0.35]} c={k % 2 ? VANG : '#ba9030'} />
            <B p={[0.09, 1.1, 0]} s={[0.02, 0.1, 0.028]} r={[0, 0, 0.5]} c={VANG} cast={false} />
          </group>
        ))}
        <group position={[0, 1.02, 0]}>
          {gem(1, XANH)}
          {/* quầng: hai lớp vỏ trong mờ, mỗi lớp một sắc phẳng */}
          <mesh scale={[0.13, 0.2, 0.13]}><octahedronGeometry args={[1]} /><meshBasicMaterial color={XANH} transparent opacity={0.22} depthWrite={false} /></mesh>
          <mesh scale={[0.2, 0.3, 0.2]}><octahedronGeometry args={[1]} /><meshBasicMaterial color={XANH_TOI} transparent opacity={0.12} depthWrite={false} /></mesh>
        </group>
        {/* mảnh sáng bay quanh ngọc */}
        {[[0.18, 1.18, 0.05], [-0.15, 1.28, -0.08], [0.1, 1.38, 0.12]].map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]} scale={[0.02, 0.035, 0.02]} rotation={[0, 0, r()]}><octahedronGeometry args={[1]} /><meshBasicMaterial color={XANH} /></mesh>
        ))}
        {/* gót trượng: mũi nhọn thép */}
        <FacetLathe profile={[[0.034, -0.88], [0.028, -0.93], [0.006, -1.0]]} sides={8} color={THEP} contact={false} tones={[1.0, 1.05]} />
      </group>
      {/* dấu vết đời sống: thẻ giấy buộc dây vào thân trượng và cuộn cáp dưới sàn */}
      <B p={[0.28, 0.9, 0.0]} s={[0.006, 0.07, 0.006]} c="#d8d0b8" cast={false} />
      <B p={[0.28, 0.835, 0.012]} s={[0.075, 0.1, 0.006]} r={[0.1, 0.2, 0.08]} c="#efe8d2" cast={false} />
      <B p={[0.28, 0.855, 0.017]} s={[0.05, 0.012, 0.004]} r={[0.1, 0.2, 0.08]} c="#b8392b" cast={false} />
      {[0, 1, 2].map((i) => (
        <FacetLathe key={i} profile={[[0.2 - i * 0.045, 0.03 + i * 0.018], [0.2 - i * 0.045, 0.045 + i * 0.018]]} sides={14} color={i % 2 ? '#2b3136' : '#383f45'} pos={[0.55, 0, 0.5]} contact={false} tones={[1.0]} />
      ))}
      <B p={[0.78, 0.02, 0.45]} s={[0.4, 0.03, 0.03]} r={[0, 0.4, 0]} c="#2b3136" cast={false} />
    </group>
  );
};

/** BÀN MỔ VÀ ĐÈN MỔ TRẦN. Bàn dài 1,9 cao 0,95 trên trụ; đèn mổ treo từ tấm trần ở y 2,5, đầu đèn cao 1,76. */
export const BanMo: React.FC<{pos?: V3; rotY?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0, seed = 9}) => { // kho:ok kho chưa có bàn mổ, đèn mổ; kho chỉ có giường bệnh gỗ và bàn làm việc
  const r = rnd(seed), THEP = '#aeb9bf', THEP_TOI = '#6c7880', THEP_SANG = '#d2dade', DEM = '#79b0ae', VAI = '#7fb89a', VAI_TOI = '#5f9a7c';
  const TY = 0.9;
  const tilt = [0.2 + (r() - 0.5) * 0.04, -0.16], cf = Math.cos(tilt[1]), sf = Math.sin(tilt[1]);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* đế tròn, trụ nâng có bầu xếp nếp */}
      <FacetLathe profile={[[0.46, 0], [0.46, 0.035], [0.38, 0.08], [0.18, 0.12]]} sides={12} color={THEP_TOI} tones={[0.85, 1.0, 1.1]} />
      <FacetLathe profile={[[0.12, 0.12], [0.12, 0.2], [0.15, 0.24], [0.12, 0.28], [0.15, 0.32], [0.12, 0.36], [0.15, 0.4], [0.11, 0.44]]} sides={8} color={THEP} contact={false} tones={[0.9, 1.0, 0.92, 1.0, 0.92, 1.0, 0.95]} />
      <FacetLathe profile={[[0.085, 0.44], [0.085, TY - 0.1]]} sides={8} color={THEP_SANG} contact={false} tones={[1.0]} />
      {/* khớp nâng dưới mặt bàn */}
      <B p={[0, TY - 0.08, 0]} s={[0.5, 0.08, 0.3]} c={THEP_TOI} />
      {/* ba đoạn mặt bàn: đầu nâng cao, giữa phẳng, chân hạ thấp */}
      <B p={[0, TY, 0]} s={[0.78, 0.06, 0.56]} c={THEP} />
      <B p={[-0.39 - 0.25 * Math.cos(tilt[0]) + 0.0, TY + 0.25 * Math.sin(tilt[0]) + 0.0, 0]} s={[0.52, 0.06, 0.52]} r={[0, 0, -tilt[0]]} c={THEP_SANG} />
      <B p={[0.39 + 0.35 * cf, TY + 0.35 * sf, 0]} s={[0.7, 0.06, 0.52]} r={[0, 0, tilt[1]]} c={THEP} />
      {/* nệm xanh ngọc phủ ba đoạn */}
      <B p={[0, TY + 0.045, 0]} s={[0.74, 0.03, 0.5]} c={DEM} cast={false} />
      <B p={[-0.39 - 0.25 * Math.cos(tilt[0]), TY + 0.25 * Math.sin(tilt[0]) + 0.045, 0]} s={[0.48, 0.03, 0.47]} r={[0, 0, -tilt[0]]} c="#8cc0be" cast={false} />
      <B p={[0.39 + 0.35 * cf - 0.045 * sf, TY + 0.35 * sf + 0.045 * cf, 0]} s={[0.66, 0.03, 0.47]} r={[0, 0, tilt[1]]} c={DEM} cast={false} />
      {/* thanh ray hai bên và chốt */}
      {[-1, 1].map((sg) => (
        <group key={sg}>
          <B p={[0.0, TY - 0.03, sg * 0.3]} s={[1.1, 0.025, 0.022]} c={THEP_SANG} cast={false} />
          {[-0.4, 0.1, 0.45].map((x, i) => <B key={i} p={[x + (r() - 0.5) * 0.04, TY - 0.015, sg * 0.285]} s={[0.025, 0.05, 0.03]} c={THEP_TOI} cast={false} />)}
        </group>
      ))}
      {/* tấm vải xanh vắt qua đoạn chân, rủ một bên */}
      <B p={[0.39 + 0.45 * cf - 0.08 * sf, TY + 0.45 * sf + 0.08 * cf, 0]} s={[0.4, 0.014, 0.52]} r={[0, 0, tilt[1]]} c={VAI} cast={false} />
      <B p={[0.39 + 0.45 * cf, TY + 0.45 * sf - 0.1, 0.268]} s={[0.4, 0.22, 0.014]} r={[0.04, 0, tilt[1]]} c={VAI_TOI} cast={false} />
      {/* XE KHAY DỤNG CỤ cạnh bàn: trụ nhỏ, mặt khay có dụng cụ */}
      <group position={[1.35, 0, 0.5]} rotation={[0, -0.25, 0]}>
        <FacetLathe profile={[[0.2, 0], [0.2, 0.03], [0.1, 0.06]]} sides={8} color={THEP_TOI} tones={[0.85, 1.0]} />
        <FacetLathe profile={[[0.03, 0.06], [0.03, 0.8]]} sides={6} color={THEP} contact={false} tones={[1.0]} />
        <B p={[0, 0.82, 0]} s={[0.56, 0.03, 0.38]} c={THEP_SANG} />
        <B p={[0, 0.845, 0.185]} s={[0.56, 0.03, 0.012]} c={THEP} cast={false} />
        <B p={[-0.06, 0.848, 0.02]} s={[0.2, 0.012, 0.04]} r={[0, 0.2, 0]} c="#8b979e" cast={false} />
        <B p={[0.12, 0.848, -0.06]} s={[0.14, 0.012, 0.025]} r={[0, -0.4, 0]} c="#8b979e" cast={false} />
        <B p={[0.15, 0.86, 0.08]} s={[0.09, 0.03, 0.07]} r={[0, 0.3, 0]} c="#c9d5d8" cast={false} />
      </group>
      {/* ĐÈN MỔ: tấm trần, cột, hai tay gập, đầu đèn có vòng thấu kính và tay cầm */}
      <B p={[-0.15, 2.5, 0]} s={[0.46, 0.07, 0.46]} c="#cfd7da" />
      <FacetLathe profile={[[0.05, 2.04], [0.05, 2.46]]} sides={8} color={THEP_SANG} pos={[-0.15, 0, 0]} contact={false} tones={[1.0]} />
      <FacetLathe profile={[[0.08, 1.94], [0.08, 2.06], [0.05, 2.08]]} sides={8} color={THEP_TOI} pos={[-0.15, 0, 0]} contact={false} tones={[0.9, 1.05]} />
      <B p={[0.25, 2.02, 0]} s={[0.85, 0.06, 0.07]} r={[0, 0, 0.02]} c={THEP} />
      <FacetLathe profile={[[0.07, 1.95], [0.07, 2.09], [0.05, 2.11]]} sides={8} color={THEP_TOI} pos={[0.62, 0, 0]} contact={false} tones={[0.9, 1.05]} />
      <B p={[0.62, 1.88, 0]} s={[0.055, 0.22, 0.055]} r={[0, 0, 0.1]} c={THEP_SANG} />
      <group position={[0.66, 1.76, 0]} rotation={[0, 0, 0.1]}>
        <FacetLathe profile={[[0.5, 0], [0.5, 0.05], [0.44, 0.11], [0.26, 0.17], [0.1, 0.19]]} sides={20} color="#e7edee" contact={false} tones={[0.9, 1.0, 1.1, 1.18]} />
        <FacetLathe profile={[[0.49, -0.005], [0.49, 0.0]]} sides={20} color={THEP_TOI} contact={false} tones={[0.8]} />
        {Array.from({length: 8}, (_, i) => {
          const a = (i / 8) * PI * 2 + 0.2 + (r() - 0.5) * 0.04;
          return <B key={i} p={[Math.cos(a) * 0.32, -0.012, Math.sin(a) * 0.32]} s={[0.1, 0.02, 0.1]} r={[0, -a, 0]} c="#fff1bd" cast={false} />;
        })}
        <B p={[0, -0.012, 0]} s={[0.16, 0.02, 0.16]} c="#fff6d2" cast={false} />
        <FacetLathe profile={[[0.045, -0.012], [0.035, -0.1], [0.05, -0.15]]} sides={8} color={DEM} contact={false} tones={[1.0, 1.1]} />
      </group>
    </group>
  );
};

/** GHẾ ĐẨU KIM LOẠI. Gốc = tâm ghế trên sàn. Cao 0,63; mặt đệm bán kính 0,195. */
export const GheDauKimLoai: React.FC<{pos?: V3; rotY?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0, seed = 4}) => { // kho:ok kho chỉ có ghế đẩu gỗ ba chân (Stool); chưa có ghế đẩu sắt bốn chân mặt đệm
  const r = rnd(seed), SAT = '#8d959d', SAT_TOI = '#6b737b', DEM = '#cdbf9f', DEM_TOI = '#b5a784';
  const legs = [0.6, 2.17, 3.74, 5.31].map((a) => ({a: a + (r() - 0.5) * 0.05, t: 0.18 + (r() - 0.5) * 0.015}));
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* mặt đệm tròn: viền dày, mặt trên hơi vồng */}
      <FacetLathe profile={[[0.01, 0.575], [0.18, 0.575], [0.197, 0.592], [0.197, 0.615], [0.17, 0.63], [0.01, 0.634]]} sides={16} color={DEM} contact={false} tones={[0.82, 0.92, 1.0, 1.1, 1.14]} />
      {/* đĩa đỡ sắt dưới đệm */}
      <FacetLathe profile={[[0.01, 0.55], [0.15, 0.55], [0.16, 0.575]]} sides={12} color={SAT_TOI} contact={false} tones={[0.9, 1.0]} />
      {/* bốn chân sắt doãng, một chân hơi cong gối */}
      {legs.map((l, i) => (
        <group key={i} rotation={[0, -l.a, 0]}>
          <B p={[0.12 + 0.28 * Math.tan(l.t), 0.29, 0]} s={[0.026, 0.58, 0.026]} r={[0, 0, l.t]} c={i % 2 ? SAT_TOI : SAT} />
          <B p={[0.12 + 0.58 * Math.tan(l.t) + 0.004, 0.012, 0]} s={[0.04, 0.024, 0.04]} c="#2e3236" cast={false} />
        </group>
      ))}
      {/* vòng gác chân */}
      <FacetLathe profile={[[0.168, 0.232], [0.19, 0.232], [0.19, 0.252], [0.168, 0.252]]} sides={16} color={SAT} contact={false} tones={[0.9, 1.1, 1.0, 0.9]} />
      {/* dấu vết đời sống: miếng giẻ lau vắt mép ghế và một vệt sơn đỏ khô */}
      <B p={[0.03, 0.6385, 0.03]} s={[0.15, 0.009, 0.1]} r={[0, 0.55, 0.0]} c="#c79a3c" cast={false} />
      <B p={[0.045, 0.6465, 0.03]} s={[0.1, 0.008, 0.07]} r={[0, 0.2, 0.0]} c="#b3862f" cast={false} />
      <B p={[-0.07, 0.6365, -0.05]} s={[0.04, 0.004, 0.025]} r={[0, 0.4, 0]} c="#a8483a" cast={false} />
      <B p={[-0.11, 0.6355, 0.0]} s={[0.018, 0.003, 0.018]} r={[0, 0.9, 0]} c={DEM_TOI} cast={false} />
    </group>
  );
};

/** Bánh xoay dẹt có mâm và chân càng. Gốc = điểm gắn dưới mặt tầng dưới. */
const Banh: React.FC<{p: V3; rot?: number}> = ({p, rot = 0}) => (
  <group position={p} rotation={[0, rot, 0]}>
    <B p={[0, -0.012, 0]} s={[0.05, 0.024, 0.05]} c="#6b737b" cast={false} />
    <B p={[0.022, -0.05, 0]} s={[0.008, 0.07, 0.04]} c="#8d959d" cast={false} />
    <B p={[-0.022, -0.05, 0]} s={[0.008, 0.07, 0.04]} c="#8d959d" cast={false} />
    <group position={[0, -0.08, 0]} rotation={[0, 0, Math.PI / 2]}>
      <FacetLathe profile={[[0.01, -0.013], [0.054, -0.013], [0.057, 0], [0.054, 0.013], [0.01, 0.013]]} sides={10} color="#2f3438" contact={false} tones={[0.9, 1.0, 1.0, 0.9]} />
      <FacetLathe profile={[[0.01, -0.018], [0.03, -0.018], [0.03, 0.018], [0.01, 0.018]]} sides={8} color="#b9bec3" contact={false} tones={[1.0, 1.1, 0.9, 1.0]} />
    </group>
  </group>
);

/** XE ĐẨY DỤNG CỤ. Gốc = tâm xe trên sàn. Dài 0,86 (x), sâu 0,46 (z), tầng trên y 0,80, tầng dưới y 0,24, tay đẩy cao 1,0. */
export const XeDayDungCu: React.FC<{pos?: V3; rotY?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0, seed = 7}) => { // kho:ok kho chỉ có xe đẩy hàng hai bánh (KhoiDun) và HandCart chở bao; chưa có xe dụng cụ hai tầng bốn bánh
  const r = rnd(seed), SAT = '#8d959d', SAT_TOI = '#6b737b', KEM = '#e4dccb', KEM_TOI = '#c7bda8';
  const W = 0.86, D = 0.46, TOP = 0.8, LOW = 0.24, px = W / 2 - 0.03, pz = D / 2 - 0.03;
  const wrench = (x: number, z: number, a: number, L: number, c: string) => (
    <group position={[x, TOP + 0.014, z]} rotation={[0, a, 0]}>
      <B p={[0, 0, 0]} s={[L, 0.014, 0.022]} c={c} cast={false} />
      <B p={[L / 2 + 0.012, 0, 0]} s={[0.045, 0.014, 0.05]} r={[0, 0.3, 0]} c={c} cast={false} />
    </group>
  );
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* hai tầng khay: mặt kem, mép gập sắt */}
      {[TOP, LOW].map((y, i) => (
        <group key={i}>
          <B p={[0, y - 0.01, 0]} s={[W, 0.02, D]} c={KEM} />
          <B p={[0, y + 0.008, D / 2 - 0.006]} s={[W, 0.03, 0.012]} c={KEM_TOI} cast={false} />
          <B p={[0, y + 0.008, -D / 2 + 0.006]} s={[W, 0.03, 0.012]} c={KEM_TOI} cast={false} />
          <B p={[-W / 2 + 0.006, y + 0.008, 0]} s={[0.012, 0.03, D]} c={KEM_TOI} cast={false} />
          <B p={[W / 2 - 0.006, y + 0.008, 0]} s={[0.012, 0.03, D]} c={KEM_TOI} cast={false} />
        </group>
      ))}
      {/* bốn cột sắt; hai cột sau kéo lên làm tay đẩy */}
      {[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz], i) => (
        <B key={i} p={[sx * px, (TOP + 0.03) / 2 + 0.05, sz * pz]} s={[0.028, TOP - 0.08 + 0.03, 0.028]} c={i % 2 ? SAT_TOI : SAT} />
      ))}
      {[-1, 1].map((sx) => <B key={sx} p={[sx * px, TOP + 0.08, -pz]} s={[0.028, 0.34, 0.028]} c={SAT} />)}
      <B p={[0, TOP + 0.25, -pz]} s={[W - 0.02, 0.03, 0.03]} c={SAT_TOI} />
      <B p={[0, LOW + 0.2, -pz - 0.002]} s={[W - 0.08, 0.018, 0.018]} c={SAT} cast={false} />
      {/* bốn bánh xoay dẹt */}
      {[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz], i) => <Banh key={i} p={[sx * (px - 0.01), LOW - 0.02, sz * (pz - 0.01)]} rot={0.15 * (i - 1.5) + r() * 0.2} />)}
      {/* tầng trên: cờ lê, kìm đỏ, bo mạch xanh có chip, một cuộn dây đồng */}
      {wrench(-0.3, 0.1, 0.3 + r() * 0.1, 0.18, '#b9bec3')}
      {wrench(-0.25, -0.04, -0.2 + r() * 0.1, 0.14, '#a3a9ae')}
      <B p={[-0.02, TOP + 0.012, 0.1]} s={[0.04, 0.012, 0.15]} r={[0, 0.4, 0]} c="#b3402f" cast={false} />
      <B p={[0.05, TOP + 0.012, 0.04]} s={[0.04, 0.012, 0.13]} r={[0, 0.9, 0]} c="#b3402f" cast={false} />
      <B p={[0.2, TOP + 0.01, 0.0]} s={[0.17, 0.008, 0.11]} r={[0, 0.25, 0]} c="#3f8a63" cast={false} />
      <B p={[0.22, TOP + 0.02, 0.01]} s={[0.04, 0.014, 0.04]} r={[0, 0.25, 0]} c="#262a2e" cast={false} />
      <B p={[0.17, TOP + 0.016, -0.02]} s={[0.03, 0.01, 0.015]} r={[0, 0.25, 0]} c="#c9a24a" cast={false} />
      <B p={[0.33, TOP + 0.03, -0.08]} s={[0.07, 0.05, 0.07]} r={[0, 0.5, 0]} c="#b7733a" cast={false} />
      {/* dây đỏ đen buông từ mép tầng trên xuống, đọc ra dây điện */}
      <B p={[0.12, TOP - 0.1, D / 2 + 0.012]} s={[0.014, 0.2, 0.014]} r={[0.0, 0, 0.08]} c="#b3342d" cast={false} />
      <B p={[0.155, TOP - 0.17, D / 2 + 0.016]} s={[0.014, 0.14, 0.014]} r={[0.0, 0, -0.1]} c="#2b2f33" cast={false} />
      <B p={[0.14, TOP - 0.01, D / 2 + 0.01]} s={[0.07, 0.014, 0.014]} c="#b3342d" cast={false} />
      {/* tầng dưới: hộp đồ nghề xanh có quai, bên cạnh một lọ ốc vít */}
      <B p={[-0.2, LOW + 0.055, 0.0]} s={[0.34, 0.11, 0.2]} c="#2f5f8a" />
      <B p={[-0.2, LOW + 0.115, 0.0]} s={[0.35, 0.02, 0.21]} c="#264d70" cast={false} />
      <B p={[-0.2, LOW + 0.14, 0.0]} s={[0.12, 0.03, 0.02]} c="#b9bec3" cast={false} />
      <B p={[-0.2, LOW + 0.06, 0.103]} s={[0.05, 0.03, 0.01]} c="#c9a24a" cast={false} />
      <FacetLathe profile={[[0.045, LOW], [0.05, LOW + 0.02], [0.05, LOW + 0.09], [0.04, LOW + 0.1]]} sides={9} color="#6e8a86" pos={[0.18, 0, 0.02]} contact={false} tones={[0.9, 1.05, 1.1]} />
      <B p={[0.18, LOW + 0.108, 0.02]} s={[0.07, 0.016, 0.07]} r={[0, 0.3, 0]} c="#d9d3c3" cast={false} />
      <B p={[0.33, LOW + 0.012, 0.0]} s={[0.07, 0.024, 0.045]} r={[0, 0.4, 0]} c="#8d959d" cast={false} />
    </group>
  );
};

/** THÙNG CÁC TÔNG MỞ NẮP + cuộn dây đen. Gốc = tâm đáy thùng trên sàn. Thùng 0,62 x 0,44 cao 0,34; cuộn dây bên phải. */
export const ThungCatTong: React.FC<{pos?: V3; rotY?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0, seed = 9}) => { // kho:ok kho chỉ có thùng gỗ nẹp chéo (Crate) và thùng rượu; chưa có thùng các tông mở nắp
  const r = rnd(seed), NGOAI = '#c9a070', TRONG = '#a67b50', NAP = '#d6b283', BANG = '#dcccaa';
  const W = 0.62, D = 0.44, H = 0.34, T = 0.012;
  const fl = (a: number, b = 0) => a + (r() - 0.5) * b;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* đáy và bốn thành: mặt ngoài sáng, lớp trong tối hơn */}
      <B p={[0, T / 2, 0]} s={[W, T, D]} c={TRONG} />
      <B p={[0, H / 2, D / 2]} s={[W, H, T]} c={NGOAI} />
      <B p={[0, H / 2, -D / 2]} s={[W, H, T]} c={NGOAI} />
      <B p={[-W / 2, H / 2, 0]} s={[T, H, D]} c={NGOAI} />
      <B p={[W / 2, H / 2, 0]} s={[T, H, D]} c={NGOAI} />
      <B p={[0, H / 2 - 0.01, D / 2 - 0.012]} s={[W - 0.03, H - 0.03, T]} c={TRONG} cast={false} />
      <B p={[0, H / 2 - 0.01, -D / 2 + 0.012]} s={[W - 0.03, H - 0.03, T]} c={TRONG} cast={false} />
      <B p={[-W / 2 + 0.012, H / 2 - 0.01, 0]} s={[T, H - 0.03, D - 0.03]} c={TRONG} cast={false} />
      <B p={[W / 2 - 0.012, H / 2 - 0.01, 0]} s={[T, H - 0.03, D - 0.03]} c={TRONG} cast={false} />
      {/* nắp trước và sau bật ra, hai nắp bên gập thấp hơn, mỗi nắp một góc khác nhau */}
      <group position={[0, H, D / 2]} rotation={[fl(0.95, 0.3), 0, 0]}><B p={[0, 0.11, 0]} s={[W, 0.22, T]} c={NAP} /></group>
      <group position={[0, H, -D / 2]} rotation={[fl(-0.6, 0.3), 0, 0]}><B p={[0, 0.11, 0]} s={[W, 0.22, T]} c={NAP} /></group>
      <group position={[-W / 2, H, 0]} rotation={[0, 0, fl(1.2, 0.3)]}><B p={[0, 0.1, 0]} s={[T, 0.2, D - 0.02]} c={NAP} /></group>
      <group position={[W / 2, H, 0]} rotation={[0, 0, fl(-1.35, 0.3)]}><B p={[0, 0.1, 0]} s={[T, 0.2, D - 0.02]} c={NAP} /></group>
      {/* băng keo bong một đầu và nhãn dán chữ trên mặt trước */}
      <B p={[0.12, H - 0.04, D / 2 + 0.008]} s={[0.05, 0.08, 0.004]} c={BANG} cast={false} />
      <B p={[-0.12, 0.17, D / 2 + 0.008]} s={[0.17, 0.11, 0.004]} c="#eee8d8" cast={false} />
      {[0.04, 0.0, -0.035].map((dy, i) => <B key={i} p={[-0.13 + (i === 2 ? -0.03 : 0), 0.17 + dy, D / 2 + 0.011]} s={[i === 2 ? 0.08 : 0.13, 0.008, 0.002]} c="#4a4a52" cast={false} />)}
      <B p={[0.19, 0.12, D / 2 + 0.008]} s={[0.1, 0.1, 0.004]} r={[0, 0, 0.05]} c="#bf5a44" cast={false} />
      {/* thứ nhô lên từ miệng thùng: cuộn băng keo và gói giấy chèn nhàu */}
      <FacetLathe profile={[[0.03, 0.2], [0.055, 0.2], [0.055, 0.25], [0.03, 0.25]]} sides={10} color="#dcccaa" pos={[0.12, 0.04, -0.03]} contact={false} tones={[1.0, 1.1, 0.9]} />
      <B p={[-0.14, 0.31, 0.0]} s={[0.2, 0.06, 0.16]} r={[0.1, 0.4, 0.14]} c="#e9e1ce" cast={false} />
      {/* cuộn dây đen: sáu vòng xếp chồng bằng đoạn thẳng, đầu dây buông xuống sàn */}
      {[0, 1, 2].map((k) => Array.from({length: 12}, (_, j) => {
        const a = (j / 12) * Math.PI * 2 + k * 0.4, R = 0.16 - k * 0.002;
        return <B key={`${k}-${j}`} p={[W / 2 + 0.34 + R * Math.cos(a), 0.02 + k * 0.034, 0.1 + R * Math.sin(a)]} s={[0.1, 0.035, 0.035]} r={[0, -a - Math.PI / 2, 0]} c={k === 1 ? '#34383d' : '#282b2f'} cast={k === 0} />;
      }))}
      <B p={[W / 2 + 0.12, 0.012, 0.3]} s={[0.26, 0.022, 0.026]} r={[0, 0.5, 0]} c="#282b2f" cast={false} />
    </group>
  );
};

const CAP = {vo: ['#2c333d', '#232a33', '#353d48'], day: '#d2a83a', phich: '#8d949c', toi: '#1c2128', chot: '#c8ccd0'};

/** Vòng dây: đa giác n cạnh có lỗ giữa, đùn theo chiều đứng; lệch tâm nhẹ, mỗi cạnh một bán kính riêng. */
const Vong: React.FC<{R: number; r: number; h: number; y: number; seed: number; c: string; off?: [number, number]; rot?: number}> = ({R, r, h, y, seed, c, off = [0, 0], rot = 0}) => {
  const g = useMemo(() => {
    const k = rnd(seed), n = 18, sh = new THREE.Shape(), ho = new THREE.Path();
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, q = R * (0.97 + k() * 0.06); i ? sh.lineTo(Math.cos(a) * q, Math.sin(a) * q) : sh.moveTo(Math.cos(a) * q, Math.sin(a) * q); }
    for (let i = 0; i < n; i++) { const a = -(i / n) * Math.PI * 2, q = r * (0.97 + k() * 0.06); i ? ho.lineTo(Math.cos(a) * q, Math.sin(a) * q) : ho.moveTo(Math.cos(a) * q, Math.sin(a) * q); }
    sh.holes.push(ho);
    const gg = new THREE.ExtrudeGeometry(sh, {depth: h, bevelEnabled: false}); gg.rotateX(-Math.PI / 2); return gg;
  }, [R, r, h, seed]);
  return <mesh geometry={g} position={[off[0], y, off[1]]} rotation={[0, rot, 0]} castShadow receiveShadow><meshLambertMaterial color={c} /></mesh>;
};

/** Đuôi dây: các đoạn hộp mảnh nối nhau theo đường cong thả ra sàn, đoạn cuối là phích cắm. */
const Duoi: React.FC<{from: V3; seed: number}> = ({from, seed}) => {
  const k = rnd(seed), segs: React.ReactNode[] = [];
  let x = from[0], z = from[2], a = 0.35;
  const n = 6, L = 0.14, t = 0.034;
  for (let i = 0; i < n; i++) {
    a += (k() - 0.35) * 0.55;
    const nx = x + Math.cos(a) * L, nz = z + Math.sin(a) * L;
    segs.push(<B key={i} p={[(x + nx) / 2, t / 2, (z + nz) / 2]} s={[L + 0.012, t, t]} c={CAP.vo[i % 3]} r={[0, -a, 0]} />);
    x = nx; z = nz;
  }
  return (
    <group>
      {segs}
      <group position={[x, 0, z]} rotation={[0, -a, 0]}>
        <B p={[0.05, 0.022, 0]} s={[0.1, 0.044, 0.05]} c={CAP.toi} />
        <B p={[0.13, 0.024, 0]} s={[0.07, 0.048, 0.058]} c={CAP.phich} />
        <B p={[0.185, 0.032, 0.014]} s={[0.04, 0.008, 0.01]} c={CAP.chot} cast={false} />
        <B p={[0.185, 0.032, -0.014]} s={[0.04, 0.008, 0.01]} c={CAP.chot} cast={false} />
      </group>
    </group>
  );
};

export const PtnCuonCap: React.FC<{pos?: V3; rotY?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0, seed = 7}) => {
  const k = rnd(seed), vongs: React.ReactNode[] = [];
  const N = 7, h = 0.046, R0 = 0.46, r0 = 0.2;
  for (let i = 0; i < N; i++) {
    const dR = (i % 3 === 1 ? 0.016 : i % 3 === 2 ? -0.008 : 0) + (k() - 0.5) * 0.014;
    vongs.push(<Vong key={i} R={R0 + dR - (i === N - 1 ? 0.05 : 0)} r={r0 + (k() - 0.5) * 0.03} h={h} y={i * h} seed={seed * 10 + i} c={CAP.vo[i % 3]} off={[(k() - 0.5) * 0.02, (k() - 0.5) * 0.02]} rot={k() * 3} />);
  }
  const H = N * h;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {vongs}
      {/* dây buộc vàng quấn ngang cuộn: hai đai mảnh ôm mặt ngoài, một đai ôm ngang mặt trên qua lỗ */}
      <B p={[0.12, H * 0.5, 0.45]} s={[0.075, H + 0.014, 0.04]} c={CAP.day} r={[0, 0.26, 0]} />
      <B p={[0.12, H * 0.5, 0.472]} s={[0.03, H * 0.45, 0.012]} c="#a98428" r={[0, 0.26, 0]} cast={false} />
      <B p={[0.05, H + 0.007, 0.2]} s={[0.075, 0.014, 0.45]} c={CAP.day} r={[0, 0.26, 0]} cast={false} />
      <Duoi from={[0.44, 0, -0.2]} seed={seed + 3} />
      {/* đầu dây còn lại thò ra mép cuộn, đầu nhựa đen có vòng đai kim loại */}
      <B p={[-0.5, 0.05, 0.12]} s={[0.16, 0.05, 0.05]} c={CAP.toi} r={[0, 0.5, 0]} />
      <B p={[-0.43, 0.05, 0.145]} s={[0.025, 0.056, 0.056]} c={CAP.chot} r={[0, 0.5, 0]} cast={false} />
    </group>
  );
};
