import json
from pathlib import Path
import pytest
from pydantic import ValidationError
from research.dataset import DatasetManifest,group_split
from research.metrics import Box,detection_metrics,classification_metrics
from research.action_baseline import classify_sequence,pose_features
from research.experiments import ExperimentRecord,ExperimentRepository,export_csv


def dataset():
    return {'name':'toy','version':'1','origin':'synthetic','license':'Generated numeric test data','permission_verified':True,
            'annotations_complete':True,'samples':[{'sample_id':str(i),'group_id':str(i),'file':f'{i}.json',
                'label':'raising_hand','split':split} for i,split in enumerate(['train','validation','test'])]}


def test_group_split_reproducible_disjoint_and_small_data_rejected():
    a=group_split([str(i) for i in range(10)],42)
    assert a==group_split(list(reversed(a)),42) and set(a.values())=={'train','validation','test'}
    with pytest.raises(ValueError):group_split(['one','two'])


@pytest.mark.parametrize('problem',['group','hash','path','permission','labels','duplicate'])
def test_dataset_rejects_leakage_bad_labels_and_unverified_permission(problem):
    data=dataset()
    if problem=='group':data['samples'][1]['group_id']='0'
    if problem=='hash':
        data['samples'][0]['content_sha256']='a'*64;data['samples'][2]['content_sha256']='a'*64
    if problem=='path':data['samples'][0]['file']='../private.json'
    if problem=='permission':data['permission_verified']=False
    if problem=='labels':data['samples'][0]['label']='cheating'
    if problem=='duplicate':data['samples'][1]['sample_id']='0'
    with pytest.raises(ValidationError):DatasetManifest.model_validate(data)


def test_manifest_actual_files_and_class_counts(tmp_path):
    manifest=DatasetManifest.model_validate(dataset())
    with pytest.raises(ValueError):manifest.validate_files(tmp_path)
    for i in range(3):(tmp_path/f'{i}.json').write_text(json.dumps({'frame':i}))
    assert manifest.validate_files(tmp_path).card()['class_counts']=={'raising_hand':3}


@pytest.mark.parametrize('problem',['undeclared_duplicate','incorrect_checksum'])
def test_actual_file_hash_rejects_leakage_and_wrong_manifest(tmp_path,problem):
    data=dataset()
    for i in range(3):(tmp_path/f'{i}.json').write_text(json.dumps({'frame':i}))
    if problem=='undeclared_duplicate':
        (tmp_path/'2.json').write_bytes((tmp_path/'0.json').read_bytes())
    else:data['samples'][0]['content_sha256']='0'*64
    with pytest.raises(ValueError):DatasetManifest.model_validate(data).validate_files(tmp_path)


def test_classification_known_confusion_metrics_and_empty_data():
    data=classification_metrics(['a','a','b'],['a','b','b'],['a','b'])
    assert data['confusion_matrix']==[[1,1],[0,1]]
    assert data['accuracy']==pytest.approx(2/3) and data['macro_f1']==pytest.approx(2/3)
    assert data['weighted_f1']==pytest.approx(2/3)
    assert classification_metrics([],[],['a'])['accuracy'] is None
    assert classification_metrics(['a'],['unknown'],['a','unknown'])['unknown_rate']==1
    with pytest.raises(ValueError):classification_metrics(['a'],[],['a'])


def box(sid='one',score=1,xyxy=(0,0,1,1)):return Box(sample_id=sid,label='person',score=score,xyxy=xyxy)


def test_detection_duplicate_false_positive_and_missing_object():
    result=detection_metrics([box(),box('two')],[box(score=.9),box(score=.8)],['one','two'],['person'])
    row=result['per_class'][0]
    assert (row['tp'],row['fp'],row['fn'])==(1,1,1)
    assert row['precision']==row['recall']==row['f1']==.5
    assert result['map50']==pytest.approx(51/101)


def test_detection_ap101_known_ranking_oracle_and_iou_thresholds():
    predictions=[box(score=.9),box('negative',score=.8),box('two',score=.7)]
    data=detection_metrics([box(),box('two')],predictions,['one','two','negative'],['person'])
    assert data['map50']==pytest.approx((51+50*(2/3))/101)
    overlap=detection_metrics([box()],[box(xyxy=(0,0,.6,1))],['one'],['person'])
    assert overlap['map50_95']==pytest.approx(.3)
    assert detection_metrics([],[],['one'],['person'])['map50'] is None
    with pytest.raises(ValidationError):box(xyxy=(float('nan'),0,1,1))


def test_action_prototype_is_offline_untrained_and_abstains_on_missing_pose():
    points={11:(.4,.5,1),12:(.6,.5,1),15:(.4,.2,1),16:(.6,.5,1),23:(.4,.8,1),24:(.6,.8,1)}
    assert len(pose_features(points))==12
    result=classify_sequence([points]*3)
    assert result['label']=='raising_hand' and result['method']=='geometry_prototype_untrained' and result['research_only']
    assert classify_sequence([{}]*3)['label']=='unknown'
    assert pose_features({**points,11:(.4,.5,1.1)}) is None


def test_experiment_artifact_roundtrip_privacy_empty_and_validation(tmp_path):
    repo=ExperimentRepository(tmp_path/'artifacts')
    assert repo.list()==[]
    record=ExperimentRecord(kind='synthetic_validation',status='completed',data_kind='synthetic',model_name='toy',
        model_version='untrained',dataset_version='toy1',metrics={'f1':.5},limitations=['Không là kết quả dataset thật.'])
    repo.write(record)
    assert repo.get(str(record.experiment_id)).metrics=={'f1':.5} and len(repo.list())==1
    assert export_csv(record).startswith('\ufeff')
    with pytest.raises(FileExistsError):repo.write(record)
    with pytest.raises(ValueError):repo.get('../private')
    with pytest.raises(ValidationError):record.model_copy(update={}).model_validate({**record.model_dump(),'configuration':{'person_name':'private'}})
    with pytest.raises(ValidationError):ExperimentRecord.model_validate({**record.model_dump(),'status':'blocked'})
