import os
import cv2
import pandas as pd
import numpy as np

DATA_DIR = "real_data"
FULL_FRAMES = os.path.join(DATA_DIR, "full_frames")
ROIS_FILE = os.path.join(DATA_DIR, "parking_spaces.txt")
EXCEL_FILE = os.path.join(DATA_DIR, "labels.csv")

OUT_DIR = os.path.join(DATA_DIR, "crops")
EMPTY_DIR = os.path.join(OUT_DIR, "empty")
OCC_DIR = os.path.join(OUT_DIR, "occupied")

os.makedirs(EMPTY_DIR, exist_ok=True)
os.makedirs(OCC_DIR, exist_ok=True)


quads = []
with open(ROIS_FILE, "r") as f:
    for line in f:
        if line.strip():
            nums = list(map(int, line.strip().split(",")))
            if len(nums) != 8:
                raise ValueError(f"Expected 8 numbers per line in {ROIS_FILE}, got: {line}")
            quad = np.array([
                [nums[0], nums[1]],
                [nums[2], nums[3]],
                [nums[4], nums[5]],
                [nums[6], nums[7]]
            ], dtype=np.float32)
            quads.append(quad)

df = pd.read_csv(EXCEL_FILE)


for idx, row in df.iterrows():
    filename = row["filename"]
    img_path = os.path.join(FULL_FRAMES, filename)
    img = cv2.imread(img_path)
    if img is None:
        print("Missing:", filename)
        continue

    for spot_index, quad in enumerate(quads):
        label_col = f"spot{spot_index+1}"
        label = str(row[label_col]).strip().lower() 

        width = int(max(np.linalg.norm(quad[0]-quad[1]), np.linalg.norm(quad[2]-quad[3])))
        height = int(max(np.linalg.norm(quad[0]-quad[3]), np.linalg.norm(quad[1]-quad[2])))

        dst = np.array([
            [0, 0],
            [width-1, 0],
            [width-1, height-1],
            [0, height-1]
        ], dtype=np.float32)

        M = cv2.getPerspectiveTransform(quad, dst)
        warp = cv2.warpPerspective(img, M, (width, height))

        crop_name = f"{os.path.splitext(filename)[0]}_spot{spot_index+1}.jpg"
        out_path = os.path.join(EMPTY_DIR if label=="empty" else OCC_DIR, crop_name)
        cv2.imwrite(out_path, warp)

print("Done preparing dataset!")
