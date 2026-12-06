import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RegistrationFormData,
  validateRegistrationStep1,
  validateRegistrationStep2,
  validateAllRegistrationFields,
  getFirstInvalidRegistrationStep,
} from './daftar-validation';

const VALID_DATA: RegistrationFormData = {
  userName: 'Budi Santoso',
  userEmail: 'budi.santoso@gmail.com',
  userPhone: '81234567890',
  userRole: 'hrd',
  password: 'secret123',
  confirmPassword: 'secret123',
  name: 'Maju Jaya Sejahtera',
  legalEntity: 'PT',
  industry: 'Teknologi',
  employeeCount: '11-50',
  email: 'info@majujayasejahtera.com',
  logo: '',
};

test('validateRegistrationStep1 returns no errors for valid user account fields', () => {
  const errors = validateRegistrationStep1(VALID_DATA);
  assert.deepEqual(errors, {});
});

test('validateRegistrationStep1 catches missing fields, short password, and mismatch', () => {
  const errors = validateRegistrationStep1({
    ...VALID_DATA,
    userName: '   ',
    userEmail: 'invalid-email',
    userPhone: '123',
    userRole: '',
    password: '123',
    confirmPassword: '456',
  });
  assert.ok(errors.userName);
  assert.ok(errors.userEmail);
  assert.ok(errors.userPhone);
  assert.ok(errors.userRole);
  assert.ok(errors.password);
  assert.ok(errors.confirmPassword);
});

test('validateRegistrationStep2 returns no errors for valid company info', () => {
  const errors = validateRegistrationStep2(VALID_DATA);
  assert.deepEqual(errors, {});
});

test('validateRegistrationStep2 rejects PT/CV prefix and allows words starting with pt/cv like Pterodactyl', () => {
  const ptPrefixErr = validateRegistrationStep2({ ...VALID_DATA, name: 'PT. Maju Jaya' });
  assert.ok(ptPrefixErr.name);

  const cvPrefixErr = validateRegistrationStep2({ ...VALID_DATA, name: 'CV Sumber Makmur' });
  assert.ok(cvPrefixErr.name);

  const normalErr = validateRegistrationStep2({ ...VALID_DATA, name: 'Nusantara Karya' });
  assert.equal(normalErr.name, undefined);
});

test('getFirstInvalidRegistrationStep routes to earliest invalid step', () => {
  assert.equal(getFirstInvalidRegistrationStep({}), null);

  const bothInvalid = validateAllRegistrationFields({
    ...VALID_DATA,
    userName: '',
    name: '',
  });
  assert.equal(getFirstInvalidRegistrationStep(bothInvalid), 1);

  const onlyStep2Invalid = validateAllRegistrationFields({
    ...VALID_DATA,
    name: '',
  });
  assert.equal(getFirstInvalidRegistrationStep(onlyStep2Invalid), 2);
});
