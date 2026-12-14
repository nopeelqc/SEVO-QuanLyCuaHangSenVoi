function momodalsanpham() {
    const nguoiDung = JSON.parse(sessionStorage.getItem('sevo_nguoi_dung') || '{}');
    if (nguoiDung.quyen !== 'admin') {
        hienthongbao('Chỉ Quản trị viên mới được thêm sản phẩm.');
        return;
    }
    document.getElementById('masanpham_sua').value = '';
    document.getElementById('bieumausanpham').reset();
    document.getElementById('tieudemodalsanpham').textContent = 'Thêm sản phẩm mới';
    const modal = document.getElementById('modalsanpham');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function dongmodalsanpham() {
    const modal = document.getElementById('modalsanpham');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

function suasanpham(ma_sp) {
    const csdl = laycsdl();
    const sp = csdl.san_pham.find((s) => s.ma_sp === ma_sp);
    if (!sp) return;
    document.getElementById('masanpham_sua').value = sp.ma_sp;
    document.getElementById('tensanpham_nhap').value = sp.ten_sp;
    document.getElementById('danhmucsanpham_nhap').value = sp.ma_dm;
    document.getElementById('donvi_nhap').value = sp.don_vi;
    document.getElementById('gianhap_nhap').value = sp.gia_nhap;
    document.getElementById('giaban_nhap').value = sp.gia_ban;
    document.getElementById('tonkhobandau_nhap').value = sp.ton_kho;
    document.getElementById('baohanh_nhap').value = sp.bao_hanh;
    document.getElementById('tieudemodalsanpham').textContent = 'Cập nhật sản phẩm ' + sp.ma_sp;
    const modal = document.getElementById('modalsanpham');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

async function xoasanpham(ma_sp) {
    if (!confirm('Bạn có chắc muốn xóa sản phẩm ' + ma_sp + ' khỏi danh mục?')) return;
    try {
        await xoasanphamsupabase(ma_sp);
        capnhattoanbogiaodien();
        hienthongbao('Đã xóa sản phẩm ' + ma_sp);
    } catch (loi) {
        hienthongbao('Không thể xóa sản phẩm hoặc bạn không có quyền admin.');
    }
}

function vebangsanpham(csdl, mapDanhMuc) {
    const nguoiDung = JSON.parse(sessionStorage.getItem('sevo_nguoi_dung') || '{}');
    const laAdmin = nguoiDung.quyen === 'admin';
    const tukhoa = (document.getElementById('timkiemsanpham')?.value || '').toLowerCase();
    const danhmucchon = document.getElementById('locdanhmuc')?.value || 'tatca';

    const dsloc = csdl.san_pham.filter((sp) => {
        const khopten = sp.ten_sp.toLowerCase().includes(tukhoa) || sp.ma_sp.toLowerCase().includes(tukhoa);
        const khopdm = danhmucchon === 'tatca' || sp.ma_dm === danhmucchon;
        return khopten && khopdm;
    });

    document.getElementById('bangsanpham').innerHTML = dsloc.map((sp) => `
        <tr class="hover:bg-zinc-50/80 transition">
            <td class="py-2.5 px-4 font-mono text-xs text-zinc-500">${sp.ma_sp}</td>
            <td class="py-2.5 px-4 font-medium text-zinc-900">${sp.ten_sp}</td>
            <td class="py-2.5 px-4 text-zinc-500 text-xs">${mapDanhMuc[sp.ma_dm] || ''}</td>
            <td class="py-2.5 px-4 text-zinc-500 text-xs">${sp.don_vi}</td>
            <td class="py-2.5 px-4 text-right text-zinc-500 so_thang_hang">${dinhdangtien(sp.gia_nhap)}</td>
            <td class="py-2.5 px-4 text-right font-semibold text-zinc-950 so_thang_hang">${dinhdangtien(sp.gia_ban)}</td>
            <td class="py-2.5 px-4 text-right so_thang_hang">
                <span class="px-2 py-0.5 text-xs font-semibold rounded ${sp.ton_kho <= 5 ? 'bg-amber-50 text-amber-700' : 'bg-zinc-100 text-zinc-700'}">
                    ${sp.ton_kho}
                </span>
            </td>
            <td class="py-2.5 px-4 text-center text-xs text-zinc-600 so_thang_hang">${sp.bao_hanh} tháng</td>
            <td class="py-2.5 px-4 text-center space-x-2">
                ${laAdmin
                    ? `<button type="button" onclick="suasanpham('${sp.ma_sp}')" class="text-xs font-medium text-zinc-700 hover:text-zinc-950 underline cursor-pointer">Sửa</button>
                       <button type="button" onclick="xoasanpham('${sp.ma_sp}')" class="text-xs font-medium text-red-600 hover:underline cursor-pointer">Xóa</button>`
                    : '<span class="text-xs text-zinc-400">Chỉ xem</span>'
                }
            </td>
        </tr>
    `).join('');
}

function renderSanPham(csdl, { mapDanhMuc }) {
    const bodanhmuc = document.getElementById('locdanhmuc');
    const giatrilochientai = bodanhmuc.value || 'tatca';
    bodanhmuc.innerHTML = `<option value="tatca">Tất cả danh mục</option>` +
        csdl.danh_muc.map((dm) => `<option value="${dm.ma_dm}">${dm.ten_dm}</option>`).join('');
    bodanhmuc.value = giatrilochientai;

    document.getElementById('danhmucsanpham_nhap').innerHTML = csdl.danh_muc.map(
        (dm) => `<option value="${dm.ma_dm}">${dm.ten_dm}</option>`
    ).join('');

    vebangsanpham(csdl, mapDanhMuc);
}

function taomasanphammoi(danhsachsp) {
    const lonnhat = danhsachsp.reduce((max, sp) => {
        const so = parseInt(String(sp.ma_sp).replace(/\D/g, ''), 10);
        return !isNaN(so) && so > max ? so : max;
    }, 0);
    return 'SV' + String(lonnhat + 1).padStart(3, '0');
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('bieumausanpham')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const csdl = laycsdl();
        const maspsua = document.getElementById('masanpham_sua').value;
        const ten_sp = document.getElementById('tensanpham_nhap').value.trim();
        const ma_dm = document.getElementById('danhmucsanpham_nhap').value;
        const don_vi = document.getElementById('donvi_nhap').value.trim();
        const gia_nhap = parseInt(document.getElementById('gianhap_nhap').value, 10);
        const gia_ban = parseInt(document.getElementById('giaban_nhap').value, 10);
        const ton_kho = parseInt(document.getElementById('tonkhobandau_nhap').value, 10);
        const bao_hanh = parseInt(document.getElementById('baohanh_nhap').value, 10);

        try {
            if (maspsua) {
                await capnhatsanphamsupabase(maspsua, { ten_sp, ma_dm, don_vi, gia_nhap, gia_ban, ton_kho, bao_hanh });
                hienthongbao('Đã cập nhật thông tin sản phẩm ' + maspsua);
            } else {
                const ma_sp = taomasanphammoi(csdl.san_pham);
                await themsanphamsupabase({ ma_sp, ten_sp, ma_dm, don_vi, gia_nhap, gia_ban, ton_kho, bao_hanh });
                hienthongbao('Đã thêm sản phẩm mới ' + ma_sp);
            }
            dongmodalsanpham();
            capnhattoanbogiaodien();
        } catch (loi) {
            hienthongbao('Bạn không có quyền thực hiện thao tác này.');
        }
    });

    document.getElementById('timkiemsanpham')?.addEventListener('input', capnhattoanbogiaodien);
    document.getElementById('locdanhmuc')?.addEventListener('change', capnhattoanbogiaodien);
});