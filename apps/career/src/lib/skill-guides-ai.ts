import type { SkillGuide } from './skill-guides-types';

/** Interactive AI, Data Science, Mobile, Desktop, 3D Web, DevOps & Tools guides (12 skills, 72 topics). */
export const AI_AND_DEV_SKILL_GUIDES: SkillGuide[] = [
  {
    "slug": "machine-learning",
    "name": "Machine Learning",
    "kind": "technical",
    "domain": "Artificial Intelligence",
    "demand": "High Growth",
    "short_description": "Learns patterns from data to make predictions or decisions.",
    "importance": {
      "summary": "Learns patterns from data to make predictions or decisions. It is used across teams where dependable implementation and evidence-based decisions matter.",
      "where_used": [
        "Fraud scoring",
        "Demand forecasting",
        "Recommendations"
      ]
    },
    "types": [
      {
        "name": "Supervised learning",
        "description": "A specialization within machine learning with methods suited to its problem class.",
        "items": [
          "Supervised learning"
        ]
      },
      {
        "name": "Unsupervised learning",
        "description": "A specialization within machine learning with methods suited to its problem class.",
        "items": [
          "Unsupervised learning"
        ]
      },
      {
        "name": "Reinforcement learning",
        "description": "A specialization within machine learning with methods suited to its problem class.",
        "items": [
          "Reinforcement learning"
        ]
      }
    ],
    "topics": [
      {
        "slug": "problem-framing-and-datasets",
        "title": "Problem framing and datasets",
        "difficulty": "Beginner",
        "estimated_hours": 3,
        "explanation": "Choose a measurable target and features available at prediction time; prevent target leakage.",
        "key_points": [
          "Choose a measurable target and features available at prediction time.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Problem framing and datasets example",
          "language": "python",
          "code": "from collections import Counter\ny = ['yes', 'no', 'yes']\nprint(Counter(y))",
          "output": "Counter({'yes': 2, 'no': 1})"
        },
        "complexity_or_syntax": "Choose a measurable target and features available at prediction time; prevent target leakage.",
        "practice_questions": [
          {
            "q": "What is the main purpose of problem framing and datasets?",
            "a": "Choose a measurable target and features available at prediction time."
          },
          {
            "q": "What is one practical check for problem framing and datasets?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "train-validation-and-test-splits",
        "title": "Train, validation, and test splits",
        "difficulty": "Beginner",
        "estimated_hours": 4,
        "explanation": "Fit parameters on training data, select on validation data, and reserve test data for final evaluation.",
        "key_points": [
          "Fit parameters on training data, select on validation data, and reserve test data for final evaluation.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Train, validation, and test splits example",
          "language": "python",
          "code": "from sklearn.model_selection import train_test_split\nX = [[0], [1], [2], [3], [4]]\ny = [0, 0, 1, 1, 1]\na, b, ya, yb = train_test_split(X, y, test_size=0.2, random_state=7)\nprint(len(a), len(b))",
          "output": "4 1"
        },
        "complexity_or_syntax": "Fit parameters on training data, select on validation data, and reserve test data for final evaluation.",
        "practice_questions": [
          {
            "q": "What is the main purpose of train, validation, and test splits?",
            "a": "Fit parameters on training data, select on validation data, and reserve test data for final evaluation."
          },
          {
            "q": "What is one practical check for train, validation, and test splits?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "linear-and-logistic-models",
        "title": "Linear and logistic models",
        "difficulty": "Intermediate",
        "estimated_hours": 5,
        "explanation": "Linear models are interpretable baselines; scale features when regularization is used.",
        "key_points": [
          "Linear models are interpretable baselines.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Linear and logistic models example",
          "language": "python",
          "code": "from sklearn.linear_model import LogisticRegression\nm = LogisticRegression().fit([[0], [1], [2], [3]], [0, 0, 1, 1])\nprint(m.predict([[3]]).tolist())",
          "output": "[1]"
        },
        "complexity_or_syntax": "Linear models are interpretable baselines; scale features when regularization is used.",
        "practice_questions": [
          {
            "q": "What is the main purpose of linear and logistic models?",
            "a": "Linear models are interpretable baselines."
          },
          {
            "q": "What is one practical check for linear and logistic models?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "trees-and-ensembles",
        "title": "Trees and ensembles",
        "difficulty": "Intermediate",
        "estimated_hours": 5,
        "explanation": "Trees learn rule partitions; forests average trees and boosting corrects prior errors.",
        "key_points": [
          "Trees learn rule partitions.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Trees and ensembles example",
          "language": "python",
          "code": "from sklearn.tree import DecisionTreeClassifier\nm = DecisionTreeClassifier(max_depth=2, random_state=0).fit([[0], [1], [2], [3]], [0, 0, 1, 1])\nprint(m.predict([[3]]).tolist())",
          "output": "[1]"
        },
        "complexity_or_syntax": "Trees learn rule partitions; forests average trees and boosting corrects prior errors.",
        "practice_questions": [
          {
            "q": "What is the main purpose of trees and ensembles?",
            "a": "Trees learn rule partitions."
          },
          {
            "q": "What is one practical check for trees and ensembles?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "metrics-and-model-selection",
        "title": "Metrics and model selection",
        "difficulty": "Advanced",
        "estimated_hours": 6,
        "explanation": "Choose metrics for error costs; accuracy can hide rare-class failures.",
        "key_points": [
          "Choose metrics for error costs.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Metrics and model selection example",
          "language": "python",
          "code": "from sklearn.metrics import precision_score, recall_score\nprint(precision_score([1,1,0,0], [1,0,1,0]), recall_score([1,1,0,0], [1,0,1,0]))",
          "output": "0.5 0.5"
        },
        "complexity_or_syntax": "Choose metrics for error costs; accuracy can hide rare-class failures.",
        "practice_questions": [
          {
            "q": "What is the main purpose of metrics and model selection?",
            "a": "Choose metrics for error costs."
          },
          {
            "q": "What is one practical check for metrics and model selection?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "pipelines-and-monitoring",
        "title": "Pipelines and monitoring",
        "difficulty": "Advanced",
        "estimated_hours": 6,
        "explanation": "Apply preprocessing consistently, version artifacts, and monitor drift and delayed outcomes.",
        "key_points": [
          "Apply preprocessing consistently, version artifacts, and monitor drift and delayed outcomes.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Pipelines and monitoring example",
          "language": "python",
          "code": "from sklearn.pipeline import make_pipeline\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.linear_model import LogisticRegression\np = make_pipeline(StandardScaler(), LogisticRegression()).fit([[0],[1],[2],[3]],[0,0,1,1])\nprint(p.predict([[3]]).tolist())",
          "output": "[1]"
        },
        "complexity_or_syntax": "Apply preprocessing consistently, version artifacts, and monitor drift and delayed outcomes.",
        "practice_questions": [
          {
            "q": "What is the main purpose of pipelines and monitoring?",
            "a": "Apply preprocessing consistently, version artifacts, and monitor drift and delayed outcomes."
          },
          {
            "q": "What is one practical check for pipelines and monitoring?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      }
    ],
    "linked_career_slugs": [
      "data-scientist",
      "machine-learning-engineer",
      "ai-engineer"
    ],
    "resources": [
      {
        "type": "documentation",
        "title": "scikit-learn User Guide",
        "url": "https://scikit-learn.org/stable/user_guide.html",
        "is_free": true
      },
      {
        "type": "course",
        "title": "Google ML Crash Course",
        "url": "https://developers.google.com/machine-learning/crash-course",
        "is_free": true
      },
      {
        "type": "course",
        "title": "Kaggle Intro to ML",
        "url": "https://www.kaggle.com/learn/intro-to-machine-learning",
        "is_free": true
      }
    ]
  },
  {
    "slug": "deep-learning",
    "name": "Deep Learning",
    "kind": "technical",
    "domain": "Artificial Intelligence",
    "demand": "High Growth",
    "short_description": "Uses multilayer neural networks to learn representations from data.",
    "importance": {
      "summary": "Uses multilayer neural networks to learn representations from data. It is used across teams where dependable implementation and evidence-based decisions matter.",
      "where_used": [
        "Image recognition",
        "Language modeling",
        "Scientific modeling"
      ]
    },
    "types": [
      {
        "name": "Feed-forward networks",
        "description": "A specialization within deep learning with methods suited to its problem class.",
        "items": [
          "Feed-forward networks"
        ]
      },
      {
        "name": "Convolutional networks",
        "description": "A specialization within deep learning with methods suited to its problem class.",
        "items": [
          "Convolutional networks"
        ]
      },
      {
        "name": "Sequence and attention models",
        "description": "A specialization within deep learning with methods suited to its problem class.",
        "items": [
          "Sequence and attention models"
        ]
      }
    ],
    "topics": [
      {
        "slug": "tensors-and-layers",
        "title": "Tensors and layers",
        "difficulty": "Beginner",
        "estimated_hours": 3,
        "explanation": "Tensors carry batched values; inspect dimensions, dtype, and device through each layer.",
        "key_points": [
          "Tensors carry batched values.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Tensors and layers example",
          "language": "python",
          "code": "import torch\nx = torch.tensor([[1., 2., 3.]])\nprint(tuple(torch.nn.Linear(3, 2)(x).shape))",
          "output": "(1, 2)"
        },
        "complexity_or_syntax": "Tensors carry batched values; inspect dimensions, dtype, and device through each layer.",
        "practice_questions": [
          {
            "q": "What is the main purpose of tensors and layers?",
            "a": "Tensors carry batched values."
          },
          {
            "q": "What is one practical check for tensors and layers?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "forward-pass-and-loss",
        "title": "Forward pass and loss",
        "difficulty": "Beginner",
        "estimated_hours": 4,
        "explanation": "A forward pass produces outputs and a task-matched loss measures errors.",
        "key_points": [
          "A forward pass produces outputs and a task-matched loss measures errors.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Forward pass and loss example",
          "language": "python",
          "code": "import torch\nloss = torch.nn.CrossEntropyLoss()(torch.tensor([[2.,0.],[0.,2.]]), torch.tensor([0,1]))\nprint(round(loss.item(), 3))",
          "output": "0.127"
        },
        "complexity_or_syntax": "A forward pass produces outputs and a task-matched loss measures errors.",
        "practice_questions": [
          {
            "q": "What is the main purpose of forward pass and loss?",
            "a": "A forward pass produces outputs and a task-matched loss measures errors."
          },
          {
            "q": "What is one practical check for forward pass and loss?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "backpropagation-and-optimization",
        "title": "Backpropagation and optimization",
        "difficulty": "Intermediate",
        "estimated_hours": 5,
        "explanation": "Backpropagation computes gradients by chain rule; optimizers update weights.",
        "key_points": [
          "Backpropagation computes gradients by chain rule.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Backpropagation and optimization example",
          "language": "python",
          "code": "import torch\nw = torch.nn.Parameter(torch.tensor(2.0)); opt = torch.optim.SGD([w], lr=.1)\n((w-1)**2).backward(); opt.step(); print(round(w.item(),1))",
          "output": "1.8"
        },
        "complexity_or_syntax": "Backpropagation computes gradients by chain rule; optimizers update weights.",
        "practice_questions": [
          {
            "q": "What is the main purpose of backpropagation and optimization?",
            "a": "Backpropagation computes gradients by chain rule."
          },
          {
            "q": "What is one practical check for backpropagation and optimization?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "generalization-and-regularization",
        "title": "Generalization and regularization",
        "difficulty": "Intermediate",
        "estimated_hours": 5,
        "explanation": "Compare train and validation behavior; regularization helps control memorization.",
        "key_points": [
          "Compare train and validation behavior.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Generalization and regularization example",
          "language": "python",
          "code": "import torch\nx = torch.ones(8); y = torch.nn.Dropout(.5).train()(x)\nprint(y.shape[0])",
          "output": "8"
        },
        "complexity_or_syntax": "Compare train and validation behavior; regularization helps control memorization.",
        "practice_questions": [
          {
            "q": "What is the main purpose of generalization and regularization?",
            "a": "Compare train and validation behavior."
          },
          {
            "q": "What is one practical check for generalization and regularization?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "convolutions-and-attention",
        "title": "Convolutions and attention",
        "difficulty": "Advanced",
        "estimated_hours": 6,
        "explanation": "Convolutions exploit locality; attention relates distant tokens or patches.",
        "key_points": [
          "Convolutions exploit locality.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Convolutions and attention example",
          "language": "python",
          "code": "import torch\nconv = torch.nn.Conv2d(1,4,3,padding=1)\nprint(tuple(conv(torch.zeros(2,1,8,8)).shape))",
          "output": "(2, 4, 8, 8)"
        },
        "complexity_or_syntax": "Convolutions exploit locality; attention relates distant tokens or patches.",
        "practice_questions": [
          {
            "q": "What is the main purpose of convolutions and attention?",
            "a": "Convolutions exploit locality."
          },
          {
            "q": "What is one practical check for convolutions and attention?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "transfer-learning-and-efficient-training",
        "title": "Transfer learning and efficient training",
        "difficulty": "Advanced",
        "estimated_hours": 6,
        "explanation": "Pretrained weights reduce data needs; fine-tune and evaluate on representative examples.",
        "key_points": [
          "Pretrained weights reduce data needs.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Transfer learning and efficient training example",
          "language": "python",
          "code": "import torch\nmodel = torch.nn.Linear(4,2)\nfor p in model.parameters(): p.requires_grad = False\nprint(all(not p.requires_grad for p in model.parameters()))",
          "output": "True"
        },
        "complexity_or_syntax": "Pretrained weights reduce data needs; fine-tune and evaluate on representative examples.",
        "practice_questions": [
          {
            "q": "What is the main purpose of transfer learning and efficient training?",
            "a": "Pretrained weights reduce data needs."
          },
          {
            "q": "What is one practical check for transfer learning and efficient training?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      }
    ],
    "linked_career_slugs": [
      "machine-learning-engineer",
      "ai-engineer",
      "computer-vision-engineer"
    ],
    "resources": [
      {
        "type": "documentation",
        "title": "PyTorch Tutorials",
        "url": "https://docs.pytorch.org/tutorials/",
        "is_free": true
      },
      {
        "type": "course",
        "title": "fast.ai Practical Deep Learning",
        "url": "https://course.fast.ai/",
        "is_free": true
      },
      {
        "type": "documentation",
        "title": "TensorFlow Tutorials",
        "url": "https://www.tensorflow.org/tutorials",
        "is_free": true
      }
    ]
  },
  {
    "slug": "data-science",
    "name": "Data Science",
    "kind": "technical",
    "domain": "Data and Analytics",
    "demand": "Crucial",
    "short_description": "Combines data preparation, statistics, visualization, and computation to answer practical questions.",
    "importance": {
      "summary": "Combines data preparation, statistics, visualization, and computation to answer practical questions. It is used across teams where dependable implementation and evidence-based decisions matter.",
      "where_used": [
        "Product analytics",
        "Scientific research",
        "Operations"
      ]
    },
    "types": [
      {
        "name": "Exploratory analysis",
        "description": "A specialization within data science with methods suited to its problem class.",
        "items": [
          "Exploratory analysis"
        ]
      },
      {
        "name": "Statistical inference",
        "description": "A specialization within data science with methods suited to its problem class.",
        "items": [
          "Statistical inference"
        ]
      },
      {
        "name": "Predictive analytics",
        "description": "A specialization within data science with methods suited to its problem class.",
        "items": [
          "Predictive analytics"
        ]
      }
    ],
    "topics": [
      {
        "slug": "python-data-stack",
        "title": "Python data stack",
        "difficulty": "Beginner",
        "estimated_hours": 3,
        "explanation": "Inspect table shape, types, units, and missing values using pandas and NumPy.",
        "key_points": [
          "Inspect table shape, types, units, and missing values using pandas and NumPy.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Python data stack example",
          "language": "python",
          "code": "import pandas as pd\ndf = pd.DataFrame({'hours':[2,4,6], 'score':[60,75,90]})\nprint(df.score.mean())",
          "output": "75.0"
        },
        "complexity_or_syntax": "Inspect table shape, types, units, and missing values using pandas and NumPy.",
        "practice_questions": [
          {
            "q": "What is the main purpose of python data stack?",
            "a": "Inspect table shape, types, units, and missing values using pandas and NumPy."
          },
          {
            "q": "What is one practical check for python data stack?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "data-cleaning-and-missingness",
        "title": "Data cleaning and missingness",
        "difficulty": "Beginner",
        "estimated_hours": 4,
        "explanation": "Document cleaning choices and distinguish invalid values from meaningful missingness.",
        "key_points": [
          "Document cleaning choices and distinguish invalid values from meaningful missingness.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Data cleaning and missingness example",
          "language": "python",
          "code": "import pandas as pd\ns = pd.Series([2.0, None, 6.0])\nprint(s.fillna(s.median()).tolist())",
          "output": "[2.0, 4.0, 6.0]"
        },
        "complexity_or_syntax": "Document cleaning choices and distinguish invalid values from meaningful missingness.",
        "practice_questions": [
          {
            "q": "What is the main purpose of data cleaning and missingness?",
            "a": "Document cleaning choices and distinguish invalid values from meaningful missingness."
          },
          {
            "q": "What is one practical check for data cleaning and missingness?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "exploration-and-visualization",
        "title": "Exploration and visualization",
        "difficulty": "Intermediate",
        "estimated_hours": 5,
        "explanation": "Use distributions and relationship plots; observational correlation alone is not causation.",
        "key_points": [
          "Use distributions and relationship plots.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Exploration and visualization example",
          "language": "python",
          "code": "import numpy as np\nprint(round(float(np.corrcoef([1,2,3],[2,4,6])[0,1]),1))",
          "output": "1.0"
        },
        "complexity_or_syntax": "Use distributions and relationship plots; observational correlation alone is not causation.",
        "practice_questions": [
          {
            "q": "What is the main purpose of exploration and visualization?",
            "a": "Use distributions and relationship plots."
          },
          {
            "q": "What is one practical check for exploration and visualization?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "probability-and-inference",
        "title": "Probability and inference",
        "difficulty": "Intermediate",
        "estimated_hours": 5,
        "explanation": "Quantify uncertainty and check sampling assumptions before interpreting estimates.",
        "key_points": [
          "Quantify uncertainty and check sampling assumptions before interpreting estimates.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Probability and inference example",
          "language": "python",
          "code": "import numpy as np\nx=np.array([4,5,6,5]); print(round(float(x.mean()),2), round(float(x.std(ddof=1)),2))",
          "output": "5.0 0.82"
        },
        "complexity_or_syntax": "Quantify uncertainty and check sampling assumptions before interpreting estimates.",
        "practice_questions": [
          {
            "q": "What is the main purpose of probability and inference?",
            "a": "Quantify uncertainty and check sampling assumptions before interpreting estimates."
          },
          {
            "q": "What is one practical check for probability and inference?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "experiments-and-causal-reasoning",
        "title": "Experiments and causal reasoning",
        "difficulty": "Advanced",
        "estimated_hours": 6,
        "explanation": "Random assignment supports causal comparisons; define primary metrics and guardrails first.",
        "key_points": [
          "Random assignment supports causal comparisons.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Experiments and causal reasoning example",
          "language": "python",
          "code": "import numpy as np\ncontrol=np.array([10,11,9]); treatment=np.array([12,13,11])\nprint(round(float(treatment.mean()-control.mean()),1))",
          "output": "2.0"
        },
        "complexity_or_syntax": "Random assignment supports causal comparisons; define primary metrics and guardrails first.",
        "practice_questions": [
          {
            "q": "What is the main purpose of experiments and causal reasoning?",
            "a": "Random assignment supports causal comparisons."
          },
          {
            "q": "What is one practical check for experiments and causal reasoning?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "reproducible-analysis",
        "title": "Reproducible analysis",
        "difficulty": "Advanced",
        "estimated_hours": 6,
        "explanation": "Record inputs and dependencies so analysis can be recreated and limitations communicated.",
        "key_points": [
          "Record inputs and dependencies so analysis can be recreated and limitations communicated.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Reproducible analysis example",
          "language": "python",
          "code": "import random\nrandom.seed(7)\nprint([random.randint(1,6) for _ in range(3)])",
          "output": "[3, 2, 4]"
        },
        "complexity_or_syntax": "Record inputs and dependencies so analysis can be recreated and limitations communicated.",
        "practice_questions": [
          {
            "q": "What is the main purpose of reproducible analysis?",
            "a": "Record inputs and dependencies so analysis can be recreated and limitations communicated."
          },
          {
            "q": "What is one practical check for reproducible analysis?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      }
    ],
    "linked_career_slugs": [
      "data-scientist",
      "data-analyst",
      "machine-learning-engineer"
    ],
    "resources": [
      {
        "type": "documentation",
        "title": "pandas User Guide",
        "url": "https://pandas.pydata.org/docs/user_guide/",
        "is_free": true
      },
      {
        "type": "documentation",
        "title": "NumPy Learn",
        "url": "https://numpy.org/learn/",
        "is_free": true
      },
      {
        "type": "course",
        "title": "Kaggle Learn",
        "url": "https://www.kaggle.com/learn",
        "is_free": true
      }
    ]
  },
  {
    "slug": "generative-ai-llms",
    "name": "Generative AI & Large Language Models",
    "kind": "technical",
    "domain": "Artificial Intelligence",
    "demand": "High Growth",
    "short_description": "Applies generative models to create and transform text, images, audio, and other content.",
    "importance": {
      "summary": "Applies generative models to create and transform text, images, audio, and other content. It is used across teams where dependable implementation and evidence-based decisions matter.",
      "where_used": [
        "Assistants and search",
        "Content tools",
        "Document processing"
      ]
    },
    "types": [
      {
        "name": "Language models",
        "description": "A specialization within generative ai & large language models with methods suited to its problem class.",
        "items": [
          "Language models"
        ]
      },
      {
        "name": "Multimodal generation",
        "description": "A specialization within generative ai & large language models with methods suited to its problem class.",
        "items": [
          "Multimodal generation"
        ]
      },
      {
        "name": "Model adaptation",
        "description": "A specialization within generative ai & large language models with methods suited to its problem class.",
        "items": [
          "Model adaptation"
        ]
      }
    ],
    "topics": [
      {
        "slug": "tokens-context-and-prompts",
        "title": "Tokens, context, and prompts",
        "difficulty": "Beginner",
        "estimated_hours": 3,
        "explanation": "Models process tokens, not words; budget instructions, input, and generated output together.",
        "key_points": [
          "Models process tokens, not words.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Tokens, context, and prompts example",
          "language": "python",
          "code": "text='Models predict tokens.'\nprint(len(text.split()))",
          "output": "3"
        },
        "complexity_or_syntax": "Models process tokens, not words; budget instructions, input, and generated output together.",
        "practice_questions": [
          {
            "q": "What is the main purpose of tokens, context, and prompts?",
            "a": "Models process tokens, not words."
          },
          {
            "q": "What is one practical check for tokens, context, and prompts?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "transformer-attention",
        "title": "Transformer attention",
        "difficulty": "Beginner",
        "estimated_hours": 4,
        "explanation": "Self-attention mixes information across token positions; positional information represents order.",
        "key_points": [
          "Self-attention mixes information across token positions.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Transformer attention example",
          "language": "python",
          "code": "import numpy as np\nq=np.array([[1.,0.]]); k=np.array([[1.,0.],[0.,1.]]); v=np.array([[2.],[4.]])\nw=np.exp(q@k.T); w=w/w.sum(); print(round(float((w@v)[0,0]),2))",
          "output": "2.54"
        },
        "complexity_or_syntax": "Self-attention mixes information across token positions; positional information represents order.",
        "practice_questions": [
          {
            "q": "What is the main purpose of transformer attention?",
            "a": "Self-attention mixes information across token positions."
          },
          {
            "q": "What is one practical check for transformer attention?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "decoding-and-generation",
        "title": "Decoding and generation",
        "difficulty": "Intermediate",
        "estimated_hours": 5,
        "explanation": "Decoding settings change diversity but do not ground facts or guarantee correctness.",
        "key_points": [
          "Decoding settings change diversity but do not ground facts or guarantee correctness.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Decoding and generation example",
          "language": "python",
          "code": "import numpy as np\nz=np.array([2.,1.]); p=np.exp(z)/np.exp(z).sum()\nprint([round(float(x),2) for x in p])",
          "output": "[0.73, 0.27]"
        },
        "complexity_or_syntax": "Decoding settings change diversity but do not ground facts or guarantee correctness.",
        "practice_questions": [
          {
            "q": "What is the main purpose of decoding and generation?",
            "a": "Decoding settings change diversity but do not ground facts or guarantee correctness."
          },
          {
            "q": "What is one practical check for decoding and generation?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "embeddings-and-adaptation",
        "title": "Embeddings and adaptation",
        "difficulty": "Intermediate",
        "estimated_hours": 5,
        "explanation": "Embeddings support similarity search; model adaptation should show held-out improvement.",
        "key_points": [
          "Embeddings support similarity search.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Embeddings and adaptation example",
          "language": "python",
          "code": "import numpy as np\na=np.array([1.,0.]); b=np.array([.8,.6])\nprint(round(float(a@b/(np.linalg.norm(a)*np.linalg.norm(b))),2))",
          "output": "0.8"
        },
        "complexity_or_syntax": "Embeddings support similarity search; model adaptation should show held-out improvement.",
        "practice_questions": [
          {
            "q": "What is the main purpose of embeddings and adaptation?",
            "a": "Embeddings support similarity search."
          },
          {
            "q": "What is one practical check for embeddings and adaptation?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "evaluation-and-hallucinations",
        "title": "Evaluation and hallucinations",
        "difficulty": "Advanced",
        "estimated_hours": 6,
        "explanation": "Test representative and adversarial cases; fluent text can still be false.",
        "key_points": [
          "Test representative and adversarial cases.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Evaluation and hallucinations example",
          "language": "python",
          "code": "expected={'status':'approved'}; actual={'status':'approved'}\nprint(expected == actual)",
          "output": "True"
        },
        "complexity_or_syntax": "Test representative and adversarial cases; fluent text can still be false.",
        "practice_questions": [
          {
            "q": "What is the main purpose of evaluation and hallucinations?",
            "a": "Test representative and adversarial cases."
          },
          {
            "q": "What is one practical check for evaluation and hallucinations?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "llm-application-design",
        "title": "LLM application design",
        "difficulty": "Advanced",
        "estimated_hours": 6,
        "explanation": "Validate outputs, keep secrets server-side, and separate model calls from business rules.",
        "key_points": [
          "Validate outputs, keep secrets server-side, and separate model calls from business rules.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "LLM application design example",
          "language": "python",
          "code": "import json\nraw='{\"ok\": true, \"count\": 2}'\nprint(json.loads(raw)['count'])",
          "output": "2"
        },
        "complexity_or_syntax": "Validate outputs, keep secrets server-side, and separate model calls from business rules.",
        "practice_questions": [
          {
            "q": "What is the main purpose of llm application design?",
            "a": "Validate outputs, keep secrets server-side, and separate model calls from business rules."
          },
          {
            "q": "What is one practical check for llm application design?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      }
    ],
    "linked_career_slugs": [
      "ai-engineer",
      "software-engineer",
      "machine-learning-engineer"
    ],
    "resources": [
      {
        "type": "course",
        "title": "Hugging Face LLM Course",
        "url": "https://huggingface.co/learn/llm-course/en/chapter1/1",
        "is_free": true
      },
      {
        "type": "documentation",
        "title": "OpenAI API Docs",
        "url": "https://platform.openai.com/docs/overview",
        "is_free": true
      },
      {
        "type": "documentation",
        "title": "Transformers Docs",
        "url": "https://huggingface.co/docs/transformers/index",
        "is_free": true
      }
    ]
  },
  {
    "slug": "ai-agents-automation",
    "name": "AI Agents & Automation",
    "kind": "technical",
    "domain": "Artificial Intelligence",
    "demand": "High Growth",
    "short_description": "Builds workflows that use models, tools, and control logic for multi-step tasks.",
    "importance": {
      "summary": "Builds workflows that use models, tools, and control logic for multi-step tasks. It is used across teams where dependable implementation and evidence-based decisions matter.",
      "where_used": [
        "Support workflows",
        "Research assistants",
        "Developer tooling"
      ]
    },
    "types": [
      {
        "name": "Tool-using agents",
        "description": "A specialization within ai agents & automation with methods suited to its problem class.",
        "items": [
          "Tool-using agents"
        ]
      },
      {
        "name": "Workflow orchestration",
        "description": "A specialization within ai agents & automation with methods suited to its problem class.",
        "items": [
          "Workflow orchestration"
        ]
      },
      {
        "name": "Robotic process automation",
        "description": "A specialization within ai agents & automation with methods suited to its problem class.",
        "items": [
          "Robotic process automation"
        ]
      }
    ],
    "topics": [
      {
        "slug": "automation-versus-agents",
        "title": "Automation versus agents",
        "difficulty": "Beginner",
        "estimated_hours": 3,
        "explanation": "Fixed automation follows known steps; agents select actions based on observations.",
        "key_points": [
          "Fixed automation follows known steps.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Automation versus agents example",
          "language": "python",
          "code": "steps=['read','validate','save']\nprint(' -> '.join(steps))",
          "output": "read -> validate -> save"
        },
        "complexity_or_syntax": "Fixed automation follows known steps; agents select actions based on observations.",
        "practice_questions": [
          {
            "q": "What is the main purpose of automation versus agents?",
            "a": "Fixed automation follows known steps."
          },
          {
            "q": "What is one practical check for automation versus agents?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "tool-schemas-and-permissions",
        "title": "Tool schemas and permissions",
        "difficulty": "Beginner",
        "estimated_hours": 4,
        "explanation": "Expose narrow typed tools and enforce authorization in application code.",
        "key_points": [
          "Expose narrow typed tools and enforce authorization in application code.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Tool schemas and permissions example",
          "language": "python",
          "code": "allowed={'lookup','summarize'}; action='lookup'\nprint(action in allowed)",
          "output": "True"
        },
        "complexity_or_syntax": "Expose narrow typed tools and enforce authorization in application code.",
        "practice_questions": [
          {
            "q": "What is the main purpose of tool schemas and permissions?",
            "a": "Expose narrow typed tools and enforce authorization in application code."
          },
          {
            "q": "What is one practical check for tool schemas and permissions?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "agent-loops-and-state",
        "title": "Agent loops and state",
        "difficulty": "Intermediate",
        "estimated_hours": 5,
        "explanation": "Track state explicitly and stop on completion, error, or a bounded budget.",
        "key_points": [
          "Track state explicitly and stop on completion, error, or a bounded budget.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Agent loops and state example",
          "language": "python",
          "code": "actions=['search','summarize','done']\nfor i,a in enumerate(actions,1):\n print(i,a)\n if a=='done': break",
          "output": "1 search\n2 summarize\n3 done"
        },
        "complexity_or_syntax": "Track state explicitly and stop on completion, error, or a bounded budget.",
        "practice_questions": [
          {
            "q": "What is the main purpose of agent loops and state?",
            "a": "Track state explicitly and stop on completion, error, or a bounded budget."
          },
          {
            "q": "What is one practical check for agent loops and state?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "planning-and-workflow-graphs",
        "title": "Planning and workflow graphs",
        "difficulty": "Intermediate",
        "estimated_hours": 5,
        "explanation": "Use dependency graphs, checkpoints, and idempotent recovery for long workflows.",
        "key_points": [
          "Use dependency graphs, checkpoints, and idempotent recovery for long workflows.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Planning and workflow graphs example",
          "language": "python",
          "code": "from graphlib import TopologicalSorter\ng={'fetch':set(),'review':{'fetch'},'publish':{'review'}}\nprint(list(TopologicalSorter(g).static_order()))",
          "output": "['fetch', 'review', 'publish']"
        },
        "complexity_or_syntax": "Use dependency graphs, checkpoints, and idempotent recovery for long workflows.",
        "practice_questions": [
          {
            "q": "What is the main purpose of planning and workflow graphs?",
            "a": "Use dependency graphs, checkpoints, and idempotent recovery for long workflows."
          },
          {
            "q": "What is one practical check for planning and workflow graphs?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "memory-and-human-oversight",
        "title": "Memory and human oversight",
        "difficulty": "Advanced",
        "estimated_hours": 6,
        "explanation": "Scope memory and ask for review before sensitive or irreversible actions.",
        "key_points": [
          "Scope memory and ask for review before sensitive or irreversible actions.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Memory and human oversight example",
          "language": "python",
          "code": "memory={'topic':'renewal date','source':'user note'}\nprint(memory['source'])",
          "output": "user note"
        },
        "complexity_or_syntax": "Scope memory and ask for review before sensitive or irreversible actions.",
        "practice_questions": [
          {
            "q": "What is the main purpose of memory and human oversight?",
            "a": "Scope memory and ask for review before sensitive or irreversible actions."
          },
          {
            "q": "What is one practical check for memory and human oversight?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "testing-and-safe-deployment",
        "title": "Testing and safe deployment",
        "difficulty": "Advanced",
        "estimated_hours": 6,
        "explanation": "Evaluate full traces, log outcomes safely, and apply least privilege.",
        "key_points": [
          "Evaluate full traces, log outcomes safely, and apply least privilege.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Testing and safe deployment example",
          "language": "python",
          "code": "trace=[{'ok':True},{'ok':False}]\nprint(sum(not step['ok'] for step in trace))",
          "output": "1"
        },
        "complexity_or_syntax": "Evaluate full traces, log outcomes safely, and apply least privilege.",
        "practice_questions": [
          {
            "q": "What is the main purpose of testing and safe deployment?",
            "a": "Evaluate full traces, log outcomes safely, and apply least privilege."
          },
          {
            "q": "What is one practical check for testing and safe deployment?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      }
    ],
    "linked_career_slugs": [
      "ai-engineer",
      "software-engineer",
      "backend-developer"
    ],
    "resources": [
      {
        "type": "course",
        "title": "Hugging Face Agents Course",
        "url": "https://huggingface.co/learn/agents-course/en/unit0/introduction",
        "is_free": true
      },
      {
        "type": "documentation",
        "title": "OpenAI Agents SDK",
        "url": "https://openai.github.io/openai-agents-python/",
        "is_free": true
      },
      {
        "type": "documentation",
        "title": "LangGraph Docs",
        "url": "https://docs.langchain.com/oss/python/langgraph/overview",
        "is_free": true
      }
    ]
  },
  {
    "slug": "rag-ai-infrastructure",
    "name": "RAG & AI Infrastructure",
    "kind": "technical",
    "domain": "AI Infrastructure",
    "demand": "High Growth",
    "short_description": "Connects language models to external knowledge through retrieval and production infrastructure.",
    "importance": {
      "summary": "Connects language models to external knowledge through retrieval and production infrastructure. It is used across teams where dependable implementation and evidence-based decisions matter.",
      "where_used": [
        "Enterprise search",
        "Document QA",
        "AI product infrastructure"
      ]
    },
    "types": [
      {
        "name": "Retrieval pipelines",
        "description": "A specialization within rag & ai infrastructure with methods suited to its problem class.",
        "items": [
          "Retrieval pipelines"
        ]
      },
      {
        "name": "Vector infrastructure",
        "description": "A specialization within rag & ai infrastructure with methods suited to its problem class.",
        "items": [
          "Vector infrastructure"
        ]
      },
      {
        "name": "Model serving",
        "description": "A specialization within rag & ai infrastructure with methods suited to its problem class.",
        "items": [
          "Model serving"
        ]
      }
    ],
    "topics": [
      {
        "slug": "ingestion-and-chunking",
        "title": "Ingestion and chunking",
        "difficulty": "Beginner",
        "estimated_hours": 3,
        "explanation": "Parse documents and preserve source IDs, page numbers, and access scope when chunking.",
        "key_points": [
          "Parse documents and preserve source IDs, page numbers, and access scope when chunking.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Ingestion and chunking example",
          "language": "python",
          "code": "text='RAG retrieves evidence. It gives evidence to a model.'\nprint(len([s for s in text.split('.') if s.strip()]))",
          "output": "2"
        },
        "complexity_or_syntax": "Parse documents and preserve source IDs, page numbers, and access scope when chunking.",
        "practice_questions": [
          {
            "q": "What is the main purpose of ingestion and chunking?",
            "a": "Parse documents and preserve source IDs, page numbers, and access scope when chunking."
          },
          {
            "q": "What is one practical check for ingestion and chunking?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "embeddings-and-vector-search",
        "title": "Embeddings and vector search",
        "difficulty": "Beginner",
        "estimated_hours": 4,
        "explanation": "Embedding model and distance metric must align; measure retrieval recall.",
        "key_points": [
          "Embedding model and distance metric must align.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Embeddings and vector search example",
          "language": "python",
          "code": "import numpy as np\nq=np.array([1.,0.]); docs=np.array([[.9,.1],[0.,1.]])\nprint(int(np.argmax(docs@q)))",
          "output": "0"
        },
        "complexity_or_syntax": "Embedding model and distance metric must align; measure retrieval recall.",
        "practice_questions": [
          {
            "q": "What is the main purpose of embeddings and vector search?",
            "a": "Embedding model and distance metric must align."
          },
          {
            "q": "What is one practical check for embeddings and vector search?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "hybrid-retrieval-and-reranking",
        "title": "Hybrid retrieval and reranking",
        "difficulty": "Intermediate",
        "estimated_hours": 5,
        "explanation": "Hybrid lexical and dense search can improve candidates; reranking cannot find omitted items.",
        "key_points": [
          "Hybrid lexical and dense search can improve candidates.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Hybrid retrieval and reranking example",
          "language": "python",
          "code": "lexical,dense=.7,.8\nprint(round(.5*lexical+.5*dense,2))",
          "output": "0.75"
        },
        "complexity_or_syntax": "Hybrid lexical and dense search can improve candidates; reranking cannot find omitted items.",
        "practice_questions": [
          {
            "q": "What is the main purpose of hybrid retrieval and reranking?",
            "a": "Hybrid lexical and dense search can improve candidates."
          },
          {
            "q": "What is one practical check for hybrid retrieval and reranking?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "grounded-answers-and-citations",
        "title": "Grounded answers and citations",
        "difficulty": "Intermediate",
        "estimated_hours": 5,
        "explanation": "Ground responses in retrieved passages and retain citations to original sources.",
        "key_points": [
          "Ground responses in retrieved passages and retain citations to original sources.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Grounded answers and citations example",
          "language": "python",
          "code": "sources=[{'id':'guide-2','text':'Backups run nightly.'}]\nprint(sources[0]['id'])",
          "output": "guide-2"
        },
        "complexity_or_syntax": "Ground responses in retrieved passages and retain citations to original sources.",
        "practice_questions": [
          {
            "q": "What is the main purpose of grounded answers and citations?",
            "a": "Ground responses in retrieved passages and retain citations to original sources."
          },
          {
            "q": "What is one practical check for grounded answers and citations?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "evaluation-and-security",
        "title": "Evaluation and security",
        "difficulty": "Advanced",
        "estimated_hours": 6,
        "explanation": "Enforce access before retrieval and test retrieval and answer quality separately.",
        "key_points": [
          "Enforce access before retrieval and test retrieval and answer quality separately.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Evaluation and security example",
          "language": "python",
          "code": "relevant={1,3}; retrieved={1,2,3}\nprint(len(relevant & retrieved)/len(relevant))",
          "output": "1.0"
        },
        "complexity_or_syntax": "Enforce access before retrieval and test retrieval and answer quality separately.",
        "practice_questions": [
          {
            "q": "What is the main purpose of evaluation and security?",
            "a": "Enforce access before retrieval and test retrieval and answer quality separately."
          },
          {
            "q": "What is one practical check for evaluation and security?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "serving-and-observability",
        "title": "Serving and observability",
        "difficulty": "Advanced",
        "estimated_hours": 6,
        "explanation": "Version indexes, check freshness, bound retries, and instrument latency by stage.",
        "key_points": [
          "Version indexes, check freshness, bound retries, and instrument latency by stage.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Serving and observability example",
          "language": "python",
          "code": "latencies_ms=[30,45,120]\nprint(sum(latencies_ms))",
          "output": "195"
        },
        "complexity_or_syntax": "Version indexes, check freshness, bound retries, and instrument latency by stage.",
        "practice_questions": [
          {
            "q": "What is the main purpose of serving and observability?",
            "a": "Version indexes, check freshness, bound retries, and instrument latency by stage."
          },
          {
            "q": "What is one practical check for serving and observability?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      }
    ],
    "linked_career_slugs": [
      "ai-engineer",
      "backend-developer",
      "cloud-engineer"
    ],
    "resources": [
      {
        "type": "documentation",
        "title": "LlamaIndex Docs",
        "url": "https://docs.llamaindex.ai/",
        "is_free": true
      },
      {
        "type": "tutorial",
        "title": "Pinecone RAG Guide",
        "url": "https://www.pinecone.io/learn/retrieval-augmented-generation/",
        "is_free": true
      },
      {
        "type": "documentation",
        "title": "Qdrant Docs",
        "url": "https://qdrant.tech/documentation/",
        "is_free": true
      }
    ]
  },
  {
    "slug": "computer-vision",
    "name": "Computer Vision",
    "kind": "technical",
    "domain": "Artificial Intelligence",
    "demand": "High Growth",
    "short_description": "Extracts useful information from images and video.",
    "importance": {
      "summary": "Extracts useful information from images and video. It is used across teams where dependable implementation and evidence-based decisions matter.",
      "where_used": [
        "Quality inspection",
        "Medical imaging research",
        "Robotics"
      ]
    },
    "types": [
      {
        "name": "Image classification",
        "description": "A specialization within computer vision with methods suited to its problem class.",
        "items": [
          "Image classification"
        ]
      },
      {
        "name": "Detection and segmentation",
        "description": "A specialization within computer vision with methods suited to its problem class.",
        "items": [
          "Detection and segmentation"
        ]
      },
      {
        "name": "Video and geometry",
        "description": "A specialization within computer vision with methods suited to its problem class.",
        "items": [
          "Video and geometry"
        ]
      }
    ],
    "topics": [
      {
        "slug": "image-representation-and-preprocessing",
        "title": "Image representation and preprocessing",
        "difficulty": "Beginner",
        "estimated_hours": 3,
        "explanation": "Color order, value range, resize, and normalization must match model expectations.",
        "key_points": [
          "Color order, value range, resize, and normalization must match model expectations.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Image representation and preprocessing example",
          "language": "python",
          "code": "import numpy as np\nimage=np.zeros((4,5,3),dtype=np.uint8)\nprint(image.shape,image.dtype)",
          "output": "(4, 5, 3) uint8"
        },
        "complexity_or_syntax": "Color order, value range, resize, and normalization must match model expectations.",
        "practice_questions": [
          {
            "q": "What is the main purpose of image representation and preprocessing?",
            "a": "Color order, value range, resize, and normalization must match model expectations."
          },
          {
            "q": "What is one practical check for image representation and preprocessing?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "convolution-and-classification",
        "title": "Convolution and classification",
        "difficulty": "Beginner",
        "estimated_hours": 4,
        "explanation": "Convolutional filters learn local patterns; evaluate classification per class.",
        "key_points": [
          "Convolutional filters learn local patterns.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Convolution and classification example",
          "language": "python",
          "code": "import torch\nconv=torch.nn.Conv2d(3,8,3,padding=1)\nprint(tuple(conv(torch.zeros(1,3,16,16)).shape))",
          "output": "(1, 8, 16, 16)"
        },
        "complexity_or_syntax": "Convolutional filters learn local patterns; evaluate classification per class.",
        "practice_questions": [
          {
            "q": "What is the main purpose of convolution and classification?",
            "a": "Convolutional filters learn local patterns."
          },
          {
            "q": "What is one practical check for convolution and classification?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "object-detection",
        "title": "Object detection",
        "difficulty": "Intermediate",
        "estimated_hours": 5,
        "explanation": "Detection combines class scores and box localization; IoU measures overlap.",
        "key_points": [
          "Detection combines class scores and box localization.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Object detection example",
          "language": "python",
          "code": "def iou(a,b):\n x1,y1=max(a[0],b[0]),max(a[1],b[1]); x2,y2=min(a[2],b[2]),min(a[3],b[3])\n inter=max(0,x2-x1)*max(0,y2-y1); aa=(a[2]-a[0])*(a[3]-a[1]); bb=(b[2]-b[0])*(b[3]-b[1])\n return inter/(aa+bb-inter)\nprint(round(iou((0,0,2,2),(1,1,3,3)),2))",
          "output": "0.14"
        },
        "complexity_or_syntax": "Detection combines class scores and box localization; IoU measures overlap.",
        "practice_questions": [
          {
            "q": "What is the main purpose of object detection?",
            "a": "Detection combines class scores and box localization."
          },
          {
            "q": "What is one practical check for object detection?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "segmentation-and-annotation",
        "title": "Segmentation and annotation",
        "difficulty": "Intermediate",
        "estimated_hours": 5,
        "explanation": "Segmentation labels pixels; annotation consistency and class-wise IoU matter.",
        "key_points": [
          "Segmentation labels pixels.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Segmentation and annotation example",
          "language": "python",
          "code": "truth=[1,1,0,0]; pred=[1,0,0,0]\nprint(sum(a==b for a,b in zip(truth,pred)))",
          "output": "3"
        },
        "complexity_or_syntax": "Segmentation labels pixels; annotation consistency and class-wise IoU matter.",
        "practice_questions": [
          {
            "q": "What is the main purpose of segmentation and annotation?",
            "a": "Segmentation labels pixels."
          },
          {
            "q": "What is one practical check for segmentation and annotation?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "transfer-learning-and-vision-transformers",
        "title": "Transfer learning and vision transformers",
        "difficulty": "Advanced",
        "estimated_hours": 6,
        "explanation": "Pretrained vision backbones reduce data needs; resolution affects attention cost.",
        "key_points": [
          "Pretrained vision backbones reduce data needs.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Transfer learning and vision transformers example",
          "language": "python",
          "code": "h=w=224; patch=16\nprint((h//patch)*(w//patch))",
          "output": "196"
        },
        "complexity_or_syntax": "Pretrained vision backbones reduce data needs; resolution affects attention cost.",
        "practice_questions": [
          {
            "q": "What is the main purpose of transfer learning and vision transformers?",
            "a": "Pretrained vision backbones reduce data needs."
          },
          {
            "q": "What is one practical check for transfer learning and vision transformers?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "video-evaluation-and-deployment",
        "title": "Video evaluation and deployment",
        "difficulty": "Advanced",
        "estimated_hours": 6,
        "explanation": "Test across cameras, lighting, and motion; profile on target hardware.",
        "key_points": [
          "Test across cameras, lighting, and motion.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Video evaluation and deployment example",
          "language": "python",
          "code": "fps=30; every=5\nprint(fps/every)",
          "output": "6.0"
        },
        "complexity_or_syntax": "Test across cameras, lighting, and motion; profile on target hardware.",
        "practice_questions": [
          {
            "q": "What is the main purpose of video evaluation and deployment?",
            "a": "Test across cameras, lighting, and motion."
          },
          {
            "q": "What is one practical check for video evaluation and deployment?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      }
    ],
    "linked_career_slugs": [
      "computer-vision-engineer",
      "machine-learning-engineer",
      "ai-engineer"
    ],
    "resources": [
      {
        "type": "documentation",
        "title": "OpenCV Tutorials",
        "url": "https://docs.opencv.org/4.x/d9/df8/tutorial_root.html",
        "is_free": true
      },
      {
        "type": "course",
        "title": "Hugging Face CV Course",
        "url": "https://huggingface.co/learn/computer-vision-course/en/unit0/welcome/welcome",
        "is_free": true
      },
      {
        "type": "documentation",
        "title": "Torchvision Docs",
        "url": "https://pytorch.org/vision/stable/index.html",
        "is_free": true
      }
    ]
  },
  {
    "slug": "mobile-development",
    "name": "Mobile Development",
    "kind": "technical",
    "domain": "Software Development",
    "demand": "High Growth",
    "short_description": "Creates apps for phones and tablets with platform-aware interfaces and services.",
    "importance": {
      "summary": "Creates apps for phones and tablets with platform-aware interfaces and services. It is used across teams where dependable implementation and evidence-based decisions matter.",
      "where_used": [
        "Consumer apps",
        "Field applications",
        "Mobile-first services"
      ]
    },
    "types": [
      {
        "name": "Native Android",
        "description": "A specialization within mobile development with methods suited to its problem class.",
        "items": [
          "Native Android"
        ]
      },
      {
        "name": "Native iOS",
        "description": "A specialization within mobile development with methods suited to its problem class.",
        "items": [
          "Native iOS"
        ]
      },
      {
        "name": "Cross-platform",
        "description": "A specialization within mobile development with methods suited to its problem class.",
        "items": [
          "Cross-platform"
        ]
      }
    ],
    "topics": [
      {
        "slug": "app-architecture-and-lifecycle",
        "title": "App architecture and lifecycle",
        "difficulty": "Beginner",
        "estimated_hours": 3,
        "explanation": "Separate UI, business logic, and data; preserve important state across lifecycle changes.",
        "key_points": [
          "Separate UI, business logic, and data.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "App architecture and lifecycle example",
          "language": "kotlin",
          "code": "data class UiState(val loading:Boolean, val message:String)\nval state=UiState(false, \"Ready\")\nprintln(state.message)",
          "output": "Ready"
        },
        "complexity_or_syntax": "Separate UI, business logic, and data; preserve important state across lifecycle changes.",
        "practice_questions": [
          {
            "q": "What is the main purpose of app architecture and lifecycle?",
            "a": "Separate UI, business logic, and data."
          },
          {
            "q": "What is one practical check for app architecture and lifecycle?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "responsive-accessible-interfaces",
        "title": "Responsive accessible interfaces",
        "difficulty": "Beginner",
        "estimated_hours": 4,
        "explanation": "Adapt layouts to screen, font size, touch, and accessibility settings.",
        "key_points": [
          "Adapt layouts to screen, font size, touch, and accessibility settings.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Responsive accessible interfaces example",
          "language": "kotlin",
          "code": "val widthDp=360; val columns=if(widthDp>=600) 2 else 1\nprintln(columns)",
          "output": "1"
        },
        "complexity_or_syntax": "Adapt layouts to screen, font size, touch, and accessibility settings.",
        "practice_questions": [
          {
            "q": "What is the main purpose of responsive accessible interfaces?",
            "a": "Adapt layouts to screen, font size, touch, and accessibility settings."
          },
          {
            "q": "What is one practical check for responsive accessible interfaces?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "networking-and-local-data",
        "title": "Networking and local data",
        "difficulty": "Intermediate",
        "estimated_hours": 5,
        "explanation": "Use async networking, timeouts, and local persistence where offline behavior is useful.",
        "key_points": [
          "Use async networking, timeouts, and local persistence where offline behavior is useful.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Networking and local data example",
          "language": "kotlin",
          "code": "val retrySafe=false\nprintln(if(retrySafe) \"retry\" else \"show error\")",
          "output": "show error"
        },
        "complexity_or_syntax": "Use async networking, timeouts, and local persistence where offline behavior is useful.",
        "practice_questions": [
          {
            "q": "What is the main purpose of networking and local data?",
            "a": "Use async networking, timeouts, and local persistence where offline behavior is useful."
          },
          {
            "q": "What is one practical check for networking and local data?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "permissions-and-device-apis",
        "title": "Permissions and device APIs",
        "difficulty": "Intermediate",
        "estimated_hours": 5,
        "explanation": "Request permissions in context and handle denial, revocation, and missing hardware.",
        "key_points": [
          "Request permissions in context and handle denial, revocation, and missing hardware.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Permissions and device APIs example",
          "language": "kotlin",
          "code": "val permissionGranted=false\nprintln(if(permissionGranted) \"start camera\" else \"explain permission\")",
          "output": "explain permission"
        },
        "complexity_or_syntax": "Request permissions in context and handle denial, revocation, and missing hardware.",
        "practice_questions": [
          {
            "q": "What is the main purpose of permissions and device apis?",
            "a": "Request permissions in context and handle denial, revocation, and missing hardware."
          },
          {
            "q": "What is one practical check for permissions and device apis?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "testing-and-performance",
        "title": "Testing and performance",
        "difficulty": "Advanced",
        "estimated_hours": 6,
        "explanation": "Combine unit, UI, and device tests; keep heavy work off the main thread.",
        "key_points": [
          "Combine unit, UI, and device tests.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Testing and performance example",
          "language": "kotlin",
          "code": "val frameMs=12.0\nprintln(frameMs < 16.7)",
          "output": "true"
        },
        "complexity_or_syntax": "Combine unit, UI, and device tests; keep heavy work off the main thread.",
        "practice_questions": [
          {
            "q": "What is the main purpose of testing and performance?",
            "a": "Combine unit, UI, and device tests."
          },
          {
            "q": "What is one practical check for testing and performance?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "builds-and-release",
        "title": "Builds and release",
        "difficulty": "Advanced",
        "estimated_hours": 6,
        "explanation": "Sign reproducible builds securely and use staged rollout with rollback plans.",
        "key_points": [
          "Sign reproducible builds securely and use staged rollout with rollback plans.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Builds and release example",
          "language": "bash",
          "code": "./gradlew assembleRelease",
          "output": "Builds the configured Android release variant."
        },
        "complexity_or_syntax": "Sign reproducible builds securely and use staged rollout with rollback plans.",
        "practice_questions": [
          {
            "q": "What is the main purpose of builds and release?",
            "a": "Sign reproducible builds securely and use staged rollout with rollback plans."
          },
          {
            "q": "What is one practical check for builds and release?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      }
    ],
    "linked_career_slugs": [
      "mobile-developer",
      "software-engineer"
    ],
    "resources": [
      {
        "type": "documentation",
        "title": "Android Developers",
        "url": "https://developer.android.com/guide",
        "is_free": true
      },
      {
        "type": "tutorial",
        "title": "Apple SwiftUI Tutorials",
        "url": "https://developer.apple.com/tutorials/swiftui",
        "is_free": true
      },
      {
        "type": "documentation",
        "title": "Flutter Docs",
        "url": "https://docs.flutter.dev/",
        "is_free": true
      }
    ]
  },
  {
    "slug": "desktop-development",
    "name": "Desktop Development",
    "kind": "technical",
    "domain": "Software Development",
    "demand": "Foundational",
    "short_description": "Builds installable applications for desktop operating systems.",
    "importance": {
      "summary": "Builds installable applications for desktop operating systems. It is used across teams where dependable implementation and evidence-based decisions matter.",
      "where_used": [
        "Creative software",
        "Developer tools",
        "Enterprise clients"
      ]
    },
    "types": [
      {
        "name": "Web-based desktop",
        "description": "A specialization within desktop development with methods suited to its problem class.",
        "items": [
          "Web-based desktop"
        ]
      },
      {
        "name": "Native desktop",
        "description": "A specialization within desktop development with methods suited to its problem class.",
        "items": [
          "Native desktop"
        ]
      },
      {
        "name": "Cross-platform GUI",
        "description": "A specialization within desktop development with methods suited to its problem class.",
        "items": [
          "Cross-platform GUI"
        ]
      }
    ],
    "topics": [
      {
        "slug": "ui-and-event-driven-design",
        "title": "UI and event-driven design",
        "difficulty": "Beginner",
        "estimated_hours": 3,
        "explanation": "Keep event handlers responsive and move long work off the UI thread.",
        "key_points": [
          "Keep event handlers responsive and move long work off the UI thread.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "UI and event-driven design example",
          "language": "javascript",
          "code": "const width=800, height=600;\nconsole.log(width*height);",
          "output": "480000"
        },
        "complexity_or_syntax": "Keep event handlers responsive and move long work off the UI thread.",
        "practice_questions": [
          {
            "q": "What is the main purpose of ui and event-driven design?",
            "a": "Keep event handlers responsive and move long work off the UI thread."
          },
          {
            "q": "What is one practical check for ui and event-driven design?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "files-and-persistence",
        "title": "Files and persistence",
        "difficulty": "Beginner",
        "estimated_hours": 4,
        "explanation": "Validate paths and handle permissions; persist settings with migration strategy.",
        "key_points": [
          "Validate paths and handle permissions.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Files and persistence example",
          "language": "python",
          "code": "import json\nsettings={'theme':'dark'}\nencoded=json.dumps(settings)\nprint(json.loads(encoded)['theme'])",
          "output": "dark"
        },
        "complexity_or_syntax": "Validate paths and handle permissions; persist settings with migration strategy.",
        "practice_questions": [
          {
            "q": "What is the main purpose of files and persistence?",
            "a": "Validate paths and handle permissions."
          },
          {
            "q": "What is one practical check for files and persistence?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "packaging-and-updates",
        "title": "Packaging and updates",
        "difficulty": "Intermediate",
        "estimated_hours": 5,
        "explanation": "Package runtime assets and make updates signed, staged, and recoverable.",
        "key_points": [
          "Package runtime assets and make updates signed, staged, and recoverable.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Packaging and updates example",
          "language": "json",
          "code": "{\"name\":\"sample-app\",\"version\":\"1.0.0\"}",
          "output": "Package name and version identify the application release."
        },
        "complexity_or_syntax": "Package runtime assets and make updates signed, staged, and recoverable.",
        "practice_questions": [
          {
            "q": "What is the main purpose of packaging and updates?",
            "a": "Package runtime assets and make updates signed, staged, and recoverable."
          },
          {
            "q": "What is one practical check for packaging and updates?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "native-integration-and-security",
        "title": "Native integration and security",
        "difficulty": "Intermediate",
        "estimated_hours": 5,
        "explanation": "Treat files and renderer messages as untrusted; expose narrow privileged APIs.",
        "key_points": [
          "Treat files and renderer messages as untrusted.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Native integration and security example",
          "language": "javascript",
          "code": "function allowed(a){return ['open-document','save-document'].includes(a)}\nconsole.log(allowed('open-document'));",
          "output": "true"
        },
        "complexity_or_syntax": "Treat files and renderer messages as untrusted; expose narrow privileged APIs.",
        "practice_questions": [
          {
            "q": "What is the main purpose of native integration and security?",
            "a": "Treat files and renderer messages as untrusted."
          },
          {
            "q": "What is one practical check for native integration and security?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "cross-platform-testing",
        "title": "Cross-platform testing",
        "difficulty": "Advanced",
        "estimated_hours": 6,
        "explanation": "Test OS-specific paths, scaling, fonts, permissions, and keyboard behavior.",
        "key_points": [
          "Test OS-specific paths, scaling, fonts, permissions, and keyboard behavior.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Cross-platform testing example",
          "language": "python",
          "code": "import os\nprint(os.path.join('data','report.txt'))",
          "output": "data\\\\report.txt (on Windows)"
        },
        "complexity_or_syntax": "Test OS-specific paths, scaling, fonts, permissions, and keyboard behavior.",
        "practice_questions": [
          {
            "q": "What is the main purpose of cross-platform testing?",
            "a": "Test OS-specific paths, scaling, fonts, permissions, and keyboard behavior."
          },
          {
            "q": "What is one practical check for cross-platform testing?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "distribution-and-maintenance",
        "title": "Distribution and maintenance",
        "difficulty": "Advanced",
        "estimated_hours": 6,
        "explanation": "Plan signed distribution, privacy-conscious diagnostics, and dependency updates.",
        "key_points": [
          "Plan signed distribution, privacy-conscious diagnostics, and dependency updates.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Distribution and maintenance example",
          "language": "python",
          "code": "deps={'ui':'2.1.0','parser':'1.4.2'}\nprint(len(deps))",
          "output": "2"
        },
        "complexity_or_syntax": "Plan signed distribution, privacy-conscious diagnostics, and dependency updates.",
        "practice_questions": [
          {
            "q": "What is the main purpose of distribution and maintenance?",
            "a": "Plan signed distribution, privacy-conscious diagnostics, and dependency updates."
          },
          {
            "q": "What is one practical check for distribution and maintenance?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      }
    ],
    "linked_career_slugs": [
      "software-engineer",
      "frontend-developer"
    ],
    "resources": [
      {
        "type": "documentation",
        "title": "Electron Docs",
        "url": "https://www.electronjs.org/docs/latest/",
        "is_free": true
      },
      {
        "type": "documentation",
        "title": "Tauri Docs",
        "url": "https://v2.tauri.app/start/",
        "is_free": true
      },
      {
        "type": "documentation",
        "title": "Qt for Python Docs",
        "url": "https://doc.qt.io/qtforpython-6/",
        "is_free": true
      }
    ]
  },
  {
    "slug": "3d-interactive-web-development",
    "name": "3D & Interactive Web Development",
    "kind": "technical",
    "domain": "Web Development and Graphics",
    "demand": "High Growth",
    "short_description": "Creates interactive browser experiences using 3D graphics, animation, and web APIs.",
    "importance": {
      "summary": "Creates interactive browser experiences using 3D graphics, animation, and web APIs. It is used across teams where dependable implementation and evidence-based decisions matter.",
      "where_used": [
        "Product configurators",
        "Data visualization",
        "Games"
      ]
    },
    "types": [
      {
        "name": "Real-time 3D",
        "description": "A specialization within 3d & interactive web development with methods suited to its problem class.",
        "items": [
          "Real-time 3D"
        ]
      },
      {
        "name": "3D asset creation",
        "description": "A specialization within 3d & interactive web development with methods suited to its problem class.",
        "items": [
          "3D asset creation"
        ]
      },
      {
        "name": "Interactive experiences",
        "description": "A specialization within 3d & interactive web development with methods suited to its problem class.",
        "items": [
          "Interactive experiences"
        ]
      }
    ],
    "topics": [
      {
        "slug": "scene-graphs-and-coordinates",
        "title": "Scene graphs and coordinates",
        "difficulty": "Beginner",
        "estimated_hours": 3,
        "explanation": "Scene graph transforms combine translation, rotation, and scale across parent-child objects.",
        "key_points": [
          "Scene graph transforms combine translation, rotation, and scale across parent-child objects.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Scene graphs and coordinates example",
          "language": "javascript",
          "code": "const position={x:0,y:0,z:5};\nconsole.log(position.z);",
          "output": "5"
        },
        "complexity_or_syntax": "Scene graph transforms combine translation, rotation, and scale across parent-child objects.",
        "practice_questions": [
          {
            "q": "What is the main purpose of scene graphs and coordinates?",
            "a": "Scene graph transforms combine translation, rotation, and scale across parent-child objects."
          },
          {
            "q": "What is one practical check for scene graphs and coordinates?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "meshes-and-materials",
        "title": "Meshes and materials",
        "difficulty": "Beginner",
        "estimated_hours": 4,
        "explanation": "A mesh combines geometry and material; reuse resources to reduce draw calls.",
        "key_points": [
          "A mesh combines geometry and material.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Meshes and materials example",
          "language": "javascript",
          "code": "const vertices=24;\nconsole.log(vertices/3);",
          "output": "8 box corners' worth of vertex positions (indexed geometry may share vertices)."
        },
        "complexity_or_syntax": "A mesh combines geometry and material; reuse resources to reduce draw calls.",
        "practice_questions": [
          {
            "q": "What is the main purpose of meshes and materials?",
            "a": "A mesh combines geometry and material."
          },
          {
            "q": "What is one practical check for meshes and materials?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "lighting-and-textures",
        "title": "Lighting and textures",
        "difficulty": "Intermediate",
        "estimated_hours": 5,
        "explanation": "Lighting, texture color space, and resolution strongly affect appearance and memory.",
        "key_points": [
          "Lighting, texture color space, and resolution strongly affect appearance and memory.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Lighting and textures example",
          "language": "javascript",
          "code": "const bytes=2048*2048*4;\nconsole.log((bytes/1024/1024).toFixed(0)+' MiB');",
          "output": "16 MiB"
        },
        "complexity_or_syntax": "Lighting, texture color space, and resolution strongly affect appearance and memory.",
        "practice_questions": [
          {
            "q": "What is the main purpose of lighting and textures?",
            "a": "Lighting, texture color space, and resolution strongly affect appearance and memory."
          },
          {
            "q": "What is one practical check for lighting and textures?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "animation-and-interaction",
        "title": "Animation and interaction",
        "difficulty": "Intermediate",
        "estimated_hours": 5,
        "explanation": "Use delta time for frame-rate-independent movement and support multiple input modes.",
        "key_points": [
          "Use delta time for frame-rate-independent movement and support multiple input modes.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Animation and interaction example",
          "language": "javascript",
          "code": "let x=0; const velocity=2, dt=.5; x+=velocity*dt;\nconsole.log(x);",
          "output": "1"
        },
        "complexity_or_syntax": "Use delta time for frame-rate-independent movement and support multiple input modes.",
        "practice_questions": [
          {
            "q": "What is the main purpose of animation and interaction?",
            "a": "Use delta time for frame-rate-independent movement and support multiple input modes."
          },
          {
            "q": "What is one practical check for animation and interaction?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "performance-and-asset-optimization",
        "title": "Performance and asset optimization",
        "difficulty": "Advanced",
        "estimated_hours": 6,
        "explanation": "Profile GPU, memory, bandwidth, and frame time; optimize assets for devices.",
        "key_points": [
          "Profile GPU, memory, bandwidth, and frame time.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Performance and asset optimization example",
          "language": "javascript",
          "code": "const fps=60;\nconsole.log((1000/fps).toFixed(1)+' ms');",
          "output": "16.7 ms"
        },
        "complexity_or_syntax": "Profile GPU, memory, bandwidth, and frame time; optimize assets for devices.",
        "practice_questions": [
          {
            "q": "What is the main purpose of performance and asset optimization?",
            "a": "Profile GPU, memory, bandwidth, and frame time."
          },
          {
            "q": "What is one practical check for performance and asset optimization?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "responsive-accessible-3d",
        "title": "Responsive accessible 3D",
        "difficulty": "Advanced",
        "estimated_hours": 6,
        "explanation": "Pair canvas visuals with semantic DOM controls and reduced-motion support.",
        "key_points": [
          "Pair canvas visuals with semantic DOM controls and reduced-motion support.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Responsive accessible 3D example",
          "language": "javascript",
          "code": "const reducedMotion=true;\nconsole.log(reducedMotion ? 'use reduced motion' : 'animate');",
          "output": "use reduced motion"
        },
        "complexity_or_syntax": "Pair canvas visuals with semantic DOM controls and reduced-motion support.",
        "practice_questions": [
          {
            "q": "What is the main purpose of responsive accessible 3d?",
            "a": "Pair canvas visuals with semantic DOM controls and reduced-motion support."
          },
          {
            "q": "What is one practical check for responsive accessible 3d?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      }
    ],
    "linked_career_slugs": [
      "frontend-developer",
      "full-stack-developer",
      "software-engineer"
    ],
    "resources": [
      {
        "type": "documentation",
        "title": "Three.js Docs",
        "url": "https://threejs.org/docs/",
        "is_free": true
      },
      {
        "type": "tutorial",
        "title": "MDN WebGL API",
        "url": "https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API",
        "is_free": true
      },
      {
        "type": "documentation",
        "title": "Blender Manual",
        "url": "https://docs.blender.org/manual/en/latest/",
        "is_free": true
      }
    ]
  },
  {
    "slug": "devops-infrastructure",
    "name": "DevOps & Infrastructure",
    "kind": "technical",
    "domain": "Cloud and Infrastructure",
    "demand": "Crucial",
    "short_description": "Automates and operates systems that build, deploy, scale, and monitor software.",
    "importance": {
      "summary": "Automates and operates systems that build, deploy, scale, and monitor software. It is used across teams where dependable implementation and evidence-based decisions matter.",
      "where_used": [
        "Cloud delivery",
        "Platform engineering",
        "Production operations"
      ]
    },
    "types": [
      {
        "name": "Containers and orchestration",
        "description": "A specialization within devops & infrastructure with methods suited to its problem class.",
        "items": [
          "Containers and orchestration"
        ]
      },
      {
        "name": "Infrastructure as code",
        "description": "A specialization within devops & infrastructure with methods suited to its problem class.",
        "items": [
          "Infrastructure as code"
        ]
      },
      {
        "name": "Delivery and observability",
        "description": "A specialization within devops & infrastructure with methods suited to its problem class.",
        "items": [
          "Delivery and observability"
        ]
      }
    ],
    "topics": [
      {
        "slug": "linux-shell-and-networking",
        "title": "Linux shell and networking",
        "difficulty": "Beginner",
        "estimated_hours": 3,
        "explanation": "Understand processes, permissions, DNS, TCP, TLS, and HTTP to debug deployment issues.",
        "key_points": [
          "Understand processes, permissions, DNS, TCP, TLS, and HTTP to debug deployment issues.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Linux shell and networking example",
          "language": "bash",
          "code": "printf 'service=%s\\n' api",
          "output": "service=api"
        },
        "complexity_or_syntax": "Understand processes, permissions, DNS, TCP, TLS, and HTTP to debug deployment issues.",
        "practice_questions": [
          {
            "q": "What is the main purpose of linux shell and networking?",
            "a": "Understand processes, permissions, DNS, TCP, TLS, and HTTP to debug deployment issues."
          },
          {
            "q": "What is one practical check for linux shell and networking?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "containers-and-images",
        "title": "Containers and images",
        "difficulty": "Beginner",
        "estimated_hours": 4,
        "explanation": "Build reproducible layered images and avoid secrets in image layers.",
        "key_points": [
          "Build reproducible layered images and avoid secrets in image layers.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Containers and images example",
          "language": "bash",
          "code": "docker run --rm hello-world",
          "output": "Runs the official test image and exits."
        },
        "complexity_or_syntax": "Build reproducible layered images and avoid secrets in image layers.",
        "practice_questions": [
          {
            "q": "What is the main purpose of containers and images?",
            "a": "Build reproducible layered images and avoid secrets in image layers."
          },
          {
            "q": "What is one practical check for containers and images?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "ci-cd-and-release-strategy",
        "title": "CI/CD and release strategy",
        "difficulty": "Intermediate",
        "estimated_hours": 5,
        "explanation": "Automate checks and deployments; staged releases need health signals and rollback.",
        "key_points": [
          "Automate checks and deployments.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "CI/CD and release strategy example",
          "language": "text",
          "code": "test -> build -> deploy",
          "output": "An example ordered CI/CD stage sequence."
        },
        "complexity_or_syntax": "Automate checks and deployments; staged releases need health signals and rollback.",
        "practice_questions": [
          {
            "q": "What is the main purpose of ci/cd and release strategy?",
            "a": "Automate checks and deployments."
          },
          {
            "q": "What is one practical check for ci/cd and release strategy?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "infrastructure-as-code",
        "title": "Infrastructure as code",
        "difficulty": "Intermediate",
        "estimated_hours": 5,
        "explanation": "Review infrastructure plans and protect remote state and credentials.",
        "key_points": [
          "Review infrastructure plans and protect remote state and credentials.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Infrastructure as code example",
          "language": "hcl",
          "code": "resource \"aws_s3_bucket\" \"logs\" {\n  bucket = \"example-logs-bucket\"\n}",
          "output": "Declares a bucket; applying requires provider configuration and a unique name."
        },
        "complexity_or_syntax": "Review infrastructure plans and protect remote state and credentials.",
        "practice_questions": [
          {
            "q": "What is the main purpose of infrastructure as code?",
            "a": "Review infrastructure plans and protect remote state and credentials."
          },
          {
            "q": "What is one practical check for infrastructure as code?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "kubernetes-workloads",
        "title": "Kubernetes workloads",
        "difficulty": "Advanced",
        "estimated_hours": 6,
        "explanation": "Controllers reconcile Kubernetes state; readiness controls traffic and liveness restarts.",
        "key_points": [
          "Controllers reconcile Kubernetes state.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Kubernetes workloads example",
          "language": "bash",
          "code": "kubectl get deployments,pods,services",
          "output": "Lists common resources in the current Kubernetes namespace."
        },
        "complexity_or_syntax": "Controllers reconcile Kubernetes state; readiness controls traffic and liveness restarts.",
        "practice_questions": [
          {
            "q": "What is the main purpose of kubernetes workloads?",
            "a": "Controllers reconcile Kubernetes state."
          },
          {
            "q": "What is one practical check for kubernetes workloads?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "observability-reliability-and-security",
        "title": "Observability reliability and security",
        "difficulty": "Advanced",
        "estimated_hours": 6,
        "explanation": "Use metrics, logs, and traces; alert on user impact and practice recovery.",
        "key_points": [
          "Use metrics, logs, and traces.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Observability reliability and security example",
          "language": "python",
          "code": "good,total=995,1000\nprint(f'{good/total:.1%}')",
          "output": "99.5%"
        },
        "complexity_or_syntax": "Use metrics, logs, and traces; alert on user impact and practice recovery.",
        "practice_questions": [
          {
            "q": "What is the main purpose of observability reliability and security?",
            "a": "Use metrics, logs, and traces."
          },
          {
            "q": "What is one practical check for observability reliability and security?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      }
    ],
    "linked_career_slugs": [
      "devops-engineer",
      "cloud-engineer",
      "software-engineer"
    ],
    "resources": [
      {
        "type": "documentation",
        "title": "Kubernetes Concepts",
        "url": "https://kubernetes.io/docs/concepts/overview/",
        "is_free": true
      },
      {
        "type": "documentation",
        "title": "Docker Get Started",
        "url": "https://docs.docker.com/get-started/",
        "is_free": true
      },
      {
        "type": "documentation",
        "title": "Terraform Docs",
        "url": "https://developer.hashicorp.com/terraform/docs",
        "is_free": true
      }
    ]
  },
  {
    "slug": "tools-technologies",
    "name": "Tools & Technologies",
    "kind": "technical",
    "domain": "Software Engineering Tools",
    "demand": "Foundational",
    "short_description": "Builds fluency with tools used to build, inspect, and collaborate on software.",
    "importance": {
      "summary": "Builds fluency with tools used to build, inspect, and collaborate on software. It is used across teams where dependable implementation and evidence-based decisions matter.",
      "where_used": [
        "Software teams",
        "Technical operations",
        "Collaborative projects"
      ]
    },
    "types": [
      {
        "name": "Development environments",
        "description": "A specialization within tools & technologies with methods suited to its problem class.",
        "items": [
          "Development environments"
        ]
      },
      {
        "name": "Version control",
        "description": "A specialization within tools & technologies with methods suited to its problem class.",
        "items": [
          "Version control"
        ]
      },
      {
        "name": "Command-line and data tools",
        "description": "A specialization within tools & technologies with methods suited to its problem class.",
        "items": [
          "Command-line and data tools"
        ]
      }
    ],
    "topics": [
      {
        "slug": "command-line-and-shell",
        "title": "Command line and shell",
        "difficulty": "Beginner",
        "estimated_hours": 3,
        "explanation": "Use shell navigation and pipes; check working directory and review destructive commands.",
        "key_points": [
          "Use shell navigation and pipes.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Command line and shell example",
          "language": "bash",
          "code": "python -c \"print(2 + 3)\"",
          "output": "5"
        },
        "complexity_or_syntax": "Use shell navigation and pipes; check working directory and review destructive commands.",
        "practice_questions": [
          {
            "q": "What is the main purpose of command line and shell?",
            "a": "Use shell navigation and pipes."
          },
          {
            "q": "What is one practical check for command line and shell?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "git-fundamentals",
        "title": "Git fundamentals",
        "difficulty": "Beginner",
        "estimated_hours": 4,
        "explanation": "Stage focused changes, inspect diffs, and understand Git branches and conflicts.",
        "key_points": [
          "Stage focused changes, inspect diffs, and understand Git branches and conflicts.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Git fundamentals example",
          "language": "bash",
          "code": "git status --short",
          "output": "Shows concise working-tree changes."
        },
        "complexity_or_syntax": "Stage focused changes, inspect diffs, and understand Git branches and conflicts.",
        "practice_questions": [
          {
            "q": "What is the main purpose of git fundamentals?",
            "a": "Stage focused changes, inspect diffs, and understand Git branches and conflicts."
          },
          {
            "q": "What is one practical check for git fundamentals?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "editors-and-debugging",
        "title": "Editors and debugging",
        "difficulty": "Intermediate",
        "estimated_hours": 5,
        "explanation": "Use breakpoints and small reproductions to inspect program state and flow.",
        "key_points": [
          "Use breakpoints and small reproductions to inspect program state and flow.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Editors and debugging example",
          "language": "python",
          "code": "value=7\nprint(value)",
          "output": "7 (inspect value at a debugger breakpoint)"
        },
        "complexity_or_syntax": "Use breakpoints and small reproductions to inspect program state and flow.",
        "practice_questions": [
          {
            "q": "What is the main purpose of editors and debugging?",
            "a": "Use breakpoints and small reproductions to inspect program state and flow."
          },
          {
            "q": "What is one practical check for editors and debugging?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "http-apis-and-json",
        "title": "HTTP APIs and JSON",
        "difficulty": "Intermediate",
        "estimated_hours": 5,
        "explanation": "Understand HTTP methods and status codes; validate JSON and handle timeouts.",
        "key_points": [
          "Understand HTTP methods and status codes.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "HTTP APIs and JSON example",
          "language": "python",
          "code": "import json\nprint(json.dumps({'ok':True,'count':2},sort_keys=True))",
          "output": "{\"count\": 2, \"ok\": true}"
        },
        "complexity_or_syntax": "Understand HTTP methods and status codes; validate JSON and handle timeouts.",
        "practice_questions": [
          {
            "q": "What is the main purpose of http apis and json?",
            "a": "Understand HTTP methods and status codes."
          },
          {
            "q": "What is one practical check for http apis and json?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "databases-and-sql",
        "title": "Databases and SQL",
        "difficulty": "Advanced",
        "estimated_hours": 6,
        "explanation": "Use parameterized SQL and transactions; indexes trade storage for some read speed.",
        "key_points": [
          "Use parameterized SQL and transactions.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Databases and SQL example",
          "language": "sql",
          "code": "SELECT department, COUNT(*) FROM employees GROUP BY department;",
          "output": "Returns one row per department with its employee count."
        },
        "complexity_or_syntax": "Use parameterized SQL and transactions; indexes trade storage for some read speed.",
        "practice_questions": [
          {
            "q": "What is the main purpose of databases and sql?",
            "a": "Use parameterized SQL and transactions."
          },
          {
            "q": "What is one practical check for databases and sql?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      },
      {
        "slug": "documentation-and-collaboration",
        "title": "Documentation and collaboration",
        "difficulty": "Advanced",
        "estimated_hours": 6,
        "explanation": "Keep documentation reproducible and explain purpose, change, and verification.",
        "key_points": [
          "Keep documentation reproducible and explain purpose, change, and verification.",
          "Apply the method to representative data and verify its assumptions."
        ],
        "code_example": {
          "title": "Documentation and collaboration example",
          "language": "text",
          "code": "purpose -> change -> verification",
          "output": "A concise change note structure."
        },
        "complexity_or_syntax": "Keep documentation reproducible and explain purpose, change, and verification.",
        "practice_questions": [
          {
            "q": "What is the main purpose of documentation and collaboration?",
            "a": "Keep documentation reproducible and explain purpose, change, and verification."
          },
          {
            "q": "What is one practical check for documentation and collaboration?",
            "a": "Apply the method to representative data and verify its assumptions."
          }
        ]
      }
    ],
    "linked_career_slugs": [
      "software-engineer",
      "backend-developer",
      "frontend-developer"
    ],
    "resources": [
      {
        "type": "documentation",
        "title": "Git Documentation",
        "url": "https://git-scm.com/doc",
        "is_free": true
      },
      {
        "type": "documentation",
        "title": "VS Code Docs",
        "url": "https://code.visualstudio.com/docs",
        "is_free": true
      },
      {
        "type": "tutorial",
        "title": "The Linux Command Line",
        "url": "https://linuxcommand.org/lc3_learning_the_shell.php",
        "is_free": true
      }
    ]
  }
];
