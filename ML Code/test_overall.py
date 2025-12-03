import torch
import torch.nn as nn
from torchvision import datasets, transforms, models
from torch.utils.data import DataLoader
from sklearn.metrics import confusion_matrix, classification_report
import os
import numpy as np
import cv2

DATA_DIR = "real_data/crops"
MODEL_PATH = "models/parking_classifier.pth"
BATCH = 32
SAVE_MISCLASSIFIED = True
MISCLASSIFIED_DIR = "misclassified"

device = "cuda" if torch.cuda.is_available() else "cpu"

transform = transforms.Compose([
    transforms.Resize((128, 128)),
    transforms.ToTensor(),
    transforms.Normalize([0.5]*3, [0.5]*3)
])

dataset = datasets.ImageFolder(DATA_DIR, transform=transform)
loader = DataLoader(dataset, batch_size=BATCH, shuffle=False)
class_names = dataset.classes

model = models.mobilenet_v2(weights=None)
model.classifier[1] = nn.Linear(model.last_channel, 2)
model.load_state_dict(torch.load(MODEL_PATH, map_location=device))
model = model.to(device)
model.eval()

all_preds = []
all_labels = []

if SAVE_MISCLASSIFIED:
    os.makedirs(MISCLASSIFIED_DIR, exist_ok=True)
    for c in class_names:
        os.makedirs(os.path.join(MISCLASSIFIED_DIR, c), exist_ok=True)

with torch.no_grad():
    for imgs, labels in loader:
        imgs, labels = imgs.to(device), labels.to(device)
        outputs = model(imgs)
        preds = outputs.argmax(dim=1)
        all_preds.extend(preds.cpu().numpy())
        all_labels.extend(labels.cpu().numpy())
        if SAVE_MISCLASSIFIED:
            for i in range(len(labels)):
                if preds[i] != labels[i]:
                    img_np = imgs[i].cpu().numpy().transpose(1,2,0)
                    img_np = ((img_np * 0.5) + 0.5) * 255
                    img_np = img_np.astype(np.uint8)
                    filename = f"{class_names[labels[i]]}_{i}.jpg"
                    cv2.imwrite(os.path.join(MISCLASSIFIED_DIR, class_names[labels[i]], filename), cv2.cvtColor(img_np, cv2.COLOR_RGB2BGR))

all_preds = np.array(all_preds)
all_labels = np.array(all_labels)

overall_acc = (all_preds == all_labels).sum() / len(all_labels)
print(f"Overall Accuracy: {overall_acc:.4f}")

cm = confusion_matrix(all_labels, all_preds)
print("\nConfusion Matrix:")
print(cm)

report = classification_report(all_labels, all_preds, target_names=class_names)
print("\nClassification Report:")
print(report)
