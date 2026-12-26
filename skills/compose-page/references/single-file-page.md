# The page template

Run `sh scripts/page-template` in this skill's folder. It prints the template with the library versions filled in; `--parts` adds the `wk-` parts, and `--data` the decoder for packed data. Where the script cannot run, start from `assets/single-file-page.html`: fill each version placeholder with the version of the same name in `package.json`, remove the blocks from `{{#parts}}` to `{{/parts}}` and from `{{#data}}` to `{{/data}}` that the page does not need, and remove the marker lines of the blocks you keep.

The other placeholders are yours to fill. Where one holds English words, write those words in the language of the page.

## Writing the page

- **Content** goes inside the element with the id `app`, which Vue compiles; what `setup` returns is its state.
- **Colors** are roles, each defined once on `:root` as `--color-<role>: light-dark(<light>, <dark>)` and used in Tailwind classes as `bg-(--color-<role>)` or `text-(--color-<role>)`. Add the roles the page needs, with values that suit its subject; the names that the `wk-` parts read are in `page-parts.md`. The page follows the appearance of the reader's device, and `data-theme` when the host sets it. Keep the roles in the plain `<style>` of the template: a style outside CSS layers wins over the defaults of Tailwind and of the parts, which would otherwise replace the page's colors.
- **Font**: the template names none, and the browser chooses one from `lang`.
- **`read`** is a class for each unit that readers read as one, such as a paragraph, a table row or a card. It gives the unit a soft tint under the pointer, so that the eye keeps its line.
- **Links**: when you know the title of the page a link opens, write it as the link text, so that the reader sees the title rather than the URL.
- **Icons**: import each one from Lucide by its name, and list it in `components`. In the page, write it in kebab-case with a closing tag, inside an element of its own: the browser reads the HTML before Vue does, lowercases the tag names, and takes a tag written as self-closing to be open, so that the icon swallows what follows it. On a page without icons, remove the import and `components`.
- **Vue and Lucide** load from the `+esm` URLs of the template. Lucide then shares the page's copy of Vue; with a second copy, icons are not drawn.

## Packed data

Pack the files with `npx --yes utfpack@<version> pack <files> --emit html -o <output>` (Node.js 22 or later), where `<version>` is that of `utfpack` in `package.json`, and put the line it writes where the template says. The module script then reads the text of each file from `files['<file name>']`, where the name has no folder. The [utfpack README](https://github.com/kulikala/utfpack) gives the other options. Data below a few KB stays as it is, because the decoder would cost more than the packing saves.

## Where the page is shown

The page the script prints works as a file and as an artifact without a change. Keep it the complete document it is, from `<!DOCTYPE html>` on.

Only when the instructions of the tool that draws or publishes the page say that it adds its own skeleton (DOCTYPE, `html`, `head` and `body`), leave out those tags and the two `meta` elements, and put `lang` on the outermost elements that remain. Styles of such a skeleton sit outside CSS layers and win over Tailwind classes, so set what they set, such as the colors of `body`, in the plain `<style>`.
