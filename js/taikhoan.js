function renderTaiKhoan(csdl) {
    const nguoiDungHienTai = laynguoidung();
    document.getElementById('bangtaikhoan').innerHTML = csdl.tai_khoan.map((tk) => {
        const laBanThan = tk.ma_nv === nguoiDungHienTai.ma_nv;
        const dangHoatDong = tk.trang_thai === 'Hoạt động';
        return `
            <tr class="hover:bg-zinc-50/80">
                <td class="py-2.5 px-4 font-mono text-xs text-zinc-500">${tk.ma_nv}</td>
                <td class="py-2.5 px-4 font-mono text-xs text-zinc-700">${tk.ten_dn}</td>
                <td class="py-2.5 px-4 font-medium text-zinc-900">${tk.ho_ten}</td>
                <td class="py-2.5 px-4 text-zinc-600 so_thang_hang">${tk.sdt || ''}</td>
                <td class="py-2.5 px-4">
                    <span class="px-2 py-0.5 text-xs font-medium rounded ${tk.quyen === 'admin' ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-700'}">
                        ${tk.quyen === 'admin' ? 'Quản trị viên' : 'Nhân viên'}
                    </span>
                </td>
                <td class="py-2.5 px-4 text-xs font-medium ${dangHoatDong ? 'text-emerald-700' : 'text-red-600'}">${tk.trang_thai}</td>
                <td class="py-2.5 px-4 text-center">
                    ${laBanThan
                        ? '<span class="text-xs text-zinc-400">Đang dùng</span>'
                        : `<button type="button" onclick="doitrangthaitaikhoan('${tk.ma_nv}', '${dangHoatDong ? 'Ngừng hoạt động' : 'Hoạt động'}')" class="text-xs font-medium text-zinc-700 hover:text-zinc-950 underline cursor-pointer">${dangHoatDong ? 'Khóa' : 'Mở khóa'}</button>`
                    }
                </td>
            </tr>
        `;
    }).join('');
}

async function doitrangthaitaikhoan(ma_nv, trangthaimoi) {
    const nguoiDungHienTai = laynguoidung();
    if (nguoiDungHienTai.quyen !== 'admin') return;
    try {
        await capnhattaikhoansupabase(ma_nv, { trang_thai: trangthaimoi });
        capnhattoanbogiaodien();
        hienthongbao(`Đã chuyển trạng thái ${ma_nv} sang ${trangthaimoi}.`);
    } catch {
        hienthongbao('Lỗi cập nhật trạng thái tài khoản.');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('bieumautaikhoan')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const nguoiDungHienTai = laynguoidung();
        if (nguoiDungHienTai.quyen !== 'admin') {
            hienthongbao('Chỉ Quản trị viên mới được cấp tài khoản.');
            return;
        }

        const csdl = laycsdl();
        const ho_ten = document.getElementById('hoten_nv_moi').value.trim();
        const ten_dn = document.getElementById('tendn_nv_moi').value.trim();
        const mat_khau = document.getElementById('matkhau_nv_moi').value.trim();
        const sdt = document.getElementById('sdt_nv_moi').value.trim();
        const quyen = document.getElementById('quyen_nv_moi').value;

        if (csdl.tai_khoan.some((tk) => tk.ten_dn === ten_dn)) {
            hienthongbao('Tên đăng nhập đã tồn tại.');
            return;
        }

        const ma_nv = taomamoi(csdl.tai_khoan, 'ma_nv', 'NV', 2);
        try {
            await themtaikhoansupabase({
                ma_nv,
                ten_dn,
                mat_khau,
                ho_ten,
                sdt,
                quyen,
                trang_thai: 'Hoạt động'
            });
            e.target.reset();
            capnhattoanbogiaodien();
            hienthongbao('Đã cấp tài khoản ' + ten_dn + ' cho ' + ho_ten);
        } catch {
            hienthongbao('Lỗi tạo tài khoản trên Supabase.');
        }
    });
});