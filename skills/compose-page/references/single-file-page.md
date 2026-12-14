# A single-file page with Vue, Tailwind CSS and Lucide

This is the starting point when nothing in the environment or the project sets the page's code. The page is one HTML file with no build step. Publishing it as a Claude artifact changes how the libraries are loaded (see "Publishing as a Claude artifact"). It uses Vue 3 for state (switching views, filtering, opening details), Tailwind CSS v4 for styling, and Lucide for icons, all loaded from jsDelivr.

Vue is loaded from jsDelivr's `+esm` build of the bundler file, which includes the template compiler. Lucide's `+esm` bundle imports Vue's runtime from jsDelivr in the same form, so the page and the icons share one Vue runtime. When they run on separate copies of Vue, icons fail to render and the console shows an error from inside the Lucide bundle.

## The file

The file is `assets/single-file-page.html` in this skill's folder. Its library URLs carry each version as a placeholder (`{{vue version}}` and the like). Run `sh scripts/page-template` in this skill's folder: it prints the file with every library version filled in from `package.json` in the same folder. Start the page from that output. Where the script cannot run, read the file and fill each version placeholder with the version of the same name in `package.json`. The other placeholders (`{{name}}`, `{{IconName}}`, `{{role}}` for a color role, and the like) are yours to fill, as described below.

- The template loads the `wk-` parts of `@wakariyasu/session-status` (`references/page-parts.md`): the import map names its files and the libraries they need (`lucide`, `marked`), and the module script registers the elements. Keep the parts in the `main` element outside `#app`. When the page uses none of them, remove the `@wakariyasu/session-status` and `lucide` lines of the import map, the two imports (of the session-status components and elements modules) and the `installStyles` and `defineElements` lines.
- Set `lang` to the language the page is written in. Browsers choose the default font from it.
- The page specifies no font and uses the browser's default.
- Keep the call to `installCopySelection`. It puts a small button next to text the reader selects outside input fields, and the button copies that text. Replace `{{copy word}}`, `{{copied word}}` and `{{copy failed sentence}}` with the words in the page's language for copy, for copied, and for a short sentence saying that copying did not work and asking the reader to copy the selected text manually. The button takes the page's colors from the CSS variables `--copy-selection-bg`, `--copy-selection-fg`, `--copy-selection-border` and `--copy-selection-error`; set them on `:root` to the page's color roles (`--copy-selection-bg: var(--color-{{background role}})` and so on) in the same places where the roles get their light and dark values.
- Keep the call to `installLinkCard`. When the reader rests on a link or moves to it with the keyboard, a card says what the link opens and offers to open it in a new tab, and links to artifacts get an icon. When the page knows the title of an artifact or a page it links to, write the title as the link text, so that the reader sees the title rather than the URL; otherwise the URL stays as the text. Replace `{{artifact word}}` and `{{web page word}}` with the short labels in the page's language for a claude.ai artifact and for any other web page (the card adds the host after the second), and `{{open in new tab words}}` with the label of the card's button that opens the link in a new tab. Set the CSS variables on `:root` as for the copy button: `--link-card-bg`, `--link-card-fg`, `--link-card-border` and `--link-card-muted` to the page's background, text, border and muted-text roles, and `--link-card-accent` and `--link-card-accent-fg` to the accent role and the text on it, using the nearest role where the page has no such role.
- Put the class `read` on each unit that readers read as one: paragraphs, list items, table rows and cards. The tint is mixed from the text color, so do not give it a value for the dark appearance. A unit whose text starts at its edge, such as a paragraph, can take `-mx-1.5 px-1.5`, so the tint reaches a little beyond the text.
- When the page carries data beyond a few KB (records, texts, file contents), embed it packed with utfpack (https://www.npmjs.com/package/utfpack) rather than as a JSON or string literal. The page becomes about half as large or smaller. Pack the data with `npx --yes utfpack@<version> pack` (Node.js 22 or later), where `<version>` is the version of `utfpack` in `package.json` of this skill, load the decoder module `https://cdn.jsdelivr.net/npm/utfpack@<version>/dist/cdn/utfpack.mjs` of the same version, and read the files from the result. For a page that must open without a network connection, embed the decoder too. The utfpack README gives the options and the form of the output. Data of a few hundred bytes stays as a literal, because the decoder would cost more than the packing saves.
- Decide the color roles and their values from what the page shows and what its cues must tell apart. The roles include one for the page background and one for the body text. A role's name becomes part of Tailwind class names, so use a name that is valid there. Define each role once in `@theme static` with its light value, and redefine it with its dark value under `prefers-color-scheme: dark`. With `static`, Tailwind writes the variable of every role, including roles that no utility uses, so that CSS outside Tailwind can read each one. Utilities built from a token (`bg-{{role}}`, `text-{{role}}`) then follow the device's setting without a `dark:` variant on every element. Give `body` its background and text color from the tokens. A page published as a Claude artifact places the dark values and the `body` colors differently, as "Publishing as a Claude artifact" describes.

## Writing Lucide icons in the template

Vue reads the template from the HTML in the page, which the browser parses first. The browser lowercases tag names and does not treat a custom tag written as self-closing as closed.

- Import the icons you use from `@lucide/vue` and register them in the app's `components`. In the template, write each one as the kebab-case form of its component name, not in PascalCase.
- Put each icon inside its own element, such as a `<div>`. Otherwise the icon tag stays open and takes the elements after it as its children.

```html
<div><{{icon-name}} /></div>
```

## Drawing in the conversation

When the page is drawn by a tool that shows HTML inside the conversation, follow that tool's rules for the code; they take precedence over this file. Where the tool also places what you give inside a document of its own, leave out the parts the next section leaves out for an artifact.

## Publishing as a Claude artifact

When the page is published as a Claude artifact, follow the environment's rules for artifacts (the instructions of the tool that publishes them); they take precedence over this file. The points below are where those rules touch this file.

- The publishing step wraps the page in the document skeleton (DOCTYPE, `html`, `head`, `body`) and puts what you publish inside `<body>`. Leave out those four parts and start the file with the `<title>`, followed by the Tailwind script, the Tailwind style and the color-switching style described below, then the element with the id `app` and the module script. With no `html` element to carry `lang`, put `lang` on the element with the id `app`.
- The host that shows an artifact loads its own modules before the page, and some browsers (Firefox) then ignore an import map, so an artifact has none. Write each import in the module script with the full jsDelivr URL that the import map would have given (`import { createApp, ref } from 'https://cdn.jsdelivr.net/npm/vue@<version>/dist/vue.esm-bundler.js/+esm'`, with the versions filled in the import map, and the same for `@lucide/vue`, `@wakariyasu/copy-selection` and `@wakariyasu/link-card`).
- The `wk-` parts (`references/page-parts.md`) are imported the same way, with `<version>` the `@wakariyasu/session-status` version in `package.json`, the version that `sh scripts/page-template` fills in. Import `installStyles` from `https://cdn.jsdelivr.net/npm/@wakariyasu/session-status@<version>/dist/components.js/+esm` and `defineElements` from `.../dist/elements.js/+esm`. jsDelivr's `+esm` build resolves `vue`, `marked`, `lucide` and the other libraries the parts need, so the page lists nothing for them. Put the `main` element that holds the parts after the element with the id `app`, as in the template.
- Without an import map the language pack cannot be found by name, so `lang` (in `defineElements` and as the attribute of `wk-page`) does not work in an artifact. Import the words module by its URL, `.../dist/lang/<code>.js` (no `+esm`, since it imports nothing), where `<code>` is the file name of a pack in the package's `dist/lang` folder. Its default export is the words object; pass it as `defineElements({ labels })`. For a language with no pack, pass the words yourself in `labels`.
- Scripts load only from the hosts the environment allows. jsDelivr, which the file uses, is one of them.
- When the person viewing an artifact picks a theme, the host sets `data-theme="dark"` or `data-theme="light"` on the root element; by default it sets neither and the page follows the device. The document skeleton that the publishing step adds sets `color-scheme: light` on `:root` and a background and text color on `body`, outside any CSS layer, and a rule outside a layer wins over Tailwind's layered rules. So in an artifact, `color-scheme`, the dark values of the color roles and the colors of `body` go in a plain `<style>` element (without `type="text/tailwindcss"`) after the Tailwind style, guarded as in the code block that follows, so that a `data-theme` set by the host wins over the device's setting. The Tailwind style (the `<style type="text/tailwindcss">` element) keeps `@theme static` with the light values and, unlike the template, holds no `@layer base` block.

```html
<style>
  /* The light values stay in @theme */
  :root { color-scheme: light; }
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme="light"]) {
      /* One line per color role, with its dark value; the same lines in the data-theme block below */
      --color-{{role}}: {{dark value}};
      color-scheme: dark;
    }
  }
  :root[data-theme="dark"] {
    --color-{{role}}: {{dark value}};
    color-scheme: dark;
  }
  body {
    background: var(--color-{{background role}});
    color: var(--color-{{text role}});
  }
</style>
```
