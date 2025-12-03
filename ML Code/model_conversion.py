import torch
from torchvision import models
import torch.nn as nn

# --- Load your trained model ---
MODEL_PATH = "models/parking_classifier.pth"
device = "cpu"  # ONNX export works fine on CPU

model = models.mobilenet_v2(weights=None)
model.classifier[1] = nn.Linear(model.last_channel, 2)
model.load_state_dict(torch.load(MODEL_PATH, map_location=device))
model.eval()

# --- Dummy input matching training shape ---
dummy_input = torch.randn(1, 3, 128, 128)  # batch_size=1, 3 channels, 128x128

# --- Export to ONNX ---
ONNX_PATH = "parking_classifier.onnx"
torch.onnx.export(
    model,
    dummy_input,
    ONNX_PATH,
    export_params=True,
    opset_version=17,            # ONNX opset; 17 is fine for PyTorch 2.x
    do_constant_folding=True,
    input_names=['input'],
    output_names=['output'],
    dynamic_axes={'input': {0: 'batch_size'}, 'output': {0: 'batch_size'}}
)

print(f"Model exported to {ONNX_PATH}")
