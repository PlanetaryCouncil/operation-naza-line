"""Save a local, labelled snapshot without building the game or changing Git."""
from datetime import datetime
from pathlib import Path
import sys
from zipfile import ZipFile, ZIP_DEFLATED


def checkpoint(note):
    root = Path(__file__).resolve().parent
    folder = root / '.checkpoints'
    folder.mkdir(exist_ok=True)
    path = folder / (datetime.now().strftime('%Y%m%d-%H%M%S-%f') + '.zip')
    draft = path.with_suffix('.partial')
    with ZipFile(draft, 'x', compression=ZIP_DEFLATED) as archive:
        archive.writestr('RESUME.txt', note + '\n')
        for item in ('src', 'tests', 'AGENTS.md', 'HANDOVER.md', 'build.py',
                     'check.py', 'play.py', 'checkpoint.py', '.gitignore', 'naza.html'):
            target = root / item
            for file in sorted(target.rglob('*')) if target.is_dir() else [target]:
                if file.is_file() and '__pycache__' not in file.parts:
                    archive.write(file, file.relative_to(root))
    with ZipFile(draft) as archive:
        if archive.testzip() is not None:
            raise ValueError('Checkpoint failed verification')
    draft.rename(path)
    return path


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit('Usage: python3 checkpoint.py "Area changed, tests run, next step"')
    print(checkpoint(' '.join(sys.argv[1:])))
