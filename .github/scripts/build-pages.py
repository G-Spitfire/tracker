"""Build the existing static URL layout from tracked source files only."""

import argparse
import shutil
import subprocess
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
RITM_ENTRY_FILES = frozenset({
    'ritm-v0.1.html', 'ritm.webmanifest', 'ritm-sw.js', 'ritm-version.json',
    'ritm-design.css', 'ritm-icons.js', 'ritm-icon.svg', 'ritm-icon-180.png',
    'ritm-icon-192.png', 'ritm-icon-512.png', 'ritm-icon-maskable-512.png',
})
APP_DIRS = {'moya-kapa', 'ritm', 'school-simple', 'school-sync', 'wordscene2', 'календарь', 'orbita-english', 'moroz-bomber'}


def build(output: Path) -> None:
    output = output.resolve()
    if output.exists():
        raise SystemExit(f'Output already exists: {output}; use a fresh path')
    tracked = subprocess.check_output(['git', 'ls-files', '-z'], cwd=ROOT).decode().split('\0')
    mapping = {}
    for name in filter(None, tracked):
        src = Path(name)
        if src.parts[0] == 'ritm' and len(src.parts) == 3 and src.parts[1] == 'compat' and src.name in RITM_ENTRY_FILES:
            dest = Path(src.name)
        elif src.parts[0] in APP_DIRS or name in RITM_ENTRY_FILES or name in {'index.html', '.nojekyll', 'README.md'}:
            dest = src
        else:
            continue
        if dest in mapping:
            raise SystemExit(f'Duplicate published URL: {dest}')
        if not (ROOT / src).is_file() or (ROOT / src).is_symlink():
            raise SystemExit(f'Not a regular source file: {src}')
        mapping[dest] = src
    required = RITM_ENTRY_FILES | {'index.html', 'ritm/app.js', 'ritm/styles.css', 'moya-kapa/index.html', 'school-simple/index.html', 'wordscene2/index.html', 'календарь/index.html', 'orbita-english/index.html', 'orbita-english/sw.js', 'orbita-english/drills.js', 'orbita-english/manifest.webmanifest', 'moroz-bomber/index.html'}
    missing = required - {p.as_posix() for p in mapping}
    if missing:
        raise SystemExit(f'Missing published paths: {sorted(missing)}')
    for dest, src in mapping.items():
        target = output / dest
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ROOT / src, target)
    print(f'Published {len(mapping)} files to {output}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    build(parser.parse_args().output)
