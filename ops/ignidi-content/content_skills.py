"""Install four pinned editorial skills through Hermes Skills Hub; no content/API handoff."""
import argparse
from contextlib import contextmanager
import getpass
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import subprocess
import sys

STUDIO = Path(__file__).resolve().parent
LOCK_PATH = STUDIO/'content-skills.lock.json'
NAMES = ('product-marketing', 'content-strategy', 'social', 'humanizer')
RECEIPT = 'content-skills-installed.json'


def manifest(path=LOCK_PATH):
    raw = Path(path).read_bytes()
    data = json.loads(raw)
    if (data.get('schema') != 1 or data.get('category') != 'ignidi'
            or [entry.get('name') for entry in data.get('skills', [])] != list(NAMES)):
        raise ValueError('Manifest skill Ignidi tidak valid.')
    for entry in data['skills']:
        repo = 'blader/humanizer' if entry['name'] == 'humanizer' else 'coreyhaines31/marketingskills'
        prefix = '' if entry['name'] == 'humanizer' else 'skills/'+entry['name']+'/'
        if (entry['repository'] != repo or entry['path'] != prefix
                or not re.fullmatch(r'[0-9a-f]{40}', entry['revision'])
                or entry['url'] != f'https://raw.githubusercontent.com/{repo}/{entry["revision"]}/{prefix}SKILL.md'
                or 'SKILL.md' not in entry['files']):
            raise ValueError('Sumber skill harus berupa revisi GitHub yang dikunci.')
        for rel, digest in entry['files'].items():
            p = PurePosixPath(rel)
            if (p.is_absolute() or '..' in p.parts or '\\' in rel or str(p) != rel
                    or not rel.endswith('.md') or not re.fullmatch(r'[0-9a-f]{64}', digest)):
                raise ValueError('Path/hash dukungan skill tidak valid.')
    return data, hashlib.sha256(raw).hexdigest()


def skill_path(home, name):
    root = Path(home)/'skills'
    destination = root/'ignidi'/name
    for path in (root,root/'ignidi',destination):
        if path.is_symlink():
            raise ValueError('Folder skill Ignidi tidak boleh berupa symlink.')
    if not destination.resolve().is_relative_to(root.resolve()):
        raise ValueError('Tujuan skill berada di luar profil Hermes.')
    return destination


def verify_skill(home, entry):
    folder = skill_path(home, entry['name'])
    if not folder.is_dir():
        raise ValueError(f'Skill {entry["name"]} belum terpasang di kategori ignidi.')
    actual = set()
    for path in folder.rglob('*'):
        if path.is_symlink():
            raise ValueError('Dukungan skill tidak boleh berupa symlink.')
        if path.is_file():
            rel = path.relative_to(folder).as_posix()
            actual.add(rel)
            if rel not in entry['files'] or hashlib.sha256(path.read_bytes()).hexdigest() != entry['files'][rel]:
                raise ValueError(f'Isi skill {entry["name"]} berbeda dari sumber yang diperiksa; tidak ditimpa otomatis.')
    if actual != set(entry['files']):
        raise ValueError(f'Dukungan skill {entry["name"]} belum lengkap.')
    if not re.search(r'^name:\s*'+re.escape(entry['name'])+r'\s*$', (folder/'SKILL.md').read_text(encoding='utf-8'), re.M):
        raise ValueError('Nama pada SKILL.md tidak cocok.')
    return 'ignidi/'+entry['name']


def read_receipt(state):
    path = Path(state)/RECEIPT
    return json.loads(path.read_text(encoding='utf-8')) if path.exists() else None


def status(state, home, *, require=False, lock_path=LOCK_PATH):
    data, digest = manifest(lock_path)
    receipt = read_receipt(state)
    if receipt is None:
        if require:
            raise ValueError('Empat skill editorial belum diaktifkan. Jalankan content_skills.py install di VPS.')
        return {'configured':False, 'ready':False, 'skills':[], 'published':False}
    if receipt.get('manifest_sha256') != digest or receipt.get('status') != 'ready':
        raise ValueError('Pemasangan skill belum lengkap atau manifest berubah; periksa content_skills.py install.')
    names = [verify_skill(home, entry) for entry in data['skills']]
    if receipt.get('skills') != names:
        raise ValueError('Catatan pemasangan skill tidak cocok.')
    return {'configured':True, 'ready':True, 'skills':names,
            'manifest_sha256':digest, 'published':False}


def write_receipt(state, value):
    state = Path(state)
    state.mkdir(parents=True, exist_ok=True, mode=0o700)
    path = state/RECEIPT
    temp = state/(RECEIPT+'.tmp')
    with temp.open('w', encoding='utf-8') as output:
        os.chmod(temp, 0o600)
        json.dump(value, output, ensure_ascii=False, indent=2)
        output.write('\n')
        output.flush()
        os.fsync(output.fileno())
    os.replace(temp, path)


@contextmanager
def installation_lock(state):
    import fcntl
    Path(state).mkdir(parents=True, exist_ok=True, mode=0o700)
    with (Path(state)/'content-skills-install.lock').open('a') as handle:
        try:
            fcntl.flock(handle, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            raise ValueError('Pemasangan skill lain masih berjalan.') from None
        try:
            yield
        finally:
            fcntl.flock(handle, fcntl.LOCK_UN)


def install(state, home, binary, *, lock_path=LOCK_PATH):
    data, digest = manifest(lock_path)
    with installation_lock(state):
        previous = read_receipt(state)
        if previous and previous.get('manifest_sha256') != digest:
            raise ValueError('Manifest berbeda dari pemasangan lama. Tidak mengganti skill/versi secara otomatis.')
        # Inspect every existing destination before installing even the first skill.
        for entry in data['skills']:
            folder = skill_path(home, entry['name'])
            if folder.exists():
                if previous is None:
                    raise ValueError('Folder tujuan sudah ada tanpa catatan pemasang. Tidak ditimpa otomatis.')
                verify_skill(home, entry)
        help_result = subprocess.run([binary,'skills','install','--help'], capture_output=True, text=True, timeout=30)
        if help_result.returncode or any(flag not in help_result.stdout for flag in ('--category','--yes')):
            raise ValueError('CLI Hermes belum mendukung pemasangan URL/category/yes. Periksa hermes skills install --help.')
        progress = {'manifest_sha256':digest, 'status':'installing', 'skills':[]}
        write_receipt(state, progress)
        for entry in data['skills']:
            folder = skill_path(home, entry['name'])
            if not folder.exists():
                print('Memasang skill editorial: '+entry['name'], flush=True)
                # --yes honors the owner's requested installation. It does NOT bypass the scanner.
                # Never pass --force, run upstream scripts, or install a publishing integration.
                result = subprocess.run([binary,'skills','install',entry['url'],'--category','ignidi','--yes'], timeout=300)
                if result.returncode:
                    raise ValueError('Hermes menolak/gagal memasang '+entry['name']+'. Baca hasil scanner/fetch di atas; jangan gunakan --force.')
            progress['skills'].append(verify_skill(home, entry))
            write_receipt(state, progress)
        progress['status'] = 'ready'
        write_receipt(state, progress)
        return status(state, home, require=True, lock_path=lock_path)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--state', default=os.environ.get('IGNIDI_CONTENT_STATE', str(Path.home()/'.local/state/ignidi-content')))
    parser.add_argument('--hermes-home', default=os.environ.get('HERMES_HOME', str(Path.home()/'.hermes')))
    sub = parser.add_subparsers(dest='command', required=True)
    sub.add_parser('install')
    check = sub.add_parser('check')
    check.add_argument('--require', action='store_true')
    args = parser.parse_args()
    state, home = Path(args.state).expanduser(), Path(args.hermes_home).expanduser()
    if args.command == 'install':
        if sys.platform != 'linux' or getpass.getuser() != 'ignidi-hermes':
            raise ValueError('Jalankan pemasang hanya sebagai ignidi-hermes di VPS melalui Termius.')
        os.umask(0o077)
        if not all(path.resolve().is_relative_to(Path.home().resolve()) for path in (state,home)):
            raise ValueError('Folder pemasangan harus berada di home user ignidi-hermes, bukan home user lain.')
        binary = shutil.which('hermes')
        if not binary:
            raise ValueError('Hermes belum tersedia pada PATH user ini.')
        result = install(state, home, binary)
    else:
        result = status(state, home, require=args.require)
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    try:
        main()
    except ValueError as error:
        print(str(error), file=sys.stderr)
        sys.exit(1)
    except (OSError, subprocess.SubprocessError, KeyError, TypeError):
        print('Pemasangan skill belum terverifikasi. Periksa path, izin dan keluaran Hermes; jangan reset antrean atau gunakan --force.', file=sys.stderr)
        sys.exit(1)
