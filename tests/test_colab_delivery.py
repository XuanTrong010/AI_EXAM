"""Kiểm notebook nguồn và kiểm soát file chuẩn bị đưa lên GitHub."""
import ast
import json
from pathlib import Path
import subprocess

from scripts.check_publish_safety import audit,inspect_file

ROOT=Path(__file__).resolve().parents[1]


def test_notebook_cells_compile_are_clean_and_do_not_start_services():
    notebook=json.loads((ROOT/'notebooks/AI_Exam_Guard_Colab.ipynb').read_text(encoding='utf-8'))
    assert notebook['nbformat']==4
    cells=[c for c in notebook['cells'] if c['cell_type']=='code']
    assert len(cells)>=12
    for cell in cells:
        assert cell['outputs']==[] and cell['execution_count'] is None
        ast.parse(cell['source'])
        assert ':\\' not in cell['source'] and 'D:/AI-EXAM' not in cell['source']
    configuration=next(c for c in cells if c['id']=='configuration')['source']
    assert 'RUN_TRAINING = False' in configuration and 'SAVE_TO_DRIVE = False' in configuration
    assert 'NO_PERSONAL_DATA_CONFIRMED = False' in configuration
    all_source='\n'.join(c['source'] for c in cells)
    for forbidden in ('ngrok','cloudflared','uvicorn.run(', 'VideoCapture(0', 'getUserMedia'):
        assert forbidden not in all_source


def test_publish_scanner_detects_private_file_secret_and_notebook_outputs(tmp_path):
    path=tmp_path/'.env'
    path.write_text('TOKEN='+('gh'+'p_'+'x'*36),encoding='utf-8')
    issues=inspect_file(path,'.env')
    assert {r['issue'] for r in issues}>={'PRIVATE_PATH','POSSIBLE_SECRET'}
    assert all('TOKEN=' not in str(issue) for issue in issues)
    notebook=tmp_path/'demo.ipynb'
    notebook.write_text(json.dumps({'cells':[{'cell_type':'code','outputs':[{'text':'private'}],'execution_count':1}]}))
    assert any(r['issue']=='NOTEBOOK_OUTPUTS_NOT_CLEARED' for r in inspect_file(notebook,'demo.ipynb'))


def test_staged_secret_is_detected_even_when_worktree_is_clean(tmp_path):
    subprocess.run(['git','init','--quiet'],cwd=tmp_path,check=True)
    path=tmp_path/'config.txt'
    path.write_text('gh'+'p_'+'x'*36)
    subprocess.run(['git','add','config.txt'],cwd=tmp_path,check=True)
    path.write_text('safe content')
    report=audit(tmp_path,staged_only=True)
    assert any(r['issue']=='STAGED_POSSIBLE_SECRET' for r in report['issues'])
