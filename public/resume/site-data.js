window.RESUME_DATA = {
  "name": "于鸿嘉",
  "latinName": "Hongjia Yu",
  "role": "AI 应用开发 / 软件工程",
  "summary": "开发过校园事务智能体和实时手势交互系统，具备模型微调、性能评测与前后端联调经验。",
  "contactEmail": "xingchenyuhongjia66@gmail.com",
  "githubUrl": "https://github.com/jackyyhhjj",
  "blogUrl": "https://jackyyhhjj.github.io/",
  "pdfUrl": "./resume.pdf",
  "awards": [
    "大学生科技创新大赛金奖",
    "大学生创业大赛金奖",
    "返家乡社会实践金奖",
    "校直播助农视频设计金奖",
    "校摄影大赛金奖"
  ],
  "education": [
    {
      "school": "天津城建大学",
      "degree": "人工智能 · 本科",
      "dates": "2027 年 6 月毕业",
      "details": "计算机与信息工程学院"
    }
  ],
  "skills": [
    {
      "label": "软件与测试",
      "items": [
        "Python / SQLite",
        "接口联调与日志排查",
        "固定测试集与回归检查",
        "Git / GitHub Actions"
      ]
    },
    {
      "label": "嵌入式实践",
      "items": [
        "STM32 / Keil",
        "工程配置、下载与调试",
        "环境检测原型"
      ]
    },
    {
      "label": "AI 应用与模型",
      "items": [
        "检索与工具调用",
        "PyTorch / Transformers",
        "LoRA SFT / DPO",
        "MediaPipe"
      ]
    }
  ],
  "featured": {
    "title": "Qwen2.5 单层注意力与 KV Cache",
    "category": "模型推理实验",
    "summary": "将 Qwen2.5-0.5B 的注意力模块抽出来，加载真实权重，验证整段与增量计算的数值一致性，并测量动态和预分配 KV cache 的延迟、内存占用。",
    "evidence": [
      "加载 Qwen2.5-0.5B 第 0 层权重，独立实现 GQA、RoPE 和因果掩码。三段真实文本与 FP64 参考实现的最大绝对误差为 1.05 × 10⁻⁶。",
      "对比全前缀重算、动态拼接与预分配缓存。仓库提供可复现命令、单元测试、逐轮 CSV 和计量范围。"
    ],
    "tags": [
      "Qwen2.5",
      "PyTorch",
      "GQA / RoPE",
      "KV Cache"
    ],
    "url": "https://github.com/jackyyhhjj/qwen-kv-lab",
    "status": "AI 协作作品",
    "results": [
      {
        "label": "全前缀重算",
        "value": "111.24",
        "detail": "ms/token"
      },
      {
        "label": "动态 KV 缓存",
        "value": "1.10",
        "detail": "ms/token"
      },
      {
        "label": "预分配 KV 缓存",
        "value": "1.06",
        "detail": "ms/token"
      }
    ],
    "resultsNote": "Qwen2.5-0.5B 第 0 层注意力。i7-13700H，CPU FP32 单线程，512 个前缀 token + 8 个解码 token，2 轮预热、7 轮取中位数。"
  },
  "projects": [
    {
      "title": "慢病随访工作台",
      "category": "全栈原型 · AI 协作作品",
      "track": "software",
      "summary": "用模拟数据完成医生建单、患者提交、医生办结、管理员查看记录的随访流程。",
      "evidence": [
        "使用 Spring Boot、Vue 3 和 MySQL 实现三角色工作台，按角色及记录归属限制访问。",
        "在同一事务中更新状态并写入审计事件，以版本号处理并发提交。仓库提供流程测试及 Docker Compose、Nginx 本地运行方式。"
      ],
      "url": "https://github.com/jackyyhhjj/followup-workbench",
      "tags": [
        "Java 21",
        "Spring Boot",
        "Vue 3",
        "MySQL",
        "Docker Compose"
      ]
    },
    {
      "title": "校园事务智能体",
      "category": "检索增强 / 工具调用 · 课程项目",
      "track": "software",
      "summary": "为校园事务查询和办理构建可引用来源、可拒答、经人工确认后才写入的工作流。",
      "evidence": [
        "实现中文字符二元组 TF-IDF 检索、别名扩展与置信阈值。在 24 条自建冻结用例上，检索与拒答命中由 20/24 提升至 23/24。",
        "使用只读工具和状态机实现人工确认与 SQLite 幂等写入。通过 41 项核心检查、28 项独立检查和 12 项界面检查。"
      ],
      "tags": [
        "Python",
        "TF-IDF",
        "Tool Calling",
        "Streamlit",
        "SQLite"
      ],
      "url": "https://github.com/jackyyhhjj/applied-ai-lab/tree/main/campus-agent"
    },
    {
      "title": "STM32 农业大棚检测系统",
      "category": "嵌入式实践",
      "track": "embedded",
      "summary": "用 STM32 系列单片机做农业大棚检测项目，围绕棚内环境监测完成原型。",
      "evidence": [
        "学习 STM32 与 Keil 工程的配置、下载和调试，理解从检测输入到单片机读取和观察结果的流程。"
      ],
      "tags": [
        "STM32",
        "Keil",
        "环境检测"
      ]
    },
    {
      "title": "Qwen2.5-0.5B 中文情感分类后训练",
      "category": "模型微调 · 课程实验",
      "track": "ai",
      "summary": "在本地 GPU 上完成 LoRA SFT 与 DPO，保存适配器并验证重载。",
      "evidence": [
        "用 ChnSentiCorp 固定分层划分训练、验证和测试数据。将 LoRA 加在 q_proj / v_proj，约 0.22% 的模型参数参与训练。",
        "固定 100 条测试样本上，基座 83/100，SFT 和 DPO 均为 88/100。DPO 使用训练集构造的 32 组偏好对。"
      ],
      "tags": [
        "Qwen2.5",
        "PEFT",
        "LoRA",
        "SFT / DPO"
      ],
      "url": "https://github.com/jackyyhhjj/applied-ai-lab/tree/main/qwen-post-training"
    },
    {
      "title": "动语 · 连续手语句子识别",
      "category": "计算机视觉 · 课程项目",
      "track": "ai",
      "summary": "使用 ISL-CSLTR 中的 492 段视频与 101 个句级标签，构建固定词表的连续手语识别演示。",
      "evidence": [
        "用 MediaPipe Holistic 提取序列关键点，在 PyTorch 中完成多尺度时序卷积与注意力池化的训练和推理。",
        "接入摄像头和导入视频，实现从关键点预处理到句级输出的演示。"
      ],
      "tags": [
        "PyTorch",
        "MediaPipe",
        "OpenCV",
        "时序建模"
      ],
      "url": "https://github.com/jackyyhhjj/applied-ai-lab/tree/main/sign-sentence"
    },
    {
      "title": "Agnes Local Agent",
      "category": "公开 GitHub 项目",
      "track": "software",
      "summary": "可本地运行的中文智能体应用，接入 OpenAI 兼容接口，并支持对话记忆及 Node 后台定时任务。",
      "evidence": [
        "区分本地运行和公开部署场景，按模式管理对话数据。提供对话查询、定时执行和任务日志。"
      ],
      "url": "https://github.com/jackyyhhjj/agnes-local-agent",
      "tags": [
        "JavaScript",
        "Node.js",
        "API 集成"
      ]
    },
    {
      "title": "个人技术博客与互动作品集",
      "category": "公开 GitHub 项目 · AI 协作",
      "track": "software",
      "summary": "使用 Astro 和 GitHub Pages 发布技术博客与简历。作品集展示可交互的 KV Cache 演示并支持 PDF 下载。",
      "evidence": [
        "用 GitHub Actions 构建和部署静态网页，提供项目原始数据、代码与简历下载入口。"
      ],
      "url": "https://github.com/jackyyhhjj/jackyyhhjj.github.io",
      "tags": [
        "Astro",
        "GitHub Pages",
        "Web Canvas"
      ]
    }
  ],
  "writing": [
    {
      "title": "AI 大模型研究与实践",
      "summary": "记录模型工具、提示词工作流和实验实践。",
      "url": "https://jackyyhhjj.github.io/blog/"
    }
  ]
};
