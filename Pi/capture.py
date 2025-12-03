from picamera2 import Picamera2
picam2 = Picamera2()
picam2.start()
picam2.capture_file("/home/pi/image.jpg")
picam2.stop()
print("Image saved to /home/pi/image.jpg")