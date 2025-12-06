# Smart Parking Retrofitter

## Description
The **Smart Parking Retrofitter** system is an all-in-one solution that allows parking lot maintainers to easily update parking lot capacity and availability information, and enables drivers to access that information on the go.

By using a **single camera for multi-space parking detection**, the system minimizes installation complexity—requiring only **one camera + processor unit per location**, making it ideal for retrofitting **existing parking lots** without major structural changes.

---

## How to Run the Project

### Mobile App
1. Install **[Node.js](https://nodejs.org/en/download)** on a host device (e.g., laptop).
2. Download **[Expo Go](https://expo.dev/go)** on your mobile device.
3. In the `ParkingFinder` directory, run:
    ```bash
    npm install
    npm start
    ```
4. Scan the QR code displayed in the terminal using the Expo Go app to launch the mobile app.

### Pi Setup
1. Setup a python venv, and install all the required pacakges using pip install: onnxruntime, cv2, picamera2
2. Connect the camera to the Pi, use capture.py to test the pi being captured, and camera_config.py to get the max width of specfiic cam used. 
3. Use capture_empty.py to set up the empty garage comparison. 
4. Setup the ML model, reference the section on ML model ussage
5. Run detection.py
6. (Optional) If need be, setup cron to execute boot.sh upon bootup, as well as running restart in the bin file every 12 hours. 

### ML Setup
1. Draw and label rectangles with the help of the see_rectangles.py script, and store the in the same format under ML Code/real_data/parking_spaces.txt
2. On the Pi, run capture_training_data.py, and verify you see all the garage_training_images in your folder
3. At this point we can move off the pi for faster training. Setup a venv again for python and install the packages listed in ML Code/requirements.txt. 
4. Move the folder to this type of folder structure, where full frames contains the training data. 
 ![Folder Screenshot](screenshot.png)


5. Run process_images.py to get the crops
6. Run train.py. You should get a .pth model now, as well as validation performance.  
7. Run model_conversion to get the ONNX version of the model, which can be used on the pi. 
8. (Optional) Run test_overall.py to get more information on model performance. 