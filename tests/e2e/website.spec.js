import { test, expect } from '@playwright/test';

test('home page exposes the approved proposition and primary sections', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/River Ways/);
  await expect(page.getByRole('heading', { level: 1, name: 'We engineer demand.' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
  await expect(page.locator('#services')).toBeAttached();
  await expect(page.locator('#intelligence')).toBeAttached();
  await expect(page.locator('#contact')).toBeAttached();
});

test('Demand Intelligence tabs update the selected step', async ({ page }) => {
  await page.goto('/');
  const workflow = page.getByRole('group', { name: 'Demand Intelligence workflow' });
  await workflow.getByRole('button', { name: /02 Qualify/ }).click();
  await expect(page.getByRole('region', { name: 'Selected Demand Intelligence workflow step' })).toContainText('Separate intent from noise.');
  await expect(workflow.getByRole('button', { name: /02 Qualify/ })).toHaveAttribute('aria-pressed', 'true');
});

test('enquiry form explains invalid input without navigating away', async ({ page }) => {
  await page.goto('/#contact');
  await page.getByRole('button', { name: /Prepare my enquiry/ }).click();
  await expect(page.getByRole('alert')).toContainText('Add your name and a valid email address');
  await expect(page).toHaveURL(/#contact$/);
});

test('mobile navigation opens, navigates and closes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Open navigation' });
  await expect(toggle).toBeVisible();
  await toggle.click();
  await expect(page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Approach' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Close navigation' })).toHaveAttribute('aria-expanded', 'true');
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Approach' }).click();
  await expect(page).toHaveURL(/#approach$/);
  await expect(page.getByRole('button', { name: 'Open navigation' })).toHaveAttribute('aria-expanded', 'false');
});

test('layout does not create horizontal overflow at key viewport widths', async ({ page }) => {
  for (const width of [320, 360, 390, 430, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(dimensions.content, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(dimensions.viewport + 1);
  }
});

test('FAQ disclosure is keyboard-operable native details content', async ({ page }) => {
  await page.goto('/');
  const firstFaq = page.locator('.faq-item').first();
  const summary = firstFaq.locator('summary');
  await expect(firstFaq).toHaveAttribute('open', '');
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(firstFaq).not.toHaveAttribute('open', '');
});


test('display typography uses the River Ways Raleway family consistently', async ({ page }) => {
  await page.goto('/');
  const type = await page.locator('h1 span').evaluate((element) => ({
    heading: getComputedStyle(element).fontFamily,
    emphasizedSection: getComputedStyle(document.querySelector('h2 em')).fontFamily,
  }));
  expect(type.heading.toLowerCase()).toContain('raleway');
  expect(type.emphasizedSection.toLowerCase()).toContain('raleway');
  expect(type.heading.toLowerCase()).not.toContain('newsreader');
});

test('current-field cards are keyboard operable and expose selection state', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('.current-card');
  const strategy = cards.nth(1);
  await strategy.focus();
  await page.keyboard.press('Enter');
  await expect(strategy).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.current-stage-footer')).toContainText('Choose where effort matters.');
});

test('reduced-motion preference disables decorative movement', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const motion = await page.locator('.ticker-track').evaluate((element) => getComputedStyle(element).animationName);
  expect(motion).toBe('none');
});


test('mobile navigation closes with Escape and returns focus to its toggle', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Open navigation' });
  await toggle.click();
  await expect(page.getByRole('button', { name: 'Close navigation' })).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Open navigation' })).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle).toBeFocused();
});


test('public document metadata contains no local-environment release marker', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('meta[name="river-ways-release"]')).toHaveCount(0);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /River Ways/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://riverwayse.com/');
});

test('platform business profile concept validates input and states its limits', async ({ page }) => {
  await page.goto('/#platform-preview');
  await expect(page.getByRole('heading', { name: /Start with the business/ })).toBeVisible();
  await page.getByRole('button', { name: /Review business context/ }).click();
  await expect(page.getByRole('alert')).toContainText('Add your business name, offer and audience');
  await page.getByLabel('Business name').fill('Northstar Foods');
  await page.getByLabel('What do you sell?').fill('Fresh food delivery');
  await page.getByLabel('Who do you serve?').fill('Busy professionals');
  await page.getByRole('button', { name: /Review business context/ }).click();
  await expect(page.getByRole('status')).toContainText('PROFILE DETAILS CHECKED');
  await expect(page.getByRole('status')).toContainText('connect evidence before producing findings');
  await expect(page.getByText(/does not save data, crawl websites, connect analytics/)).toBeVisible();
});

