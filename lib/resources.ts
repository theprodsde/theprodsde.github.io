export type LearningResource = {
  title: string;
  description: string;
  href: string;
  format: string;
  readLabel?: string;
};

export type ResourceGroup = {
  id: string;
  title: string;
  description: string;
  sourceCredit?: {
    name: string;
    href: string;
  };
  resources: LearningResource[];
  collections?: ResourceCollection[];
};

export type ResourceCollection = {
  id: string;
  title: string;
  description: string;
  overview: LearningResource;
  resources: LearningResource[];
};

const aiMlResources: LearningResource[] = [
  {
    title: "Data Science: Zero to Expert",
    description: "A structured learning guide covering data science foundations and advanced topics.",
    href: "/resources/ai-ml/Data_Science_Zero_to_Expert.pdf",
    format: "PDF",
    readLabel: "Read PDF",
  },
  {
    title: "Full-Stack AI Playbook",
    description: "A presentation companion to the full-stack AI engineering guide.",
    href: "/resources/ai-ml/Full_Stack_AI_Playbook.pptx",
    format: "PowerPoint",
  },
  {
    title: "Machine Learning: Basic to Expert",
    description: "A text guide to machine learning concepts, models, benchmarking, deployment, and operations.",
    href: "/resources/ai-ml/ML_Basic_to_Expert_Guide.md",
    format: "Markdown",
    readLabel: "Read guide",
  },
  {
    title: "Machine Learning: Basic to Expert (PDF)",
    description: "The PDF edition of the machine learning guide.",
    href: "/resources/ai-ml/ML_Basic_to_Expert_Guide.pdf",
    format: "PDF",
    readLabel: "Read PDF",
  },
  {
    title: "Machine Learning: Zero to Expert",
    description: "A presentation edition for learning machine learning from foundational to advanced topics.",
    href: "/resources/ai-ml/ML_Zero_to_Expert.pptx",
    format: "PowerPoint",
  },
  {
    title: "Production RAG Patterns",
    description: "A presentation on patterns for retrieval-augmented generation systems.",
    href: "/resources/ai-ml/Production_RAG_Patterns.pptx",
    format: "PowerPoint",
  },
];

const mlSeriesResources: LearningResource[] = [
  {
    title: "Roadmap and Setup",
    description: "Start the notebook series and prepare the local learning environment.",
    href: "/resources/ai-ml/notebooks/00_Roadmap_and_Setup.ipynb",
    format: "Jupyter Notebook",
  },
  {
    title: "Core Concepts",
    description: "Explore ML families, lifecycle, loss, gradient descent, bias-variance, and metrics.",
    href: "/resources/ai-ml/notebooks/01_Core_Concepts.ipynb",
    format: "Jupyter Notebook",
  },
  {
    title: "Classical Supervised Models",
    description: "Work through linear and logistic regression, KNN, Naive Bayes, SVMs, trees, and ensembles.",
    href: "/resources/ai-ml/notebooks/02_Classical_Supervised_Models.ipynb",
    format: "Jupyter Notebook",
  },
  {
    title: "Unsupervised Models",
    description: "Explore K-Means, DBSCAN, PCA, and isolation forests.",
    href: "/resources/ai-ml/notebooks/03_Unsupervised_Models.ipynb",
    format: "Jupyter Notebook",
  },
  {
    title: "Deep Learning Models",
    description: "Study MLPs, CNNs, sequence models, transformers, VAEs, and graph neural networks.",
    href: "/resources/ai-ml/notebooks/04_Deep_Learning_Models.ipynb",
    format: "Jupyter Notebook",
  },
  {
    title: "Generative Models and LLMs",
    description: "Learn about GANs, diffusion, LLMs, parameter-efficient tuning, and RAG.",
    href: "/resources/ai-ml/notebooks/05_Generative_and_LLMs.ipynb",
    format: "Jupyter Notebook",
  },
  {
    title: "Reinforcement Learning",
    description: "Practice Q-learning, DQN, and PPO concepts.",
    href: "/resources/ai-ml/notebooks/06_Reinforcement_Learning.ipynb",
    format: "Jupyter Notebook",
  },
  {
    title: "Benchmarking",
    description: "Compare model quality, latency, size, and deep-learning performance.",
    href: "/resources/ai-ml/notebooks/07_Benchmarking.ipynb",
    format: "Jupyter Notebook",
  },
  {
    title: "Deploy Models Locally",
    description: "Explore model formats, ONNX export, quantization, and local model tools.",
    href: "/resources/ai-ml/notebooks/08_Deploy_Locally.ipynb",
    format: "Jupyter Notebook",
  },
  {
    title: "Serving Models",
    description: "Build model-serving examples with APIs and deployment tools.",
    href: "/resources/ai-ml/notebooks/09_Serving_Models.ipynb",
    format: "Jupyter Notebook",
  },
  {
    title: "Testing ML Systems",
    description: "Cover data, model behavior, API, load, and continuous-integration tests.",
    href: "/resources/ai-ml/notebooks/10_Testing_ML_Systems.ipynb",
    format: "Jupyter Notebook",
  },
  {
    title: "Monitoring and MLOps",
    description: "Explore model monitoring, drift, and MLOps practices.",
    href: "/resources/ai-ml/notebooks/11_Monitoring_and_MLOps.ipynb",
    format: "Jupyter Notebook",
  },
  {
    title: "Expert Checklist and Capstones",
    description: "Review the expert checklist and capstone project ideas.",
    href: "/resources/ai-ml/notebooks/12_Expert_Checklist_and_Capstones.ipynb",
    format: "Jupyter Notebook",
  },
];

export const RESOURCE_GROUPS: ResourceGroup[] = [
  {
    id: "ai-ml",
    title: "AI and Machine Learning",
    description: "Guides and presentations for data science and machine learning.",
    resources: aiMlResources,
    collections: [
      {
        id: "ml-series",
        title: "ML Series",
        description: "Follow the learning path from setup and core concepts through deployment, monitoring, and capstone projects.",
        overview: {
          title: "ML Series roadmap and setup",
          description: "Read the series outline and prepare the notebook environment.",
          href: "/resources/ai-ml/notebooks/README.md",
          format: "Markdown",
          readLabel: "Read roadmap",
        },
        resources: mlSeriesResources,
      },
    ],
  },
  {
    id: "software-engineering",
    title: "Software Engineering and Backend",
    description: "Practical material for building, reviewing, and operating software.",
    resources: [
      {
        title: "Full-Stack Engineering Guide",
        description: "A companion guide for the full-stack AI engineering playbook.",
        href: "/resources/software-engineering/Full_Stack_Guide.md",
        format: "Markdown",
        readLabel: "Read guide",
      },
      {
        title: "Manual Review Checklist",
        description: "A printable checklist for reviewing engineering work.",
        href: "/resources/software-engineering/Manual_Review_Checklist.pdf",
        format: "PDF",
        readLabel: "Read PDF",
      },
      {
        title: "Python FastAPI Production Interview Guide",
        description: "An interview guide focused on Python, FastAPI, and production engineering.",
        href: "/resources/software-engineering/Python_FastAPI_Production_Interview_Guide.pdf",
        format: "PDF",
        readLabel: "Read PDF",
      },
      {
        title: "Write Code Like a Pro",
        description: "A presentation about writing clear, maintainable code.",
        href: "/resources/software-engineering/Write_Code_Like_a_Pro.pptx",
        format: "PowerPoint",
      },
    ],
  },
  {
    id: "system-design",
    title: "System Design and Data Platforms",
    description: "Interview and technical guides for architecture, infrastructure, and data stores.",
    resources: [
      {
        title: "High-Level System Design Interview Guide",
        description: "A guide for preparing for high-level system design interviews.",
        href: "/resources/system-design/HLD_System_Design_Interview_Guide.pdf",
        format: "PDF",
        readLabel: "Read PDF",
      },
      {
        title: "Kafka Interview Guide",
        description: "A focused guide to Kafka interview topics.",
        href: "/resources/system-design/Kafka_Interview_Guide.pdf",
        format: "PDF",
        readLabel: "Read PDF",
      },
      {
        title: "Low-Level Design and Machine Coding Interview Guide",
        description: "A guide for low-level design and machine-coding interview practice.",
        href: "/resources/system-design/LLD_Machine_Coding_Interview_Guide.pdf",
        format: "PDF",
        readLabel: "Read PDF",
      },
      {
        title: "PostgreSQL Interview Guide",
        description: "A focused guide to PostgreSQL interview topics.",
        href: "/resources/system-design/PostgreSQL_Interview_Guide.pdf",
        format: "PDF",
        readLabel: "Read PDF",
      },
    ],
  },
  {
    id: "neetcode-150",
    title: "NeetCode 150",
    description: "An independent interactive Python study guide and its companion slide deck.",
    sourceCredit: {
      name: "NeetCode",
      href: "https://neetcode.io/practice?list=neetcode150",
    },
    resources: [
      {
        title: "NeetCode 150 Interactive Python Guide",
        description: "Work through the problems with explanations, animations, Python code, and quizzes.",
        href: "/resources/neetcode-150/NeetCode150_Interactive.html",
        format: "Interactive HTML",
        readLabel: "Open guide",
      },
      {
        title: "NeetCode 150 Python Slide Deck",
        description: "Download the companion presentation for offline reading.",
        href: "/resources/neetcode-150/NeetCode150_Python.pptx",
        format: "PowerPoint",
      },
    ],
  },
];
