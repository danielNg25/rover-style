// ẢNH XEM TRƯỚC của 112 món kho chung lấy từ tập phim-tv/kyhuyen-1 (Bộ Tứ Khải Huyền của Doom), phiếu kho kyhuyen-1 (Daniel 06/12/2026: "cả A và B").
// Món khối code (95): gọi component trong src/lib3/kitKyhuyen<Bối cảnh>.tsx với tham số đã lên hình trong tập; món phẳng và dải nền xa (17): ảnh ở public/kyhuyen-do/<id>.png (đã khử viền hồng).
// Sinh bởi kenh/phim-tv/tap/kyhuyen-1/kho-xin/lam_kho_kyhuyen1.py; không import giá trị từ Catalog.tsx (tránh vòng import), chỉ lấy kiểu Prev.
import React from 'react';
import type {Prev} from './Catalog';
import {Pic2D} from '../lib3/flat';
import {DongGachVuaVun, GheGoDo, GiuongSatTroKhung, TuGoNghieng, VanRoi} from '../lib3/kitKyhuyenCanHoSokovia';
import {CongSatRi, DaVunPheLieu, KhoangGrandmaster, SkDongPheLieu, SkRaoChan, SkThungDau, TuongVongKhanDai} from '../lib3/kitKyhuyenDauTruongSakaar';
import {ChienHamKree, ChienHamLon, Darkhold, GuongKhungDa, MayBayThu, Quinjet, Tesseract} from '../lib3/kitKyhuyenDungLai';
import {CauVom, HalaChauPhaLe, HalaCotDen, HalaThap, HalaTuongThap, TriTueToiCao} from '../lib3/kitKyhuyenHala';
import {BanLamViecKimLoai, CuaThepTron, CuonDayCap, HbChongThung, HbGheDau, HbTuKim, ManHinhNhipTim, MayQuayChanBa} from '../lib3/kitKyhuyenHamBanner';
import {KolChumXoBinh, KolGheDau, KolXeDap, NhaMotTangMaiTon, NhaVoiBong} from '../lib3/kitKyhuyenKolkata';
import {BienHieuNghieng, DongBeTongCocSat, NhaBeTongNhieuTang, NhaMaiNgoiVo, NhaThoVaThapNut, XeLatChay2} from '../lib3/kitKyhuyenPhoDoNat';
import {BanTronNho, CuaSoRong3O, DenDungChupTron, DenThaChupTron, GheBanhXanhNgoc, GheCaoTreEm, KeSachThap, SofaThapXanhNgoc} from '../lib3/kitKyhuyenPhongKhachF4';
import {BanKimLoai, BanMo, BangTrangSoDo, BeThoiGian, DayTuDoTrang, GheDauKimLoai, GiaMayDoXam, KinhLupCoDen, LinhKienBinh, PtnCuonCap, QuyenTruong, ThungCatTong, XeDayDungCu} from '../lib3/kitKyhuyenPhongThiNghiem';
import {CotVangDong, CuaSoVuTru, SanVoDamXoan, TaBanDieuKhien, TaThungDo, TaTuongSap} from '../lib3/kitKyhuyenTauAsgard';
import {CauThangHaiNhanh, ChongSachDa, CotDaDai, CuaSoTronHoaVan, DenDauSat, DenLongSat, GuongDong, TdCauThangDa, TdGheDaiGo, TdThungGo} from '../lib3/kitKyhuyenThanDien';
import {HangRaoTrang, NhaGoHaiTang, WvHopThu, WvVom} from '../lib3/kitKyhuyenWestview';
import {CuaDenKhoetNui, DayBacDa, DongDaDo, MomDaVaiVuong, TangDaTron, TuongDaTrumMu, WdgCotDaGay, WdgDayCot, WdgHaiVomDo, WdgKhoiDaBangRang} from '../lib3/kitKyhuyenWundagore';

const d3 = (el: () => React.ReactNode, o: Partial<Extract<Prev, {k: '3d'}>> = {}): Prev => ({k: '3d', el, ...o});
const P = 'kyhuyen-do/';
// Khung máy của ảnh xem trước canh TRƯỚC khi ảnh tải xong, nên tấm phẳng có một khung ẩn đúng cỡ.
const Phang: React.FC<{id: string; w: number; ar: number; nen?: boolean}> = ({id, w, ar, nen}) => <>
  <mesh position={[0, (w * ar) / 2, 0]}><planeGeometry args={[w, w * ar]} /><meshBasicMaterial transparent opacity={0} depthWrite={false} /></mesh>
  <Pic2D src={P + id + '.png'} w={w} pos={[0, 0, 0]} cast={!nen} contact={!nen} />
</>;
const phang = (id: string, w: number, ar: number): Prev => d3(() => <Phang id={id} w={w} ar={ar} />);
const xa = (id: string, ar: number): Prev => d3(() => <Phang id={id} w={7} ar={ar} nen />, {elev: 0.05});

export const KYHUYEN1_PREVIEWS: Record<string, Prev> = {
  'tu-go-nau-hai-canh-nghieng-mot-canh-mo-ta-ao-tho-ra': d3(() => <TuGoNghieng seed={11} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'ghe-go-gay-chan-lat-nghieng-vun-chan-tren-san': d3(() => <GheGoDo seed={5} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'dong-gach-vua-vun-do-lan-giay-dan-tuong-soc': d3(() => <DongGachVuaVun seed={7} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'dong-van-go-cu-gay-gac-len-cuc-vua': d3(() => <VanRoi pos={[0, 0, 0]} rotY={0.5} s={1} seed={7} />, {grade: 'dayExterior', turn: 0, elev: 0.18}),
  'giuong-sat-chan-cao-tro-khung-dem-tran': d3(() => <GiuongSatTroKhung pos={[0, 0, 0]} rotY={0} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'cong-vom-trong-khoi-tuong-thep-xam-hai-canh-song-sat-ri': d3(() => <CongSatRi pos={[0, 0, 0]} rotY={0} ang={0} seed={1} xich={true} so={'7'} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'rao-sat-thap-tam-chan-dinh-tan-giua-cot-vuong': d3(() => <SkRaoChan pos={[0, 0, 0]} rotY={0} seed={5} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'dong-phe-lieu-tam-sat-gap-lop-banh-rang-ri': d3(() => <SkDongPheLieu pos={[0, 0, 0]} rotY={0} seed={8} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'hai-thung-dau-sat-dung-sat-nhau-cam-ri-vang-nghe': d3(() => <SkThungDau pos={[0, 0, 0]} rotY={0} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'mep-san-da-nau-hong-chong-tam-sat-lop-banh-rang': d3(() => <DaVunPheLieu pos={[0, 0, 0]} rotY={0.5} seed={4} />, {grade: 'dayExterior', turn: 0, elev: 0.18}),
  'cau-vom-phang-mot-hai-nhip-mat-cau-phang': d3(() => <CauVom pos={[0, 0, 0]} rotY={0} span={5} seed={3} arches={1} c={'#2c6e96'} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'tuong-da-thap-mat-tren-vat-doc-vach-luc': d3(() => <HalaTuongThap pos={[0, 0, 0]} rotY={0} L={4.2} seed={3} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'cot-den-tron-vien-tuong-dau-den-tron-trang-nga': d3(() => <HalaCotDen pos={[0, 0, 0]} rotY={0} h={1.25} seed={2} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'cua-thep-tron-kieu-ket-sat-tay-quay-dinh-tan': d3(() => <CuaThepTron pos={[0, 0, 0]} rotY={0} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'ban-lam-viec-kim-loai-xam-phang-hien-dai': d3(() => <BanLamViecKimLoai pos={[0, 0, 0]} rotY={0} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'man-hinh-theo-doi-nhip-tim-tren-chan-dung': d3(() => <ManHinhNhipTim pos={[0, 0, 0]} rotY={0} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'tu-sat-cao-hai-canh-khe-thoang-nhan-vang-dan-lech': d3(() => <HbTuKim pos={[0, 0, 0]} rotY={0} seed={4} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'hai-thung-xam-lon-chong-lech-hop-bia-cuon-bang-dinh': d3(() => <HbChongThung pos={[0, 0, 0]} rotY={0} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'ghe-dau-sat-mat-tron-dem-mong-bon-chan-vong-giang': d3(() => <HbGheDau pos={[0, 0, 0]} rotY={0} seed={6} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'may-quay-cu-tren-chan-ba-chan-tay-xoay': d3(() => <MayQuayChanBa pos={[0, 0, 0]} rotY={0.5} s={1} seed={3} />, {grade: 'brightInterior', turn: 0, elev: 0.18}),
  'cuon-day-cap-dien-tren-khung-tang-quan-hai-ma': d3(() => <CuonDayCap pos={[0, 0, 0]} rotY={0.5} s={1} seed={5} />, {grade: 'brightInterior', turn: 0, elev: 0.18}),
  'nha-hai-tang-voi-bong-vang-va-xanh-ngoc-lo-gach': d3(() => <NhaVoiBong pos={[0, 0, 0]} rotY={0} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'nha-mot-tang-vua-xanh-ngoc-bong-mai-ton-gi-hai-mai': d3(() => <NhaMotTangMaiTon pos={[0, 0, 0]} rotY={0} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'ghe-dau-go-mat-vuong-hai-van': d3(() => <KolGheDau pos={[0, 0, 0]} rotY={0} seed={3} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'cum-chum-dat-nung-ba-co-xo-binh-nuoc-coc-thiec': d3(() => <KolChumXoBinh pos={[0, 0, 0]} rotY={0} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'xe-dap-tho-cu-nhin-ngang-khung-nau-olive-bong-son': d3(() => <KolXeDap pos={[0, 0, 0]} rotY={0} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'nha-be-tong-nhieu-tang-vo-mang-lo-gay-cua-so-deu': d3(() => <NhaBeTongNhieuTang pos={[0, 0, 0]} rotY={-0.5} />, {grade: 'dayExterior', turn: 0, elev: 0.18}),
  'nha-hai-tang-mai-ngoi-co-vo-mang-mai-va-tuong': d3(() => <NhaMaiNgoiVo pos={[0, 0, 0]} rotY={-0.45} />, {grade: 'dayExterior', turn: 0, elev: 0.18}),
  'nha-tho-mai-ngoi-cua-vom-nhon-kem-thap-chuong-gay-chop': d3(() => <NhaThoVaThapNut pos={[0, 0, 0]} rotY={-0.45} />, {grade: 'dayExterior', turn: 0, elev: 0.18}),
  'mang-tuong-gay-can-sat-chia-bien-treo-mot-day-cot-den-cong': d3(() => <BienHieuNghieng pos={[0, 0, 0]} rotY={-0.62} />, {grade: 'dayExterior', turn: 0, elev: 0.18}),
  'xe-con-lat-ngua-chay-xem-banh-chia-len': d3(() => <XeLatChay2 pos={[0, 0, 0]} rotY={-0.5} s={1} />, {grade: 'dayExterior', turn: 0, elev: 0.18}),
  'dong-be-tong-gay-lan-coc-sat-nhon': d3(() => <DongBeTongCocSat pos={[0, 0, 0]} rotY={-0.5} s={1} />, {grade: 'dayExterior', turn: 0, elev: 0.18}),
  'cua-so-rat-rong-chia-ba-o-khung-go-manh': d3(() => <CuaSoRong3O pos={[0, 0, 0]} rotY={0} seed={3} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'ke-sach-thap-dung-san-hai-ngan-lech-sach-day-mau': d3(() => <KeSachThap pos={[0, 0, 0]} rotY={0} seed={7} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'den-tha-chup-giay-tron-trang-quan-day-giay': d3(() => <DenThaChupTron pos={[0, 0, 0]} rotY={0} seed={5} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'ghe-banh-boc-nem-xanh-ngoc-chan-go-loe-goi-vang': d3(() => <GheBanhXanhNgoc seed={3} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'sofa-thap-ba-cho-xanh-ngoc-chan-go-loe-goi-gach-chan-gap': d3(() => <SofaThapXanhNgoc seed={5} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'ghe-cao-tre-em-go-nhat-tua-ba-thanh-khay-coc-do': d3(() => <GheCaoTreEm seed={7} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'ban-tron-nho-mat-tron-chan-mang-cao-0-56': d3(() => <BanTronNho pos={[0, 0, 0]} rotY={0} seed={3} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'den-dung-chup-giay-tron-de-tron-cao-1-84': d3(() => <DenDungChupTron pos={[0, 0, 0]} rotY={0} seed={5} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'bang-trang-khung-nhom-so-do-nguyen-tu-do-thi': d3(() => <BangTrangSoDo pos={[0, 0, 0]} rotY={0} seed={4} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'day-bon-tu-kim-loai-trang-khe-thong-gio-tu-he-canh': d3(() => <DayTuDoTrang pos={[0, 0, 0]} rotY={0} seed={9} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'gia-may-do-xam-bon-chan-man-hinh-dao-dong-thanh-truot': d3(() => <GiaMayDoXam pos={[0, 0, 0]} rotY={0} seed={6} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'ban-kim-loai-lon-dai-2-1-chan-vuong-mat-xam': d3(() => <BanKimLoai pos={[0, 0, 0]} rotY={0} seed={7} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'kinh-lup-co-den-tay-don-de-tron-tren-ban': d3(() => <KinhLupCoDen pos={[0, 0, 0]} rotY={0} seed={11} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'khay-linh-kien-dien-tu-va-binh-thuy-tinh-tren-ban': d3(() => <LinhKienBinh pos={[0, 0, 0]} rotY={0} seed={13} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'ban-mo-tren-tru-va-den-mo-treo-tran-dai-1-9': d3(() => <BanMo pos={[0, 0, 0]} rotY={0} seed={9} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'ghe-dau-kim-loai-dem-tron-cao-0-63': d3(() => <GheDauKimLoai pos={[0, 0, 0]} rotY={0} seed={4} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'xe-day-dung-cu-hai-tang-tay-day-dai-0-86': d3(() => <XeDayDungCu pos={[0, 0, 0]} rotY={0} seed={7} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'thung-cac-tong-mo-nap-kem-cuon-day-den': d3(() => <ThungCatTong pos={[0, 0, 0]} rotY={0} seed={9} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'cuon-cap-tren-ban-phong-thi-nghiem': d3(() => <PtnCuonCap pos={[0, 0, 0]} rotY={0} seed={7} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'cua-so-vom-nhon-khung-vang-dong-nhin-ra-vu-tru': d3(() => <CuaSoVuTru pos={[0, 0, 0]} rotY={0.5} />, {grade: 'dayExterior', turn: 0, elev: 0.18}),
  'manh-tuong-thep-sap-lo-vo-lo-hai-dam-i-xoan': d3(() => <TaTuongSap pos={[0, 0, 0]} rotY={0} seed={7} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'ban-dieu-khien-mat-nghieng-vo-nua-man-hinh-den-ho-phach': d3(() => <TaBanDieuKhien pos={[0, 0, 0]} rotY={0} seed={11} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'thung-kim-loai-do-nam-nghieng-nap-van-ong-roi-ra': d3(() => <TaThungDo pos={[0, 0, 0]} rotY={0} seed={13} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'manh-san-vo-mep-nhon-hai-dam-dong-gap-khuc-dinh-tan-roi': d3(() => <SanVoDamXoan pos={[0, 0, 0]} rotY={0.5} s={1} seed={7} />, {grade: 'dayExterior', turn: 0, elev: 0.18}),
  'guong-lon-khung-dong-tren-be-da-co-thanh-chong-sau-lung': d3(() => <GuongDong pos={[0, 0, 0]} rotY={0} vo={false} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'cot-da-tron-to-chan-vat-hai-bac-ba-dai-dong': d3(() => <CotDaDai pos={[0, 0, 0]} rotY={0} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'den-dau-sat-chau-loe-gan-tuong-ngon-lua-vang': d3(() => <DenDauSat pos={[0, 0, 0]} rotY={0} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'cau-thang-da-xay-sau-bac-mon-lom-reu-chan-nen-chay-do': d3(() => <TdCauThangDa pos={[0, 0, 0]} rotY={0} seed={5} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'ghe-dai-go-thap-hai-chan-tam-van-khoet-chu-u': d3(() => <TdGheDaiGo pos={[0, 0, 0]} rotY={0} seed={8} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'hai-thung-go-khung-neo-cheo-chong-lech-nap-ho-mot-van': d3(() => <TdThungGo pos={[0, 0, 0]} rotY={0} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'chong-sach-da-bia-da-nhieu-quyen-nghieng-nam': d3(() => <ChongSachDa pos={[0, 0, 0]} rotY={0} seed={5} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'den-long-sat-xach-tay-dat-nen-kinh-sang': d3(() => <DenLongSat pos={[0, 0, 0]} rotY={0} seed={3} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'cau-thang-lon-hai-nhanh-chieu-nghi-sat-tuong-lan-can': d3(() => <CauThangHaiNhanh pos={[0, 0, 0]} rotY={-0.5} s={1} seed={7} />, {grade: 'brightInterior', turn: 0, elev: 0.18}),
  'nha-go-hai-tang-son-mau-phan-mai-doc-ong-khoi-gach': d3(() => <NhaGoHaiTang pos={[0, 0, 0]} rotY={0} v={'vang'} seed={5} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'hang-rao-trang-coc-nhon-thang-ngoai-o': d3(() => <HangRaoTrang pos={[0, 0, 0]} rotY={0} seed={3} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'hop-thu-nap-cong-do-gach-tren-cot-go-kem-la-thu-co': d3(() => <WvHopThu pos={[0, 0, 0]} rotY={0} seed={4} co={true} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'cua-den-khoet-vao-chan-nui-hai-tru-vuong-xa-chu-o-toi': d3(() => <CuaDenKhoetNui pos={[0, 0, 0]} rotY={0} seed={4} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'day-bac-da-rong-hai-thanh-bac-9-bac': d3(() => <DayBacDa pos={[0, 0, 0]} rotY={0} seed={6} n={9} W={4.8} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'tuong-da-nguoi-trum-mu-chong-kiem-tren-be-vuong': d3(() => <TuongDaTrumMu pos={[0, 0, 0]} rotY={0} seed={8} s={1} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'day-cot-da-tron-nhieu-dot-co-xa-ngang-de-vuong': d3(() => <WdgDayCot pos={[0, 0, 0]} rotY={0} seed={7} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'hai-vom-cuon-da-do-mot-vom-con-mot-vom-sap': d3(() => <WdgHaiVomDo pos={[0, 0, 0]} rotY={0} seed={5} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'khoi-da-vuong-chay-bang-rang-cua-cam-ben-trai': d3(() => <WdgKhoiDaBangRang pos={[0, 0, 0]} rotY={0} seed={3} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'dong-nam-khoi-da-tua-nhau-xam-tim-mot-mang-toi-phang': d3(() => <DongDaDo pos={[0, 0, 0]} rotY={0} seed={11} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'tang-da-tron-bo-chan-rong-vai-phinh-dinh-cat-doc': d3(() => <TangDaTron pos={[0, 0, 0]} rotY={0} s={1} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'mom-da-vai-vuong-mat-tren-phang-rong-bac-thap-chan-trai': d3(() => <MomDaVaiVuong pos={[0, 0, 0]} rotY={0} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'cot-da-co-gay-ngoai-troi-dung-va-nam': d3(() => <WdgCotDaGay pos={[0, 0, 0]} rotY={0} seed={4} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'may-bay-phan-luc-thu-nghiem-nhin-ngang-buong-lai-ho': d3(() => <MayBayThu p={[0, 0, 0]} s={1} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'trang-vanh-kem-co-hanh-tinh-vanh-lon-hai-ho-sau': phang('trang-vanh-kem-co-hanh-tinh-vanh-lon-hai-ho-sau', 19, 507 / 733),
  'trang-tron-kem-nhieu-ho-nho-vua': phang('trang-tron-kem-nhieu-ho-nho-vua', 7, 262 / 262),
  'trang-tron-kem-nho-nhieu-ho-li-ti': phang('trang-tron-kem-nho-nhieu-ho-li-ti', 4.4, 149 / 150),
  'thap-phe-lieu-cao-thung-dau-banh-rang-tam-sat-mau-sac-so-1': phang('thap-phe-lieu-cao-thung-dau-banh-rang-tam-sat-mau-sac-so-1', 8, 779 / 334),
  'thap-phe-lieu-thap-xanh-cam-thung-vang-banh-rang-tim': phang('thap-phe-lieu-thap-xanh-cam-thung-vang-banh-rang-tim', 6.6, 609 / 247),
  'thap-phe-lieu-thap-xanh-vang-thung-tim-tren-dinh': phang('thap-phe-lieu-thap-xanh-vang-thung-tim-tren-dinh', 8.6, 529 / 328),
  'dong-phe-lieu-co-can-cau-gi-thung-xanh-banh-rang': phang('dong-phe-lieu-co-can-cau-gi-thung-xanh-banh-rang', 10.5, 485 / 386),
  'dong-phe-lieu-thap-co-xanh-tam-sat-vang-tim': phang('dong-phe-lieu-thap-co-xanh-tam-sat-vang-tim', 8.2, 420 / 324),
  'thap-phe-lieu-thung-xanh-banh-rang-cam-tam-vang-tim': phang('thap-phe-lieu-thung-xanh-banh-rang-cam-tam-vang-tim', 7.8, 604 / 368),
  'co-do-sam-rach-doi-vien-vang-cot-go-nam-sau-nghieng': phang('co-do-sam-rach-doi-vien-vang-cot-go-nam-sau-nghieng', 1.9, 321 / 641),
  'dai-phe-lieu-xa-tim-bui-rang-cua-banh-rang-ong-khoi': xa('dai-phe-lieu-xa-tim-bui-rang-cua-banh-rang-ong-khoi', 269 / 2531),
  'day-nha-mai-bang-vang-cat-nhieu-tang-co-bon-nuoc-xa': xa('day-nha-mai-bang-vang-cat-nhieu-tang-co-bon-nuoc-xa', 494 / 1220),
  'nui-lon-xam-tim-dinh-gay-mot-suon-toi': xa('nui-lon-xam-tim-dinh-gay-mot-suon-toi', 584 / 1778),
  'tuong-vong-khan-dai-thep-ba-bac-ghe-tuong-lung': d3(() => <TuongVongKhanDai pos={[0, 0, 0]} rotY={0.5} />, {grade: 'dayExterior', turn: 0, elev: 0.18}),
  'khoang-ghe-cao-mai-vang-man-tim-tren-khan-dai': d3(() => <KhoangGrandmaster pos={[0, 0, 0]} rotY={0.5} />, {grade: 'dayExterior', turn: 0, elev: 0.18}),
  'thap-nhon-xanh-luc-cua-so-tron-nhieu-tang': d3(() => <HalaThap pos={[0, 0, 0]} rotY={0} seed={1} h={8} w0={1} c={'#1c6b4b'} cs={'#134d38'} flag={false} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'co-may-nhieu-tang-loi-sang-tren-be-tron': d3(() => <TriTueToiCao pos={[0, 0, 0]} rotY={0} seed={5} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'chau-tinh-the-ngoc-lam-ba-cum-cao-thap': d3(() => <HalaChauPhaLe pos={[0, 0, 0]} rotY={0} seed={5} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'be-tron-vong-cong-dung-vach-vang-ban-kinh-1-5': d3(() => <BeThoiGian pos={[0, 0, 0]} rotY={0} seed={7} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'quyen-truong-nam-ngang-tren-gia-hai-chan-ngoc-xanh-la': d3(() => <QuyenTruong pos={[0, 0, 0]} rotY={0} seed={11} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'cot-vuong-vang-dong-khac-cheo-chu-v-dau-vuong': d3(() => <CotVangDong pos={[0, 0, 0]} rotY={0.5} />, {grade: 'brightInterior', turn: 0, elev: 0.18}),
  'cua-so-tron-khung-go-nan-hoa-van-banh-xe': d3(() => <CuaSoTronHoaVan pos={[0, 0, 0]} rotY={0.5} s={1} seed={5} />, {grade: 'dayExterior', turn: 0, elev: 0.18}),
  'vom-nua-cau-do-trong-suot-gom-kinh-tuyen': d3(() => <WvVom pos={[0, 0, 0]} R={3} seed={6} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'chien-ham-kree-nhon-ba-tang-giap-dong-co-phat-sang': d3(() => <ChienHamKree p={[0, 0, 0]} s={1} yaw={0} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'chien-ham-lon-nhieu-tang-day-phao-cua-so-cam-xam-den': d3(() => <ChienHamLon p={[0, 0, 0]} s={1} yaw={0} />, {grade: 'dayExterior', turn: 0.4, elev: 0.18}),
  'khoi-lap-phuong-xanh-duong-tam-goc-kim-loai-o-sang': d3(() => <Tesseract p={[0, 0, 0]} a={0.5} yaw={0.6} pitch={0.32} />, {grade: 'brightInterior', turn: 0, elev: 0.18}),
  'phi-co-than-det-xam-bac-hai-canh-chieu-hai-duoi-dung': d3(() => <Quinjet p={[0, 0, 0]} s={1} yaw={0.5} />, {grade: 'dayExterior', turn: 0, elev: 0.18}),
  'cuon-sach-bia-da-den-khung-kim-loai-gai-nhon': d3(() => <Darkhold p={[0, 0, 0]} s={1} rot={[0, 0, 0]} mo={false} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'guong-lon-khung-da-hai-tru-vuong-mat-sang-xanh-la': d3(() => <GuongKhungDa pos={[0, 0, 0]} rotY={0} sang={0.6} />, {grade: 'brightInterior', turn: 0.4, elev: 0.18}),
  'dam-dong-khan-gia-phang-ba-bac-ghe-da-kem': phang('dam-dong-khan-gia-phang-ba-bac-ghe-da-kem', 9, 240 / 2532),
  'day-thap-nhon-xanh-nhat-ba-dai-cau-day-xa-1': xa('day-thap-nhon-xanh-nhat-ba-dai-cau-day-xa-1', 494 / 2137),
  'day-thap-nhon-xanh-lo-bay-tru-dau-day-cau-xa-2': xa('day-thap-nhon-xanh-lo-bay-tru-dau-day-cau-xa-2', 478 / 2138),
  'day-thap-nhon-xanh-thep-nam-tru-day-cau-xa-3': xa('day-thap-nhon-xanh-thep-nam-tru-day-cau-xa-3', 473 / 2138),
};
