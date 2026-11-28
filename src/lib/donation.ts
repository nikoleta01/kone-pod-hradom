import { CurrencyCode, PaymentOptions, encode } from "bysquare/pay";

/**
 * The donation card's logic, kept out of the component so it can be tested
 * without a browser: what a visitor may type as an amount, what that amount
 * is, and the PAY by square payload a banking app reads from the QR code.
 */

/** Keep only what an amount can contain: digits and one kind of separator. */
export function sanitizeAmountInput(raw: string): string {
  return raw.replace(/[^\d.,]/g, "");
}

/**
 * The amount a typed value means, in euros rounded to cents, or null when
 * it is empty, zero or not a number. A decimal comma is read like a dot,
 * since that is how Slovak and Hungarian visitors write it.
 */
export function parseCustomAmount(input: string): number | null {
  if (!input) return null;
  const value = Number(input.replace(",", "."));
  if (!Number.isFinite(value)) return null;
  const cents = Math.round(value * 100) / 100;
  // Below half a cent rounds to 0 €: no amount, not a zero payment.
  return cents > 0 ? cents : null;
}

export type PaymentDetails = {
  iban: string;
  beneficiary: string;
  note: string;
  /** Euros; null leaves the amount for the donor to fill in. */
  amount: number | null;
};

/**
 * The PAY by square payload for one payment order in euros. The encoder
 * strips diacritics by default (the standard's character set), so a bank
 * reads "OZ Tymian", not "OZ Tymián".
 */
export function paymentPayload({
  iban,
  beneficiary,
  note,
  amount,
}: PaymentDetails): string {
  return encode({
    payments: [
      {
        type: PaymentOptions.PaymentOrder,
        currencyCode: CurrencyCode.EUR,
        ...(amount ? { amount } : {}),
        paymentNote: note,
        beneficiary: { name: beneficiary },
        bankAccounts: [{ iban }],
      },
    ],
  });
}
