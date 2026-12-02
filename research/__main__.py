"""CLI offline: validate dataset và tính metrics từ nhãn/prediction có thật do người vận hành cung cấp."""
import argparse,json
from pathlib import Path
from .dataset import DatasetManifest
from .metrics import classification_metrics,detection_metrics,Box


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command',choices=['validate','evaluate-actions','evaluate-detection'])
    parser.add_argument('--input',required=True,type=Path)
    parser.add_argument('--root',type=Path)
    parser.add_argument('--output',type=Path)
    args=parser.parse_args()
    if args.input.stat().st_size>50*1024*1024: parser.error('Input vượt50MiB.')
    data=json.loads(args.input.read_text(encoding='utf-8'))
    if args.command=='validate':
        manifest=DatasetManifest.model_validate(data)
        if args.root: manifest.validate_files(args.root)
        result={'status':'validated','dataset':manifest.card(),'limitations':['Không thay việc kiểm tra provenance/nhãn bởi người phụ trách.']}
    else:
        manifest=DatasetManifest.model_validate(data['dataset'])
        if args.root: manifest.validate_files(args.root)
        ids=[s.sample_id for s in manifest.samples if s.split=='test']
        if not ids: parser.error('Không có test set độc lập.')
        if args.command=='evaluate-actions':
            if manifest.task!='action': parser.error('Cần manifest action.')
            labels=data['labels']; truth={s.sample_id:s.label for s in manifest.samples if s.split=='test'}
            predictions=data['predictions']
            if set(predictions)!=set(ids): parser.error('Prediction cần đủ đúng test sample IDs.')
            result=classification_metrics([truth[s] for s in ids],[predictions[s] for s in ids],labels)
        else:
            if manifest.task!='detection': parser.error('Cần manifest detection.')
            result=detection_metrics([Box.model_validate(v) for v in data['truth']],
                                     [Box.model_validate(v) for v in data['predictions']],ids,data['labels'])
        result={'status':'evaluated','data_kind':manifest.origin,'dataset_version':manifest.version,'metrics':result}
    text=json.dumps(result,ensure_ascii=False,allow_nan=False,indent=2)
    if args.output:
        with args.output.open('x',encoding='utf-8') as f:f.write(text+'\n')
    print(text)

if __name__=='__main__':main()
