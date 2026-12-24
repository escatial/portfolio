export const hero = {
  name: 'escatial',
  role: 'AI 应用工程师 / 全栈开发',
  headline: '把专业场景里只能靠手工和经验解决的问题，做成同行能直接上手用的系统。',
  intro:
    '从学术写作、仿真建模、文档解析到可安装的桌面与 Excel 插件——每个项目都从一个真实的痛点出发，交付成能跑、能部署、能被使用的产物。',
  primaryCta: { label: '看精选项目', href: '#featured' },
  secondaryCta: { label: '联系我', href: '#contact' },
  stack: [
    'Python', 'FastAPI', 'Vue 3', 'React', 'TypeScript', 'Node.js',
    'Flask', 'SQLAlchemy', 'SQLite', 'MySQL', 'Tailwind CSS', 'Chrome MV3',
  ],
}

export const capabilities = {
  lead: '四条主线，都是同一件事的不同切面：把行业里隐性的经验，做成显性的、可复用的工具。',
  items: [
    {
      title: 'AI 应用与流式架构',
      body: '把大模型接进真实业务链路：事件驱动的流式生成、可续传的事件流、结构化输出校验与质量门禁。',
      tags: ['LLM 集成', 'SSE 流式', 'Schema 校验', 'QA 门禁'],
    },
    {
      title: '全栈与前后端',
      body: '从 FastAPI / Flask 到 Vue 3 / React 的完整交付：接口设计、状态管理、表格与图表交互一次做齐。',
      tags: ['FastAPI', 'Flask', 'Vue 3', 'React', 'TypeScript'],
    },
    {
      title: '浏览器扩展与桌面端',
      body: '把能力送到用户手边：Chrome 扩展、Excel 插件、PyInstaller 桌面程序，全部打包成可安装产物。',
      tags: ['Chrome MV3', 'Excel xlam', 'PyInstaller', 'WPF'],
    },
    {
      title: '数据管道与检索',
      body: '数据采集、清洗、检索与呈现：知网爬虫、断点续传、向量检索、RAG 问答与统计可视化。',
      tags: ['爬虫', 'RAG', '向量检索', 'XLSX 读写'],
    },
  ],
}

export const learning = {
  lead: '作品之外是持续投入：把学习拆成可验收的阶段，并且每一阶段都产出可展示的成果。',
  items: [
    {
      title: '12 周商业数据分析路线',
      body: 'Excel → 指标体系 → SQL → BI → Python → 统计推断 → 作品集。顺序不是偏好而是依赖，每一阶段必须产出可展示成果再进入下一阶段。',
    },
    {
      title: '先核实环境，再定路线',
      body: '动手前先盘清本机已装的工具链与已有数据资产，确认工具不是瓶颈之后才排计划，避免把时间花在重复安装上。',
    },
    {
      title: '实测替代检索片段',
      body: '学习资源清单里的每一条外链都逐个实测可达性，失效的标注失效、迁移的给出新地址，而不是照抄检索结果。',
    },
    {
      title: 'AI 学习法流水线',
      body: '搭学习阶梯、筛资源、找出最值得先学的 20%、让 AI 盯进度——把这套方法本身做成了可点可练的网页。',
    },
  ],
}

export const contact = {
  lead: '如果你有一个具体的问题需要被解决——数据要整理、流程要自动化、文档要能喂给模型——欢迎直接聊。',
  items: [
    { label: 'GitHub', value: 'github.com/escatial', href: 'https://github.com/escatial' },
    { label: '邮箱', value: 'an2941440346@163.com', href: 'mailto:an2941440346@163.com' },
  ],
}
