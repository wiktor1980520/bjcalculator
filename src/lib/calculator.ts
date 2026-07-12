/**
 * 报价计算引擎
 *
 * 计算规则：
 * 1. 应交税费 = (开票金额 - 采购金额) × 应交税率   （基于增值部分）
 * 2. 业务管理费 = 开票金额 × 业务管理费率            （基于开票金额）
 * 3. 利润金额 = 开票金额 - 采购金额                  （毛利）
 * 4. 企业所得税 = max(0, 利润金额 - 应交税费 - 业务管理费) × 企业所得税率
 * 5. 提现手续费基数 = 利润金额 - 应交税费 - 企业所得税 - 业务管理费
 * 6. 提现手续费 = max(0, 提现手续费基数) × 提现手续费率
 * 7. 净收益 = 提现手续费基数 - 提现手续费
 *
 * 默认费率可通过环境变量配置（Cloudflare Pages 环境变量）：
 * - VITE_MANAGEMENT_FEE_RATE  业务管理费率（小数，如 0.05 表示 5%）
 * - VITE_INCOME_TAX_RATE      企业所得税率（小数，如 0.05 表示 5%）
 * - VITE_WITHDRAWAL_FEE_RATE  提现手续费率（小数，如 0.0003 表示 0.03%）
 * - VITE_TAX_RATE             应交税率（小数，如 0.06 表示 6%）
 */

export interface CalculatorInput {
  /** 开票金额 */
  invoiceAmount: number;
  /** 采购金额 */
  purchaseAmount: number;
  /** 应交税率（小数，如 0.06 表示 6%） */
  taxRate: number;
  /** 业务管理费率（小数，如 0.05 表示 5%） */
  managementFeeRate: number;
  /** 企业所得税率（小数，如 0.05 表示 5%） */
  incomeTaxRate: number;
  /** 提现手续费率（小数，如 0.0003 表示 0.03%） */
  withdrawalFeeRate: number;
}

export interface CalculatorResult {
  /** 应交税费 */
  taxAmount: number;
  /** 业务管理费 */
  managementFee: number;
  /** 利润金额（毛利） */
  profitAmount: number;
  /** 企业所得税 */
  incomeTax: number;
  /** 提现手续费基数 */
  withdrawalBase: number;
  /** 提现手续费 */
  withdrawalFee: number;
  /** 净收益 */
  netIncome: number;
}

/**
 * 从环境变量安全地读取费率，读取失败则使用回退默认值
 */
function readRateFromEnv(key: string, fallback: number): number {
  const raw = import.meta.env[key];
  if (raw === undefined || raw === "") return fallback;
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

/** 硬编码兜底默认值 */
const FALLBACK_RATES = {
  taxRate: 0.06,
  managementFeeRate: 0.05,
  incomeTaxRate: 0.05,
  withdrawalFeeRate: 0.0003,
} as const;

/** 默认费率（优先读取环境变量） */
export const DEFAULT_RATES = {
  taxRate: readRateFromEnv("VITE_TAX_RATE", FALLBACK_RATES.taxRate),
  managementFeeRate: readRateFromEnv("VITE_MANAGEMENT_FEE_RATE", FALLBACK_RATES.managementFeeRate),
  incomeTaxRate: readRateFromEnv("VITE_INCOME_TAX_RATE", FALLBACK_RATES.incomeTaxRate),
  withdrawalFeeRate: readRateFromEnv("VITE_WITHDRAWAL_FEE_RATE", FALLBACK_RATES.withdrawalFeeRate),
} as const;

/** 默认输入 */
export const DEFAULT_INPUT: CalculatorInput = {
  invoiceAmount: 100000,
  purchaseAmount: 60000,
  ...DEFAULT_RATES,
};

const max0 = (n: number) => Math.max(0, n);

/**
 * 根据输入计算报价结果
 */
export function calculate(input: CalculatorInput): CalculatorResult {
  const { invoiceAmount, purchaseAmount, taxRate, managementFeeRate, incomeTaxRate, withdrawalFeeRate } = input;

  const profitAmount = invoiceAmount - purchaseAmount;
  const taxAmount = max0(profitAmount) * taxRate;
  const managementFee = invoiceAmount * managementFeeRate;
  const incomeTax = max0(profitAmount - taxAmount - managementFee) * incomeTaxRate;
  const withdrawalBase = profitAmount - taxAmount - incomeTax - managementFee;
  const withdrawalFee = max0(withdrawalBase) * withdrawalFeeRate;
  const netIncome = withdrawalBase - withdrawalFee;

  return {
    taxAmount,
    managementFee,
    profitAmount,
    incomeTax,
    withdrawalBase,
    withdrawalFee,
    netIncome,
  };
}
