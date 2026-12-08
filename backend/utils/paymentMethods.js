import { isSafepayCheckoutConfigured } from './safepay.js';

const configuredTransferMethod = (id, label, prefix, details) => {
  const accountName = process.env[`${prefix}_ACCOUNT_NAME`]?.trim() || '';
  const accountNumber = process.env[`${prefix}_ACCOUNT_NUMBER`]?.trim() || '';
  return {
    id,
    label,
    enabled: Boolean(accountName && accountNumber),
    instructions: accountName && accountNumber ? {
      accountName,
      accountNumber,
      bankName: details.bankName || '',
      iban: details.iban || ''
    } : null
  };
};

export function getPaymentMethods() {
  const safepayConfigured = isSafepayCheckoutConfigured();
  return [
    { id: 'cash-on-delivery', label: 'Cash on delivery', enabled: true, instructions: null },
    configuredTransferMethod('bank-transfer', 'Bank transfer', 'BANK_TRANSFER', {
      bankName: process.env.BANK_TRANSFER_BANK_NAME?.trim() || '',
      iban: process.env.BANK_TRANSFER_IBAN?.trim() || ''
    }),
    configuredTransferMethod('jazzcash', 'JazzCash transfer', 'JAZZCASH', {}),
    configuredTransferMethod('easypaisa', 'Easypaisa transfer', 'EASYPAISA', {}),
    { id: 'safepay', label: 'Safepay secure checkout', enabled: safepayConfigured, instructions: null }
  ];
}

export function getPaymentMethod(id) {
  return getPaymentMethods().find((method) => method.id === id);
}
