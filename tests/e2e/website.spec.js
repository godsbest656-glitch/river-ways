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
  for (const width of [360, 390, 768, 1024, 1440]) {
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
