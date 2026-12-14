let chedocongno = 'nhacungcap';
let kydoanhthubieudo = '7ngay';

function dinhdangtien(sotien) {
    return new Intl.NumberFormat('vi-VN').format(sotien) + ' ₫';
}

function hienthongbao(noidung) {
    const hop = document.getElementById('hopthongbao');
    if (!hop) return;
    hop.textContent = noidung;
    hop.classList.remove('translate-y-20', 'opacity-0');
    setTimeout(() => hop.classList.add('translate-y-20', 'opacity-0'), 2600);
}

function huytatcabieudo() {
    [bieudoDoanhThuTheoKy, bieudoTyTrongDanhMuc, bieudoXuHuongThang, bieudoTopSanPham].forEach((bd) => bd && bd.destroy());
    bieudoDoanhThuTheoKy = null;
    bieudoTyTrongDanhMuc = null;
    bieudoXuHuongThang = null;
    bieudoTopSanPham = null;
    kyBieuDoDangVe = null;
}

async function chuyentrang(matrang) {
    huytatcabieudo();

    const danhsachtieude = {
        tongquan: 'Bảng điều khiển',
        banhang: 'Bán hàng & Hóa đơn',
        sanpham: 'Sản phẩm & Danh mục',
        khohang: 'Nhập kho & Nhà cung cấp',
        khachhang: 'Quản lý Khách hàng',
        thongke: 'Thống kê & Báo cáo',
        taikhoan: 'Tài khoản & Phân quyền'
    };

    document.querySelectorAll('.phan_he_trang').forEach((phan) => phan.classList.add('hidden'));
    const trangdich = document.getElementById('trang_' + matrang);
    if (trangdich) trangdich.classList.remove('hidden');

    document.querySelectorAll('.muc_menu').forEach((nut) => {
        nut.classList.toggle('dang_chon', nut.dataset.trang === matrang);
    });

    const tieude = document.getElementById('tieudetrang');
    if (tieude && danhsachtieude[matrang]) tieude.textContent = danhsachtieude[matrang];

    sessionStorage.setItem('sevo_trang_hien_tai', matrang);

    document.getElementById('thanhben')?.classList.remove('mo_mobile');
    await capnhattoanbogiaodien();
}

function khoitaodongho() {
    const thedongho = document.getElementById('donghothucte');
    if (!thedongho) return;
    const capnhat = () => {
        thedongho.textContent = new Date().toLocaleString('vi-VN', {
            weekday: 'long',
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    };
    capnhat();
    setInterval(capnhat, 1000);
}

function kiemtraphiennguoidung() {
    const daDangNhap = sessionStorage.getItem('sevo_da_dang_nhap');
    const token = sessionStorage.getItem('sevo_token');
    if (daDangNhap !== 'true' || !token) {
        window.location.replace('dangnhap/dangnhap.html');
        return false;
    }

    const nguoiDung = JSON.parse(sessionStorage.getItem('sevo_nguoi_dung') || '{}');
    const elTen = document.getElementById('tennguoidung');
    const elVaiTro = document.getElementById('vaitronguoidung');
    const elChuCai = document.getElementById('chucaidau');

    if (elTen) elTen.textContent = nguoiDung.ho_ten || 'Quản trị viên';
    if (elVaiTro) elVaiTro.textContent = nguoiDung.quyen === 'admin' ? 'Quản trị viên' : 'Nhân viên bán hàng';
    if (elChuCai && nguoiDung.ho_ten) elChuCai.textContent = nguoiDung.ho_ten.charAt(0).toUpperCase();

    if (nguoiDung.quyen !== 'admin') {
        document.querySelectorAll('[data-quyen="admin"]').forEach((el) => el.classList.add('hidden'));
    }

    document.getElementById('nutdangxuat')?.addEventListener('click', () => {
        sessionStorage.removeItem('sevo_da_dang_nhap');
        sessionStorage.removeItem('sevo_token');
        sessionStorage.removeItem('sevo_nguoi_dung');
        sessionStorage.removeItem('sevo_trang_hien_tai');
        window.location.replace('dangnhap/dangnhap.html');
    });

    return true;
}

async function capnhattoanbogiaodien() {
    try {
        const csdl = await dongbocsdl();
        const mapKhachHang = Object.fromEntries(csdl.khach_hang.map((kh) => [kh.ma_kh, kh]));
        const mapDanhMuc = Object.fromEntries(csdl.danh_muc.map((dm) => [dm.ma_dm, dm.ten_dm]));
        const mapSanPham = Object.fromEntries(csdl.san_pham.map((sp) => [sp.ma_sp, sp]));
        const mapNhanVien = Object.fromEntries(csdl.tai_khoan.map((nv) => [nv.ma_nv, nv.ho_ten]));
        const mapNCC = Object.fromEntries(csdl.nha_cung_cap.map((ncc) => [ncc.ma_ncc, ncc.ten_ncc]));

        const dulieuthongkedm = typeof renderTongQuan === 'function'
            ? renderTongQuan(csdl, { mapKhachHang, mapDanhMuc, chedocongno, kydoanhthubieudo })
            : [];

        if (typeof renderBanHang === 'function') {
            renderBanHang(csdl, { mapKhachHang, mapNhanVien });
        }
        if (typeof renderSanPham === 'function') {
            renderSanPham(csdl, { mapDanhMuc });
        }
        if (typeof renderKhoHang === 'function') {
            renderKhoHang(csdl, { mapSanPham, mapNCC });
        }
        if (typeof renderKhachHang === 'function') {
            renderKhachHang(csdl);
        }
        if (typeof renderThongKe === 'function') {
            renderThongKe(csdl, { dulieuthongkedm });
        }
        if (typeof renderTaiKhoan === 'function') {
            renderTaiKhoan(csdl);
        }
    } catch (loi) {
        hienthongbao('Không kết nối được Backend cổng 3000. Hãy chạy npm start trong thư mục BE.');
    }

    document.body.classList.add('da_tai_xong');

    if (window.lucide) lucide.createIcons();
}

document.addEventListener('DOMContentLoaded', async () => {
    if (window.lucide) lucide.createIcons();
    if (!kiemtraphiennguoidung()) return;
    khoitaodongho();

    document.querySelectorAll('.muc_menu').forEach((nut) => {
        nut.addEventListener('click', () => chuyentrang(nut.dataset.trang));
    });

    document.getElementById('nutthugon')?.addEventListener('click', () => {
        document.getElementById('thanhben').classList.toggle('da_thu_gon');
    });

    document.getElementById('nutmenumobile')?.addEventListener('click', () => {
        document.getElementById('thanhben').classList.toggle('mo_mobile');
    });

    const trangdaluu = sessionStorage.getItem('sevo_trang_hien_tai');
    const tranghople = trangdaluu
        && document.getElementById('trang_' + trangdaluu)
        && document.querySelector('.muc_menu[data-trang="' + trangdaluu + '"]:not(.hidden)');
    await chuyentrang(tranghople ? trangdaluu : 'tongquan');
});