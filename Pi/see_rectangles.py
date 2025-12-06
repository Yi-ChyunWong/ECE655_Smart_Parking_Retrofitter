import cv2
import numpy as np

IMAGE_PATH = "garage_base/garage_empty.jpg"
RECT_FILE = "parking_spaces.txt"
OUTPUT_PATH = "visualized_parking_spaces.jpg"


img = cv2.imread(IMAGE_PATH)
if img is None:
    raise FileNotFoundError(f"Could not open image: {IMAGE_PATH}")


polygons = []
with open(RECT_FILE, "r") as f:
    for line in f:
        nums = list(map(int, line.strip().split(",")))
        if len(nums) == 8:
            pts = np.array([
                [nums[0], nums[1]],
                [nums[2], nums[3]],
                [nums[4], nums[5]],
                [nums[6], nums[7]]
            ], dtype=np.int32)
            polygons.append(pts)

for i, poly in enumerate(polygons):
    cv2.polylines(img, [poly], isClosed=True, color=(0, 255, 0), thickness=2)
    cx = int(np.mean(poly[:, 0]))
    cy = int(np.mean(poly[:, 1]))
    cv2.putText(img, str(i), (cx, cy),
                cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0,255,0), 2)

cv2.imwrite(OUTPUT_PATH, img)
print(f"Saved visualization to {OUTPUT_PATH}")