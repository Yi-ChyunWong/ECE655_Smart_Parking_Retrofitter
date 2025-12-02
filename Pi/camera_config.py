from picamera2 import Picamera2
picam2 = Picamera2()

camera_info = picam2.camera_properties
print(camera_info)
