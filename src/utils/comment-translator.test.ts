// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { browser } from 'wxt/browser';
import { CommentTranslator } from './comment-translator';
import { DEFAULT_SETTINGS, settingsItem } from './settings';

// 精简自 React 版 Issue 评论：正文外有一层 data-testid="markdown-body" 的容器。
const COMMENT = `
<div data-testid="comment-viewer-outer-box-IC_test">
  <div data-testid="comment-header">
    <button data-testid="comment-header-hamburger" id="menu"></button>
  </div>
  <div data-testid="markdown-body" id="body">
    <div class="markdown-body safe-html-box"><p>Hello <code>world</code></p></div>
  </div>
</div>`;

describe('CommentTranslator', () => {
  beforeEach(() => {
    document.body.innerHTML = COMMENT;
  });

  it('shows paragraph translations in bilingual mode and switches views without translating again', async () => {
    await settingsItem.setValue({ ...DEFAULT_SETTINGS, bilingual: true });
    vi.spyOn(browser.i18n, 'getMessage').mockImplementation(((key: string) => key) as never);
    const sendMessage = vi
      .spyOn(browser.runtime, 'sendMessage')
      .mockResolvedValue({ ok: true, translations: ['你好 ⟦0⟧'], engineLabel: 'Test' } as never);

    const translator = new CommentTranslator();
    translator.start();
    await vi.waitFor(() => expect(document.querySelector('.gct-button')).not.toBeNull());

    // 默认双语模式：译文插在段落内、原文之后。
    document.querySelector<HTMLButtonElement>('.gct-button')!.click();
    await vi.waitFor(() => expect(document.querySelector('.gct-inline-translation')).not.toBeNull());

    const block = document.querySelector<HTMLElement>('.gct-inline-translation')!;
    expect(block.textContent).toBe('你好 world');
    expect(block.parentElement?.tagName).toBe('P');
    expect(document.querySelector('#body p')?.textContent).toBe('Hello world你好 world');

    // 再次点击在隐藏和显示之间切换。
    const button = document.querySelector<HTMLButtonElement>('.gct-button')!;
    button.click();
    expect(block.hidden).toBe(true);
    button.click();
    expect(block.hidden).toBe(false);

    // 关闭双语模式：用已有译文重建成评论下方的译文块，不再请求翻译。
    await settingsItem.setValue({ ...DEFAULT_SETTINGS, bilingual: false });
    await vi.waitFor(() => expect(document.querySelector('.gct-translation')).not.toBeNull());
    expect(document.querySelector('.gct-inline-translation')).toBeNull();
    expect(document.querySelector('.gct-translation')?.textContent).toContain('你好 world');
    expect(document.querySelector('.gct-translation')?.previousElementSibling?.id).toBe('body');

    // 重新开启：译文回到段落里。
    await settingsItem.setValue({ ...DEFAULT_SETTINGS, bilingual: true });
    await vi.waitFor(() => expect(document.querySelector('.gct-inline-translation')).not.toBeNull());
    expect(document.querySelector('.gct-translation')).toBeNull();
    expect(sendMessage).toHaveBeenCalledTimes(1);

    // GitHub 重绘正文后，按保存的译文补回段落译文。
    const oldBody = document.querySelector('#body')!;
    const newBody = oldBody.cloneNode(true) as HTMLElement;
    newBody.querySelectorAll('.gct-inline-translation').forEach((node) => node.remove());
    oldBody.replaceWith(newBody);
    await vi.waitFor(() => expect(newBody.querySelector('.gct-inline-translation')).not.toBeNull());
    expect(newBody.querySelector('.gct-inline-translation')?.textContent).toBe('你好 world');
    expect(sendMessage).toHaveBeenCalledTimes(1);
  });
});
