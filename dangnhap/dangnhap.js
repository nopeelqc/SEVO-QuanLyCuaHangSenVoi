const THONGBAO_SAI_THONG_TIN = 'Tên đăng nhập hoặc mật khẩu không đúng.';
const THONGBAO_MAT_KET_NOI = 'Không kết nối được tới server.';
const MA_LOI_SAI_THONG_TIN = [400, 401, 403, 404];

document.addEventListener('DOMContentLoaded', () => {
    const bieumau = document.getElementById('bieumaudangnhap');
    const thongbaoloi = document.getElementById('thongbaoloi');
    const nutdangnhap = document.getElementById('nutdangnhap');

    function hienloi(noidung) {
        thongbaoloi.textContent = noidung;
        thongbaoloi.classList.remove('hidden');
        nutdangnhap.disabled = false;
        nutdangnhap.innerHTML = 'Tiếp tục &rarr;';
    }

    bieumau.addEventListener('submit', async (e) => {
        e.preventDefault();
        thongbaoloi.classList.add('hidden');
        nutdangnhap.disabled = true;
        nutdangnhap.textContent = 'Đang kiểm tra...';

        const ten_dn = document.getElementById('tendangnhap').value.trim();
        const mat_khau = document.getElementById('matkhau').value.trim();

        let phanhoi;
        try {
            phanhoi = await fetch('http://localhost:3000/api/dangnhap', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ten_dn, mat_khau })
            });
        } catch {
            hienloi(THONGBAO_MAT_KET_NOI);
            return;
        }

        if (!phanhoi.ok) {
            hienloi(MA_LOI_SAI_THONG_TIN.includes(phanhoi.status) ? THONGBAO_SAI_THONG_TIN : THONGBAO_MAT_KET_NOI);
            return;
        }

        const dulieu = await phanhoi.json().catch(() => null);
        if (!dulieu?.token) {
            hienloi(THONGBAO_MAT_KET_NOI);
            return;
        }

        sessionStorage.setItem('sevo_da_dang_nhap', 'true');
        sessionStorage.setItem('sevo_token', dulieu.token);
        sessionStorage.setItem('sevo_nguoi_dung', JSON.stringify(dulieu.nguoi_dung));
        window.location.replace('../index.html');
    });
});