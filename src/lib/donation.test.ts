import { decode } from "bysquare/pay";
import { describe, expect, it } from "vitest";
import { site } from "@/content/site";
import {
  parseCustomAmount,
  paymentPayload,
  sanitizeAmountInput,
} from "./donation";

const { iban, beneficiary, paymentNote: note, amounts } = site.donation;

/** What the PAY by square encoder does to text: diacritics removed. */
const withoutDiacritics = (text: string) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** IBAN checksum (ISO 13616): move the first four characters to the end,
 * turn letters into numbers, and the result mod 97 must be 1. */
function ibanChecksumValid(value: string): boolean {
  const rearranged = value.slice(4) + value.slice(0, 4);
  const digits = rearranged.replace(/[A-Z]/g, (c) =>
    String(c.charCodeAt(0) - 55),
  );
  let remainder = 0;
  for (const digit of digits) remainder = (remainder * 10 + Number(digit)) % 97;
  return remainder === 1;
}

describe("sanitizeAmountInput", () => {
  it("keeps digits, dots and commas", () => {
    expect(sanitizeAmountInput("12,50")).toBe("12,50");
    expect(sanitizeAmountInput("12.5")).toBe("12.5");
  });

  it("drops letters, spaces, currency signs and minus", () => {
    expect(sanitizeAmountInput("€ 30 eur")).toBe("30");
    expect(sanitizeAmountInput("-20")).toBe("20");
    expect(sanitizeAmountInput("abc")).toBe("");
  });
});

describe("parseCustomAmount", () => {
  it("reads whole euros", () => {
    expect(parseCustomAmount("30")).toBe(30);
  });

  it("reads a decimal comma like a dot", () => {
    expect(parseCustomAmount("12,5")).toBe(12.5);
    expect(parseCustomAmount("12.5")).toBe(12.5);
  });

  it("rounds to cents", () => {
    expect(parseCustomAmount("12,345")).toBe(12.35);
    expect(parseCustomAmount("0,004")).toBeNull();
  });

  it("returns null for empty, zero and unreadable input", () => {
    expect(parseCustomAmount("")).toBeNull();
    expect(parseCustomAmount("0")).toBeNull();
    expect(parseCustomAmount("0,00")).toBeNull();
    expect(parseCustomAmount(".")).toBeNull();
    expect(parseCustomAmount("1,2,3")).toBeNull();
  });
});

describe("the association's IBAN", () => {
  it("is set", () => {
    expect(iban).toBeTruthy();
  });

  it("is a Slovak IBAN with a valid checksum", () => {
    expect(iban).toMatch(/^SK\d{22}$/);
    expect(ibanChecksumValid(iban!)).toBe(true);
  });
});

describe("paymentPayload", () => {
  const decodeFor = (amount: number | null) =>
    decode(paymentPayload({ iban: iban!, beneficiary, note, amount }))
      .payments[0];

  it.each(amounts.map((amount) => [amount]))(
    "encodes the preset %s € so a bank reads it back exactly",
    (amount) => {
      const payment = decodeFor(amount);
      expect(payment.amount).toBe(amount);
      expect(payment.currencyCode).toBe("EUR");
      expect(payment.bankAccounts[0].iban).toBe(iban);
      // The encoder strips diacritics: "Tymián" reaches the bank as "Tymian".
      expect(payment.paymentNote).toBe(withoutDiacritics(note));
      expect(payment.beneficiary?.name).toBe(withoutDiacritics(beneficiary));
    },
  );

  it("encodes a custom amount with cents", () => {
    expect(decodeFor(parseCustomAmount("12,5")).amount).toBe(12.5);
  });

  it("leaves the amount to the donor when none is chosen", () => {
    expect(decodeFor(null).amount ?? 0).toBe(0);
  });

  it("gives a different code for each amount", () => {
    const payloads = amounts.map((amount) =>
      paymentPayload({ iban: iban!, beneficiary, note, amount }),
    );
    expect(new Set(payloads).size).toBe(amounts.length);
  });
});
