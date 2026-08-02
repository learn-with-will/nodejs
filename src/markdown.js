'use strict';

/**
 * Markdown rendering for lessons.
 *
 * Turns raw lesson Markdown into HTML with:
 *  - server-side syntax highlighting via highlight.js,
 *  - stable `id`s on h1/h2/h3 headings (for deep links and the table of contents),
 *  - a collected table of contents.
 *
 * Flash cards (a "Flash Cards" heading followed by a Q:/A: list) are left as a
 * plain list here and progressively enhanced into flip cards on the client.
 */

const { Marked } = require('marked');
const { markedHighlight } = require('marked-highlight');
const hljs = require('highlight.js');

/** Turn heading text into a URL-friendly, anchor-safe id. */
function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/<[^>]+>/g, '') // strip any inline HTML tags
    .replace(/[^\w\s-]/g, '') // drop punctuation
    .replace(/\s+/g, '-') // spaces -> dashes
    .replace(/-+/g, '-') // collapse repeats
    .replace(/^-|-$/g, ''); // trim leading/trailing dashes
}

// Per-render collector. marked parses synchronously on a single thread, so a
// module-level context that we reset before each parse is safe.
let ctx = { toc: [], used: new Set() };

const marked = new Marked(
  markedHighlight({
    langPrefix: 'hljs language-',
    highlight(code, lang) {
      const language = hljs.getLanguage(lang) ? lang : 'plaintext';
      return hljs.highlight(code, { language, ignoreIllegals: true }).value;
    },
  }),
  {
    gfm: true,
    breaks: false,
    renderer: {
      heading({ tokens, depth, text }) {
        const inlineHtml = this.parser.parseInline(tokens);
        const raw = (text || inlineHtml).replace(/<[^>]+>/g, '').trim();
        const base = slugify(raw) || `section-${ctx.toc.length + 1}`;

        // Ensure ids are unique within a single document.
        let id = base;
        let n = 1;
        while (ctx.used.has(id)) {
          id = `${base}-${++n}`;
        }
        ctx.used.add(id);

        if (depth <= 3) {
          ctx.toc.push({ id, text: raw, level: depth });
        }
        return `<h${depth} id="${id}">${inlineHtml}</h${depth}>\n`;
      },
    },
  }
);

/**
 * Render lesson Markdown to HTML and extract its table of contents.
 * @param {string} md raw markdown (front-matter already stripped)
 * @returns {{ html: string, toc: Array<{id:string,text:string,level:number}> }}
 */
function render(md) {
  ctx = { toc: [], used: new Set() };
  const html = marked.parse(md || '');
  return { html, toc: ctx.toc };
}

module.exports = { render, slugify };
