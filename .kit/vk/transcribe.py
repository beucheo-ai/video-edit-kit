# 말 받아쓰기 + 단어 시각: vk transcribe <영상> --hint "고유명사" 로 실행 (vk setup이 만든 ~/.vk/venv 파이썬). 모델 = VK_WHISPER(vk.mjs가 정해서 넘김, 기본 medium)
# faster-whisper (CPU int8). 오디오는 ffmpeg로 직접 디코드(PyAV 버전 충돌 회피), 끝에 os._exit(0)(ctranslate2 종료 충돌 회피)
# 묶음 처리(BatchedInferencePipeline): 말소리 구간(VAD)만 잘라 8개씩 한꺼번에 받아쓰기 → 순서대로 할 때보다 약 2배 빠름, 메모리는 거의 같음(medium 2.1GB).
#   무음 구간을 건너뛰어 같은 말을 반복하는 환각도 줄고, 문장 끝 마침표가 찍혀 자막 끊기가 더 정확해짐. VK_BATCH=0 이면 예전 방식(순서대로)
# 일부 구간만: VK_FROM / VK_TO (초). 단어 시각은 원본 영상 기준으로 되돌려서 저장
import os, sys, json, subprocess, numpy as np
from faster_whisper import WhisperModel
src, out = sys.argv[1], sys.argv[2]
hint = (sys.argv[3] if len(sys.argv) > 3 else '') or None
t_from = float(os.environ.get('VK_FROM') or 0); t_to = os.environ.get('VK_TO') or ''
cut = (['-ss', str(t_from)] if t_from else []) + (['-to', t_to] if t_to else [])
raw = subprocess.run(['ffmpeg', '-v', 'error', *cut, '-i', src, '-vn', '-f', 's16le', '-ac', '1', '-ar', '16000', '-'], capture_output=True).stdout
audio = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
m = WhisperModel(os.environ.get('VK_WHISPER', 'medium'), device='cpu', compute_type='int8')
bs = int(os.environ.get('VK_BATCH', '8'))
segs = None
if bs > 0:
    try:
        from faster_whisper import BatchedInferencePipeline
        segs, _ = BatchedInferencePipeline(m).transcribe(audio, language='ko', word_timestamps=True, initial_prompt=hint, batch_size=bs)
        segs = list(segs)
    except Exception as e:
        print(f'(묶음 받아쓰기 실패 → 순서대로 다시: {e})', file=sys.stderr); segs = None
if segs is None:
    segs, _ = m.transcribe(audio, language='ko', word_timestamps=True, initial_prompt=hint)
    segs = list(segs)
# 단어 시작 보정: Whisper 는 말 사이 긴 쉼(무음)을 앞 단어 끝에 붙여서 다음 단어 시작을 일찍 잡는다 (실제 1.3초에 시작한 말을 0초로).
# 음성 구간 검출(VAD)로 0.3초 이상(앞뒤 여유 포함) 쉼을 찾아서, 쉼을 가로지르는 단어는 시작을 쉼이 끝나는 곳(말이 시작되는 곳)으로 옮긴다. 글자는 그대로. 끄려면 VK_VAD=0
def fix_starts(words):
    from faster_whisper.vad import get_speech_timestamps, VadOptions
    sp = [(t['start'] / 16000, t['end'] / 16000) for t in get_speech_timestamps(audio, VadOptions(min_silence_duration_ms=300, speech_pad_ms=100))]
    gaps = [(sp[i][1], sp[i + 1][0]) for i in range(len(sp) - 1) if sp[i + 1][0] - sp[i][1] >= 0.3]
    if sp and sp[0][0] >= 0.4: gaps.insert(0, (0.0, sp[0][0]))
    n = 0
    for w in words:
        for gs, ge in gaps:
            if w['s'] < ge - 0.02 and w['e'] > ge + 0.08:
                w['s'] = round(ge, 2); n += 1; break
    return n
res = [{'start': s.start, 'end': s.end, 'text': s.text, 'words': [{'w': w.word, 's': round(w.start, 2), 'e': round(w.end, 2)} for w in (s.words or [])]} for s in segs]
if os.environ.get('VK_VAD', '1') != '0':
    try:
        n = fix_starts([w for r in res for w in r['words']])
        for r in res:
            if r['words']: r['start'] = r['words'][0]['s']
        print(f'(단어 시작 보정 {n}개)', file=sys.stderr)
    except Exception as e:
        print(f'(단어 시작 보정 건너뜀: {e})', file=sys.stderr)
if t_from:
    for r in res:
        r['start'] = round(r['start'] + t_from, 2); r['end'] = round(r['end'] + t_from, 2)
        for w in r['words']: w['s'] = round(w['s'] + t_from, 2); w['e'] = round(w['e'] + t_from, 2)
json.dump(res, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for s in res: print(f"{s['start']:6.2f}-{s['end']:6.2f}{s['text']}")
os._exit(0)
