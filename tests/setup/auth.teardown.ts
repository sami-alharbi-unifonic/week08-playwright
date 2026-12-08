import fs from 'fs';
import { test as teardown } from '@playwright/test';
import { ACCOUNT_FILE } from '../../fixtures/test-data';
import { deleteAccount } from '../../api/client';

teardown('delete the shared test user through the API', async ({ request }) => {
  if (!fs.existsSync(ACCOUNT_FILE)) return;
  const { email, password } = JSON.parse(fs.readFileSync(ACCOUNT_FILE, 'utf8'));
  const body = await deleteAccount(request, email, password);
  console.log(`teardown deleteAccount: ${body.responseCode} ${body.message}`);
  fs.rmSync(ACCOUNT_FILE);
});
