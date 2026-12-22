import { EXIT } from '../errors.js';
import { COMMANDS } from '../registry.js';
import { resolveRepoContext } from '../repo-context.js';
import { runCli } from '../run.js';
import { installedSkillPath } from '../skill-path.js';
import {
  applyBlock,
  BLOCK_END,
  BLOCK_FILE,
  BLOCK_START,
  findBlockRegion,
  renderAgentBlock,
  resolveBlockTarget,
} from './block.js';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';

const repoCwd = import.meta.dirname;

// The wizard must not find a synced checkout or a recorded endpoint here.
beforeAll(() => {
  const root = mkdtempSync(join(tmpdir(), 'bai-agent-init-env-'));
  process.env.BAI_AGENT_DATA_DIR = join(root, 'data');
  process.env.BAI_AGENT_CONFIG_DIR = join(root, 'config');
});

/** Trailing whitespace is not part of the contract; the text is. */
const normalise = (value: string): string =>
  value
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.replace(/\s+$/, ''))
    .join('\n')
    .trim();

async function invoke(argv: string[], cwd = repoCwd) {
  let stdout = '';
  let stderr = '';
  const exitCode = await runCli({
    argv,
    cwd,
    io: {
      stdout: (chunk) => {
        stdout += chunk;
      },
      stderr: (chunk) => {
        stderr += chunk;
      },
    },
  });
  return { exitCode, stdout, stderr };
}

/** A checkout shaped like the real one, so `init --write` resolves it. */
function fakeCheckout(blockFile: string): string {
  const root = mkdtempSync(join(tmpdir(), 'bai-agent-init-'));
  writeFileSync(
    join(root, 'package.json'),
    JSON.stringify({ name: 'backend.ai-webui', version: '0.0.0-test' }),
  );
  mkdirSync(join(root, 'data'), { recursive: true });
  writeFileSync(join(root, 'data/schema.graphql'), 'type Query { ok: Int }\n');
  mkdirSync(join(root, 'resources/i18n'), { recursive: true });
  mkdirSync(join(root, 'packages/backend.ai-webui-docs'), { recursive: true });
  mkdirSync(dirname(join(root, BLOCK_FILE)), { recursive: true });
  writeFileSync(join(root, BLOCK_FILE), blockFile);
  return root;
}

describe('init', () => {
  it('prints the markers and every registered command', async () => {
    const { exitCode, stdout } = await invoke(['init', '--features', 'agents']);
    expect(exitCode).toBe(EXIT.ok);
    expect(stdout).toContain(BLOCK_START);
    expect(stdout).toContain(BLOCK_END);
    for (const command of COMMANDS) {
      expect(stdout).toContain(command.name);
      expect(stdout).toContain(command.summary);
    }
  });

  it('is the setup wizard without --features: no TTY and no flags is a usage error', async () => {
    const bare = await invoke(
      ['init'],
      mkdtempSync(join(tmpdir(), 'bai-agent-bare-')),
    );
    expect(bare.exitCode).toBe(EXIT.usage);
    expect(bare.stderr).toContain('--endpoint');
    const withFeature = await invoke(['init', '--features', 'agents']);
    expect(withFeature.stderr).toBe('');
  });

  it('renders the standalone block for an installed skill', () => {
    const block = renderAgentBlock(COMMANDS, { mode: 'standalone' });
    expect(block).toContain('npm i -g backend.ai-agent-cli');
    expect(block).toContain(installedSkillPath());
    expect(block).not.toContain('pnpm run bai-agent');
    expect(block).not.toContain('.claude/rules/graphql-pagination.md');
    expect(normalise(renderAgentBlock(COMMANDS))).toBe(
      normalise(renderAgentBlock(COMMANDS, { mode: 'checkout' })),
    );
  });

  it('names the directory the skill was installed into, not a fixed ~/.claude', () => {
    const skillPath = '/opt/cfg/skills/bai-agent/SKILL.md';
    const block = renderAgentBlock(COMMANDS, { mode: 'standalone', skillPath });
    expect(block).toContain(skillPath);
    expect(block).toContain(
      '/opt/cfg/skills/bai-agent/references/query-cookbook.md',
    );
    expect(block).not.toContain(installedSkillPath());
  });

  it('states the preflight, link and session rules the skill relies on', () => {
    for (const mode of ['checkout', 'standalone'] as const) {
      const block = renderAgentBlock(COMMANDS, { mode });
      expect(block).toContain('doctor --json');
      expect(block).toContain('doctor --brief');
      expect(block).toContain("only when doctor's session check is `warn`");
      expect(block).not.toContain('Then `bai-agent whoami`');
      expect(block).toContain('Empty `data.links`');
      expect(block).toContain('pick the link by `id`');
      expect(block).toContain('print `data.links` too');
      expect(block).toContain('~/.config/backend.ai-agent/sessions');
      expect(block).toContain('never `cd` first');
      expect(block).toContain('no React source');
    }
  });

  it('rejects an unknown feature as a usage error', async () => {
    const { exitCode, stderr } = await invoke(['init', '--features', 'nope']);
    expect(exitCode).toBe(EXIT.usage);
    expect(stderr).toContain('Unknown feature');
  });

  it('carries the same block in the JSON envelope', async () => {
    const text = await invoke(['init', '--features', 'agents']);
    const json = await invoke(['init', '--features', 'agents', '--json']);
    const envelope = JSON.parse(json.stdout) as {
      type: string;
      data: { block: string; commandCount: number; markers: unknown };
    };
    expect(envelope.type).toBe('init');
    expect(envelope.data.commandCount).toBe(COMMANDS.length);
    expect(envelope.data.markers).toEqual({
      start: BLOCK_START,
      end: BLOCK_END,
    });
    expect(normalise(envelope.data.block)).toBe(normalise(text.stdout));
  });
});

describe(`the committed ${BLOCK_FILE} block`, () => {
  it('equals `init --features agents` output', () => {
    const repo = resolveRepoContext(repoCwd);
    const source = readFileSync(resolveBlockTarget(repo.repoRoot).path, 'utf8');
    const region = findBlockRegion(source);
    expect(
      region,
      `${BLOCK_FILE} has no ${BLOCK_START} … ${BLOCK_END} region. ` +
        'Run: pnpm run bai-agent init --features agents --write',
    ).toBeDefined();
    expect(
      normalise(region?.text ?? ''),
      `${BLOCK_FILE} is out of sync with the generator. ` +
        'Run: pnpm run bai-agent init --features agents --write',
    ).toBe(normalise(renderAgentBlock(COMMANDS)));
  });
});

describe('init --write', () => {
  it('inserts once, then leaves the file byte-identical', async () => {
    const root = fakeCheckout('# Project\n\nProse.\n');
    const path = join(root, BLOCK_FILE);

    const first = await invoke(
      ['init', '--features', 'agents', '--write', '--json'],
      root,
    );
    expect(first.exitCode).toBe(EXIT.ok);
    expect(
      (JSON.parse(first.stdout) as { data: { write: { outcome: string } } })
        .data.write.outcome,
    ).toBe('inserted');
    const afterFirst = readFileSync(path, 'utf8');
    expect(afterFirst).toContain(BLOCK_START);
    expect(afterFirst).toContain('Prose.');

    const second = await invoke(
      ['init', '--features', 'agents', '--write', '--json'],
      root,
    );
    expect(
      (JSON.parse(second.stdout) as { data: { write: { outcome: string } } })
        .data.write.outcome,
    ).toBe('unchanged');
    expect(readFileSync(path, 'utf8')).toBe(afterFirst);
  });

  it('replaces a stale region and keeps the prose around it', async () => {
    const root = fakeCheckout(
      `# Project\n\nbefore\n\n${BLOCK_START}\nstale\n${BLOCK_END}\n\nafter\n`,
    );
    const path = join(root, BLOCK_FILE);
    const { exitCode, stdout } = await invoke(
      ['init', '--features', 'agents', '--write', '--json'],
      root,
    );
    expect(exitCode).toBe(EXIT.ok);
    expect(
      (JSON.parse(stdout) as { data: { write: { outcome: string } } }).data
        .write.outcome,
    ).toBe('updated');
    const content = readFileSync(path, 'utf8');
    expect(content).not.toContain('stale');
    expect(content).toContain('before');
    expect(content).toContain('after');
    expect(normalise(findBlockRegion(content)?.text ?? '')).toBe(
      normalise(renderAgentBlock(COMMANDS)),
    );
  });

  it('is idempotent as a pure transform', () => {
    const block = renderAgentBlock(COMMANDS);
    const once = applyBlock('# Project\n\nProse.\n', block);
    const twice = applyBlock(once.content, block);
    expect(twice.content).toBe(once.content);
    expect(twice.changed).toBe(false);
  });
});

describe('init --features agents --write outside a checkout', () => {
  it('refuses the synced data checkout, which has no block file', async () => {
    const synced = join(process.env.BAI_AGENT_DATA_DIR!, 'checkout');
    mkdirSync(join(synced, 'data'), { recursive: true });
    writeFileSync(
      join(synced, 'package.json'),
      JSON.stringify({ name: 'backend.ai-webui', version: '0.0.0-synced' }),
    );
    writeFileSync(join(synced, 'data/schema.graphql'), '');
    mkdirSync(join(synced, 'resources/i18n'), { recursive: true });
    mkdirSync(join(synced, 'packages/backend.ai-webui-docs'), {
      recursive: true,
    });
    const { exitCode, stderr } = await invoke(
      ['init', '--features', 'agents', '--write'],
      mkdtempSync(join(tmpdir(), 'bai-agent-nowhere-')),
    );
    expect(exitCode).toBe(EXIT.usage);
    expect(stderr).toContain('synced data checkout');
    rmSync(synced, { recursive: true, force: true });
  });

  it('renders the write record with its markers under --detail', async () => {
    const root = fakeCheckout('# Project\n');
    const { stdout } = await invoke(
      ['init', '--features', 'agents', '--write', '--detail'],
      root,
    );
    expect(stdout).toContain('outcome:');
    expect(stdout).toContain(BLOCK_START);
    expect(stdout).toContain(BLOCK_END);
  });
});

describe('findBlockRegion', () => {
  it('ignores a marker quoted inside prose', () => {
    const source = [
      '# Doc',
      '',
      'The generated region sits between `' + BLOCK_START + '` and',
      '`' + BLOCK_END + '`; do not hand-edit it.',
      '',
      BLOCK_START,
      'real',
      BLOCK_END,
      '',
    ].join('\n');
    const region = findBlockRegion(source);
    expect(region?.text).toBe(`${BLOCK_START}\nreal\n${BLOCK_END}`);
  });

  it('finds the block in a CRLF document', () => {
    const source = `# Doc\r\n\r\n${BLOCK_START}\r\nreal\r\n${BLOCK_END}\r\n`;
    const region = findBlockRegion(source);
    expect(region?.text).toBe(`${BLOCK_START}\r\nreal\r\n${BLOCK_END}`);
    const { anchor, content } = applyBlock(source, 'BLOCK');
    expect(anchor).toBe('markers');
    expect(content.match(/BLOCK/g)).toHaveLength(1);
    expect(content).not.toContain(BLOCK_START);
  });

  it('finds nothing when both markers are only quoted inline', () => {
    expect(
      findBlockRegion(`prose \`${BLOCK_START}\` and \`${BLOCK_END}\` prose`),
    ).toBeUndefined();
  });
});

describe('applyBlock without a marked region', () => {
  it('appends after the prose', () => {
    const { content, anchor } = applyBlock('# Project\n\nProse.\n', 'BLOCK');
    expect(anchor).toBe('append');
    expect(content).toBe('# Project\n\nProse.\n\nBLOCK\n');
  });

  it('writes only the block into an empty document', () => {
    expect(applyBlock('', 'BLOCK').content).toBe('BLOCK\n');
  });
});

describe('resolveBlockTarget', () => {
  it('names the block file inside the checkout', () => {
    const root = fakeCheckout('# Project\n');
    expect(resolveBlockTarget(root)).toEqual({ path: join(root, BLOCK_FILE) });
  });

  it('refuses a block file that is a symlink', () => {
    const root = fakeCheckout('# Project\n');
    const outside = mkdtempSync(join(tmpdir(), 'bai-agent-outside-'));
    writeFileSync(join(outside, 'victim.md'), '# Elsewhere\n');
    rmSync(join(root, BLOCK_FILE));
    symlinkSync(join(outside, 'victim.md'), join(root, BLOCK_FILE));
    expect(() => resolveBlockTarget(root)).toThrow(/symlink/);
  });
});
