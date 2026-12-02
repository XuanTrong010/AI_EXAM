"""Rà file Git dự kiến công bố; chỉ báo vị trí/vấn đề, không in nội dung secret."""

import argparse
import json
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
FORBIDDEN_SUFFIXES = {'.pt','.pth','.onnx','.task','.tflite','.ckpt','.safetensors','.npz','.npy',
                      '.mp4','.avi','.mov','.mkv','.webm','.db','.sqlite','.sqlite3','.pem','.key','.p12',
                      '.pkl','.pickle','.h5','.hdf5'}
PRIVATE_DIRS = {'.venv','.tools','node_modules','colab_inputs','colab_outputs','colab_runtime',
                'uploads','recordings','exports','secrets','drive','drive_exports','.aws','.ssh'}
SECRET_PATTERNS = [re.compile(r'gh[pousr]_[A-Za-z0-9]{30,}'),
                   re.compile(r'github_pat_[A-Za-z0-9_]{30,}'),
                   re.compile(r'AKIA[0-9A-Z]{16}'),
                   re.compile(r'-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----'),
                   re.compile(r'(?i)https://[^\s/@:]+:[^\s/@]+@github\.com')]


def inspect_file(path: Path, relative: str, max_bytes: int = 10*1024*1024) -> list[dict]:
    """Kiểm notebook nguồn và secret pattern phổ biến; không thay thế review thủ công."""
    issues = []
    def issue(code):issues.append({'path':relative,'issue':code})
    if path.is_symlink():
        issue('SYMLINK_REVIEW_REQUIRED')
        return issues
    parts = Path(relative).parts
    name = path.name.lower()
    if (name.startswith('.env') and name!='.env.example') or set(parts)&PRIVATE_DIRS:
        issue('PRIVATE_PATH')
    if path.suffix.lower() in FORBIDDEN_SUFFIXES or name.endswith('.onnx.data'):
        issue('DATA_OR_MODEL_BINARY')
    if 'datasets' in parts and name not in {'readme.md','.gitkeep'}:
        issue('DATASET_CONTENT')
    if re.match(r'(credentials|client_secret|service-account|token).*\.json$',name) or name=='kaggle.json':
        issue('CREDENTIAL_FILENAME')
    if path.stat().st_size>max_bytes:
        issue('FILE_OVER_SIZE_LIMIT')
        return issues
    try:
        text = path.read_text(encoding='utf-8')
    except (UnicodeError,OSError):
        return issues
    for number,line in enumerate(text.splitlines(),1):
        if any(pattern.search(line) for pattern in SECRET_PATTERNS):
            issues.append({'path':relative,'issue':'POSSIBLE_SECRET','line':number})
    if path.suffix.lower()=='.ipynb':
        try:
            notebook=json.loads(text)
            if any(cell.get('outputs') or cell.get('execution_count') is not None
                   for cell in notebook['cells'] if cell['cell_type']=='code'):
                issue('NOTEBOOK_OUTPUTS_NOT_CLEARED')
        except (ValueError,KeyError,TypeError):
            issue('INVALID_NOTEBOOK_JSON')
    return issues


def audit(root: Path = ROOT, *, staged_only: bool = False) -> dict:
    args = ['git','diff','--cached','--name-only','--diff-filter=ACMR','-z'] if staged_only else [
        'git','ls-files','--cached','--others','--exclude-standard','-z']
    raw = subprocess.check_output(args,cwd=root)
    names = sorted({part.decode('utf-8') for part in raw.split(b'\0') if part})
    issues = []
    checked=0
    for name in names:
        path=root/name
        if not path.is_file() and not path.is_symlink():continue
        checked+=1
        issues.extend(inspect_file(path,name))
    # Với staged-only, bytes trong index mới là những gì git commit sẽ công bố.
    if staged_only:
        for name in names:
            result=subprocess.run(['git','show',f':{name}'],cwd=root,capture_output=True)
            if result.returncode:continue
            data=result.stdout
            if len(data)>10*1024*1024:
                issues.append({'path':name,'issue':'STAGED_FILE_OVER_SIZE_LIMIT'})
                continue
            try:text=data.decode('utf-8')
            except UnicodeError:continue
            if any(pattern.search(text) for pattern in SECRET_PATTERNS):
                issues.append({'path':name,'issue':'STAGED_POSSIBLE_SECRET'})
            if name.endswith('.ipynb'):
                try:
                    if any(c.get('outputs') or c.get('execution_count') is not None for c in json.loads(text)['cells'] if c['cell_type']=='code'):
                        issues.append({'path':name,'issue':'STAGED_NOTEBOOK_OUTPUTS_NOT_CLEARED'})
                except (ValueError,KeyError,TypeError):issues.append({'path':name,'issue':'STAGED_INVALID_NOTEBOOK'})
    return {'mode':'staged' if staged_only else 'tracked_and_unignored','checked_files':checked,
            'issues':issues,'limitations':['Heuristic, không chứng nhận không có secret hoặc dữ liệu cá nhân.',
                                          '.gitignore không loại file đã được track; cần xem diff trước commit.']}


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--staged',action='store_true')
    args=parser.parse_args()
    report=audit(staged_only=args.staged)
    print(json.dumps(report,ensure_ascii=False,indent=2))
    raise SystemExit(1 if report['issues'] else 0)


if __name__=='__main__':main()
