## 1. 架构设计

纯前端静态应用，无需后端服务。计算逻辑全部在浏览器执行，部署于 Cloudflare Pages 边缘网络。

```mermaid
flowchart TD
    subgraph "前端层 Cloudflare Pages"
        UI["React 单页应用"] --> CALC["计算引擎 useCalculator"]
        UI --> STORE["本地存储 localStorage"]
        UI --> CHART["资金流向图 SVG"]
        CALC --> FORMAT["金额格式化工具"]
    end
    subgraph "构建与部署"
        VITE["Vite 构建"] --> PAGES["Cloudflare Pages 静态托管"]
    end
    VITE --> UI
```

## 2. 技术栈说明

- **前端框架**：React 18 + TypeScript
- **构建工具**：Vite 5
- **样式方案**：TailwindCSS 3（原子化 CSS，零运行时）
- **图表**：纯 SVG 手绘瀑布图（轻量，无需图表库依赖）
- **字体**：Google Fonts 引入 Fraunces、Hanken Grotesk、IBM Plex Mono
- **部署**：Cloudflare Pages，构建命令 `npm run build`，输出目录 `dist`
- **无后端**：所有计算在客户端完成，无 API 调用

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/` | 计算器主页（唯一页面，单页应用） |

## 4. 核心模块设计

### 4.1 计算引擎 (`src/lib/calculator.ts`)

```typescript
interface CalculatorInput {
  invoiceAmount: number;      // 开票金额
  purchaseAmount: number;     // 采购金额
  taxRate: number;            // 应交税率 (默认 0.06)
  managementFeeRate: number;  // 业务管理费率 (默认 0.05)
  incomeTaxRate: number;      // 企业所得税率 (默认 0.05)
  withdrawalFeeRate: number;  // 提现手续费率 (默认 0.0003)
}

interface CalculatorResult {
  taxAmount: number;          // 应交税费
  managementFee: number;      // 业务管理费
  profitAmount: number;       // 利润金额
  incomeTax: number;          // 企业所得税
  withdrawalBase: number;     // 提现手续费基数
  withdrawalFee: number;      // 提现手续费
  netIncome: number;          // 净收益
}

function calculate(input: CalculatorInput): CalculatorResult
```

计算逻辑：
1. `taxAmount = max(0, (invoiceAmount - purchaseAmount)) * taxRate`
2. `managementFee = invoiceAmount * managementFeeRate`
3. `profitAmount = invoiceAmount - purchaseAmount`
4. `incomeTax = max(0, profitAmount - taxAmount - managementFee) * incomeTaxRate`
5. `withdrawalBase = profitAmount - taxAmount - incomeTax - managementFee`
6. `withdrawalFee = max(0, withdrawalBase) * withdrawalFeeRate`
7. `netIncome = withdrawalBase - withdrawalFee`

### 4.2 状态管理

使用 React `useState` + 自定义 Hook `useCalculator`，无需全局状态库：
- 输入状态：6 个数值字段
- 计算结果：通过 `useMemo` 从输入派生
- 历史记录：`localStorage` 持久化，自定义 Hook `useHistory`

### 4.3 组件结构

```
src/
├── components/
│   ├── AmountInput.tsx       # 金额输入框（千分位格式化）
│   ├── RateInput.tsx          # 费率输入框（带 % 后缀）
│   ├── ResultRow.tsx          # 结果展示行
│   ├── WaterfallChart.tsx     # 资金流向瀑布图（SVG）
│   ├── HistoryList.tsx        # 历史记录列表
│   └── CopyButton.tsx         # 复制明细按钮
├── lib/
│   ├── calculator.ts          # 计算引擎
│   ├── format.ts              # 金额/百分比格式化
│   └── storage.ts             # localStorage 封装
├── hooks/
│   ├── useCalculator.ts       # 计算器状态 Hook
│   └── useHistory.ts          # 历史记录 Hook
├── App.tsx                    # 主页面布局
├── main.tsx                   # 入口
└── index.css                  # Tailwind + 全局样式
```

## 5. 部署配置

### 5.1 Cloudflare Pages 配置

- **构建命令**：`npm run build`
- **构建输出目录**：`dist`
- **环境变量**：无
- **Node 版本**：18+

### 5.2 项目配置文件

- `package.json`：依赖 react、react-dom、typescript、vite、tailwindcss、autoprefixer、postcss
- `vite.config.ts`：React 插件，base 路径配置
- `tailwind.config.js`：自定义颜色、字体族配置
- `wrangler.toml`（可选）：Cloudflare Pages 项目配置

### 5.3 字体加载

通过 `index.html` 的 `<link>` 引入 Google Fonts：
- Fraunces (400, 600, 900 + italic)
- Hanken Grotesk (400, 500, 700)
- IBM Plex Mono (400, 500, 600)

## 6. 性能考量

- 首屏加载 < 100KB（gzip），无图表库依赖
- 计算使用 `useMemo` 缓存，避免重复计算
- SVG 瀑布图轻量渲染，无 Canvas/WebGL 开销
- localStorage 异步读写，不阻塞计算
- 字体使用 `font-display: swap` 避免 FOIT
