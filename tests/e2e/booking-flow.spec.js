import { test, expect } from '@playwright/test';

const USER_EMAIL    = process.env.TEST_USER_EMAIL    || 'rahulshetty1@gmail.com';
const USER_PASSWORD = process.env.TEST_USER_PASSWORD || 'Magiclife1!';

// ── Helpers ────────────────────────────────────────────────────────────────────

async function login(page) {
  await page.goto('/login');
  await page.getByPlaceholder('you@email.com').fill(USER_EMAIL);
  await page.getByLabel('Password').fill(USER_PASSWORD);
  await page.locator('#login-btn').click();
  await expect(page.getByRole('link', { name: /Browse Events/i }).first()).toBeVisible();
}

async function clearBookings(page) {
  await page.goto('/bookings');
  await expect(
    page.getByText('No bookings yet').or(page.getByTestId('booking-card').first())
  ).toBeVisible();
  if (await page.getByText('No bookings yet').isVisible()) return;

  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: /clear all bookings/i }).click();
  await expect(page.getByText('No bookings yet')).toBeVisible();
}

async function bookFirstAvailableEvent(page) {
  await page.goto('/events');
  const firstCard = page.getByTestId('event-card').filter({
    has: page.getByTestId('book-now-btn'),
  }).first();
  await expect(firstCard).toBeVisible();

  const eventTitle = (await firstCard.locator('h3').textContent())?.trim() ?? '';
  await firstCard.getByTestId('book-now-btn').click();
  await expect(page).toHaveURL(/\/events\/\d+/);

  await page.getByLabel('Full Name').fill('Test User');
  await page.getByTestId('customer-email').fill('testuser@example.com');
  await page.getByPlaceholder('+91 98765 43210').fill('9876543210');
  await page.getByRole('button', { name: /Confirm Booking/i }).click();

  const refEl = page.locator('.booking-ref').first();
  await expect(refEl).toBeVisible();
  const bookingRef = (await refEl.textContent())?.trim() ?? '';
  return { bookingRef, eventTitle };
}

// ── E2E Tests (First 3 from docs/test-strategy.md) ─────────────────────────────

test.describe('Booking Flow — First 3 E2E Scenarios', () => {
  test('TC-001: displays booking card on bookings list page', async ({ page }) => {
    // -- Step 1: Login, clear state, and create a booking --
    await login(page);
    await clearBookings(page);
    const { bookingRef, eventTitle } = await bookFirstAvailableEvent(page);

    // -- Step 2: Navigate to /bookings --
    await page.goto('/bookings');

    // -- Step 3: Assert booking card appears with expected details --
    const card = page.getByTestId('booking-card').filter({ hasText: bookingRef });
    await expect(card).toBeVisible();
    await expect(card).toContainText(eventTitle);
    await expect(card).toContainText('confirmed');
    await expect(card.getByRole('link', { name: 'View Details' })).toBeVisible();
  });

  test('TC-002: shows all sections on booking detail page', async ({ page }) => {
    // -- Step 1: Login, clear state, and create a booking --
    await login(page);
    await clearBookings(page);
    const { bookingRef, eventTitle } = await bookFirstAvailableEvent(page);

    // -- Step 2: Navigate to /bookings and open View Details --
    await page.goto('/bookings');
    const card = page.getByTestId('booking-card').filter({ hasText: bookingRef });
    await card.getByRole('link', { name: 'View Details' }).click();
    await expect(page).toHaveURL(/\/bookings\/\d+/);

    // -- Step 3: Assert booking detail sections --
    await expect(page.locator('h1')).toContainText(eventTitle);
    await expect(page.getByText(bookingRef).first()).toBeVisible();
    await expect(page.getByText('Test User')).toBeVisible();
    await expect(page.getByText('testuser@example.com')).toBeVisible();
    await expect(page.getByTestId('check-refund-btn')).toBeVisible();
  });

  test('TC-003: cancels booking from detail page — shows toast and redirects', async ({ page }) => {
    // -- Step 1: Login, clear state, and create a booking --
    await login(page);
    await clearBookings(page);
    const { bookingRef } = await bookFirstAvailableEvent(page);

    // -- Step 2: Open booking detail page --
    await page.goto('/bookings');
    const card = page.getByTestId('booking-card').filter({ hasText: bookingRef });
    await card.getByRole('link', { name: 'View Details' }).click();
    await expect(page).toHaveURL(/\/bookings\/\d+/);

    // -- Step 3: Cancel booking and confirm dialog --
    await page.getByRole('button', { name: /Cancel Booking/i }).click();
    await page.getByRole('button', { name: /Yes, cancel it/i }).click();

    // -- Step 4: Assert toast, redirect, and booking removed --
    await expect(page.getByText('Booking cancelled successfully')).toBeVisible();
    await expect(page).toHaveURL(/\/bookings$/);
    await expect(page.getByTestId('booking-card').filter({ hasText: bookingRef })).toHaveCount(0);
  });
});
