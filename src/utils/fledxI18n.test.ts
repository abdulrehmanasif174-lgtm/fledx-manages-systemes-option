import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidFledxLang,
  getFledxLangDir,
  isFledxRtl,
  translateFledx,
} from './fledxI18n';

test('isValidFledxLang validates supported languages only', () => {
  assert.equal(isValidFledxLang('en'), true);
  assert.equal(isValidFledxLang('ar'), true);
  assert.equal(isValidFledxLang('ur'), true);
  assert.equal(isValidFledxLang('fr'), false);
  assert.equal(isValidFledxLang(''), false);
  assert.equal(isValidFledxLang(null), false);
});

test('getFledxLangDir and isFledxRtl handle LTR and RTL correctly', () => {
  assert.equal(getFledxLangDir('en'), 'ltr');
  assert.equal(getFledxLangDir('ar'), 'rtl');
  assert.equal(getFledxLangDir('ur'), 'rtl');
  assert.equal(isFledxRtl('en'), false);
  assert.equal(isFledxRtl('ar'), true);
  assert.equal(isFledxRtl('ur'), true);
});

test('translateFledx resolves localized keys with English and custom fallbacks', () => {
  assert.equal(translateFledx('en', 'forms.tabAllBikes'), 'All Bikes');
  assert.equal(translateFledx('ar', 'forms.tabAllBikes'), 'كل الدراجات');
  assert.equal(translateFledx('ur', 'forms.tabAllBikes'), 'تمام بائیکس');
  assert.equal(translateFledx('ar', 'nonexistent.key', 'Fallback Text'), 'Fallback Text');
  assert.equal(translateFledx('ur', 'another.missing'), 'another.missing');
});
