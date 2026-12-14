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
    [bieudoDoanhThuTheoKy, bieudoTyTrongDanhMuc, bieudoXuHuongThang, bieudoTopSanPham].forEach((bieudo) => bieudo?.destroy());
    bieudoDoanhThuTheoKy = null;
    bieudoTyTrongDanhMuc = null;
    bieudoXuHuongThang = null;
    bieudoTopSanPham = null;
    kyBieuDoDangVe = null;
}

async function chuyentrang(matrang) {
    huytatcabieudo();

    document.querySelectorAll('.phan_he_trang').forEach((phan) => phan.classList.add('hidden'));
    document.getElementById('trang_' + matrang)?.classList.remove('hidden');

    let tieudemuc = null;
    document.querySelectorAll('.muc_menu[data-trang]').forEach((nut) => {
        const dangchon = nut.dataset.trang === matrang;
        nut.classList.toggle('dang_chon', dangchon);
        if (dangchon) tieudemuc = nut.dataset.tieude;
    });

    const tieude = document.getElementById('tieudetrang');
    if (tieude && tieudemuc) tieude.textContent = tieudemuc;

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

function dangxuat() {
    ['sevo_da_dang_nhap', 'sevo_token', 'sevo_nguoi_dung', 'sevo_trang_hien_tai']
        .forEach((khoa) => sessionStorage.removeItem(khoa));
    window.location.replace('dangnhap/dangnhap.html');
}

function kiemtraphiennguoidung() {
    const daDangNhap = sessionStorage.getItem('sevo_da_dang_nhap');
    const token = sessionStorage.getItem('sevo_token');
    if (daDangNhap !== 'true' || !token) {
        window.location.replace('dangnhap/dangnhap.html');
        return false;
    }

    const nguoiDung = laynguoidung();
    const elTen = document.getElementById('tennguoidung');
    const elVaiTro = document.getElementById('vaitronguoidung');
    const elChuCai = document.getElementById('chucaidau');

    if (elTen) elTen.textContent = nguoiDung.ho_ten || 'Quản trị viên';
    if (elVaiTro) elVaiTro.textContent = nguoiDung.quyen === 'admin' ? 'Quản trị viên' : 'Nhân viên bán hàng';
    if (elChuCai && nguoiDung.ho_ten) elChuCai.textContent = nguoiDung.ho_ten.charAt(0).toUpperCase();

    if (nguoiDung.quyen !== 'admin') {
        document.querySelectorAll('[data-quyen="admin"]').forEach((el) => el.classList.add('hidden'));
    }

    document.getElementById('nutdangxuat')?.addEventListener('click', dangxuat);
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

        const dulieuthongkedm = renderTongQuan(csdl, { mapKhachHang, mapDanhMuc, chedocongno, kydoanhthubieudo });
        renderBanHang(csdl, { mapKhachHang, mapNhanVien });
        renderSanPham(csdl, { mapDanhMuc });
        renderKhoHang(csdl, { mapSanPham, mapNCC });
        renderKhachHang(csdl);
        renderThongKe(csdl, { dulieuthongkedm });
        renderTaiKhoan(csdl);
    } catch {
        hienthongbao('Không kết nối được tới server.');
    }

    window.lucide?.createIcons();
    document.body.classList.add('da_tai_xong');
}

document.addEventListener('DOMContentLoaded', async () => {
    window.lucide?.createIcons();
    if (!kiemtraphiennguoidung()) return;
    khoitaodongho();

    document.querySelectorAll('.muc_menu[data-trang]').forEach((nut) => {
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
        && document.querySelector(`.muc_menu[data-trang="${trangdaluu}"]:not(.hidden)`);
    await chuyentrang(tranghople ? trangdaluu : 'tongquan');
});