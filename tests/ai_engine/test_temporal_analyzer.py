from dataclasses import replace

import pytest

from ai_engine.temporal_analyzer import TemporalAnalyzer


def test_presence_duration_and_empty_frame(detection):
    analyzer = TemporalAnalyzer(window_s=2,max_gap_s=.5)
    assert analyzer.update([detection],0,0).appearance_duration_s == {}
    result = analyzer.update([],1,.5)
    assert result.current_counts == {}
    assert result.appearance_duration_s == {"cell phone":.5}
    result = analyzer.update([],2,1)
    assert result.appearance_duration_s["cell phone"] == .5
    assert result.window_mean_counts["cell phone"] == .5


def test_long_gap_unknown_and_skipped_frames(detection):
    analyzer = TemporalAnalyzer(max_gap_s=.5)
    analyzer.update([detection],0,0)
    result = analyzer.update([replace(detection,frame_index=10,timestamp=2)],10,2)
    assert result.dropped_frames == 9
    assert result.unknown_gap_s == 2
    assert result.appearance_duration_s == {}
    assert result.observed_duration_s == 0


def test_window_clips_intervals_instead_of_averaging_frames(detection):
    analyzer = TemporalAnalyzer(window_s=.75,max_gap_s=1)
    analyzer.update([detection],0,0)
    analyzer.update([],1,.5)
    result = analyzer.update([],2,1)
    assert result.window_mean_counts["cell phone"] == pytest.approx(1/3)


def test_duplicate_timestamp_wrong_frame_and_source_reset(detection):
    analyzer = TemporalAnalyzer()
    analyzer.update([detection],0,0)
    with pytest.raises(ValueError): analyzer.update([],1,0)
    with pytest.raises(ValueError): analyzer.update([detection],1,.1)
    analyzer.reset()
    assert analyzer.update([],0,0).dropped_frames == 0


def test_two_objects_count_once_for_class_presence_duration(detection):
    analyzer = TemporalAnalyzer()
    assert analyzer.update([detection,detection],0,0).current_counts["cell phone"] == 2
    result = analyzer.update([],1,.1)
    assert result.appearance_duration_s["cell phone"] == .1


def test_caller_cannot_mutate_temporal_internal_counts(detection):
    analyzer = TemporalAnalyzer()
    result = analyzer.update([detection],0,0)
    result.current_counts.clear()
    assert analyzer.update([],1,.1).appearance_duration_s["cell phone"] == .1
