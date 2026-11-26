# 🧠 ML Basic → Expert — Notebook Series

13 runnable Jupyter notebooks, one per section of the companion guide `ML_Basic_to_Expert_Guide.md`.
Each notebook has an **explanation for a 10-year-old**, **Mermaid architecture diagrams**, **key concepts**, **training / benchmarking / deployment / serving / testing code**, and an **expert checklist**.

## ▶ Quick start
```bash
cd ml_notebooks
python -m venv ml-env
ml-env\Scripts\activate          # Windows   (Mac/Linux: source ml-env/bin/activate)
pip install jupyterlab
jupyter lab
```
Open `00_Roadmap_and_Setup.ipynb` and run the install cell first.
Mermaid diagrams render natively in **JupyterLab 4.1+** and in **VS Code** (with a Markdown Mermaid extension).

## 📚 Notebooks (run in this order)
| # | Notebook | Covers | Hardware | Produces |
|---|---|---|---|---|
| 00 | Roadmap_and_Setup | Learning path, environment, project layout | CPU | installed packages, folders |
| 01 | Core_Concepts | ML families, lifecycle, loss, gradient descent, bias–variance, metrics + hands-on demos | CPU | – |
| 02 | Classical_Supervised_Models | Linear/Logistic, KNN, Naive Bayes, SVM, Tree, Random Forest, XGBoost | CPU | `models/*.joblib`, `xgb.json` |
| 03 | Unsupervised_Models | K-Means, DBSCAN, PCA, Isolation Forest | CPU | – |
| 04 | Deep_Learning_Models | MLP, CNN, LSTM, Transformer (BERT fine-tune), VAE, GNN | CPU ok, GPU faster | `mlp.pt`, `cnn.pt`, `bert-sentiment/` |
| 05 | Generative_and_LLMs | GAN, Diffusion, LLM, LoRA/QLoRA, RAG | **GPU** for diffusion/QLoRA | `qwen-lora/` |
| 06 | Reinforcement_Learning | Q-learning/DQN, PPO | CPU | `dqn_cartpole.zip`, `ppo_cartpole.zip` |
| 07 | Benchmarking | Quality + latency + size leaderboard, DL benchmarking | CPU | leaderboard table |
| 08 | Deploy_Locally | Formats, ONNX export + parity check, quantization, GGUF, MLflow | CPU | `rf.onnx`, `cnn.onnx` |
| 09 | Serving_Models | FastAPI server, image/text/LLM/RL endpoints, Ollama/vLLM, Docker | CPU | `src/serve.py`, `Dockerfile` |
| 10 | Testing_ML_Systems | Data, model behavior, API, load tests, CI | CPU | `tests/`, `locustfile.py` |
| 11 | Monitoring_and_MLOps | Drift detection, monitoring, MLOps maturity | CPU | `drift.html` |
| 12 | Expert_Checklist_and_Capstones | Model summary, expert matrix, capstone projects | – | – |

All notebooks share this folder as the working directory, so models saved in one are picked up by the next (`models/`, `src/`, `tests/`).
Each notebook starts with a **Setup** cell, so most can also run on their own.
