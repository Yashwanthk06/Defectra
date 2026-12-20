DEFECTRA

Adaptive Human–AI Industrial Quality Inspection and Productivity Optimization System

Detect Defects. Reduce Workload. Improve Quality.

Defectra is a full-stack industrial quality inspection platform that combines computer vision, deep feature extraction, anomaly detection and adaptive human–AI decision-making to identify product defects.

The system analyzes product images, generates anomaly heatmaps, classifies products as normal or defective, and routes uncertain predictions for human review. It also provides inspection history, performance analytics and a dashboard for monitoring inspection activity.

⸻

1. Problem Statement

Traditional industrial quality inspection often depends on manual visual examination. This can be time-consuming, repetitive and inconsistent, particularly when inspecting large numbers of products.

Basic image-comparison techniques can also struggle to identify complex or localized defects.

Defectra addresses these challenges by combining deep-learning-based anomaly detection with an adaptive inspection workflow.

2. Proposed Solution

Defectra provides:

* Automated product image inspection.
* Deep feature extraction using a pretrained ResNet18 network.
* Patch-based anomaly detection using a PatchCore-inspired approach.
* Defect localization through anomaly heatmaps.
* Adaptive routing of predictions into automatic pass, human review and defect-flagged categories.
* Inspection history and human-review management.
* Model evaluation and performance analytics.
* A web-based interface for interacting with the inspection system.

3. System Architecture

                 USER
                   |
                   v
          REACT FRONTEND
           (Vite + TypeScript)
                   |
                   v
          NODE.JS + EXPRESS
             BACKEND API
                   |
          +--------+---------+
          |                  |
          v                  v
     MONGODB ATLAS       PYTHON FASTAPI
      DATABASE           ML SERVICE
                             |
                             v
                     IMAGE PREPROCESSING
                             |
                             v
                       RESNET18 CNN
                             |
                             v
                    FEATURE EXTRACTION
                             |
                             v
                    NORMAL MEMORY BANK
                             |
                             v
                   NEAREST NEIGHBOUR
                      COMPARISON
                             |
                    +--------+--------+
                    |                 |
                    v                 v
               ANOMALY SCORE     HEATMAP
                    |
                    v
             ADAPTIVE DECISION
                    |
          +---------+----------+
          |         |          |
          v         v          v
       AUTO PASS  HUMAN     DEFECT
                  REVIEW    FLAGGED

4. Technology Stack

Component	Technologies
Frontend	React, TypeScript, Vite
Styling	Tailwind CSS, shadcn/ui
Animations	Motion, GSAP
3D Visualization	Three.js, React Three Fiber
Charts	Recharts
Backend	Node.js, Express.js
Database	MongoDB Atlas, Mongoose
Authentication	JWT, bcrypt
Machine Learning	Python, PyTorch
Computer Vision	OpenCV, Pillow
ML API	FastAPI
Evaluation	Scikit-learn, NumPy, Pandas
Version Control	Git, GitHub

5. Machine Learning Methodology

Defectra implements two anomaly-detection approaches and a custom adaptive decision algorithm.

5.1 SSIM Baseline

Structural Similarity Index Measure (SSIM) is used as a traditional image-processing baseline.

The system creates a reference image from normal training images and compares the input image against that reference.

Anomaly score:

Anomaly Score = 1 - SSIM

A threshold calibrated using normal validation images determines the predicted category.

5.2 PatchCore-Inspired Anomaly Detection

The primary inspection engine uses a simplified PatchCore-inspired architecture.

Feature extraction

A pretrained ResNet18 convolutional neural network extracts deep image features.

* Input image size: 224 × 224.
* Feature extraction uses intermediate ResNet18 layers.
* Layer 2 and Layer 3 feature maps are combined.
* The resulting feature representation contains 784 spatial patches with 384 features per patch.

Memory bank construction

Normal training images are passed through the feature extractor. Their patch representations are collected to construct a normal-feature memory bank.

Random sampling reduces the memory bank to 5,000 feature vectors per product category.

Anomaly detection

For each input image:

1. Extract patch-level features.
2. Compare each patch with the normal memory bank.
3. Calculate Euclidean distances using nearest-neighbour comparison.
4. Use the maximum patch distance as the image-level anomaly score.
5. Generate an anomaly map for defect localization.
6. Compare the anomaly score with a validation-calibrated threshold.

The implementation is PatchCore-inspired rather than an exact reproduction of the original PatchCore method. It uses random memory-bank sampling instead of the original coreset selection approach.

5.3 Adaptive Human–AI Decision Engine

The adaptive decision engine uses the normalized anomaly score:

R = Anomaly Score / Calibrated Threshold

Condition	Decision	Risk
R < 0.8	AUTO_PASS	Low
0.8 ≤ R ≤ 1.2	HUMAN_REVIEW	Medium
R > 1.2	DEFECT_FLAGGED	High

The decision engine is a configurable rule-based policy. Its normalized score is not a probability of defect.

6. Dataset

The project uses the MVTec Anomaly Detection (MVTec AD) dataset for development and offline evaluation.

Three product categories were selected:

* Bottle
* Metal Nut
* Tile

Dataset distribution:

Category	Normal Training Images	Normal Test Images	Defective Test Images
Bottle	209	20	63
Metal Nut	220	22	93
Tile	230	33	84
Total	659	75	240

The normal training images are divided into training and validation subsets. The test images are kept separate for final evaluation.

Dataset licensing: MVTec AD has usage restrictions, including non-commercial research conditions. Users must obtain the dataset from its official source and verify that their intended use complies with the applicable licence. The dataset itself is not included in this repository.

7. Evaluation Results

The following results were obtained from the project’s offline evaluation on 315 test images.

7.1 Model Comparison

Metric	SSIM Baseline	PatchCore-Inspired
Accuracy	33.33%	91.43%
Precision	89.47%	98.63%
Recall	14.17%	90.00%
F1-score	24.46%	94.12%
AUROC	50.77%*	97.48%
True Positives	34	216
True Negatives	71	72
False Positives	4	3
False Negatives	206	24

The SSIM AUROC shown here is the weighted average of the three category-level AUROC values, not a separately computed pooled overall AUROC.

7.2 Product-wise Performance

Product	Accuracy	Precision	Recall	F1-score
Bottle	97.59%	98.41%	98.41%	98.41%
Metal Nut	92.17%	100.00%	90.32%	94.92%
Tile	86.32%	97.22%	83.33%	89.74%

7.3 Inference Performance

Product	Average Inference Time
Bottle	70.12 ms
Metal Nut	87.44 ms
Tile	103.28 ms
Overall	88.76 ms

These are local CPU benchmark measurements of the inference pipeline, not end-to-end website response times.

7.4 Adaptive Decision Evaluation

Decision	Number of Images
Automatic Pass	17
Human Review	161
Defect Flagged	137
Total	315

The offline adaptive policy routed all 24 false negatives from the underlying model evaluation into human review.

The estimated potential manual inspection workload reduction was 48.89%, under the assumption that defect-flagged items do not require manual confirmation.

This is a policy-based estimate, not an experimentally measured productivity improvement. Actual human review accuracy and inspection-time savings have not yet been established through an independent human study.

8. Application Modules

Industrial Command Center

Provides a dashboard containing inspection statistics, recent activity, product monitoring and review information.

Inspection Workstation

Allows users to upload product images, select product categories and receive automated inspection results with anomaly visualizations.

Anomaly Visualization

Displays the original image, anomaly heatmap and overlay to help interpret localized differences.

Inspection History

Stores and displays previous inspection records, including prediction results and inspection details.

Human Review

Allows inspectors to review uncertain predictions and submit final decisions with optional remarks.

Model Analytics

Displays model performance, SSIM comparison, confusion matrix, product-wise evaluation, inference timing and adaptive inspection statistics.

9. Project Structure

Defectra/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── public/
│   │   └── analytics/
│   ├── src/
│   │   ├── animations/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── types/
│   ├── package.json
│   └── .env.example
│
├── ml/
│   ├── api/
│   ├── evaluation/
│   ├── inference/
│   ├── preprocessing/
│   ├── training/
│   └── utils/
│
├── documentation/
│   ├── benchmarks/
│   ├── code0/
│   ├── graphs/
│   └── screenshots/
│
├── dataset/                 # Local dataset, not committed
├── models/                  # Generated model artifacts, not committed
├── .gitignore
└── README.md

10. Installation and Setup

Prerequisites

* Python 3.13
* Node.js and npm
* Git
* MongoDB Atlas account
* VS Code

Step 1: Clone the repository

git clone https://github.com/Yashwanthk06/Defectra.git
cd Defectra

Step 2: Set up the Python environment

On Windows PowerShell:

py -3.13 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip

Install CPU-compatible PyTorch:

python -m pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu

Install the supporting dependencies:

python -m pip install numpy pandas matplotlib seaborn opencv-python pillow scikit-learn scipy tqdm scikit-image fastapi uvicorn python-multipart

Step 3: Prepare the dataset and models

Obtain the MVTec AD dataset separately and place the selected product categories in the local dataset/ directory.

Generate the dataset splits:

python ml/preprocessing/dataset_split.py

Generate the SSIM reference images and thresholds:

python ml/training/ssim_baseline.py
python ml/training/ssim_calibration.py

Build the PatchCore-inspired memory banks:

python ml/training/build_memory_bank.py

Calibrate PatchCore-inspired thresholds:

python ml/training/patchcore_calibration.py

Evaluate the model:

python ml/evaluation/evaluate_ssim.py
python ml/evaluation/evaluate_patchcore.py
python ml/evaluation/evaluate_adaptive.py

Export the analytics data:

python ml/evaluation/export_analytics.py

The generated reference images, thresholds and memory banks are stored locally under models/. They are intentionally excluded from Git.

Step 4: Configure the backend

cd backend
npm ci

Create a .env file using .env.example as a reference.

Configure the following environment variables with your own values:

PORT=5000
NODE_ENV=development
ML_API_URL=http://127.0.0.1:8000
FRONTEND_URL=http://localhost:5173
MONGODB_URI=your_mongodb_connection_string
DNS_SERVERS=8.8.8.8,8.8.4.4
JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=24h

Never commit actual credentials or .env files.

Step 5: Configure the frontend

cd frontend
npm ci

Create a .env file:

VITE_API_URL=http://127.0.0.1:5000/api

Step 6: Run the application

Start all three services in separate terminals from the project root.

Terminal 1 — ML API

.\.venv\Scripts\Activate.ps1
python -m uvicorn ml.api.main:app --host 127.0.0.1 --port 8000

Terminal 2 — Backend

cd backend
npm run dev

Terminal 3 — Frontend

cd frontend
npm run dev

Open the frontend:

http://localhost:5173

The ML API documentation is available locally at:

http://127.0.0.1:8000/docs

11. API Overview

Method	Endpoint	Description
POST	/api/auth/register	Register an inspector
POST	/api/auth/login	Authenticate a user
GET	/api/auth/me	Retrieve authenticated user
GET	/api/ml/health	Check ML service health
GET	/api/products	Retrieve supported product categories
POST	/api/inspections	Submit an image for inspection
GET	/api/inspections	Retrieve inspection history
GET	/api/inspections/:id	Retrieve an inspection
GET	/api/reviews/pending	Retrieve pending reviews
PATCH	/api/reviews/:id	Submit a human review
GET	/api/dashboard	Retrieve dashboard statistics

Protected endpoints require a valid JWT bearer token.

12. Security and Validation

The application includes:

* JWT-based authentication.
* Password hashing using bcrypt.
* Protected inspection and review endpoints.
* File type and file size validation.
* Image dimension and decompression checks in the ML service.
* Request rate limiting.
* CORS configuration.
* Security headers through Helmet.
* Environment-based configuration for sensitive values.
* Owner-based access restrictions for inspection records.

13. Limitations and Future Scope

Current limitations:

* Evaluation is based on three MVTec AD product categories.
* The primary model is a simplified PatchCore-inspired implementation.
* Performance on real factory camera images has not yet been independently validated.
* The adaptive decision boundaries are configurable rules, not learned probabilities.
* Human-review productivity improvements have not yet been experimentally measured.
* The current system is designed as a CPU-compatible prototype and may require further optimization for large-scale industrial deployment.

Possible future improvements:

* Custom product registration and normal-image memory-bank generation.
* Evaluation on real industrial production images.
* Independently measured human inspection benchmarks.
* Improved memory-bank selection and inference optimization.
* Deployment with scalable model-serving infrastructure.
* Intelligent quality-control assistance and trend analysis.

14. Code0 Development Workflow

Code0 was part of the intended development workflow for the internship assessment.

Document only the activities that were genuinely completed using the extension. Include the actual prompts, actions, generated or reviewed changes, independent verification and screenshots in documentation/code0/.

Do not represent work completed with other tools as Code0-generated work.

15. Project Status

Defectra’s main application modules and ML evaluation pipeline have been implemented.

The repository contains the application source code and exported aggregate analytics. Dataset files and generated model artifacts must be prepared locally before running the complete ML inspection pipeline.

Project: Defectra
Developer: Yashwanth K
GitHub: https://github.com/Yashwanthk06/Defectra

⸻

Defectra — Detect Defects. Reduce Workload. Improve Quality.
