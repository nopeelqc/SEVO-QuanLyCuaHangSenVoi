let giohangtam = [];

function vegiohangtam() {
    const thanbang = document.getElementById('danhsachgiohang');
    const thetong = document.getElementById('tongtienhoadon');
    if (!thanbang || !thetong) return;

    if (giohangtam.length === 0) {
        thanbang.innerHTML = `<tr><td colspan="4" class="py-4 text-center text-zinc-400">Chưa có thiết bị nào trong hóa đơn</td></tr>`;
        thetong.textContent = '0 ₫';
        return;
    }

    let tongtien = 0;
    thanbang.innerHTML = giohangtam.map((item, vitri) => {
        tongtien += item.thanh_tien;
        return `
            <tr>
                <td class="py-2 px-3 text-zinc-800 font-medium">${item.ten_sp}</td>
                <td class="py-2 px-2 text-center so_thang_hang">${item.so_luong}</td>
                <td class="py-2 px-3 text-right font-semibold so_thang_hang">${dinhdangtien(item.thanh_tien)}</td>
                <td class="py-2 px-2 text-center">
                    <button type="button" onclick="xoakhoigio(${vitri})" class="text-red-500 hover:text-red-700 font-bold cursor-pointer">&times;</button>
                </td>
            </tr>
        `;
    }).join('');
    thetong.textContent = dinhdangtien(tongtien);
}

function xoakhoigio(vitri) {
    giohangtam.splice(vitri, 1);
    vegiohangtam();
}

function inhoadon(ma_hd) {
    const csdl = laycsdl();
    const hd = csdl.hoa_don.find((h) => h.ma_hd === ma_hd);
    if (!hd) return;
    const kh = csdl.khach_hang.find((k) => k.ma_kh === hd.ma_kh);
    const mapSP = Object.fromEntries(csdl.san_pham.map((s) => [s.ma_sp, s]));
    const chiTiet = csdl.chi_tiet_hoa_don.filter((ct) => ct.ma_hd === ma_hd);
    const danhsachmon = chiTiet.map((c) => {
        const sp = mapSP[c.ma_sp];
        return `- ${sp?.ten_sp || c.ma_sp} (x${c.so_luong} ${sp?.don_vi || ''}) [BH ${sp?.bao_hanh || 0}T]: ${dinhdangtien(c.thanh_tien)}`;
    }).join('\n');
    alert(`PHIẾU HÓA ĐƠN BÁN HÀNG SEVO\nMã HĐ: ${hd.ma_hd}\nKhách hàng: ${kh?.ho_ten || 'Khách lẻ'} - ${kh?.sdt || ''}\nNgày lập: ${hd.ngay_lap}\n------------------------\n${danhsachmon}\n------------------------\nTỔNG CỘNG: ${dinhdangtien(hd.tong_tien)}`);
}

function vehoadonlichsu(csdl, mapKhachHang, mapNhanVien) {
    const tukhoa = (document.getElementById('timkiemhoadon')?.value || '').toLowerCase();
    const dsloc = csdl.hoa_don.slice().reverse().filter((hd) => {
        const tenkh = (mapKhachHang[hd.ma_kh]?.ho_ten || '').toLowerCase();
        return hd.ma_hd.toLowerCase().includes(tukhoa) || tenkh.includes(tukhoa);
    });

    document.getElementById('banglichsuhoadon').innerHTML = dsloc.map((hd) => `
        <tr class="hover:bg-zinc-50/80">
            <td class="py-2.5 px-4 font-mono text-xs font-medium text-zinc-900">${hd.ma_hd}</td>
            <td class="py-2.5 px-4 text-zinc-800">${mapKhachHang[hd.ma_kh]?.ho_ten || 'Khách lẻ'}</td>
            <td class="py-2.5 px-4 text-xs text-zinc-500">${mapNhanVien[hd.ma_nv] || hd.ma_nv}</td>
            <td class="py-2.5 px-4 text-xs text-zinc-400 so_thang_hang">${hd.ngay_lap}</td>
            <td class="py-2.5 px-4 text-right font-semibold text-zinc-950 so_thang_hang">${dinhdangtien(hd.tong_tien)}</td>
            <td class="py-2.5 px-4 text-center">
                <button type="button" onclick="inhoadon('${hd.ma_hd}')" class="text-xs font-medium text-zinc-600 hover:text-zinc-950 underline cursor-pointer">Xem / In</button>
            </td>
        </tr>
    `).join('');
}

function renderBanHang(csdl, { mapKhachHang, mapNhanVien }) {
    document.getElementById('chonkhachhang_hd').innerHTML = csdl.khach_hang.map(
        (kh) => `<option value="${kh.ma_kh}">${kh.ho_ten} (${kh.sdt})</option>`
    ).join('');

    document.getElementById('chonsanpham_hd').innerHTML = csdl.san_pham.map(
        (sp) => `<option value="${sp.ma_sp}">${sp.ten_sp} — ${dinhdangtien(sp.gia_ban)} (Kho: ${sp.ton_kho} ${sp.don_vi})</option>`
    ).join('');

    vehoadonlichsu(csdl, mapKhachHang, mapNhanVien);
    vegiohangtam();
}

function taomahoadonmoi(danhsachhd) {
    const lonnhat = danhsachhd.reduce((max, hd) => {
        const so = parseInt(String(hd.ma_hd).replace(/\D/g, ''), 10);
        return !isNaN(so) && so > max ? so : max;
    }, 1000);
    return 'HD' + (lonnhat + 1);
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('nutthemvaogio')?.addEventListener('click', () => {
        const ma_sp = document.getElementById('chonsanpham_hd').value;
        const so_luong = parseInt(document.getElementById('soluong_hd').value, 10);
        const csdl = laycsdl();
        const sp = csdl.san_pham.find((s) => s.ma_sp === ma_sp);

        if (!sp || so_luong <= 0) return;

        const tronggio = giohangtam.find((g) => g.ma_sp === ma_sp);
        const tongsoluongdukien = so_luong + (tronggio ? tronggio.so_luong : 0);

        if (tongsoluongdukien > sp.ton_kho) {
            hienthongbao(`Không đủ tồn kho! Sản phẩm này chỉ còn ${sp.ton_kho} ${sp.don_vi}.`);
            return;
        }

        if (tronggio) {
            tronggio.so_luong += so_luong;
            tronggio.thanh_tien = tronggio.so_luong * tronggio.don_gia;
        } else {
            giohangtam.push({
                ma_sp: sp.ma_sp,
                ten_sp: sp.ten_sp,
                so_luong,
                don_gia: sp.gia_ban,
                thanh_tien: so_luong * sp.gia_ban
            });
        }
        vegiohangtam();
    });

    document.getElementById('nutluuhoadon')?.addEventListener('click', async () => {
        if (giohangtam.length === 0) {
            hienthongbao('Vui lòng thêm ít nhất 1 sản phẩm vào hóa đơn.');
            return;
        }

        const nutluu = document.getElementById('nutluuhoadon');
        nutluu.disabled = true;

        try {
            const csdl = laycsdl();
            const nguoidung = JSON.parse(sessionStorage.getItem('sevo_nguoi_dung') || '{"ma_nv":"NV01"}');
            const ma_kh = document.getElementById('chonkhachhang_hd').value;
            const tong_tien = giohangtam.reduce((tong, item) => tong + item.thanh_tien, 0);
            const ngay_lap = new Date().toISOString().slice(0, 10);
            const ma_hd = taomahoadonmoi(csdl.hoa_don);

            const hoadonmoi = {
                ma_hd,
                ngay_lap,
                ma_kh,
                ma_nv: nguoidung.ma_nv || 'NV01',
                tong_tien,
                trang_thai: 'Đã thanh toán'
            };

            const danhsachchitiet = giohangtam.map((item) => ({
                ma_hd,
                ma_sp: item.ma_sp,
                so_luong: item.so_luong,
                don_gia: item.don_gia,
                thanh_tien: item.thanh_tien
            }));

            const danhsachtonkhomoi = giohangtam.map((item) => {
                const sp = csdl.san_pham.find((s) => s.ma_sp === item.ma_sp);
                return {
                    ma_sp: item.ma_sp,
                    ton_kho: Math.max(0, (sp ? sp.ton_kho : 0) - item.so_luong)
                };
            });

            await luuhoadonsupabase(hoadonmoi, danhsachchitiet, danhsachtonkhomoi);
            giohangtam = [];
            capnhattoanbogiaodien();
            hienthongbao(`Đã lập hóa đơn ${ma_hd} lên Supabase!`);
        } catch (loi) {
            hienthongbao('Lỗi khi lưu hóa đơn lên Supabase.');
        } finally {
            nutluu.disabled = false;
        }
    });

    document.getElementById('timkiemhoadon')?.addEventListener('input', capnhattoanbogiaodien);
});