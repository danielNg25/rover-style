// ẢNH XEM TRƯỚC của 10 món kho chung lấy từ tập phim-tv/mcu-ban-do-1, Daniel 10/12/2026: "có đưa".
// Cả 10 món là khối hay mảng dựng bằng code trong src/lib3/kitMcuBanDo1.tsx; không ảnh gen. Không import giá trị từ Catalog.tsx (tránh vòng import), chỉ lấy kiểu Prev.
import React from 'react';
import type {Prev} from './Catalog';
import {BeGang, BomStark, DayDen, HinhChieuAI, HoNo, KhoiCot, LoPhanUng, ManHinhLon, TuyetDong, VuNoPhang} from '../lib3/kitMcuBanDo1';

const d3 = (el: () => React.ReactNode, o: Partial<Extract<Prev, {k: '3d'}>> = {}): Prev => ({k: '3d', el, ...o});

export const MCUBD1_PREVIEWS: Record<string, Prev> = {
  'bom-stark-giot-nuoc-xam-canh-duoi-chu-stark': d3(() => <BomStark pos={[0, 0, 0]} nghieng={-0.3} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'lo-phan-ung-nho-vo-xam-loi-lo-nhat': d3(() => <group position={[0, 0.35, 0]}><LoPhanUng r={0.3} /></group>, {grade: 'brightInterior', turn: 0, elev: 0.05}),
  'khoi-hinh-chieu-luoi-xanh-lo-xoay-cham': d3(() => <HinhChieuAI pos={[0, 0.4, 0]} s={1} f={10} hanhTinh />, {grade: 'brightInterior', turn: 0, elev: 0.12}),
  'be-thep-gang-vo-cuc-vang-sau-vien-da': d3(() => <BeGang cao={0.64} />, {grade: 'brightInterior', turn: 0.4, elev: 0.12}),
  'man-hinh-lon-gan-mat-pho-khung-toi-hinh-phang-tu-sang': d3(() => <ManHinhLon pos={[0, 1.2, 0]} rotY={0} w={3} hinh="mat-na" seed={1} />, {grade: 'dayExterior', turn: 0.3, elev: 0.1}),
  'day-den-do-vang-vong-xuong-giua-hai-diem': d3(() => <DayDen a={[-1.8, 1.6, 0]} b={[1.8, 1.6, 0]} vong={0.5} n={13} seed={7} />, {grade: 'dayExterior', turn: 0.3, elev: 0.1}),
  'tuyet-giay-trang-dong-tren-go-hai-lop': d3(() => <TuyetDong p={[0, 0, 0]} w={1.4} d={0.5} rotY={0} />, {grade: 'dayExterior', turn: 0.4, elev: 0.25}),
  'cot-khoi-phang-xam-tim-ba-sac-dau-nam': d3(() => <KhoiCot id="kho" pos={[0, 0, 0]} w={4} h={7} seed={4} />, {grade: 'dayExterior', turn: 0, elev: 0.05}),
  'vu-no-phang-do-cam-vang-dong-tam-loi-kem': d3(() => <VuNoPhang id="kho" pos={[0, 0, 0]} w={6} seed={6} />, {grade: 'dayExterior', turn: 0, elev: 0.05}),
  'ho-no-dat-nau-xam-ba-vong-vai-manh-dat-van': d3(() => <HoNo pos={[0, 0]} r={[1.15, 0.5]} seed={3} rot={0.1} />, {grade: 'dayExterior', turn: 0.2, elev: 0.55}),
};
