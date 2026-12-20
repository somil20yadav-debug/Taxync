from typing import Dict, Any, List
from app.models import TaxCalculationRequest

# Mirror of frontend/src/utils/taxCalculations.ts — dono ka hisaab ek jaisa.
# FY 2025-26 slabs, 87A rebate/marginal relief, surcharge marginal relief,
# 4% cess, Section 288B rounding (nearest Rs 10).

MAX_STANDARD_DEDUCTION = 75000.0


def _round10(n: float) -> float:
    return float(round(n / 10.0) * 10)


def _slab_tax(taxable: float, slabs) -> float:
    tax = 0.0
    rem = taxable
    for threshold, rate in slabs:
        if rem > threshold:
            tax += (rem - threshold) * rate
            rem = threshold
    return tax


def _surcharge_rate(taxable: float, is_new: bool) -> float:
    if taxable <= 5000000.0:
        return 0.0
    if taxable <= 10000000.0:
        return 0.10
    if taxable <= 20000000.0:
        return 0.15
    if taxable <= 50000000.0:
        return 0.25
    return 0.25 if is_new else 0.37  # >Rs 5cr: New capped 25%, Old 37%


def _with_surcharge_and_cess(taxable: float, base_tax: float, is_new: bool, base_at) -> float:
    """Base + surcharge + cess, surcharge marginal relief ke saath."""
    rate = _surcharge_rate(taxable, is_new)
    total = base_tax * (1 + rate)
    if rate > 0:
        threshold = (50000000.0 if taxable > 50000000.0 else
                     20000000.0 if taxable > 20000000.0 else
                     10000000.0 if taxable > 10000000.0 else 5000000.0)
        cap = base_at(threshold) * (1 + _surcharge_rate(threshold, is_new)) + (taxable - threshold)
        total = min(total, cap)
    return _round10(total * 1.04)


def _old_base_tax(taxable: float) -> float:
    return _slab_tax(taxable, [(1000000.0, 0.30), (500000.0, 0.20), (250000.0, 0.05)])


def _new_base_tax(taxable: float) -> float:
    base = _slab_tax(taxable, [
        (2400000.0, 0.30), (2000000.0, 0.25), (1600000.0, 0.20),
        (1200000.0, 0.15), (800000.0, 0.10), (400000.0, 0.05),
    ])
    if taxable > 1200000.0:  # 87A marginal relief (cess uske baad)
        base = min(base, taxable - 1200000.0)
    return base


def calculate_advanced_deductions(req: TaxCalculationRequest) -> float:
    sec_80u = 125000.0 if req.section80U == "severe" else (75000.0 if req.section80U == "standard" else 0.0)
    royalty = min(max(req.royaltyIncome, 0.0), 300000.0, max(req.income, 0.0))
    political = min(max(req.politicalDonation, 0.0), max(req.income, 0.0))
    ev_loan = min(max(req.evLoanInterest, 0.0), 150000.0)
    return sec_80u + royalty + political + ev_loan


def calculate_old_regime_tax(income: float, total_deductions: float | dict = 0.0) -> float:
    """Old slabs 0-2.5L 0%, 2.5-5L 5%, 5-10L 20%, >10L 30%; 87A rebate taxable <=5L."""
    ded_amount = sum(total_deductions.values()) if isinstance(total_deductions, dict) else float(total_deductions)
    taxable = max(0.0, income - ded_amount)
    if taxable <= 500000.0:
        return 0.0
    return _with_surcharge_and_cess(taxable, _old_base_tax(taxable), False, _old_base_tax)


def calculate_new_regime_tax(income: float, standard_deduction: float = MAX_STANDARD_DEDUCTION) -> float:
    """New slabs har 4L par 5/10/15/20/25/30%; 87A rebate taxable <=12L + marginal relief."""
    taxable = max(0.0, income - standard_deduction)
    if taxable <= 1200000.0:
        return 0.0
    return _with_surcharge_and_cess(taxable, _new_base_tax(taxable), True, _new_base_tax)


def _inr(n: float) -> str:
    # Indian grouping (15,00,000), frontend jaisa
    s = str(int(round(n)))
    if len(s) <= 3:
        return "₹" + s
    head, tail = s[:-3], s[-3:]
    parts = []
    while len(head) > 2:
        parts.insert(0, head[-2:])
        head = head[:-2]
    if head:
        parts.insert(0, head)
    return "₹" + ",".join(parts + [tail])


def generate_suggestions(req: TaxCalculationRequest, total_deductions: float,
                         old_tax: float, new_tax: float) -> tuple[List[str], List[str]]:
    """Advice strings. Shield/gap engine ke asal tax difference se, guess nahi."""
    action_items: List[str] = []
    wealth_tips: List[str] = []
    income = max(req.income, 0.0)
    if income <= 0:
        return action_items, wealth_tips
    savings = abs(old_tax - new_tax)
    best_tax = min(old_tax, new_tax)

    if income - MAX_STANDARD_DEDUCTION <= 1200000.0:
        action_items.append(f"At {_inr(income)} salary, you qualify for 100% tax rebate under Section 87A (New Regime). You pay ₹0 tax without needing to lock funds in 3-year ELSS or 15-year PPF.")
        wealth_tips.append("Take advantage of the ₹12.75L New Regime zero-tax window (₹12L taxable + ₹75,000 standard deduction) by investing freely in high-growth equity mutual funds without lock-in.")
    elif new_tax < old_tax:
        lo, hi = 0, int(income)
        while lo < hi:
            mid = (lo + hi) // 2
            if calculate_old_regime_tax(income, total_deductions + mid) <= new_tax:
                hi = mid
            else:
                lo = mid + 1
        action_items.append(f"New Regime is your clear winner, saving {_inr(savings)}. To make Old Regime break-even, you would need an extra {_inr(lo)} in eligible deductions (HRA exemption or Home Loan Section 24b).")
    elif old_tax < new_tax:
        action_items.append(f"Your eligible deduction claims ({_inr(total_deductions)}) beat the New Regime slabs, securing you an effective {_inr(savings)} tax advantage in Old Regime.")
    else:
        action_items.append("Both regimes give exactly the same tax. New Regime needs no deduction proofs, so it is the simpler pick.")

    # Personal advice: jo bhara, usi par baat (frontend mirror).
    def shield_of(amount: float) -> float:
        return old_tax - calculate_old_regime_tax(income, max(0.0, total_deductions - amount)) if amount > 0 else 0.0
    if req.edu_loan_interest > 0:
        action_items.append(f"Education Loan (Sec 80E): Your {_inr(req.edu_loan_interest)} interest has no cap and shields {_inr(shield_of(req.edu_loan_interest))} in Old Regime. Claimable for up to 8 years from when repayment starts — keep the bank interest certificate.")
    if req.home_loan_interest > 0:
        capped = min(req.home_loan_interest, 200000.0)
        if req.home_loan_interest > 200000:
            action_items.append(f"Home Loan (Sec 24b): Interest is capped at ₹2,00,000 for a self-occupied house — {_inr(req.home_loan_interest - 200000)} of yours gets no deduction. If this is your first affordable home, check the extra ₹1,50,000 under Sec 80EEA.")
        else:
            action_items.append(f"Home Loan (Sec 24b): Your {_inr(capped)} interest shields {_inr(shield_of(capped))} in Old Regime. Principal repayment separately counts inside 80C.")
    if req.hra > 0:
        hra_amt = min(req.hra, income * 0.5)
        action_items.append(f"HRA (Sec 10(13A)): Your {_inr(hra_amt)} exemption shields {_inr(shield_of(hra_amt))} in Old Regime. Keep rent receipts and landlord PAN if rent crosses ₹1L a year.")
    if req.donations > 0:
        action_items.append(f"Donations (Sec 80G): {_inr(min(req.donations, income))} claimed as eligible amount. Cash donations above ₹2,000 get no deduction — pay by UPI/bank and keep the 80G receipt.")
    if req.evLoanInterest > 0:
        action_items.append(f"EV Loan (Sec 80EEB): {_inr(min(req.evLoanInterest, 150000.0))} interest claimed (cap ₹1,50,000). Only loans sanctioned between Apr 2019 and Mar 2023 qualify.")
    if req.section80C >= 150000 and new_tax > 0:
        nps_shield_80ccd = old_tax - calculate_old_regime_tax(income, total_deductions + 50000)
        if nps_shield_80ccd > 0:
            action_items.append(f"80C is full — NPS (Sec 80CCD(1B)) gives an extra ₹50,000 deduction over it, shielding {_inr(nps_shield_80ccd)} in Old Regime.")

    corp_nps = round(income * 0.45 * 0.10)  # basic = 45% CTC assumption, 10% of basic
    nps_shield = best_tax - min(
        calculate_old_regime_tax(income, total_deductions + corp_nps),
        calculate_new_regime_tax(income - corp_nps, MAX_STANDARD_DEDUCTION),
    )
    if nps_shield > 0:
        action_items.append(f"Corporate NPS (Sec 80CCD(2)): Request your HR to restructure {_inr(corp_nps)}/yr into Employer NPS (assuming basic = 45% of CTC) to shield {_inr(nps_shield)} extra tax.")

    if req.section80C < 150000 and new_tax > 0:
        rem_80c = 150000 - max(req.section80C, 0.0)
        shield = old_tax - calculate_old_regime_tax(income, total_deductions + rem_80c)
        if shield > 0:
            action_items.append(f"Section 80C Headroom: Depositing {_inr(rem_80c)} before March 31 shields an additional {_inr(shield)} in tax under Old Regime.")
    if req.section80D < 25000 and new_tax > 0:
        action_items.append(f"Section 80D Health: Claim {_inr(25000 - max(req.section80D, 0.0))} unutilized self/family balance (includes up to ₹5,000 for preventive health checkups).")

    if savings > 0:
        monthly_rate = 1.12 ** (1 / 12) - 1  # 12% CAGR ka asal monthly rate
        wealth_15yr = round((savings / 12) * (((1 + monthly_rate) ** 180 - 1) / monthly_rate) * (1 + monthly_rate))
        wealth_tips.append(f"Direct your {_inr(savings / 12)}/mo tax savings into a Nifty 50 Index SIP. In 15 years @ 12% CAGR, this compounds to ~₹{wealth_15yr / 100000:.1f} Lakhs in pure wealth.")

    return action_items[:6], wealth_tips


def process_tax_calculation(req: TaxCalculationRequest) -> Dict[str, Any]:
    """Full Old vs New evaluation. Mirror: frontend calculateTaxLocally()."""
    income = max(req.income, 0.0)
    adv_ded = calculate_advanced_deductions(req)

    old_deductions = {
        "standard_deduction": 50000.0,
        "section80C": min(max(req.section80C, 0.0), 150000.0),
        "section80D": min(max(req.section80D, 0.0), 100000.0),
        "hra": min(max(req.hra, 0.0), income * 0.5),
        "home_loan_interest": min(max(req.home_loan_interest, 0.0), 200000.0),
        "edu_loan_interest": max(req.edu_loan_interest, 0.0),
        "donations": min(max(req.donations, 0.0), income),
        "advanced_deductions": adv_ded,
    }

    total_old_deductions = sum(old_deductions.values())
    old_tax = calculate_old_regime_tax(income, total_old_deductions)
    # Standard deduction kanooni fix hai (New 75k) — request ki purani 50k value ignore
    new_tax = calculate_new_regime_tax(income, MAX_STANDARD_DEDUCTION)

    if new_tax < old_tax:
        winner, savings = "New Regime", old_tax - new_tax
        comparison = f"New Regime saves {_inr(savings)} compared to the other regime."
    elif old_tax < new_tax:
        winner, savings = "Old Regime", new_tax - old_tax
        comparison = f"Old Regime saves {_inr(savings)} compared to the other regime."
    else:
        winner, savings = "Tie", 0.0
        comparison = "Both regimes result in the exact same tax liability."

    max_deduction_target = 150000.0 + 100000.0 + 200000.0 + 50000.0 + min(income * 0.4, 250000.0)
    score = min(100, max(0, round((total_old_deductions / max_deduction_target) * 100))) if income > 0 else 0

    suggestions, wealth_tips = generate_suggestions(req, total_old_deductions, old_tax, new_tax)

    return {
        "old_regime_tax": round(old_tax),
        "new_regime_tax": round(new_tax),
        "savings": round(savings),
        "winner": winner,
        "regime_comparison": comparison,
        "optimization_suggestions": suggestions,
        "optimization_score": score,
        "used_deductions": round(total_old_deductions),
        "target_deductions": round(max_deduction_target),
        "investment_suggestions": wealth_tips,
        "deductions_breakdown": old_deductions,
        "computed_locally": False,
    }
