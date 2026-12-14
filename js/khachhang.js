function renderKhachHang(csdl) {
    document.getElementById('bangkhachhang').innerHTML = csdl.khach_hang.map((kh) => {
        const tongmua = csdl.hoa_don
            .filter((hd) => hd.ma_kh === kh.ma_kh && hd.trang_thai === 'Đã thanh toán')
            .reduce((tong, hd) => tong + hd.tong_tien, 0);
        return `
            <tr class="hover:bg-zinc-50/80">
                <td class="py-2.5 px-4 font-mono text-xs text-zinc-500">${kh.ma_kh}</td>
                <td class="py-2.5 px-4 font-medium text-zinc-900">${kh.ho_ten}</td>
                <td class="py-2.5 px-4 text-zinc-600 so_thang_hang">${kh.sdt}</td>
                <td class="py-2.5 px-4 text-zinc-600">${kh.dia_chi}</td>
                <td class="py-2.5 px-4 text-right font-semibold text-zinc-950 so_thang_hang">${dinhdangtien(tongmua)}</td>
            </tr>
        `;
    }).join('');
}

function taomakhachhangmoi(danhsachkh) {
    const lonnhat = danhsachkh.reduce((max, kh) => {
        const so = parseInt(String(kh.ma_kh).replace(/\D/g, ''), 10);
        return !isNaN(so) && so > max ? so : max;
    }, 0);
    return 'KH' + String(lonnhat + 1).padStart(2, '0');
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('bieumaukhachhang')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const csdl = laycsdl();
        const ho_ten = document.getElementById('tenkhachhang_moi').value.trim();
        const sdt = document.getElementById('sdtkhachhang_moi').value.trim();
        const dia_chi = document.getElementById('diachikhachhang_moi').value.trim();
        const ma_kh = taomakhachhangmoi(csdl.khach_hang);

        try {
            await themkhachhangsupabase({ ma_kh, ho_ten, sdt, dia_chi, cong_no: 0 });
            e.target.reset();
            capnhattoanbogiaodien();
            hienthongbao('Đã thêm hồ sơ khách hàng ' + ho_ten);
        } catch (loi) {
            hienthongbao('Lỗi lưu khách hàng lên Supabase.');
        }
    });
});