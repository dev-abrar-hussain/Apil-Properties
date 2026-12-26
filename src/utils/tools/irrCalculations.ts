import { calculateRemainingLoan } from "./mortgageCalculations";

export const calculateIRR = (
  cashFlows: number[],
  guess: number = 0.1
): number => {
  if (cashFlows.length < 2) return 0;

  const calculateNPV = (rate: number): number => {
    let npv = 0;
    for (let t = 0; t < cashFlows.length; t++) {
      npv += cashFlows[t] / Math.pow(1 + rate, t);
    }
    return npv;
  };

  const tolerance = 0.0001;
  const maxIterations = 50;
  let rate = guess;

  for (let i = 0; i < maxIterations; i++) {
    const npv = calculateNPV(rate);

    let derivative = 0;
    for (let t = 1; t < cashFlows.length; t++) {
      derivative -= (t * cashFlows[t]) / Math.pow(1 + rate, t + 1);
    }

    if (Math.abs(npv) < tolerance) {
      return rate;
    }

    if (derivative === 0) {
      break;
    }

    rate = rate - npv / derivative;

    if (rate > 10 || rate < -0.99) {
      rate = guess * (rate > 0 ? 1.05 : 0.95);
    }
  }

  return 0;
};

export const generateIRRCashFlows = (
  purchasePrice: number,
  downPayment: number,
  loanAmount: number,
  formData: any,
  monthlyMortgage: number,
  annualMortgage: number,
  annualExpenses: number,
  isCash: boolean
): number[] => {
  const cashFlows: number[] = [];
  const initialInvestment = downPayment + purchasePrice * 0.04;

  cashFlows.push(-initialInvestment);

  let currentPropertyValue = purchasePrice;
  let currentMonthlyRent = formData.monthlyRent;
  let remainingLoan = loanAmount;

  for (let year = 1; year <= formData.projectionYears; year++) {
    currentPropertyValue *= 1 + formData.propertyAppreciation / 100;
    currentMonthlyRent *= 1 + formData.annualRentIncrease / 100;

    const annualRent =
      formData.rentIncomeType === "rent" ? currentMonthlyRent * 12 : 0;
    const noi = annualRent - annualExpenses;
    const annualCashFlow = noi - annualMortgage;

    let yearCashFlow = annualCashFlow;

    if (!isCash && remainingLoan > 0) {
      remainingLoan = calculateRemainingLoan(
        loanAmount,
        formData.interestRate,
        monthlyMortgage,
        year * 12
      );
    }

    if (year === formData.projectionYears) {
      const salesProceeds = currentPropertyValue - remainingLoan;
      yearCashFlow += salesProceeds;
    }

    cashFlows.push(yearCashFlow);
  }

  return cashFlows;
};
