// LỚP XA TỪ TRANH CODEX: vẽ các dải nền (núi, đồi, rặng cây, dãy nhà) đã gen bằng Codex lên MỘT tấm <Plate>.
// Chép nguyên văn từ kenh/lich-su/lib/lopXaAnh.tsx (kênh lịch sử, 26/11/2026, phiếu Đ2) vào phần chung theo phiếu P1130-02 (Daniel duyệt 30/11/2026),
// để các dải nền xa của kho chung có cách gọi. Kênh lịch sử vẫn dùng bản riêng của mình.
// Mỗi dải một sắc phẳng (không sống dọc chia hai màu). Tranh nằm ở chung/public/<thư mục>/; dải là PNG nền trong suốt cắt bằng tools/cut.py.
//   <LopXaAnh id="bnt-xa-ngay" d={420} from={e} order={-3} lop={[{src: 'einstein-do/bnt-nuixa-1.png', day: 60, cao: 230, rong: 2400}, ...]} />
//     day: toạ độ y của chân dải trong tấm 1600x900 (gốc ở TÂM khung, y xuống dưới dương; chân dải nằm dưới đường chân trời nên bị mặt đất che);
//     cao, rong: cỡ vẽ; lat: lật ngang (dùng khi lát hai tấm để khỏi lặp); x: lệch ngang; nhuom/alpha: nhuộm cùng một họ màu (trời tối giữa ngày).
//     Mỗi lớp xa gần là một <LopXaAnh> RIÊNG ở độ xa riêng (luật cứng 3): không gộp hai dải xa gần khác nhau vào một tấm.
import React, {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import {Plate} from './depth';

type V3 = [number, number, number];
export type LopAnh = {src: string; day: number; cao: number; rong: number; x?: number; lat?: boolean; go?: number; nhuom?: string; alpha?: number; chop?: [number, number][]};   // chop: đỉnh [x, y] theo px của ảnh gốc; mỗi đỉnh một chỏm tuyết mép gãy, chỉ phủ lên phần có núi

const useAnh = (srcs: string[]): HTMLImageElement[] | null => {
  const key = srcs.join('|');
  const [imgs, setImgs] = useState<HTMLImageElement[] | null>(null);
  const [h] = useState(() => delayRender('lop-xa-anh'));
  useEffect(() => {
    let alive = true;
    Promise.all(srcs.map((s) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(s)); i.src = staticFile(s); })))
      .then((r) => { if (alive) { setImgs(r); continueRender(h); } });
    return () => { alive = false; };
  }, [key]);
  return imgs;
};

export const LopXaAnh: React.FC<{id: string; d: number; from: V3; lop: LopAnh[]; order?: number}> = ({id, d, from, lop, order = -3}) => {
  const imgs = useAnh(lop.map((l) => l.src));
  if (!imgs) return null;
  const paint = (c: CanvasRenderingContext2D) => {
    c.translate(800, 450);
    lop.forEach((l, i) => {
      const im = imgs[i], off = document.createElement('canvas'); off.width = im.width; off.height = im.height;
      const o = off.getContext('2d')!; o.drawImage(im, 0, 0);
      if (l.go) { const sv = document.createElement('canvas'); sv.width = im.width; sv.height = im.height; sv.getContext('2d')!.drawImage(im, 0, 0); o.globalCompositeOperation = 'destination-in'; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => o.drawImage(sv, dx * l.go!, dy * l.go!)); o.globalCompositeOperation = 'source-over'; }
      const tuyet = () => { if (!l.chop) return; o.save(); o.globalCompositeOperation = 'source-atop'; o.fillStyle = night ? '#c9d0ea' : '#eef0f7'; o.globalAlpha = 0.96;
        l.chop.forEach(([px, py], k) => { const r = 1 + 0.25 * k, zz = [62, 44, 66, 42, 60, 46, 64].map((v) => v * r); o.beginPath(); o.moveTo(px - 230 * r, py - 40);
          zz.forEach((dy, j) => o.lineTo(px - 126 * r + j * 42 * r, py + dy * 0.85)); o.lineTo(px + 230 * r, py - 40); o.closePath(); o.fill(); }); o.restore(); };
      const night = (l.alpha ?? 0) >= 0.7; if (night) tuyet();
      if (l.nhuom) { o.globalCompositeOperation = 'source-atop'; o.globalAlpha = l.alpha ?? 0.6; o.fillStyle = l.nhuom; o.fillRect(0, 0, off.width, off.height); }
      if (!night) tuyet();
      c.save(); c.translate(l.x ?? 0, l.day); if (l.lat) c.scale(-1, 1);
      c.drawImage(off, -l.rong / 2, -l.cao, l.rong, l.cao); c.restore();
    });
  };
  return <Plate id={id} d={d} from={from} paint={paint} fog={false} order={order} />;
};
