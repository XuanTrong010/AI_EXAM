"""Manifest và chia tập theo video/phiên, không lưu danh tính hoặc tự tạo nhãn."""
from collections import Counter
from pathlib import Path, PureWindowsPath
import random
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, model_validator

ACTION_LABELS = ('sitting','standing','walking','raising_hand','bending','posture_transition','unknown')


class Sample(BaseModel):
    model_config = ConfigDict(extra='forbid')
    sample_id: str = Field(min_length=1,max_length=80)
    group_id: str = Field(min_length=1,max_length=80)
    file: str = Field(min_length=1,max_length=240)
    label: Literal['sitting','standing','walking','raising_hand','bending','posture_transition','unknown'] | None = None
    split: Literal['train','validation','test']
    content_sha256: str | None = Field(default=None,pattern=r'^[0-9a-f]{64}$')

    @model_validator(mode='after')
    def safe_file(self):
        if PureWindowsPath(self.file).drive or ':' in self.file or Path(self.file).is_absolute() or '..' in self.file.replace('\\','/').split('/'):
            raise ValueError('File mẫu phải tương đối trong dataset root.')
        return self


class DatasetManifest(BaseModel):
    model_config=ConfigDict(extra='forbid')
    name: str = Field(min_length=1,max_length=80)
    version: str = Field(min_length=1,max_length=80)
    origin: Literal['synthetic','consented_rehearsal','public_licensed']
    license: str = Field(min_length=3,max_length=200)
    permission_verified: Literal[True]
    annotations_complete: Literal[True]
    task: Literal['action','detection'] = 'action'
    samples: list[Sample] = Field(min_length=1,max_length=100000)

    @model_validator(mode='after')
    def no_leakage(self):
        ids=set(); groups={}; hashes={}
        for sample in self.samples:
            if self.task=='action' and sample.label is None: raise ValueError('Action sample cần nhãn.')
            if self.task=='detection' and sample.label is not None: raise ValueError('Detection dùng box annotations riêng, không action label.')
            if sample.sample_id in ids: raise ValueError('sample_id trùng.')
            ids.add(sample.sample_id)
            for mapping,key in ((groups,sample.group_id),(hashes,sample.content_sha256)):
                if key is None: continue
                if key in mapping and mapping[key]!=sample.split: raise ValueError('Data leakage giữa các split.')
                mapping[key]=sample.split
        return self

    def validate_files(self, root: Path):
        import hashlib
        root=root.resolve()
        hashes={}
        for sample in self.samples:
            path=(root/sample.file).resolve()
            if not path.is_relative_to(root) or not path.is_file(): raise ValueError('Dataset thiếu file hoặc file ra ngoài root.')
            with path.open('rb') as stream:
                digest=hashlib.file_digest(stream,'sha256').hexdigest()
            if sample.content_sha256 is not None and sample.content_sha256!=digest:
                raise ValueError('Checksum file không khớp manifest.')
            if digest in hashes and hashes[digest]!=sample.split:
                raise ValueError('Nội dung file trùng giữa các split.')
            hashes[digest]=sample.split
        return self

    def card(self):
        return {'name':self.name,'version':self.version,'origin':self.origin,'samples':len(self.samples),
                'class_counts':dict(Counter(s.label for s in self.samples)),
                'splits':dict(Counter(s.split for s in self.samples)),'groups':len({s.group_id for s in self.samples})}


def group_split(group_ids: list[str], seed: int=42) -> dict[str,str]:
    groups=sorted(set(group_ids))
    if len(groups)<3: raise ValueError('Cần ít nhất3group để chia train/validation/test độc lập.')
    random.Random(seed).shuffle(groups)
    train=min(len(groups)-2,max(1,int(.6*len(groups))))
    validation=min(len(groups)-train-1,max(1,int(.2*len(groups))))
    return {g:'train' if i<train else 'validation' if i<train+validation else 'test' for i,g in enumerate(groups)}
