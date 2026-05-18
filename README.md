# Version Control Chat

基于自然语言的跨平台版本管理查询系统。

## 功能

- 📂 **目录加载**: 支持指定 CSV 数据目录
- 🔍 **三种查询模式**:
  - 版本查特性: `V1.00.00 合入了什么`
  - 特性查版本: `登录功能在哪些版本`
  - 负责人查: `张三做了什么`
  - 跨平台: `X1 到 X2`
- 🤖 **AI 增强**: 基于 MiniMax-M2.7 理解 Markdown 数据后智能回答
- 📊 **数据预览**: 支持查看转换为 Markdown 的数据

## 技术栈

- **前端**: Next.js 14 + React + TypeScript
- **AI**: MiniMax-M2.7 API
- **数据格式**: CSV (平台/版本/负责人/模块/合入特性/时间)

## 快速开始

```bash
# 安装依赖
npm install

# 配置环境变量
cp .env.example .env.local
# 编辑 .env.local 添加 MINIMAX_API_KEY

# 开发
npm run dev

# 构建
npm run build
```

## 数据格式

CSV 文件命名规范: `{平台}_versions.csv`

| 字段 | 说明 | 示例 |
|------|------|------|
| 平台 | 平台标识 | X1, X2, X3 |
| 版本 | 语义化版本 | V1.00.00 |
| 负责人 | 开发者姓名 | 张三 |
| 模块 | 功能模块 | 登录模块 |
| 合入特性 | 特性描述 | 支持微信登录 |
| 时间 | 日期 | 2026-01-15 |

## 项目结构

```
├── app/
│   ├── api/
│   │   ├── load/route.ts    # 数据加载 API
│   │   └── query/route.ts   # 查询 API
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ChatInterface.tsx    # 主聊天组件
│   ├── DirectorySelector.tsx # 目录选择器
│   ├── Message.tsx          # 消息气泡
│   └── MarkdownPreview.tsx  # Markdown 预览
├── lib/
│   ├── ai.ts                # AI 调用 & 本地规则
│   ├── csv.ts               # CSV 解析
│   ├── types.ts              # 类型定义
│   └── answer.ts            # 回答生成
└── data/                    # 示例数据
    ├── x1_versions.csv
    ├── x2_versions.csv
    └── x3_versions.csv
```

## 使用方法

1. 启动服务: `npm run dev`
2. 访问 http://localhost:3000
3. 输入 CSV 目录路径 (如 `./data`)
4. 点击"加载"导入数据
5. 输入自然语言查询

## 示例查询

- `V1.00.00 合入了什么`
- `登录功能在哪些版本`
- `张三做了什么`
- `X1 到 X3`
- `哪些版本有搜索功能`