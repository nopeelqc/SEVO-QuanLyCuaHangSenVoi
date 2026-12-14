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

    const phanhoi = await fetch(`${API_URL}${duongdan}`, {
        ...tuychon,
        headers: tieude
    });

    const dulieu = await phanhoi.json().catch(() => ({}));
    if (!phanhoi.ok) {
        if (phanhoi.status === 401 && !duongdan.includes('/dangnhap')) {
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

function luucsdl(csdlmoi) {
    boNhoDemCSDL = csdlmoi;
}

async function xacthucdangnhap(ten_dn, mat_khau) {
    const ketqua = await goiapi('/dangnhap', {
        method: 'POST',
        body: JSON.stringify({ ten_dn, mat_khau })
    });
    sessionStorage.setItem('sevo_token', ketqua.token);
    return ketqua.nguoi_dung;
}

async function themsanphamsupabase(sanphammoi) {
    await goiapi('/sanpham', {
        method: 'POST',
        body: JSON.stringify(sanphammoi)
    });
    await dongbocsdl();
}

async function capnhatsanphamsupabase(ma_sp, dulieucapnhat) {
    await goiapi(`/sanpham/${ma_sp}`, {
        method: 'PUT',
        body: JSON.stringify(dulieucapnhat)
    });
    await dongbocsdl();
}

async function xoasanphamsupabase(ma_sp) {
    await goiapi(`/sanpham/${ma_sp}`, {
        method: 'DELETE'
    });
    await dongbocsdl();
}

async function luuhoadonsupabase(hoadonmoi, danhsachchitiet, danhsachtonkhomoi) {
    await goiapi('/hoadon', {
        method: 'POST',
        body: JSON.stringify({ hoadonmoi, danhsachchitiet, danhsachtonkhomoi })
    });
    await dongbocsdl();
}

async function luuphieunhapsupabase(phieunhapmoi, chitietnhap, capnhatsp) {
    await goiapi('/phieunhap', {
        method: 'POST',
        body: JSON.stringify({ phieunhapmoi, chitietnhap, capnhatsp })
    });
    await dongbocsdl();
}

async function themkhachhangsupabase(khachhangmoi) {
    await goiapi('/khachhang', {
        method: 'POST',
        body: JSON.stringify(khachhangmoi)
    });
    await dongbocsdl();
}

async function themtaikhoansupabase(taikhoanmoi) {
    await goiapi('/taikhoan', {
        method: 'POST',
        body: JSON.stringify(taikhoanmoi)
    });
    await dongbocsdl();
}

async function capnhattaikhoansupabase(ma_nv, dulieucapnhat) {
    await goiapi(`/taikhoan/${ma_nv}`, {
        method: 'PUT',
        body: JSON.stringify(dulieucapnhat)
    });
    await dongbocsdl();
}