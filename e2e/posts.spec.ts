import { test, expect, type Page } from '@playwright/test'

// The log connector keeps posts in memory until the page reloads, so posts are
// created through the form and the tests navigate with in-app links only.

/** Publishes a post from the home page and waits for its show page. */
async function publish(page: Page, title: string, paragraphs: string[]) {
  await page.getByRole('main').getByRole('link', { name: 'New post' }).click()
  await page.getByRole('textbox', { name: 'Title' }).fill(title)
  const body = page.getByRole('textbox', { name: 'Body' })
  await body.click()
  for (const [index, paragraph] of paragraphs.entries()) {
    if (index > 0) await body.press('Enter')
    await body.pressSequentially(paragraph)
  }
  await page.getByRole('button', { name: 'Publish' }).click()
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
}

test('a published post is listed on the home page and opens its show page', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('No posts yet')).toBeVisible()

  await publish(page, 'First post', ['Opening line.', 'Second paragraph.'])
  await page.getByRole('link', { name: 'All posts' }).click()
  await publish(page, 'Second post', ['Another body.'])

  await page.getByRole('link', { name: 'All posts' }).click()
  await expect(page).toHaveURL(/\/$/)
  const list = page.getByRole('region', { name: 'Posts' }).getByRole('listitem')
  await expect(list).toHaveCount(2)
  await expect(list.nth(0)).toContainText('First post')
  // Paragraphs are joined into a single-line excerpt.
  await expect(list.nth(0)).toContainText('Opening line. Second paragraph.')
  await expect(list.nth(1)).toContainText('Second post')

  await list.nth(0).getByRole('link').click()
  await expect(page).toHaveURL(/\/posts\/[^/]+$/)
  const article = page.getByRole('article')
  await expect(article.getByRole('heading', { level: 1 })).toHaveText('First post')
  await expect(article.locator('p')).toHaveText(['Opening line.', 'Second paragraph.'])
})

test('the show page renders the formatted body', async ({ page }) => {
  await page.goto('/new')
  await page.getByRole('textbox', { name: 'Title' }).fill('Formatted')
  const body = page.getByRole('textbox', { name: 'Body' })
  await body.click()
  await page.getByRole('button', { name: 'Heading 2' }).click()
  await body.pressSequentially('A heading')
  await body.press('Enter')
  await page.getByRole('button', { name: 'Bold' }).click()
  await body.pressSequentially('Bold text')
  await page.getByRole('button', { name: 'Publish' }).click()

  const article = page.getByRole('article')
  await expect(article.getByRole('heading', { level: 2, name: 'A heading' })).toBeVisible()
  await expect(article.locator('strong')).toHaveText('Bold text')
})

test('an unknown post shows a not found message', async ({ page }) => {
  await page.goto('/posts/does-not-exist')
  await expect(page.getByText('Post not found')).toBeVisible()
  await page.getByRole('link', { name: 'Back to all posts' }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('heading', { name: 'Posts' })).toBeVisible()
})
