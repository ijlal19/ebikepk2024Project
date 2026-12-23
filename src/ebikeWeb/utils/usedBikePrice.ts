// Review thresholds catch likely missing digits; they are not market valuations.
export function validateUsedBikePrice(input: unknown, confirmed = false) {
  const text = typeof input === 'number' || typeof input === 'string' ? String(input).trim() : '';
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(text)) {
    return { valid: false, message: 'Enter the full asking price in whole Pakistani rupees.' };
  }
  const value = Number(text.replace(/,/g, ''));
  if (!Number.isSafeInteger(value) || value < 1 || value > 9999999) {
    return { valid: false, message: 'Price must be between PKR 1 and PKR 9,999,999.' };
  }
  const requiresConfirmation = value < 10000 || value > 5000000;
  if (requiresConfirmation && confirmed !== true) {
    return { valid: false, value, requiresConfirmation: true, message: `Please confirm the full asking price is PKR ${value.toLocaleString('en-PK')}. Enter the full amount, not thousands or lakhs.` };
  }
  return { valid: true, value, requiresConfirmation };
}

export function confirmUsedBikePrice(input: unknown) {
  let result = validateUsedBikePrice(input);
  if (result.requiresConfirmation) {
    if (!window.confirm(result.message)) return null;
    result = validateUsedBikePrice(input, true);
  }
  if (!result.valid) {
    window.alert(result.message);
    return null;
  }
  return { price: result.value!, price_confirmed: !!result.requiresConfirmation };
}
