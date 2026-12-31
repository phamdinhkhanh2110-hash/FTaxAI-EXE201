"""Tính thuế GTGT, TNCN cho hộ/cá nhân kinh doanh (MVP FTaxAI).
Số liệu lấy từ tax_rates.json. Không ước lượng: thiếu dữ liệu thì trả lỗi yêu cầu bổ sung."""
import json
from pathlib import Path

RATES = json.loads((Path(__file__).resolve().parents[2] / "data" / "tax_rates.json").read_text(encoding="utf-8"))
IND = {i["code"]: i for i in RATES["industries"]}
TH = RATES["revenue_threshold"]


def _income_rate(total_revenue):
    for b in RATES["income_method_rates"]:
        hi = b["revenue_to_inclusive"]
        if total_revenue > b["revenue_from_exclusive"] and (hi is None or total_revenue <= hi):
            return b["rate"]
    return None


def calculate_tax(activities, method="doanh_thu", expenses=None):
    """activities: list of {"industry": code, "revenue": số tiền năm (VND)}
    method: "doanh_thu" (thuế suất × doanh thu tính thuế) hoặc "thu_nhap" ((doanh thu − chi phí) × thuế suất)
    expenses: tổng chi phí được trừ trong năm (bắt buộc khi method = "thu_nhap")."""
    if not activities:
        return {"error": "Thiếu thông tin ngành nghề và doanh thu."}
    for a in activities:
        if a.get("industry") not in IND:
            return {"error": f"Ngành '{a.get('industry')}' không hợp lệ.", "valid_industries": list(IND)}
        if not isinstance(a.get("revenue"), (int, float)) or a["revenue"] < 0:
            return {"error": "Doanh thu phải là số không âm (VND/năm)."}

    total = sum(a["revenue"] for a in activities)
    base = {"total_revenue": total, "threshold": TH, "effective_from": RATES["effective_from"],
            "legal_basis": [RATES["threshold_basis"]]}

    if total <= TH:
        return {**base, "vat": 0, "pit": 0, "total_tax": 0, "obligation": "thong_bao_doanh_thu",
                "explanation": "Doanh thu năm từ 01 tỷ trở xuống: không chịu thuế GTGT, không phải nộp TNCN. "
                               "Chỉ cần thông báo doanh thu (Mẫu 01/TKN-CNKD) chậm nhất ngày 31/01 năm sau."}

    # GTGT: toàn bộ doanh thu x tỷ lệ của từng ngành
    vat_lines = [{"industry": a["industry"], "revenue": a["revenue"], "rate": IND[a["industry"]]["vat_rate"],
                  "vat": round(a["revenue"] * IND[a["industry"]]["vat_rate"]),
                  "basis": IND[a["industry"]]["vat_basis"]} for a in activities]
    vat = sum(l["vat"] for l in vat_lines)

    if total > RATES["revenue_method_max"] and method == "doanh_thu":
        method = "thu_nhap"
        forced = True
    else:
        forced = False

    if method == "thu_nhap":
        if expenses is None:
            return {**base, "vat": vat, "vat_lines": vat_lines, "need_input": "expenses",
                    "explanation": ("Doanh thu trên 03 tỷ bắt buộc tính TNCN theo thu nhập. " if forced else "")
                                   + "Cần tổng chi phí được trừ trong năm để tính TNCN."}
        rate = _income_rate(total)
        taxable = max(total - expenses, 0)
        pit = round(taxable * rate)
        pit_detail = {"method": "thu_nhap", "taxable_income": taxable, "rate": rate, "forced": forced,
                      "basis": RATES["income_method_basis"]}
    else:
        # trừ 01 tỷ vào ngành có thuế suất TNCN cao nhất trước (phương án có lợi nhất)
        remaining = TH
        lines = []
        for a in sorted(activities, key=lambda x: IND[x["industry"]]["pit_rate"], reverse=True):
            ded = min(remaining, a["revenue"])
            remaining -= ded
            taxable = a["revenue"] - ded
            r = IND[a["industry"]]["pit_rate"]
            lines.append({"industry": a["industry"], "revenue": a["revenue"], "deducted": ded,
                          "taxable_revenue": taxable, "rate": r, "pit": round(taxable * r),
                          "basis": IND[a["industry"]]["pit_basis"]})
        pit = sum(l["pit"] for l in lines)
        pit_detail = {"method": "doanh_thu", "lines": lines}

    exempt = pit <= RATES["exempt_small_amount"]["value"]
    if exempt:
        pit = 0
    period = "thang" if total > 50_000_000_000 else "quy"
    return {**base, "vat": vat, "vat_lines": vat_lines, "pit": pit, "pit_detail": pit_detail,
            "pit_exempt_small": exempt, "total_tax": vat + pit, "obligation": "khai_thue",
            "filing_period": period, "form": "01/CNKD",
            "warnings": [i["vat_basis"] for i in (IND[a["industry"]] for a in activities) if i.get("need_verify")]}


def calculate_rental_tax(annual_rent):
    r = RATES["real_estate_rental"]
    if annual_rent <= TH:
        return {"vat": 0, "pit": 0, "total_tax": 0, "explanation": "Doanh thu cho thuê ≤ 01 tỷ: chỉ thông báo doanh thu (Mẫu 01/BĐS)."}
    vat = round(annual_rent * r["vat_rate"])
    pit = round((annual_rent - TH) * r["pit_rate"])
    return {"vat": vat, "pit": pit, "total_tax": vat + pit, "basis": r["basis"], "form": "01/BĐS"}
