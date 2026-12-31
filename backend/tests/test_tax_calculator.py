from app.services.tax_calculator import calculate_tax, calculate_rental_tax

def test_duoi_nguong():
    r = calculate_tax([{"industry": "phan_phoi_hang_hoa", "revenue": 800_000_000}])
    assert r["total_tax"] == 0 and r["obligation"] == "thong_bao_doanh_thu"

def test_dung_nguong_1ty():
    assert calculate_tax([{"industry": "dich_vu", "revenue": 1_000_000_000}])["total_tax"] == 0

def test_tap_hoa_2ty():
    r = calculate_tax([{"industry": "phan_phoi_hang_hoa", "revenue": 2_000_000_000}])
    assert r["vat"] == 20_000_000          # 2 tỷ x 1%
    assert r["pit"] == 5_000_000           # (2 tỷ - 1 tỷ) x 0,5%
    assert r["filing_period"] == "quy"

def test_nhieu_nganh_tru_nganh_loi_nhat():
    r = calculate_tax([{"industry": "phan_phoi_hang_hoa", "revenue": 1_500_000_000},
                       {"industry": "dich_vu", "revenue": 800_000_000}])
    # trừ 800tr vào dịch vụ (2%) trước, còn 200tr trừ vào hàng hóa
    assert r["pit"] == round(1_300_000_000 * 0.005)
    assert r["vat"] == 15_000_000 + 40_000_000

def test_tren_3ty_bat_buoc_thu_nhap():
    r = calculate_tax([{"industry": "san_xuat_van_tai", "revenue": 4_000_000_000}])
    assert r["need_input"] == "expenses"
    r = calculate_tax([{"industry": "san_xuat_van_tai", "revenue": 4_000_000_000}], expenses=3_000_000_000)
    assert r["pit"] == 170_000_000 and r["vat"] == 120_000_000

def test_mien_thue_nho():
    r = calculate_tax([{"industry": "phan_phoi_hang_hoa", "revenue": 1_010_000_000}])
    assert r["pit"] == 0 and r["pit_exempt_small"]   # 10tr x 0,5% = 50.000

def test_nganh_sai():
    assert "error" in calculate_tax([{"industry": "abc", "revenue": 1}])

def test_cho_thue_bds():
    r = calculate_rental_tax(1_200_000_000)
    assert r["vat"] == 60_000_000 and r["pit"] == 10_000_000
