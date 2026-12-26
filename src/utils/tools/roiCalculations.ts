import { calculateMonthlyMortgage } from "./mortgageCalculations";
import { calculateIRR, generateIRRCashFlows } from "./irrCalculations";
import { generateProjections } from "./projectionCalculations";

export interface ROICalculationResult {
  monthlyMortgage: number;
  netCashFlow: number;
  capRate: number;
  cashOnCash: number;
  irr: number;
  grossYield: number;
  netYield: number;
}

export const calculateROI = (
  formData: any
): { results: ROICalculationResult; projections: any[] } => {
  const purchasePrice = formData.purchasePrice;
  const isCash = formData.financingType === "cash";
  const downPaymentPercent = isCash ? 100 : formData.downPayment;
  const downPaymentAmount = (purchasePrice * downPaymentPercent) / 100;
  const loanAmount = purchasePrice - downPaymentAmount;

  let monthlyMortgage = 0;
  let annualMortgagePayment = 0;

  if (!isCash && loanAmount > 0) {
    monthlyMortgage = calculateMonthlyMortgage(
      loanAmount,
      formData.interestRate,
      formData.loanTerm
    );
    annualMortgagePayment = monthlyMortgage * 12;
  }

  const monthlyExpenses = formData.serviceCharges;
  const annualExpenses = monthlyExpenses * 12;

  const effectiveRent =
    formData.rentIncomeType === "rent" ? formData.monthlyRent : 0;

  const netCashFlow = effectiveRent - monthlyMortgage - monthlyExpenses;

  const annualRent = effectiveRent * 12;
  const noi = annualRent - annualExpenses;
  const capRate = noi > 0 ? (noi / purchasePrice) * 100 : 0;
  const annualCashFlow = noi - annualMortgagePayment;
  const cashOnCash =
    downPaymentAmount > 0 ? (annualCashFlow / downPaymentAmount) * 100 : 0;

  const grossYield =
    formData.rentIncomeType === "rent"
      ? ((formData.monthlyRent * 12) / purchasePrice) * 100
      : 0;

  const netYield = capRate;

  const cashFlows = generateIRRCashFlows(
    purchasePrice,
    downPaymentAmount,
    loanAmount,
    formData,
    monthlyMortgage,
    annualMortgagePayment,
    annualExpenses,
    isCash
  );

  const irrDecimal = calculateIRR(cashFlows);
  const irr = irrDecimal * 100;

  const projections = generateProjections(
    purchasePrice,
    loanAmount,
    formData,
    monthlyMortgage,
    monthlyExpenses,
    isCash
  );

  return {
    results: {
      monthlyMortgage,
      netCashFlow,
      capRate,
      cashOnCash,
      irr,
      grossYield,
      netYield,
    },
    projections,
  };
};
