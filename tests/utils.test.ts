import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeDigits,
  normalizeIranMobile,
  isValidIranMobile,
  toPersianDigits,
  validateLeadForm,
  computeCountdown,
} from '../assets/js/utils.js';

test('normalizeDigits converts Persian and Arabic digits to ASCII', () => {
  assert.equal(normalizeDigits('۰۹۱۲۳۴۵۶۷۸۹'), '09123456789');
  assert.equal(normalizeDigits('٠٩١٢٣٤٥٦٧٨٩'), '09123456789');
});

test('toPersianDigits formats numbers with optional zero padding', () => {
  assert.equal(toPersianDigits(7, true), '۰۷');
  assert.equal(toPersianDigits(14, true), '۱۴');
  assert.equal(toPersianDigits('09123456789'), '۰۹۱۲۳۴۵۶۷۸۹');
});

test('Iranian mobile validation handles prefixes and Persian digits', () => {
  assert.equal(normalizeIranMobile('+98 912-345-6789'), '09123456789');
  assert.equal(normalizeIranMobile('00989123456789'), '09123456789');
  assert.equal(isValidIranMobile('۰۹۳۵۱۲۳۴۵۶۷'), true);
  assert.equal(isValidIranMobile('09123456789'), true);
  assert.equal(isValidIranMobile('08123456789'), false);
  assert.equal(isValidIranMobile('0912345'), false);
  assert.equal(isValidIranMobile(''), false);
});

test('validateLeadForm returns Persian errors for missing or invalid fields', () => {
  const invalid = validateLeadForm({
    fullName: 'ا',
    mobile: '08123456789',
    businessType: '',
    packageType: 'invalid',
  });
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.mobile);
  assert.ok(invalid.errors.businessType);
  assert.ok(invalid.errors.packageType);

  const valid = validateLeadForm({
    fullName: 'علی رضایی',
    mobile: '۰۹۱۲۳۴۵۶۷۸۹',
    businessType: 'پوشاک و مد',
    packageType: 'professional',
    productCount: '50-200',
    notes: 'توضیحات تست',
  });
  assert.equal(valid.isValid, true);
  assert.equal(valid.normalized.mobile, '09123456789');
  assert.equal(valid.normalized.packageType, 'professional');
});

test('computeCountdown stays disabled when null, invalid, or expired', () => {
  assert.equal(computeCountdown(null, 1000), null);
  assert.equal(computeCountdown('invalid-date', 1000), null);
  assert.equal(computeCountdown('2026-01-01T00:00:00Z', Date.parse('2026-01-02T00:00:00Z')), null);

  const now = Date.parse('2027-01-01T00:00:00Z');
  const target = new Date(now + (2 * 86400 + 3 * 3600 + 15 * 60 + 9) * 1000).toISOString();
  assert.deepEqual(computeCountdown(target, now), {
    days: 2,
    hours: 3,
    minutes: 15,
    seconds: 9,
  });
});
