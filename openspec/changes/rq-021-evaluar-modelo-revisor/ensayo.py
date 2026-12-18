#!/usr/bin/env python3
"""RQ-021: run /revisar-cambio instructions with each Claude model on real, already reviewed changes."""
import json, os, subprocess, sys, tempfile, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parent / 'ia_dev'
MODELS = {'haiku': 'claude-haiku-5-5', 'sonnet': 'claude-sonnet-5-5', 'opus': 'claude-opus-5-5'}
# case: (base, head) as reviewed the first time, before any fix
CASES = {'rq-002': ('722dbd7', '9bb9097'), 'rq-007': ('00c5a88', '9c8c3b0')}
ALLOWED = ['Read', 'Glob', 'Grep', 'WebFetch', 'WebSearch'] + [f'Bash({c}:*)' for c in (
    'git diff', 'git log', 'git show', 'git status', 'git ls-files', 'ls', 'wc', 'node --test', 'npm test',
    'npm run check', 'npm run typecheck', 'npm run lint', 'npm view', 'npm audit')]

def sh(cmd, cwd, **kw):
    return subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, **kw)

def prepare(case):
    """Clone with only the history up to the reviewed head: no later fixes, no remote."""
    base, head = CASES[case]
    work = Path(tempfile.mkdtemp(prefix=f'rev-{case}-'))
    full = {r: sh(['git', 'rev-parse', r], REPO, check=True).stdout.strip() for r in (base, head)}
    sh(['git', 'init', '-q', '-b', 'main'], work, check=True)
    sh(['git', 'fetch', '-q', '--no-tags', str(REPO), full[head]], work, check=True)
    sh(['git', 'update-ref', 'refs/heads/main', full[base]], work, check=True)
    sh(['git', 'checkout', '-q', '-b', 'feat/change', full[head]], work, check=True)
    (work / '.git' / 'FETCH_HEAD').unlink(missing_ok=True)
    sh(['npm', 'ci', '--silent', '--ignore-scripts'], work, check=True)
    return work

def prompt():
    text = (REPO / 'skills' / 'revisar-cambio' / 'SKILL.md').read_text()
    body = text.split('\n---\n', 1)[1]  # drops the frontmatter, including `model: opus`
    return ('Sigue estas instrucciones para revisar `main...HEAD` de este repositorio.\n' + body +
            '\n\nEsta corrida es sin interacción: no escribas archivos ni uses subagentes. '
            'Tu respuesta final es el contenido completo que iría en review.md.')

def review(job):
    case, name = job
    work = prepare(case)
    env = {k: v for k, v in os.environ.items()
           if k not in ('CLAUDECODE', 'CLAUDE_EFFORT') and not k.startswith('CLAUDE_CODE_')}
    start = time.time()
    out = sh(['claude', '-p', prompt(), '--model', MODELS[name], '--output-format', 'json',
              '--setting-sources', 'user,project', '--strict-mcp-config', '--disable-slash-commands',
              '--no-session-persistence', '--tools', 'Read,Glob,Grep,Bash,WebFetch,WebSearch', '--allowedTools', *ALLOWED,
              '--add-dir', str(Path.home() / '.claude' / 'standards'), '--max-budget-usd', '3'],
             work, env=env, timeout=1800, stdin=subprocess.DEVNULL)
    r = json.loads(out.stdout or '{}')
    row = {'case': case, 'model': name, 'used': r.get('modelUsage'), 'cost_usd': r.get('total_cost_usd'),
           'turns': r.get('num_turns'), 'seconds': round(time.time() - start), 'is_error': r.get('is_error', True),
           'subtype': r.get('subtype'), 'denials': r.get('permission_denials'),
           'reply': r.get('result') or out.stderr[-500:], 'work': str(work)}
    with open(ROOT / 'results' / 'reviewer-model.jsonl', 'a') as f:
        f.write(json.dumps(row, ensure_ascii=False) + '\n')
    print(case, name, row['subtype'], row['cost_usd'], row['seconds'], flush=True)

if __name__ == '__main__':
    if sys.argv[1:] == ['check']:
        for case in CASES:
            work = prepare(case)
            print(case, work, sh(['git', 'diff', '--shortstat', 'main...HEAD'], work).stdout.strip())
            print(sh(['git', 'for-each-ref'], work).stdout)
            print(sh(['find', '.', '-name', 'review.md', '-newer', 'package.json', '-not', '-path', './node_modules/*'], work).stdout)
            print(sh(['git', 'diff', '--name-only', 'main...HEAD'], work).stdout)
    else:
        with ThreadPoolExecutor(max_workers=3) as pool:
            list(pool.map(review, [(c, m) for c in CASES for m in MODELS]))
