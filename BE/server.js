require('dotenv').config();
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { createClient } = require('@supabase/supabase-js');

const app = express();
app.use(cors());
app.use(express.json());

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_KEY
);

const JWT_SECRET = process.env.JWT_SECRET || 'sevo_secret_key';

function xacthuctoken(req, res, next) {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) {
        return res.status(401).json({ thong_bao: 'Chưa đăng nhập.' });
    }
    try {
        req.nguoidung = jwt.verify(token, JWT_SECRET);
        next();
    } catch (loi) {
        return res.status(401).json({ thong_bao: 'Phiên đăng nhập hết hạn.' });
    }
}

function chiquyenadmin(req, res, next) {
    if (req.nguoidung?.quyen !== 'admin') {
        return res.status(403).json({ thong_bao: 'Chỉ Quản trị viên mới có quyền thực hiện.' });
    }
    next();
}

app.post('/api/dangnhap', async (req, res) => {
    const { ten_dn, mat_khau } = req.body || {};
    if (!ten_dn || !mat_khau) {
        return res.status(400).json({ thong_bao: 'Vui lòng nhập đầy đủ thông tin.' });
    }

    const { data: tk, error } = await supabase
        .from('tai_khoan')
        .select('*')
        .eq('ten_dn', ten_dn)
        .eq('trang_thai', 'Hoạt động')
        .maybeSingle();

    if (error || !tk) {
        return res.status(401).json({ thong_bao: 'Tên đăng nhập không tồn tại hoặc đã bị khóa.' });
    }

    let khopMatKhau = false;
    if (tk.mat_khau && tk.mat_khau.startsWith('$2')) {
        khopMatKhau = await bcrypt.compare(mat_khau, tk.mat_khau);
    } else {
        khopMatKhau = tk.mat_khau === mat_khau;
        if (khopMatKhau) {
            const matKhauMaHoa = await bcrypt.hash(mat_khau, 10);
            await supabase.from('tai_khoan').update({ mat_khau: matKhauMaHoa }).eq('ma_nv', tk.ma_nv);
        }
    }

    if (!khopMatKhau) {
        return res.status(401).json({ thong_bao: 'Mật khẩu không chính xác.' });
    }

    const thongTinAnToan = {
        ma_nv: tk.ma_nv,
        ten_dn: tk.ten_dn,
        ho_ten: tk.ho_ten,
        sdt: tk.sdt,
        quyen: tk.quyen,
        trang_thai: tk.trang_thai
    };

    const token = jwt.sign(thongTinAnToan, JWT_SECRET, { expiresIn: '12h' });
    res.json({ token, nguoi_dung: thongTinAnToan });
});

app.get('/api/dulieu', xacthuctoken, async (req, res) => {
    const laAdmin = req.nguoidung.quyen === 'admin';
    const [
        kqDanhMuc,
        kqSanPham,
        kqKhachHang,
        kqNhaCungCap,
        kqTaiKhoan,
        kqHoaDon,
        kqChiTietHoaDon,
        kqPhieuNhap,
        kqChiTietPhieuNhap
    ] = await Promise.all([
        supabase.from('danh_muc').select('*').order('ma_dm', { ascending: true }),
        supabase.from('san_pham').select('*').order('ma_sp', { ascending: true }),
        supabase.from('khach_hang').select('*').order('ma_kh', { ascending: true }),
        supabase.from('nha_cung_cap').select('*').order('ma_ncc', { ascending: true }),
        laAdmin
            ? supabase.from('tai_khoan').select('ma_nv, ten_dn, ho_ten, sdt, quyen, trang_thai').order('ma_nv', { ascending: true })
            : supabase.from('tai_khoan').select('ma_nv, ten_dn, ho_ten, sdt, quyen, trang_thai').eq('ma_nv', req.nguoidung.ma_nv),
        supabase.from('hoa_don').select('*').order('ma_hd', { ascending: true }),
        supabase.from('chi_tiet_hoa_don').select('*'),
        supabase.from('phieu_nhap').select('*').order('ma_pn', { ascending: true }),
        supabase.from('chi_tiet_phieu_nhap').select('*')
    ]);

    const loi = [
        kqDanhMuc.error, kqSanPham.error, kqKhachHang.error,
        kqNhaCungCap.error, kqTaiKhoan.error, kqHoaDon.error,
        kqChiTietHoaDon.error, kqPhieuNhap.error, kqChiTietPhieuNhap.error
    ].find(Boolean);

    if (loi) {
        return res.status(500).json({ thong_bao: loi.message });
    }

    res.json({
        danh_muc: kqDanhMuc.data || [],
        san_pham: kqSanPham.data || [],
        khach_hang: kqKhachHang.data || [],
        nha_cung_cap: kqNhaCungCap.data || [],
        tai_khoan: kqTaiKhoan.data || [],
        hoa_don: kqHoaDon.data || [],
        chi_tiet_hoa_don: kqChiTietHoaDon.data || [],
        phieu_nhap: kqPhieuNhap.data || [],
        chi_tiet_phieu_nhap: kqChiTietPhieuNhap.data || []
    });
});

app.post('/api/sanpham', xacthuctoken, chiquyenadmin, async (req, res) => {
    const { error } = await supabase.from('san_pham').insert([req.body]);
    if (error) return res.status(400).json({ thong_bao: error.message });
    res.json({ thanh_cong: true });
});

app.put('/api/sanpham/:ma_sp', xacthuctoken, chiquyenadmin, async (req, res) => {
    const { error } = await supabase.from('san_pham').update(req.body).eq('ma_sp', req.params.ma_sp);
    if (error) return res.status(400).json({ thong_bao: error.message });
    res.json({ thanh_cong: true });
});

app.delete('/api/sanpham/:ma_sp', xacthuctoken, chiquyenadmin, async (req, res) => {
    const { error } = await supabase.from('san_pham').delete().eq('ma_sp', req.params.ma_sp);
    if (error) return res.status(400).json({ thong_bao: error.message });
    res.json({ thanh_cong: true });
});

app.post('/api/hoadon', xacthuctoken, async (req, res) => {
    const { hoadonmoi, danhsachchitiet, danhsachtonkhomoi } = req.body;
    const { error: loiHD } = await supabase.from('hoa_don').insert([hoadonmoi]);
    if (loiHD) return res.status(400).json({ thong_bao: loiHD.message });

    const { error: loiCT } = await supabase.from('chi_tiet_hoa_don').insert(danhsachchitiet);
    if (loiCT) return res.status(400).json({ thong_bao: loiCT.message });

    for (const item of danhsachtonkhomoi) {
        const { error: loiTon } = await supabase
            .from('san_pham')
            .update({ ton_kho: item.ton_kho })
            .eq('ma_sp', item.ma_sp);
        if (loiTon) return res.status(400).json({ thong_bao: loiTon.message });
    }

    res.json({ thanh_cong: true });
});

app.post('/api/phieunhap', xacthuctoken, async (req, res) => {
    const { phieunhapmoi, chitietnhap, capnhatsp } = req.body;
    const { error: loiPN } = await supabase.from('phieu_nhap').insert([phieunhapmoi]);
    if (loiPN) return res.status(400).json({ thong_bao: loiPN.message });

    const { error: loiCT } = await supabase.from('chi_tiet_phieu_nhap').insert([chitietnhap]);
    if (loiCT) return res.status(400).json({ thong_bao: loiCT.message });

    const { error: loiSP } = await supabase
        .from('san_pham')
        .update({ ton_kho: capnhatsp.ton_kho, gia_nhap: capnhatsp.gia_nhap })
        .eq('ma_sp', capnhatsp.ma_sp);
    if (loiSP) return res.status(400).json({ thong_bao: loiSP.message });

    res.json({ thanh_cong: true });
});

app.post('/api/khachhang', xacthuctoken, async (req, res) => {
    const { error } = await supabase.from('khach_hang').insert([req.body]);
    if (error) return res.status(400).json({ thong_bao: error.message });
    res.json({ thanh_cong: true });
});

app.post('/api/taikhoan', xacthuctoken, chiquyenadmin, async (req, res) => {
    const dulieu = { ...req.body };
    dulieu.mat_khau = await bcrypt.hash(dulieu.mat_khau, 10);
    const { error } = await supabase.from('tai_khoan').insert([dulieu]);
    if (error) return res.status(400).json({ thong_bao: error.message });
    res.json({ thanh_cong: true });
});

app.put('/api/taikhoan/:ma_nv', xacthuctoken, chiquyenadmin, async (req, res) => {
    const { error } = await supabase.from('tai_khoan').update(req.body).eq('ma_nv', req.params.ma_nv);
    if (error) return res.status(400).json({ thong_bao: error.message });
    res.json({ thanh_cong: true });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`SEVO BE running on port ${PORT}`);
});