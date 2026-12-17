import torch
import torch.nn as nn
import torch.nn.functional as F

from torchvision.models import (
    resnet18,
    ResNet18_Weights
)


class FeatureExtractor(nn.Module):

    def __init__(self):

        super().__init__()

        model = resnet18(
            weights=ResNet18_Weights.DEFAULT
        )

        self.initial_layers = nn.Sequential(
            model.conv1,
            model.bn1,
            model.relu,
            model.maxpool,
            model.layer1
        )

        self.layer2 = model.layer2
        self.layer3 = model.layer3

        # Freeze pretrained parameters
        for parameter in self.parameters():
            parameter.requires_grad = False

        self.eval()

    @torch.inference_mode()
    def forward(self, images):

        x = self.initial_layers(images)

        features2 = self.layer2(x)

        features3 = self.layer3(features2)

        features3 = F.interpolate(
            features3,
            size=features2.shape[-2:],
            mode="bilinear",
            align_corners=False
        )

        combined = torch.cat(
            [features2, features3],
            dim=1
        )

        # Aggregate neighbouring spatial features
        combined = F.avg_pool2d(
            combined,
            kernel_size=3,
            stride=1,
            padding=1
        )

        batch, channels, height, width = combined.shape

        patches = combined.permute(
            0, 2, 3, 1
        ).reshape(
            batch, height * width, channels
        )

        return patches, (height, width)