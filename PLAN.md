# Astrologer - AI 占卜平台实现方案

## Context
用户希望构建一个AI占卜平台，核心功能：周易大衍筮法（50根木棍卜卦） + 黄历日期查询。需要AI分析卦象、记录历史、美观的前端展示。技术栈 Python + React，uv 管理，参考 D:\Pycode\LingGuang 的项目结构。

## 技术选型

| 层 | 技术 | 理由 |
|---|------|------|
| 后端框架 | FastAPI + uvicorn | 参考项目一致，异步支持好 |
| 包管理 | uv (pyproject.toml + uv.lock) | 用户要求 |
| 数据库 | SQLite (开发) / MySQL (生产) + SQLAlchemy | SQLAlchemy 抽象方言差异，改连接串即可切换 |
| AI | OpenAI 兼容接口（ChatOpenAI） | 灵活，支持多种 LLM |
| 黄历 | `lunardate` + `lunarcalendar` Python 库 | 免费、无调用限制、离线可用 |
| 前端 | Vite + React 19 + TypeScript + Tailwind CSS | 参考项目一致 |
| Python | >=3.10 | 兼容性好 |

## 项目结构

```
astrologer/
├── main.py                    # FastAPI 入口
├── setting.py                 # 环境配置
├── pyproject.toml             # uv 项目定义
├── uv.lock                    # 依赖锁
├── .python-version            # "3.11"
├── .env.dev                   # 开发环境变量
├── .env.example               # 配置模板
├── app/
│   ├── __init__.py
│   ├── core/
│   │   ├── __init__.py
│   │   ├── exceptions.py      # 自定义异常
│   │   ├── handlers.py        # 异常处理器注册
│   │   ├── response.py        # 统一 JSON 响应
│   │   ├── sse.py             # SSE 流式输出
│   │   ├── llm.py             # LLM 客户端
│   │   └── hexagram_data.py   # 64卦数据（卦名、卦辞、爻辞）
│   ├── db/
│   │   ├── __init__.py
│   │   └── base.py            # DB引擎 + 通用CRUD
│   ├── models/
│   │   ├── __init__.py
│   │   ├── entity/
│   │   │   └── divination.py  # ORM: DivinationRecord
│   │   ├── request/
│   │   │   ├── divination.py  # 卜卦请求
│   │   │   └── huangli.py     # 黄历请求
│   │   └── response/
│   │       ├── divination.py  # 卜卦响应
│   │       └── huangli.py     # 黄历响应
│   ├── service/
│   │   ├── divination.py      # 大衍筮法核心算法
│   │   ├── huangli.py         # 黄历查询
│   │   └── analysis.py        # AI 解卦
│   └── api/
│       ├── divination.py      # 卜卦 API 路由
│       └── huangli.py         # 黄历 API 路由
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── index.css
│       ├── types/index.ts
│       ├── services/api.ts
│       ├── components/
│       │   ├── Divination.tsx       # 卜卦主组件（含动画）
│       │   ├── HexagramDisplay.tsx  # 卦象展示
│       │   ├── HuangLi.tsx          # 黄历查询
│       │   └── HistoryList.tsx      # 历史记录
│       └── hooks/
│           └── useSSE.ts
└── tests/
    └── test_divination.py
```

## 大衍筮法核心算法设计

### 算法流程
```
18变 → 6爻 → 本卦 + 变卦
```

### 单爻生成 (三变成一爻)
```python
def generate_one_line() -> int:
    stalks = 49  # 大衍之数五十，其用四十有九
    
    # 三变
    for change in range(3):
        # 分二：随机分成两堆
        left, right = split_randomly(stalks)
        # 挂一：从右堆取1根
        right -= 1
        # 揲四：左右分别模4（整除取4）
        left_remainder = left % 4 or 4
        right_remainder = right % 4 or 4
        # 归奇：余数之和
        total_remainder = left_remainder + right_remainder + 1
        stalks -= total_remainder
    
    # 三变后剩余: 24/28/32/36，除以4得: 6/7/8/9
    return stalks // 4  # 6=老阴, 7=少阳, 8=少阴, 9=老阳
```

### 解卦规则
- 0个变爻 → 本卦卦辞
- 1个变爻 → 该变爻爻辞
- 2个变爻 → 两爻爻辞（上爻为重）
- 3个变爻 → 综合本卦变卦卦辞
- 4个变爻 → 变卦不变爻爻辞（下爻为重）
- 5个变爻 → 变卦唯一不变爻爻辞
- 6个全变 → 用九/用六（乾坤）或变卦卦辞

### 64卦数据
需要预置64卦的：卦名、卦象符号、卦辞、彖辞、大象、爻辞（6条）、变卦方向

## API 设计

### 卜卦相关
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/divination/cast` | 执行卜卦（随机模拟18变） |
| POST | `/api/divination/cast/stream` | 流式卜卦（SSE逐步展示每爻） |
| GET | `/api/divination/{id}` | 获取单次卜卦记录 |
| GET | `/api/divination/history` | 获取历史记录列表（分页） |
| POST | `/api/divination/{id}/analyze` | AI 重新分析（或SSE流式） |

### 黄历相关
| GET | `/api/huangli?date=2026-05-09` | 查询指定日期黄历 |
| GET | `/api/huangli/today` | 查询今日黄历 |

### 健康检查
| GET | `/health` | 服务健康检查 |

## 响应格式（统一）
```json
{
  "code": 0,
  "message": "success",
  "data": { ... }
}
```

## 数据模型

### DivinationRecord (数据库表)
- id: UUID
- question: 用户问题
- lines: [6,7,8,9,8,7] (六爻原始数值)
- original_hexagram_id: 本卦ID
- changed_hexagram_id: 变卦ID (nullable)
- changing_lines: [0, 3] (变爻位置列表)
- ai_analysis: AI分析文本
- created_at: 时间戳

### 64卦数据 (静态 JSON/Python dict)
- id, name, symbol, gua_ci (卦辞), tuan_ci (彖辞), yao_ci[6] (爻辞)

## 前端页面设计

### 主界面 - 卜卦 Tab
1. 虚拟蓍草动画区：50根木棍的视觉呈现，分步动画
2. 操作区：输入问题 → 点击起卦 → 逐步展示18变过程
3. 卦象展示：本卦 + 变卦（如果存在），爻位变化高亮
4. AI 解卦区：流式展示 AI 分析结果

### 黄历 Tab
1. 日期选择器
2. 黄历信息展示：农历日期、干支、宜忌、冲煞、吉神、星宿等
3. 当日 Tips

### UI 风格
- 中国风深色主题（参考 LingGuang 的玻璃态面板）
- 八卦/太极元素点缀
- 木纹/纸张纹理背景
- 移动端适配

## 分层架构说明

```
请求 → API层(路由/参数校验) → Service层(业务逻辑) → Core层(基础设施)
                                   ↕
                              DB层(数据访问)
```

- **API层** (`app/api/`): 薄层，仅负责参数解析、调用 service、返回统一响应
- **Service层** (`app/service/`): 核心业务逻辑，所有算法和规则在此实现
- **Core层** (`app/core/`): 基础设施（LLM、异常处理、响应格式、SSE）
- **DB层** (`app/db/`): 数据库引擎和通用 CRUD 抽象
- **Models层** (`app/models/`): 数据定义（ORM实体、请求/响应 Schema）

## 数据库迁移策略

SQLAlchemy 通过方言抽象屏蔽数据库差异：
- **开发环境**: SQLite，零配置，文件存储（`sqlite:///./astrologer.db`）
- **生产环境**: 只需修改 `.env` 中 `DB_URL` 为 MySQL 连接串即可切换
  ```
  mysql+pymysql://user:pass@host:3306/astrologer
  ```
- **Schema 迁移**: 后续可使用 Alembic 管理 DDL 变更，初期直接建表即可

## 实现步骤（分阶段）

### 阶段1：项目脚手架搭建
1. 初始化 uv 项目 (pyproject.toml)
2. 创建目录结构
3. 编写 setting.py、.env.dev、.env.example
4. 编写 main.py (FastAPI 骨架)
5. 编写 app/core/ 基础模块 (response, exceptions, handlers)
6. 初始化前端 Vite 项目

### 阶段2：核心算法 + 数据
1. 编写 64卦完整数据
2. 实现大衍筮法算法
3. 实现黄历服务（用 lunarcalendar 库）
4. 编写 API 路由

### 阶段3：AI 集成
1. 编写 LLM 客户端
2. 实现卜卦结果 Prompt 模板
3. 实现流式 AI 分析

### 阶段4：数据库 + 历史记录
1. 设置 SQLAlchemy + SQLite
2. 创建 DivinationRecord 模型
3. 实现 CRUD API

### 阶段5：前端开发
1. 卜卦页面（含木棍动画）
2. 卦象展示组件
3. 黄历页面
4. 历史记录列表
5. 流式 AI 分析展示

## 验证方式
1. 后端：启动 uvicorn，用 curl/Postman 测试 API
2. 前端：启动 Vite dev server，在浏览器完成完整卜卦流程
3. 单元测试：验证大衍筮法算法正确性（三变余数规律、爻值只可能是6/7/8/9）
4. 端到端：选择日期查黄历 → 输入问题起卦 → 查看卦象 → 查看AI分析 → 查看历史记录
