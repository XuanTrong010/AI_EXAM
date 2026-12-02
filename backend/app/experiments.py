"""API cấu hình/aggregate nghiên cứu, không đưa dự đoán hành động vào session giám sát."""
from functools import lru_cache
from importlib import metadata
import os,platform
from typing import Literal
from fastapi import APIRouter,Depends,Query
from fastapi.responses import Response
from research.experiments import ExperimentRecord,ExperimentRepository,export_csv
from .schemas import ApiModel,ProcessingSettings
from .errors import DomainError
from .routers import get_services

router=APIRouter(prefix='/api/v1',tags=['experiments'])


class ProfileRead(ApiModel):
    profile_id: str
    name: str
    config: ProcessingSettings
    eligible_devices: list[str]
    camera_resolution_verified: bool=False
    limitations: list[str]


class SystemRead(ApiModel):
    python: str
    platform: str
    cpu: str
    logical_processors: int | None
    ram_bytes: int | None
    gpu_available: bool
    gpu_name: str | None
    cuda_runtime: str | None
    versions: dict[str,str]


class ResearchRead(ApiModel):
    status: Literal['BLOCKED']='BLOCKED'
    dataset_available: bool=False
    trained_model_available: bool=False
    prototype_labels: list[str]=['raising_hand','unknown']
    intended_labels: list[str]=['sitting','standing','walking','raising_hand','bending','posture_transition','unknown']
    reason: str='Chưa có dataset gán nhãn được xác minh; chưa huấn luyện hoặc đánh giá thực tế.'
    live_session_action_classification: bool=False


def performance_profiles(gpu:bool):
    output=[]
    for identifier,name,size,pose,quality,latest in [('performance','Ưu tiên tốc độ',320,False,60,True),
            ('balanced','Cân bằng tham số',640,False,75,True),('quality','Ảnh vào lớn và Pose',640,True,90,True),
            ('research','Video offline giữ toàn bộ frame',640,True,75,False)]:
        config=ProcessingSettings(model_name='combined' if pose else 'yolo26n',pose_enabled=pose,input_image_size=size,
                                  warmup_frames=1,jpeg_quality=quality,live_latest=latest,
                                  camera_width=640 if latest else None,camera_height=480 if latest else None,
                                  camera_fps=30 if latest else None,camera_buffer_size=1 if latest else None)
        output.append(ProfileRead(profile_id=identifier,name=name,config=config,eligible_devices=['cpu','gpu'] if gpu else ['cpu'],
            limitations=['Tên profile không chứng minh accuracy; chưa có ground truth.',
                         'Camera resolution/FPS là yêu cầu, phải kiểm giá trị driver thực tế.',
                         'liveLatest chỉ áp dụng camera; file offline không bỏ frame ngầm.']))
    return output


@lru_cache(maxsize=1)
def system_information():
    ram=None;gpu=None;cuda=None
    try:
        import psutil
        ram=psutil.virtual_memory().total
    except ImportError: pass
    try:
        import torch
        cuda=torch.version.cuda
        if torch.cuda.is_available():gpu=torch.cuda.get_device_name(0)
    except (ImportError,RuntimeError,OSError):pass
    versions={}
    for name in ('torch','torchvision','ultralytics','mediapipe','opencv-python','numpy','fastapi','sqlalchemy'):
        try:versions[name]=metadata.version(name)
        except metadata.PackageNotFoundError:pass
    return SystemRead(python=platform.python_version(),platform=platform.platform(),cpu=platform.processor(),
                      logical_processors=os.cpu_count(),ram_bytes=ram,gpu_available=gpu is not None,gpu_name=gpu,
                      cuda_runtime=cuda,versions=versions)


def repository(services): return ExperimentRepository(services.config.data_dir/'experiments')

def record(services,identifier):
    try:return repository(services).get(identifier)
    except (ValueError,FileNotFoundError,OSError):raise DomainError(404,'EXPERIMENT_NOT_FOUND','Không có thực nghiệm hợp lệ.') from None


@router.get('/performance/profiles',response_model=list[ProfileRead])
def profiles(services=Depends(get_services)):
    return performance_profiles(services.catalog.gpu_probe())

@router.get('/system',response_model=SystemRead)
def system():return system_information()

@router.get('/research/status',response_model=ResearchRead)
def research_status():return ResearchRead()

@router.get('/experiments',response_model=list[ExperimentRecord])
def experiments(limit:int=Query(20,ge=1,le=100),offset:int=Query(0,ge=0,le=10000),services=Depends(get_services)):
    return repository(services).list(limit,offset)

@router.get('/experiments/{identifier}',response_model=ExperimentRecord)
def experiment(identifier:str,services=Depends(get_services)):return record(services,identifier)

@router.get('/experiments/{identifier}/export',response_class=Response,
            responses={200:{'content':{'application/json':{},'text/csv':{}}}})
def export(identifier:str,format:Literal['json','csv']='json',services=Depends(get_services)):
    value=record(services,identifier)
    return Response(value.model_dump_json(by_alias=True) if format=='json' else export_csv(value),
                    media_type='application/json' if format=='json' else 'text/csv; charset=utf-8',
                    headers={'Content-Disposition':f'attachment; filename="experiment-{value.experiment_id}.{format}"'})
