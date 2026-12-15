import { test, expect } from '../fixtures/base';
import { createAccount, deleteAccount } from '../api/client';

// Unhappy paths for signup and login. The account is created through the API
// (signup is not what these tests check) and tempUser removes it afterwards.
test.describe('Signup and login negatives', { tag: '@auth' }, () => {
  test('signup with an email that already exists is rejected', async ({
    request,
    loginPage,
    signupPage,
    tempUser,
  }) => {
    await createAccount(request, tempUser);

    await loginPage.goto();
    await loginPage.startSignup(tempUser.name, tempUser.email);

    await expect(loginPage.signupError).toBeVisible();
    // Still on the first step: the account details form never opens, so no
    // second account can be created with this email.
    await expect(signupPage.createAccountButton).toHaveCount(0);
  });

  test('login with a wrong password is rejected', async ({
    request,
    header,
    loginPage,
    tempUser,
  }) => {
    await createAccount(request, tempUser);

    await loginPage.goto();
    await loginPage.login(tempUser.email, `${tempUser.password}x`);

    await expect(loginPage.loginError).toBeVisible();
    await expect(header.loggedInAs).toHaveCount(0);
  });

  test('a deleted account cannot log in', async ({ request, header, loginPage, tempUser }) => {
    await createAccount(request, tempUser);
    const deleted = await deleteAccount(request, tempUser.email, tempUser.password);
    expect(deleted.responseCode, deleted.message).toBe(200);

    await loginPage.goto();
    await loginPage.login(tempUser.email, tempUser.password);

    await expect(loginPage.loginError).toBeVisible();
    await expect(header.loggedInAs).toHaveCount(0);
  });
});
