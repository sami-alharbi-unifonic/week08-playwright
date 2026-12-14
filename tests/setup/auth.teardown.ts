import fs from 'fs';
import { test as teardown, expect } from '@playwright/test';
import { ACCOUNT_FILE, readSavedAccount } from '../../fixtures/test-data';
import { deleteAccount } from '../../api/client';

teardown('delete the shared test user through the API', async ({ request }) => {
  teardown.skip(!fs.existsSync(ACCOUNT_FILE), 'setup did not create a user');
  const { email, password } = readSavedAccount();
  const body = await deleteAccount(request, email, password);
  // The shared user is never deleted anywhere else, so anything but 200 means
  // an account was left behind on the public site. Fail so it shows up.
  // The account file is kept on failure so the account can be removed by hand.
  expect(body.responseCode, `deleteAccount for ${email}: ${body.message}`).toBe(200);
  fs.rmSync(ACCOUNT_FILE);
});
