export const formatMoney = (amount: number, language?: string) => {
  return new Intl.NumberFormat(language, {
    currency: 'AED',
    style: 'currency',
  }).format(amount);
};
