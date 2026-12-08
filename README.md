# GitHub Comment Translator

English | [简体中文](README.zh-CN.md)

[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/hhigkkmkfknakpnmggicbfcjlfacceac?label=Chrome%20Web%20Store)](https://chromewebstore.google.com/detail/github-comment-translator/hhigkkmkfknakpnmggicbfcjlfacceac)
[![Microsoft Edge Add-ons](https://img.shields.io/badge/dynamic/json?label=Edge%20Add-ons&prefix=v&query=$.version&url=https%3A%2F%2Fmicrosoftedge.microsoft.com%2Faddons%2Fgetproductdetailsbycrxid%2Fmocndhedlgofcnighmccjdodenlgbhcg)](https://microsoftedge.microsoft.com/addons/detail/mocndhedlgofcnighmccjdodenlgbhcg)
[![Firefox Add-ons](https://img.shields.io/amo/v/github-comment-translator?label=Firefox%20Add-ons)](https://addons.mozilla.org/en-US/firefox/addon/github-comment-translator/)

Translate a single GitHub issue, pull request, discussion or Gist comment, not the whole page, with Google Translate or your own AI model.

## Install

- [Chrome Web Store](https://chromewebstore.google.com/detail/github-comment-translator/hhigkkmkfknakpnmggicbfcjlfacceac)
- [Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/mocndhedlgofcnighmccjdodenlgbhcg)
- [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/github-comment-translator/)

Safari isn't supported.

## Usage

Every comment has a translate button next to its `⋯` menu.

- **Translate button**: translates the comment with the default engine. Bilingual mode is on by default, so each paragraph's translation appears directly below it. Turn it off in Settings to show the translation in a block below the comment instead. The original stays unchanged either way. Click again to hide or show the translation. The button tooltip names the engine that was used.
- **Toolbar icon**: click the extension icon in the browser toolbar to switch the engine (Google Translate or any configured AI provider) and the target language for all comments, or to open the settings.
- **The translation is editable**. Edits are temporary and are lost when the page reloads. GitHub keyboard shortcuts are not triggered while you type. Ctrl/⌘-click opens a link in the translation.

Code blocks, inline code, links, @mentions and #references are kept as-is.

## Settings

Open the extension options (or **Settings** in the toolbar popup). Changes are saved right away; there is no separate Save button for the page.

- **Target language**: pick one of about 50 major languages.
- **Default engine**: Google Translate or one of your AI providers. It is stored as `"google"` or as a reference such as `{ "vendor": "DeepSeek", "model": "deepseek-chat" }`.
- **Bilingual mode**: on by default. Each paragraph's translation appears directly below it. Turn it off to show translations in a block below the comment.
- **AI providers**: supported types are `openai`, `openai-compatible`, `openrouter`, `azure-openai`, `gemini` and `ollama`. Each provider is identified by its **vendor + model**, which must be unique. **Test** translates "你好，世界".
- **Vendor presets**: common AI vendors with their type and Base URL (models change too often to preset). Picking one when adding a provider fills these in; presets can be edited, added, removed and restored.

```json
[
  {
    "vendor": "DeepSeek",
    "type": "openai-compatible",
    "base_url": "https://api.deepseek.com",
    "api_key": "sk-…",
    "model": "deepseek-chat",
    "timeout_ms": 60000,
    "params": { "temperature": 0.3, "top_p": 1, "max_tokens": 4096 }
  }
]
```

AI providers are listed one per row with **Test**, **Edit** and **Remove** actions; **Add provider** and **Edit** open a form in a dialog. **Import / export** holds all your settings: copy it on one computer and import it on another to move them (API keys included, so keep it private).

When you save, the browser asks for access to each provider's host. API keys stay in this browser's local extension storage. Requests go from the extension background to the provider directly, so GitHub pages never see the keys.

Google Translate uses the free `translate.googleapis.com` endpoint that translate.google.com uses, and switches to the same endpoint on `translate.google.com` when Google blocks the first host for your IP. It is unofficial and may rate-limit heavy use.

### Ollama

Ollama rejects requests from browser extensions unless you allow their origin:

```sh
OLLAMA_ORIGINS="chrome-extension://*,moz-extension://*" ollama serve
```

## Development

```sh
pnpm install
pnpm dev            # Chrome
pnpm dev:firefox
pnpm test
pnpm zip:all        # .output/*.zip for Chrome, Edge and Firefox
```
