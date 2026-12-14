let bieudoDoanhThuTheoKy = null;
let bieudoTyTrongDanhMuc = null;
let kyBieuDoDangVe = null;

function dinhDangNganGon(giatri) {
    if (giatri >= 1000000) {
        const trieu = giatri / 1000000;
        return (Number.isInteger(trieu) ? trieu : trieu.toFixed(1)) + 'tr';
    }
    if (giatri >= 1000) return Math.round(giatri / 1000) + 'k';
    return giatri;
}

function layChuoiNgayLui(soNgayTruoc) {
    const d = new Date();
    d.setDate(d.getDate() - soNgayTruoc);
    return d.toISOString().slice(0, 10);
}

function tinhChuoiDoanhThu(csdl, soNgay) {
    const nhanNgay = [];
    const giatriNgay = [];

    for (let i = soNgay - 1; i >= 0; i--) {
        const chuoiNgay = layChuoiNgayLui(i);
        nhanNgay.push(chuoiNgay.slice(8, 10) + '-' + chuoiNgay.slice(5, 7));

        const tongNgay = csdl.hoa_don
            .filter((hd) => hd.ngay_lap === chuoiNgay && hd.trang_thai === 'Đã thanh toán')
            .reduce((tong, hd) => tong + hd.tong_tien, 0);
        giatriNgay.push(tongNgay);
    }

    return { nhanNgay, giatriNgay };
}

function tinhThongKeDanhMuc(csdl) {
    const mapSanPham = Object.fromEntries(csdl.san_pham.map((sp) => [sp.ma_sp, sp]));
    const mapHoaDonHopLe = new Set(
        csdl.hoa_don.filter((hd) => hd.trang_thai === 'Đã thanh toán').map((hd) => hd.ma_hd)
    );

    const thongKeDanhMuc = csdl.danh_muc.map((dm) => ({
        ma_dm: dm.ma_dm,
        ten_dm: dm.ten_dm,
        so_luong_ban: 0,
        doanh_thu: 0
    }));

    csdl.chi_tiet_hoa_don.forEach((ct) => {
        if (!mapHoaDonHopLe.has(ct.ma_hd)) return;
        const sp = mapSanPham[ct.ma_sp];
        if (!sp) return;
        const nhom = thongKeDanhMuc.find((t) => t.ma_dm === sp.ma_dm);
        if (nhom) {
            nhom.so_luong_ban += ct.so_luong;
            nhom.doanh_thu += ct.thanh_tien;
        }
    });

    return thongKeDanhMuc;
}

function capnhatbieudotongquan(csdl, kyDoanhThu = '7ngay', thongKeDanhMuc = null) {
    if (typeof Chart === 'undefined') return;
    if (document.getElementById('trang_tongquan')?.classList.contains('hidden')) return;

    Chart.defaults.font.family = "'Be Vietnam Pro', sans-serif";
    Chart.defaults.color = '#71717a';

    const soNgay = kyDoanhThu === '1thang' ? 30 : 7;
    const { nhanNgay, giatriNgay } = tinhChuoiDoanhThu(csdl, soNgay);

    const tieudeBieuDo = document.getElementById('tieudebieudodoanhthu');
    if (tieudeBieuDo) {
        tieudeBieuDo.textContent = kyDoanhThu === '1thang'
            ? 'Biểu đồ doanh thu 30 ngày gần nhất'
            : 'Biểu đồ doanh thu 7 ngày gần nhất';
    }

    const ctxDoanhThu = document.getElementById('bieudodoanhthu7ngay');
    if (ctxDoanhThu) {
        if (bieudoDoanhThuTheoKy && kyBieuDoDangVe === kyDoanhThu) {
            bieudoDoanhThuTheoKy.data.labels = nhanNgay;
            bieudoDoanhThuTheoKy.data.datasets[0].data = giatriNgay;
            bieudoDoanhThuTheoKy.update('none');
        } else {
        if (bieudoDoanhThuTheoKy) bieudoDoanhThuTheoKy.destroy();
        kyBieuDoDangVe = kyDoanhThu;
        bieudoDoanhThuTheoKy = new Chart(ctxDoanhThu, {
            type: 'bar',
            data: {
                labels: nhanNgay,
                datasets: [{
                    label: 'Doanh thu',
                    data: giatriNgay,
                    backgroundColor: '#18181b',
                    hoverBackgroundColor: '#3f3f46',
                    borderRadius: 0,
                    maxBarThickness: soNgay === 30 ? 16 : 32
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animations: {
                    x: { duration: 0 },
                    width: { duration: 0 }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: '#18181b',
                        padding: 10,
                        cornerRadius: 8,
                        callbacks: {
                            label: (ctx) => ' ' + new Intl.NumberFormat('vi-VN').format(ctx.raw) + ' ₫'
                        }
                    }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        border: { display: false },
                        ticks: {
                            maxTicksLimit: soNgay === 30 ? 10 : 7
                        }
                    },
                    y: {
                        beginAtZero: true,
                        border: { display: false },
                        grid: { color: '#f4f4f5' },
                        ticks: {
                            maxTicksLimit: 6,
                            callback: (val) => dinhDangNganGon(val)
                        }
                    }
                }
            }
        });
        }
    }

    const dsDanhMuc = thongKeDanhMuc || tinhThongKeDanhMuc(csdl);
    const bangMau = ['#18181b', '#52525b', '#a1a1aa', '#d4d4d8'];
    const ctxTyTrong = document.getElementById('bieudotytrongdanhmuc');
    if (ctxTyTrong) {
        const chuthich = document.getElementById('chuthichdanhmuc');
        if (chuthich) {
            chuthich.innerHTML = dsDanhMuc.map((item, idx) => `
                <div class="flex items-center justify-between text-xs">
                    <div class="flex items-center gap-2">
                        <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${bangMau[idx % bangMau.length]}"></span>
                        <span class="text-zinc-600">${item.ten_dm}</span>
                    </div>
                    <span class="font-semibold text-zinc-900 so_thang_hang">${new Intl.NumberFormat('vi-VN').format(item.doanh_thu)} ₫</span>
                </div>
            `).join('');
        }

        if (bieudoTyTrongDanhMuc) {
            bieudoTyTrongDanhMuc.data.labels = dsDanhMuc.map((t) => t.ten_dm);
            bieudoTyTrongDanhMuc.data.datasets[0].data = dsDanhMuc.map((t) => t.doanh_thu);
            bieudoTyTrongDanhMuc.update('none');
        } else {
        bieudoTyTrongDanhMuc = new Chart(ctxTyTrong, {
            type: 'doughnut',
            data: {
                labels: dsDanhMuc.map((t) => t.ten_dm),
                datasets: [{
                    data: dsDanhMuc.map((t) => t.doanh_thu),
                    backgroundColor: bangMau,
                    borderWidth: 2,
                    borderColor: '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '72%',
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: '#18181b',
                        padding: 10,
                        cornerRadius: 8,
                        callbacks: {
                            label: (ctx) => ' ' + new Intl.NumberFormat('vi-VN').format(ctx.raw) + ' ₫'
                        }
                    }
                }
            }
        });
        }
    }
}

function doichedocongno() {
    chedocongno = chedocongno === 'nhacungcap' ? 'daily' : 'nhacungcap';
    capnhattoanbogiaodien();
}

function chonkydoanhthu(ky) {
    kydoanhthubieudo = ky;
    const nut7 = document.getElementById('nutky_7ngay');
    const nut30 = document.getElementById('nutky_1thang');
    if (nut7 && nut30) {
        nut7.className = ky === '7ngay'
            ? 'px-2.5 py-1 text-[11px] font-semibold rounded bg-zinc-900 text-white cursor-pointer'
            : 'px-2.5 py-1 text-[11px] font-medium rounded text-zinc-600 hover:text-zinc-950 cursor-pointer';
        nut30.className = ky === '1thang'
            ? 'px-2.5 py-1 text-[11px] font-semibold rounded bg-zinc-900 text-white cursor-pointer'
            : 'px-2.5 py-1 text-[11px] font-medium rounded text-zinc-600 hover:text-zinc-950 cursor-pointer';
    }
    const csdl = laycsdl();
    capnhatbieudotongquan(csdl, kydoanhthubieudo, tinhThongKeDanhMuc(csdl));
}

function capnhatthecongno(csdl, chedo) {
    const nutchedo = document.getElementById('nutchedo_congno');
    const sotienel = document.getElementById('chiso_congno');
    const chuthichel = document.getElementById('chuthich_congno');

    if (chedo === 'nhacungcap') {
        const tongNoNCC = csdl.nha_cung_cap.reduce((tong, ncc) => tong + (ncc.cong_no || 0), 0);
        if (nutchedo) nutchedo.textContent = 'Nhà cung cấp';
        if (sotienel) sotienel.textContent = dinhdangtien(tongNoNCC);
        if (chuthichel) chuthichel.textContent = 'Tiền mình nợ nhà cung cấp';
    } else {
        const tongNoDaily = csdl.khach_hang.reduce((tong, kh) => tong + (kh.cong_no || 0), 0);
        if (nutchedo) nutchedo.textContent = 'Đại lý';
        if (sotienel) sotienel.textContent = dinhdangtien(tongNoDaily);
        if (chuthichel) chuthichel.textContent = 'Tiền đại lý / khách còn nợ';
    }
}

function capnhatsosanhdoanhthu(csdl, doanhThuHomNay) {
    const dHomQua = new Date();
    dHomQua.setDate(dHomQua.getDate() - 1);
    const homQua = dHomQua.toISOString().slice(0, 10);

    const doanhThuHomQua = csdl.hoa_don
        .filter((hd) => hd.ngay_lap === homQua && hd.trang_thai === 'Đã thanh toán')
        .reduce((tong, hd) => tong + hd.tong_tien, 0);

    const el = document.getElementById('sosanh_doanhthu_homqua');
    if (!el) return;

    let phantram = 0;
    let laTang = true;

    if (doanhThuHomQua === 0) {
        phantram = doanhThuHomNay > 0 ? 100 : 0;
        laTang = true;
    } else {
        const chenhlech = ((doanhThuHomNay - doanhThuHomQua) / doanhThuHomQua) * 100;
        laTang = chenhlech >= 0;
        phantram = Math.abs(Math.round(chenhlech));
    }

    if (laTang) {
        el.className = 'inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 so_thang_hang shrink-0';
        el.innerHTML = `<span>↑</span><span>${phantram}% tăng</span>`;
    } else {
        el.className = 'inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 so_thang_hang shrink-0';
        el.innerHTML = `<span>↓</span><span>${phantram}% giảm</span>`;
    }
}

function renderTongQuan(csdl, { mapKhachHang, mapDanhMuc, chedocongno: chedo, kydoanhthubieudo: ky }) {
    const homNay = new Date().toISOString().slice(0, 10);
    const hoaDonHomNay = csdl.hoa_don.filter((hd) => hd.ngay_lap === homNay && hd.trang_thai === 'Đã thanh toán');
    const doanhThuHomNay = hoaDonHomNay.reduce((tong, hd) => tong + hd.tong_tien, 0);
    const spSapHet = csdl.san_pham.filter((sp) => sp.ton_kho <= 5);

    document.getElementById('chiso_doanhthungay').textContent = dinhdangtien(doanhThuHomNay);
    document.getElementById('chuthich_doanhthungay').textContent = `Ngày ${homNay.split('-').reverse().join('/')}`;
    capnhatsosanhdoanhthu(csdl, doanhThuHomNay);

    document.getElementById('chiso_hoadonngay').textContent = hoaDonHomNay.length;
    capnhatthecongno(csdl, chedo);
    document.getElementById('chiso_saphethang').textContent = spSapHet.length;

    const thongKeDanhMuc = tinhThongKeDanhMuc(csdl);

    document.getElementById('banggiaodichganday').innerHTML = csdl.hoa_don.slice().reverse().slice(0, 5).map((hd) => `
        <tr class="hover:bg-zinc-50/80 transition">
            <td class="py-2.5 px-4 font-mono text-xs font-medium text-zinc-900">${hd.ma_hd}</td>
            <td class="py-2.5 px-4 text-zinc-800">${mapKhachHang[hd.ma_kh]?.ho_ten || 'Khách lẻ'}</td>
            <td class="py-2.5 px-4 text-zinc-400 text-xs so_thang_hang">${hd.ngay_lap}</td>
            <td class="py-2.5 px-4 text-right font-semibold text-zinc-950 so_thang_hang">${dinhdangtien(hd.tong_tien)}</td>
            <td class="py-2.5 px-4"><span class="px-2 py-0.5 text-[11px] font-medium rounded-md bg-zinc-100 text-zinc-700">${hd.trang_thai}</span></td>
        </tr>
    `).join('');

    document.getElementById('bangcanhbaoton').innerHTML = spSapHet.length === 0
        ? `<tr><td colspan="4" class="py-6 text-center text-xs text-zinc-400">Tất cả thiết bị đều đủ tồn kho an toàn.</td></tr>`
        : spSapHet.map((sp) => `
            <tr class="hover:bg-zinc-50/80 transition">
                <td class="py-2.5 px-4 font-mono text-xs text-zinc-500">${sp.ma_sp}</td>
                <td class="py-2.5 px-4 text-zinc-800 font-medium">${sp.ten_sp}</td>
                <td class="py-2.5 px-4 text-zinc-600 text-xs">${mapDanhMuc[sp.ma_dm] || ''}</td>
                <td class="py-2.5 px-4 text-right"><span class="px-2 py-0.5 text-xs font-semibold rounded bg-amber-50 text-amber-700 so_thang_hang">${sp.ton_kho} ${sp.don_vi}</span></td>
            </tr>
        `).join('');

    capnhatbieudotongquan(csdl, ky, thongKeDanhMuc);

    return thongKeDanhMuc;
}