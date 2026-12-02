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

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('bieumaukhachhang')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const csdl = laycsdl();
        const ho_ten = document.getElementById('tenkhachhang_moi').value.trim();
        const sdt = document.getElementById('sdtkhachhang_moi').value.trim();
        const dia_chi = document.getElementById('diachikhachhang_moi').value.trim();
        const ma_kh = 'KH' + String(csdl.khach_hang.length + 1).padStart(2, '0');

        csdl.khach_hang.push({ ma_kh, ho_ten, sdt, dia_chi, cong_no: 0 });
        luucsdl(csdl);
        e.target.reset();
        capnhattoanbogiaodien();
        hienthongbao('Đã thêm hồ sơ khách hàng ' + ho_ten);
    });
});
