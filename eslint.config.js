import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import playwright from 'eslint-plugin-playwright';

export default tseslint.config(
  { ignores: ['node_modules/', 'playwright-report/', 'test-results/', '.auth/'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['tests/**/*.ts'],
    ...playwright.configs['flat/recommended'],
    rules: {
      ...playwright.configs['flat/recommended'].rules,
      // Hard waits hide timing bugs. Fail the build instead.
      'playwright/no-wait-for-timeout': 'error',
      'playwright/no-force-option': 'error',
      // Steps inside test.step and page object helpers make expect calls the rule cannot see.
      'playwright/expect-expect': 'off',
    },
  },
  {
    // Setup and teardown are infrastructure, not tests: skipping when there is
    // nothing to clean up is intended.
    files: ['tests/setup/**/*.ts'],
    rules: { 'playwright/no-skipped-test': 'off' },
  },
);
