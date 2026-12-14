let bieudoXuHuongThang = null;
let bieudoTopSanPham = null;

const truckhongluoi = {
    beginAtZero: true,
    border: { display: false },
    grid: { color: '#f4f4f5' }
};

function vebieudoxuhuong(csdl) {
    const canvas = document.getElementById('bieudoxuhuongthang');
    if (!canvas) return;

    const { nhanNgay, giatriNgay } = tinhChuoiDoanhThu(csdl, 7);

    if (bieudoXuHuongThang) {
        bieudoXuHuongThang.data.labels = nhanNgay;
        bieudoXuHuongThang.data.datasets[0].data = giatriNgay;
        bieudoXuHuongThang.update('none');
        return;
    }

    bieudoXuHuongThang = new Chart(canvas, {
        type: 'line',
        data: {
            labels: nhanNgay,
            datasets: [{
                label: 'Doanh thu',
                data: giatriNgay,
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
                    ...truckhongluoi,
                    ticks: { maxTicksLimit: 6, callback: (val) => dinhDangNganGon(val) }
                }
            }
        }
    });
}

function vebieudotopdanhmuc(dulieuthongkedm) {
    const canvas = document.getElementById('bieudotopsanpham');
    if (!canvas) return;

    const nhan = dulieuthongkedm.map((t) => t.ten_dm);
    const giatri = dulieuthongkedm.map((t) => t.doanh_thu);

    if (bieudoTopSanPham) {
        bieudoTopSanPham.data.labels = nhan;
        bieudoTopSanPham.data.datasets[0].data = giatri;
        bieudoTopSanPham.update('none');
        return;
    }

    bieudoTopSanPham = new Chart(canvas, {
        type: 'bar',
        data: {
            labels: nhan,
            datasets: [{
                label: 'Doanh thu',
                data: giatri,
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
                    ...truckhongluoi,
                    ticks: { maxTicksLimit: 5, callback: (val) => dinhDangNganGon(val) }
                },
                y: { grid: { display: false }, border: { display: false } }
            }
        }
    });
}

function capnhatbieudothongke(csdl, dulieuthongkedm) {
    if (typeof Chart === 'undefined') return;
    if (document.getElementById('trang_thongke')?.classList.contains('hidden')) return;

    Chart.defaults.font.family = "'Be Vietnam Pro', sans-serif";
    Chart.defaults.color = '#71717a';

    vebieudoxuhuong(csdl);
    vebieudotopdanhmuc(dulieuthongkedm);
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