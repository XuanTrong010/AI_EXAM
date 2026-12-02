"""Prototype hình học offline; không phải model hành động đã huấn luyện/kiểm chứng trên người thật."""
import math


def pose_features(points: dict[int, tuple[float,float,float]]) -> list[float] | None:
    """x,y,visibility ở cùng một pose; thiếu/che khuất → abstain, không ghép danh tính qua frame."""
    required=(11,12,15,16,23,24)
    if any(i not in points or len(points[i])!=3 or any(not math.isfinite(v) for v in points[i]) or not .5<=points[i][2]<=1 for i in required):
        return None
    center_x=(points[11][0]+points[12][0])/2
    center_y=(points[11][1]+points[12][1])/2
    scale=math.dist(points[11][:2],points[12][:2])
    if scale<1e-6: return None
    return [value for i in required for value in ((points[i][0]-center_x)/scale,(points[i][1]-center_y)/scale)]


def classify_sequence(frames: list[dict[int,tuple[float,float,float]]], minimum_frames: int=3) -> dict:
    if minimum_frames<1: raise ValueError('minimum_frames phải dương.')
    features=[pose_features(frame) for frame in frames]
    valid=[f for f in features if f is not None]
    raised=sum(min(f[5],f[7])<-.25 for f in valid) # wristy ở vị trí5/7 của vector6joint.
    label='raising_hand' if len(valid)>=minimum_frames and raised/len(valid)>=.8 else 'unknown'
    return {'label':label,'valid_frames':len(valid),'total_frames':len(frames),'method':'geometry_prototype_untrained',
            'research_only':True,'limitations':['Chưa có dữ liệu thật để xác minh; không suy luận ý định hoặc gian lận.']}
