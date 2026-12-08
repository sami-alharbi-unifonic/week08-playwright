import { test, expect } from '../fixtures/base';
import { newUser, TestUser } from '../fixtures/test-data';
import { deleteAccount } from '../api/client';
import { LoginPage } from '../pages/LoginPage';
import { SignupPage } from '../pages/SignupPage';

// Registration IS the feature under test here, so it goes through the UI.
// No saved session: this test starts logged out.
test.describe('E2E-801 Registration and cleanup', () => {
  let user: TestUser | undefined;

  // Safety net: if the test fails halfway, the account is still removed.
  test.afterEach(async ({ request }) => {
    if (user) await deleteAccount(request, user.email, user.password);
    user = undefined;
  });

  test('new shopper registers, can log in again, and deletes the account', async ({ page }) => {
    user = newUser();
    const login = new LoginPage(page);
    const signup = new SignupPage(page);

    await test.step('sign up through the UI', async () => {
      await login.goto();
      await login.startSignup(user!.name, user!.email);
      await signup.fillAccountInfo(user!);
      await signup.createAccount();
      await expect(signup.accountCreated).toBeVisible();
      await signup.continueButton.click();
      await expect(login.loggedInAs).toContainText(user!.name);
    });

    await test.step('log out and log back in with the new credentials', async () => {
      await login.logoutLink.click();
      // /logout redirects to /login. Wait for the login form itself instead of
      // the URL, which can sit on /logout while a slow redirect finishes.
      await expect(login.loginEmail).toBeVisible({ timeout: 20_000 });
      await expect(login.loggedInAs).toHaveCount(0);
      await login.login(user!.email, user!.password);
      await expect(login.loggedInAs).toContainText(user!.name);
    });

    await test.step('delete the account through the UI', async () => {
      await login.deleteAccountLink.click();
      await expect(signup.accountDeleted).toBeVisible();
    });
  });
});
