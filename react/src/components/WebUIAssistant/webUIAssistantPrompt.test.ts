/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  linkManualReferences,
  buildAssistantSystemPrompt,
  buildToolSystemPrompt,
  mergeExcerpts,
  parseManualTarget,
  tidyReferenceLinks,
} from './webUIAssistantPrompt';

const base = 'https://webui.docs.backend.ai/next/en/';

describe('buildAssistantSystemPrompt', () => {
  it('appends the current page and numbered excerpts with their URLs', () => {
    const prompt = buildAssistantSystemPrompt({
      basePrompt: 'You are the assistant.',
      page: {
        path: '/project/default/session',
        manualURL: `${base}session_page.html`,
      },
      excerpts: [
        {
          page: 'session_page',
          pageTitle: 'Sessions',
          heading: 'Session list',
          anchor: 'session-list',
          text: 'The list shows every session.',
        },
      ],
      manualBaseURL: base,
    });
    expect(prompt).toContain('You are the assistant.');
    expect(prompt).toContain('WebUI path: /project/default/session');
    expect(prompt).toContain('### [1] Sessions › Session list');
    expect(prompt).toContain(`URL: ${base}session_page.html#session-list`);
    expect(prompt).toContain('The list shows every session.');
  });

  it('says so when nothing matched', () => {
    const prompt = buildAssistantSystemPrompt({
      basePrompt: 'p',
      excerpts: [],
      manualBaseURL: base,
    });
    expect(prompt).toContain('No manual section matched this question.');
    expect(prompt).not.toContain('Current page');
  });

  it('does not call an unloaded manual a miss', () => {
    const prompt = buildAssistantSystemPrompt({
      basePrompt: 'p',
      excerpts: null,
      manualBaseURL: base,
    });
    expect(prompt).toContain('The manual is not available right now.');
    expect(prompt).not.toContain('No manual section matched');
  });

  it('gives a fixed manual address to link instead of excerpts', () => {
    const fixed = 'https://intra.example.com/manual.pdf';
    const prompt = buildAssistantSystemPrompt({
      basePrompt: 'p',
      page: { path: '/data', manualURL: fixed, isManualFixed: true },
      excerpts: null,
      manualBaseURL: '',
    });
    expect(prompt).toContain(`Manual: ${fixed} (`);
    expect(prompt).not.toContain('Manual page:');
    expect(prompt).toContain(
      'This installation provides no searchable manual.',
    );
    expect(prompt).not.toContain('not available right now');
  });

  it('truncates long excerpts', () => {
    const prompt = buildAssistantSystemPrompt({
      basePrompt: 'p',
      excerpts: [
        { page: 'a', pageTitle: 'A', heading: 'H', text: 'x'.repeat(5000) },
      ],
      manualBaseURL: base,
    });
    expect(prompt).toContain(`${'x'.repeat(1800)}…`);
    expect(prompt).not.toContain('x'.repeat(1801));
  });
});

describe('parseManualTarget', () => {
  it('reads the page and anchor from a manual URL', () => {
    expect(parseManualTarget(`${base}vfolder.html#create-folder`)).toEqual({
      page: 'vfolder',
      anchor: 'create-folder',
    });
    expect(parseManualTarget(`${base}vfolder.html`)).toEqual({
      page: 'vfolder',
      anchor: undefined,
    });
    expect(parseManualTarget(base)).toBeNull();
  });
});

describe('linkManualReferences', () => {
  const references = [
    { title: 'Sessions › Start', url: 'https://docs/ko/session.html#start' },
    { title: 'Folders › Share', url: 'https://docs/ko/vfolder.html' },
  ];

  it('links [n] lines a small model writes without a URL', () => {
    expect(
      linkManualReferences(
        'Steps.\n\nReferences:\n\n- [1] 연산 세션 › 자원 할당\n[2]',
        references,
      ),
    ).toBe(
      'Steps.\n\nReferences:\n\n- [연산 세션 › 자원 할당](https://docs/ko/session.html#start)\n[Folders › Share](https://docs/ko/vfolder.html)',
    );
  });

  it('leaves real links, unknown numbers and inline mentions alone', () => {
    const text =
      '- [1] [Start](https://docs/ko/session.html)\n- [7] Nowhere\nSee [1](x) and step [2] above.';
    expect(linkManualReferences(text, references)).toBe(text);
    expect(linkManualReferences('[1] A', [])).toBe('[1] A');
  });

  it('keeps trailing punctuation out of the link text', () => {
    expect(linkManualReferences('- [2] Share folders.', references)).toBe(
      '- [Share folders](https://docs/ko/vfolder.html)',
    );
  });
});

describe('tidyReferenceLinks', () => {
  const a = '[Share storage folders](https://docs/en/vfolder.html#share)';
  const b = '[Adjust permission](https://docs/en/vfolder.html#permission)';

  it('puts each link of a links-only line on its own line, without punctuation', () => {
    expect(tidyReferenceLinks(`References: ${a}. ${b}.`)).toBe(
      `References:  \n${a}  \n${b}`,
    );
    expect(tidyReferenceLinks(`  ${a}. ${b}.`)).toBe(`  ${a}  \n  ${b}`);
    expect(tidyReferenceLinks(`${a}\n- ${b}\n${a}`)).toBe(`${a}\n- ${b}\n${a}`);
    expect(tidyReferenceLinks(`${a} . ${b}`)).toBe(`${a}  \n${b}`);
    expect(tidyReferenceLinks(`${a}.\n${b}.`)).toBe(`${a}  \n${b}`);
    expect(tidyReferenceLinks(`- ${a},\n- ${b};`)).toBe(`- ${a}\n- ${b}`);
    expect(tidyReferenceLinks(`- ${a}, ${b}`)).toBe(`- ${a}\n- ${b}`);
    expect(tidyReferenceLinks('[Docs](https://x/a_(b)).')).toBe(
      '[Docs](https://x/a_(b))',
    );
  });

  it('removes a punctuation-only line next to a link line', () => {
    expect(tidyReferenceLinks(`${a}\n.\n${b}`)).toBe(`${a}  \n${b}`);
    expect(tidyReferenceLinks('Wait\n...\nmore')).toBe('Wait\n...\nmore');
  });

  it('leaves prose and code alone', () => {
    const prose = `Open ${a}, ${b} or the list.\n1. Click ${a}.\nDone.`;
    expect(tidyReferenceLinks(prose)).toBe(prose);
    const code = '```\n.\n' + a + '.\n~~~\n' + b + '.\n```';
    expect(tidyReferenceLinks(code)).toBe(code);
    expect(tidyReferenceLinks(`    ${a}.`)).toBe(`    ${a}.`);
  });

  it('answers quickly on a long line that is not a link line', () => {
    const line = Array.from({ length: 30 }, () => a).join('   ') + ' x';
    const started = performance.now();
    expect(tidyReferenceLinks(line)).toBe(line);
    expect(performance.now() - started).toBeLessThan(200);
  });
});

describe('mergeExcerpts', () => {
  const section = (heading: string) => ({
    page: 'vfolder',
    pageTitle: 'Data',
    heading,
    text: heading,
  });
  const hits = ['a', 'b', 'c', 'd', 'e'].map(section);
  const current = section('current');

  it('puts the current page section in the last place unless it is already a hit', () => {
    expect(mergeExcerpts(hits, current)).toEqual([
      ...hits.slice(0, 4),
      current,
    ]);
    expect(mergeExcerpts(hits, hits[1])).toBe(hits);
    expect(mergeExcerpts([], undefined)).toEqual([]);
  });

  it('keeps the current page section when the searched pages were unreadable', () => {
    expect(mergeExcerpts(null, current)).toEqual([current]);
    expect(mergeExcerpts(null, undefined)).toBeNull();
  });
});

describe('manual excerpt states in the prompt', () => {
  const current = {
    page: 'vfolder',
    pageTitle: 'Data',
    heading: 'Share a folder',
    text: 'Press Share.',
  };
  const build = (
    hits: Parameters<typeof mergeExcerpts>[0],
    pageSection: typeof current | undefined,
  ) =>
    buildAssistantSystemPrompt({
      basePrompt: 'Base.',
      excerpts: mergeExcerpts(hits, pageSection),
      isSearchUnreadable: hits === null,
      manualBaseURL: base,
    });

  it('shows the excerpts without a note when the search could read its pages', () => {
    const prompt = build([current], undefined);
    expect(prompt).toContain('### [1] Data › Share a folder');
    expect(prompt).not.toContain('could be read');
    expect(prompt).not.toContain('not available');
  });

  it('keeps the current page section and says the rest could not be read', () => {
    const prompt = build(null, current);
    expect(prompt).toContain('### [1] Data › Share a folder');
    expect(prompt).toContain(
      '(Only the current page could be read; the rest of the manual is not available right now. Do not claim the manual lacks the topic.)',
    );
  });

  it('says the manual is not available when nothing could be read', () => {
    const prompt = build(null, undefined);
    expect(prompt).toContain('The manual is not available right now.');
    expect(prompt).not.toContain('### [1]');
  });
});

describe('buildToolSystemPrompt', () => {
  it('names the manual page of the route', () => {
    expect(
      buildToolSystemPrompt('p', {
        path: '/data',
        manualURL: `${base}vfolder.html`,
      }),
    ).toContain(`Manual page: ${base}vfolder.html`);
  });

  it('names a fixed manual address as one that cannot be searched', () => {
    const prompt = buildToolSystemPrompt('p', {
      path: '/data',
      manualURL: 'https://intra.example.com/manual.pdf',
      isManualFixed: true,
    });
    expect(prompt).toContain(
      'Manual: https://intra.example.com/manual.pdf (the user manual of this installation; it cannot be searched',
    );
  });
});
