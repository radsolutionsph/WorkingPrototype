const COMPANY_KEY = 'wp_company_info';

export type CompanyInfo = {
  name: string; address: string; phone: string;
  email: string; tax_id: string; website: string;
};

const DEFAULTS: CompanyInfo = {
  name: 'WorkingPrototype Inc.',
  address: '42 Commerce Blvd, Makati City',
  phone: '+63-2-8555-0100',
  email: 'admin@workingprototype.com',
  tax_id: 'TIN-000-000-000',
  website: 'www.workingprototype.com',
};

export function loadCompany(): CompanyInfo {
  try {
    const raw = localStorage.getItem(COMPANY_KEY);
    if (!raw) return DEFAULTS;
    return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    return DEFAULTS;
  }
}

export function saveCompany(info: CompanyInfo) {
  localStorage.setItem(COMPANY_KEY, JSON.stringify(info));
}
