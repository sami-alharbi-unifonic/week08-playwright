import { test, expect } from '../fixtures/base';
import { verifyLogin } from '../api/client';

const HOME = /^https:\/\/automationexercise\.com\/$/;

// Registration IS the feature under test here, so it goes through the UI.
// No saved session: this test starts logged out. The tempUser fixture deletes
// the account through the API afterwards, even if the test fails halfway.
test.describe('E2E-801 Registration and cleanup', () => {
  test(
    'new shopper registers, can log in again, and deletes the account',
    { tag: '@smoke' },
    async ({ page, request, loginPage, signupPage, tempUser }) => {
      await test.step('sign up through the UI', async () => {
        await loginPage.goto();
        await loginPage.startSignup(tempUser.name, tempUser.email);
        await expect(page).toHaveURL(/\/signup$/);
        await signupPage.fillAccountInfo(tempUser);
        await signupPage.createAccountButton.click();
        await expect(page).toHaveURL(/\/account_created$/);
        await expect(signupPage.accountCreated).toBeVisible();
        await signupPage.continueButton.click();
        await expect(page).toHaveURL(HOME);
        await expect(loginPage.header.loggedInAs).toContainText(tempUser.name);
      });

      await test.step('log out and log back in with the new credentials', async () => {
        await loginPage.header.logoutLink.click();
        // /logout redirects to /login. Wait for the form first (it can be slow
        // under heavy load), then check the URL so a failure says where we are.
        await expect(loginPage.loginEmail).toBeVisible({ timeout: 20_000 });
        await expect(page).toHaveURL(/\/login$/);
        await expect(loginPage.header.loggedInAs).toHaveCount(0);
        await loginPage.login(tempUser.email, tempUser.password);
        await expect(page).toHaveURL(HOME);
        await expect(loginPage.header.loggedInAs).toContainText(tempUser.name);
      });

      await test.step('delete the account through the UI', async () => {
        await loginPage.header.deleteAccountLink.click();
        await expect(page).toHaveURL(/\/delete_account$/);
        await expect(signupPage.accountDeleted).toBeVisible();
      });

      await test.step('the backend agrees the account is gone', async () => {
        const result = await verifyLogin(request, tempUser.email, tempUser.password);
        expect(result.responseCode).toBe(404);
      });
    },
  );
});
