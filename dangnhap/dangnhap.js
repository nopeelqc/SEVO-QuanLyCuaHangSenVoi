document.addEventListener('DOMContentLoaded', () => {
    if (window.lucide) lucide.createIcons();

    const bieumau = document.getElementById('bieumaudangnhap');
    const thongbaoloi = document.getElementById('thongbaoloi');

    bieumau.addEventListener('submit', (e) => {
        e.preventDefault();
        const tendangnhap = document.getElementById('tendangnhap').value.trim();
        const matkhau = document.getElementById('matkhau').value.trim();

        const csdl = laycsdl();
        const nguoidung = csdl.tai_khoan.find(
            (tk) => tk.ten_dn === tendangnhap && tk.mat_khau === matkhau && tk.trang_thai === 'Hoạt động'
        );

        if (nguoidung) {
            sessionStorage.setItem('sevo_da_dang_nhap', 'true');
            sessionStorage.setItem('sevo_nguoi_dung', JSON.stringify(nguoidung));
            window.location.replace('../index.html');
        } else {
            thongbaoloi.textContent = 'Tên đăng nhập hoặc mật khẩu không chính xác.';
            thongbaoloi.classList.remove('hidden');
        }
    });
});
