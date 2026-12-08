import fs from 'fs';
import { test as setup, expect } from '../../fixtures/base';
import { ACCOUNT_FILE, AUTH_DIR, STATE_FILE, newUser } from '../../fixtures/test-data';
import { createAccount } from '../../api/client';

const HOME = /^https:\/\/automationexercise\.com\/$/;

setup(
  'create a user through the API and save the logged in session',
  async ({ request, page, loginPage }) => {
    const user = newUser();

    // API setup: about a second, and does not depend on the signup UI.
    await createAccount(request, user);
    fs.mkdirSync(AUTH_DIR, { recursive: true });
    fs.writeFileSync(
      ACCOUNT_FILE,
      JSON.stringify({ email: user.email, password: user.password, name: user.name }),
    );

    // Log in once through the UI to get real session cookies.
    await loginPage.goto();
    await loginPage.login(user.email, user.password);
    await expect(page).toHaveURL(HOME);
    await expect(loginPage.header.loggedInAs).toContainText(user.name);

    await page.context().storageState({ path: STATE_FILE });
  },
);
