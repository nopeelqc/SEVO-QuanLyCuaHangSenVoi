let bieudoXuHuongThang = null;
let bieudoTopSanPham = null;

function capnhatbieudothongke(csdl, dulieuthongkedm) {
    if (typeof Chart === 'undefined') return;
    if (document.getElementById('trang_thongke')?.classList.contains('hidden')) return;

    Chart.defaults.font.family = "'Be Vietnam Pro', sans-serif";
    Chart.defaults.color = '#71717a';

    const dl7 = tinhChuoiDoanhThu(csdl, 7);

    const ctxXuHuong = document.getElementById('bieudoxuhuongthang');
    if (ctxXuHuong) {
        if (bieudoXuHuongThang) {
            bieudoXuHuongThang.data.labels = dl7.nhanNgay;
            bieudoXuHuongThang.data.datasets[0].data = dl7.giatriNgay;
            bieudoXuHuongThang.update('none');
        } else bieudoXuHuongThang = new Chart(ctxXuHuong, {
            type: 'line',
            data: {
                labels: dl7.nhanNgay,
                datasets: [{
                    label: 'Doanh thu',
                    data: dl7.giatriNgay,
                    borderColor: '#18181b',
                    backgroundColor: 'rgba(24, 24, 27, 0.06)',
                    borderWidth: 2,
                    pointBackgroundColor: '#18181b',
                    pointRadius: 3.5,
                    fill: true,
                    tension: 0.35
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: { grid: { display: false }, border: { display: false } },
                    y: {
                        beginAtZero: true,
                        border: { display: false },
                        grid: { color: '#f4f4f5' },
                        ticks: { maxTicksLimit: 6, callback: (val) => dinhDangNganGon(val) }
                    }
                }
            }
        });
    }

    const ctxTopSP = document.getElementById('bieudotopsanpham');
    if (ctxTopSP) {
        if (bieudoTopSanPham) {
            bieudoTopSanPham.data.labels = dulieuthongkedm.map((t) => t.ten_dm);
            bieudoTopSanPham.data.datasets[0].data = dulieuthongkedm.map((t) => t.doanh_thu);
            bieudoTopSanPham.update('none');
        } else bieudoTopSanPham = new Chart(ctxTopSP, {
            type: 'bar',
            data: {
                labels: dulieuthongkedm.map((t) => t.ten_dm),
                datasets: [{
                    label: 'Doanh thu',
                    data: dulieuthongkedm.map((t) => t.doanh_thu),
                    backgroundColor: '#27272a',
                    borderRadius: 6,
                    barThickness: 20
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: {
                        beginAtZero: true,
                        border: { display: false },
                        grid: { color: '#f4f4f5' },
                        ticks: { maxTicksLimit: 5, callback: (val) => dinhDangNganGon(val) }
                    },
                    y: { grid: { display: false }, border: { display: false } }
                }
            }
        });
    }
}

function renderThongKe(csdl, { dulieuthongkedm }) {
    const tongDoanhThuLuyKe = csdl.hoa_don
        .filter((hd) => hd.trang_thai === 'Đã thanh toán')
        .reduce((tong, hd) => tong + hd.tong_tien, 0);
    const tongTonKho = csdl.san_pham.reduce((tong, sp) => tong + sp.ton_kho, 0);

    document.getElementById('tk_tongdoanhthu').textContent = dinhdangtien(tongDoanhThuLuyKe);
    document.getElementById('tk_tonghoadon').textContent = csdl.hoa_don.length;
    document.getElementById('tk_tongtonkho').textContent = tongTonKho;
    document.getElementById('tk_tongkhachhang').textContent = csdl.khach_hang.length;

    const bangchitiettk = document.getElementById('bangchitietthongke');
    if (bangchitiettk) {
        const tongdttoanbo = dulieuthongkedm.reduce((tong, d) => tong + d.doanh_thu, 0);
        bangchitiettk.innerHTML = dulieuthongkedm.map((item) => {
            const tytrong = tongdttoanbo > 0 ? ((item.doanh_thu / tongdttoanbo) * 100).toFixed(1) : '0.0';
            return `
                <tr class="hover:bg-zinc-50/80">
                    <td class="py-2.5 px-4 font-mono text-xs text-zinc-500">${item.ma_dm}</td>
                    <td class="py-2.5 px-4 font-medium text-zinc-900">${item.ten_dm}</td>
                    <td class="py-2.5 px-4 text-right text-zinc-700 so_thang_hang">${item.so_luong_ban}</td>
                    <td class="py-2.5 px-4 text-right font-semibold text-zinc-950 so_thang_hang">${dinhdangtien(item.doanh_thu)}</td>
                    <td class="py-2.5 px-4 text-right text-zinc-500 so_thang_hang">${tytrong}%</td>
                </tr>
            `;
        }).join('');
    }

    capnhatbieudothongke(csdl, dulieuthongkedm);
}