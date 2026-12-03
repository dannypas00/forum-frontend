# forum-frontend

## Verification

Every change goes through all of these steps before it counts as done:

1. `pnpm type-check` and `pnpm lint`
2. `pnpm test:e2e --project=chromium`
3. **Screenshot review — the user must approve it.** Do this for any change that affects the UI.
   1. Start `pnpm dev --port 5173 --strictPort` in the background.
   2. Use a throwaway Playwright script, kept in the session scratchpad and never committed, to take full-page screenshots of every page the change touches. Take each one at 1280×800 (desktop) and at 390×844 (mobile). Save them in the scratchpad.
   3. Look at the screenshots yourself and fix anything clearly broken before showing them.
   4. Open the screenshots in the user's VS Code with `code -r <absolute png paths>`. Also list them as markdown links with absolute paths. Paths given only inside a question dialog can't be opened.
   5. Ask the user to approve with AskUserQuestion (Approve / Request changes). If they ask for changes, make them, take new screenshots and ask again. The work isn't finished until they approve.
   6. Stop the dev server.

If Playwright says the browser is missing, run `pnpm exec playwright install chromium`.
