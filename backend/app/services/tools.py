from app.services.tax_calculator import RATES, calculate_rental_tax, calculate_tax

INDUSTRY_CODES = [i["code"] for i in RATES["industries"]]

TOOLS = [
    {
        "name": "calculate_tax",
        "description": ("Tính thuế GTGT và TNCN năm cho hộ kinh doanh, cá nhân kinh doanh (không dùng cho cho thuê "
                        "bất động sản). Mã ngành: phan_phoi_hang_hoa, dich_vu, cho_thue_tai_san (trừ BĐS), "
                        "san_xuat_van_tai (gồm ăn uống), noi_dung_so, khac."),
        "input_schema": {
            "type": "object",
            "properties": {
                "activities": {
                    "type": "array", "minItems": 1,
                    "items": {"type": "object",
                              "properties": {"industry": {"type": "string", "enum": INDUSTRY_CODES},
                                             "revenue": {"type": "number", "description": "Doanh thu NĂM (VND)"}},
                              "required": ["industry", "revenue"]}},
                "method": {"type": "string", "enum": ["doanh_thu", "thu_nhap"],
                           "description": "doanh_thu (mặc định, cho DT > 1 tỷ đến 3 tỷ) hoặc thu_nhap"},
                "expenses": {"type": "number", "description": "Tổng chi phí hợp lệ năm, bắt buộc khi thu_nhap"}},
            "required": ["activities"]}},
    {
        "name": "calculate_rental_tax",
        "description": "Tính thuế GTGT, TNCN năm cho cá nhân cho thuê bất động sản (nhà, mặt bằng, đất).",
        "input_schema": {"type": "object",
                         "properties": {"annual_rent": {"type": "number", "description": "Tổng tiền thuê năm (VND)"}},
                         "required": ["annual_rent"]}},
]


def run_tool(name: str, args: dict) -> dict:
    try:
        if name == "calculate_tax":
            return calculate_tax(args.get("activities", []), args.get("method", "doanh_thu"), args.get("expenses"))
        if name == "calculate_rental_tax":
            return calculate_rental_tax(args["annual_rent"])
        return {"error": f"Công cụ không tồn tại: {name}"}
    except Exception as e:  # không để lỗi tool làm sập cuộc chat
        return {"error": f"Lỗi khi tính: {e}"}