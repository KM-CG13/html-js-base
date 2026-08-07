import { PART_DEFINITIONS } from "./definitions.js";

function dedent(source) {
  const lines = source.replace(/^\n+|\n+$/g, "").split("\n");
  const indents = lines.filter((line) => line.trim()).map((line) => line.match(/^\s*/)[0].length);
  const minimum = indents.length ? Math.min(...indents) : 0;

  return lines
    .map((line) => line.slice(minimum))
    .join("\n")
    .trim();
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function extractCss(source, name) {
  const pattern = new RegExp(
    `/\\* @part ${escapeRegExp(name)}:start \\*/([\\s\\S]*?)/\\* @part ${escapeRegExp(name)}:end \\*/`,
  );
  const match = source.match(pattern);

  if (!match) {
    throw new Error(`Missing CSS snippet for "${name}".`);
  }

  return match[1].trim();
}

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.append(textarea);
  textarea.select();

  const copied = document.execCommand?.("copy") === true;
  textarea.remove();

  if (!copied) {
    throw new Error("Clipboard API is unavailable.");
  }
}

function createCodePanel(kind, label, source, copySources, partId) {
  const details = document.createElement("details");
  const summary = document.createElement("summary");
  const toolbar = document.createElement("div");
  const copyButton = document.createElement("button");
  const pre = document.createElement("pre");
  const code = document.createElement("code");
  const sourceKey = `${partId}:${kind}`;

  details.className = "part-code";
  summary.textContent = label;
  toolbar.className = "part-code-toolbar";
  copyButton.type = "button";
  copyButton.dataset.copySource = sourceKey;
  copyButton.textContent = `${label}をコピー`;
  code.textContent = source;
  copySources.set(sourceKey, source);
  pre.append(code);
  toolbar.append(copyButton);
  details.append(summary, toolbar, pre);

  return details;
}

function createSuggestions(definition) {
  const section = document.createElement("section");
  const heading = document.createElement("h3");
  const list = document.createElement("dl");

  section.className = "part-suggestions";
  heading.textContent = "変更ポイント";

  for (const [target, description] of definition.suggestions) {
    const term = document.createElement("dt");
    const detail = document.createElement("dd");
    const code = document.createElement("code");

    code.textContent = target;
    term.append(code);
    detail.textContent = description;
    list.append(term, detail);
  }

  section.append(heading, list);
  return section;
}

function createPart(definition, cssSource, copySources, lifecycle, root) {
  const template = root.querySelector(`template[data-part-template="${definition.id}"]`);

  if (!(template instanceof HTMLTemplateElement)) {
    throw new Error(`Missing template for "${definition.id}".`);
  }

  const article = document.createElement("article");
  const headingRow = document.createElement("div");
  const heading = document.createElement("h2");
  const category = document.createElement("span");
  const summary = document.createElement("p");
  const previewHeading = document.createElement("h3");
  const preview = document.createElement("div");
  const sourceHeading = document.createElement("h3");
  const sourceGrid = document.createElement("div");
  const htmlSource = dedent(template.innerHTML);
  const componentCss = extractCss(cssSource, definition.id);
  const css = `${extractCss(cssSource, "base")}\n\n${componentCss}`;

  article.id = `parts-${definition.id}`;
  article.className = "part-card";
  article.dataset.partSearch = [
    definition.title,
    definition.category,
    definition.summary,
    definition.keywords,
    ...definition.suggestions.flat(),
  ]
    .join(" ")
    .toLocaleLowerCase("ja");
  headingRow.className = "part-heading";
  heading.textContent = definition.title;
  category.className = "part-category";
  category.textContent = definition.category;
  summary.textContent = definition.summary;
  previewHeading.textContent = "プレビュー";
  previewHeading.className = "part-subheading";
  preview.className = "part-preview";
  preview.dataset.partsPreview = definition.id;
  preview.setAttribute("aria-label", `${definition.title}の操作プレビュー`);
  preview.append(template.content.cloneNode(true));
  preview.addEventListener("submit", (event) => event.preventDefault(), {
    capture: true,
    signal: lifecycle.signal,
  });
  sourceHeading.textContent = "コピー用コード";
  sourceHeading.className = "part-subheading";
  sourceGrid.className = "part-source-grid";
  sourceGrid.append(
    createCodePanel("html", "HTML", htmlSource, copySources, definition.id),
    createCodePanel("css", "CSS", css, copySources, definition.id),
    createCodePanel("javascript", "JavaScript", definition.javascript, copySources, definition.id),
  );
  headingRow.append(heading, category);
  article.append(
    headingRow,
    summary,
    previewHeading,
    preview,
    createSuggestions(definition),
    sourceHeading,
    sourceGrid,
  );

  const instances = definition.mount(preview, lifecycle.signal);

  return { article, instances };
}

export async function initializeCatalog(root = document) {
  const catalog = root.querySelector("#parts-catalog");
  const navigation = root.querySelector("#parts-navigation");
  const filter = root.querySelector("#parts-filter");
  const status = root.querySelector("#catalog-status");

  if (!catalog || !navigation || !filter || !status) {
    throw new Error("Parts catalog shell is incomplete.");
  }

  const response = await fetch(new URL("./snippets.css", import.meta.url));

  if (!response.ok) {
    throw new Error(`Could not load CSS snippets (${response.status}).`);
  }

  const cssSource = await response.text();
  const lifecycle = new AbortController();
  const copySources = new Map();
  const articles = [];
  const instances = [];
  let destroyed = false;

  for (const definition of PART_DEFINITIONS) {
    const { article, instances: mounted } = createPart(
      definition,
      cssSource,
      copySources,
      lifecycle,
      root,
    );
    const navigationItem = document.createElement("li");
    const navigationLink = document.createElement("a");

    navigationLink.href = `#${article.id}`;
    navigationLink.textContent = definition.title;
    navigationItem.append(navigationLink);
    navigation.append(navigationItem);
    catalog.append(article);
    articles.push(article);
    instances.push(...mounted);
  }

  catalog.addEventListener(
    "click",
    async (event) => {
      const button = event.target.closest?.("[data-copy-source]");

      if (!(button instanceof HTMLButtonElement) || !catalog.contains(button)) {
        return;
      }

      const source = copySources.get(button.dataset.copySource);

      try {
        await copyText(source);
        status.textContent = `${button.textContent}しました。`;
      } catch {
        status.textContent = "コピーできませんでした。コード欄から手動でコピーしてください。";
      }
    },
    { signal: lifecycle.signal },
  );
  filter.addEventListener(
    "input",
    () => {
      const query = filter.value.trim().toLocaleLowerCase("ja");
      let visibleCount = 0;

      for (const article of articles) {
        const visible = !query || article.dataset.partSearch.includes(query);
        article.hidden = !visible;
        visibleCount += Number(visible);
      }

      status.textContent = `${visibleCount}/${articles.length}パーツを表示しています。`;
    },
    { signal: lifecycle.signal },
  );

  status.textContent = `${articles.length}パーツを初期化しました。`;

  return Object.freeze({
    articles: Object.freeze(articles),
    definitions: PART_DEFINITIONS,
    destroy() {
      if (destroyed) {
        return;
      }

      destroyed = true;
      lifecycle.abort();

      for (const instance of [...instances].reverse()) {
        instance.destroy();
      }

      status.textContent = "パーツリストを破棄しました。";
    },
    get isDestroyed() {
      return destroyed;
    },
    instances: Object.freeze([...instances]),
  });
}

export const catalogReady = initializeCatalog();
