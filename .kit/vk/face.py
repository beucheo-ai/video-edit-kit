# 얼굴 위치 추적 (Win/Mac 공통): python face.py <영상> <출력.json> [W H] [간격초=0.5]
# plan.json의 face 형식 [[t, 가운데x, 가운데y, 폭, 높이], ...] — 출력 해상도(W×H) 기준, 폭·높이는 머리 크기(mediapipe 얼굴 박스 ×1.324·×1.554 — Vision 결과와 맞춘 값).
# 얼굴이 안 잡힌 구간은 앞뒤 값으로 메우고, 한 번도 안 잡히면 실패(0 종료 아님).
import sys, os, json, subprocess
import numpy as np
import mediapipe as mp
from mediapipe.tasks import python as mpt
from mediapipe.tasks.python import vision

src, out = sys.argv[1], sys.argv[2]
W, H = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (1080, 1920)
step = float(sys.argv[5]) if len(sys.argv) > 5 else 0.5
model = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'models', 'blaze_face_short_range.tflite')

# plan 합성과 같은 방식(비율 유지로 채우고 가운데 자르기)으로 프레임을 뽑아 좌표계를 맞춘다
vf = f'fps=1/{step},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}'
# 프레임을 한꺼번에 메모리에 올리지 않고 하나씩 흘려 읽는다 (11분 영상 = 1360장 × 6MB ≈ 8GB 라서 메모리 8GB 이하 PC 에서 멈췄음)
FS = W * H * 3
proc = subprocess.Popen(['ffmpeg', '-v', 'error', '-nostdin', '-i', src, '-vf', vf, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
def frames():
    while True:
        buf = proc.stdout.read(FS)
        if len(buf) < FS: break
        yield np.frombuffer(buf, np.uint8).reshape(H, W, 3)
# 모델은 경로 대신 파일 내용으로 넘김 (Windows 의 mediapipe 는 한글 등 비ASCII 경로 파일을 못 열 수 있음)
det = vision.FaceDetector.create_from_options(vision.FaceDetectorOptions(
    base_options=mpt.BaseOptions(model_asset_buffer=open(model, 'rb').read()), min_detection_confidence=0.5))
rows = []
for i, frame in enumerate(frames()):
    r = det.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=frame))
    if r.detections:
        d = max(r.detections, key=lambda x: x.bounding_box.width * x.bounding_box.height).bounding_box  # 가장 큰 얼굴
        rows.append([round(i * step, 2), d.origin_x + d.width / 2, d.origin_y + d.height / 2, d.width, d.height])
    else:
        rows.append([round(i * step, 2), None])
n = len(rows)
proc.wait()
if proc.returncode not in (0, None) and not rows: sys.exit('ffmpeg 로 영상을 읽지 못함')
ok = [r for r in rows if r[1] is not None]
if not ok:
    sys.exit('얼굴을 한 번도 못 찾음')
for i, r in enumerate(rows):  # 못 찾은 곳 = 가장 가까운 찾은 값
    if r[1] is None:
        near = min(ok, key=lambda o: abs(o[0] - r[0]))
        rows[i] = [r[0]] + near[1:]
rows = [[r[0], round(r[1], 1), round(r[2], 1), round(r[3] * 1.324, 1), round(r[4] * 1.554, 1)] for r in rows]
json.dump(rows, open(out, 'w', encoding='utf-8'))
print(f'{n}프레임 중 {len(ok)}개에서 얼굴 찾음 → {out}')
