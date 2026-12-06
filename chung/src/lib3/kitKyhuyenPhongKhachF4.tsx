import React from 'react';
import {FacetLathe} from './look';
import {B} from './kit';
import {rnd} from './depth';

/** KIT ĐỒ 1, bối cảnh phong-khach-f4 (tập kyhuyen-1, phiếu P1204-02). Ba món KHỐI dựng hoàn toàn bằng code (B, FacetLathe):
 *  CuaSoRong3O (cửa sổ rất rộng chia 3 ô, khung gỗ mảnh), KeSachThap (kệ sách thấp đứng sàn), DenThaChupTron (đèn thả chụp tròn trắng).
 *  Không ảnh gen, không KhoiDun/KhoiTien/Pic2D/Sprite, không gradient: mỗi mảng MỘT màu phẳng. Đơn vị mét; gốc món ở mặt sàn, mặt trước quay về +z. */
type V3 = [number, number, number];

const KE1 = {
  tuong: '#efe8d6', tuongToi: '#d9cfb8', chanTuong: '#cdbfa3', go: '#b99d74', goToi: '#8f7752', kinh: '#bfdcef', troi: '#a8cfe9', may: '#f6f9fb',
  keSach: '#dcd0b6', keLung: '#9d9078', keChan: '#7d6c52', sach: ['#c8553a', '#3f6f9a', '#d9a63a', '#3f8a80', '#8a4a3a', '#6a6f8a', '#e0d3b4'],
  chup: '#f6f1e4', dai: '#e4dcc6', daiToi: '#d3c9ae', kim: '#a9a396', tran: '#f2ecdc',
};

/** ───────── 1. CỬA SỔ RẤT RỘNG CHIA 3 Ô ─────────
 *  Một mảng tường dày T với LỖ cửa thật (bốn khối quanh lỗ, lộ chiều dày ở khung cửa); khung gỗ mảnh, bậu nhô ra trước, hai thanh đứng chia ba ô KHÔNG đều
 *  (ô giữa rộng gần gấp đôi), hai ô bên có thêm thanh ngang (ô thông gió) ở độ cao khác nhau; kính phẳng một sắc, hai vệt phản chiếu phẳng; sau kính là trời
 *  phẳng và hai đám mây phẳng. Dấu vết đời sống: cốc và cuốn sách nằm nghiêng trên bậu. */
/** `tuong`: bật thì dựng cả mảng tường dày quanh lỗ, len chân tường, gờ trần; `troi`: bật thì dựng ô trời và mây sau kính. Mặc định tắt: chỉ còn cửa sổ (khung, kính, bậu, đồ trên bậu). */
export const CuaSoRong3O: React.FC<{pos?: V3; rotY?: number; seed?: number; tuong?: boolean; troi?: boolean}> = ({pos = [0, 0, 0], rotY = 0, seed = 3, tuong = false, troi = false}) => {
  const r = rnd(seed), T = 0.3, W = 8.6, H = 4.0, x0 = -3.3, x1 = 3.3, y0 = 0.9, y1 = 3.4;
  const m1 = -1.6 + (r() - 0.5) * 0.1, m2 = 1.55 + (r() - 0.5) * 0.1;   // hai thanh đứng: ô trái 1,7 | giữa 3,15 | phải 1,75
  const fw = 0.07, fd = 0.13;
  const pane = (a: number, b: number) => ({cx: (a + b) / 2, w: b - a});
  const P = [pane(x0, m1), pane(m1, m2), pane(m2, x1)];
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {tuong && <>
      {/* tường quanh lỗ */}
      <B p={[0, y0 / 2, 0]} s={[W, y0, T]} c={KE1.tuong} />
      <B p={[0, (y1 + H) / 2, 0]} s={[W, H - y1, T]} c={KE1.tuong} />
      <B p={[(-W / 2 + x0) / 2, (y0 + y1) / 2, 0]} s={[x0 + W / 2, y1 - y0, T]} c={KE1.tuong} />
      <B p={[(W / 2 + x1) / 2, (y0 + y1) / 2, 0]} s={[W / 2 - x1, y1 - y0, T]} c={KE1.tuong} />
      {/* chân tường (len) và gờ trần */}
      <B p={[0, 0.07, T / 2 + 0.02]} s={[W, 0.14, 0.04]} c={KE1.chanTuong} />
      <B p={[0, H - 0.05, T / 2 + 0.03]} s={[W, 0.1, 0.06]} c={KE1.tuongToi} />
      </>}
      {troi && <>
      {/* ô trời và mây phía sau kính */}
      <B p={[0, (y0 + y1) / 2, -T / 2 - 0.12]} s={[x1 - x0 + 0.2, y1 - y0, 0.06]} c={KE1.troi} cast={false} />
      <B p={[-2.3, 2.75, -T / 2 - 0.08]} s={[1.2, 0.28, 0.03]} c={KE1.may} cast={false} />
      <B p={[-2.05, 2.93, -T / 2 - 0.075]} s={[0.6, 0.22, 0.03]} c={KE1.may} cast={false} />
      <B p={[2.3, 2.5, -T / 2 - 0.08]} s={[1.1, 0.26, 0.03]} c={KE1.may} cast={false} />
      <B p={[2.5, 2.67, -T / 2 - 0.075]} s={[0.55, 0.2, 0.03]} c={KE1.may} cast={false} />
      </>}
      {/* kính từng ô, mỗi ô một tấm; vệt phản chiếu phẳng */}
      {P.map((q, i) => <B key={i} p={[q.cx, (y0 + y1) / 2, -0.02]} s={[q.w - fw, y1 - y0 - 0.1, 0.02]} c={KE1.kinh} cast={false} recv={false} />)}
      <B p={[P[1].cx - 0.5, 2.0, 0.0]} s={[0.12, 1.6, 0.012]} c="#d6ebf7" r={[0, 0, 0.35]} cast={false} recv={false} />
      <B p={[P[1].cx + 0.1, 1.9, 0.0]} s={[0.06, 1.2, 0.012]} c="#d6ebf7" r={[0, 0, 0.35]} cast={false} recv={false} />
      {/* khung gỗ mảnh: trên, hai bên, bậu nhô ra trước */}
      <B p={[0, y1 - 0.045, 0.02]} s={[x1 - x0, 0.09, fd]} c={KE1.go} />
      <B p={[x0 + 0.04, (y0 + y1) / 2, 0.02]} s={[0.08, y1 - y0, fd]} c={KE1.go} />
      <B p={[x1 - 0.04, (y0 + y1) / 2, 0.02]} s={[0.08, y1 - y0, fd]} c={KE1.go} />
      <B p={[0, y0 + 0.03, 0.02]} s={[x1 - x0, 0.06, fd]} c={KE1.go} />
      <B p={[0, y0 - 0.03, T / 2 + 0.09]} s={[x1 - x0 + 0.5, 0.07, 0.3]} c={KE1.goToi} />
      <B p={[0, y0 - 0.16, T / 2 + 0.01]} s={[x1 - x0 + 0.3, 0.2, 0.03]} c={KE1.tuongToi} cast={false} />
      {/* hai thanh đứng chia ba ô */}
      {[m1, m2].map((m, i) => <B key={i} p={[m, (y0 + y1) / 2, 0.02]} s={[fw, y1 - y0, fd]} c={KE1.go} />)}
      {/* thanh ngang của hai ô bên, hai độ cao khác nhau */}
      <B p={[P[0].cx, 2.55, 0.03]} s={[P[0].w, 0.05, fd - 0.02]} c={KE1.go} />
      <B p={[P[2].cx, 2.3, 0.03]} s={[P[2].w, 0.05, fd - 0.02]} c={KE1.go} />
      {/* dấu vết đời sống trên bậu: cốc, sách nằm nghiêng */}
      <FacetLathe profile={[[0.0, 0], [0.07, 0], [0.085, 0.02], [0.085, 0.17], [0.075, 0.17], [0.075, 0.03], [0, 0.03]]} sides={8} color="#c8553a" pos={[-2.5, y0, T / 2 + 0.12]} contact={false} />
      <B p={[-2.05, y0 + 0.05, T / 2 + 0.1]} s={[0.34, 0.08, 0.24]} c="#3f6f9a" r={[0, 0.25, 0]} />
      <B p={[-2.05, y0 + 0.095, T / 2 + 0.1]} s={[0.32, 0.015, 0.22]} c={KE1.tuong} r={[0, 0.25, 0]} cast={false} />
      <B p={[-1.98, y0 + 0.13, T / 2 + 0.1]} s={[0.28, 0.06, 0.2]} c="#d9a63a" r={[0, 0.5, 0]} />
    </group>
  );
};

/** ───────── 2. KỆ SÁCH THẤP ─────────
 *  Kệ đứng sàn trên chân đế lùi vào, hai ngăn trái-phải do một vách đứng chia lệch, một tầng giữa; ván dày thật, lưng kệ tối hơn; sách nhiều cao thấp, màu
 *  khác nhau, vài cuốn đổ nghiêng hoặc nằm chồng; trên mặt kệ có bát và khối gỗ nhỏ của trẻ con. */
export const KeSachThap: React.FC<{pos?: V3; rotY?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0, seed = 7}) => {   // kho:ok kệ kho đều là kệ treo tường, kệ thủy tinh, kệ đá; không có kệ sách thấp đứng sàn
  const r = rnd(seed), W = 2.7, H = 0.95, D = 0.4, t = 0.045, vx = 0.25, mid = 0.52, base = 0.1;
  type Bk = {x: number; y: number; w: number; h: number; c: string; lean: number};
  const books: Bk[] = [];
  const row = (xa: number, xb: number, yb: number, hmax: number, tilt: boolean) => {
    let x = xa + 0.03;
    while (x < xb - 0.12) {
      const w = 0.04 + r() * 0.05, h = hmax * (0.62 + r() * 0.38), c = KE1.sach[Math.floor(r() * KE1.sach.length)];
      if (r() < 0.14) { x += 0.07 + r() * 0.1; continue; }   // khoảng trống giữa các cuốn
      books.push({x: x + w / 2, y: yb + h / 2, w, h, c, lean: 0});
      x += w + 0.004;
    }
    if (tilt && x < xb - 0.02) { books.push({x: x + 0.07, y: yb + hmax * 0.45 * Math.cos(0.32) + 0.025 * Math.sin(0.32), w: 0.05, h: hmax * 0.9, c: KE1.sach[Math.floor(r() * 5)], lean: 0.32}); }
  };
  const xl = -W / 2 + t, xr = W / 2 - t;
  row(xl, vx - t / 2, base + 0.02, 0.36, true);
  row(xl, vx - t / 2, mid + t / 2, 0.36, false);
  row(vx + t / 2, xr, base + 0.02, 0.36, false);
  row(vx + t / 2, xr - 0.45, mid + t / 2, 0.34, false);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* chân đế lùi vào */}
      <B p={[0, 0.045, -0.02]} s={[W - 0.12, 0.09, D - 0.08]} c={KE1.keChan} />
      {/* thân kệ: hai hông, mặt trên, ván đáy, tầng giữa, vách đứng, lưng */}
      <B p={[-W / 2 + t / 2, (H + base) / 2, 0]} s={[t, H - base, D]} c={KE1.keSach} />
      <B p={[W / 2 - t / 2, (H + base) / 2, 0]} s={[t, H - base, D]} c={KE1.keSach} />
      <B p={[0, H - t / 2, 0.01]} s={[W + 0.04, t, D + 0.03]} c={KE1.keSach} />
      <B p={[0, base + 0.01, 0]} s={[W - 2 * t, 0.02, D]} c={KE1.keSach} />
      <B p={[0, mid, 0]} s={[W - 2 * t, t, D - 0.02]} c={KE1.keSach} />
      <B p={[vx, (H + base) / 2, -0.01]} s={[t, H - base - t, D - 0.04]} c={KE1.keSach} />
      <B p={[0, (H + base) / 2, -D / 2 + 0.01]} s={[W - 2 * t, H - base - t, 0.02]} c={KE1.keLung} cast={false} />
      {/* gờ mép ván tầng giữa (chi tiết mỏng) */}
      <B p={[0, mid, D / 2 - 0.005]} s={[W - 2 * t, 0.02, 0.012]} c={KE1.keChan} cast={false} />
      {/* sách */}
      {books.map((b, i) => <B key={i} p={[b.x, b.y, 0.03]} s={[b.w, b.h, 0.24]} c={b.c} r={[0, 0, b.lean]} />)}
      {/* ba cuốn nằm chồng ở ngăn phải tầng giữa, bên phải */}
      <B p={[xr - 0.22, mid + t / 2 + 0.03, 0.03]} s={[0.4, 0.06, 0.26]} c="#3f8a80" r={[0, 0.06, 0]} />
      <B p={[xr - 0.2, mid + t / 2 + 0.085, 0.03]} s={[0.36, 0.05, 0.24]} c="#d9a63a" r={[0, -0.08, 0]} />
      <B p={[xr - 0.23, mid + t / 2 + 0.13, 0.03]} s={[0.3, 0.04, 0.22]} c="#8a4a3a" r={[0, 0.1, 0]} />
      {/* trên mặt kệ: bát gốm, khối gỗ của trẻ con, một cuốn đổ */}
      <FacetLathe profile={[[0, 0], [0.1, 0], [0.17, 0.08], [0.2, 0.14], [0.175, 0.14], [0.15, 0.08], [0, 0.03]]} sides={10} color="#b5654a" pos={[0.75, H, 0.0]} contact={false} />
      <B p={[-0.75, H + 0.05, 0.02]} s={[0.1, 0.1, 0.1]} c="#d9a63a" r={[0, 0.5, 0]} />
      <B p={[-0.6, H + 0.04, 0.0]} s={[0.1, 0.08, 0.1]} c="#3f8a80" r={[0, -0.2, 0]} />
      <B p={[-0.68, H + 0.12, 0.01]} s={[0.1, 0.08, 0.1]} c="#c8553a" r={[0, 0.9, 0]} />
      <B p={[0.1, H + 0.025, 0.0]} s={[0.3, 0.05, 0.22]} c="#6a6f8a" r={[0, 0.18, 0]} />
    </group>
  );
};

/** ───────── 3. ĐÈN THẢ CHỤP TRÒN TRẮNG ─────────
 *  Khối tiện: chụp giấy tròn trắng (FacetLathe 12 cạnh) quấn vài dải giấy hơi lệch, cổ chụp nhỏ, thanh treo hơi nghiêng, đế gắn trần; treo từ một mảng trần
 *  nhô ra từ tường (tường dựng từ sàn để món có chỗ bám và chạm đất). Dấu vết đời sống: tờ giấy gấp hình ngôi sao treo bằng sợi chỉ. */
/** `tuong`: bật thì dựng cả tường sau và mảng trần để bám; mặc định tắt: chỉ còn đèn (đế gắn trần, thanh treo, chụp giấy). */
export const DenThaChupTron: React.FC<{pos?: V3; rotY?: number; seed?: number; tuong?: boolean}> = ({pos = [0, 0, 0], rotY = 0, seed = 5, tuong = false}) => {   // kho:ok kho chỉ có đèn cột, đèn lồng, đèn bàn; không có đèn thả chụp tròn trắng
  const r = rnd(seed), yTran = 3.6, yChup = 1.85;
  const dai = (y: number, k: number, c: string): [number, number][] => { const rr = (yy: number) => { const t = (yy - yChup) / 0.82; return 0.14 + 0.32 * Math.sin(Math.min(1, Math.max(0, t)) * Math.PI) ** 0.62 + 0.0 * k; }; return [[rr(y) + 0.012, y], [rr(y + 0.05) + 0.02, y + 0.05], [rr(y + 0.05) + 0.02, y + 0.075], [rr(y + 0.1) + 0.012, y + 0.115]]; };
  const bands = [0.2, 0.34, 0.5, 0.63].map((v) => v + (r() - 0.5) * 0.05);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {tuong && <>
      {/* tường sau và trần nhô ra */}
      <B p={[0, yTran / 2, -0.7]} s={[3.6, yTran, 0.2]} c={KE1.tuong} />
      <B p={[0, 0.07, -0.58]} s={[3.6, 0.14, 0.04]} c={KE1.chanTuong} />
      <B p={[0, yTran + 0.07, 0.2]} s={[3.6, 0.14, 1.9]} c={KE1.tran} />
      <B p={[0, yTran - 0.03, -0.58]} s={[3.6, 0.1, 0.06]} c={KE1.tuongToi} cast={false} />
      </>}
      {/* đế gắn trần, thanh treo hơi nghiêng, cổ chụp */}
      <FacetLathe profile={[[0.0, yTran - 0.1], [0.12, yTran - 0.1], [0.13, yTran - 0.06], [0.07, yTran], [0.0, yTran]]} sides={10} color={KE1.dai} contact={false} />
      <B p={[0.006, (yTran - 0.1 + yChup + 0.9) / 2, 0]} s={[0.035, yTran - 0.1 - yChup - 0.9, 0.035]} c={KE1.kim} r={[0, 0, 0.004]} />
      <FacetLathe profile={[[0.0, yChup + 0.8], [0.09, yChup + 0.8], [0.12, yChup + 0.86], [0.11, yChup + 0.92], [0.0, yChup + 0.92]]} sides={10} color={KE1.dai} contact={false} />
      {/* chụp tròn trắng */}
      <FacetLathe profile={[[0.0, yChup], [0.17, yChup + 0.015], [0.32, yChup + 0.1], [0.43, yChup + 0.26], [0.47, yChup + 0.42], [0.42, yChup + 0.6], [0.3, yChup + 0.73], [0.14, yChup + 0.8], [0.0, yChup + 0.8]]} sides={12} color={KE1.chup} contact={false} tones={[1, 0.97, 1.03, 0.98, 1.02, 0.96]} />
      {/* dải giấy quấn lệch: vòng mỏng hơi to hơn chụp, mỗi vòng một sắc ngà */}
      {bands.map((v, i) => { const y = yChup + v * 0.8 + 0.02; const rr = 0.14 + 0.33 * Math.sin(((y - yChup) / 0.8) * Math.PI) ** 0.62; return (
        <FacetLathe key={i} profile={[[rr + 0.006, y], [rr + 0.024, y + 0.012], [rr + 0.024, y + 0.05], [rr + 0.006, y + 0.062]]} sides={12} color={i % 2 ? KE1.dai : KE1.daiToi} contact={false} pos={[0, 0, 0]} rotY={r() * 0.5} />); })}
      {/* sao giấy gấp treo bằng chỉ */}
      <B p={[0.55, yChup + 0.78, 0.1]} s={[0.006, 0.55, 0.006]} c={KE1.kim} cast={false} />
      <B p={[0.55, yChup + 0.47, 0.1]} s={[0.14, 0.14, 0.02]} c="#d9a63a" r={[0, 0, 0.785]} cast={false} />
      <B p={[0.55, yChup + 0.47, 0.1]} s={[0.14, 0.14, 0.021]} c="#c8553a" r={[0, 0, 0]} cast={false} />
    </group>
  );
};

const XANH = {thân: '#3f9a8c', tối: '#2f7c70', sáng: '#56ae9f', viền: '#2a6d63'};
const GO_CHAN = ['#8a6544', '#7a5838', '#94704c'];
const NHAN = {vang: '#d9a93c', gach: '#c25b3f'};

/** Chân gỗ mảnh loe ra ngoài: đặt tại đáy ghế (x, z), dài h, nghiêng ra ngoài theo dấu sx, sz */
const Chan: React.FC<{x: number; z: number; h: number; sx: number; sz: number; c: string; w?: number; k?: number}> = ({x, z, h, sx, sz, c, w = 0.05, k = 0.16}) => (
  <B p={[x + sx * Math.sin(k) * h * 0.5, h / 2, z + sz * Math.sin(k) * h * 0.5]} s={[w, h, w]} c={c} r={[sz * k, 0, -sx * k]} />
);

/** GHẾ BÀNH xanh ngọc chân mảnh: thân vuông, hai tay ghế loe, lưng ngả sau, nệm ngồi rời, chân gỗ loe; một gối vàng lệch. */
export const GheBanhXanhNgoc: React.FC<{seed?: number}> = ({seed = 3}) => { // kho:ok kho chỉ có ghế đẩu/ghế đá/ghế ga, chưa có ghế bành bọc nệm
  const r = rnd(seed), j = () => (r() - 0.5);
  return (
    <group>
      {[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz], i) => <Chan key={i} x={sx * 0.38} z={sz * 0.3} h={0.26 + j() * 0.02} sx={sx} sz={sz} c={GO_CHAN[i % 3]} />)}
      {/* khung đáy */}
      <B p={[0, 0.34, 0]} s={[1.0, 0.18, 0.86]} c={XANH.tối} />
      <B p={[0, 0.245, 0.43]} s={[1.0, 0.03, 0.02]} c={GO_CHAN[1]} cast={false} />
      {/* hai tay ghế: thân và mặt tay sáng hơn, đầu tay nhô ra trước */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <B p={[s * 0.42, 0.62, 0.02]} s={[0.17, 0.42, 0.84]} c={XANH.thân} r={[0, 0, s * 0.05]} />
          <B p={[s * 0.43, 0.845, 0.02]} s={[0.21, 0.06, 0.88]} c={XANH.sáng} r={[0, 0, s * 0.05]} />
        </group>
      ))}
      {/* lưng: tấm lưng ngả sau, mặt đệm sáng, hai đường may đứng, mép trên bo bằng một tấm mỏng */}
      <B p={[0, 0.8, -0.34]} s={[0.84, 0.8, 0.16]} c={XANH.thân} r={[-0.14, 0, 0]} />
      <B p={[-0.0, 0.8, -0.255]} s={[0.72, 0.64, 0.04]} c={XANH.sáng} r={[-0.14, 0, 0]} />
      <B p={[-0.17, 0.8, -0.232]} s={[0.012, 0.64, 0.01]} c={XANH.viền} r={[-0.14, 0, 0]} cast={false} />
      <B p={[0.17, 0.8, -0.232]} s={[0.012, 0.64, 0.01]} c={XANH.viền} r={[-0.14, 0, 0]} cast={false} />
      <B p={[0, 1.2, -0.405]} s={[0.88, 0.06, 0.17]} c={XANH.tối} r={[-0.14, 0, 0]} />
      {/* nệm ngồi rời, lệch một chút */}
      <B p={[0.01, 0.5, 0.1]} s={[0.66, 0.15, 0.66]} c={XANH.sáng} r={[0, 0.02, 0]} />
      <B p={[0.01, 0.576, 0.43]} s={[0.66, 0.014, 0.012]} c={XANH.viền} cast={false} />
      {/* dấu vết đời sống: gối vàng mù tạt dựa vào lưng, nghiêng */}
      <B p={[0.14, 0.72, -0.12]} s={[0.3, 0.3, 0.1]} c={NHAN.vang} r={[-0.3, 0.2, 0.18]} />
    </group>
  );
};

/** SOFA THẤP xanh ngọc chân mảnh, ba chỗ ngồi: ba nệm ngồi, ba nệm lưng, hai tay ghế thấp, sáu chân gỗ loe; một gối gạch và một cái chăn gấp. */
export const SofaThapXanhNgoc: React.FC<{seed?: number}> = ({seed = 5}) => {
  const r = rnd(seed), j = () => (r() - 0.5);
  const W = 2.1;
  return (
    <group>
      {[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz], i) => <Chan key={i} x={sx * (W / 2 - 0.12)} z={sz * 0.3} h={0.2 + j() * 0.015} sx={sx} sz={sz} c={GO_CHAN[i % 3]} w={0.055} k={0.14} />)}
      <B p={[0, 0.275, 0]} s={[W, 0.16, 0.84]} c={XANH.tối} />
      {/* lưng */}
      <B p={[0, 0.66, -0.32]} s={[W - 0.3, 0.62, 0.2]} c={XANH.thân} r={[-0.1, 0, 0]} />
      {[-1, 0, 1].map((i) => <B key={i} p={[i * 0.6, 0.7 + j() * 0.012, -0.2]} s={[0.58, 0.46, 0.1]} c={XANH.sáng} r={[-0.1, 0, 0]} />)}
      <B p={[0, 0.975, -0.34]} s={[W - 0.28, 0.05, 0.22]} c={XANH.tối} r={[-0.1, 0, 0]} />
      {/* hai tay thấp, mặt tay sáng */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <B p={[s * (W / 2 - 0.075), 0.5, 0]} s={[0.15, 0.42, 0.84]} c={XANH.thân} />
          <B p={[s * (W / 2 - 0.075), 0.725, 0]} s={[0.19, 0.05, 0.88]} c={XANH.sáng} />
        </group>
      ))}
      {/* ba nệm ngồi, mép trước có đường viền, cao thấp lệch nhau chút */}
      {[-1, 0, 1].map((i) => (
        <group key={i}>
          <B p={[i * 0.6, 0.43 + j() * 0.012, 0.07]} s={[0.59, 0.15, 0.7]} c={XANH.sáng} />
          <B p={[i * 0.6, 0.505, 0.42]} s={[0.59, 0.012, 0.012]} c={XANH.viền} cast={false} />
        </group>
      ))}
      {/* dấu vết đời sống: gối gạch nghiêng ở góc phải, chăn gấp vắt lên tay trái */}
      <B p={[0.78, 0.68, 0.0]} s={[0.36, 0.34, 0.11]} c={NHAN.gach} r={[-0.22, -0.25, 0.1]} />
      <B p={[-0.93, 0.77, 0.0]} s={[0.2, 0.05, 0.6]} c="#e0cfa6" r={[0, 0, 0.04]} />
      <B p={[-0.93, 0.8, 0.0]} s={[0.2, 0.012, 0.45]} c="#b58f5a" r={[0, 0, 0.04]} cast={false} />
    </group>
  );
};

/** GHẾ CAO TRẺ EM gỗ nhạt có tựa: bốn chân loe (hai chân sau kéo lên thành trụ tựa), ghế đệm kem, tựa ba thanh ngang, tay vịn, khay, thanh gác chân; một cái cốc đỏ trên khay. */
export const GheCaoTreEm: React.FC<{seed?: number}> = ({seed = 7}) => { // kho:ok ghe-dau-ba-chan là ghế đẩu ba chân không tựa, không phải ghế trẻ em có tựa và khay
  const r = rnd(seed), j = () => (r() - 0.5);
  const G = '#e3cfa6', Gt = '#c9b085', Gs = '#efe0bd';
  const t = 0.045;
  return (
    <group>
      {/* chân trước (tới ghế) và chân sau kéo lên làm trụ tựa */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <B p={[s * 0.26, 0.31, 0.2]} s={[t, 0.62, t]} c={G} r={[0.07, 0, -s * 0.1]} />
          <B p={[s * 0.255, 0.54, -0.19]} s={[t, 1.08, t]} c={Gt} r={[-0.05, 0, -s * 0.1]} />
        </group>
      ))}
      {/* thanh gác chân và thanh giằng */}
      <B p={[0, 0.2, 0.2]} s={[0.5, 0.03, 0.03]} c={Gt} cast={false} />
      <B p={[0, 0.15, -0.14]} s={[0.5, 0.03, 0.03]} c={Gt} cast={false} />
      {/* mặt ghế và đệm */}
      <B p={[0, 0.52, 0.0]} s={[0.5, 0.045, 0.46]} c={G} />
      <B p={[0, 0.555, 0.01]} s={[0.42, 0.04, 0.38]} c="#f1e8cf" />
      {/* tựa: hai thanh ngang và thanh đỉnh bo mép, thanh dưới là một tấm lệch */}
      <B p={[0, 0.73, -0.215]} s={[0.46, 0.05, 0.03]} c={Gs} r={[-0.05, 0, 0]} />
      <B p={[0, 0.84, -0.225]} s={[0.46, 0.05, 0.03]} c={Gs} r={[-0.05, 0, 0]} />
      <B p={[0, 1.0, -0.245]} s={[0.54, 0.09, 0.04]} c={G} r={[-0.05, 0, 0]} />
      <B p={[0.0, 1.0, -0.222]} s={[0.46, 0.03, 0.012]} c={Gt} r={[-0.05, 0, 0]} cast={false} />
      {/* tay vịn kéo ra trước và khay gài */}
      {[-1, 1].map((s) => <B key={s} p={[s * 0.255, 0.7 + j() * 0.004, 0.08]} s={[0.04, 0.035, 0.5]} c={Gt} />)}
      <B p={[0, 0.725, 0.24]} s={[0.56, 0.035, 0.34]} c={Gs} />
      <B p={[0, 0.755, 0.4]} s={[0.56, 0.035, 0.03]} c={G} cast={false} />
      <B p={[0, 0.755, 0.16]} s={[0.56, 0.035, 0.03]} c={G} cast={false} />
      {[-1, 1].map((s) => <B key={s} p={[s * 0.275, 0.755, 0.24]} s={[0.03, 0.035, 0.34]} c={G} cast={false} />)}
      {/* dấu vết đời sống: cốc đỏ trên khay, lệch */}
      <B p={[0.14, 0.8, 0.26]} s={[0.1, 0.1, 0.1]} c={NHAN.gach} r={[0, 0.3, 0.0]} />
      <B p={[0.14, 0.855, 0.26]} s={[0.085, 0.012, 0.085]} c="#e9d2a8" r={[0, 0.3, 0]} cast={false} />
    </group>
  );
};

/** BÀN TRÒN NHỎ. Gốc = tâm bàn trên sàn. Cao 0,56, mặt bán kính 0,30. */
export const BanTronNho: React.FC<{pos?: V3; rotY?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0, seed = 3}) => { // kho:ok kho chỉ có bàn làm việc, bàn học; chưa có bàn tròn nhỏ ba chân
  const r = rnd(seed), GO = '#a97b4c', GO_TOI = '#7d5a37', GO_SANG = '#c79a62';
  const legs = [0, 2.094, 4.189].map((a) => ({a: a + (r() - 0.5) * 0.12, t: 0.13 + r() * 0.035, rr: 0.2 + (r() - 0.5) * 0.015}));
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* mặt bàn tiện: gờ dày hơi nhô, mép sáng */}
      <FacetLathe profile={[[0.01, 0.5], [0.285, 0.5], [0.302, 0.515], [0.302, 0.543], [0.282, 0.557]]} sides={18} color={GO_SANG} contact={false} tones={[0.82, 1.0, 1.1, 1.18]} />
      {/* vành đỡ dưới mặt */}
      <FacetLathe profile={[[0.01, 0.455], [0.215, 0.455], [0.215, 0.5]]} sides={14} color={GO_TOI} contact={false} tones={[0.9, 0.9]} />
      {/* ba chân doãng */}
      {legs.map((l, i) => (
        <group key={i} rotation={[0, -l.a, 0]}>
          <B p={[l.rr + 0.26 * Math.tan(l.t), 0.26, 0]} s={[0.04, 0.53, 0.04]} r={[0, 0, l.t]} c={i === 1 ? GO_TOI : GO} />
          <B p={[l.rr + 0.53 * Math.tan(l.t), 0.012, 0]} s={[0.055, 0.025, 0.055]} c="#4a3624" cast={false} />
        </group>
      ))}
      {/* kệ tròn dưới */}
      <FacetLathe profile={[[0.01, 0.2], [0.225, 0.2], [0.235, 0.212], [0.225, 0.226], [0.01, 0.226]]} sides={16} color={GO} contact={false} tones={[0.85, 1.0, 1.1, 1.1]} />
      {/* dấu vết đời sống: cốc gốm và hai cuốn sách xếp lệch */}
      <FacetLathe profile={[[0.034, 0.557], [0.04, 0.575], [0.043, 0.612]]} sides={10} color="#b9694a" pos={[0.1, 0, 0.06]} contact={false} tones={[0.88, 1.08]} />
      <B p={[0.145, 0.595, 0.06]} s={[0.012, 0.03, 0.026]} c="#9a523a" cast={false} />
      <B p={[-0.07, 0.568, -0.04]} s={[0.17, 0.022, 0.12]} r={[0, 0.3 + r() * 0.1, 0]} c="#3f6f68" />
      <B p={[-0.065, 0.589, -0.035]} s={[0.15, 0.02, 0.11]} r={[0, 0.5 + r() * 0.1, 0]} c="#d5b27a" />
      <B p={[-0.07, 0.568, -0.04]} s={[0.158, 0.014, 0.112]} r={[0, 0.3, 0]} c="#efe6cf" cast={false} />
      {/* một vòng nước đọng cạnh cốc */}
      <FacetLathe profile={[[0.045, 0.5575], [0.052, 0.5585]]} sides={10} color="#8a5f38" pos={[0.1, 0, 0.06]} contact={false} />
    </group>
  );
};

/** ĐÈN ĐỨNG CHỤP TRÒN. Gốc = tâm đế trên sàn. Cao 1,84; chụp giấy tròn bán kính 0,24 ở y 1,6. */
export const DenDungChupTron: React.FC<{pos?: V3; rotY?: number; seed?: number}> = ({pos = [0, 0, 0], rotY = 0, seed = 5}) => { // kho:ok kho chỉ có đèn cột phố, đèn lồng, đèn bàn; chưa có đèn đứng chụp giấy tròn
  const r = rnd(seed), CY = 1.6, R = 0.24, GIAY = '#f2e8cf', GIAY_TOI = '#ddd0b0', GO = '#9b7249', CAN = '#bfa57b';
  const ang = [-72, -52, -30, -8, 14, 36, 58, 76].map((d) => d * Math.PI / 180);
  const shade: [number, number][] = [[0.03, CY - R], ...ang.map((p): [number, number] => [R * Math.cos(p), CY + R * Math.sin(p)]), [0.03, CY + R * 0.995]];
  const band = (a0: number, a1: number): [number, number][] => [[R * Math.cos(a0) + 0.006, CY + R * Math.sin(a0)], [R * Math.cos((a0 + a1) / 2) + 0.006, CY + R * Math.sin((a0 + a1) / 2)], [R * Math.cos(a1) + 0.006, CY + R * Math.sin(a1)]];
  const bands: [number, number][] = [[-0.55, -0.42], [-0.18, -0.03], [0.22, 0.34], [0.55, 0.64]];
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* đế gỗ tiện, hai bậc */}
      <FacetLathe profile={[[0.175, 0], [0.185, 0.016], [0.17, 0.04], [0.09, 0.06], [0.035, 0.085], [0.03, 0.12]]} sides={14} color={GO} tones={[0.82, 1.0, 1.12, 1.0, 1.05]} />
      {/* cán mảnh và hai vòng đai */}
      <B p={[0, 0.8, 0]} s={[0.022, 1.36, 0.022]} c={CAN} />
      <B p={[0, 0.2, 0]} s={[0.04, 0.03, 0.04]} c={GO} cast={false} />
      <B p={[0, CY - R - 0.045, 0]} s={[0.04, 0.03, 0.04]} c={GO} cast={false} />
      {/* chụp giấy tròn hơi nghiêng, dải giấy quấn lệch */}
      <group position={[0, CY, 0]} rotation={[0.035, 0, -0.04]}>
        <group position={[0, -CY, 0]}>
          <FacetLathe profile={shade} sides={18} color={GIAY} contact={false} wobble={0.012} seed={seed} tones={[0.9, 0.95, 1, 1.04, 1.07, 1.05, 1.0, 0.97, 0.95]} />
          {bands.map(([a, b], i) => (
            <FacetLathe key={i} profile={band(a + (r() - 0.5) * 0.04, b + (r() - 0.5) * 0.04)} sides={18} color={GIAY_TOI} contact={false} tones={[1.0, 0.96]} />
          ))}
        </group>
      </group>
      {/* dấu vết đời sống: dây điện nằm trên sàn, có phích cắm */}
      {[[0.17, 0.03], [0.34, 0.1], [0.52, 0.07], [0.7, 0.16], [0.84, 0.2]].map(([x, z], i, arr) => {
        if (!i) return null;
        const [x0, z0] = arr[i - 1], L = Math.hypot(x - x0, z - z0);
        return <B key={i} p={[(x + x0) / 2, 0.008, (z + z0) / 2]} s={[L + 0.012, 0.014, 0.014]} r={[0, -Math.atan2(z - z0, x - x0), 0]} c="#5a4b3d" cast={false} />;
      })}
      <B p={[0.87, 0.016, 0.215]} s={[0.05, 0.032, 0.03]} r={[0, -0.5, 0]} c="#3a302a" cast={false} />
    </group>
  );
};
