// Centralized API service. Tax hisaab local engine (utils/taxCalculations,
// backend ka mirror) se instant hota hai — server ka 2-3s wait bekaar tha.
// Backend ab PDF/Excel/share jaise asli server kaam ke liye hai.
import { calculateTaxLocally, sanitizeTaxFormData } from './utils/taxCalculations';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

/** Backend (Render free tier) so jata hai — dashboard khulte hi chup-chaap
 * jaga do, taaki PDF download dabate hi aaye, 30-50s ka wait na ho. */
let warmed = false;
export function warmBackend() {
  if (warmed) return;
  warmed = true;
  try {
    void fetch(`${API_BASE_URL}/`, { mode: 'no-cors' }).catch(() => { warmed = false; });
  } catch { warmed = false; }
}

export interface TaxFormData {
  income: number;
  standardDeduction: number;
  section80C: number;
  hra: number;
  section80D: number;
  homeLoanInterest: number;
  educationLoan: number;
  donations: number;
  section80U?: string;
  royaltyIncome?: number;
  politicalDonation?: number;
  evLoanInterest?: number;
}

export interface TaxResult {
  old_regime_tax: number;
  new_regime_tax: number;
  savings: number;
  winner?: string;
  regime_comparison?: string;
  suggestions?: string[];
  optimization_score?: number;
  optimization_suggestions?: Array<string | {
    title?: string;
    description?: string;
    potential_savings?: number;
    action_type?: string;
  }>;
  investment_suggestions?: string[];
  used_deductions?: number;
  target_deductions?: number;
  deductions_breakdown?: Record<string, number>;
  computed_locally?: boolean;
}

export interface CalculationData {
  formData: TaxFormData;
  result: TaxResult;
  timestamp: string;
}

export interface SharedReportData {
  formData: TaxFormData;
  taxResult: TaxResult;
}

/** Frontend form -> backend field names (ek hi jagah, teen copy nahi). */
function toApiFormData(formData: TaxFormData) {
  return {
    income: formData.income,
    section80C: formData.section80C,
    section80D: formData.section80D,
    hra: formData.hra,
    home_loan_interest: formData.homeLoanInterest,
    standard_deduction: formData.standardDeduction,
    edu_loan_interest: formData.educationLoan,
    donations: formData.donations,
    section80U: formData.section80U || 'none',
    royaltyIncome: formData.royaltyIncome || 0,
    politicalDonation: formData.politicalDonation || 0,
    evLoanInterest: formData.evLoanInterest || 0,
  };
}

async function postJson(path: string, body: unknown): Promise<Response> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const detail = await response.json().then((e) => e.detail).catch(() => null);
    throw new Error(detail || `API ${response.status}`);
  }
  return response;
}

export const calculateTax = async (rawFormData: TaxFormData): Promise<TaxResult> => {
  const formData = sanitizeTaxFormData(rawFormData) as TaxFormData;
  const result: TaxResult = calculateTaxLocally(formData);
  try {
    const calculationData: CalculationData = {
      formData,
      result,
      timestamp: new Date().toISOString(),
    };
    localStorage.setItem('lastTaxCalculation', JSON.stringify(calculationData));
  } catch { /* ignore */ }
  return result;
};

async function downloadExport(path: string, formData: TaxFormData, taxResult: TaxResult, filename: string, chartImage?: string): Promise<void> {
  const response = await postJson(path, { formData: toApiFormData(formData), taxResult, chartImage });
  const url = window.URL.createObjectURL(await response.blob());
  const a = document.createElement('a');
  a.style.display = 'none';
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}

export const exportPDF = (formData: TaxFormData, taxResult: TaxResult, chartImage?: string): Promise<void> =>
  downloadExport('/export/pdf', formData, taxResult, 'tax-comparison-report.pdf', chartImage);

export const exportExcel = (formData: TaxFormData, taxResult: TaxResult): Promise<void> =>
  downloadExport('/export/excel', formData, taxResult, 'tax-comparison-report.xlsx');

export const createShareableLink = async (formData: TaxFormData, taxResult: TaxResult): Promise<string> => {
  const data = await (await postJson('/share', { formData, taxResult })).json();
  return `${window.location.origin}/shared-report/${data.reportId}`;
};

export const getSharedReport = async (reportId: string): Promise<SharedReportData> => {
  const response = await fetch(`${API_BASE_URL}/share/${reportId}`);
  if (!response.ok) {
    const detail = await response.json().then((e) => e.detail).catch(() => null);
    throw new Error(detail || 'Failed to fetch shared report.');
  }
  return response.json();
};
