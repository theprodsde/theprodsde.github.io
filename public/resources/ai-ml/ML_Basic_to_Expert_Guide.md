# 🧠 Machine Learning: From Zero to Expert
### Train → Benchmark → Deploy → Serve → Test (every major model, explained to a 10‑year‑old *and* to an expert)

> **How to use this guide**
> Every model section uses the same layout so you always know where to look:
>
> | Block | What it gives you |
> |---|---|
> | 🧒 **Explain like I'm 10** | The intuition, no math |
> | 🏗️ **Architecture (Mermaid)** | A picture of how data flows through the model |
> | 🔑 **Key concepts** | The vocabulary and math ideas you must know |
> | 🏋️ **Train it** | Minimal, runnable code |
> | ⚖️ **Pros / Cons** | When it shines, when it hurts |
> | 🎯 **Use cases** | Real-world problems it solves |
> | 📏 **Benchmark** | Which metrics to track and the baselines to beat |
> | 🚀 **Deploy & serve** | How to save, load, and serve it locally |
> | 🎓 **Expert checklist** | What a senior practitioner should know cold |

---

## 📚 Table of Contents

1. [The Learning Roadmap](#1-the-learning-roadmap)
2. [Set Up Your Local Lab](#2-set-up-your-local-lab)
3. [The Big Picture: What *is* ML?](#3-the-big-picture-what-is-ml)
4. [Core Concepts Every Model Shares](#4-core-concepts-every-model-shares)
5. [Classical Supervised Models](#5-classical-supervised-models)
   - 5.1 Linear Regression · 5.2 Logistic Regression · 5.3 k‑Nearest Neighbors · 5.4 Naive Bayes · 5.5 Support Vector Machines · 5.6 Decision Trees · 5.7 Random Forest · 5.8 Gradient Boosting (XGBoost / LightGBM / CatBoost)
6. [Unsupervised Models](#6-unsupervised-models)
   - 6.1 K‑Means · 6.2 DBSCAN · 6.3 PCA · 6.4 Anomaly Detection (Isolation Forest)
7. [Deep Learning Models](#7-deep-learning-models)
   - 7.1 MLP · 7.2 CNN · 7.3 RNN / LSTM / GRU · 7.4 Transformer · 7.5 Autoencoder / VAE · 7.6 Graph Neural Network
8. [Generative & Foundation Models](#8-generative--foundation-models)
   - 8.1 GAN · 8.2 Diffusion · 8.3 Large Language Models (pre‑train, fine‑tune, LoRA, RAG)
9. [Reinforcement Learning](#9-reinforcement-learning)
   - 9.1 Q‑Learning / DQN · 9.2 Policy Gradient / PPO
10. [Benchmarking Models the Right Way](#10-benchmarking-models-the-right-way)
11. [Deploying Models Locally](#11-deploying-models-locally)
12. [Serving Models (APIs, Batching, Scaling)](#12-serving-models)
13. [Testing ML Systems](#13-testing-ml-systems)
14. [Monitoring & MLOps](#14-monitoring--mlops)
15. [The Expert Checklist & Capstone Projects](#15-the-expert-checklist--capstone-projects)

---

## 1. The Learning Roadmap

🧒 **Like I'm 10:** Learning ML is like learning to cook. First you learn what ingredients are (data), then simple recipes (linear models), then fancy dishes (neural networks), and finally how to run a restaurant (deployment and serving) so other people can eat your food.

```mermaid
flowchart LR
    A["🧮 Math & Python<br/>basics"] --> B["📊 Data handling<br/>pandas, numpy"]
    B --> C["📈 Classical ML<br/>linear, trees, SVM"]
    C --> D["🌲 Ensembles<br/>RF, XGBoost"]
    C --> E["🔍 Unsupervised<br/>K-Means, PCA"]
    D --> F["🧠 Deep Learning<br/>MLP, CNN, RNN"]
    F --> G["⚡ Transformers"]
    G --> H["🎨 Generative AI<br/>GAN, Diffusion, LLM"]
    F --> I["🎮 Reinforcement<br/>Learning"]
    D --> J["🚀 Deploy & Serve"]
    H --> J
    I --> J
    J --> K["🛡️ Test, Monitor,<br/>MLOps"]
```

### Suggested timeline

| Stage | Duration | Goal | Milestone project |
|---|---|---|---|
| Foundations | 3–4 weeks | Python, NumPy, pandas, linear algebra, probability, calculus intuition | Clean & visualize a messy CSV |
| Classical ML | 4–6 weeks | Train/evaluate every model in Section 5–6 | Kaggle "Titanic" + "House Prices" |
| Deep Learning | 6–8 weeks | PyTorch, CNN, RNN, Transformer from scratch | Image classifier + text classifier |
| Generative / LLM | 4–6 weeks | Fine‑tune with LoRA, build RAG, train a tiny diffusion model | Chat-with-your-docs app |
| MLOps & Serving | 3–4 weeks | ONNX, FastAPI, Docker, Triton, vLLM, monitoring | Fully served model with load tests & dashboard |

---

## 2. Set Up Your Local Lab

🧒 **Like I'm 10:** Before building LEGO you need a table, a box for pieces, and instructions. Your computer needs the same: Python (the table), libraries (the LEGO pieces), and notebooks (the instruction book you write yourself).

```bash
# 1. Create an isolated environment
python -m venv ml-env
# Windows:  ml-env\Scripts\activate
# Mac/Linux: source ml-env/bin/activate

# 2. Core stack
pip install numpy pandas matplotlib seaborn scikit-learn jupyterlab

# 3. Boosting
pip install xgboost lightgbm catboost

# 4. Deep learning (choose the CUDA build from pytorch.org if you have an NVIDIA GPU)
pip install torch torchvision torchaudio

# 5. NLP / LLM
pip install transformers datasets accelerate peft trl bitsandbytes evaluate diffusers sentence-transformers openai

# 6. Reinforcement learning
pip install gymnasium stable-baselines3

# 7. Deployment, serving, testing
pip install fastapi uvicorn[standard] pydantic python-multipart onnx onnxruntime skl2onnx onnxmltools joblib \
            mlflow bentoml pytest httpx locust evidently tabulate
```

```mermaid
flowchart TB
    subgraph Local_Machine["💻 Your Local Machine"]
        PY["Python venv"] --> NB["JupyterLab<br/>experiments"]
        PY --> LIB["Libraries<br/>sklearn · torch · HF"]
        NB --> TRK["MLflow<br/>experiment tracking"]
        NB --> ART["Saved models<br/>.joblib · .onnx · .pt"]
        ART --> API["FastAPI / BentoML<br/>server"]
        API --> DOCK["Docker container"]
        DOCK --> TEST["pytest + Locust<br/>tests"]
    end
```

**Recommended project layout**

```
ml-project/
├── data/            # raw/ and processed/ (never commit large data)
├── notebooks/       # exploration
├── src/
│   ├── train.py     # training entry point
│   ├── features.py  # feature engineering
│   ├── evaluate.py  # metrics & benchmarks
│   └── serve.py     # FastAPI app
├── models/          # saved artifacts
├── tests/           # pytest unit/integration/model tests
├── Dockerfile
└── requirements.txt
```

---

## 3. The Big Picture: What *is* ML?

🧒 **Like I'm 10:** Normal programming is like giving a robot a recipe: "if the fruit is yellow and long, it's a banana." Machine learning is like showing the robot 1,000 pictures of fruit with labels and letting it **figure out the recipe by itself**. Then, when you show it a new fruit, it guesses using the rule it discovered.

```mermaid
flowchart LR
    subgraph Traditional["Traditional Programming"]
        D1["Data"] --> P1["Program<br/>hand-written rules"]
        R1["Rules"] --> P1
        P1 --> O1["Answers"]
    end
    subgraph ML["Machine Learning"]
        D2["Data"] --> P2["Learning<br/>algorithm"]
        A2["Answers / labels"] --> P2
        P2 --> R2["Rules = trained model"]
    end
```

### The three main families

| Family | 🧒 Like I'm 10 | Has labels? | Examples |
|---|---|---|---|
| **Supervised** | A teacher shows you answers while you practice | ✅ Yes | Spam detection, price prediction |
| **Unsupervised** | You sort a pile of toys into groups without being told the groups | ❌ No | Customer segments, anomaly detection |
| **Reinforcement** | You learn a video game by trying moves and getting points | 🎯 Rewards | Robotics, game AI, RLHF for LLMs |
| *Self‑supervised* | You hide a word in a sentence and guess it — the data labels itself | 🔁 Auto | GPT/BERT pre‑training, contrastive learning |

### The ML lifecycle (what *actually* happens end‑to‑end)

```mermaid
flowchart LR
    A["1. Define problem<br/>& metric"] --> B["2. Collect data"]
    B --> C["3. Clean & explore<br/>EDA"]
    C --> D["4. Feature<br/>engineering"]
    D --> E["5. Split<br/>train/val/test"]
    E --> F["6. Train models"]
    F --> G["7. Evaluate &<br/>benchmark"]
    G -->|not good enough| D
    G --> H["8. Package<br/>save artifact"]
    H --> I["9. Deploy & serve"]
    I --> J["10. Monitor"]
    J -->|drift detected| B
```

---

## 4. Core Concepts Every Model Shares

### 4.1 Features, labels, and models
🧒 **Features** are the clues (size, color, weight). The **label** is the answer (apple or orange). The **model** is the detective who learns which clues matter.

### 4.2 Loss function
🧒 A score of "how wrong am I?" Lower is better. Like counting how many darts missed the bullseye and by how far.

| Task | Common losses |
|---|---|
| Regression | MSE, MAE, Huber |
| Binary classification | Binary cross‑entropy (log loss), hinge |
| Multi‑class | Categorical cross‑entropy |
| Ranking / embeddings | Contrastive, triplet, InfoNCE |
| Generative | Adversarial loss, ELBO, denoising MSE |

### 4.3 Gradient descent (how models learn)
🧒 You're blindfolded on a hill and want to reach the bottom. You feel the slope with your feet and take a small step downhill. Repeat. The step size is the **learning rate** — too big and you jump past the valley, too small and it takes forever.

```mermaid
flowchart LR
    A["Initialize weights<br/>randomly"] --> B["Forward pass:<br/>make prediction"]
    B --> C["Compute loss"]
    C --> D["Backward pass:<br/>compute gradients"]
    D --> E["Update weights<br/>w = w - lr x grad"]
    E -->|repeat for N epochs| B
    E --> F["Converged model"]
```

Variants to know: **SGD, Momentum, RMSProp, Adam, AdamW**, learning‑rate schedules (step, cosine, warm‑up, one‑cycle).

### 4.4 Overfitting vs underfitting (bias–variance trade‑off)
🧒 **Underfitting** = you studied too little and fail every test. **Overfitting** = you memorized last year's exam word for word and fail when questions change. **Good fit** = you understood the ideas.

```mermaid
flowchart LR
    U["Underfit<br/>high bias<br/>train bad, test bad"] --> G["Good fit<br/>train good, test good"]
    G --> O["Overfit<br/>high variance<br/>train great, test bad"]
```

**Fixes for overfitting:** more data, regularization (L1/L2, dropout, weight decay), simpler model, early stopping, data augmentation, cross‑validation.
**Fixes for underfitting:** more features, bigger model, train longer, less regularization.

### 4.5 Train / validation / test split & cross‑validation
🧒 Practice questions (train), quiz (validation) to adjust how you study, and the final exam (test) you only look at **once**.

```mermaid
flowchart TB
    D["Full dataset"] --> TR["Train 70%"]
    D --> VA["Validation 15%"]
    D --> TE["Test 15%<br/>touch once!"]
    TR --> CV["K-Fold CV:<br/>rotate which fold<br/>is validation"]
```

### 4.6 Evaluation metrics cheat sheet

| Task | Metric | 🧒 Meaning |
|---|---|---|
| Regression | MAE / RMSE / R² | How far off are guesses on average |
| Classification | Accuracy | % correct (misleading on imbalanced data!) |
| | Precision | When I say "spam", how often am I right? |
| | Recall | Of all real spam, how much did I catch? |
| | F1 | Balance of precision & recall |
| | ROC‑AUC / PR‑AUC | Ranking quality across all thresholds |
| Clustering | Silhouette, Davies‑Bouldin | Are groups tight and far apart? |
| Ranking | NDCG, MAP, MRR | Are the best items at the top? |
| Generation | BLEU, ROUGE, perplexity, FID, human eval / LLM‑as‑judge | Is output good and realistic? |

### 4.7 Feature engineering & preprocessing
- **Scaling:** StandardScaler, MinMaxScaler (required for KNN, SVM, neural nets, linear models with regularization)
- **Encoding:** one‑hot, ordinal, target encoding, embeddings
- **Missing values:** imputation (mean/median/KNN/iterative), missing indicators
- **Text:** tokenization, TF‑IDF, embeddings
- **Leakage:** never let information from the test set (or the future) sneak into training — always fit preprocessors inside a `Pipeline`.

### 4.8 Hyperparameters vs parameters
🧒 **Parameters** are what the model learns by itself (like muscle memory). **Hyperparameters** are settings *you* choose before training (like how many hours to practice). Tune them with Grid Search, Random Search, or Bayesian optimization (Optuna).

### 🎓 Expert checklist — foundations
- [ ] Derive gradient of MSE and cross‑entropy by hand
- [ ] Explain bias–variance decomposition mathematically
- [ ] Know when accuracy lies (class imbalance) and which metric to pick
- [ ] Build leak‑proof `Pipeline` + `ColumnTransformer`
- [ ] Stratified, grouped, and time‑series cross‑validation
- [ ] Calibration (Platt scaling, isotonic), threshold tuning
- [ ] Statistical significance of model comparisons (paired t‑test, bootstrap CIs, McNemar)
- [ ] Reproducibility: seeds, data versioning (DVC), environment pinning


---

## 5. Classical Supervised Models

> **Shared setup used by the code below**
> ```python
> from sklearn.datasets import load_breast_cancer, fetch_california_housing
> from sklearn.model_selection import train_test_split
> X_clf, y_clf = load_breast_cancer(return_X_y=True)           # binary classification
> X_reg, y_reg = fetch_california_housing(return_X_y=True)     # regression
> Xc_tr, Xc_te, yc_tr, yc_te = train_test_split(X_clf, y_clf, test_size=0.2, stratify=y_clf, random_state=42)
> Xr_tr, Xr_te, yr_tr, yr_te = train_test_split(X_reg, y_reg, test_size=0.2, random_state=42)
> ```

---

### 5.1 Linear Regression

🧒 **Like I'm 10:** You plot kids' ages and heights as dots on paper, then lay a ruler so it goes through the middle of the dots as best as possible. Now, for any age, you can read the ruler to guess the height. That ruler is linear regression.

🏗️ **Architecture**
```mermaid
flowchart LR
    X1["x1: rooms"] -->|w1| S["Σ weighted sum<br/>+ bias b"]
    X2["x2: age"] -->|w2| S
    X3["x3: location"] -->|w3| S
    S --> Y["ŷ = w·x + b<br/>predicted price"]
    Y --> L["Loss: MSE<br/>(y - ŷ)²"]
    L -.->|"gradient or<br/>closed form"| S
```

🔑 **Key concepts**
- Equation: `ŷ = w₁x₁ + … + wₙxₙ + b`
- Solved by **Ordinary Least Squares** (closed form `w = (XᵀX)⁻¹Xᵀy`) or gradient descent
- Assumptions: linearity, independent errors, homoscedasticity, normal residuals, no strong multicollinearity
- Regularization: **Ridge (L2)** shrinks weights, **Lasso (L1)** zeros some out (feature selection), **ElasticNet** mixes both
- Interpret coefficients only after scaling and checking collinearity (VIF)

🏋️ **Train it**
```python
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import Ridge
from sklearn.metrics import mean_squared_error, r2_score
import joblib, numpy as np

model = make_pipeline(StandardScaler(), Ridge(alpha=1.0))
model.fit(Xr_tr, yr_tr)
pred = model.predict(Xr_te)
print("RMSE:", np.sqrt(mean_squared_error(yr_te, pred)), "R2:", r2_score(yr_te, pred))
joblib.dump(model, "models/linreg.joblib")
```

| ⚖️ Pros | ⚖️ Cons |
|---|---|
| Very fast, tiny, fully interpretable | Only captures linear relationships (unless you engineer features) |
| Strong baseline, little tuning | Sensitive to outliers and multicollinearity |
| Closed‑form solution, stable | Extrapolates blindly |

🎯 **Use cases:** price/demand forecasting baselines, A/B test effect estimation, econometrics, sales vs. ad‑spend analysis.

📏 **Benchmark:** RMSE, MAE, R², residual plots. Baseline to beat: *predict the mean* (`DummyRegressor`).

🚀 **Deploy & serve:** `joblib` → FastAPI (Section 12). Can also export to ONNX with `skl2onnx`; latency is microseconds.

🎓 **Expert checklist**
- [ ] Derive OLS normal equations & gradient descent update
- [ ] Explain Ridge as a Gaussian prior, Lasso as a Laplace prior (MAP view)
- [ ] Diagnose heteroscedasticity, use robust regression (Huber, RANSAC)
- [ ] Polynomial/spline features, interaction terms
- [ ] Generalized Linear Models (Poisson, Gamma, Tweedie)

---

### 5.2 Logistic Regression

🧒 **Like I'm 10:** It's like linear regression, but instead of guessing a number, it guesses a **chance** between 0% and 100% — "There's a 90% chance this email is spam." It squeezes the ruler's output through an S‑shaped slide (the sigmoid) so it always lands between 0 and 1.

🏗️ **Architecture**
```mermaid
flowchart LR
    X["Features x"] --> Z["z = w·x + b"]
    Z --> SIG["Sigmoid σ(z)<br/>= 1 / (1 + e^-z)"]
    SIG --> P["P(class = 1)"]
    P --> T{"p > threshold?"}
    T -->|yes| C1["Class 1"]
    T -->|no| C0["Class 0"]
```

🔑 **Key concepts**
- Outputs **log‑odds** → probability via sigmoid; multiclass via **softmax**
- Loss: **binary cross‑entropy** (log loss); convex → one global minimum
- Regularization `C` (inverse strength), `penalty='l1'|'l2'|'elasticnet'`
- Coefficients = change in log‑odds per unit feature (odds ratio = `e^w`)
- Threshold tuning matters as much as training

🏋️ **Train it**
```python
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, roc_auc_score

clf = make_pipeline(StandardScaler(), LogisticRegression(C=1.0, max_iter=1000))
clf.fit(Xc_tr, yc_tr)
proba = clf.predict_proba(Xc_te)[:, 1]
print(classification_report(yc_te, proba > 0.5), "AUC:", roc_auc_score(yc_te, proba))
joblib.dump(clf, "models/logreg.joblib")
```

| ⚖️ Pros | ⚖️ Cons |
|---|---|
| Interpretable, well‑calibrated probabilities | Linear decision boundary |
| Fast to train and serve | Needs feature engineering for complex patterns |
| Works well with sparse high‑dim data (text) | Struggles with heavy class imbalance without weighting |

🎯 **Use cases:** credit scoring, churn prediction, click‑through rate (CTR) baselines, medical risk scores, spam filtering.

📏 **Benchmark:** ROC‑AUC, PR‑AUC, log loss, F1, calibration curve (Brier score).

🎓 **Expert checklist**
- [ ] Derive log loss from maximum likelihood
- [ ] Softmax regression & multinomial vs one‑vs‑rest
- [ ] Class weights, focal loss, resampling (SMOTE) trade‑offs
- [ ] Probability calibration and decision‑threshold optimization for business cost

---

### 5.3 k‑Nearest Neighbors (KNN)

🧒 **Like I'm 10:** A new kid joins school. To guess which game they'll like, you look at the 5 kids who are most similar to them (same age, same street, same favorite color) and pick the game most of those 5 like. "You are who your neighbors are."

🏗️ **Architecture**
```mermaid
flowchart LR
    Q["New point"] --> D["Compute distance to<br/>ALL stored points"]
    S[("Stored training<br/>data")] --> D
    D --> K["Pick k nearest"]
    K --> V{"Task?"}
    V -->|classification| MV["Majority vote"]
    V -->|regression| AV["Average values"]
```

🔑 **Key concepts**
- **Lazy learner**: no training, all work at prediction time
- Distance: Euclidean, Manhattan, cosine, Minkowski
- `k` controls bias/variance (small k → overfit, large k → underfit)
- **Must scale features**; suffers from the **curse of dimensionality**
- Speedups: KD‑Tree, Ball‑Tree, Approximate Nearest Neighbor (FAISS, HNSW)

🏋️ **Train it**
```python
from sklearn.neighbors import KNeighborsClassifier
knn = make_pipeline(StandardScaler(), KNeighborsClassifier(n_neighbors=5, weights="distance"))
knn.fit(Xc_tr, yc_tr); print("Acc:", knn.score(Xc_te, yc_te))
```

| ⚖️ Pros | ⚖️ Cons |
|---|---|
| Dead simple, no training | Slow & memory heavy at inference (stores all data) |
| Naturally multiclass, non‑linear | Breaks down in high dimensions |
| Easy to update (just add data) | Sensitive to scaling and irrelevant features |

🎯 **Use cases:** recommendation ("users like you"), semantic search over embeddings, imputation, small‑data baselines.

📏 **Benchmark:** accuracy/F1 vs k (elbow plot); **inference latency vs dataset size** is the critical number.

🎓 **Expert checklist**
- [ ] ANN indexes: FAISS (IVF, PQ), HNSW, ScaNN — recall vs latency trade‑offs
- [ ] Metric learning (Siamese, triplet loss) to learn a better distance
- [ ] Vector databases (pgvector, Milvus, Qdrant) for production KNN

---

### 5.4 Naive Bayes

🧒 **Like I'm 10:** If an email has the words "FREE", "WIN", and "PRIZE", you remember that those words show up a lot in junk mail. Naive Bayes multiplies the "junk‑ness" of each word to decide. It's "naive" because it pretends each word is independent, like assuming "FREE" and "PRIZE" don't usually come together — silly, but it works surprisingly well!

🏗️ **Architecture**
```mermaid
flowchart LR
    X["Words / features"] --> L1["P(word | spam)"]
    X --> L0["P(word | not spam)"]
    PR1["Prior P(spam)"] --> M1["Multiply:<br/>P(spam) × Π P(word|spam)"]
    L1 --> M1
    PR0["Prior P(not spam)"] --> M0["Multiply:<br/>P(ham) × Π P(word|ham)"]
    L0 --> M0
    M1 --> A{"argmax"}
    M0 --> A
    A --> OUT["Predicted class"]
```

🔑 **Key concepts**
- Bayes' theorem: `P(y|x) ∝ P(x|y)·P(y)`
- Conditional independence assumption
- Variants: **Gaussian** (continuous), **Multinomial** (counts/text), **Bernoulli** (binary), **Complement** (imbalanced text)
- Laplace smoothing (`alpha`) to avoid zero probabilities; compute in log space

🏋️ **Train it**
```python
from sklearn.datasets import fetch_20newsgroups
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
news = fetch_20newsgroups(subset="train", categories=["sci.space", "rec.autos"])
nb = make_pipeline(TfidfVectorizer(), MultinomialNB(alpha=0.1)).fit(news.data, news.target)
print(nb.predict(["The rocket reached orbit"]))
```

| ⚖️ Pros | ⚖️ Cons |
|---|---|
| Extremely fast, works with tiny data | Independence assumption rarely true |
| Great text baseline | Probabilities poorly calibrated |
| Handles many classes easily | Outperformed by modern models on complex tasks |

🎯 **Use cases:** spam filtering, sentiment & topic classification, real‑time document triage.

📏 **Benchmark:** accuracy, macro‑F1 vs logistic regression on TF‑IDF.

🎓 **Expert checklist**
- [ ] Generative vs discriminative models (NB ↔ logistic regression pair)
- [ ] Why log‑probabilities prevent underflow
- [ ] Bayesian networks and the bridge to probabilistic graphical models

---

### 5.5 Support Vector Machines (SVM)

🧒 **Like I'm 10:** Red marbles and blue marbles are on a table. You want to place a stick that separates them, with the **widest possible gap** on both sides so new marbles are easy to sort. If they can't be separated with a straight stick, you magically lift the marbles into the air (a new dimension) where a flat sheet can separate them — that's the **kernel trick**.

🏗️ **Architecture**
```mermaid
flowchart LR
    X["Input x"] --> K["Kernel φ(x)<br/>linear · RBF · poly"]
    K --> H["Find hyperplane<br/>w·φ(x) + b = 0<br/>with max margin"]
    SV[("Support vectors<br/>points on the margin")] --> H
    H --> D{"sign of score"}
    D -->|"+"| P["Class +1"]
    D -->|"−"| N["Class −1"]
```

🔑 **Key concepts**
- **Margin maximization**; only **support vectors** define the boundary
- **Hinge loss** + L2 regularization; `C` = penalty for violations (soft margin)
- **Kernels**: linear, polynomial, RBF (`gamma`), sigmoid
- SVR for regression (ε‑insensitive tube)
- Training cost O(n²–n³) → impractical beyond ~100k rows (use `LinearSVC`/SGD)

🏋️ **Train it**
```python
from sklearn.svm import SVC
svm = make_pipeline(StandardScaler(), SVC(kernel="rbf", C=10, gamma="scale", probability=True))
svm.fit(Xc_tr, yc_tr); print("Acc:", svm.score(Xc_te, yc_te))
```

| ⚖️ Pros | ⚖️ Cons |
|---|---|
| Strong on small/medium, high‑dim data | Slow on large datasets |
| Kernel trick models non‑linear boundaries | Sensitive to `C`, `gamma`, scaling |
| Robust to overfitting with right `C` | No native probabilities (Platt scaling needed) |

🎯 **Use cases:** text classification, bioinformatics (gene expression), handwriting recognition, small image datasets.

📏 **Benchmark:** accuracy/F1 with grid search on `C`×`gamma`; record training time vs n.

🎓 **Expert checklist**
- [ ] Primal vs dual formulation, Lagrange multipliers, KKT conditions
- [ ] Mercer's theorem — what makes a valid kernel
- [ ] SMO algorithm; one‑class SVM for novelty detection

---

### 5.6 Decision Trees

🧒 **Like I'm 10:** It's the game "20 Questions." "Is it an animal? → Yes. Does it fly? → No. Does it bark? → Yes. It's a dog!" The tree learns which questions to ask first so it gets to the answer fastest.

🏗️ **Architecture**
```mermaid
flowchart TB
    R{"Income > 50k?"} -->|yes| A{"Debt ratio < 0.3?"}
    R -->|no| B{"Has job > 2 yrs?"}
    A -->|yes| L1["✅ Approve"]
    A -->|no| L2["⚠️ Review"]
    B -->|yes| L3["⚠️ Review"]
    B -->|no| L4["❌ Reject"]
```

🔑 **Key concepts**
- Splits chosen to maximize purity: **Gini impurity**, **entropy / information gain**, **MSE** for regression
- Algorithms: ID3, C4.5, **CART** (sklearn)
- Controls: `max_depth`, `min_samples_leaf`, `min_samples_split`, cost‑complexity pruning (`ccp_alpha`)
- No scaling needed; handles mixed feature types
- High variance → foundation of ensembles

🏋️ **Train it**
```python
from sklearn.tree import DecisionTreeClassifier, export_text
tree = DecisionTreeClassifier(max_depth=4, min_samples_leaf=10, random_state=42).fit(Xc_tr, yc_tr)
print("Acc:", tree.score(Xc_te, yc_te)); print(export_text(tree))
```

| ⚖️ Pros | ⚖️ Cons |
|---|---|
| Human‑readable rules | Overfits easily (high variance) |
| No scaling, handles non‑linearity & interactions | Unstable — small data change → new tree |
| Fast inference | Axis‑aligned splits; weak alone vs ensembles |

🎯 **Use cases:** explainable rules for compliance, triage flowcharts, quick feature importance, policy extraction.

📏 **Benchmark:** accuracy/F1 vs depth curve (train vs validation) to visualize overfitting.

🎓 **Expert checklist**
- [ ] Compute Gini & information gain by hand
- [ ] Cost‑complexity pruning
- [ ] Handling missing values & categorical splits natively
- [ ] Why trees are the weak learners of choice for boosting

---

### 5.7 Random Forest

🧒 **Like I'm 10:** Instead of asking one friend for advice, you ask 500 friends — and each one only saw part of the information. Then everyone votes. One friend might be wrong, but the crowd is usually right. That crowd of trees is a forest!

🏗️ **Architecture**
```mermaid
flowchart TB
    D[("Training data")] --> B1["Bootstrap sample 1<br/>+ random features"]
    D --> B2["Bootstrap sample 2<br/>+ random features"]
    D --> B3["Bootstrap sample N<br/>+ random features"]
    B1 --> T1["🌳 Tree 1"]
    B2 --> T2["🌳 Tree 2"]
    B3 --> T3["🌳 Tree N"]
    T1 --> V["Vote / average"]
    T2 --> V
    T3 --> V
    V --> P["Final prediction"]
```

🔑 **Key concepts**
- **Bagging** (bootstrap aggregation) + **random feature subsets** per split → de‑correlated trees
- **Out‑of‑bag (OOB) score** = free validation
- Hyperparams: `n_estimators`, `max_features`, `max_depth`, `min_samples_leaf`
- Feature importance: impurity‑based (biased) vs **permutation importance** vs **SHAP**

🏋️ **Train it**
```python
from sklearn.ensemble import RandomForestClassifier
rf = RandomForestClassifier(n_estimators=500, max_features="sqrt", oob_score=True, n_jobs=-1, random_state=42)
rf.fit(Xc_tr, yc_tr); print("OOB:", rf.oob_score_, "Test:", rf.score(Xc_te, yc_te))
joblib.dump(rf, "models/rf.joblib", compress=3)
```

| ⚖️ Pros | ⚖️ Cons |
|---|---|
| Strong out‑of‑the‑box, hard to overfit | Large model files, slower inference than one tree |
| Little tuning, parallel training | Less interpretable |
| Handles non‑linear, mixed data | Can't extrapolate beyond training range |

🎯 **Use cases:** fraud detection, medical diagnosis, feature selection, remote sensing, any tabular baseline.

📏 **Benchmark:** OOB vs CV score, AUC, model size (MB), p99 latency.

🎓 **Expert checklist**
- [ ] Why averaging de‑correlated models reduces variance (`ρσ² + (1-ρ)σ²/B`)
- [ ] Permutation importance vs SHAP TreeExplainer
- [ ] Extra‑Trees, Isolation Forest, quantile regression forests

---

### 5.8 Gradient Boosting (XGBoost · LightGBM · CatBoost)

🧒 **Like I'm 10:** A team of students answers a math test one after another. The first student does their best. The second student only focuses on fixing the questions the first one got wrong. The third fixes what's still wrong… After 500 students, the mistakes are tiny. That's boosting — each new tree learns from the previous trees' mistakes.

🏗️ **Architecture**
```mermaid
flowchart LR
    Y["Targets y"] --> F0["F0 = initial guess<br/>e.g. mean"]
    F0 --> R1["Residuals /<br/>gradients 1"]
    R1 --> T1["🌳 Tree 1<br/>fits residuals"]
    T1 --> F1["F1 = F0 + η·T1"]
    F1 --> R2["Residuals 2"]
    R2 --> T2["🌳 Tree 2"]
    T2 --> F2["F2 = F1 + η·T2"]
    F2 --> DOTS["... M trees"]
    DOTS --> FM["Final model FM"]
```

🔑 **Key concepts**
- Additive model fitting **negative gradients** of the loss (works for any differentiable loss)
- **Learning rate (η)** × **n_estimators** trade‑off; **early stopping** on validation
- Regularization: `max_depth`/`num_leaves`, `min_child_weight`, `subsample`, `colsample_bytree`, `lambda`/`alpha`
- **XGBoost**: second‑order gradients, regularized objective. **LightGBM**: histogram + leaf‑wise growth, GOSS, very fast. **CatBoost**: ordered boosting, native categoricals
- Usually **the winner on tabular data**

🏋️ **Train it**
```python
import xgboost as xgb
from sklearn.metrics import roc_auc_score
model = xgb.XGBClassifier(n_estimators=2000, learning_rate=0.03, max_depth=4, subsample=0.8,
                          colsample_bytree=0.8, eval_metric="auc", early_stopping_rounds=100)
model.fit(Xc_tr, yc_tr, eval_set=[(Xc_te, yc_te)], verbose=False)  # use a separate val set in practice!
print("AUC:", roc_auc_score(yc_te, model.predict_proba(Xc_te)[:, 1]))
model.save_model("models/xgb.json")
```

| ⚖️ Pros | ⚖️ Cons |
|---|---|
| State‑of‑the‑art accuracy on tabular data | Many hyperparameters; easier to overfit than RF |
| Handles missing values, mixed types | Sequential → slower training than RF (but GPU helps) |
| GPU support, fast inference | Less interpretable (use SHAP) |

🎯 **Use cases:** credit risk, ad CTR, ranking (LambdaMART), demand forecasting, insurance pricing, Kaggle tabular competitions.

📏 **Benchmark:** AUC/RMSE with early stopping curves; compare vs RF and logistic regression; training time CPU vs GPU.

🚀 **Deploy & serve:** native `.json`/`.ubj` model, ONNX via `onnxmltools`, or ultra‑fast C inference via **Treelite**; served with FastAPI or **Triton FIL backend**.

🎓 **Expert checklist**
- [ ] Derive the gradient‑boosting update & XGBoost's split gain formula
- [ ] Tune with Optuna; understand leaf‑wise vs level‑wise growth
- [ ] Learning‑to‑rank objectives (`rank:ndcg`, `lambdarank`)
- [ ] Monotonic constraints, custom objectives, SHAP interaction values
- [ ] Treelite / FIL compilation for microsecond serving

### 🧩 Classical model selection cheat sheet

```mermaid
flowchart TB
    S["Tabular problem"] --> Q1{"Need full<br/>interpretability?"}
    Q1 -->|yes| LIN["Linear / Logistic<br/>or shallow Tree"]
    Q1 -->|no| Q2{"Rows > 10k?"}
    Q2 -->|yes| GB["Gradient Boosting<br/>LightGBM / XGBoost"]
    Q2 -->|no| Q3{"High-dim &<br/>sparse e.g. text?"}
    Q3 -->|yes| SVMNB["Linear SVM /<br/>Naive Bayes / LogReg"]
    Q3 -->|no| RFSVM["Random Forest<br/>or RBF SVM"]
```


---

## 6. Unsupervised Models

---

### 6.1 K‑Means Clustering

🧒 **Like I'm 10:** You dump a bag of mixed candies on the floor and drop 3 hula hoops randomly. Every candy goes into the closest hoop. Then you move each hoop to the middle of its candies. Repeat until the hoops stop moving. Now you have 3 neat groups!

🏗️ **Architecture**
```mermaid
flowchart LR
    I["Pick k random<br/>centroids"] --> A["Assign each point<br/>to nearest centroid"]
    A --> U["Move centroid to<br/>mean of its points"]
    U --> C{"Centroids<br/>changed?"}
    C -->|yes| A
    C -->|no| DONE["Final clusters"]
```

🔑 **Key concepts**
- Minimizes **within‑cluster sum of squares (inertia)**
- **k‑means++** initialization; run multiple inits (`n_init`)
- Choose k: **elbow method**, **silhouette score**, gap statistic
- Assumes spherical, similar‑sized clusters; scale features first
- Scalable variant: **MiniBatchKMeans**

🏋️ **Train it**
```python
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
Xs = StandardScaler().fit_transform(X_clf)
for k in range(2, 8):
    km = KMeans(n_clusters=k, n_init=10, random_state=42).fit(Xs)
    print(k, round(km.inertia_), round(silhouette_score(Xs, km.labels_), 3))
```

| ⚖️ Pros | ⚖️ Cons |
|---|---|
| Simple, fast, scales well | Must pick k in advance |
| Easy to explain | Fails on non‑spherical / uneven clusters |
| Centroids are useful prototypes | Sensitive to outliers and initialization |

🎯 **Use cases:** customer segmentation, image color quantization, document grouping, vector quantization (used inside FAISS IVF).

📏 **Benchmark:** silhouette, Davies‑Bouldin, Calinski‑Harabasz; ARI/NMI if ground truth exists.

🎓 **Expert checklist**
- [ ] K‑Means as EM with hard assignments → **Gaussian Mixture Models** (soft)
- [ ] Hierarchical clustering & dendrograms; spectral clustering
- [ ] Cluster stability analysis

---

### 6.2 DBSCAN / HDBSCAN

🧒 **Like I'm 10:** At a playground, kids standing close together form a group. A kid standing alone far away isn't in any group — they're an "outlier." DBSCAN finds crowds of any shape and points out the loners.

🏗️ **Architecture**
```mermaid
flowchart LR
    P["For each point"] --> N["Count neighbors<br/>within radius ε"]
    N --> Q{"≥ minPts?"}
    Q -->|yes| CORE["Core point →<br/>expand cluster"]
    Q -->|no, but near core| BORDER["Border point"]
    Q -->|no| NOISE["Noise / outlier"]
```

🔑 **Key concepts:** `eps`, `min_samples`; core/border/noise points; arbitrary‑shape clusters; HDBSCAN removes the need to pick `eps`.

```python
from sklearn.cluster import DBSCAN
labels = DBSCAN(eps=3.0, min_samples=5).fit_predict(Xs)  # -1 = noise; pick eps from a k-distance plot (30-D data needs a larger eps)
print("clusters:", len(set(labels)) - (-1 in labels), "noise points:", (labels == -1).sum())
```

| ⚖️ Pros | ⚖️ Cons |
|---|---|
| No need to choose k; finds any shape | Hard to tune `eps`; struggles with varying density |
| Built‑in outlier detection | Weak in high dimensions |

🎯 **Use cases:** geospatial hotspots, anomaly detection, clustering embeddings (topic modeling with BERTopic uses HDBSCAN).

---

### 6.3 Principal Component Analysis (PCA)

🧒 **Like I'm 10:** You take a photo of a 3D toy car. Which angle shows the most about the car? PCA finds the best "camera angles" for your data so you can describe it with fewer numbers but lose as little information as possible.

🏗️ **Architecture**
```mermaid
flowchart LR
    X["Data X<br/>n × d"] --> C["Center: subtract mean"]
    C --> COV["Covariance matrix<br/>or SVD"]
    COV --> E["Eigenvectors =<br/>principal components"]
    E --> S["Sort by eigenvalue<br/>variance explained"]
    S --> P["Project onto top k<br/>→ n × k"]
```

🔑 **Key concepts:** variance maximization, eigen‑decomposition / SVD, explained variance ratio, whitening; non‑linear alternatives **t‑SNE**, **UMAP** (visualization), kernel PCA, autoencoders.

```python
from sklearn.decomposition import PCA
pca = PCA(n_components=0.95).fit(Xs)   # keep 95% variance
print(pca.n_components_, pca.explained_variance_ratio_[:5])
```

| ⚖️ Pros | ⚖️ Cons |
|---|---|
| Fast, deterministic, removes collinearity | Linear only |
| Compression, denoising, visualization | Components are hard to interpret |

🎯 **Use cases:** pre‑processing before clustering/regression, visualization, image compression, genetics, noise reduction.

🎓 **Expert checklist:** derive PCA via SVD; randomized/incremental PCA; when to prefer UMAP vs t‑SNE; ICA, NMF.

---

### 6.4 Anomaly Detection (Isolation Forest)

🧒 **Like I'm 10:** In a game of "Guess Who," a weird character (purple hair, three eyes) gets found with just 1–2 questions, but normal ones take many questions. Isolation Forest finds weird points because they're **easy to isolate**.

```mermaid
flowchart LR
    D["Data"] --> T["Build many random<br/>isolation trees"]
    T --> PL["Measure path length<br/>to isolate each point"]
    PL --> S{"Short path?"}
    S -->|yes| AN["🚨 Anomaly"]
    S -->|no| OK["Normal"]
```

```python
from sklearn.ensemble import IsolationForest
iso = IsolationForest(contamination=0.02, random_state=42).fit(Xs)
scores = -iso.score_samples(Xs)   # higher = more anomalous
```

🎯 **Use cases:** fraud, intrusion detection, sensor faults, manufacturing defects. Other methods: One‑Class SVM, LOF, autoencoder reconstruction error.

---

## 7. Deep Learning Models

> All deep learning examples use **PyTorch**. The training loop below is reused for every model in this section.

```python
import torch, torch.nn as nn
device = "cuda" if torch.cuda.is_available() else ("mps" if torch.backends.mps.is_available() else "cpu")

def train(model, loader, val_loader, epochs=5, lr=1e-3):
    model.to(device)
    opt = torch.optim.AdamW(model.parameters(), lr=lr, weight_decay=1e-2)
    loss_fn = nn.CrossEntropyLoss()
    for ep in range(epochs):
        model.train()
        for xb, yb in loader:
            xb, yb = xb.to(device), yb.to(device)
            opt.zero_grad()
            loss = loss_fn(model(xb), yb)
            loss.backward()
            opt.step()
        model.eval(); correct = total = 0
        with torch.no_grad():
            for xb, yb in val_loader:
                pred = model(xb.to(device)).argmax(1).cpu()
                correct += (pred == yb).sum().item(); total += len(yb)
        print(f"epoch {ep}: loss={loss.item():.3f} val_acc={correct/total:.3f}")
    return model
```

### How a neural network learns (the universal picture)

🧒 **Like I'm 10:** A neural network is a giant team of tiny calculators passing notes. Each one multiplies, adds, and decides how excited to be (activation). At the end, the last calculator says the answer. If it's wrong, a message travels **backwards** telling every calculator how to adjust a little. That's **backpropagation**.

```mermaid
flowchart LR
    X["Input"] --> F["Forward pass<br/>layers + activations"]
    F --> Y["Prediction"]
    Y --> L["Loss vs label"]
    L --> B["Backprop:<br/>chain rule gradients"]
    B --> O["Optimizer step<br/>Adam / SGD"]
    O --> F
```

---

### 7.1 Multi‑Layer Perceptron (MLP / Feed‑Forward Network)

🧒 **Like I'm 10:** It's like a factory with several floors. Raw materials (numbers) go in at the bottom floor, each floor transforms them a bit, and the top floor ships out the final product (the answer).

🏗️ **Architecture**
```mermaid
flowchart LR
    subgraph Input["Input layer"]
        I1(("x1")); I2(("x2")); I3(("x3"))
    end
    subgraph H1["Hidden 1 · ReLU"]
        A1(("h")); A2(("h")); A3(("h")); A4(("h"))
    end
    subgraph H2["Hidden 2 · ReLU"]
        B1(("h")); B2(("h"))
    end
    subgraph Out["Output · Softmax"]
        O1(("y1")); O2(("y2"))
    end
    Input --> H1 --> H2 --> Out
```

🔑 **Key concepts**
- Dense (fully connected) layers: `h = activation(Wx + b)`
- Activations: ReLU, GELU, SiLU, tanh, sigmoid; softmax on output
- **Universal approximation theorem**
- Regularization: dropout, weight decay, batch/layer norm, early stopping
- Initialization: Xavier/Glorot, He/Kaiming; vanishing/exploding gradients

🏋️ **Train it** (MNIST)
```python
from torchvision import datasets, transforms
from torch.utils.data import DataLoader
tf = transforms.Compose([transforms.ToTensor(), transforms.Normalize((0.1307,), (0.3081,))])
tr = DataLoader(datasets.MNIST("data", train=True, download=True, transform=tf), batch_size=128, shuffle=True)
va = DataLoader(datasets.MNIST("data", train=False, transform=tf), batch_size=512)

mlp = nn.Sequential(nn.Flatten(), nn.Linear(784, 256), nn.ReLU(), nn.Dropout(0.2),
                    nn.Linear(256, 128), nn.ReLU(), nn.Linear(128, 10))
mlp = train(mlp, tr, va, epochs=5)
torch.save(mlp.state_dict(), "models/mlp.pt")
```

| ⚖️ Pros | ⚖️ Cons |
|---|---|
| Flexible, learns non‑linear functions | Needs more data & tuning than trees on tabular |
| Foundation of all deep learning | Ignores structure (spatial, sequential) |
| GPU‑friendly | Black box |

🎯 **Use cases:** tabular deep learning, recommendation towers, the "FFN" block inside every Transformer, function approximation in RL.

📏 **Benchmark:** accuracy, loss curves, params count, FLOPs, latency.

🎓 **Expert checklist**
- [ ] Implement backprop from scratch in NumPy
- [ ] BatchNorm vs LayerNorm vs RMSNorm
- [ ] LR schedulers, warm‑up, gradient clipping, mixed precision (AMP)
- [ ] Embedding layers for categorical features; TabNet/FT‑Transformer vs GBDT

---

### 7.2 Convolutional Neural Network (CNN)

🧒 **Like I'm 10:** You look at a picture through a small magnifying glass, sliding it around. First you spot little things like edges and dots. Then you combine them into eyes and wheels. Then you combine those into "cat" or "car." A CNN uses many little magnifying glasses (filters) to do exactly this.

🏗️ **Architecture**
```mermaid
flowchart LR
    IMG["🖼️ Image<br/>3×224×224"] --> C1["Conv 3×3<br/>+ ReLU"]
    C1 --> P1["MaxPool 2×2"]
    P1 --> C2["Conv 3×3<br/>+ ReLU"]
    C2 --> P2["MaxPool 2×2"]
    P2 --> C3["Conv blocks<br/>deeper features"]
    C3 --> GAP["Global Avg Pool"]
    GAP --> FC["Fully connected"]
    FC --> SM["Softmax<br/>cat / dog / car"]
    subgraph Features["What layers see"]
        E1["edges"] --> E2["textures"] --> E3["parts"] --> E4["objects"]
    end
```

🔑 **Key concepts**
- Convolution: kernel size, **stride**, **padding**, channels, receptive field
- **Weight sharing** & translation equivariance; pooling for invariance
- Landmark architectures: LeNet → AlexNet → VGG → **ResNet** (skip connections) → Inception → EfficientNet → ConvNeXt
- **Transfer learning**: start from ImageNet weights, fine‑tune
- Data augmentation: flips, crops, color jitter, MixUp, CutMix
- Tasks: classification, detection (YOLO, Faster R‑CNN), segmentation (U‑Net, Mask R‑CNN)

🏋️ **Train it** (transfer learning)
```python
from torchvision import models
cnn = models.resnet18(weights=models.ResNet18_Weights.DEFAULT)
for p in cnn.parameters(): p.requires_grad = False        # freeze backbone
cnn.fc = nn.Linear(cnn.fc.in_features, 10)                # new head
# For MNIST: convert 1->3 channels & resize to 224, or train a small CNN:
small_cnn = nn.Sequential(
    nn.Conv2d(1, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
    nn.Conv2d(32, 64, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
    nn.Flatten(), nn.Linear(64*7*7, 128), nn.ReLU(), nn.Linear(128, 10))
small_cnn = train(small_cnn, tr, va, epochs=3)
torch.save(small_cnn.state_dict(), "models/cnn.pt")
```

| ⚖️ Pros | ⚖️ Cons |
|---|---|
| Excellent for images, audio spectrograms, video | Needs lots of labeled data (or transfer learning) |
| Parameter‑efficient via weight sharing | Limited global context vs Vision Transformers |
| Mature tooling, fast inference on edge | Vulnerable to adversarial examples |

🎯 **Use cases:** medical imaging, defect inspection, self‑driving perception, face recognition, OCR, satellite imagery.

📏 **Benchmark:** top‑1/top‑5 accuracy (classification), **mAP@0.5:0.95** (detection), **IoU/Dice** (segmentation), images/sec, latency on target hardware.

🎓 **Expert checklist**
- [ ] Compute output shapes & receptive fields by hand
- [ ] Why ResNet skip connections ease gradient flow and solve the *degradation* problem in very deep nets
- [ ] Detection: anchors, NMS, FPN; segmentation: U‑Net encoder‑decoder
- [ ] Quantization‑aware training & pruning for edge (TensorRT, CoreML, TFLite)
- [ ] Grad‑CAM explanations

---

### 7.3 RNN / LSTM / GRU

🧒 **Like I'm 10:** When you read a story, you remember what happened earlier to understand the next sentence. An RNN reads one word at a time and keeps a little "memory notebook." An **LSTM** has a smarter notebook with gates that decide what to **remember**, what to **forget**, and what to **write down**.

🏗️ **Architecture**
```mermaid
flowchart LR
    X1["x1: 'The'"] --> H1["Cell t=1"]
    H0["h0"] --> H1
    H1 -->|"h1, c1"| H2["Cell t=2"]
    X2["x2: 'cat'"] --> H2
    H2 -->|"h2, c2"| H3["Cell t=3"]
    X3["x3: 'sat'"] --> H3
    H3 --> Y["Output / next word"]
```

LSTM cell internals:
```mermaid
flowchart LR
    IN["x_t, h_t-1"] --> FG["Forget gate σ"]
    IN --> IG["Input gate σ"]
    IN --> CG["Candidate tanh"]
    IN --> OG["Output gate σ"]
    CPREV["c_t-1"] --> MUL1["× forget"]
    FG --> MUL1
    IG --> MUL2["× candidate"]
    CG --> MUL2
    MUL1 --> ADD["+"]
    MUL2 --> ADD
    ADD --> CNEW["c_t"]
    CNEW --> TANH["tanh"]
    TANH --> MUL3["× output"]
    OG --> MUL3
    MUL3 --> HNEW["h_t"]
```

🔑 **Key concepts**
- Hidden state carries info across time; **Backprop Through Time (BPTT)**
- Vanishing gradients → **LSTM** (cell state + 3 gates) and **GRU** (2 gates, simpler)
- Bidirectional RNNs, stacked layers, seq2seq encoder‑decoder, attention (the bridge to Transformers)
- Teacher forcing, gradient clipping, packed sequences

🏋️ **Train it** (sequence classifier)
```python
class LSTMClassifier(nn.Module):
    def __init__(self, vocab, emb=128, hid=256, n_cls=2):
        super().__init__()
        self.emb = nn.Embedding(vocab, emb, padding_idx=0)
        self.lstm = nn.LSTM(emb, hid, num_layers=2, batch_first=True, bidirectional=True, dropout=0.2)
        self.fc = nn.Linear(hid * 2, n_cls)
    def forward(self, x):
        out, (h, c) = self.lstm(self.emb(x))
        return self.fc(torch.cat([h[-2], h[-1]], dim=1))
# model = train(LSTMClassifier(vocab=20000), text_loader, val_loader)
```

| ⚖️ Pros | ⚖️ Cons |
|---|---|
| Natural for sequences, streaming input | Sequential → slow to train, hard to parallelize |
| Small memory per step; good for edge time series | Struggles with very long dependencies |
| Still strong on small time‑series data | Largely replaced by Transformers for NLP |

🎯 **Use cases:** time‑series forecasting, sensor/IoT anomaly detection, speech (older systems), handwriting, music generation, on‑device keyboards.

📏 **Benchmark:** accuracy/F1 (classification), MAE/MAPE/sMAPE (forecasting), perplexity (language modeling), compare vs ARIMA/Prophet/GBDT baselines.

🎓 **Expert checklist**
- [ ] Derive why gradients vanish in vanilla RNNs
- [ ] Seq2seq with Bahdanau/Luong attention
- [ ] Modern alternatives: Temporal Convolutional Nets, State‑Space Models (S4, **Mamba**), RWKV
- [ ] Proper time‑series CV (walk‑forward), no look‑ahead leakage

---

### 7.4 Transformer

🧒 **Like I'm 10:** Imagine reading a sentence where every word can raise its hand and look at **every other word at once** to ask "Are you important to me?" In "The animal didn't cross the street because **it** was tired," the word "it" looks around and decides "animal" matters most. That looking‑around is called **attention**, and Transformers are built on it. That's what powers ChatGPT!

🏗️ **Architecture**
```mermaid
flowchart TB
    T["Input tokens"] --> E["Token embedding<br/>+ positional encoding"]
    E --> ENC
    subgraph ENC["Transformer block × N"]
        direction TB
        MHA["Multi-Head<br/>Self-Attention"] --> AN1["Add & LayerNorm"]
        AN1 --> FFN["Feed-Forward<br/>MLP"]
        FFN --> AN2["Add & LayerNorm"]
    end
    ENC --> HEAD["Output head<br/>linear + softmax"]
    HEAD --> OUT["Next token / class"]
```

Inside self‑attention:
```mermaid
flowchart LR
    X["Token vectors X"] --> Q["Q = X·Wq"]
    X --> K["K = X·Wk"]
    X --> V["V = X·Wv"]
    Q --> S["Scores = Q·Kᵀ / √d"]
    K --> S
    S --> M["Causal mask<br/>decoder only"]
    M --> SM["Softmax"]
    SM --> W["Weights × V"]
    V --> W
    W --> O["Attention output"]
```

The three Transformer flavours:
```mermaid
flowchart LR
    TR["Transformer"] --> ENCO["Encoder-only<br/>BERT, RoBERTa<br/>understanding"]
    TR --> DECO["Decoder-only<br/>GPT, Llama, Mistral<br/>generation"]
    TR --> ED["Encoder-Decoder<br/>T5, BART, Whisper<br/>translation, summarization"]
```

🔑 **Key concepts**
- **Scaled dot‑product attention**, multi‑head attention, causal masking
- Positional encodings: sinusoidal, learned, **RoPE**, ALiBi
- Residual connections + LayerNorm (pre‑norm vs post‑norm)
- Tokenization: BPE, WordPiece, SentencePiece
- Complexity O(n²) in sequence length → FlashAttention, sparse/linear attention, KV‑cache
- Vision Transformers (ViT), audio (Whisper), multimodal (CLIP, LLaVA)

🏋️ **Train it** (fine‑tune BERT for sentiment with Hugging Face)
```python
from datasets import load_dataset
from transformers import AutoTokenizer, AutoModelForSequenceClassification, TrainingArguments, Trainer
import numpy as np, evaluate

ds = load_dataset("imdb")
tok = AutoTokenizer.from_pretrained("distilbert-base-uncased")
ds = ds.map(lambda b: tok(b["text"], truncation=True, max_length=256), batched=True)
model = AutoModelForSequenceClassification.from_pretrained("distilbert-base-uncased", num_labels=2)
acc = evaluate.load("accuracy")
args = TrainingArguments("out/bert", per_device_train_batch_size=16, num_train_epochs=1,
                         eval_strategy="epoch", learning_rate=2e-5, fp16=torch.cuda.is_available())
trainer = Trainer(model=model, args=args, train_dataset=ds["train"].shuffle(seed=42).select(range(5000)),
                  eval_dataset=ds["test"].select(range(2000)), processing_class=tok,
                  compute_metrics=lambda p: acc.compute(predictions=np.argmax(p.predictions, -1), references=p.label_ids))
trainer.train(); trainer.save_model("models/bert-sentiment")
```

| ⚖️ Pros | ⚖️ Cons |
|---|---|
| State of the art in NLP, vision, audio, multimodal | O(n²) memory with sequence length |
| Fully parallel training; scales with data & compute | Data‑ and compute‑hungry from scratch |
| Transfer learning via pre‑trained checkpoints | Large models are expensive to serve |

🎯 **Use cases:** chatbots, translation, summarization, code generation, search/embeddings, speech recognition, image classification (ViT), protein folding.

📏 **Benchmark:** task metrics (accuracy, F1, BLEU, ROUGE), perplexity, **GLUE/SuperGLUE, MMLU, HumanEval**, tokens/sec, time‑to‑first‑token.

🎓 **Expert checklist**
- [ ] Implement a mini‑GPT from scratch (attention, masking, training loop)
- [ ] KV‑cache, FlashAttention, grouped‑query attention (GQA), Mixture‑of‑Experts
- [ ] Scaling laws (Kaplan, Chinchilla)
- [ ] Distributed training: DDP, FSDP, DeepSpeed ZeRO, tensor/pipeline parallelism

---

### 7.5 Autoencoder & Variational Autoencoder (VAE)

🧒 **Like I'm 10:** You must describe a drawing to a friend using only **5 words**, and they redraw it. To do well, you learn to pick the most important details. The **encoder** squishes the picture into 5 words; the **decoder** rebuilds it. A **VAE** makes the "5 words" a little fuzzy on purpose, so your friend can invent **new** drawings too.

🏗️ **Architecture**
```mermaid
flowchart LR
    X["Input x"] --> EN["Encoder"]
    EN --> MU["μ"]
    EN --> SG["σ"]
    MU --> Z["z = μ + σ·ε<br/>reparameterization"]
    SG --> Z
    EPS["ε ~ N(0,1)"] --> Z
    Z --> DE["Decoder"]
    DE --> XR["Reconstruction x̂"]
    XR --> LOSS["Loss = reconstruction<br/>+ KL divergence"]
```

🔑 **Key concepts:** bottleneck/latent space; reconstruction loss; denoising & sparse autoencoders; VAE ELBO = reconstruction − KL; reparameterization trick; β‑VAE; VQ‑VAE (used in image/audio tokenizers and Stable Diffusion's latent space).

```python
# NOTE: BCE needs pixels in [0, 1] -> load MNIST with transforms.ToTensor() only (no Normalize)
class VAE(nn.Module):
    def __init__(self, d=784, z=16):
        super().__init__()
        self.enc = nn.Sequential(nn.Linear(d, 400), nn.ReLU()); self.mu = nn.Linear(400, z); self.lv = nn.Linear(400, z)
        self.dec = nn.Sequential(nn.Linear(z, 400), nn.ReLU(), nn.Linear(400, d), nn.Sigmoid())
    def forward(self, x):
        h = self.enc(x.view(len(x), -1)); mu, lv = self.mu(h), self.lv(h)
        z = mu + torch.randn_like(mu) * torch.exp(0.5 * lv)
        return self.dec(z), mu, lv
def vae_loss(xr, x, mu, lv):
    rec = nn.functional.binary_cross_entropy(xr, x.view(len(x), -1), reduction="sum")
    return rec - 0.5 * torch.sum(1 + lv - mu.pow(2) - lv.exp())
```

| ⚖️ Pros | ⚖️ Cons |
|---|---|
| Unsupervised representation learning | Vanilla VAEs produce blurry samples |
| Anomaly detection via reconstruction error | Latent space can collapse (posterior collapse) |
| Smooth latent space for generation/interpolation | Less sharp than GANs/diffusion |

🎯 **Use cases:** anomaly detection, denoising, compression, latent spaces for diffusion, drug molecule generation.

📏 **Benchmark:** reconstruction MSE, ELBO, anomaly AUC, FID for samples.

---

### 7.6 Graph Neural Network (GNN)

🧒 **Like I'm 10:** In your class, you learn a lot about a kid by looking at their friends. A GNN lets every person (node) gather messages from their friends, then their friends' friends, to understand who they are.

🏗️ **Architecture**
```mermaid
flowchart LR
    G["Graph: nodes + edges"] --> MP1["Message passing layer 1<br/>aggregate neighbors"]
    MP1 --> MP2["Message passing layer 2<br/>2-hop info"]
    MP2 --> R{"Task"}
    R --> NC["Node classification"]
    R --> LP["Link prediction"]
    R --> GC["Graph classification<br/>via pooling"]
```

🔑 **Key concepts:** message passing (aggregate → update), GCN, GraphSAGE (sampling for big graphs), GAT (attention over neighbors), over‑smoothing, PyTorch Geometric / DGL.

🎯 **Use cases:** fraud rings, recommendation (PinSage), molecule property prediction, traffic forecasting, knowledge graphs.

📏 **Benchmark:** accuracy/F1 on node tasks, Hits@K / MRR for link prediction, OGB leaderboards.


---

## 8. Generative & Foundation Models

---

### 8.1 Generative Adversarial Network (GAN)

🧒 **Like I'm 10:** Two kids play a game. One is a **forger** who draws fake money. The other is a **detective** who tries to spot fakes. Every round, the forger gets better at faking and the detective gets better at catching. After lots of rounds, the forger's drawings look totally real!

🏗️ **Architecture**
```mermaid
flowchart LR
    N["Random noise z"] --> G["Generator G"]
    G --> FAKE["Fake image"]
    REAL[("Real images")] --> D["Discriminator D"]
    FAKE --> D
    D --> P["Real or fake?<br/>probability"]
    P -.->|"loss: fool D"| G
    P -.->|"loss: catch fakes"| D
```

🔑 **Key concepts**
- **Minimax game**: `min_G max_D  E[log D(x)] + E[log(1 − D(G(z)))]`
- Training instability, **mode collapse**, vanishing discriminator gradients
- Fixes: **WGAN‑GP**, spectral norm, two‑time‑scale LR, label smoothing
- Architectures: DCGAN, conditional GAN, Pix2Pix, CycleGAN, **StyleGAN**

🏋️ **Train it** (one training step)
```python
# NOTE: G ends in Tanh -> real images must be scaled to [-1, 1]: transforms.Normalize((0.5,), (0.5,))
G = nn.Sequential(nn.Linear(100, 256), nn.ReLU(), nn.Linear(256, 784), nn.Tanh()).to(device)
D = nn.Sequential(nn.Linear(784, 256), nn.LeakyReLU(0.2), nn.Linear(256, 1)).to(device)
optG = torch.optim.Adam(G.parameters(), 2e-4, betas=(0.5, 0.999))
optD = torch.optim.Adam(D.parameters(), 2e-4, betas=(0.5, 0.999))
bce = nn.BCEWithLogitsLoss()
for real, _ in tr:
    real = real.view(len(real), -1).to(device); z = torch.randn(len(real), 100, device=device)
    fake = G(z)
    lossD = bce(D(real), torch.ones(len(real), 1, device=device)) + bce(D(fake.detach()), torch.zeros(len(real), 1, device=device))
    optD.zero_grad(); lossD.backward(); optD.step()
    lossG = bce(D(fake), torch.ones(len(real), 1, device=device))
    optG.zero_grad(); lossG.backward(); optG.step()
```

| ⚖️ Pros | ⚖️ Cons |
|---|---|
| Very sharp, realistic samples; fast single‑step generation | Unstable, finicky training |
| Great for image‑to‑image translation | Mode collapse, low diversity |
| | Hard to evaluate; largely surpassed by diffusion |

🎯 **Use cases:** super‑resolution, style transfer, data augmentation, face aging, synthetic tabular data (CTGAN).

📏 **Benchmark:** **FID** (lower better), Inception Score, precision/recall for generative models, human preference.

---

### 8.2 Diffusion Models

🧒 **Like I'm 10:** Take a clear photo and sprinkle sand on it, a little at a time, until it's just sand. Now teach a robot to **remove one sprinkle of sand at a time**. Once it's good at that, give it a pile of pure sand and let it clean step by step — a brand‑new picture appears! Add words like "a cat on a skateboard," and the robot cleans the sand *toward* that idea.

🏗️ **Architecture**
```mermaid
flowchart LR
    subgraph Forward["Forward process (fixed)"]
        X0["x0 clean image"] --> X1["x1 + noise"] --> X2["..."] --> XT["xT pure noise"]
    end
    subgraph Reverse["Reverse process (learned)"]
        RT["xT noise"] --> UN["U-Net / DiT<br/>predicts noise ε"]
        TXT["Text prompt → CLIP/T5<br/>encoder"] -->|cross-attention| UN
        TS["Timestep t"] --> UN
        UN --> RS["x t-1"] --> RD["... repeat"] --> R0["x0 generated image"]
    end
```

Latent diffusion (Stable Diffusion):
```mermaid
flowchart LR
    IMG["Image 512×512"] --> VAEE["VAE encoder"] --> LAT["Latent 64×64"]
    LAT --> DIFF["Diffusion in latent space"]
    PROMPT["Prompt"] --> TE["Text encoder"] --> DIFF
    DIFF --> VAED["VAE decoder"] --> OUTI["Generated image"]
```

🔑 **Key concepts**
- DDPM: noise schedule (β_t), model predicts noise `ε_θ(x_t, t)`, loss = MSE on noise
- Samplers: DDIM, DPM‑Solver, Euler — fewer steps = faster
- **Classifier‑free guidance** (guidance scale)
- **Latent diffusion**, U‑Net vs **Diffusion Transformer (DiT)**, flow matching
- Fine‑tuning: DreamBooth, **LoRA**, Textual Inversion, ControlNet

🏋️ **Run / fine‑tune it**
```python
from diffusers import StableDiffusionPipeline
pipe = StableDiffusionPipeline.from_pretrained("stable-diffusion-v1-5/stable-diffusion-v1-5",   # community-maintained mirror; Stability AI deprecated its SD 2.x repos
                                               torch_dtype=torch.float16).to("cuda")
img = pipe("a watercolor robot reading a book", num_inference_steps=25, guidance_scale=7.5).images[0]
img.save("robot.png")
# Training a tiny DDPM from scratch: see diffusers' "train_unconditional.py" example on MNIST/CIFAR
```

| ⚖️ Pros | ⚖️ Cons |
|---|---|
| State‑of‑the‑art image/video/audio quality | Slow sampling (many denoising steps) |
| Stable training, high diversity | Heavy GPU memory & compute |
| Controllable with text, images, poses | Copyright & safety concerns |

🎯 **Use cases:** text‑to‑image/video, inpainting, image editing, audio generation, molecule & protein design, synthetic training data.

📏 **Benchmark:** FID, CLIP score (prompt alignment), human preference (e.g., GenEval, PickScore), seconds/image, VRAM.

🎓 **Expert checklist**
- [ ] Derive the DDPM simplified loss; score matching & SDE view
- [ ] Classifier‑free guidance math; v‑prediction; flow matching / rectified flow
- [ ] Distillation for few‑step sampling (consistency models, LCM, SDXL‑Turbo)

---

### 8.3 Large Language Models (LLMs)

🧒 **Like I'm 10:** An LLM is a super‑reader that read a gigantic library and played the game "guess the next word" billions of times. It got so good that it can write stories, answer questions, and write code. Then teachers showed it how to be helpful and polite (fine‑tuning). When it needs fresh facts, we let it **look things up in a book first** (RAG) before answering.

🏗️ **The LLM life cycle**
```mermaid
flowchart LR
    D[("Trillions of tokens<br/>web, books, code")] --> PT["1. Pre-training<br/>next-token prediction"]
    PT --> BASE["Base model"]
    BASE --> SFT["2. Supervised fine-tuning<br/>instruction data"]
    SFT --> ALIGN["3. Alignment<br/>RLHF / DPO"]
    ALIGN --> CHAT["Chat / instruct model"]
    CHAT --> LORA["4. Your fine-tune<br/>LoRA / QLoRA"]
    CHAT --> RAG["4b. RAG<br/>your documents"]
    LORA --> SERVE["5. Quantize & serve<br/>vLLM, llama.cpp, Ollama"]
    RAG --> SERVE
```

🏗️ **LoRA (Low‑Rank Adaptation)**
```mermaid
flowchart LR
    X["Input x"] --> W["Frozen weight W<br/>d × k"]
    X --> A["A: r × k down-projection<br/>trainable, random init"]
    A --> B["B: d × r up-projection<br/>trainable, zero init"]
    W --> SUM["+"]
    B -->|"× α / r"| SUM
    SUM --> H["Output h = Wx + BAx"]
```

🏗️ **Retrieval‑Augmented Generation (RAG)**
```mermaid
flowchart LR
    subgraph Indexing["Offline indexing"]
        DOCS["Documents"] --> CH["Chunk"] --> EMB["Embed"] --> VDB[("Vector DB")]
    end
    subgraph Query["Online query"]
        Q["User question"] --> QE["Embed question"]
        QE --> RET["Retrieve top-k chunks"]
        VDB --> RET
        RET --> RR["Re-rank optional"]
        RR --> PROMPT["Prompt = question + context"]
        PROMPT --> LLM["LLM"]
        LLM --> ANS["Grounded answer<br/>with citations"]
    end
```

🔑 **Key concepts**
- Decoder‑only Transformer, causal LM objective, tokenizers, context window
- Sampling: temperature, top‑k, top‑p, repetition penalty; greedy vs beam
- **Prompt engineering**: few‑shot, chain‑of‑thought, structured output (JSON schema)
- **PEFT**: LoRA, **QLoRA** (4‑bit base + LoRA), adapters, prefix tuning
- Alignment: RLHF (reward model + PPO), **DPO**, ORPO, KTO
- **Quantization**: INT8, 4‑bit GPTQ/AWQ, **GGUF** (llama.cpp)
- Inference: **KV cache**, paged attention, continuous batching, speculative decoding
- Agents & tool use, function calling, MCP
- Risks: hallucination, prompt injection, bias, data leakage

🏋️ **Fine‑tune with QLoRA**
```python
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig
from peft import LoraConfig, get_peft_model, prepare_model_for_kbit_training
from trl import SFTTrainer, SFTConfig
from datasets import load_dataset

base = "Qwen/Qwen2.5-0.5B-Instruct"          # small enough for a laptop GPU
bnb = BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_quant_type="nf4", bnb_4bit_compute_dtype=torch.bfloat16)
tok = AutoTokenizer.from_pretrained(base)
model = AutoModelForCausalLM.from_pretrained(base, quantization_config=bnb, device_map="auto")
model = prepare_model_for_kbit_training(model)   # enables grad checkpointing & stable k-bit training
model = get_peft_model(model, LoraConfig(r=16, lora_alpha=32, lora_dropout=0.05,
                                         target_modules=["q_proj", "k_proj", "v_proj", "o_proj"], task_type="CAUSAL_LM"))
model.print_trainable_parameters()            # usually < 1% of params

ds = load_dataset("yahma/alpaca-cleaned", split="train[:2000]")
ds = ds.map(lambda e: {"text": f"### Instruction:\n{e['instruction']}\n{e['input']}\n### Response:\n{e['output']}"})
trainer = SFTTrainer(model=model, train_dataset=ds, processing_class=tok,
                     args=SFTConfig(output_dir="out/qlora", per_device_train_batch_size=4,
                                    gradient_accumulation_steps=4, num_train_epochs=1, learning_rate=2e-4,
                                    logging_steps=10, dataset_text_field="text"))
trainer.train(); model.save_pretrained("models/qwen-lora")
```

🏋️ **Minimal RAG**
```python
from sentence_transformers import SentenceTransformer
import numpy as np
emb = SentenceTransformer("all-MiniLM-L6-v2")
docs = ["Refunds are processed in 5 days.", "Support is open 9am-5pm UTC.", "Shipping is free over $50."]
D = emb.encode(docs, normalize_embeddings=True)
q = "When can I call support?"
top = np.argsort(-(D @ emb.encode([q], normalize_embeddings=True)[0]))[:2]
prompt = "Answer using only this context:\n" + "\n".join(docs[i] for i in top) + f"\n\nQ: {q}\nA:"
# send `prompt` to your local LLM (Ollama / vLLM endpoint shown in Section 12)
```

| ⚖️ Pros | ⚖️ Cons |
|---|---|
| One model, thousands of tasks (zero/few‑shot) | Hallucinations; needs grounding & evaluation |
| Natural language interface, code generation | Expensive to train & serve; latency |
| LoRA/RAG make customization cheap | Security risks: prompt injection, data leaks |

🎯 **Use cases:** assistants & chatbots, document Q&A (RAG), code copilots, summarization, extraction to JSON, agents that call tools, classification without training data.

📏 **Benchmark**
| What | How |
|---|---|
| Knowledge/reasoning | MMLU, GSM8K, ARC, HellaSwag via **lm‑evaluation‑harness** |
| Code | HumanEval, MBPP (pass@k) |
| Chat quality | MT‑Bench, Arena‑style pairwise, **LLM‑as‑judge** |
| RAG | Retrieval recall@k / MRR, faithfulness, answer relevance (**RAGAS**) |
| Serving | Time‑to‑first‑token (TTFT), tokens/sec, inter‑token latency, VRAM, cost / 1M tokens |

🎓 **Expert checklist**
- [ ] Build a GPT from scratch (nanoGPT) and pre‑train on a small corpus
- [ ] Full fine‑tune vs LoRA vs QLoRA: memory math (`params × bytes × (1 + optimizer states)`)
- [ ] DPO derivation from RLHF objective; reward hacking
- [ ] Quantization error analysis (GPTQ, AWQ, GGUF k‑quants)
- [ ] Serving internals: PagedAttention, continuous batching, speculative decoding, prefix caching
- [ ] Advanced RAG: hybrid search (BM25 + dense), re‑rankers, chunking strategies, GraphRAG, evals
- [ ] Guardrails, red‑teaming, prompt‑injection defenses

---

## 9. Reinforcement Learning

🧒 **Like I'm 10:** You're teaching a puppy tricks. When it sits, it gets a treat (reward). When it chews your shoe, no treat. The puppy doesn't get instructions — it tries things and learns which actions lead to the most treats over time.

🏗️ **The RL loop**
```mermaid
flowchart LR
    AG["🤖 Agent<br/>policy π"] -->|"action a_t"| ENV["🌍 Environment"]
    ENV -->|"new state s_t+1"| AG
    ENV -->|"reward r_t"| AG
```

🔑 **Key concepts (shared):** states, actions, rewards, **return** (discounted by γ), **policy** π(a|s), **value function** V(s), **Q‑function** Q(s,a), **Bellman equation**, exploration vs exploitation (ε‑greedy), on‑policy vs off‑policy, model‑free vs model‑based.

---

### 9.1 Q‑Learning & Deep Q‑Network (DQN)

🧒 **Like I'm 10:** You keep a big score sheet: "In this room, if I go left, I expect 5 points; if right, 10 points." Every time you play, you update the sheet. DQN replaces the sheet with a neural network because the game has too many rooms to write down.

```mermaid
flowchart LR
    S["State s"] --> QN["Q-network"]
    QN --> QV["Q values for each action"]
    QV --> EG["ε-greedy pick action"]
    EG --> ENV["Environment"]
    ENV --> BUF[("Replay buffer<br/>s, a, r, s'")]
    BUF --> TGT["Target = r + γ·max Q_target(s')"]
    TGT --> LOSS["MSE / Huber loss"]
    LOSS --> QN
    QN -.->|"copy every N steps"| QT["Target network"]
    QT --> TGT
```

🔑 **Key concepts:** Bellman update `Q(s,a) ← Q + α[r + γ max Q(s',·) − Q]`, **experience replay**, **target network**, Double DQN, Dueling DQN, Prioritized replay. Works for **discrete** actions.

---

### 9.2 Policy Gradient & PPO

🧒 **Like I'm 10:** Instead of a score sheet, you directly learn "habits." If a habit led to a win, do it more often; if it led to losing, do it less. **PPO** adds a rule: "don't change your habits too much at once," so you don't forget what already works.

```mermaid
flowchart LR
    S["State"] --> ACTOR["Actor: policy π"]
    S --> CRITIC["Critic: value V(s)"]
    ACTOR --> A["Action"]
    A --> ENV["Environment"]
    ENV --> R["Rewards"]
    R --> ADV["Advantage A = R - V(s)<br/>GAE"]
    CRITIC --> ADV
    ADV --> CLIP["PPO clipped objective"]
    CLIP --> ACTOR
    ADV --> VL["Value loss"]
    VL --> CRITIC
```

🔑 **Key concepts:** REINFORCE, actor‑critic, advantage & GAE, PPO clipping, entropy bonus; SAC/TD3 for continuous control; RLHF uses PPO to align LLMs.

🏋️ **Train both** (Stable‑Baselines3)
```python
import gymnasium as gym
from stable_baselines3 import DQN, PPO
from stable_baselines3.common.evaluation import evaluate_policy

env = gym.make("CartPole-v1")
for Algo in (DQN, PPO):
    model = Algo("MlpPolicy", env, verbose=0, seed=42).learn(total_timesteps=50_000)
    mean, std = evaluate_policy(model, env, n_eval_episodes=20)
    print(Algo.__name__, f"reward={mean:.1f}±{std:.1f}")
    model.save(f"models/{Algo.__name__.lower()}_cartpole")
```

| ⚖️ Pros | ⚖️ Cons |
|---|---|
| Learns sequential decisions without labels | Sample‑inefficient; needs simulators |
| Can exceed human performance (games, control) | Unstable, sensitive to reward design & seeds |
| Core of LLM alignment (RLHF) | Hard to debug; reward hacking |

🎯 **Use cases:** robotics, game AI, recommendation & ad bidding, supply‑chain / inventory control, HVAC energy optimization, LLM alignment.

📏 **Benchmark:** mean episodic return ± std over **multiple seeds**, sample efficiency (return vs env steps), wall‑clock; standard suites: Gymnasium, Atari, MuJoCo, Procgen.

🎓 **Expert checklist**
- [ ] Derive the policy gradient theorem
- [ ] Implement DQN and PPO from scratch
- [ ] Offline RL (CQL, IQL), model‑based RL (Dreamer, MuZero)
- [ ] Multi‑armed & contextual bandits for production experimentation
- [ ] Reward shaping, sim‑to‑real transfer


---

## 10. Benchmarking Models the Right Way

🧒 **Like I'm 10:** A race is only fair if every runner runs the same track, with the same stopwatch, on the same day. Benchmarking means giving every model the **same data, same test, same rules**, then comparing not just "who's smartest" but also "who's fastest" and "who eats the least snacks" (memory and cost).

```mermaid
flowchart TB
    D["Fixed dataset split<br/>+ fixed seeds"] --> M1["Baseline<br/>Dummy / LogReg"]
    D --> M2["Model A"]
    D --> M3["Model B"]
    M1 --> Q["Quality metrics<br/>AUC, F1, RMSE"]
    M2 --> Q
    M3 --> Q
    M1 --> P["Performance metrics<br/>latency p50/p95/p99,<br/>throughput, memory, size"]
    M2 --> P
    M3 --> P
    Q --> S["Statistical test<br/>CV mean ± std,<br/>bootstrap CI"]
    P --> S
    S --> R["📋 Leaderboard &<br/>decision"]
```

### 10.1 The two axes you must measure

| Axis | Metrics | Tools |
|---|---|---|
| **Quality** | Task metrics (Sec. 4.6), calibration, fairness across slices, robustness | scikit‑learn, `evaluate`, lm‑eval‑harness, RAGAS |
| **Efficiency** | Training time, inference latency (p50/p95/p99), throughput (req/s, tokens/s), RAM/VRAM, model size, cost | `time.perf_counter`, `torch.profiler`, Locust, `nvidia-smi`, MLflow |

### 10.2 A reusable benchmark harness (classical models)

```python
import time, numpy as np, pandas as pd, joblib, os
from sklearn.model_selection import cross_val_score, StratifiedKFold
from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.svm import SVC
from sklearn.neighbors import KNeighborsClassifier
import xgboost as xgb

models = {
    "dummy":  DummyClassifier(strategy="most_frequent"),
    "logreg": make_pipeline(StandardScaler(), LogisticRegression(max_iter=2000)),
    "knn":    make_pipeline(StandardScaler(), KNeighborsClassifier()),
    "svm":    make_pipeline(StandardScaler(), SVC(probability=True)),
    "rf":     RandomForestClassifier(n_estimators=300, n_jobs=-1, random_state=42),
    "xgb":    xgb.XGBClassifier(n_estimators=300, learning_rate=0.05, max_depth=4),
}
cv = StratifiedKFold(5, shuffle=True, random_state=42)
rows = []
for name, m in models.items():
    auc = cross_val_score(m, Xc_tr, yc_tr, cv=cv, scoring="roc_auc")
    t0 = time.perf_counter(); m.fit(Xc_tr, yc_tr); train_s = time.perf_counter() - t0
    one = Xc_te[:1]; lat = []
    for _ in range(200):
        t = time.perf_counter(); m.predict_proba(one); lat.append((time.perf_counter() - t) * 1000)
    joblib.dump(m, f"models/bench_{name}.joblib"); size_kb = os.path.getsize(f"models/bench_{name}.joblib") / 1024
    rows.append(dict(model=name, cv_auc=f"{auc.mean():.4f}±{auc.std():.4f}", train_s=round(train_s, 3),
                     p50_ms=round(np.percentile(lat, 50), 3), p99_ms=round(np.percentile(lat, 99), 3),
                     size_kb=round(size_kb, 1)))
print(pd.DataFrame(rows).to_markdown(index=False))
```

### 10.3 Benchmarking deep learning & LLM inference

```python
import torch, time
@torch.inference_mode()
def bench(model, example, runs=100, warmup=10):
    model.eval().to(device); example = example.to(device)
    for _ in range(warmup): model(example)
    if device == "cuda": torch.cuda.synchronize()
    t = time.perf_counter()
    for _ in range(runs): model(example)
    if device == "cuda": torch.cuda.synchronize()
    ms = (time.perf_counter() - t) / runs * 1000
    return {"latency_ms": ms, "throughput_per_s": example.shape[0] / ms * 1000,
            "params_M": sum(p.numel() for p in model.parameters()) / 1e6}
print(bench(small_cnn, torch.randn(64, 1, 28, 28)))
```

LLM serving benchmarks: `vllm bench serve` / `benchmark_serving.py`, `llama-bench` (llama.cpp), or a Locust script hitting `/v1/chat/completions` — record **TTFT, inter‑token latency, tokens/s, concurrency vs latency curve**.

### 10.4 Benchmarking rules experts follow
1. Always include a **dumb baseline** (mean, majority class, last value, BM25).
2. Same splits, same preprocessing, **multiple seeds**; report mean ± std.
3. Tune every model with the **same budget** (e.g., 50 Optuna trials each).
4. Measure latency **after warm‑up**, with realistic batch sizes, on the **target hardware**.
5. Evaluate on **slices** (by region, device, class) — averages hide failures.
6. Check significance (paired bootstrap / McNemar) before claiming a win.
7. Log everything to **MLflow / Weights & Biases** so results are reproducible.

---

## 11. Deploying Models Locally

🧒 **Like I'm 10:** Training a model is like baking a cake. **Deploying** is putting the cake in a box (saving it), labeling the box (versioning), and placing it in a shop window (a server) so others can have a slice whenever they ask.

### 11.1 The deployment pipeline

```mermaid
flowchart LR
    TR["Trained model<br/>in memory"] --> SER["Serialize<br/>joblib · .pt · ONNX · GGUF"]
    SER --> REG["Model registry<br/>MLflow, versioned"]
    REG --> OPT["Optimize<br/>quantize, compile, prune"]
    OPT --> PKG["Package<br/>API + deps → Docker image"]
    PKG --> RUN["Run locally<br/>docker run / uvicorn"]
    RUN --> TST["Smoke + load tests"]
    TST --> MON["Monitor<br/>logs, metrics, drift"]
```

### 11.2 Which format for which model?

| Model family | Save format | Fast local runtime | Notes |
|---|---|---|---|
| scikit‑learn (linear, SVM, RF, KNN, NB, KMeans, PCA) | `joblib` / `skops` | sklearn, **ONNX Runtime** (`skl2onnx`) | Pin sklearn version! Pickle is not safe for untrusted files — prefer `skops` or ONNX |
| XGBoost / LightGBM / CatBoost | native `.json` / `.txt` / `.cbm` | native, ONNX (`onnxmltools`), **Treelite** | Native format is version‑stable |
| PyTorch (MLP, CNN, RNN, GNN, VAE, GAN) | `state_dict` `.pt`, **TorchScript**, `torch.export`, **ONNX** | ONNX Runtime, TorchServe, **TensorRT** (NVIDIA), OpenVINO (Intel CPU) | Export with dynamic batch axis |
| Hugging Face Transformers | `save_pretrained` (safetensors) | `pipeline`, ONNX via **Optimum**, TGI | safetensors is safe & fast |
| Diffusion | `diffusers` folder (safetensors) | diffusers + `torch.compile`, ComfyUI | fp16, xFormers/SDPA |
| LLMs | safetensors, **GGUF**, AWQ/GPTQ | **Ollama**, **llama.cpp**, **vLLM**, LM Studio | Quantize to 4‑bit for laptops |
| RL (SB3) | `.zip` | SB3 `load`, ONNX export of the policy | Export only the policy network |

### 11.3 Export examples

```python
# --- scikit-learn → ONNX
from skl2onnx import to_onnx
onx = to_onnx(rf, Xc_tr[:1].astype(np.float32))
open("models/rf.onnx", "wb").write(onx.SerializeToString())

# --- PyTorch → ONNX (dynamic batch)
small_cnn.eval().cpu()
torch.onnx.export(small_cnn, torch.randn(1, 1, 28, 28), "models/cnn.onnx",
                  input_names=["input"], output_names=["logits"],
                  dynamic_axes={"input": {0: "batch"}, "logits": {0: "batch"}}, opset_version=17)

# --- Verify parity between frameworks (always do this!)
import onnxruntime as ort
sess = ort.InferenceSession("models/cnn.onnx", providers=["CPUExecutionProvider"])
x = torch.randn(4, 1, 28, 28)
np.testing.assert_allclose(sess.run(None, {"input": x.numpy()})[0],
                           small_cnn(x).detach().numpy(), rtol=1e-3, atol=1e-4)

# --- Dynamic INT8 quantization (CPU speed-up for Linear/LSTM layers)
q_model = torch.ao.quantization.quantize_dynamic(mlp.cpu(), {nn.Linear}, dtype=torch.qint8)
```

```bash
# --- Hugging Face → ONNX with Optimum
optimum-cli export onnx --model models/bert-sentiment models/bert-onnx/

# --- LLM: merge LoRA, convert to GGUF, quantize, run with llama.cpp / Ollama
python -c "from peft import AutoPeftModelForCausalLM as M; m=M.from_pretrained('models/qwen-lora'); m.merge_and_unload().save_pretrained('models/qwen-merged')"
python llama.cpp/convert_hf_to_gguf.py models/qwen-merged --outfile models/qwen.gguf
./llama.cpp/build/bin/llama-quantize models/qwen.gguf models/qwen-q4_k_m.gguf Q4_K_M
```

### 11.4 Track & register with MLflow

```python
import mlflow, mlflow.sklearn
mlflow.set_experiment("breast-cancer")
with mlflow.start_run():
    mlflow.log_params({"n_estimators": 500, "max_features": "sqrt"})
    mlflow.log_metric("test_auc", roc_auc_score(yc_te, rf.predict_proba(Xc_te)[:, 1]))
    mlflow.sklearn.log_model(rf, "model", registered_model_name="cancer-rf")
# UI: `mlflow ui` → http://127.0.0.1:5000
# Instant REST server: `mlflow models serve -m models:/cancer-rf/1 -p 5001 --env-manager local`
```

---

## 12. Serving Models

🧒 **Like I'm 10:** Serving is like running a lemonade stand. Customers (apps) walk up and ask for lemonade (a prediction). You need a counter (an **API**), a menu (the **input format**), a fast way to pour (an **optimized model**), and if a big crowd shows up, you pour several cups at once (**batching**) or open more stands (**scaling**).

### 12.1 Serving architecture

```mermaid
flowchart LR
    C["📱 Client app"] -->|"HTTP / gRPC<br/>JSON request"| LB["Load balancer<br/>nginx"]
    LB --> W1["API worker 1<br/>FastAPI"]
    LB --> W2["API worker 2<br/>FastAPI"]
    W1 --> V["Validate input<br/>Pydantic"]
    W2 --> V
    V --> PRE["Preprocess"]
    PRE --> BATCH["Dynamic batcher"]
    BATCH --> MOD["Model runtime<br/>ONNX / Torch / vLLM"]
    MOD --> POST["Postprocess"]
    POST --> RESP["JSON response"]
    MOD --> MET["Metrics & logs<br/>Prometheus"]
    RESP --> C
```

### 12.2 Choosing a serving tool

| Tool | Best for | Highlights |
|---|---|---|
| **FastAPI + Uvicorn** | Any model, full control | Simple, Pydantic validation, async |
| **BentoML** | Packaging many model types | Adaptive batching, builds Docker images |
| **MLflow Models** | Quick REST from registry | One command serving |
| **TorchServe** | PyTorch at scale | Handlers, batching, metrics |
| **NVIDIA Triton** | Multi‑framework GPU serving | ONNX/TensorRT/PyTorch/FIL, dynamic batching, ensembles |
| **ONNX Runtime** | Fast CPU/GPU inference anywhere | Embed inside FastAPI |
| **vLLM** | High‑throughput LLM serving | PagedAttention, continuous batching, OpenAI‑compatible API |
| **TGI / SGLang** | LLM serving | Production LLM servers |
| **Ollama / llama.cpp / LM Studio** | LLMs on laptops (CPU/Apple Silicon) | GGUF, 1‑command run |
| **Ray Serve / KServe** | Scaling to clusters / Kubernetes | Autoscaling, composition |

### 12.3 Universal FastAPI server (classical + ONNX)

`src/serve.py`
```python
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field, conlist
import joblib, numpy as np, onnxruntime as ort, time, logging

log = logging.getLogger("uvicorn")
MODELS = {}

class PredictRequest(BaseModel):
    instances: list[conlist(float, min_length=30, max_length=30)] = Field(..., description="Rows of 30 features")

class PredictResponse(BaseModel):
    model: str
    predictions: list[int]
    probabilities: list[float]
    latency_ms: float

@asynccontextmanager
async def lifespan(app: FastAPI):          # modern replacement for the deprecated @app.on_event("startup")
    MODELS["rf"] = joblib.load("models/rf.joblib")
    MODELS["logreg"] = joblib.load("models/logreg.joblib")
    MODELS["rf_onnx"] = ort.InferenceSession("models/rf.onnx", providers=["CPUExecutionProvider"])
    log.info("Loaded models: %s", list(MODELS))
    yield
    MODELS.clear()

app = FastAPI(title="ML Model Server", version="1.0.0", lifespan=lifespan)

@app.get("/health")
def health():
    return {"status": "ok", "models": list(MODELS)}

@app.post("/predict/{name}", response_model=PredictResponse)
def predict(name: str, req: PredictRequest):
    if name not in MODELS:
        raise HTTPException(404, f"Unknown model '{name}'")
    X = np.asarray(req.instances, dtype=np.float32)
    t = time.perf_counter()
    m = MODELS[name]
    if isinstance(m, ort.InferenceSession):
        labels, probs = m.run(None, {m.get_inputs()[0].name: X})
        p1 = [float(d[1]) for d in probs]; preds = [int(l) for l in labels]
    else:
        p1 = m.predict_proba(X)[:, 1].tolist(); preds = [int(p > 0.5) for p in p1]
    return PredictResponse(model=name, predictions=preds, probabilities=p1,
                           latency_ms=(time.perf_counter() - t) * 1000)
```

Run & call it:
```bash
uvicorn src.serve:app --host 0.0.0.0 --port 8000 --workers 2
curl -X POST localhost:8000/predict/rf -H "Content-Type: application/json" \
     -d '{"instances": [[17.99,10.38,122.8,1001,0.1184,0.2776,0.3001,0.1471,0.2419,0.07871,1.095,0.9053,8.589,153.4,0.006399,0.04904,0.05373,0.01587,0.03003,0.006193,25.38,17.33,184.6,2019,0.1622,0.6656,0.7119,0.2654,0.4601,0.1189]]}'
# Interactive docs at http://localhost:8000/docs
```

### 12.4 Serving a PyTorch image model (CNN)

```python
from fastapi import UploadFile, File
from PIL import Image
import io, torchvision.transforms as T
cnn_sess = ort.InferenceSession("models/cnn.onnx", providers=["CPUExecutionProvider"])
tf = T.Compose([T.Grayscale(), T.Resize((28, 28)), T.ToTensor(), T.Normalize((0.1307,), (0.3081,))])

@app.post("/classify-digit")
async def classify(file: UploadFile = File(...)):
    img = Image.open(io.BytesIO(await file.read()))
    x = tf(img).unsqueeze(0).numpy()
    logits = cnn_sess.run(None, {"input": x})[0][0]
    probs = np.exp(logits - logits.max()); probs /= probs.sum()
    return {"digit": int(probs.argmax()), "confidence": float(probs.max())}
```

### 12.5 Serving Transformers (Hugging Face)

```python
from transformers import pipeline
sentiment = pipeline("text-classification", model="models/bert-sentiment", device=0 if torch.cuda.is_available() else -1)

class TextReq(BaseModel):
    texts: list[str]

@app.post("/sentiment")
def sent(req: TextReq):
    return sentiment(req.texts, batch_size=32, truncation=True)
```

### 12.6 Serving LLMs locally

```mermaid
flowchart LR
    APP["Your app / RAG code"] -->|"OpenAI-compatible<br/>/v1/chat/completions"| SRV{"Local LLM server"}
    SRV --> OL["Ollama<br/>laptop, GGUF"]
    SRV --> LC["llama.cpp server<br/>CPU / Metal / CUDA"]
    SRV --> VL["vLLM<br/>NVIDIA GPU, high throughput"]
    VL --> KV["PagedAttention<br/>KV cache"]
    VL --> CB["Continuous batching"]
```

```bash
# Option A — Ollama (easiest)
ollama pull llama3.2:3b
ollama run llama3.2:3b "Explain gradient descent to a 10 year old"
# custom GGUF:  echo 'FROM ./models/qwen-q4_k_m.gguf' > Modelfile && ollama create my-qwen -f Modelfile

# Option B — llama.cpp server
./llama.cpp/build/bin/llama-server -m models/qwen-q4_k_m.gguf --port 8080 -c 4096

# Option C — vLLM (GPU) with LoRA adapter
vllm serve Qwen/Qwen2.5-0.5B-Instruct --enable-lora --lora-modules myqwen=models/qwen-lora --port 8001
```

```python
# Same client code for all three (OpenAI-compatible)
from openai import OpenAI
client = OpenAI(base_url="http://localhost:11434/v1", api_key="not-needed")   # Ollama
r = client.chat.completions.create(model="llama3.2:3b",
        messages=[{"role": "user", "content": "Give me 3 uses of K-Means."}], temperature=0.2)
print(r.choices[0].message.content)
```

### 12.7 Serving an RL policy

```python
from stable_baselines3 import PPO
policy = PPO.load("models/ppo_cartpole")
class StateReq(BaseModel):
    state: conlist(float, min_length=4, max_length=4)
@app.post("/act")
def act(req: StateReq):
    action, _ = policy.predict(np.array(req.state), deterministic=True)
    return {"action": int(action)}
```

### 12.8 Containerize it

`Dockerfile`
```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY src/ src/
COPY models/ models/
EXPOSE 8000
HEALTHCHECK CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8000/health')"
CMD ["uvicorn", "src.serve:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "2"]
```

```bash
docker build -t ml-server:1.0 .
docker run -p 8000:8000 ml-server:1.0
# GPU: docker run --gpus all ...
```

### 12.9 Serving patterns to know

```mermaid
flowchart TB
    P["Serving patterns"] --> ON["Online / real-time<br/>REST, gRPC, < 100 ms"]
    P --> BA["Batch / offline<br/>nightly scoring job"]
    P --> ST["Streaming<br/>Kafka consumer"]
    P --> ED["Edge / on-device<br/>ONNX, TFLite, CoreML"]
    ON --> REL["Release strategies"]
    REL --> SH["Shadow: new model sees<br/>traffic, answers ignored"]
    REL --> CA["Canary: 5% traffic first"]
    REL --> AB["A/B test: compare<br/>business metrics"]
    REL --> BG["Blue/green: instant swap<br/>& rollback"]
```

---

## 13. Testing ML Systems

🧒 **Like I'm 10:** Before a new bike is sold, people check the brakes, the bell, and the wheels, then ride it on bumpy roads. ML testing checks the **data** (the ingredients), the **model** (does it give sensible answers?), and the **server** (does it respond fast and not crash when 1,000 people knock at once?).

### 13.1 The ML test pyramid

```mermaid
flowchart TB
    subgraph Pyramid["ML Test Pyramid"]
        direction TB
        L5["🔺 Online: A/B tests, monitoring"]
        L4["Load & performance tests<br/>Locust, k6"]
        L3["API / integration tests<br/>pytest + httpx"]
        L2["Model behavior tests<br/>invariance, directional, slices, regression"]
        L1["Data & unit tests<br/>schemas, features, transforms"]
    end
    L1 --> L2 --> L3 --> L4 --> L5
```

### 13.2 Data tests

```python
# tests/test_data.py
import pandas as pd, numpy as np
from sklearn.datasets import load_breast_cancer

def test_schema_and_ranges():
    df = load_breast_cancer(as_frame=True).frame
    assert df.shape[1] == 31
    assert not df.isna().any().any(), "No missing values allowed"
    assert (df["mean radius"] > 0).all()
    assert set(df["target"].unique()) <= {0, 1}
```
Tools for production: **Great Expectations**, **Pandera**, **Deepchecks**.

### 13.3 Model behavior tests

```python
# tests/test_model.py
import joblib, numpy as np, pytest
from sklearn.metrics import roc_auc_score

@pytest.fixture(scope="module")
def model(): return joblib.load("models/rf.joblib")

def test_minimum_quality(model):                       # regression gate
    from sklearn.datasets import load_breast_cancer
    from sklearn.model_selection import train_test_split
    X, y = load_breast_cancer(return_X_y=True)
    _, Xte, _, yte = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)
    assert roc_auc_score(yte, model.predict_proba(Xte)[:, 1]) >= 0.95

def test_output_shape_and_range(model):
    p = model.predict_proba(np.random.rand(10, 30))
    assert p.shape == (10, 2) and np.allclose(p.sum(1), 1) and (p >= 0).all()

def test_deterministic(model):
    x = np.random.RandomState(0).rand(5, 30)
    assert np.array_equal(model.predict(x), model.predict(x))

def test_invariance_tiny_noise(model):                 # robustness
    x = np.random.RandomState(1).rand(50, 30) * 10
    assert (model.predict(x) == model.predict(x + 1e-6)).mean() > 0.98
```

For NLP models, use **CheckList**‑style tests:
| Test type | Example |
|---|---|
| **Invariance** | "The flight was great" ≈ "The flight was great!!" |
| **Directional** | Adding "not" should flip/lower positive sentiment |
| **Minimum functionality** | "I love it" must be positive |
| **Fairness / slice** | Swap names/genders → prediction should not change |

For LLMs: golden Q&A sets, **LLM‑as‑judge** scoring, RAG faithfulness, JSON schema validity, prompt‑injection red‑team cases (promptfoo, DeepEval, RAGAS).

### 13.4 API tests

```python
# tests/test_api.py
from fastapi.testclient import TestClient
from src.serve import app

def test_health_and_predict():
    with TestClient(app) as c:
        assert c.get("/health").json()["status"] == "ok"
        r = c.post("/predict/rf", json={"instances": [[0.5] * 30]})
        assert r.status_code == 200
        body = r.json()
        assert body["predictions"][0] in (0, 1) and 0 <= body["probabilities"][0] <= 1

def test_bad_input_rejected():
    with TestClient(app) as c:
        assert c.post("/predict/rf", json={"instances": [[1, 2, 3]]}).status_code == 422
        assert c.post("/predict/nope", json={"instances": [[0.5] * 30]}).status_code == 404
```
Run: `pytest -q`

### 13.5 Load tests

```python
# locustfile.py
from locust import HttpUser, task, between
class ModelUser(HttpUser):
    wait_time = between(0.01, 0.1)
    @task
    def predict(self):
        self.client.post("/predict/rf_onnx", json={"instances": [[0.5] * 30]})
```
```bash
locust -f locustfile.py --host http://localhost:8000 --users 200 --spawn-rate 20 --run-time 1m --headless
```
Watch: **p95/p99 latency, requests/s, error rate**, CPU/GPU utilization. Set SLOs (e.g., p99 < 50 ms at 500 rps).

### 13.6 CI for ML

```mermaid
flowchart LR
    PR["Git push / PR"] --> LINT["Lint & unit tests"]
    LINT --> DT["Data validation"]
    DT --> TRN["Train or load candidate"]
    TRN --> EV["Eval vs champion<br/>quality gate"]
    EV -->|pass| BLD["Build Docker image"]
    BLD --> API["API + load tests"]
    API --> REG["Register model version"]
    EV -->|fail| STOP["❌ Block merge"]
```

---

## 14. Monitoring & MLOps

🧒 **Like I'm 10:** Once your lemonade stand is open, you keep watching: Are customers happy? Did the lemons change and taste sour (data drift)? Is the line too long (latency)? If things go wrong, you fix the recipe and retrain.

```mermaid
flowchart LR
    PROD["Production model"] --> LOGS["Log inputs,<br/>outputs, latency"]
    LOGS --> SYS["System metrics<br/>Prometheus + Grafana"]
    LOGS --> DR["Data drift<br/>PSI, KS test"]
    LOGS --> PD["Prediction drift"]
    GT["Delayed ground truth"] --> PERF["Live accuracy"]
    DR --> ALERT{"Threshold<br/>breached?"}
    PD --> ALERT
    PERF --> ALERT
    ALERT -->|yes| RT["Retrain pipeline"]
    RT --> EVAL["Eval & approve"]
    EVAL --> PROD
```

| What to monitor | Examples | Tools |
|---|---|---|
| System | latency, throughput, errors, CPU/GPU, memory | Prometheus, Grafana, OpenTelemetry |
| Data quality | missing values, schema changes, out‑of‑range | Great Expectations, Evidently |
| Drift | feature drift (PSI, KS, Wasserstein), concept drift | **Evidently**, WhyLabs, NannyML |
| Model quality | accuracy once labels arrive, business KPIs | MLflow, custom dashboards |
| LLM‑specific | cost/token, hallucination rate, toxicity, user feedback | Langfuse, Arize Phoenix, OpenLLMetry |

```python
# Quick drift report with Evidently
from evidently import Report
from evidently.presets import DataDriftPreset
import pandas as pd
ref = pd.DataFrame(Xc_tr); cur = pd.DataFrame(Xc_te * 1.1)       # simulate drift
snapshot = Report([DataDriftPreset()]).run(current_data=cur, reference_data=ref)   # Evidently >= 0.7 API
snapshot.save_html("drift.html")
```

**MLOps maturity levels**
| Level | Description |
|---|---|
| 0 — Manual | Notebooks, manual deploys |
| 1 — Pipeline automation | Automated training pipeline, model registry, CI tests |
| 2 — CI/CD/CT | Automatic retraining on drift, canary deploys, full monitoring, feature store |

---

## 15. The Expert Checklist & Capstone Projects

### 15.1 One‑page model summary

| Model | Type | 🧒 One‑liner | Best for | Avoid when | Serve with |
|---|---|---|---|---|---|
| Linear Regression | Supervised – regression | A ruler through dots | Baselines, interpretability | Strong non‑linearity | FastAPI + joblib/ONNX |
| Logistic Regression | Supervised – classification | Ruler + S‑slide → probability | Risk scores, text | Complex interactions | FastAPI + joblib/ONNX |
| KNN | Supervised | Ask your nearest neighbors | Small data, similarity search | High dims, big data | FAISS / vector DB |
| Naive Bayes | Supervised | Multiply word clues | Fast text baseline | Correlated features | FastAPI |
| SVM | Supervised | Widest gap between marbles | Small/medium high‑dim | > 100k rows | FastAPI + ONNX |
| Decision Tree | Supervised | 20 Questions | Explainable rules | Need top accuracy | FastAPI |
| Random Forest | Ensemble – bagging | Crowd of trees voting | Robust tabular baseline | Tight latency/memory | ONNX / Treelite |
| Gradient Boosting | Ensemble – boosting | Students fixing mistakes | Best tabular accuracy | Tiny data, extrapolation | Native / Triton FIL |
| K‑Means | Unsupervised | Hula hoops around candy | Segmentation | Odd‑shaped clusters | Batch job / FastAPI |
| DBSCAN | Unsupervised | Crowds on a playground | Any‑shape clusters, outliers | Varying density | Batch job |
| PCA | Dim. reduction | Best camera angle | Compression, preprocessing | Non‑linear structure | Inside pipeline |
| Isolation Forest | Anomaly detection | Weird ones are easy to find | Fraud, faults | Labeled data available | FastAPI |
| MLP | Deep learning | Factory floors | Embeddings, tabular DL | Small tabular data | ONNX Runtime |
| CNN | Deep learning | Magnifying glasses | Images, video, audio | Non‑grid data | ONNX / TensorRT / Triton |
| RNN/LSTM | Deep learning | Memory notebook | Time series, streaming | Long text (use Transformer) | ONNX / TorchServe |
| Transformer | Deep learning | Every word looks at every word | NLP, vision, multimodal | Very low compute | HF + Optimum / TGI |
| Autoencoder/VAE | Generative / unsupervised | Describe in 5 words, redraw | Anomalies, latents | Need sharp images | ONNX |
| GNN | Deep learning | Learn from your friends | Graphs, molecules, fraud rings | No relational structure | TorchServe |
| GAN | Generative | Forger vs detective | Super‑resolution, style | Need stable training | ONNX / TensorRT |
| Diffusion | Generative | Clean the sand step by step | Text‑to‑image, editing | Real‑time on CPU | diffusers / ComfyUI |
| LLM | Foundation | Super‑reader guessing next word | Chat, RAG, code, agents | Strict determinism, tiny budgets | Ollama / llama.cpp / vLLM |
| DQN / PPO | Reinforcement | Puppy learning tricks | Control, games, RLHF | No simulator/reward | FastAPI policy endpoint |

### 15.2 What every ML expert should know cold

```mermaid
mindmap
  root(("ML Expert"))
    Math
      Linear algebra
      Probability & statistics
      Calculus & optimization
      Information theory
    Modeling
      Classical ML
      Ensembles
      Deep learning
      Transformers & LLMs
      Generative models
      Reinforcement learning
    Data
      Feature engineering
      Leakage prevention
      Labeling & weak supervision
      Data versioning
    Evaluation
      Metrics selection
      Cross-validation
      Statistical testing
      Slice & fairness analysis
    Engineering
      PyTorch internals
      Distributed training
      Quantization & compilation
      Serving & batching
    MLOps
      CI/CD/CT
      Registry & tracking
      Monitoring & drift
      Cost optimization
    Responsible AI
      Explainability SHAP
      Privacy
      Safety & red-teaming
```

### 15.3 The expert "train → deploy → serve → test" matrix

A real expert has done **all four columns** for **every row** at least once:

| Model | Train ✔ | Benchmark ✔ | Deploy (format) ✔ | Serve (endpoint) ✔ | Test ✔ |
|---|---|---|---|---|---|
| Linear / Logistic | Ridge + LogReg on tabular | vs Dummy, CV AUC/RMSE | joblib + ONNX | `/predict/logreg` FastAPI | pytest quality gate + Locust |
| KNN | KNN + FAISS index | recall@k vs latency | FAISS index file | `/similar` endpoint | recall regression test |
| Naive Bayes / SVM | TF‑IDF text classifiers | macro‑F1, train time | joblib / ONNX | `/classify-text` | CheckList invariance tests |
| Trees / RF / XGBoost | Optuna‑tuned GBDT | AUC, p99 latency, size | native JSON + Treelite | Triton FIL or FastAPI | SHAP sanity + drift test |
| K‑Means / PCA / IsoForest | Segmentation + anomaly pipeline | silhouette, anomaly AUC | joblib pipeline | batch scoring job | schema & stability tests |
| MLP / CNN | ResNet transfer learning | top‑1, mAP, imgs/s | ONNX + INT8 / TensorRT | `/classify-image` | parity test (Torch vs ONNX) |
| LSTM / Transformer | Forecaster + BERT fine‑tune | MAPE, F1, tokens/s | TorchScript / Optimum ONNX | `/forecast`, `/sentiment` | walk‑forward backtest |
| VAE / GAN / Diffusion | DCGAN on MNIST, LoRA on SD | FID, CLIP score, s/image | safetensors fp16 | `/generate` with queue | output safety filters |
| LLM | QLoRA + RAG | MMLU subset, RAGAS, TTFT | merged → GGUF Q4_K_M | Ollama / vLLM OpenAI API | golden set + LLM‑judge + injection tests |
| RL | DQN & PPO on CartPole/LunarLander | return ± std over 5 seeds | SB3 zip → ONNX policy | `/act` endpoint | deterministic policy replay test |

### 15.4 Capstone projects (portfolio‑ready)

1. **Tabular end‑to‑end**: Credit default model — EDA → LightGBM with Optuna → SHAP report → ONNX → FastAPI in Docker → Locust load test → Evidently drift dashboard.
2. **Computer vision**: Defect detector with YOLO → TensorRT/ONNX INT8 → webcam demo → mAP & FPS benchmark.
3. **NLP**: Support‑ticket classifier (BERT) + CheckList test suite + A/B comparison vs TF‑IDF + LogReg.
4. **LLM / RAG**: "Chat with your PDFs" — chunking + embeddings + re‑ranker + local Llama via Ollama → RAGAS evaluation → prompt‑injection tests.
5. **Fine‑tuning**: QLoRA a 1–3B model on a domain dataset → merge → GGUF → serve with llama.cpp → compare to base model with LLM‑as‑judge.
6. **Generative**: Train DDPM on CIFAR‑10 (small) and a DreamBooth LoRA on Stable Diffusion; report FID.
7. **RL**: PPO agent for LunarLander; serve the policy; record video; compare DQN vs PPO sample efficiency.
8. **MLOps capstone**: Combine #1 with GitHub Actions CI, MLflow registry, canary deploy, automated retraining on drift.

### 15.5 Recommended resources

| Topic | Resource |
|---|---|
| Classical ML | *Hands‑On Machine Learning* (Géron); scikit‑learn user guide; *An Introduction to Statistical Learning* |
| Deep learning | *Deep Learning* (Goodfellow et al.); fast.ai; *Dive into Deep Learning* (d2l.ai) |
| Transformers / LLMs | Karpathy's "Neural Networks: Zero to Hero" & nanoGPT; Hugging Face course |
| Generative | Hugging Face Diffusion course; Lilian Weng's blog posts on diffusion & GANs |
| RL | Sutton & Barto *Reinforcement Learning*; OpenAI Spinning Up; Hugging Face Deep RL course |
| MLOps | *Designing Machine Learning Systems* (Chip Huyen); Made With ML; MLOps Zoomcamp |

---

> 🎉 **Final 10‑year‑old summary:** Machine learning is teaching computers by showing examples instead of writing rules. Simple models are like rulers and question games; big models are like teams of tiny calculators that pay attention to everything. Once a model is trained, we box it up, put it on a server, test that it works and stays fast, and keep watching it so it keeps giving good answers. Keep practicing — every expert started with a single straight line through some dots! 📈
