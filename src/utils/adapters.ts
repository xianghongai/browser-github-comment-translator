/**
 * GitHub 同时存在两套评论 DOM：
 * - React 版 Issue 页（data-testid 稳定，class 名带 CSS Modules 哈希，只能用前缀匹配）；
 * - Rails 经典版 PR Conversation / Files changed 页、Discussions 页与 Gist 页（.timeline-comment / .review-comment）。
 * 每个适配器把一条评论归一成：按钮插在哪里、正文在哪里。
 */
export interface CommentTarget {
  /** 评论在页面内的稳定标识；元素被重新挂载后仍然相同。 */
  key: string;
  /** 一条评论的根元素。 */
  container: Element;
  /** 翻译按钮插到这个元素之前。 */
  anchor: Element;
  /** 渲染后的 Markdown 正文。 */
  body: HTMLElement;
}

export const UI_CLASS = 'gct-actions';
export const TRANSLATION_CLASS = 'gct-translation';

interface Adapter {
  find(root: ParentNode): CommentTarget[];
}

/** React 版 Issue 的评论：按钮放在右上角 ⋯ 菜单按钮之前。 */
const reactIssueComment: Adapter = {
  find(root) {
    return Array.from(root.querySelectorAll('[data-testid^="comment-viewer-outer-box-"]')).flatMap((container) => {
      const anchor = container.querySelector('[data-testid="comment-header-hamburger"]');
      const body = firstMarkdownBody(container, '[data-testid="markdown-body"]');
      const key = container.getAttribute('data-testid')!;
      return anchor && body ? [{ key, container, anchor, body }] : [];
    });
  },
};

/** React 版 Issue 的首楼：按钮放在标题栏的 ⋯ 菜单按钮之前（CSS Modules 类名会变，按图标定位）。 */
const reactIssueBody: Adapter = {
  find(root) {
    return Array.from(root.querySelectorAll('[data-testid="issue-body"]')).flatMap((container) => {
      const anchor = container.querySelector('button:has(> svg.octicon-kebab-horizontal)');
      const body = firstMarkdownBody(container, '[data-testid="markdown-body"]');
      return anchor && body ? [{ key: 'issue-body', container, anchor, body }] : [];
    });
  },
};

/**
 * 经典版 PR 时间线、代码评审评论、Discussions 与 Gist：按钮放在 .timeline-comment-actions 的最前面。
 * Discussions 的 ⋯ 菜单包在 .d-flex 行里，按钮要插进这一行，否则会单独占一行。
 */
const classicComment: Adapter = {
  find(root) {
    return Array.from(root.querySelectorAll('.timeline-comment, .review-comment')).flatMap((container) => {
      if (container.closest('.timeline-new-comment, #issuecomment-new')) {
        return [];
      }
      const actions = container.querySelector('.timeline-comment-actions');
      const anchor =
        actions?.querySelector(':scope > .d-flex > comment-actions-container') ?? actions?.firstElementChild;
      const body = firstMarkdownBody(container, '.comment-body.markdown-body:not(.js-preview-body)');
      return anchor && body ? [{ key: classicKey(container), container, anchor, body }] : [];
    });
  },
};

/**
 * 新版 PR 概览页的说明卡片：头部与正文是卡片的直接子元素，没有 issue-body 这类 testid。
 * 按结构识别：带 aria-labelledby 的 section → card → header/body，且正文里有渲染后的 Markdown。
 */
const reactDescription: Adapter = {
  find(root) {
    return Array.from(root.querySelectorAll('section[aria-labelledby]')).flatMap((section, index) => {
      const card = section.querySelector(':scope > [class*="card__"]');
      const header = card?.querySelector(':scope > [class*="header__"]');
      const body = card?.querySelector(':scope > [class*="body__"]')?.querySelector<HTMLElement>('.markdown-body');
      if (!card || !header || !body?.textContent?.trim()) {
        return [];
      }
      // 按钮放进右侧操作容器，和编辑历史按钮同一行；直接放在卡片头部会成为中间一项。
      const slot = header.querySelector('[class*="editMetadata"]') ?? header.lastElementChild;
      const anchor = slot?.firstElementChild ?? slot;
      return anchor ? [{ key: `description-card:${index}`, container: section, anchor, body }] : [];
    });
  },
};

/**
 * 新版 PR 概览页的评论、审查摘要与审查线程：头部带 data-testid="comment-header"，
 * 评论 id 在头部祖先上（article[id^=issuecomment-] 等），正文在头部容器的下一个兄弟里。
 * 旧版 React Issue 评论的正文是头部的兄弟而非头部容器的兄弟，会在这里落空，由 reactIssueComment 处理。
 */
const reactCommentHeader: Adapter = {
  find(root) {
    return Array.from(root.querySelectorAll('[data-testid="comment-header"]')).flatMap((header) => {
      const container = reactCommentContainer(header);
      const anchor = reactCommentAnchor(header);
      const body = container && anchor ? reactCommentBody(header, container) : null;
      if (!container || !anchor || !body?.textContent?.trim()) {
        return [];
      }
      return [{ key: reactCommentKey(container, header), container, anchor, body }];
    });
  },
};

const COMMENT_ID_PATTERN = /^(?:issuecomment|pullrequestreview|discussion_r|r)-?\d+$/;

function reactCommentContainer(element: Element): Element | null {
  for (let current: Element | null = element; current; current = current.parentElement) {
    if (COMMENT_ID_PATTERN.test(current.id)) {
      return current;
    }
  }
  return null;
}

/** 新版页面右上角是 ⋯ 菜单，旧版 React Issue 评论仍有 data-testid。 */
function reactCommentAnchor(header: Element): Element | null {
  return (
    header.querySelector('[data-testid="comment-header-hamburger"]') ??
    header.querySelector('[class*="ActionsButtonsContainer"] > button') ??
    header.querySelector('button:has(> svg.octicon-kebab-horizontal)')
  );
}

/**
 * 头部容器通常紧跟正文容器。审查摘要的正文里还嵌着回复，取属于本条评论的那份 Markdown，
 * 不把回复的正文算进来。
 */
function reactCommentBody(header: Element, container: Element): HTMLElement | null {
  const sibling = header.parentElement?.nextElementSibling;
  if (!sibling) {
    return null;
  }
  return (
    Array.from(sibling.querySelectorAll<HTMLElement>('.markdown-body')).find(
      (body) => reactCommentContainer(body) === container
    ) ?? null
  );
}

/** 同一条评论容器里可能有多条评论（审查摘要下的回复），用出现顺序补一个后缀。 */
function reactCommentKey(container: Element, header: Element): string {
  const headers = Array.from(container.querySelectorAll('[data-testid="comment-header"]'));
  const index = headers.indexOf(header);
  return index > 0 ? `${container.id}#${index}` : container.id;
}

const ADAPTERS = [reactIssueBody, reactIssueComment, classicComment, reactDescription, reactCommentHeader];

export function findCommentTargets(root: ParentNode = document): CommentTarget[] {
  const seen = new Set<Element>();
  return ADAPTERS.flatMap((adapter) => adapter.find(root)).filter(({ body }) => {
    if (seen.has(body)) {
      return false;
    }
    seen.add(body);
    return true;
  });
}

/** 经典版评论的锚点 id（issuecomment-1、discussion_r2、discussioncomment-3、gistcomment-4 …）；找不到时给元素分配一个一次性的 key。 */
function classicKey(container: Element): string {
  const anchored = container.closest(
    '[id^="issuecomment-"], [id^="pullrequest-"], [id^="discussion_r"], [id^="discussioncomment-"], [id^="gistcomment-"], [id^="issue-"]'
  );
  if (anchored) {
    return anchored.id;
  }
  const element = container as HTMLElement;
  element.dataset.gctKey ??= `gct-${Math.random().toString(36).slice(2)}`;
  return element.dataset.gctKey;
}

/** 取评论里最外层的正文：排除嵌套的 .markdown-body、引用的其它评论、编辑表单的预览和我们自己的译文块。 */
function firstMarkdownBody(container: Element, selector: string): HTMLElement | null {
  for (const candidate of Array.from(container.querySelectorAll<HTMLElement>(selector))) {
    if (candidate.closest(`.${TRANSLATION_CLASS}, .js-comment-update, form`)) {
      continue;
    }
    const outer = candidate.parentElement?.closest(selector);
    if (outer && container.contains(outer)) {
      continue;
    }
    return candidate;
  }
  return null;
}
