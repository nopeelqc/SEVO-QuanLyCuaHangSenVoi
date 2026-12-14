document.addEventListener('DOMContentLoaded', () => {
    const bieumau = document.getElementById('bieumaudangnhap');
    const thongbaoloi = document.getElementById('thongbaoloi');
    const nutdangnhap = document.getElementById('nutdangnhap');

    bieumau.addEventListener('submit', async (e) => {
        e.preventDefault();
        thongbaoloi.classList.add('hidden');
        nutdangnhap.disabled = true;
        nutdangnhap.textContent = 'Đang kiểm tra...';

        const tendangnhap = document.getElementById('tendangnhap').value.trim();
        const matkhau = document.getElementById('matkhau').value.trim();

        try {
            const phanhoi = await fetch('http://localhost:3000/api/dangnhap', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ten_dn: tendangnhap, mat_khau: matkhau })
            });

            const dulieu = await phanhoi.json();

            if (!phanhoi.ok) {
                thongbaoloi.textContent = dulieu.thong_bao || 'Tên đăng nhập hoặc mật khẩu không chính xác.';
                thongbaoloi.classList.remove('hidden');
                nutdangnhap.disabled = false;
                nutdangnhap.innerHTML = 'Tiếp tục &rarr;';
                return;
            }

            sessionStorage.setItem('sevo_da_dang_nhap', 'true');
            sessionStorage.setItem('sevo_token', dulieu.token);
            sessionStorage.setItem('sevo_nguoi_dung', JSON.stringify(dulieu.nguoi_dung));
            window.location.replace('../index.html');
        } catch (loi) {
            thongbaoloi.textContent = 'Không kết nối được server cổng 3000. Hãy chạy npm start trong thư mục BE.';
            thongbaoloi.classList.remove('hidden');
            nutdangnhap.disabled = false;
            nutdangnhap.innerHTML = 'Tiếp tục &rarr;';
        }
    });
});