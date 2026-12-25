import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

vi.mock('vscode', () => ({}));

import { GitChurnAnalyzer } from '../src/analyzer/gitChurn';
import { getWorktreeChanges } from '../src/analyzer/scopeFilter';
import { AuspexGitContentProvider } from '../src/utils/gitDiff';

// The other tests mock simple-git. These run the real library against a real
// repository, so that an update that breaks Auspex does not go unnoticed.
describe('Git access with the real simple-git', () => {
  let repo: string;

  const git = (...args: string[]) =>
    execFileSync('git', ['-c', 'user.name=Ada', '-c', 'user.email=ada@example.com', ...args], {
      cwd: repo,
      encoding: 'utf8',
    }).trim();

  const showAt = (ref: string, file: string) =>
    new AuspexGitContentProvider().provideTextDocumentContent({
      path: `/${file}`,
      query: `ref=${encodeURIComponent(ref)}&ws=${encodeURIComponent(repo)}`,
    } as any);

  beforeAll(() => {
    repo = fs.mkdtempSync(path.join(os.tmpdir(), 'auspex-git-'));
    git('init', '-q');
    fs.writeFileSync(path.join(repo, 'a.ts'), 'one\n');
    git('add', '.');
    git('commit', '-q', '--no-gpg-sign', '-m', 'Add a');
    fs.writeFileSync(path.join(repo, 'a.ts'), 'one\ntwo\n');
    git('commit', '-q', '--no-gpg-sign', '-am', 'fix: extend a');
    // Left uncommitted
    fs.writeFileSync(path.join(repo, 'a.ts'), 'one\ntwo\nthree\n');
    fs.writeFileSync(path.join(repo, 'new.ts'), 'x\n');
  });

  afterAll(() => {
    fs.rmSync(repo, { recursive: true, force: true });
  });

  it('reads the commit history', async () => {
    const stats = await new GitChurnAnalyzer().analyze(repo);
    const stat = stats.get('a.ts');
    expect(stat?.commits?.map((c) => c.message)).toEqual(['fix: extend a', 'Add a']);
  });

  it('reads uncommitted changes', async () => {
    const changes = await getWorktreeChanges(repo);
    expect(changes).toContainEqual(
      expect.objectContaining({ filePath: 'a.ts', status: 'modified', linesAdded: 1 })
    );
    expect(changes).toContainEqual(
      expect.objectContaining({ filePath: 'new.ts', status: 'untracked' })
    );
  });

  it('reads a file at a commit', async () => {
    expect(await showAt(git('rev-parse', 'HEAD~1'), 'a.ts')).toBe('one\n');
  });
});
