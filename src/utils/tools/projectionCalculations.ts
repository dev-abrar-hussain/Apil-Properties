export interface Projection {
  year: number;
  propertyValue: number;
  annualRent: number;
  noi: number;
  capRate: number;
  equity: number;
  cumulativeCashFlow: number;
  totalReturn: number;
}

export const generateProjections = (
  purchasePrice: number,
  initialLoanAmount: number,
  formData: any,
  monthlyMortgage: number,
  monthlyExpenses: number,
  isCash: boolean
): Projection[] => {
  const projections: Projection[] = [];
  let currentPropertyValue = purchasePrice;
  let currentMonthlyRent = formData.monthlyRent;
  let cumulativeCashFlow = 0;
  let remainingLoan = initialLoanAmount;
  const annualMortgage = monthlyMortgage * 12;
  const annualExpenses = monthlyExpenses * 12;

  for (let year = 1; year <= formData.projectionYears; year++) {
    currentPropertyValue *= 1 + formData.propertyAppreciation / 100;
    currentMonthlyRent *= 1 + formData.annualRentIncrease / 100;

    const annualRent =
      formData.rentIncomeType === "rent" ? currentMonthlyRent * 12 : 0;

    const noi = annualRent - annualExpenses;
    const capRate =
      currentPropertyValue > 0 ? (noi / currentPropertyValue) * 100 : 0;

    const annualCashFlow = noi - annualMortgage;
    cumulativeCashFlow += annualCashFlow;

    if (!isCash && remainingLoan > 0) {
      const annualInterest = remainingLoan * (formData.interestRate / 100);
      const annualPrincipal = annualMortgage - annualInterest;
      remainingLoan = Math.max(0, remainingLoan - annualPrincipal);
    }

    const equity = currentPropertyValue - remainingLoan;
    const totalReturn =
      ((currentPropertyValue - purchasePrice + cumulativeCashFlow) /
        purchasePrice) *
      100;

    projections.push({
      year,
      propertyValue: currentPropertyValue,
      annualRent,
      noi,
      capRate,
      equity,
      cumulativeCashFlow,
      totalReturn,
    });
  }

  return projections;
};
