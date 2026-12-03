// ẢNH XEM TRƯỚC của 64 món kho chung lấy từ tập lich-su/buffett (Warren Buffett), phiếu kho buffett (Daniel 02/12/2026: "ok"; 03/12: "Cho ghi vào kho").
// Chỉ món đã lên hình trong tập (đồ cứng ở tiệm tạp hoá và đồ ngoài trời Hop3D ghi là khối đùn), cỡ lấy theo code tập. Ảnh ở public/buffett-do/<id>.png.
// Sinh bởi kenh/lich-su/tap/buffett/kho-xin/lam_kho_buffett.py; không import giá trị từ Catalog.tsx (tránh vòng import), chỉ lấy kiểu Prev.
// Bỏ so với danh sách gửi Daniel (77): 9 khối đùn ra phồng như gối và 4 dải vẽ cả trời hoặc có vệt (phiên chính soát ảnh xem trước).
import React from 'react';
import type {Prev} from './Catalog';
import {KhoiDun, KhoiTien} from '../lib3/khoiTuAnh';
import {Pic2D} from '../lib3/flat';

type Vung = [number, number, number, number];
type O = {depth?: number; bo?: number; bz?: number; seg?: number; vung?: Vung; ngang?: boolean};
type Mon = [string, 'dun' | 'tien' | 'phang' | 'xa', number, number, O?];   // id, kiểu dựng, rộng (m), cao/rộng của ảnh, thông số khối
const P = 'buffett-do/';
// Khung máy của ảnh xem trước canh TRƯỚC khi ảnh tải xong, nên tấm phẳng có một khung ẩn đúng cỡ.
const Phang: React.FC<{id: string; w: number; ar: number; nen?: boolean}> = ({id, w, ar, nen}) => <>
  <mesh position={[0, (w * ar) / 2, 0]}><planeGeometry args={[w, w * ar]} /><meshBasicMaterial transparent opacity={0} depthWrite={false} /></mesh>
  <Pic2D src={P + id + '.png'} w={w} pos={[0, 0, 0]} cast={!nen} contact={!nen} />
</>;
const xem = ([id, k, w, ar, o = {}]: Mon): Prev => {
  if (k === 'dun') return {k: '3d', el: () => <KhoiDun src={P + id + '.png'} w={w} ar={ar} depth={o.depth ?? 0.3} bo={o.bo} bz={o.bz} seg={o.seg} vung={o.vung} rotY={0.45} />, elev: 0.16};
  if (k === 'tien') return {k: '3d', el: () => <KhoiTien src={P + id + '.png'} w={w} ar={ar} vung={o.vung} ngang={o.ngang} rotY={0.3} />, elev: 0.16};
  if (k === 'xa') return {k: '3d', el: () => <Phang id={id} w={Math.min(w, 7)} ar={ar} nen />, elev: 0.05};
  return {k: '3d', el: () => <Phang id={id} w={w} ar={ar} />};
};
const MON: Mon[] = [
  ['moc-chia-khoa-gia-go', 'dun', 0.16, 161 / 270, {"depth": 0.03, "bo": 0.006}],
  ['den-dung-chao-kem-than-toi', 'tien', 0.46, 387 / 121],
  ['khung-anh-gia-dinh-doi', 'dun', 0.22, 208 / 247, {"depth": 0.03, "bo": 0.008}],
  ['khung-anh-nho-hai-nguoi', 'dun', 0.22, 163 / 125, {"depth": 0.03, "bo": 0.012}],
  ['chong-bay-lon-sot', 'dun', 0.34, 424 / 620, {"depth": 0.25, "bo": 0.012}],
  ['may-tinh-tien-co-dong', 'dun', 0.45, 440 / 517, {"depth": 0.35, "bo": 0.012}],
  ['gia-go-ba-chai', 'dun', 0.3, 428 / 499, {"depth": 0.2, "bo": 0.012}],
  ['chai-nuoc-nau-nhan-do-tron', 'phang', 0.1, 486 / 177],
  ['bong-den-treo-day', 'phang', 0.14, 470 / 168],
  ['dong-ho-tron-treo-tuong-vien-nau', 'phang', 0.42, 400 / 400],
  ['ap-phich-chai-ruou-nen-kem', 'phang', 0.62, 450 / 323],
  ['dong-xu-bac-mat-nguoi', 'phang', 0.1, 192 / 192],
  ['thanh-keo-cao-su-giay-xanh', 'phang', 0.13, 293 / 387],
  ['day-pho-gach-do-mot-tang-mai-hien-soc', 'xa', 19, 351 / 2495],
  ['cot-dien-go-don-gian', 'phang', 0.9, 314 / 140],
  ['cot-xoay-tho-cat-toc', 'dun', 0.34, 643 / 201, {"depth": 0.2, "bo": 0.012}],
  ['may-pinball-chan-xanh-tham', 'dun', 0.84, 666 / 348, {"depth": 0.6, "bo": 0.012}],
  ['sap-bao-go-xanh-reu-mai-doc', 'dun', 2.1, 668 / 637, {"depth": 0.9, "bo": 0.012}],
  ['mang-nuoc-go-ngoai-troi', 'dun', 2, 261 / 1021, {"depth": 0.5, "bo": 0.012}],
  ['cay-tan-xoe-giay-cat-a', 'phang', 3.6, 406 / 328],
  ['cay-tan-doc-giay-cat', 'phang', 3.2, 431 / 182],
  ['cay-tan-rong-than-to', 'phang', 4, 429 / 480],
  ['cay-tan-lech-phai', 'phang', 3.4, 371 / 357],
  ['cay-nho-tan-tron-giay-cat', 'phang', 1.8, 303 / 206],
  ['bui-giay-cat-tron', 'phang', 1.3, 240 / 312],
  ['bui-giay-cat-co-hoa-kem', 'phang', 0.55, 232 / 327],
  ['bui-giay-cat-dai-thap', 'phang', 1.3, 207 / 430],
  ['khom-co-vang-cao-giay-cat', 'phang', 1.2, 327 / 312],
  ['khom-co-xanh-cao-giay-cat', 'phang', 1.2, 298 / 270],
  ['khom-co-vang-ngua-giay-cat', 'phang', 1.2, 260 / 380],
  ['bui-co-ba-la-giay-cat', 'phang', 1.2, 183 / 412],
  ['day-pho-xam-xanh-cay-tron-xa', 'xa', 77, 430 / 2658],
  ['doi-xanh-vang-thoai-giay-cat', 'xa', 90, 271 / 2605],
  ['rang-cay-chuong-trai-do-silo', 'xa', 70, 280 / 2606],
  ['nha-go-nau-mai-dau-hoi-ong-khoi-gach', 'phang', 1.9, 562 / 594],
  ['nha-ghep-kem-mai-xam-ong-khoi', 'phang', 2.1, 599 / 609],
  ['nha-go-xanh-reu-hien-cot-lan-can', 'phang', 4.4, 425 / 832],
  ['nha-nho-xam-mai-den', 'phang', 1.6, 331 / 338],
  ['day-nha-pho-gach-cay-lon-gan', 'xa', 5.2, 353 / 1332],
  ['ban-lam-viec-go-ngan-keo', 'dun', 1.5, 423 / 902, {"depth": 0.7, "bo": 0.012}],
  ['ghe-xoay-go-co-tua-nan', 'dun', 0.8, 423 / 417, {"depth": 0.3, "bo": 0.012}],
  ['tu-ho-so-go-bon-ngan', 'dun', 0.5, 535 / 206, {"depth": 0.45, "bo": 0.012}],
  ['bang-den-go-chan-ba-giac', 'dun', 1, 461 / 399, {"depth": 0.06, "bo": 0.012}],
  ['cua-go-nau-kinh-mo-ho', 'dun', 0.95, 733 / 360, {"depth": 0.08, "bo": 0.012}],
  ['khung-tranh-go-nau-ruot-kem-trong', 'dun', 0.46, 344 / 276, {"depth": 0.03, "bo": 0.012}],
  ['gia-treo-mu-moc-dong', 'phang', 0.72, 217 / 492],
  ['ghe-go-nan-dung-mat-ngoi-vang', 'dun', 0.6, 409 / 269, {"depth": 0.08, "bo": 0.012}],
  ['thung-rac-kim-loai-xam', 'tien', 0.32, 292 / 238],
  ['den-ban-nha-bang-xanh-la', 'tien', 0.19, 302 / 270],
  ['dien-thoai-ban-quay-so-den', 'dun', 0.2, 269 / 352, {"depth": 0.16, "bo": 0.012}],
  ['ong-nghe-dien-thoai-day-xoan', 'phang', 0.22, 242 / 384],
  ['lon-do-trang-khong-chu', 'tien', 0.065, 260 / 150],
  ['to-bao-chu-gia-vach-xam', 'phang', 0.22, 286 / 302],
  ['cuon-bao-buoc-day-gai', 'tien', 0.26, 267 / 391, {"ngang": true}],
  ['may-det-khung-sat-1', 'dun', 1.8, 645 / 773, {"depth": 0.32, "bo": 0.012}],
  ['may-det-khung-sat-2', 'dun', 1.86, 383 / 651, {"depth": 0.32, "bo": 0.012}],
  ['may-det-khung-sat-3', 'dun', 1.86, 592 / 729, {"depth": 0.32, "bo": 0.012}],
  ['may-det-khung-sat-4', 'dun', 1.62, 655 / 643, {"depth": 0.32, "bo": 0.012}],
  ['may-det-khung-sat-5', 'dun', 1.56, 665 / 589, {"depth": 0.32, "bo": 0.012}],
  ['may-det-khung-sat-6', 'dun', 1.8, 591 / 773, {"depth": 0.32, "bo": 0.012}],
  ['day-curoa-da-nho', 'phang', 0.3, 517 / 90],
  ['day-curoa-da-vong-cong', 'phang', 0.5, 603 / 162],
  ['day-curoa-da-vong-dai', 'phang', 0.34, 923 / 136],
  ['cuon-vai-nam-ngang', 'tien', 0.95, 210 / 609, {"ngang": true}],
];
export const BUFFETT_PREVIEWS: Record<string, Prev> = Object.fromEntries(MON.map((m) => [m[0], xem(m)]));
