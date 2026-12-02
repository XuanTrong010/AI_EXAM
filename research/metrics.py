"""Metrics tham chiếu có protocol rõ ràng; không lấy confidence làm accuracy."""
import math
from statistics import mean
from collections import Counter
from pydantic import BaseModel, ConfigDict, Field, model_validator


def classification_metrics(truth: list[str], predictions: list[str], labels: list[str]):
    if len(truth)!=len(predictions) or len(set(labels))!=len(labels) or not labels:
        raise ValueError('Số nhãn/dự đoán hoặc từ vựng không hợp lệ.')
    index={x:i for i,x in enumerate(labels)}
    if any(x not in index for x in truth+predictions): raise ValueError('Nhãn ngoài vocabulary.')
    matrix=[[0]*len(labels) for _ in labels]
    for true,pred in zip(truth,predictions): matrix[index[true]][index[pred]]+=1
    rows=[]; size=len(truth)
    for i,label in enumerate(labels):
        tp=matrix[i][i]; support=sum(matrix[i]); predicted=sum(row[i] for row in matrix)
        precision=tp/predicted if predicted else 0.0
        recall=tp/support if support else 0.0
        f1=2*precision*recall/(precision+recall) if precision+recall else 0.0
        rows.append({'label':label,'support':support,'precision':precision,'recall':recall,'f1':f1})
    return {'sample_count':size,'labels':labels,'confusion_matrix':matrix,'matrix_axes':'rows=true,columns=prediction',
            'accuracy':sum(matrix[i][i] for i in range(len(labels)))/size if size else None,
            'macro_f1':mean(r['f1'] for r in rows) if size else None,
            'weighted_f1':sum(r['f1']*r['support'] for r in rows)/size if size else None,
            'unknown_rate':predictions.count('unknown')/size if size else None,'per_class':rows,'zero_division':0}


class Box(BaseModel):
    model_config=ConfigDict(extra='forbid',allow_inf_nan=False)
    sample_id: str = Field(min_length=1,max_length=80)
    label: str = Field(min_length=1,max_length=80)
    xyxy: tuple[float,float,float,float]
    score: float = Field(default=1,ge=0,le=1)
    @model_validator(mode='after')
    def validate_box(self):
        a,b,c,d=self.xyxy
        if not all(0<=v<=1 for v in self.xyxy) or c<a or d<b: raise ValueError('Box cần xyxy normalized đúng thứ tự.')
        return self


def iou(a,b):
    intersection=max(0,min(a[2],b[2])-max(a[0],b[0]))*max(0,min(a[3],b[3])-max(a[1],b[1]))
    union=(a[2]-a[0])*(a[3]-a[1])+(b[2]-b[0])*(b[3]-b[1])-intersection
    return intersection/union if union else 0.0


def detection_metrics(truth: list[Box], predictions: list[Box], sample_ids: list[str], labels: list[str]):
    if not labels or len(set(labels))!=len(labels) or len(set(sample_ids))!=len(sample_ids): raise ValueError('Danh sách không hợp lệ.')
    if any(b.sample_id not in sample_ids or b.label not in labels for b in truth+predictions): raise ValueError('Box ngoài tập đánh giá.')
    results=[]
    for label in labels:
        gt=[b for b in truth if b.label==label]
        # Protocol tối đa100detection/image/class; không có crowd/area weighting.
        ranked=[]
        for sid in sample_ids:
            ranked += sorted([b for b in predictions if b.label==label and b.sample_id==sid],key=lambda b:-b.score)[:100]
        ranked.sort(key=lambda b:-b.score)
        aps=[]; first=None
        for threshold in [.5+i*.05 for i in range(10)]:
            used=set(); tp=0; fp=0; curve=[]; matched_ious=[]
            for pred in ranked:
                candidates=[(iou(pred.xyxy,g.xyxy),j) for j,g in enumerate(gt) if j not in used and g.sample_id==pred.sample_id]
                overlap,j=max(candidates,default=(0,-1))
                if j>=0 and overlap>=threshold:
                    used.add(j); tp+=1; matched_ious.append(overlap)
                else: fp+=1
                curve.append((tp/len(gt) if gt else 0,tp/(tp+fp)))
            ap=mean(max((p for r,p in curve if r>=recall/100),default=0.0) for recall in range(101)) if gt else None
            aps.append(ap)
            if first is None:
                precision=tp/(tp+fp) if tp+fp else 0.0; recall=tp/len(gt) if gt else 0.0
                first={'tp':tp,'fp':fp,'fn':len(gt)-tp,'precision':precision,'recall':recall,
                       'f1':2*precision*recall/(precision+recall) if precision+recall else 0.0,
                       'mean_matched_iou':mean(matched_ious) if matched_ious else None}
        results.append({'label':label,'ground_truth_count':len(gt),'ap50':aps[0],
                        'ap50_95':mean(x for x in aps if x is not None) if gt else None,**first})
    available=[r for r in results if r['ground_truth_count']]
    return {'protocol':'AP101_box_no_crowd_v1','sample_count':len(sample_ids),'per_class':results,
            'map50':mean(x['ap50'] for x in available) if available else None,
            'map50_95':mean(x['ap50_95'] for x in available) if available else None,
            'limitations':['Không phải bộ COCOeval đầy đủ: không crowd/area ranges, max100/image/class.',
                           'Chỉ trung bình các lớp có ground truth; tập đánh giá phải có cả ảnh âm.']}
