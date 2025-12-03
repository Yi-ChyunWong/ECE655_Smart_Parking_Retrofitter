from picamera2 import Picamera2
import cv2
import os

picam2 = Picamera2()

full_res = (3280, 1600)

config = picam2.create_still_configuration(main={"size": full_res})
picam2.configure(config)

picam2.start()

base_dir = "/home/pi/garage_base"
os.makedirs(base_dir, exist_ok=True)
base_image_path = os.path.join(base_dir, "garage_empty.jpg")

frame = picam2.capture_array()
cv2.imwrite(base_image_path, frame)
print(f"Base image saved at: {base_image_path}")
