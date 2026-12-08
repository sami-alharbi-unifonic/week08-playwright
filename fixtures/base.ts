import { test as base, expect } from '@playwright/test';

// Ad and tracking hosts. The site is full of Google ads, including a full screen
// vignette that covers buttons and makes clicks flaky. Blocking them is our first
// use of network interception.
const AD_HOSTS =
  /googlesyndication|doubleclick|googleadservices|adservice\.google|google-analytics|googletagmanager|fundingchoicesmessages|adtrafficquality/;

export const test = base.extend<{ blockAds: void }>({
  blockAds: [
    async ({ context }, use) => {
      await context.route(AD_HOSTS, (route) => route.abort());
      await use();
    },
    { auto: true },
  ],
});

export { expect };
