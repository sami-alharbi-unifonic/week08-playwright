import fs from 'fs';
import { test as setup, expect } from '../../fixtures/base';
import {
  ACCOUNT_FILE,
  AUTH_DIR,
  STATE_FILE,
  newUser,
  type SavedAccount,
} from '../../fixtures/test-data';
import { createAccount } from '../../api/client';

setup(
  'create a user through the API and save the logged in session',
  async ({ request, page, home, header, loginPage }, testInfo) => {
    const user = newUser(testInfo.workerIndex);

    // API setup: about a second, and does not depend on the signup UI.
    await createAccount(request, user);
    fs.mkdirSync(AUTH_DIR, { recursive: true });
    const account: SavedAccount = { email: user.email, password: user.password, name: user.name };
    fs.writeFileSync(ACCOUNT_FILE, JSON.stringify(account));

    // Log in once through the UI to get real session cookies.
    await loginPage.goto();
    await loginPage.login(user.email, user.password);
    await expect(page).toHaveURL(home);
    await expect(header.loggedInAs).toContainText(user.name);

    await page.context().storageState({ path: STATE_FILE });
  },
);
