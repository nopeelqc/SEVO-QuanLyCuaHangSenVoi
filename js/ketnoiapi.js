const API_URL = 'http://localhost:3000/api';

let boNhoDemCSDL = {
    danh_muc: [],
    san_pham: [],
    khach_hang: [],
    nha_cung_cap: [],
    tai_khoan: [],
    hoa_don: [],
    chi_tiet_hoa_don: [],
    phieu_nhap: [],
    chi_tiet_phieu_nhap: []
};

async function goiapi(duongdan, tuychon = {}) {
    const token = sessionStorage.getItem('sevo_token');
    const tieude = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(tuychon.headers || {})
    };

    const phanhoi = await fetch(`${API_URL}${duongdan}`, { ...tuychon, headers: tieude });
    const dulieu = await phanhoi.json().catch(() => ({}));

    if (!phanhoi.ok) {
        if (phanhoi.status === 401) {
            sessionStorage.clear();
            window.location.replace('dangnhap/dangnhap.html');
        }
        throw new Error(dulieu.thong_bao || 'Lỗi máy chủ.');
    }
    return dulieu;
}

async function dongbocsdl() {
    boNhoDemCSDL = await goiapi('/dulieu');
    return boNhoDemCSDL;
}

function laycsdl() {
    return boNhoDemCSDL;
}

function laynguoidung(macdinh = '{}') {
    return JSON.parse(sessionStorage.getItem('sevo_nguoi_dung') || macdinh);
}

function taomamoi(danhsach, truong, tiento, dorong = 0, giatribatdau = 0) {
    const lonnhat = danhsach.reduce((max, muc) => {
        const so = parseInt(String(muc[truong]).replace(/\D/g, ''), 10);
        return !isNaN(so) && so > max ? so : max;
    }, giatribatdau);
    return tiento + String(lonnhat + 1).padStart(dorong, '0');
}

async function guivadongbo(duongdan, phuongthuc, noidung) {
    await goiapi(duongdan, {
        method: phuongthuc,
        ...(noidung ? { body: JSON.stringify(noidung) } : {})
    });
    await dongbocsdl();
}

const themsanphamsupabase = (sanphammoi) => guivadongbo('/sanpham', 'POST', sanphammoi);
const capnhatsanphamsupabase = (ma_sp, dulieucapnhat) => guivadongbo(`/sanpham/${ma_sp}`, 'PUT', dulieucapnhat);
const xoasanphamsupabase = (ma_sp) => guivadongbo(`/sanpham/${ma_sp}`, 'DELETE');
const luuhoadonsupabase = (hoadonmoi, danhsachchitiet, danhsachtonkhomoi) =>
    guivadongbo('/hoadon', 'POST', { hoadonmoi, danhsachchitiet, danhsachtonkhomoi });
const luuphieunhapsupabase = (phieunhapmoi, chitietnhap, capnhatsp) =>
    guivadongbo('/phieunhap', 'POST', { phieunhapmoi, chitietnhap, capnhatsp });
const themkhachhangsupabase = (khachhangmoi) => guivadongbo('/khachhang', 'POST', khachhangmoi);
const themtaikhoansupabase = (taikhoanmoi) => guivadongbo('/taikhoan', 'POST', taikhoanmoi);
const capnhattaikhoansupabase = (ma_nv, dulieucapnhat) => guivadongbo(`/taikhoan/${ma_nv}`, 'PUT', dulieucapnhat);