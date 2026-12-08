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

// Unique per run so tests never collide.
export function uniqueEmail(prefix = 'trainee'): TestEmail {
  const stamp = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  return `${prefix}.${stamp}@example.test`;
}

// Fictional password for throwaway training accounts. Can be overridden with
// TEST_USER_PASSWORD so the habit of keeping secrets out of code is in place.
const TEST_PASSWORD = process.env.TEST_USER_PASSWORD ?? 'Training#2026';

export function newUser(): TestUser {
  return {
    name: 'Test Trainee',
    email: uniqueEmail(),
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
