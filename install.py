#!/usr/bin/env python3
"""Install a standalone copy of Stage. Existing destinations are never replaced."""
import argparse
import os
from pathlib import Path
import shutil
import sys

NAME = 'stage-3d-presentations'
SOURCE = Path(__file__).resolve().parent / 'skills' / NAME
PATHS = {'shared': '.agents/skills', 'codex': '.agents/skills',
         'antigravity': '.agents/skills', 'gemini': '.agents/skills',
         'claude': '.claude/skills', 'opencode': '.opencode/skills',
         'openclaw': 'skills', 'hermes': '.hermes/skills'}

def install():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--for', dest='agent', choices=PATHS, default='shared')
    targets = p.add_mutually_exclusive_group()
    targets.add_argument('--project', type=Path, help='Project or workspace root. Defaults to the current directory, or your home for Hermes.')
    targets.add_argument('--dest', type=Path, help='Custom parent skills directory. The skill name is appended.')
    p.add_argument('--dry-run', action='store_true')
    args = p.parse_args()
    base = args.project or (Path.home() if args.agent == 'hermes' else Path.cwd())
    folder = args.dest or base / PATHS[args.agent]
    target = folder.expanduser().resolve() / NAME
    if os.path.lexists(target):
        p.error(f'Already exists: {target}. Back up your changes and move the old copy first.')
    if SOURCE == target or SOURCE in target.parents:
        p.error('Choose a destination outside the source skill.')
    if not (SOURCE / 'SKILL.md').is_file():
        p.error('Missing source. Run this from a complete release checkout.')
    if any(f.is_symlink() for f in SOURCE.rglob('*')):
        p.error('Unexpected symbolic link in source. Check the release.')
    if not args.dry_run:
        shutil.copytree(SOURCE, target, ignore=shutil.ignore_patterns('.git', '__pycache__', '*.pyc', '.DS_Store'))
    print(('Would install to ' if args.dry_run else 'Installed in ') + str(target))

if __name__ == '__main__':
    try:
        install()
    except OSError as err:
        sys.exit(str(err))
