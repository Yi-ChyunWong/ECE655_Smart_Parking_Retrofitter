import os
import time
import cv2
import numpy as np
import onnxruntime as ort
import requests
from picamera2 import Picamera2
import base64


snapshot_dir = "/home/pi/garage_snapshots"
os.makedirs(snapshot_dir, exist_ok=True)
interval = 30  # seconds
threshold = 50  
parking_file = "/home/pi/parking_spaces.txt"
empty_ref_file = "/home/pi/garage_base/garage_empty.jpg"
onnx_model_path = "/home/pi/models/parking_classifier.onnx"
server_url = "http://3.151.51.243:5000"

quads = []
with open(parking_file, "r") as f:
    for line in f:
        if line.strip():
            nums = list(map(int, line.strip().split(",")))
            if len(nums) != 8:
                raise ValueError(f"Expected 8 numbers per line in {parking_file}, got: {line}")
            quad = np.array([
                [nums[0], nums[1]],
                [nums[2], nums[3]],
                [nums[4], nums[5]],
                [nums[6], nums[7]]
            ], dtype=np.float32)
            quads.append(quad)
print("Loaded parking spaces (quads):", quads)


empty_ref = cv2.imread(empty_ref_file)
if empty_ref is None:
    raise FileNotFoundError(f"Empty reference image not found: {empty_ref_file}")
empty_gray = cv2.cvtColor(empty_ref, cv2.COLOR_BGR2GRAY)


session = ort.InferenceSession(onnx_model_path)
input_name = session.get_inputs()[0].name

picam2 = Picamera2()

full_res = (3280, 1600)

config = picam2.create_still_configuration(main={"size": full_res})
picam2.configure(config)
picam2.start()

frame_count = 0
final_status = ["null", "null"]
while True:
    frame = picam2.capture_array()
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)


    diff = cv2.absdiff(gray, cv2.resize(empty_gray, (gray.shape[1], gray.shape[0])))
    _, thresh_img = cv2.threshold(diff, 30, 255, cv2.THRESH_BINARY)
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5,5))
    clean_mask = cv2.morphologyEx(thresh_img, cv2.MORPH_OPEN, kernel)

    for idx, quad in enumerate(quads):
        width = int(max(np.linalg.norm(quad[0]-quad[1]), np.linalg.norm(quad[2]-quad[3])))
        height = int(max(np.linalg.norm(quad[0]-quad[3]), np.linalg.norm(quad[1]-quad[2])))
        dst = np.array([
            [0,0],
            [width-1,0],
            [width-1,height-1],
            [0,height-1]
        ], dtype=np.float32)
        M = cv2.getPerspectiveTransform(quad, dst)
        warp = cv2.warpPerspective(frame, M, (width, height))


        roi_mask = cv2.warpPerspective(clean_mask, M, (width, height))
        motion_level = cv2.countNonZero(roi_mask)

        if motion_level > threshold:

            inp = cv2.resize(warp, (128,128))
            inp = inp.astype(np.float32)/255.0
            inp = (inp - 0.5)/0.5  
            inp = np.transpose(inp, (2,0,1))[np.newaxis,:,:,:] 

            pred = session.run(None, {input_name: inp})[0]
            label_idx = int(np.argmax(pred))
            status = "Occupied" if label_idx==1 else "Empty"
            color = (0,0,255) if label_idx==1 else (0,255,0)
        else:
            status = "Empty"
            color = (0,255,0)

        final_status[idx] = status
        pts = quad.astype(int)
        cv2.polylines(frame, [pts], isClosed=True, color=color, thickness=2)
        cv2.putText(frame, status, (pts[0][0], pts[0][1]-5),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.5, color, 2)
                    

    vehicles = sum(1 for s in final_status if s == "Occupied")
    vacancies = sum(1 for s in final_status if s == "Empty")
    levels = 1
    level_capacity = [len(final_status)]
    level_vehicles = [vehicles]
    level_vacancies = [vacancies]

    snapshot_path = os.path.join(snapshot_dir, f"current_image.jpg")
    cv2.imwrite(snapshot_path, frame)
    print(f"Saved snapshot: {snapshot_path}")
    print(f"Results {final_status}");
    
    garage_data = {
    "id": "Han",
    "state": "NC", 
    "country": "USA",
    "address": "Some Address",
    "latitude": 36.0,
    "longitude": -78.0,
    "capacity": len(final_status),
    "vehicles": vehicles,
    "vacancies": vacancies,
    "levels": levels,
    "level_capacity": level_capacity,
    "level_vehicles": level_vehicles,
    "level_vacancies": level_vacancies
    }

    try:
        resp = requests.post(server_url + "/parking/update", json=garage_data, timeout=5)
        print(f"UPDATE response: {resp.status_code}, {resp.text}")
    except Exception as e:
        print(f"Failed to POST garage update: {e}")

    
    try:
        with open(snapshot_path, "rb") as f:
            image_b64 = base64.b64encode(f.read()).decode('utf-8')
            data = {
                "id": "Han",
                "filename": snapshot_path.split("/")[-1],
                "image_b64": image_b64
            }
            response = requests.post(server_url + "/parking/image", json=data, timeout=5)
            print(f"POST response: {response.status_code}, {response.text}")
    except Exception as e:
        print(f"Failed to POST to server: {e}")
        
    frame_count += 1
    time.sleep(interval)
