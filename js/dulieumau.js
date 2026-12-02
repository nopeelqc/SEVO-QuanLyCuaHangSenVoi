const KHOA_CSDL = 'sevo_csdl_v2';

function layNgayCachDay(soNgayTruoc) {
    const ngay = new Date();
    ngay.setDate(ngay.getDate() - soNgayTruoc);
    return ngay.toISOString().slice(0, 10);
}

const duLieuMacDinh = {
    danh_muc: [
        { ma_dm: 'DM01', ten_dm: 'Sen cây tắm đứng' },
        { ma_dm: 'DM02', ten_dm: 'Vòi lavabo nóng lạnh' },
        { ma_dm: 'DM03', ten_dm: 'Vòi rửa bát cao cấp' },
        { ma_dm: 'DM04', ten_dm: 'Phụ kiện phòng tắm' }
    ],
    san_pham: [
        { ma_sp: 'SV001', ten_sp: 'Sen cây tắm đứng Inox 304 SEVO-01', ma_dm: 'DM01', don_vi: 'Bộ', gia_nhap: 2450000, gia_ban: 3650000, ton_kho: 14, bao_hanh: 36 },
        { ma_sp: 'SV002', ten_sp: 'Sen cây nhiệt độ hiển thị LED SEVO-02', ma_dm: 'DM01', don_vi: 'Bộ', gia_nhap: 3800000, gia_ban: 5200000, ton_kho: 4, bao_hanh: 60 },
        { ma_sp: 'SV003', ten_sp: 'Vòi lavabo đồng mạ Crom SEVO-L1', ma_dm: 'DM02', don_vi: 'Chiếc', gia_nhap: 820000, gia_ban: 1250000, ton_kho: 22, bao_hanh: 24 },
        { ma_sp: 'SV004', ten_sp: 'Vòi lavabo âm tường đen mờ SEVO-L2', ma_dm: 'DM02', don_vi: 'Bộ', gia_nhap: 1450000, gia_ban: 2150000, ton_kho: 3, bao_hanh: 36 },
        { ma_sp: 'SV005', ten_sp: 'Vòi rửa bát cần rút dây nóng lạnh SEVO-B1', ma_dm: 'DM03', don_vi: 'Chiếc', gia_nhap: 1280000, gia_ban: 1890000, ton_kho: 11, bao_hanh: 36 },
        { ma_sp: 'SV006', ten_sp: 'Bộ phụ kiện phòng tắm 6 món SUS304', ma_dm: 'DM04', don_vi: 'Bộ', gia_nhap: 490000, gia_ban: 750000, ton_kho: 9, bao_hanh: 12 }
    ],
    khach_hang: [
        { ma_kh: 'KH01', ho_ten: 'Nguyễn Thị Thu Hà', sdt: '0912345678', dia_chi: 'Nam Định', cong_no: 2500000 },
        { ma_kh: 'KH02', ho_ten: 'Trần Minh Quân', sdt: '0987654321', dia_chi: 'Ninh Bình', cong_no: 1850000 },
        { ma_kh: 'KH03', ho_ten: 'Đại lý Thiết bị An Phát', sdt: '0904112233', dia_chi: 'Hà Nam', cong_no: 8400000 }
    ],
    nha_cung_cap: [
        { ma_ncc: 'NCC01', ten_ncc: 'Nhà máy Cơ khí Thiết bị Vệ sinh SEVO', sdt: '0243888999', dia_chi: 'KCN Phố Nối, Hưng Yên', cong_no: 14500000 },
        { ma_ncc: 'NCC02', ten_ncc: 'Tổng kho Phụ kiện Inox Miền Bắc', sdt: '0915667788', dia_chi: 'Thanh Trì, Hà Nội', cong_no: 6200000 }
    ],
    tai_khoan: [
        { ma_nv: 'NV01', ten_dn: 'admin', mat_khau: '123456', ho_ten: 'Lương Quốc Cường', sdt: '0911000111', quyen: 'admin', trang_thai: 'Hoạt động' },
        { ma_nv: 'NV02', ten_dn: 'nhanvien', mat_khau: '123456', ho_ten: 'Đỗ Minh Hiền', sdt: '0911000222', quyen: 'nhanvien', trang_thai: 'Hoạt động' }
    ],
    hoa_don: [
        { ma_hd: 'HD1001', ngay_lap: layNgayCachDay(6), ma_kh: 'KH01', ma_nv: 'NV01', tong_tien: 4900000, trang_thai: 'Đã thanh toán' },
        { ma_hd: 'HD1002', ngay_lap: layNgayCachDay(5), ma_kh: 'KH02', ma_nv: 'NV02', tong_tien: 2900000, trang_thai: 'Đã thanh toán' },
        { ma_hd: 'HD1003', ngay_lap: layNgayCachDay(3), ma_kh: 'KH03', ma_nv: 'NV01', tong_tien: 8090000, trang_thai: 'Đã thanh toán' },
        { ma_hd: 'HD1004', ngay_lap: layNgayCachDay(1), ma_kh: 'KH02', ma_nv: 'NV02', tong_tien: 3200000, trang_thai: 'Đã thanh toán' },
        { ma_hd: 'HD1005', ngay_lap: layNgayCachDay(0), ma_kh: 'KH01', ma_nv: 'NV01', tong_tien: 3780000, trang_thai: 'Đã thanh toán' }
    ],
    chi_tiet_hoa_don: [
        { ma_hd: 'HD1001', ma_sp: 'SV001', so_luong: 1, don_gia: 3650000, thanh_tien: 3650000 },
        { ma_hd: 'HD1001', ma_sp: 'SV003', so_luong: 1, don_gia: 1250000, thanh_tien: 1250000 },
        { ma_hd: 'HD1002', ma_sp: 'SV004', so_luong: 1, don_gia: 2150000, thanh_tien: 2150000 },
        { ma_hd: 'HD1002', ma_sp: 'SV006', so_luong: 1, don_gia: 750000, thanh_tien: 750000 },
        { ma_hd: 'HD1003', ma_sp: 'SV002', so_luong: 1, don_gia: 5200000, thanh_tien: 5200000 },
        { ma_hd: 'HD1003', ma_sp: 'SV005', so_luong: 1, don_gia: 1890000, thanh_tien: 1890000 },
        { ma_hd: 'HD1004', ma_sp: 'SV003', so_luong: 2, don_gia: 1250000, thanh_tien: 2500000 },
        { ma_hd: 'HD1005', ma_sp: 'SV005', so_luong: 2, don_gia: 1890000, thanh_tien: 3780000 }
    ],
    phieu_nhap: [
        { ma_pn: 'PN01', ngay_nhap: layNgayCachDay(4), ma_ncc: 'NCC01', ma_nv: 'NV01', tong_tien_nhap: 24500000 },
        { ma_pn: 'PN02', ngay_nhap: layNgayCachDay(2), ma_ncc: 'NCC02', ma_nv: 'NV02', tong_tien_nhap: 11400000 }
    ],
    chi_tiet_phieu_nhap: [
        { ma_pn: 'PN01', ma_sp: 'SV001', so_luong_nhap: 10, don_gia_nhap: 2450000, thanh_tien: 24500000 },
        { ma_pn: 'PN02', ma_sp: 'SV002', so_luong_nhap: 3, don_gia_nhap: 3800000, thanh_tien: 11400000 }
    ]
};

function laycsdl() {
    const dulieuluu = localStorage.getItem(KHOA_CSDL);
    if (!dulieuluu) {
        localStorage.setItem(KHOA_CSDL, JSON.stringify(duLieuMacDinh));
        return JSON.parse(JSON.stringify(duLieuMacDinh));
    }
    return JSON.parse(dulieuluu);
}

function luucsdl(csdlmoi) {
    localStorage.setItem(KHOA_CSDL, JSON.stringify(csdlmoi));
}
