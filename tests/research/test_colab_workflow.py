"""Training fixture số học không phải dataset/action accuracy thực tế."""
import json
from pathlib import Path
import numpy as np
import pytest

from research.colab_workflow import relative_file, validated_manifest, train_pose_gru, make_pose_gru


def toy_dataset(root):
    samples=[]
    rng=np.random.default_rng(15)
    for split in ('train','validation','test'):
        for label in ('raising_hand','sitting'):
            for index in range(2):
                name=f'{split}-{label}-{index}'
                np.savez(root/f'{name}.npz',features=rng.normal(size=(5,12)).astype(np.float32))
                samples.append({'sample_id':name,'group_id':f'{split}-{label}', 'file':name+'.npz','label':label,'split':split})
    manifest={'name':'numeric-unit-fixture','version':'toy-v1','origin':'synthetic',
              'license':'Generated numeric tests, not real action dataset', 'permission_verified':True,
              'annotations_complete':True,'samples':samples}
    path=root/'manifest.json'
    path.write_text(json.dumps(manifest),encoding='utf-8')
    return path,manifest


def test_colab_paths_reject_windows_url_traversal_and_absolute(tmp_path):
    for name in ('C:/private/video.mp4','../video.mp4','https://example.com/video.mp4','/etc/passwd'):
        with pytest.raises(ValueError):relative_file(tmp_path,name)
    (tmp_path/'demo.txt').write_text('simulation')
    assert relative_file(tmp_path,'demo.txt')==tmp_path/'demo.txt'


def test_cloud_confirmation_and_hash_leakage_stop_before_training(tmp_path):
    path,data=toy_dataset(tmp_path)
    with pytest.raises(ValueError):validated_manifest(path,tmp_path,no_personal_data_confirmed=False)
    data['samples'][-1]['group_id']=data['samples'][0]['group_id']
    path.write_text(json.dumps(data),encoding='utf-8')
    with pytest.raises(ValueError):train_pose_gru(path,tmp_path,tmp_path/'out',no_personal_data_confirmed=True,epochs=1)
    assert not (tmp_path/'out').exists()


@pytest.mark.parametrize('invalid',['shape','pickle','extra_array'])
def test_invalid_feature_archives_refused_without_checkpoint(tmp_path,invalid):
    path,data=toy_dataset(tmp_path)
    destination=tmp_path/data['samples'][0]['file']
    if invalid=='shape':np.savez(destination,features=np.zeros((300,120),np.float32))
    if invalid=='pickle':np.savez(destination,features=np.array([{'private':'disallowed'}],dtype=object))
    if invalid=='extra_array':np.savez(destination,features=np.zeros((5,12),np.float32),other=np.zeros(1))
    with pytest.raises(ValueError):train_pose_gru(path,tmp_path,tmp_path/'out',no_personal_data_confirmed=True,epochs=1)
    assert not (tmp_path/'out').exists()


def test_tiny_gru_training_evaluation_and_safe_state_dict_roundtrip(tmp_path):
    import torch
    path,_=toy_dataset(tmp_path)
    actual=train_pose_gru(path,tmp_path,tmp_path/'out',no_personal_data_confirmed=True,epochs=1,seed=42)
    report=actual['report']
    assert report['data_kind']=='synthetic' and report['method']=='pose_gru_baseline'
    assert report['metrics']['sample_count']==4
    assert sum(map(sum,report['metrics']['confusion_matrix']))==4
    assert np.isfinite(report['history'][0]['validation_loss'])
    checkpoint=torch.load(actual['directory']/'pose_gru.pt',map_location='cpu',weights_only=True)
    model=make_pose_gru(len(checkpoint['classes']),checkpoint['hidden_size'])
    model.load_state_dict(checkpoint['state_dict'])
    assert model(torch.zeros((1,5,12)),torch.tensor([5])).shape==(1,len(checkpoint['classes']))
    assert 'samples' not in checkpoint and 'predictions' not in checkpoint
