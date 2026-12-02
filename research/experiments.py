"""Artifact tổng hợp thực nghiệm; API chỉ đọc, không ảnh/pose/prediction cá nhân."""
from datetime import datetime, timezone
from pathlib import Path
from typing import Literal
from uuid import UUID, uuid4
import csv,json
from io import StringIO
from pydantic import BaseModel, ConfigDict, Field, JsonValue, field_validator
from pydantic import model_validator
from pydantic.alias_generators import to_camel
from itertools import islice


class ExperimentRecord(BaseModel):
    model_config=ConfigDict(extra='forbid',allow_inf_nan=False,populate_by_name=True,alias_generator=to_camel)
    experiment_id: UUID = Field(default_factory=uuid4)
    timestamp: datetime = Field(default_factory=lambda:datetime.now(timezone.utc))
    kind: Literal['benchmark','detection_evaluation','action_evaluation','synthetic_validation']
    status: Literal['completed','blocked']
    data_kind: Literal['synthetic','simulated_video','consented_rehearsal','public_licensed','not_available']
    model_name: str = Field(min_length=1,max_length=120)
    model_version: str = Field(min_length=1,max_length=80)
    dataset_version: str = Field(min_length=1,max_length=80)
    hardware: dict[str,str|float|None] = Field(default_factory=dict,max_length=10)
    seed: int | None = Field(default=None,ge=0,le=2**31-1)
    configuration: dict[str,str|int|float|bool|None] = Field(default_factory=dict,max_length=30)
    metrics: dict[str,float|None] = Field(default_factory=dict,max_length=100)
    counts: dict[str,int] = Field(default_factory=dict,max_length=100)
    labels: list[str] = Field(default_factory=list,max_length=32)
    confusion_matrix: list[list[int]] | None = None
    limitations: list[str] = Field(min_length=1,max_length=20)
    notes: str = Field(default='',max_length=2000)

    @model_validator(mode='after')
    def validate_aggregate(self):
        if any(n<0 for n in self.counts.values()): raise ValueError('Counts không được âm.')
        if self.status=='blocked' and any(v is not None for v in self.metrics.values()): raise ValueError('Blocked không có số đo giả.')
        if self.confusion_matrix is not None:
            size=len(self.labels)
            if len(self.confusion_matrix)!=size or any(len(row)!=size or any(v<0 for v in row) for row in self.confusion_matrix):
                raise ValueError('Confusion matrix cần vuông, khớp labels và counts không âm.')
        return self

    @field_validator('timestamp')
    @classmethod
    def timezone_required(cls,value):
        if value.tzinfo is None: raise ValueError('Timestamp cần timezone.')
        return value.astimezone(timezone.utc)

    @field_validator('configuration')
    @classmethod
    def no_source_paths(cls,value):
        allowed={'device','precision','image_size','warmup_frames','frames','repeats','mode','profile','seed','protocol','jpeg_quality'}
        if set(value)-allowed: raise ValueError('Config chỉ chứa thông số thực nghiệm, không source/person/path.')
        return value

    @field_validator('hardware')
    @classmethod
    def hardware_summary_only(cls,value):
        if set(value)-{'cpu','gpu','ram_bytes','vram_bytes','python','torch','cuda'}: raise ValueError('Hardware chỉ giữ cấu hình máy, không định danh người.')
        return value


class ExperimentRepository:
    def __init__(self,root:Path): self.root=Path(root)
    def write(self,record:ExperimentRecord):
        self.root.mkdir(parents=True,exist_ok=True)
        path=self.root/f'{record.experiment_id}.json'
        with path.open('x',encoding='utf-8') as f: f.write(record.model_dump_json(indent=2)+'\n')
        return record
    def get(self,identifier:str):
        name=str(UUID(identifier))
        path=self.root/f'{name}.json'
        if not path.is_file() or path.is_symlink() or path.stat().st_size>2*1024*1024: raise FileNotFoundError('Không có artifact hợp lệ.')
        record=ExperimentRecord.model_validate_json(path.read_text(encoding='utf-8'))
        if str(record.experiment_id)!=name: raise ValueError('Artifact ID không khớp.')
        return record
    def list(self,limit=20,offset=0):
        output=[]
        if not self.root.exists(): return output
        for path in sorted(islice(self.root.glob('*.json'),10000),reverse=True):
            try: output.append(self.get(path.stem))
            except (ValueError,FileNotFoundError,OSError): continue
            if len(output)>=offset+limit: break
        return output[offset:offset+limit]


def export_csv(record):
    stream=StringIO(newline='');writer=csv.writer(stream)
    writer.writerow(['experiment_id','kind','status','data_kind','metric','value'])
    for key,value in record.metrics.items():
        safe="'"+key if key.lstrip().startswith(('=','+','-','@')) else key
        writer.writerow([str(record.experiment_id),record.kind,record.status,record.data_kind,safe,value])
    return '\ufeff'+stream.getvalue()
