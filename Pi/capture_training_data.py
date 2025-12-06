from picamera2 import Picamera2
import cv2
import numpy as np
import os
import time
from datetime import datetime
import csv

save_dir = "/home/pi/garage_training_images"
os.makedirs(save_dir, exist_ok=True)

interval = 10
num_images = 1000  
threshold = 50

empty_image_path = "/home/pi/garage_base/garage_empty.jpg"
parking_file = "/home/pi/parking_spaces.txt"
csv_file = os.path.join(save_dir, "labels.csv")

# Load empty reference image
empty_ref = cv2.imread(empty_image_path)
if empty_ref is None:
    raise FileNotFoundError(f"Empty reference image not found at {empty_image_path}")
empty_gray = cv2.cvtColor(empty_ref, cv2.COLOR_BGR2GRAY)

# Load quadrilateral parking spaces
parking_spaces = []
if os.path.exists(parking_file):
    with open(parking_file, "r") as f:
        for line in f:
            nums = list(map(int, line.strip().split(",")))
            if len(nums) != 8:
                raise ValueError(f"Expected 8 numbers per line in {parking_file}, got: {line}")
            quad = np.array([
                [nums[0], nums[1]],
                [nums[2], nums[3]],
                [nums[4], nums[5]],
                [nums[6], nums[7]]
            ], dtype=np.int32)
            parking_spaces.append(quad)
else:
    raise FileNotFoundError(f"Parking coordinates file not found at {parking_file}")

print("Parking spots loaded:", parking_spaces)

# Initialize CSV
if not os.path.exists(csv_file):
    with open(csv_file, "w", newline="") as f:
        writer = csv.writer(f)
        header = ["filename"] + [f"spot{i+1}" for i in range(len(parking_spaces))]
        writer.writerow(header)

# Initialize Picamera2
picam2 = Picamera2()
full_res = (3280, 1600)
config = picam2.create_still_configuration(main={"size": full_res})
picam2.configure(config)
picam2.start()
time.sleep(2)

# Capture loop
for i in range(num_images):
    frame = picam2.capture_array()
    filename = f"garage_{i:05d}.jpg"
    filepath = os.path.join(save_dir, filename)

    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    diff = cv2.absdiff(gray, empty_gray)
    _, thresh_img = cv2.threshold(diff, 30, 255, cv2.THRESH_BINARY)
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5,5))
    clean_mask = cv2.morphologyEx(thresh_img, cv2.MORPH_OPEN, kernel)

    labels = []
    for idx, quad in enumerate(parking_spaces):
        # Create mask for this quad
        mask = np.zeros(gray.shape, dtype=np.uint8)
        cv2.fillPoly(mask, [quad], 255)
        roi = cv2.bitwise_and(clean_mask, clean_mask, mask=mask)
        motion_level = cv2.countNonZero(roi)
        print(motion_level)
        
        if motion_level > threshold:
            labels.append("Occupied")
            color = (0, 0, 255)
        else:
            labels.append("Empty")
            color = (0, 255, 0)

    cv2.imwrite(filepath, frame)
    print(f"[{i+1}/{num_images}] Saved {filepath} | Labels: {labels}")

    with open(csv_file, "a", newline="") as f:
        writer = csv.writer(f)
        writer.writerow([filename] + labels)

    time.sleep(interval)

print("Image capture complete. All images and labels saved.")
