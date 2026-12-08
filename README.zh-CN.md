# GitHub 评论翻译

[English](README.md) | 简体中文

[![Chrome 应用商店](https://img.shields.io/chrome-web-store/v/hhigkkmkfknakpnmggicbfcjlfacceac?label=Chrome%20Web%20Store)](https://chromewebstore.google.com/detail/github-comment-translator/hhigkkmkfknakpnmggicbfcjlfacceac)
[![Microsoft Edge 加载项](https://img.shields.io/badge/dynamic/json?label=Edge%20Add-ons&prefix=v&query=$.version&url=https%3A%2F%2Fmicrosoftedge.microsoft.com%2Faddons%2Fgetproductdetailsbycrxid%2Fmocndhedlgofcnighmccjdodenlgbhcg)](https://microsoftedge.microsoft.com/addons/detail/mocndhedlgofcnighmccjdodenlgbhcg)
[![Firefox 附加组件](https://img.shields.io/amo/v/github-comment-translator?label=Firefox%20Add-ons)](https://addons.mozilla.org/en-US/firefox/addon/github-comment-translator/)

用 Google 翻译或自备的 AI 模型，只翻译 GitHub Issue / Pull Request / Discussion / Gist 中的某一条评论，而不是整页翻译。

## 安装

- [Chrome 应用商店](https://chromewebstore.google.com/detail/github-comment-translator/hhigkkmkfknakpnmggicbfcjlfacceac)
- [Microsoft Edge 加载项](https://microsoftedge.microsoft.com/addons/detail/mocndhedlgofcnighmccjdodenlgbhcg)
- [Firefox 附加组件](https://addons.mozilla.org/en-US/firefox/addon/github-comment-translator/)

不支持 Safari。

## 使用

每条评论标题栏的 `⋯` 菜单旁边都有一个翻译按钮。

- **翻译按钮**：用默认引擎翻译这条评论。默认开启双语模式，每段译文显示在对应原文的正下方；在设置里关闭后，译文显示在评论下方的独立译文块里。两种方式下原文都保持不变。再次点击可以隐藏或显示译文。按钮的悬停提示会显示所用的引擎。
- **工具栏图标**：点击浏览器工具栏里的扩展图标，可以为所有评论切换翻译引擎（Google 翻译或任一已配置的 AI 服务）和目标语言，或打开设置。
- **译文可以直接编辑**。修改是临时的，刷新页面后消失。输入时不会触发 GitHub 的键盘快捷键。按住 Ctrl/⌘ 点击译文中的链接即可打开。

代码块、行内代码、链接、@ 提及和 # 引用都原样保留。

## 设置

打开扩展选项页（或工具栏弹出框里的「设置」）。修改会立即保存，页面上没有单独的「保存」按钮。

- **目标语言**：从约 50 种主流语言中选择。
- **默认引擎**：Google 翻译，或某个 AI 服务。保存为 `"google"`，或 `{ "vendor": "DeepSeek", "model": "deepseek-chat" }` 这样的引用。
- **双语模式**：默认开启，每段译文显示在对应原文的正下方；关闭后译文显示在评论下方的独立译文块里。
- **AI 模型服务**：支持 `openai`、`openai-compatible`、`openrouter`、`azure-openai`、`gemini`、`ollama` 几种类型。每个服务以「厂商（vendor）+ 模型（model）」作为唯一标识，不能重复。「测试」会翻译「你好，世界」。
- **厂商预设**：常用 AI 厂商的类型和 Base URL（模型更新太频繁，不做预设）。添加服务时选择预设即可自动填入；预设可编辑、添加、删除和恢复。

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

AI 服务以列表展示，每行可以测试、编辑、删除；「添加服务」和「编辑」在弹窗中填写。「导入 / 导出」里是全部设置：在一台电脑上复制，到另一台电脑上导入即可迁移（包含 API Key，请妥善保管）。

保存时，浏览器会请求访问各服务所在主机的权限。API Key 只保存在本浏览器的扩展本地存储里；请求由扩展后台直接发给对应服务，GitHub 页面接触不到 Key。

Google 翻译使用 translate.google.com 网页版所用的免费接口 `translate.googleapis.com`；Google 按 IP 封锁该域名时，改用 `translate.google.com` 上的同一接口。它不是官方 API，使用过多时可能被限流。

### Ollama

Ollama 默认拒绝来自浏览器扩展的请求，需要放行扩展的 origin：

```sh
OLLAMA_ORIGINS="chrome-extension://*,moz-extension://*" ollama serve
```

## 开发

```sh
pnpm install
pnpm dev            # Chrome
pnpm dev:firefox
pnpm test
pnpm zip:all        # 生成 Chrome、Edge、Firefox 的 .output/*.zip
```
