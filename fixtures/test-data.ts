import fs from 'fs';
import path from 'path';

export const AUTH_DIR = '.auth';
export const STATE_FILE = path.join(AUTH_DIR, 'user.json');
export const ACCOUNT_FILE = path.join(AUTH_DIR, 'account.json');
// Resolved from the project root, where Playwright runs.
export const SUPPORT_FILE = path.resolve('fixtures', 'support.txt');

// The type only accepts addresses on the reserved example.test domain, so a real
// inbox can never end up in test data by mistake. Checked at compile time.
export type TestEmail = `${string}@example.test`;

// Field names match the createAccount API parameters, so the same object
// works for the API and for filling the UI form.
export type TestUser = {
  name: string;
  email: TestEmail;
  password: string;
  title: 'Mr' | 'Mrs';
  birth_date: string;
  birth_month: string;
  birth_year: string;
  firstname: string;
  lastname: string;
  company: string;
  address1: string;
  address2: string;
  country: string;
  zipcode: string;
  state: string;
  city: string;
  mobile_number: string;
};

// What auth.setup.ts writes to ACCOUNT_FILE and what tests read back.
export type SavedAccount = Pick<TestUser, 'email' | 'password' | 'name'>;

// Unique per run and per worker, so tests never collide even if the worker
// count is raised later.
export function uniqueEmail(workerIndex = 0, prefix = 'trainee'): TestEmail {
  const stamp = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  return `${prefix}.w${workerIndex}.${stamp}@example.test`;
}

// Fictional password for throwaway training accounts. Can be overridden with
// TEST_USER_PASSWORD so the habit of keeping secrets out of code is in place.
const TEST_PASSWORD = process.env.TEST_USER_PASSWORD ?? 'Training#2026';

export function newUser(workerIndex = 0): TestUser {
  return {
    name: 'Test Trainee',
    email: uniqueEmail(workerIndex),
    password: TEST_PASSWORD,
    title: 'Mr',
    birth_date: '10',
    birth_month: '5',
    birth_year: '2000',
    firstname: 'Test',
    lastname: 'Trainee',
    company: 'Training Co',
    address1: '1 Test Street',
    address2: 'Unit 0',
    country: 'Canada',
    zipcode: 'A1A1A1',
    state: 'Test State',
    city: 'Test City',
    mobile_number: '5550100',
  };
}

// The account created by auth.setup.ts. Tests read it instead of hard coding
// the name, so an assertion always matches the user that is logged in.
export function readSavedAccount(): SavedAccount {
  return JSON.parse(fs.readFileSync(ACCOUNT_FILE, 'utf8'));
}

// Home page URL built from the configured baseURL, so switching environments
// is a one line config change. Matches exactly "<origin>/".
export function homeUrl(baseURL: string | undefined): RegExp {
  if (!baseURL) throw new Error('baseURL is not set in playwright.config.ts');
  const origin = new URL(baseURL).origin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`^${origin}/$`);
}

// Matches a number on its own, so 500 does not also match 1500 or 5000.
export function wholeNumber(value: string | number): RegExp {
  return new RegExp(`(?<!\\d)${value}(?!\\d)`);
}

// "Rs. 500" -> 500
export function priceValue(price: string): number {
  return Number(price.replace(/[^\d]/g, ''));
}

// Obviously fake card values. Never use a real card here.
export const dummyCard = {
  nameOnCard: 'Test Trainee',
  number: '4242424242424242',
  cvc: '123',
  month: '12',
  year: '2030',
};

export const contactMessage: { name: string; email: TestEmail; subject: string; message: string } =
  {
    name: 'Test Trainee',
    email: 'support.trainee@example.test',
    subject: 'Training ticket E2E-802',
    message: 'Fictional support request created by an automated training test.',
  };
