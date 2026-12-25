import type { CuratedEntry, Project, RepoMeta } from '../lib/types'
import { mergeProjects } from '../lib/merge'

/** 精选项目：8 个公开原创仓库，顺序即 featuredOrder */
export const overrides: Record<string, CuratedEntry> = {
  literature: {
    slug: 'literature',
    name: '文献综述 Agent',
    category: '学术工具',
    featured: true,
    featuredOrder: 1,
    tagline: '把文献综述从"检索 + 拼凑"变成一条可续传、可质检的流水线',
    problem:
      '学术写作者的真实卡点不在于找不到文献，而在于筛选、归类、成稿、核查这四段全靠手工搬运，中途一断就要从头再来，且交付出去才发现引用错乱、章节缺漏。',
    solution: [
      '7 节点线性链路（规划 → 筛选 → 主题划分 → 确认 → 逐章生成 → 质检 → 交付），节点间以事件契约推进，事件逐条落库',
      '可续传事件流：断线或刷新后凭 job_id 全量重放，界面是"读取视图"而非脆弱的一次长连接',
      'QA 软门禁：质检失败只告警不终止，但缺陷必须被记录',
      '中英文多源检索（CNKI / OpenAlex / PubMed）+ 文献池管理 + GB/T 7714 参考文献渲染',
    ],
    stack: ['FastAPI', 'SQLAlchemy', 'SQLite', 'Vue 3', 'TypeScript', 'Element Plus', 'Vite', 'SSE', 'pytest'],
    result: '后端 846 个 pytest 用例；交付事故后建立的保障层，逐条对住锚点泄漏、章节乱序、整章缺失、质检报告未送达四类真实缺陷',
    shots: [
      {
        src: 'shots/literature/writing.webp',
        alt: '文献综述编辑部的写作界面：研究主题输入、文献池统计与三步流程指引',
        caption:
          '综述写作入口：给出研究主题与写作要求，流程固定为「划分主题 → 确认主题 → 开始写作」，文献池实时显示待写数量',
        width: 1440,
        height: 900,
      },
      {
        src: 'shots/literature/pool.webp',
        alt: '文献池：126 条中文文献的列表，含标题、引文、刊名、年份与来源标识',
        caption: '文献池逐条管理：标题、引文、刊名、年份与来源标识都在同一条里',
        width: 1440,
        height: 900,
      },
      {
        src: 'shots/literature/search.webp',
        alt: '统一检索页：知网、OpenAlex、PubMed 三库分别显示检索式、进度与结果数',
        caption: '中英文三库分别检索、分别显示进度，检索记录留痕可回看',
        width: 1440,
        height: 900,
      },
    ],
  },
  'simulink-tool': {
    slug: 'simulink-tool',
    name: 'Simulink 文档驱动建模助手',
    category: '工程工具',
    featured: true,
    featuredOrder: 2,
    tagline: '把需求文档变成可追溯的 Simulink 建模方案，而不是一张不能复现的图',
    problem:
      '工程师拿到一份需求文档后，真正花时间的是从文字里还原出模块、参数与连线关系。这件事要么靠资深工程师手工整理，要么就只能靠画图。',
    solution: [
      'DOCX / PDF / Markdown 需求文档解析为结构化建模方案；MinerU 适配器不可用时回退到本地文本解析',
      '输出模块清单、参数表、连线表、结构图，以及 Markdown / JSON / CSV 方案包',
      '所有自动抽取内容都保留证据 ID 与待确认项，服务端校验 JSON Schema、证据 ID、参数状态与连接关系',
      'LLM 只负责从论文证据生成候选数学模型与仿真方案，不直接生成最终图形；未配置 LLM 时退回本地规则抽取并明确标注需人工复核',
    ],
    stack: ['React', 'TypeScript', 'Vite', 'FastAPI', 'SQLAlchemy', 'SQLite', 'MinerU', 'OpenAI 兼容接口', 'pytest'],
    result:
      '首版不生成 .slx、不启动 MATLAB、不运行仿真——先把方案与证据做对；另附 PRD、系统设计与可行性分析三份需求文档',
    shots: [
      {
        src: 'shots/simulink-tool/model.webp',
        alt: 'Simulink 建模助手的模型方案页：左侧基本信息与方程，中间模块清单，右侧结构预览画布上画出抽取到的模块',
        caption:
          '上传一份需求文档后自动解析：左侧是基本信息与方程，中间是模块清单，右侧结构预览直接画出抽到的模块',
        width: 1440,
        height: 900,
      },
      {
        src: 'shots/simulink-tool/check.webp',
        alt: '模型方案页下半部分：模块清单表格与右侧仿真配置建议',
        caption:
          '模块清单带证据条数；仿真配置建议（Start/Stop Time、采样时间、求解器）直接从文档里解析出来',
        width: 1440,
        height: 900,
      },
    ],
  },
  'Prompt-Plugin': {
    slug: 'prompt-plugin',
    name: 'Prompt Sidebar',
    category: '工程工具',
    featured: true,
    featuredOrder: 3,
    tagline: '浏览器侧边栏里的提示词库：分类、标签、全文检索，支持变量模板与一键注入',
    problem:
      '提示词散落在聊天记录、文档、截图和脑子里，真正要用的时候找不到，或者找到了还要手工改掉占位符再粘贴进输入框。',
    solution: [
      'Chrome Manifest V3 侧边栏，提示词的增删改查、收藏、分类、标签、全文搜索',
      '支持 {{变量}} 形式的模板，把"每次都要改的地方"抽成参数',
      'Markdown 格式导入与导出，提示词库可版本化、可分享',
      'FastAPI + MySQL 账号体系与数据同步；后端不可用时保留本地数据，恢复后自动同步',
    ],
    stack: ['TypeScript', 'Chrome Manifest V3', 'FastAPI', 'MySQL', 'Markdown'],
    result: '离线可用 + 在线同步的双模设计，后端故障不阻断日常使用',
    shots: [
      {
        src: 'shots/prompt-plugin/sidebar.webp',
        alt: 'Prompt Sidebar 侧边栏：22 条提示词按分类与标签展示，带搜索与收藏',
        caption: 'Chrome 侧边栏里的提示词库：分类、标签、全文检索，条目可一键注入当前输入框',
        width: 380,
        height: 900,
      },
      {
        src: 'shots/prompt-plugin/search.webp',
        alt: 'Prompt Sidebar 搜索态：输入关键词后列表从 22 条过滤为 3 条匹配结果',
        caption: '全文检索：输入关键词后即时过滤，计数同步收敛',
        width: 380,
        height: 900,
      },
    ],
  },
  DocParsing: {
    slug: 'doc-parsing',
    name: 'MinerU DocParser',
    category: '工程工具',
    featured: true,
    featuredOrder: 4,
    tagline: '把 PDF / Word / PPT / Excel / 图片统一转成 LLM 能直接吃进 Markdown 与 JSON',
    problem:
      '喂给大模型的文档必须结构干净：公式要是 LaTeX、表格要是 HTML、参考文献要能被识别。人工转格式既慢又容易漏。',
    solution: [
      'FastAPI 作为 MinerU 云端 API 的安全代理，密钥不落在前端',
      '多模型可选：高精度视觉模型与 CPU 友好的 pipeline；可选 OCR、公式识别、表格识别',
      'Markdown 在线预览 + 大纲提取 + 参考文献条目自动识别，公式用 KaTeX 渲染',
      'Word 导出并自动生成真脚注：支持 [N]、区间 [N-M]、并列 [N,M] 与 APA 作者-年份风格；未被正文引用的参考文献自动生成提示型脚注',
    ],
    stack: ['FastAPI', 'React', 'TypeScript', 'Vite', 'Tailwind', 'React Query', 'MinerU API', 'KaTeX'],
    result: '公式保留 LaTeX 原文不转 OMML，便于用户自行粘贴进 MathType；批量单文件均支持，五段进度可视化',
    shots: [
      {
        src: 'shots/doc-parsing/upload.webp',
        alt: 'MinerU DocParser 的上传与解析选项界面：拖拽上传区、模型版本 vlm / pipeline 选择与 OCR、公式识别、表格识别开关',
        caption:
          '上传即解析：支持单文件与批量（最多 10 个），模型版本可选 vlm / pipeline，OCR、公式识别、表格识别逐项开关',
        width: 1440,
        height: 900,
      },
    ],
  },
  'core-journal': {
    slug: 'core-journal',
    name: '核心期刊核查',
    category: '学术工具',
    featured: true,
    featuredOrder: 5,
    tagline: '批量核查参考文献是否为核心期刊，内置两份权威名单',
    problem:
      '投稿前要确认参考文献里的期刊级别，逐个去官网查既慢又容易漏；刊名在不同名单里写法还不一样，手工比对不可靠。',
    solution: [
      '内置两份权威名单数据：《北京大学〈中文核心期刊要目总览〉》2023 年版 与《中国科学引文数据库来源期刊列表》2025–2026',
      '刊名归一化后再匹配，清洗规则集中在 matcher 模块，避免名单写法差异导致漏判',
      '引用文献批量核查接口，一次提交返回全部结果',
      '带登录、改密与期刊名单管理；前端 Vue 3 + Tailwind，后端 Flask + SQLAlchemy + SQLite',
    ],
    stack: ['Flask', 'flask-restful', 'SQLAlchemy', 'SQLite', 'Vue 3', 'TypeScript', 'Tailwind'],
    result: '已带 deployment 目录部署上线；名单可从 xlsx 提取为静态资源，前端直接加载',
    shots: [
      {
        src: 'shots/core-journal/main.webp',
        alt: '核心期刊检测界面：左侧粘贴文献，右侧给出文献类型、核心状态与信息缺失三类统计',
        caption: '批量核查参考文献：左侧贴文献，右侧给出文献类型 / 核心状态 / 信息缺失的分类统计',
        width: 1440,
        height: 900,
      },
      {
        src: 'shots/core-journal/result.webp',
        alt: '核查结果详情：逐条给出识别期刊、是否核心、来源名单与置信度',
        caption: '结果逐条可追溯：识别到的期刊、是否核心、来源名单（CSCS / 北大核心）与置信度',
        width: 1440,
        height: 900,
      },
      {
        src: 'shots/core-journal/manage.webp',
        alt: '核心期刊数据库管理弹窗：刊名、来源类别、是否核心，可编辑与删除',
        caption: '名单本身也在库里：刊名、来源类别、是否核心都能编辑，也能从 xlsx 批量导入',
        width: 1440,
        height: 900,
      },
    ],
  },
  'point_drad': {
    slug: 'point-draw',
    name: 'Point Draw',
    category: '前端工具',
    featured: true,
    featuredOrder: 6,
    tagline: '在坐标系里画多条曲线，合并成一张坐标表并导出 CSV / Excel',
    problem:
      '画曲线数据时，工具要么只支持单条线，要么画完不给数据；多组曲线对比时还得手工抄进表格，抄错一处整份图作废。',
    solution: [
      '多条不同颜色、不同名称的线条管理，便于对比；画布点击加点，拖拽实时改点',
      '自定义 X / Y 轴范围，适配不同量级；只画关键点即可按共享 X 区间等间距批量生成 N 个点',
      '所有线条的 Y 值自动汇总成一张表（序号 | X | y1 | y2 | …）',
      '导出 CSV 与 XLSX；数据存浏览器 localStorage，关掉再开仍在',
    ],
    stack: ['Vue 3', 'Vite', 'Tailwind CSS'],
    result: '纯静态前端，无需后端、数据库与 Docker，已部署为独立工具页并配好 Nginx 路径',
    shots: [
      {
        src: 'shots/point-draw/chart.webp',
        alt: 'Point Draw 的坐标画布：三条不同颜色的曲线、左上角坐标轴范围设置与右侧线条管理',
        caption: '画布上点击加点，按共享 X 区间批量生成连续点；多色曲线并排对比',
        width: 1440,
        height: 900,
      },
      {
        src: 'shots/point-draw/table.webp',
        alt: '所有线条坐标点的合并坐标表：序号、X 与各线条的 Y 值',
        caption: '所有线条自动汇总成一张表（序号 | X | 各线条 Y），可直接导出 CSV / XLSX',
        width: 1440,
        height: 900,
      },
    ],
  },
  skills: {
    slug: 'agent-skills',
    name: 'AI Agent Skills 合集',
    category: 'AI Agent',
    featured: true,
    featuredOrder: 7,
    tagline: '把本机 8 个 Agent 的技能库整理成可检索的索引，每个技能一份说明',
    problem:
      '技能装得越多越难找：不同 Agent 各有一套目录，命名与用途不统一，缺一个技能只能全盘翻文件夹。',
    solution: [
      '按 Agent 归类整理，每个集合内为每个技能生成一份 README 索引（技能名 + 来自 SKILL.md frontmatter 的简介）',
      '目录表同时记录每个集合在本机的原始位置，便于回溯与迁移',
      '统计口径写在 README 首屏：集合数、技能数一眼可查',
    ],
    stack: ['Python', 'SKILL.md frontmatter 解析', 'Markdown 索引'],
    result: '18 个技能集合、1003 个技能被整理成可检索索引',
  },
  'ai-learning-playbook': {
    slug: 'ai-learning-playbook',
    name: 'AI 学习法 Playbook',
    category: 'AI Agent',
    featured: true,
    featuredOrder: 8,
    tagline: '用 AI 助手学会一门新技能的 7 个方法，做成了可点可练的单文件网页',
    problem:
      '学新东西最常见的失败不是不努力，而是基础没连起来就去看高级教程，最后每个词都眼熟、动手却接不上。',
    solution: [
      '7 个方法组成一条完整流水线：搭学习阶梯 → 筛资源 → 找最值得先学的 20% → 按计划执行 → 让 AI 盯进度 → 自我复述 → 间隔重复',
      '每个方法配可直接复制的提示词模板，并说明这一步在解决什么',
      '单文件网页、零依赖：学习阶梯 L1–L5 自评、提示词一键复制、自测题即时判分、打卡进度存本地、7 张速查翻卡',
    ],
    stack: ['原生 HTML / CSS / JavaScript', 'localStorage', '单文件部署'],
    result: '已上线独立站点，README 首图即交互式页面预览',
    shots: [
      {
        src: 'shots/ai-learning-playbook/main.webp',
        alt: 'AI 学习法交互式手册首屏：学习阶梯 L1–L5 自评与 7 个方法入口',
        caption: '已上线的单文件网页：阶梯自评、提示词一键复制、自测题即时判分、打卡进度存本机',
        width: 1440,
        height: 900,
      },
    ],
  },
  /** 本站自身的仓库，不在页面上出现 */
  portfolio: {
    hidden: true,
  },
}

/** 归档区其余公开仓库的一句话（README 为空或仅为脚手架，按真实目录结构撰写） */
export const archiveTaglines: Record<string, string> = {
  'Questionnaire-Generator': 'Vue 3 + Element Plus 问卷结果生成器，直接读写 Excel 并渲染统计结果',
  'Medical-Q-A': '医疗问答 RAG Agent：向量检索 + 知识库工具 + 智能体服务分层实现',
  knowledge: 'Knowledge OS 智能知识库系统：RAG + 知识图谱 + 智能问答的一体化底座',
  knowledge_sharing: '四张单文件网页讲清 RAG、Simulink、两方演化博弈与卷积神经网络',
  'RAG_shop': '电商客服系统代码备份，含检索与问答链路',
  Cloud_model: '用 Streamlit 实现的云模型交互应用',
  SIMS: '学生信息管理系统，PyInstaller 打包为单文件可执行程序',
  Scrapy: 'Scrapy 爬虫工程目录',
  reAHP: '层次分析法（AHP）权重反推工具，前后端分离',
  'wechat-multiopen': 'Windows 微信多开工具，WPF 图形界面 + CLI 双入口',
  ClawCNKI: '知网摘要爬虫：高级检索、验证码自动识别、断点续传与失败补抓',
  netshop: '网商店铺前端页面',
  'Scammer-s-Tavern': '原生 HTML/CSS/JS 单文件浏览器游戏，含五种骗术玩法与 AI 对手',
  'Solomon_dataset': 'Solomon 车辆路径问题（VRPTW）基准算例数据集',
  'VRPTW-ALNS_solomon_dataset': '带时间窗车辆路径问题的大邻域搜索（ALNS）实现与 Solomon 算例',
}

/** 私有 showcase 项目：不在 GitHub 公开列表中，完全由本文件定义，不带 repo 字段 */
export const standalone: Project[] = [
  {
    slug: 'invoice-ocr',
    name: '发票 OCR',
    tier: 'private-showcase',
    category: '工程工具',
    tagline: '发票识别与查验，同一套能力交付成服务、网页与桌面应用三种形态',
    featured: false,
    problem:
      '发票信息录入是财务流程里最机械的一段：拍照、识别、核对、录入，重复劳动多且错一处就要返工。',
    solution: [
      'Python 后端完成图像处理、版面解析与字段抽取，前端负责交互与结果校对',
      '同一套识别能力打包为桌面 exe，不装 Python 也能在客户机直接跑',
      '完整架构图与字段契约文档，交付即可交接',
    ],
    stack: ['Python', 'OpenCV 图像处理', 'OCR 识别', '桌面打包'],
    result: '三形态交付：后端服务、网页端、桌面端',
    privateNote: '私有项目 · 可私下演示',
    shots: [
      {
        src: 'shots/invoice-ocr/architecture.webp',
        alt: '发票 OCR 系统架构图',
        caption: '后端服务、图像管线与前端校对三层结构',
        width: 1280,
        height: 825,
      },
    ],
  },
  {
    slug: 'excel-draw-plugin',
    name: 'Excel 绘图插件',
    tier: 'private-showcase',
    category: '工程工具',
    tagline: '在 Excel 里直接画业务图表，装成插件即可用，不需要离开表格',
    featured: false,
    problem:
      '做报表的人要在 Excel 里出图，只能把数据导出去用别的工具画，再贴回来，图和数据一分开就再也对不上。',
    solution: [
      '以 xlam 插件形态嵌入 Excel，本地加载，不依赖外部服务',
      '直接在表格数据上绘制图表，数据改了图跟着改',
      '构建产出明确的安装包路径，用户不需要开发环境',
    ],
    stack: ['Excel xlam 插件', 'TypeScript / npm 构建链'],
    result: '构建产出可安装插件包（dist/QuestionPieChartAddin_v1.xlam）',
    privateNote: '私有项目 · 可私下演示',
  },
  {
    slug: 'lesson-plan-assistant',
    name: '教案助手',
    tier: 'private-showcase',
    category: '学术工具',
    tagline: '面向一线教师的教案生成工具，从教学目标到课堂活动一次成稿',
    featured: false,
    problem:
      '写教案是教师每周都要重复的固定劳动：目标重写、活动重排、学情重填，而真正需要教师投入的教学设计反而被挤掉。',
    solution: [
      '以教学目标为输入，生成课时安排、教学重难点、课堂活动与配套练习',
      '生成结果保留可编辑草稿，教师改完再定稿，而不是直接给一份不可动的成品',
      '前后端分离，生成过程与历史版本可追溯',
    ],
    stack: ['FastAPI', 'Vue 3', 'Vite'],
    result: '把重复劳动交给机器，把教学判断留给老师',
    privateNote: '私有项目 · 可私下演示',
  },
  {
    slug: 'simulink-workbench',
    name: '控制模型工作台（本地原型）',
    tier: 'private-showcase',
    category: '工程工具',
    tagline: '用工作台原型或中文描述直接搭 Simulink 模型——本地原型，未开源',
    featured: false,
    problem:
      'Simulink 建模门槛高，工程师的经验沉淀在「怎么搭」而不是「画什么」里，新人拿到需求只能从空白模型开始试错。',
    solution: [
      '输入传递函数或中文描述，检索并编辑候选模型，实时预览模型框图与参数',
      '生成 SVG 巡线图与 MATLAB 脚本，模型结构通过固定映射生成 Simulink 原生块',
      '浏览器与服务端都不执行 MATLAB，建模过程没有执行风险',
      '工作区、模型历史与模块图册全部留在本机浏览器，模型可复用到新项目',
    ],
    stack: ['Node.js 22', 'Ajv / JSON Schema 校验', 'SVG 连线图生成', 'MATLAB 脚本生成'],
    result: '本机运行的工作台原型（单机本地服务），尚未开源，也未开放试用',
    privateNote: '私有项目 · 可私下演示',
    shots: [
      {
        src: 'shots/simulink-workbench/work.webp',
        alt: '控制模型工作台的建模界面：左侧导航，中间模型框图，右侧参数与连线编辑',
        caption:
          '工作台：左侧导航，中间模型框图，右侧参数与连线编辑。本机原型，应用内显示为「仿真助手」。',
        width: 1280,
        height: 889,
      },
      {
        src: 'shots/simulink-workbench/ai.webp',
        alt: 'AI 配置页：服务商、模型名称与 API Key 按账户保存',
        caption: 'AI 服务商、模型名称与 API Key 按账户保存，保存后不再明文显示',
        width: 1440,
        height: 1000,
      },
      {
        src: 'shots/simulink-workbench/library-mobile.webp',
        alt: '模块图册：常用 Simulink 模块与用法说明，可直接加入当前模型',
        caption: '列出常用 Simulink 模块与用法说明，可直接加入当前模型',
        width: 390,
        height: 844,
      },
    ],
  },
]

/** 合并入口：人工层覆盖生成层 */
export function buildProjects(generated: RepoMeta[]): Project[] {
  return mergeProjects(generated, overrides, standalone, archiveTaglines)
}
