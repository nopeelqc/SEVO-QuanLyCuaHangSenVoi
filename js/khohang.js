function renderKhoHang(csdl, { mapSanPham, mapNCC }) {
    document.getElementById('chonnhacungcap_nhap').innerHTML = csdl.nha_cung_cap.map(
        (ncc) => `<option value="${ncc.ma_ncc}">${ncc.ten_ncc}</option>`
    ).join('');

    document.getElementById('chonsanpham_nhap').innerHTML = csdl.san_pham.map(
        (sp) => `<option value="${sp.ma_sp}">${sp.ma_sp} — ${sp.ten_sp} (Tồn: ${sp.ton_kho})</option>`
    ).join('');

    const inputGiaNhap = document.getElementById('dongia_nhap');
    const spDauTien = csdl.san_pham.find((s) => s.ma_sp === document.getElementById('chonsanpham_nhap').value);
    if (inputGiaNhap && !inputGiaNhap.value && spDauTien) {
        inputGiaNhap.value = spDauTien.gia_nhap;
    }

    document.getElementById('banglichsunhapkho').innerHTML = csdl.phieu_nhap.slice().reverse().map((pn) => {
        const cacChiTiet = csdl.chi_tiet_phieu_nhap.filter((ct) => ct.ma_pn === pn.ma_pn);
        const tenThietBi = cacChiTiet.map((ct) => mapSanPham[ct.ma_sp]?.ten_sp || ct.ma_sp).join(', ');
        const tongSL = cacChiTiet.reduce((t, ct) => t + ct.so_luong_nhap, 0);
        return `
            <tr class="hover:bg-zinc-50/80">
                <td class="py-2.5 px-4 font-mono text-xs text-zinc-600">${pn.ma_pn}</td>
                <td class="py-2.5 px-4 text-xs text-zinc-600">${mapNCC[pn.ma_ncc] || pn.ma_ncc}</td>
                <td class="py-2.5 px-4 font-medium text-zinc-900">${tenThietBi}</td>
                <td class="py-2.5 px-4 text-right font-semibold text-zinc-950 so_thang_hang">+${tongSL}</td>
                <td class="py-2.5 px-4 text-right text-zinc-700 so_thang_hang">${dinhdangtien(pn.tong_tien_nhap)}</td>
                <td class="py-2.5 px-4 text-xs text-zinc-500 so_thang_hang">${pn.ngay_nhap}</td>
            </tr>
        `;
    }).join('');

    document.getElementById('bangnhacungcap').innerHTML = csdl.nha_cung_cap.map((ncc) => `
        <tr class="hover:bg-zinc-50/80">
            <td class="py-2.5 px-4 font-mono text-xs text-zinc-500">${ncc.ma_ncc}</td>
            <td class="py-2.5 px-4 font-medium text-zinc-900">${ncc.ten_ncc}</td>
            <td class="py-2.5 px-4 text-zinc-600 so_thang_hang">${ncc.sdt}</td>
            <td class="py-2.5 px-4 text-zinc-600">${ncc.dia_chi}</td>
        </tr>
    `).join('');
}

function taomaphieunhapmoi(danhsachpn) {
    const lonnhat = danhsachpn.reduce((max, pn) => {
        const so = parseInt(String(pn.ma_pn).replace(/\D/g, ''), 10);
        return !isNaN(so) && so > max ? so : max;
    }, 0);
    return 'PN' + String(lonnhat + 1).padStart(2, '0');
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('chonsanpham_nhap')?.addEventListener('change', (e) => {
        const csdl = laycsdl();
        const sp = csdl.san_pham.find((s) => s.ma_sp === e.target.value);
        if (sp) document.getElementById('dongia_nhap').value = sp.gia_nhap;
    });

    document.getElementById('bieumaunhapkho')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const csdl = laycsdl();
        const nguoidung = JSON.parse(sessionStorage.getItem('sevo_nguoi_dung') || '{"ma_nv":"NV01"}');
        const ma_ncc = document.getElementById('chonnhacungcap_nhap').value;
        const ma_sp = document.getElementById('chonsanpham_nhap').value;
        const so_luong_nhap = parseInt(document.getElementById('soluong_nhap').value, 10);
        const don_gia_nhap = parseInt(document.getElementById('dongia_nhap').value, 10);

        const sp = csdl.san_pham.find((s) => s.ma_sp === ma_sp);
        if (!sp || so_luong_nhap <= 0) return;

        try {
            const ma_pn = taomaphieunhapmoi(csdl.phieu_nhap);
            const ngay_nhap = new Date().toISOString().slice(0, 10);
            const thanh_tien = so_luong_nhap * don_gia_nhap;

            const phieunhapmoi = {
                ma_pn,
                ngay_nhap,
                ma_ncc,
                ma_nv: nguoidung.ma_nv || 'NV01',
                tong_tien_nhap: thanh_tien
            };

            const chitietnhap = {
                ma_pn,
                ma_sp,
                so_luong_nhap,
                don_gia_nhap,
                thanh_tien
            };

            const capnhatsp = {
                ma_sp,
                ton_kho: sp.ton_kho + so_luong_nhap,
                gia_nhap: don_gia_nhap
            };

            await luuphieunhapsupabase(phieunhapmoi, chitietnhap, capnhatsp);
            e.target.reset();
            capnhattoanbogiaodien();
            hienthongbao(`Đã lập phiếu nhập ${ma_pn} (+${so_luong_nhap} ${sp.don_vi})!`);
        } catch (loi) {
            hienthongbao('Lỗi lưu phiếu nhập kho lên Supabase.');
        }
    });
});