import { generateHTML, generateJSON, generateText, type Extensions } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'

/** The content schema of a post body: what the editor can produce and what pages render. */
export const postExtensions: Extensions = [
  StarterKit.configure({ heading: { levels: [2, 3] }, link: false }),
]

/**
 * Post bodies come from the backend, which accepts any HTML from any client.
 * Parsing them through the editor's schema drops everything the editor can't
 * produce (scripts, event handlers, styles, unknown tags), so the result is
 * safe to render with `v-html`.
 */
export function sanitizePostHtml(html: string): string {
  return generateHTML(generateJSON(html, postExtensions), postExtensions)
}

/** A post body as plain text on one line, for previews. */
export function postExcerpt(html: string): string {
  return generateText(generateJSON(html, postExtensions), postExtensions, {
    blockSeparator: ' ',
  })
    .replace(/\s+/g, ' ')
    .trim()
}
