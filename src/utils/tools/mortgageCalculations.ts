export const calculateMonthlyMortgage = (
  loanAmount: number,
  interestRate: number,
  loanTerm: number
): number => {
  if (loanAmount <= 0) return 0;

  const monthlyRate = interestRate / 100 / 12;
  const payments = loanTerm * 12;

  if (monthlyRate > 0) {
    return (
      (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, payments)) /
      (Math.pow(1 + monthlyRate, payments) - 1)
    );
  } else {
    return loanAmount / payments;
  }
};

export const calculateRemainingLoan = (
  loanAmount: number,
  interestRate: number,
  monthlyPayment: number,
  monthsPaid: number
): number => {
  if (loanAmount <= 0) return 0;

  const monthlyRate = interestRate / 100 / 12;

  if (monthlyRate === 0) {
    return Math.max(0, loanAmount - monthlyPayment * monthsPaid);
  }

  const factor = Math.pow(1 + monthlyRate, monthsPaid);
  const remaining =
    loanAmount * factor - (monthlyPayment * (factor - 1)) / monthlyRate;

  return Math.max(0, remaining);
};
