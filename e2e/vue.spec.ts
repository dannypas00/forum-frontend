import { test, expect } from '@playwright/test'

test('home page shows the empty post list', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Posts' })).toBeVisible()
  await expect(page.getByText('No posts yet')).toBeVisible()
})

test('new post button navigates to /new', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('main').getByRole('link', { name: 'New post' }).click()
  await expect(page).toHaveURL(/\/new$/)
  await expect(page.getByRole('heading', { name: 'New post' })).toBeVisible()
})
