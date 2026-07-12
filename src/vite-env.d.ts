/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 应交税率（小数，如 0.06 表示 6%），可选，默认 0.06 */
  readonly VITE_TAX_RATE?: string;
  /** 业务管理费率（小数，如 0.05 表示 5%），可选，默认 0.05 */
  readonly VITE_MANAGEMENT_FEE_RATE?: string;
  /** 企业所得税率（小数，如 0.05 表示 5%），可选，默认 0.05 */
  readonly VITE_INCOME_TAX_RATE?: string;
  /** 提现手续费率（小数，如 0.0003 表示 0.03%），可选，默认 0.0003 */
  readonly VITE_WITHDRAWAL_FEE_RATE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
