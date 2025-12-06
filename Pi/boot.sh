#!/bin/bash

source /home/pi/onnx_env/bin/activate
cd /home/pi
python3 detection.py >> /home/pi/detection.log 2>&1
