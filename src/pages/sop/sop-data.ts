import { SopDocument } from './types';
import { HR_SOPS } from './data/hr-sops';
import { FINANCE_LEGAL_SOPS } from './data/finance-legal-sops';
import { IT_GA_AUDIT_SOPS } from './data/it-ga-audit-sops';
import { OPS_SUPPLY_SALES_SOPS } from './data/ops-supply-sales-sops';

export const STANDARD_SOP_DATA: SopDocument[] = [
  ...HR_SOPS,
  ...FINANCE_LEGAL_SOPS,
  ...IT_GA_AUDIT_SOPS,
  ...OPS_SUPPLY_SALES_SOPS,
];
