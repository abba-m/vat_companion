export const DEFAULT_VAT_RATE = 7.5;

export const getVatRate = (): number => {
  const envVatRate = process.env.VAT_RATE;
  if (envVatRate) {
    const parsed = parseFloat(envVatRate);
    if (!isNaN(parsed) && parsed >= 0) {
      return parsed;
    }
  }
  return DEFAULT_VAT_RATE;
};
