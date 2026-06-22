# AI 大模型研究笔记

这是于鸿嘉的个人 AI 大模型研究博客，用于发布模型观察、工具实践、Prompt/Agent 方法论、AI 学习路径，以及公开展示 `ai-model-research-blogger` Skill。

## 本地运行

```bash
npm install
npm run dev
```

## 构建

```bash
npm run build
```

## 发布到 GitHub Pages

建议创建仓库：`jackyyhhjj.github.io`

然后在本目录执行：

```bash
git init
git add .
git commit -m "Initial AI research blog"
git branch -M main
git remote add origin https://github.com/jackyyhhjj/jackyyhhjj.github.io.git
git push -u origin main
```

在 GitHub 仓库设置中启用 Pages，选择 GitHub Actions 或 main 分支发布。发布后站点地址为：

https://jackyyhhjj.github.io
