import { SopDocument } from '../../../pages/sop/types';
import { HR_SOPS } from './hr-sops';
import { FINANCE_LEGAL_SOPS } from './finance-legal-sops';
import { IT_GA_AUDIT_SOPS } from './it-ga-audit-sops';
import { OPS_SUPPLY_SALES_SOPS } from './ops-supply-sales-sops';

export const STANDARD_SOP_DATA: SopDocument[] = [
  ...HR_SOPS,
  ...FINANCE_LEGAL_SOPS,
  ...IT_GA_AUDIT_SOPS,
  ...OPS_SUPPLY_SALES_SOPS,
];
