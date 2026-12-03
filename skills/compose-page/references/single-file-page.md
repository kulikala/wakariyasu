# A single-file page with Vue, Tailwind CSS and Lucide

This is the starting point when nothing in the environment or the project sets the page's code. The page is one HTML file with no build step, so it opens directly in a browser. Publishing it as a Claude artifact changes how the libraries are loaded (see "Publishing as a Claude artifact"). It uses Vue 3 for state (switching views, filtering, opening details), Tailwind CSS v4 for styling, and Lucide for icons, all loaded from jsDelivr.

The URLs name only the major versions of Vue (3), Tailwind CSS (4), @wakariyasu/copy-selection (0) and @wakariyasu/link-card (0), so the page loads the latest release within each major version. The Lucide URL names no version and loads the latest release.

Vue is loaded from jsDelivr's `+esm` build of the bundler file, which includes the template compiler. Lucide's `+esm` bundle imports Vue's runtime from jsDelivr in the same form, so the page and the icons share one Vue runtime. When they run on separate copies of Vue, icons fail to render and the console shows an error from inside the Lucide bundle.

## The file

```html
<!DOCTYPE html>
<html lang="{{language code of the page}}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{{name}}</title>
  <script type="importmap">
    {
      "imports": {
        "vue": "https://cdn.jsdelivr.net/npm/vue@3/dist/vue.esm-bundler.js/+esm",
        "@lucide/vue": "https://cdn.jsdelivr.net/npm/@lucide/vue/+esm",
        "@wakariyasu/copy-selection": "https://cdn.jsdelivr.net/npm/@wakariyasu/copy-selection@0/+esm",
        "@wakariyasu/link-card": "https://cdn.jsdelivr.net/npm/@wakariyasu/link-card@0/+esm"
      }
    }
  </script>
  <script type="module" src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
  <style type="text/tailwindcss">
    @theme {
      /* One line per color role the page uses, with its light value */
      --color-{{role}}: {{light value}};
    }
    @layer base {
      :root { color-scheme: light; }
      @media (prefers-color-scheme: dark) {
        :root {
          /* The same roles with their dark values */
          --color-{{role}}: {{dark value}};
          color-scheme: dark;
        }
      }
      body { @apply bg-{{background role}} text-{{text role}}; }
    }
    @layer components {
      .read { border-radius: 0.375rem; transition: background-color 0.15s; }
      @media (hover: hover) {
        .read:hover { background-color: color-mix(in oklab, var(--color-{{text role}}) 6%, transparent); }
      }
    }
  </style>
</head>
<body>
  <div id="app">
    <!-- Page content -->
  </div>

  <script type="module">
    import { createApp, ref, computed, reactive } from 'vue'
    // Import each icon the page uses by its Lucide component name, and list the same names in components
    import { {{IconName}} } from '@lucide/vue'
    import installCopySelection from '@wakariyasu/copy-selection'
    import installLinkCard from '@wakariyasu/link-card'

    const app = createApp({
      components: { {{IconName}} },
      setup () {
        // Composition API state for the page
        return {}
      }
    })
    app.mount('#app')
    // A small copy button appears next to any text the reader selects in the page
    installCopySelection({ root: document.getElementById('app'), copy: '{{copy word}}', copied: '{{copied word}}', failed: '{{copy failed sentence}}' })
    // A card appears when the reader rests on a link: what it opens, and a button to open it in a new tab
    installLinkCard({ root: document.getElementById('app'), artifact: '{{artifact word}}', webPage: '{{web page word}}', open: '{{open in new tab words}}' })
  </script>
</body>
</html>
```

- Set `lang` to the language the page is written in. Browsers choose the default font from it, so a page with the wrong `lang` can show text in a typeface meant for another language.
- The page specifies no font and uses the browser's default.
- Keep the call to `installCopySelection`. It puts a small button next to text the reader selects outside input fields, and the button copies that text. Replace `{{copy word}}`, `{{copied word}}` and `{{copy failed sentence}}` with the words in the page's language for copy, for copied, and for a short sentence saying that copying did not work and asking the reader to copy the selected text manually. The button takes the page's colors from the CSS variables `--copy-selection-bg`, `--copy-selection-fg`, `--copy-selection-border` and `--copy-selection-error`; set them on `:root` to the page's color roles (`--copy-selection-bg: var(--color-{{background role}})` and so on) in the same places where the roles get their light and dark values.
- Keep the call to `installLinkCard`. When the reader rests on a link or moves to it with the keyboard, a card says what the link opens and offers to open it in a new tab, and links to artifacts get an icon. When the page knows the title of an artifact or a page it links to, write the title as the link text, so that the reader sees the title rather than the URL; otherwise the URL stays as the text. Replace `{{artifact word}}` and `{{web page word}}` with the short labels in the page's language for a claude.ai artifact and for any other web page (the card adds the host after the second), and `{{open in new tab words}}` with the label of the card's button that opens the link in a new tab. Set the CSS variables on `:root` as for the copy button: `--link-card-bg`, `--link-card-fg`, `--link-card-border` and `--link-card-muted` to the page's background, text, border and muted-text roles, and `--link-card-accent` and `--link-card-accent-fg` to the accent role and the text on it, using the nearest role where the page has no such role.
- Put the class `read` on each unit that readers read as one: paragraphs, list items, table rows and cards. The tint is mixed from the text color, so it follows the light and dark appearance without a value of its own. A unit whose text starts at its edge, such as a paragraph, can take `-mx-1.5 px-1.5`, so the tint reaches a little beyond the text.
- When the page carries data beyond a few KB (records, texts, file contents), embed it packed with utfpack (https://www.npmjs.com/package/utfpack) rather than as a JSON or string literal. The page becomes about half as large or smaller, and the data stays one string that is safe inside a script. Pack the data with utfpack's packer (Node.js 22 or later, or its Python packer), load its decoder from jsDelivr in the version of the packer, and read the files from the result. For a page that must open without a network connection, embed the decoder too. The utfpack README gives the commands and options. Data of a few hundred bytes stays as a literal, because the decoder would cost more than the packing saves.
- Decide the color roles and their values from what the page shows and what its cues must tell apart. The roles include one for the page background and one for the body text. A role's name becomes part of Tailwind class names, so use a name that is valid there. Define each role once in `@theme` with its light value, and redefine it with its dark value under `prefers-color-scheme: dark`. Utilities built from a token (`bg-{{role}}`, `text-{{role}}`) then follow the device's setting without a `dark:` variant on every element. Give `body` its background and text color from the tokens.

## Writing Lucide icons in the template

Vue reads the template from the HTML in the page, which the browser parses first. The browser lowercases tag names and does not treat a custom tag written as self-closing as closed.

- Import the icons you use from `@lucide/vue` and register them in the app's `components`. In the template, write each one as the kebab-case form of its component name, not in PascalCase.
- Put each icon inside its own element, such as a `<div>`. Otherwise the icon tag stays open and takes the elements after it as its children.

```html
<div><{{icon-name}} /></div>
```

## Publishing as a Claude artifact

When the page is published as a Claude artifact, follow the environment's rules for artifacts (the instructions of the tool that publishes them); they take precedence over this file. The points below are where those rules touch this file.

- The publishing step wraps the page in the document skeleton (DOCTYPE, `html`, `head`, `body`) and puts what you publish inside `<body>`. Leave out those four parts and start the file with the `<title>`, followed by the Tailwind script, the Tailwind style and the color-switching style described below, then the element with the id `app` and the module script. With no `html` element to carry `lang`, put `lang` on the element with the id `app`.
- An import map is not allowed inside `<body>`, so an artifact has none. Write each import in the module script with the full jsDelivr URL that the import map would have given (`import { createApp, ref } from 'https://cdn.jsdelivr.net/npm/vue@3/dist/vue.esm-bundler.js/+esm'`, and the same for `@lucide/vue`, `@wakariyasu/copy-selection` and `@wakariyasu/link-card`).
- Scripts load only from the hosts the environment allows. jsDelivr, which the file uses, is one of them.
- The viewer can force a theme by setting `data-theme="dark"` or `data-theme="light"` on the root element, while the default leaves it unset and follows the device. The publishing skeleton also sets `color-scheme: light` on `:root` outside any CSS layer, and a rule outside a layer wins over Tailwind's layered rules, so `color-scheme: dark` inside `@layer base` has no effect and form controls and scrollbars stay light. Remove the `:root` rule and the media query from the `@layer base` block, leaving only the `body` rule there, and put the color switching in a plain `<style>` element (without `type="text/tailwindcss"`) after the Tailwind style, guarded so that the page follows whichever applies.

```html
<style>
  /* The light values stay in @theme */
  :root { color-scheme: light; }
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme="light"]) {
      --color-{{role}}: {{dark value}};
      color-scheme: dark;
    }
  }
  :root[data-theme="dark"] {
    --color-{{role}}: {{dark value}};
    color-scheme: dark;
  }
</style>
```
