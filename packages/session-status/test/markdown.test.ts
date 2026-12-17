import test from 'node:test'
import assert from 'node:assert/strict'
import { customBody, renderMarkdown } from '../src/lib/markdown.ts'

function htmlOf (body: ReturnType<typeof customBody>): string {
  return body.kind === 'markdown' || body.kind === 'html' ? body.html : ''
}

test('renderMarkdown turns a string into paragraphs with read and inline formatting', () => {
  const html = renderMarkdown('One **bold** and `code`.')
  assert.match(html, /<p class="read">/)
  assert.match(html, /<strong>bold<\/strong>/)
  assert.match(html, /<code>code<\/code>/)
})

test('renderMarkdown turns an array into a bulleted list with read items and inline formatting', () => {
  const html = renderMarkdown(['One **two**', 'Three'])
  assert.match(html, /^<ul>/)
  assert.equal((html.match(/<li class="read">/g) || []).length, 2)
  assert.match(html, /<strong>two<\/strong>/)
})

test('renderMarkdown handles headings, nested lists, code blocks, links, tables, and quotes', () => {
  const html = renderMarkdown('#### Steps\n\n- one\n  - nested\n\n```\ncode\n```\n\n| A | B |\n| - | - |\n| 1 | 2 |\n\n> quoted\n\n[link](https://example.com)')
  assert.match(html, /<h5>Steps<\/h5>/)
  assert.match(html, /<li class="read">one[\s\S]*<li class="read">nested<\/li>/)
  assert.match(html, /<pre><code>code\n<\/code><\/pre>/)
  assert.match(html, /<a href="https:\/\/example.com">link<\/a>/)
  assert.match(html, /<div class="md-table overflow-x-auto[^"]*" tabindex="0" role="region" aria-label="A \/ B"><table style="min-width: 16rem">[\s\S]*<tr class="read-row">/)
  assert.match(html, /<blockquote>/)
})

test('renderMarkdown leaves empty input empty', () => {
  assert.equal(renderMarkdown(''), '')
  assert.equal(renderMarkdown([]), '')
  assert.equal(renderMarkdown(undefined), '')
})

test('customBody picks the four forms', () => {
  const markdown = customBody({ markdown: 'Text' })
  assert.equal(markdown.kind, 'markdown')
  assert.match(htmlOf(markdown), /<p class="read">Text<\/p>/)

  const list = customBody({ markdown: ['One', 'Two'] })
  assert.equal(list.kind, 'markdown')
  assert.equal((htmlOf(list).match(/<li class="read">/g) || []).length, 2)

  const html = customBody({ html: '<p>Raw</p>' })
  assert.deepEqual(html, { kind: 'html', html: '<p>Raw</p>' })

  const callout = customBody({ callout: [{ tone: 'warn', text: 'Careful.' }] })
  assert.deepEqual(callout, { kind: 'callout', items: [{ tone: 'warn', text: 'Careful.' }] })

  const single = customBody({ callout: { tone: 'note', text: 'Note.' } })
  assert.deepEqual(single, { kind: 'callout', items: [{ tone: 'note', text: 'Note.' }] })
})

test('customBody prefers markdown, then html, then callout, and is empty otherwise', () => {
  const both = customBody({ markdown: 'M', html: '<p>H</p>', callout: { tone: 'note', text: 'C' } })
  assert.equal(both.kind, 'markdown')
  assert.equal(customBody({ markdown: [] }).kind, 'none')
  assert.equal(customBody({}).kind, 'none')
})

test('Markdown headings render one level below the section heading, and stop at h6', () => {
  const html = renderMarkdown('# One\n\n## Two\n\n### Three\n\n###### Six\n\n**x** [a](https://e.com)')
  assert.match(html, /<h3>One<\/h3>/)
  assert.match(html, /<h3>Two<\/h3>/)
  assert.match(html, /<h4>Three<\/h4>/)
  assert.match(html, /<h6>Six<\/h6>/)
  assert.doesNotMatch(html, /<h[12]>/)
  const inline = renderMarkdown('## A **bold** [link](https://e.com)')
  assert.match(inline, /<h3>A <strong>bold<\/strong> <a href="https:\/\/e.com">link<\/a><\/h3>/)
})
