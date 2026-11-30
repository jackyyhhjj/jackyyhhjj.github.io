window.RESUME_DATA = {
  "name": "于鸿嘉",
  "latinName": "Hongjia Yu",
  "role": "AI 工程 / 大模型实习",
  "summary": "人工智能本科，实践方向为大模型后训练、检索与工具调用，以及模型推理。能独立复现课程项目的数据处理、训练和评测流程。",
  "contactEmail": "xingchenyuhongjia66@gmail.com",
  "githubUrl": "https://github.com/jackyyhhjj",
  "blogUrl": "https://jackyyhhjj.github.io/",
  "pdfUrl": "./resume.pdf",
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
      "label": "模型训练",
      "items": [
        "Python",
        "PyTorch",
        "Transformers / PEFT",
        "LoRA SFT / DPO"
      ]
    },
    {
      "label": "AI 应用",
      "items": [
        "检索增强",
        "工具调用",
        "Streamlit / SQLite",
        "MediaPipe / OpenCV"
      ]
    },
    {
      "label": "工程与评测",
      "items": [
        "Git / GitHub",
        "固定测试集与对照实验",
        "Macro-F1 与回归测试"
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
      "title": "Qwen2.5-0.5B 中文情感分类后训练",
      "category": "模型微调 · 课程实验",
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
      ]
    },
    {
      "title": "校园事务智能体",
      "category": "检索增强 / 工具调用 · 课程项目",
      "summary": "为校园事务查询和办理构建可引用来源、可拒答、经人工确认后才写入的工作流。",
      "evidence": [
        "实现中文字符二元组 TF-IDF 检索、别名扩展与置信阈值，返回证据引用，对证据不足的问题拒答。",
        "封装只读工具，使用状态机控制确认和幂等保存。在 24 条自建冻结用例上，检索与拒答命中由 20/24 提升至 23/24。"
      ],
      "tags": [
        "Python",
        "TF-IDF",
        "Tool Calling",
        "Streamlit",
        "SQLite"
      ]
    },
    {
      "title": "动语 · 连续手语句子识别",
      "category": "计算机视觉 · 课程项目",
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
      ]
    }
  ],
  "writing": [
    {
      "title": "AI 大模型研究与实践",
      "summary": "记录模型工具、提示词工作流和实验实践。",
      "url": "https://jackyyhhjj.github.io/blog/"
    },
    {
      "title": "Agnes Local Agent",
      "summary": "已公开的本地桌面助手项目。",
      "url": "https://github.com/jackyyhhjj/agnes-local-agent"
    }
  ]
};
