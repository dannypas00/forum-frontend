import { test, expect } from '@playwright/test'

// The e2e server runs without VITE_BACKEND_TYPE, so the log connector is active:
// it "sends" requests by logging them to the console and keeps posts in memory.

test('new post page shows the post form', async ({ page }) => {
  await page.goto('/new')
  await expect(page.getByRole('heading', { name: 'New post' })).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'Title' })).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'Body' })).toBeVisible()
  await expect(page.getByRole('toolbar', { name: 'Formatting' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Publish' })).toBeEnabled()
})

test('submitting an empty form shows validation errors', async ({ page }) => {
  const logged: string[] = []
  page.on('console', (msg) => logged.push(msg.text()))

  await page.goto('/new')
  await page.getByRole('button', { name: 'Publish' }).click()

  await expect(page.getByText('Give your post a title.')).toBeVisible()
  await expect(page.getByText('Write something in the body.')).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'Title' })).toHaveAttribute('aria-invalid', 'true')
  await expect(page.getByRole('textbox', { name: 'Body' })).toHaveAttribute('aria-invalid', 'true')
  await expect(page).toHaveURL(/\/new$/)
  expect(logged.some((line) => line.includes('[api:log]'))).toBe(false)
})

test('publishing sends the title and HTML body to the API', async ({ page }) => {
  await page.goto('/new')
  await page.getByRole('textbox', { name: 'Title' }).fill('Hello forum')

  const body = page.getByRole('textbox', { name: 'Body' })
  await body.click()
  await page.getByRole('button', { name: 'Bold' }).click()
  await body.pressSequentially('Bold words')
  await page.getByRole('button', { name: 'Bold' }).click()
  await body.pressSequentially(' and plain text')
  await expect(page.getByRole('button', { name: 'Bold' })).toHaveAttribute('aria-pressed', 'false')

  const message = page.waitForEvent('console', (msg) =>
    msg.text().startsWith('[api:log] posts.create'),
  )
  await page.getByRole('button', { name: 'Publish' }).click()

  const payload = await (await message).args()[1]!.jsonValue()
  expect(payload).toEqual({
    title: 'Hello forum',
    body: '<p><strong>Bold words</strong> and plain text</p>',
  })
  await expect(page).toHaveURL(/\/posts\/[^/]+$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Hello forum' })).toBeVisible()
})

test('cancelling asks for confirmation and keeps the post when declined', async ({ page }) => {
  await page.goto('/new')
  await page.getByRole('textbox', { name: 'Title' }).fill('Draft title')
  await page.getByRole('textbox', { name: 'Body' }).pressSequentially('Draft body')

  await page.getByRole('button', { name: 'Cancel' }).click()
  const dialog = page.getByRole('alertdialog', { name: 'Discard this post?' })
  await expect(dialog).toBeVisible()
  await expect(dialog).toContainText('will be deleted')

  await dialog.getByRole('button', { name: 'Keep editing' }).click()
  await expect(dialog).toBeHidden()
  await expect(page).toHaveURL(/\/new$/)
  await expect(page.getByRole('textbox', { name: 'Title' })).toHaveValue('Draft title')
  await expect(page.getByRole('textbox', { name: 'Body' })).toHaveText('Draft body')
})

test('confirming cancel discards the post and returns home', async ({ page }) => {
  await page.goto('/new')
  await page.getByRole('textbox', { name: 'Title' }).fill('Draft title')

  await page.getByRole('button', { name: 'Cancel' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Discard post' }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('heading', { name: 'Posts' })).toBeVisible()
})
