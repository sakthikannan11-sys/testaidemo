import type { FieldErrors, PaymentDetails, ShippingAddress } from '@/lib/types';

export const COUNTRIES = [
  { code: 'US', label: 'United States' },
  { code: 'CA', label: 'Canada' },
  { code: 'GB', label: 'United Kingdom' },
  { code: 'IN', label: 'India' },
  { code: 'AU', label: 'Australia' },
] as const;

export const DECLINED_CARD = '4000000000000002';
export const SUCCESS_CARD = '4242424242424242';

const NAME_PATTERN = /^[A-Za-z][A-Za-z .'-]{1,79}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const POSTAL_PATTERN = /^[A-Za-z0-9][A-Za-z0-9 -]{2,11}$/;
const REGION_PATTERN = /^[A-Za-z0-9][A-Za-z0-9 .'-]{1,39}$/;

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

export function luhnValid(value: string): boolean {
  let sum = 0;
  let alternate = false;
  for (let index = value.length - 1; index >= 0; index -= 1) {
    let digit = Number(value[index]);
    if (Number.isNaN(digit)) return false;
    if (alternate) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    alternate = !alternate;
  }
  return sum % 10 === 0;
}

export function parseExpiry(value: string): { month: number; year: number } | null {
  const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(value.trim());
  if (!match) return null;
  return { month: Number(match[1]), year: 2000 + Number(match[2]) };
}

export function expiryIsValid(value: string, now = new Date()): boolean {
  const parsed = parseExpiry(value);
  if (!parsed) return false;
  const endOfMonth = new Date(parsed.year, parsed.month, 0, 23, 59, 59, 999);
  return now.getTime() <= endOfMonth.getTime();
}

export function cardBrand(cardNumber: string): string {
  if (cardNumber.startsWith('4')) return 'Visa';
  if (cardNumber.startsWith('5')) return 'Mastercard';
  return 'Card';
}

export function validateShipping(input: Partial<ShippingAddress>): FieldErrors {
  const errors: FieldErrors = {};
  const fullName = (input.fullName ?? '').trim();
  const email = (input.email ?? '').trim();
  const phone = digitsOnly(input.phone ?? '');
  const line1 = (input.line1 ?? '').trim();
  const line2 = (input.line2 ?? '').trim();
  const city = (input.city ?? '').trim();
  const region = (input.region ?? '').trim();
  const postalCode = (input.postalCode ?? '').trim();
  const country = (input.country ?? '').trim();

  if (!NAME_PATTERN.test(fullName)) errors.fullName = "Enter the recipient's full name.";
  if (!EMAIL_PATTERN.test(email) || email.length > 120) errors.email = 'Enter a valid email address.';
  if (phone.length < 10 || phone.length > 15) errors.phone = 'Enter a phone number with 10 to 15 digits.';
  if (line1.length < 5 || line1.length > 120) errors.line1 = 'Enter a street address (at least 5 characters).';
  if (line2.length > 120) errors.line2 = 'Address line 2 must be 120 characters or fewer.';
  if (!NAME_PATTERN.test(city)) errors.city = 'Enter a city.';
  if (!REGION_PATTERN.test(region)) errors.region = 'Enter a state or region.';
  if (!POSTAL_PATTERN.test(postalCode)) errors.postalCode = 'Enter a postal code.';
  if (!COUNTRIES.some((item) => item.code === country)) errors.country = 'Select a country.';

  return errors;
}

export function validatePayment(input: Partial<PaymentDetails>, now = new Date()): FieldErrors {
  const errors: FieldErrors = {};
  const cardName = (input.cardName ?? '').trim();
  const cardNumber = digitsOnly(input.cardNumber ?? '');
  const expiry = (input.expiry ?? '').trim();
  const cvv = digitsOnly(input.cvv ?? '');

  if (!NAME_PATTERN.test(cardName)) errors.cardName = 'Enter the name on the card.';
  if (cardNumber.length !== 16 || !luhnValid(cardNumber)) {
    errors.cardNumber = 'Enter a valid 16-digit card number.';
  } else if (cardNumber === DECLINED_CARD) {
    errors.cardNumber = 'Your card was declined.';
  }
  if (!parseExpiry(expiry)) errors.expiry = 'Enter an expiry date as MM/YY.';
  else if (!expiryIsValid(expiry, now)) errors.expiry = 'This card has expired.';
  if (cvv.length < 3 || cvv.length > 4) errors.cvv = 'Enter a 3- or 4-digit CVV.';

  return errors;
}

export function normalizeShipping(input: Partial<ShippingAddress>): ShippingAddress {
  return {
    fullName: (input.fullName ?? '').trim(),
    email: (input.email ?? '').trim(),
    phone: digitsOnly(input.phone ?? ''),
    line1: (input.line1 ?? '').trim(),
    line2: (input.line2 ?? '').trim(),
    city: (input.city ?? '').trim(),
    region: (input.region ?? '').trim(),
    postalCode: (input.postalCode ?? '').trim(),
    country: (input.country ?? '').trim(),
  };
}

export const SAMPLE_SHIPPING: ShippingAddress = {
  fullName: 'Ada Lovelace',
  email: 'ada@example.com',
  phone: '5551234567',
  line1: '123 Market Street',
  line2: 'Suite 4',
  city: 'San Francisco',
  region: 'CA',
  postalCode: '94105',
  country: 'US',
};

export const SAMPLE_PAYMENT: PaymentDetails = {
  cardName: 'Ada Lovelace',
  cardNumber: SUCCESS_CARD,
  expiry: '12/30',
  cvv: '123',
};
