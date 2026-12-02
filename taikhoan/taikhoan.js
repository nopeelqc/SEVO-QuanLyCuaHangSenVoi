function renderTaiKhoan(csdl) {
    document.getElementById('bangtaikhoan').innerHTML = csdl.tai_khoan.map((tk) => `
        <tr class="hover:bg-zinc-50/80">
            <td class="py-2.5 px-4 font-mono text-xs text-zinc-500">${tk.ma_nv}</td>
            <td class="py-2.5 px-4 font-mono text-xs text-zinc-700">${tk.ten_dn}</td>
            <td class="py-2.5 px-4 font-medium text-zinc-900">${tk.ho_ten}</td>
            <td class="py-2.5 px-4 text-zinc-600 so_thang_hang">${tk.sdt}</td>
            <td class="py-2.5 px-4">
                <span class="px-2 py-0.5 text-xs font-medium rounded ${tk.quyen === 'admin' ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-700'}">
                    ${tk.quyen === 'admin' ? 'Quản trị viên' : 'Nhân viên'}
                </span>
            </td>
            <td class="py-2.5 px-4 text-xs text-zinc-600 font-medium">${tk.trang_thai}</td>
        </tr>
    `).join('');
}
