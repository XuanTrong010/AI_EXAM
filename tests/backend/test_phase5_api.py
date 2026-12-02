from research.experiments import ExperimentRecord,ExperimentRepository
from .conftest import create


def test_profiles_are_valid_processing_configs_and_do_not_start_models(client,application,factory):
    response=client.get('/api/v1/performance/profiles')
    assert response.status_code==200
    profiles=response.json()
    assert {x['profileId'] for x in profiles}=={'performance','balanced','quality','research'}
    for profile in profiles:
        result=create(client,config=profile['config'])
        assert result['status']=='created'
        assert profile['cameraResolutionVerified'] is False
    assert factory.created==0


def test_research_aggregate_api_labels_unavailable_and_uses_temp_repository(client,application):
    assert client.get('/api/v1/research/status').json()['trainedModelAvailable'] is False
    assert client.get('/api/v1/research/status').json()['liveSessionActionClassification'] is False
    assert client.get('/api/v1/experiments').json()==[]
    assert client.post('/api/v1/experiments',json={'fake':1}).status_code==405
    repo=ExperimentRepository(application.state.config.data_dir/'experiments')
    record=ExperimentRecord(kind='action_evaluation',status='blocked',data_kind='not_available',model_name='none',
                            model_version='not_trained',dataset_version='unavailable',limitations=['Thiếu dataset.'])
    repo.write(record)
    assert client.get('/api/v1/experiments').json()[0]['status']=='blocked'
    assert client.get(f'/api/v1/experiments/{record.experiment_id}/export?format=csv').status_code==200
    assert client.get('/api/v1/experiments/not-a-uuid').status_code==404
    assert client.get('/api/v1/experiments?limit=101').status_code==422


def test_fp16_on_cpu_is_rejected_and_legacy_defaults_preserved(client):
    settings=client.get('/api/v1/settings').json()
    assert settings['precision']=='fp32' and settings['liveLatest'] is False
    response=client.post('/api/v1/sessions',json={'name':'invalid precision','videoSource':'synthetic.avi',
                        'consentConfirmed':True,'config':{'precision':'fp16','computeDevice':'cpu'}})
    assert response.status_code==422
