// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import { findCommentTargets } from './adapters';

// 精简自 github.com/anthropics/claude-code/issues/16345（React 版）与 pull/99540（经典版）的真实结构。
const REACT_ISSUE = `
<div data-testid="issue-viewer-issue-container">
  <div data-testid="issue-body">
    <div class="actionsSection__QKxX29"><button id="issue-menu"><svg class="octicon octicon-kebab-horizontal"></svg></button></div>
    <div data-testid="issue-body-viewer">
      <div data-testid="markdown-body" id="issue-md">
        <div class="markdown-body NewMarkdownViewer-module__safe-html-box__ZT1eD"><p>Issue body</p></div>
      </div>
    </div>
  </div>
  <div data-testid="comment-viewer-outer-box-IC_1">
    <div data-testid="comment-header">
      <div data-testid="comment-header-right-side-items">
        <div class="ActivityHeader-module__BadgesContainer__iimDP">
          <button data-testid="comment-header-hamburger" id="comment-menu"></button>
        </div>
      </div>
    </div>
    <div data-testid="markdown-body" id="comment-md"><p>Comment</p></div>
  </div>
</div>`;

const CLASSIC_PR = `
<div id="issuecomment-42"><div class="timeline-comment">
  <div class="timeline-comment-header">
    <div class="timeline-comment-actions"><details id="pr-menu"></details></div>
  </div>
  <task-lists><div class="comment-body markdown-body js-comment-body" id="pr-md"><p>PR body</p></div></task-lists>
  <form class="js-comment-update"><div class="comment-body markdown-body js-preview-body"></div></form>
</div></div>
<div class="timeline-comment-wrapper timeline-new-comment" id="issuecomment-new">
  <div class="timeline-comment">
    <div class="timeline-comment-actions"><button></button></div>
    <div class="comment-body markdown-body js-preview-body"></div>
  </div>
</div>`;

// 精简自 github.com/orgs/community/discussions/164302：首楼没有锚点 id，顶层评论与回复各自带 discussioncomment- id。
const DISCUSSION = `
<div class="timeline-comment">
  <div class="timeline-comment-actions">
    <div class="d-flex"><comment-actions-container id="op-menu"></comment-actions-container></div>
  </div>
  <table><tbody><tr><td class="comment-body markdown-body js-comment-body" id="op-md"><p>Question</p></td></tr></tbody></table>
</div>
<div id="discussioncomment-1">
  <div class="timeline-comment">
    <div class="timeline-comment-actions">
      <div class="d-flex"><comment-actions-container id="answer-menu"></comment-actions-container></div>
    </div>
    <table><tbody><tr><td class="comment-body markdown-body js-comment-body" id="answer-md"><p>Answer</p></td></tr></tbody></table>
  </div>
  <div id="discussioncomment-2"><div class="review-comment">
    <div class="timeline-comment-actions">
      <div class="d-flex"><comment-actions-container id="reply-menu"></comment-actions-container></div>
    </div>
    <table><tbody><tr><td class="comment-body markdown-body js-comment-body" id="reply-md"><p>Reply</p></td></tr></tbody></table>
  </div></div>
</div>`;

// 精简自 gist.github.com/qoomon/5dfcdf8eec66a051ecd85625518cfd13：锚点 id 直接挂在 .timeline-comment 上。
const GIST = `
<div class="TimelineItem js-comment-container">
  <div id="gistcomment-1" class="timeline-comment-group js-comment timeline-comment">
    <div class="timeline-comment-header">
      <div class="timeline-comment-actions"><details id="gist-menu"></details></div>
    </div>
    <div class="edit-comment-hide">
      <task-lists><div class="comment-body markdown-body js-comment-body" id="gist-md"><p>Gist comment</p></div></task-lists>
    </div>
  </div>
</div>`;

// 精简自新版 PR 概览页（/pull/16577）：说明卡片、Issue 评论、审查摘要、审查线程，
// 以及 Files changed 页的审查线程（id 不带 discussion_ 前缀）。正文都不再带 markdown-body 的 testid。
const NEW_PR = `
<section aria-labelledby="pr-description-title">
  <div class="card__abc">
    <h2 id="pr-description-title" class="sr-only">Description</h2>
    <div class="header__abc">
      <div class="identity__abc"><span class="actorLogin__abc">author</span></div>
      <div class="editMetadata__abc"><button id="desc-history"></button></div>
    </div>
    <div class="body__abc">
      <div class="markdown-body"><p>PR description</p></div>
    </div>
  </div>
</section>
<article id="issuecomment-1" class="container__abc">
  <div class="header__abc">
    <div data-testid="comment-header">
      <div data-testid="comment-header-right-side-items">
        <div class="ActionsButtonsContainer__abc"><button id="comment-menu"></button></div>
      </div>
    </div>
  </div>
  <div class="body__abc"><div class="markdown-body"><p>Issue comment</p></div></div>
</article>
<article id="pullrequestreview-2" class="container__abc">
  <div class="header__abc">
    <div data-testid="comment-header">
      <div data-testid="comment-header-right-side-items">
        <div class="ActionsButtonsContainer__abc"><button id="review-menu"></button></div>
      </div>
    </div>
  </div>
  <div class="body__abc">
    <div class="markdown-body"><p>Review summary</p></div>
    <article class="container__abc">
      <div class="header__abc">
        <div data-testid="comment-header">
          <div data-testid="comment-header-right-side-items">
            <div class="ActionsButtonsContainer__abc"><button id="review-reply-menu"></button></div>
          </div>
        </div>
      </div>
      <div class="body__abc"><div class="markdown-body"><p>Review reply</p></div></div>
    </article>
  </div>
</article>
<div id="discussion_r3" class="ReviewThreadContainer__abc">
  <div class="ReviewThreadInnerContainer__abc">
    <div data-testid="comment-header">
      <div data-testid="comment-header-right-side-items">
        <div class="ActionsButtonsContainer__abc"><button id="thread-menu"></button></div>
      </div>
    </div>
  </div>
  <div class="ReviewThreadWrapper__abc">
    <div class="BodyHTMLContainer__abc"><div class="markdown-body"><p>Thread comment</p></div></div>
  </div>
</div>
<div id="r4" class="ReviewThreadContainer__abc">
  <div class="ReviewThreadInnerContainer__abc">
    <div data-testid="comment-header">
      <div data-testid="comment-header-right-side-items">
        <div class="ActionsButtonsContainer__abc"><button id="files-menu"></button></div>
      </div>
    </div>
  </div>
  <div class="ReviewThreadWrapper__abc">
    <div class="BodyHTMLContainer__abc"><div class="markdown-body"><p>Files comment</p></div></div>
  </div>
</div>`;

describe('findCommentTargets', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('finds the React issue body and comments with the outermost markdown body', () => {
    document.body.innerHTML = REACT_ISSUE;
    const targets = findCommentTargets(document);
    expect(targets.map(({ key, anchor, body }) => [key, anchor.id, body.id])).toEqual([
      ['issue-body', 'issue-menu', 'issue-md'],
      ['comment-viewer-outer-box-IC_1', 'comment-menu', 'comment-md'],
    ]);
  });

  it('finds classic PR comments and skips edit previews and the new comment box', () => {
    document.body.innerHTML = CLASSIC_PR;
    const targets = findCommentTargets(document);
    expect(targets.map(({ key, anchor, body }) => [key, anchor.id, body.id])).toEqual([
      ['issuecomment-42', 'pr-menu', 'pr-md'],
    ]);
  });

  it('finds discussion posts and replies and anchors the button beside the options menu', () => {
    document.body.innerHTML = DISCUSSION;
    const targets = findCommentTargets(document);
    expect(targets.map(({ anchor, body }) => [anchor.id, body.id])).toEqual([
      ['op-menu', 'op-md'],
      ['answer-menu', 'answer-md'],
      ['reply-menu', 'reply-md'],
    ]);
    expect(targets.slice(1).map(({ key }) => key)).toEqual(['discussioncomment-1', 'discussioncomment-2']);
  });

  it('finds gist comments and keys them by their gistcomment- id', () => {
    document.body.innerHTML = GIST;
    const targets = findCommentTargets(document);
    expect(targets.map(({ key, anchor, body }) => [key, anchor.id, body.id])).toEqual([
      ['gistcomment-1', 'gist-menu', 'gist-md'],
    ]);
  });

  it('finds the new PR overview description, comments, reviews and review threads', () => {
    document.body.innerHTML = NEW_PR;
    const targets = findCommentTargets(document);
    expect(targets.map(({ key, anchor, body }) => [key, anchor.id, body.textContent?.trim()])).toEqual([
      ['description-card:0', 'desc-history', 'PR description'],
      ['issuecomment-1', 'comment-menu', 'Issue comment'],
      ['pullrequestreview-2', 'review-menu', 'Review summary'],
      ['pullrequestreview-2#1', 'review-reply-menu', 'Review reply'],
      ['discussion_r3', 'thread-menu', 'Thread comment'],
      ['r4', 'files-menu', 'Files comment'],
    ]);
  });

  it('ignores markdown inside an existing translation panel', () => {
    document.body.innerHTML = REACT_ISSUE;
    const comment = document.querySelector('#comment-md')!;
    const panel = document.createElement('section');
    panel.className = 'gct-translation';
    panel.innerHTML = '<div data-testid="markdown-body" id="clone"></div>';
    comment.before(panel);
    expect(findCommentTargets(document).map(({ body }) => body.id)).toEqual(['issue-md', 'comment-md']);
  });
});
