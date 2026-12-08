import fs from 'fs';
import { test as teardown } from '@playwright/test';
import { ACCOUNT_FILE } from '../../fixtures/test-data';
import { deleteAccount } from '../../api/client';

teardown('delete the shared test user through the API', async ({ request }) => {
  teardown.skip(!fs.existsSync(ACCOUNT_FILE), 'setup did not create a user');
  const { email, password } = JSON.parse(fs.readFileSync(ACCOUNT_FILE, 'utf8'));
  const body = await deleteAccount(request, email, password);
  console.log(`teardown deleteAccount: ${body.responseCode} ${body.message}`);
  fs.rmSync(ACCOUNT_FILE);
});
