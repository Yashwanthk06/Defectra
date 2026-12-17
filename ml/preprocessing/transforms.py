from torchvision import transforms
from PIL import Image

IMAGE_SIZE = 224

# ImageNet normalization values
MEAN = [0.485, 0.456, 0.406]
STD = [0.229, 0.224, 0.225]

# Preprocessing pipeline
image_transform = transforms.Compose([
    transforms.Resize((IMAGE_SIZE, IMAGE_SIZE)),
    transforms.ToTensor(),
    transforms.Normalize(mean=MEAN, std=STD)
])


def preprocess_image(image_path):

    with Image.open(image_path) as image:
        image = image.convert("RGB")
        tensor = image_transform(image)

    return tensor