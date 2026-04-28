import { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { storeApi } from '../api/client';
import { useT } from '../theme';
import { Btn, Input, SearchBar, TableWrap, THead, TH, TR, TD, Empty, ICONS, Ico, SectionTitle, ConfirmModal } from '../components/ui';
import { loadCompany } from '../companyStore';
import { TaxGroupsPage, FuelGradesPage, DepartmentsPage, FamilyClassPage } from './StoreSetup';
import RegistersPage from './Registers';

// ─── Pin store (localStorage persistence) ─────────────────
const PIN_KEY = 'wp_store_hub_pins';
const DEFAULT_PINS = ['End of day', 'Update register', 'Mark up / down', 'Cashier report'];
const loadPins = (): string[] => {
  try {
    const raw = localStorage.getItem(PIN_KEY);
    return raw ? JSON.parse(raw) : DEFAULT_PINS;
  } catch { return DEFAULT_PINS; }
};
const savePins = (pins: string[]) => localStorage.setItem(PIN_KEY, JSON.stringify(pins));
const PIN_COLORS = ['#1D9E75', '#378ADD', '#BA7517', '#7F77DD', '#D43F8D', '#0F9396', '#A0522D'];
const colorFor = (name: string) => {
  let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) | 0;
  return PIN_COLORS[Math.abs(h) % PIN_COLORS.length];
};

// ─── Case converters (API uses snake_case, component uses camelCase) ─────────
const toSnake = (obj: Record<string, any>): Record<string, any> => {
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj))
    out[k.replace(/([A-Z])/g, m => '_' + m.toLowerCase())] = v;
  return out;
};
const toCamel = (obj: Record<string, any>): Record<string, any> => {
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj))
    out[k.replace(/_([a-z])/g, (_, c) => c.toUpperCase())] = v;
  return out;
};

// ─── Constants ────────────────────────────────────────────
const HANDHELD_COST_OPTIONS = ['Average Cost', 'Last Cost', 'Standard Cost'];
const GROSS_FUEL_OPTIONS    = ['Gross', 'Net'];
const GROSS_NET_OPTIONS     = ['Gross', 'Net'];
const MARKUP_OPTIONS        = ['None', 'All', 'Selected'];
const EOD_ENTRY_OPTIONS     = ['Manual', 'Automatic'];
const SETTLE_OPTIONS        = ['Daily', 'Weekly', 'Monthly'];
const COMM_METHOD_OPTIONS   = ['M', 'P'];
const DEPT_SOURCE_OPTIONS   = ['Department File', 'Category File'];
const DEPT_LEVEL_OPTIONS    = ['Categories', 'Subcategories'];

const blankStore = () => ({
  storeNo: '', description: '', locationName: '', isConsignmentStore: false, isActive: true,
  state: '', region: '', district: '',
  address: '', city: '', stateCode: '', zipCode: '', country: '', phone: '', fax: '', email: '', website: '',
  handheldDeviceCostBasis: '', maximumPluNumber: 0, treat7DigitUpcsAsPlus: false,
  numberOfShiftsInADay: 1, endOfDayCustomer: '', mopForCustomerCharges: '',
  mopForCashTransactions: '', grossFuelSalesMetric: '', lastShiftOpenDate: '',
  lastShiftNumber: 0, customerChargesItem: '', overShortItem: '', fuelDiscountItem: '',
  stateSalesTax: '',
  posRegister1: '', posRegister2: '', reportDepartmentsAt: '',
  allowRegisterMarkUpsDown: '', registerEndOfDayDataEntry: '',
  consEnableCommission: true, consAllowNegativeCommission: false,
  commissionCalculationMethod: 'M', consCentsPerGallonRate: 0,
  settleCommissionPaymentsToDealers: 'Daily', settleFuelPaymentsToDealers: 'Daily',
  processPaymentsToDealersAsCommission: '', processPaymentsToDealersAsFuel: '',
  stopWhenCalculatedTankVarianceIsOutOfTolerance: false,
  calculatedTankVarianceTolerance: 0, atmFundIdealBalance: '',
  noEffectOnDeposit: false, nonLoyaltySponsorRollbackPpg: false,
  loyaltySponsorRollbackPpg: false, reimburseReceiptLevelDiscount: false,
  reimburseLineItemDiscount: false,
});

type TabId = 'details' | 'setup' | 'register' | 'glaccounts' | 'rebates' | 'departments' | 'mop' | 'pumpitems' | 'fueltanks';

const TABS: { id: TabId; label: string }[] = [
  { id: 'details',     label: 'Details' },
  { id: 'setup',       label: 'Setup' },
  { id: 'register',    label: 'Register' },
  { id: 'glaccounts',  label: 'GL Accounts' },
  { id: 'rebates',     label: 'Rebates' },
  { id: 'departments', label: 'Departments' },
  { id: 'mop',         label: 'Methods of Payment' },
  { id: 'pumpitems',   label: 'Pump Items' },
  { id: 'fueltanks',   label: 'Fuel Tanks' },
];

// ─── Grid row types ───────────────────────────────────────
type GlRow    = { description: string; accountId: string; accountDescription: string };
type RebateRow = { department: string; tobacco: boolean };
type DeptRow  = { category: string; subcategory: string; fuel: boolean; register1: string; register2: string };
type MopRow   = { paymentOptionId: string; description: string; item: string; depositable: boolean; networkCardName: string; skipImport: boolean; register1: string; register2: string };
type FleetRow = { fleetCode: string; twoDigitCode: string; description: string; removeFromDeposit: boolean; removeFromDcc: boolean };
type LoyaltyRow = { loyaltyProgram: string; description: string; item: string; fuel: boolean };
type PumpRow  = { itemNo: string; description: string; uom: string; price: string; category: string; taxGroup: string; register1: string; register2: string };
type TankRow  = { tank: string; consumptionSite: string; fuel: string; description: string; register1: string; register2: string };

const blankGl    = (): GlRow     => ({ description: '', accountId: '', accountDescription: '' });
const blankRebate= (): RebateRow => ({ department: '', tobacco: false });
const blankDept  = (): DeptRow   => ({ category: '', subcategory: '', fuel: false, register1: '', register2: '' });
const blankMop   = (): MopRow    => ({ paymentOptionId: '', description: '', item: '', depositable: false, networkCardName: '', skipImport: false, register1: '', register2: '' });
const blankFleet = (): FleetRow  => ({ fleetCode: '', twoDigitCode: '', description: '', removeFromDeposit: false, removeFromDcc: false });
const blankLoyalty=():LoyaltyRow => ({ loyaltyProgram: '', description: '', item: '', fuel: false });
const blankPump  = (): PumpRow   => ({ itemNo: '', description: '', uom: '', price: '', category: '', taxGroup: '', register1: '', register2: '' });
const blankTank  = (): TankRow   => ({ tank: '', consumptionSite: '', fuel: '', description: '', register1: '', register2: '' });

// ─── Field helpers (defined OUTSIDE component to avoid remount on every keystroke) ──

type InputCellProps = React.InputHTMLAttributes<HTMLInputElement> & { w?: number };
function InputCell({ w, style, ...rest }: InputCellProps) {
  const t = useT();
  return (
    <input
      {...rest}
      style={{
        background: t.s2, border: `1px solid ${t.border}`, borderRadius: 5,
        padding: '5px 8px', color: t.text, fontSize: 12, fontFamily: t.font,
        width: w ? w : '100%', boxSizing: 'border-box', outline: 'none',
        ...style,
      }}
    />
  );
}

type SelectCellProps = { value: string; onChange: (v: string) => void; options: string[]; w?: number };
function SelectCell({ value, onChange, options, w }: SelectCellProps) {
  const t = useT();
  return (
    <select value={value} onChange={e => onChange(e.target.value)} style={{
      background: t.s2, border: `1px solid ${t.border}`, borderRadius: 5,
      padding: '5px 8px', color: t.text, fontSize: 12, fontFamily: t.font,
      width: w ?? '100%', outline: 'none', boxSizing: 'border-box',
    }}>
      <option value="">—</option>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

// ─── Grid components (also outside) ──────────────────────

type GridProps<T> = {
  rows: T[];
  onAdd: () => void;
  onRemove: (i: number) => void;
  onChange: (i: number, field: keyof T, value: any) => void;
  columns: { key: keyof T; label: string; type?: 'text' | 'number' | 'check' | 'select'; options?: string[]; w?: number }[];
};
function InlineGrid<T extends object>({ rows, onAdd, onRemove, onChange, columns }: GridProps<T>) {
  const t = useT();
  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
        <Btn small onClick={onAdd}><Ico d={ICONS.plus} size={12} color={t.bg} /> Add</Btn>
        <span style={{ fontSize: 11.5, color: t.text3, alignSelf: 'center' }}>{rows.length} row{rows.length !== 1 ? 's' : ''}</span>
      </div>
      <div style={{ overflowX: 'auto', border: `1px solid ${t.border}`, borderRadius: 8, background: t.s1 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr style={{ background: t.s2, borderBottom: `1px solid ${t.border}` }}>
              <th style={{ width: 36, padding: '8px 6px' }}></th>
              {columns.map(c => (
                <th key={String(c.key)} style={{ padding: '8px 10px', textAlign: 'left', fontWeight: 600, color: t.text2, whiteSpace: 'nowrap' }}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan={columns.length + 1} style={{ padding: '20px', textAlign: 'center', color: t.text3, fontSize: 12 }}>No rows yet. Click Add to begin.</td></tr>
            )}
            {rows.map((row, i) => (
              <tr key={i} style={{ borderBottom: `1px solid ${t.border}` }}>
                <td style={{ padding: '4px 6px', textAlign: 'center' }}>
                  <button onClick={() => onRemove(i)} style={{
                    background: 'none', border: 'none', cursor: 'pointer', color: t.red, lineHeight: 1, padding: 2,
                  }}>✕</button>
                </td>
                {columns.map(c => (
                  <td key={String(c.key)} style={{ padding: '4px 6px' }}>
                    {c.type === 'check' ? (
                      <input type="checkbox" checked={!!row[c.key]} onChange={e => onChange(i, c.key, e.target.checked)}
                        style={{ accentColor: t.amber, width: 14, height: 14 }} />
                    ) : c.type === 'select' ? (
                      <SelectCell value={String(row[c.key] ?? '')} onChange={v => onChange(i, c.key, v)} options={c.options ?? []} w={c.w} />
                    ) : (
                      <InputCell type={c.type === 'number' ? 'number' : 'text'} value={String(row[c.key] ?? '')}
                        onChange={e => onChange(i, c.key, e.target.value)} w={c.w} />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Form field row (outside component!) ─────────────────
type FRowProps = { label: string; labelW?: number; children: React.ReactNode; required?: boolean; error?: string };
function FRow({ label, labelW = 190, children, required, error }: FRowProps) {
  const t = useT();
  return (
    <div style={{ marginBottom: error ? 14 : 8 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
        <label style={{ width: labelW, minWidth: labelW, fontSize: 12.5, color: error ? t.red : t.text2, paddingTop: 7, lineHeight: 1.3, fontWeight: error ? 500 : 400 }}>
          {label}{required && <span style={{ color: t.red }}> *</span>}
        </label>
        <div style={{ flex: 1 }}>
          {children}
          {error && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
              <Ico d={ICONS.alert} size={11} color={t.red} />
              <span style={{ fontSize: 11.5, color: t.red }}>{error}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FCheck({ label, checked, onChange, labelW = 190 }: { label: string; checked: boolean; onChange: (v: boolean) => void; labelW?: number }) {
  const t = useT();
  return (
    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8, gap: 12 }}>
      <div style={{ width: labelW, minWidth: labelW }} />
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 12.5, color: t.text }}>
        <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)}
          style={{ accentColor: t.amber, width: 14, height: 14, cursor: 'pointer' }} />
        {label}
      </label>
    </div>
  );
}

type FSel = { value: string; onChange: (v: string) => void; options: string[]; w?: number; placeholder?: string };
function FSelect({ value, onChange, options, w, placeholder }: FSel) {
  const t = useT();
  return (
    <select value={value} onChange={e => onChange(e.target.value)} style={{
      background: t.s2, border: `1px solid ${t.border}`, borderRadius: 6,
      padding: '7px 10px', color: t.text, fontSize: 12.5, fontFamily: t.font,
      width: w ?? '100%', maxWidth: w ?? 300, outline: 'none',
    }}>
      {placeholder && <option value="">{placeholder}</option>}
      {!placeholder && <option value="">— Select —</option>}
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

function SectionDivider({ label }: { label: string }) {
  const t = useT();
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '18px 0 12px' }}>
      <div style={{ fontSize: 10.5, fontWeight: 700, color: t.text3, textTransform: 'uppercase', letterSpacing: 0.8, whiteSpace: 'nowrap' }}>{label}</div>
      <div style={{ flex: 1, height: 1, background: t.border }} />
    </div>
  );
}

// ─── Hub view (Store module landing page) ────────────────────
type HubProps = {
  onOpenStores: () => void;
  onOpenSetup: (id: 'tax-groups' | 'fuel-grades' | 'departments' | 'family-class' | 'registers') => void;
  activeStoreCount: number;
  totalStoreCount: number;
};

const HUB_FILTERS = ['All', 'Daily ops', 'Pricing', 'Reports', 'Setup', 'Lottery'] as const;
type HubFilter = typeof HUB_FILTERS[number];

type HubTool = { name: string; desc: string; onClick?: () => void };
type HubSection = {
  id: HubFilter;
  title: string;
  iconBg: string; iconStroke: string;
  iconPath: React.ReactNode;
  count: number;
  badge?: { text: string; bg: string; color: string };
  tools: HubTool[];
};

function StatCard({ label, value, hint, hintColor }: { label: string; value: string; hint?: string; hintColor?: string }) {
  const t = useT();
  return (
    <div style={{ background: t.s2, border: `1px solid ${t.border}`, borderRadius: 8, padding: '12px 14px' }}>
      <div style={{ fontSize: 12, color: t.text2, marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 20, fontWeight: 600, color: t.text }}>{value}</div>
      {hint && <div style={{ fontSize: 11, color: hintColor || t.text3, marginTop: 2 }}>{hint}</div>}
    </div>
  );
}

function PinChip({ label, color, onOpen, onRemove }: { label: string; color: string; onOpen?: () => void; onRemove: () => void }) {
  const t = useT();
  const clickable = !!onOpen;
  return (
    <div
      onClick={onOpen}
      style={{
        background: t.s1, border: `1px solid ${t.border}`, borderRadius: 8,
        padding: '8px 12px', display: 'flex', alignItems: 'center', gap: 8, fontSize: 13,
        color: t.text, cursor: clickable ? 'pointer' : 'default',
        transition: 'all 0.15s',
      }}
      onMouseEnter={e => { if (clickable) { e.currentTarget.style.borderColor = t.amber; e.currentTarget.style.background = t.s2; } }}
      onMouseLeave={e => { if (clickable) { e.currentTarget.style.borderColor = t.border; e.currentTarget.style.background = t.s1; } }}
    >
      <div style={{ width: 6, height: 6, borderRadius: 50, background: color }} />
      {label}
      <button
        onClick={e => { e.stopPropagation(); onRemove(); }}
        title="Remove pin"
        style={{
          background: 'transparent', border: 'none', cursor: 'pointer', padding: 0,
          color: t.text3, fontSize: 14, lineHeight: 1, marginLeft: 2,
        }}
      >×</button>
    </div>
  );
}

function ToolCard({ tool, fullSpan }: { tool: HubTool; fullSpan?: boolean }) {
  const t = useT();
  return (
    <div onClick={tool.onClick}
      style={{
        background: t.s1, border: `1px solid ${t.border}`, borderRadius: 8,
        padding: '12px 14px', cursor: tool.onClick ? 'pointer' : 'default',
        gridColumn: fullSpan ? 'span 2' : undefined,
        transition: 'all 0.15s',
      }}
      onMouseEnter={e => { if (tool.onClick) { e.currentTarget.style.borderColor = t.amber; e.currentTarget.style.background = t.s2; } }}
      onMouseLeave={e => { if (tool.onClick) { e.currentTarget.style.borderColor = t.border; e.currentTarget.style.background = t.s1; } }}
    >
      <div style={{ fontSize: 14, fontWeight: 600, color: t.text, marginBottom: 2 }}>{tool.name}</div>
      <div style={{ fontSize: 12, color: t.text2 }}>{tool.desc}</div>
    </div>
  );
}

type HubSectionViewProps = {
  section: HubSection;
  visibleTools: HubTool[];
  hiddenCount: number;
  expanded: boolean;
  onToggleExpand: () => void;
};

function HubSectionView({ section, visibleTools, hiddenCount, expanded, onToggleExpand }: HubSectionViewProps) {
  const t = useT();
  if (visibleTools.length === 0) return null;
  return (
    <div style={{ marginBottom: 22 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <div style={{
          width: 24, height: 24, borderRadius: 6, background: section.iconBg,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={section.iconStroke} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
            {section.iconPath}
          </svg>
        </div>
        <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: t.text }}>{section.title}</h3>
        <span style={{ fontSize: 12, color: t.text3 }}>{section.tools.length} tools</span>
        {section.badge && (
          <div style={{
            marginLeft: 'auto', background: section.badge.bg, color: section.badge.color,
            fontSize: 11, padding: '3px 8px', borderRadius: 4, fontWeight: 600,
          }}>{section.badge.text}</div>
        )}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
        {visibleTools.map((tool, i) => (
          <ToolCard key={tool.name} tool={tool} fullSpan={section.id === 'Lottery' && i === visibleTools.length - 1 && visibleTools.length % 2 === 1} />
        ))}
        {hiddenCount > 0 && (
          <button onClick={onToggleExpand} style={{
            background: t.s1, border: `1px dashed ${t.border}`, borderRadius: 8,
            padding: '12px 14px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: t.text3, fontSize: 13, cursor: 'pointer', fontFamily: t.font,
          }}>
            {expanded ? 'Show less ←' : `Show ${hiddenCount} more →`}
          </button>
        )}
      </div>
    </div>
  );
}

function StoreHub({ onOpenStores, onOpenSetup, activeStoreCount, totalStoreCount }: HubProps) {
  const t = useT();
  const [filter, setFilter]       = useState<HubFilter>('All');
  const [query, setQuery]         = useState('');
  const [pins, setPins]           = useState<string[]>(loadPins);
  const [pinMenuOpen, setPinMenuOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});
  const company = useMemo(() => loadCompany(), []);

  const sections: HubSection[] = useMemo(() => [
    {
      id: 'Daily ops', title: 'Daily operations', count: 6,
      iconBg: '#E1F5EE', iconStroke: '#0F6E56',
      iconPath: <><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/></>,
      tools: [
        { name: 'End of day',          desc: 'Close registers and reconcile' },
        { name: 'Update register',     desc: 'Push price and item changes' },
        { name: 'Mark up / down',      desc: 'Adjust shelf pricing' },
        { name: 'Generate shelf tags', desc: 'Print tags for new prices' },
        { name: 'Cashier report',      desc: 'Per-cashier sales summary' },
        { name: 'Shift handoff',       desc: 'Log start and end of shift' },
      ],
    },
    {
      id: 'Pricing', title: 'Pricing & promotions', count: 10,
      iconBg: '#EEEDFE', iconStroke: '#3C3489',
      iconPath: <><path d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="7" cy="7" r="1.5"/></>,
      tools: [
        { name: 'Promotions',         desc: 'Build and schedule offers' },
        { name: 'Mass update',        desc: 'Bulk-edit costs and retail' },
        { name: 'Store items',        desc: 'Browse the full pricebook' },
        { name: 'Rebates & discounts',desc: 'Manage vendor programs' },
      ],
    },
    {
      id: 'Reports', title: 'Reports & analytics', count: 15,
      iconBg: '#E6F1FB', iconStroke: '#0C447C',
      iconPath: <><path d="M3 3v18h18"/><path d="M7 16l4-4 3 3 5-6"/></>,
      tools: [
        { name: 'Consolidated end of day', desc: 'Roll up across all stores' },
        { name: 'Fuel summary',            desc: 'Volume, margin, reconciliation' },
        { name: 'Item movement',           desc: 'Sell-through by SKU' },
        { name: 'Sales tax report',        desc: 'For filing and audit' },
      ],
    },
    {
      id: 'Setup', title: 'Setup & maintenance', count: 11,
      iconBg: '#F1EFE8', iconStroke: '#444441',
      iconPath: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></>,
      tools: [
        { name: 'Stores',             desc: 'Locations and store groups', onClick: onOpenStores },
        { name: 'Registers',          desc: 'POS terminals and products', onClick: () => onOpenSetup('registers') },
        { name: 'Store personnel',    desc: 'Staff, roles, and access' },
        { name: 'Rebate programs',    desc: 'Vendor rebate setup' },
        { name: 'Family & class',     desc: 'Item categorization tree', onClick: () => onOpenSetup('family-class') },
        { name: 'Copy store',         desc: 'Clone settings to a new site' },
        { name: 'Vendor rebate file', desc: 'Generate submission file' },
        { name: 'Tax groups',         desc: 'Configure tax rates and rules', onClick: () => onOpenSetup('tax-groups') },
        { name: 'Fuel grades',        desc: 'Define grades and pricing tiers', onClick: () => onOpenSetup('fuel-grades') },
        { name: 'Tank types',         desc: 'Tank capacity and product mapping' },
        { name: 'Department config',  desc: 'Department codes and reporting', onClick: () => onOpenSetup('departments') },
      ],
    },
    {
      id: 'Lottery', title: 'Lottery', count: 5,
      iconBg: '#FBEAF0', iconStroke: '#72243E',
      badge: { text: '$2,840 today', bg: '#E1F5EE', color: '#0F6E56' },
      iconPath: <><path d="M3 9h18M9 3v2M15 3v2M5 7h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z"/><circle cx="8.5" cy="14" r="1"/><circle cx="15.5" cy="14" r="1"/></>,
      tools: [
        { name: 'Lottery games',       desc: 'Active games and ticket types' },
        { name: 'Lottery books',       desc: 'Receive and activate books' },
        { name: 'Count sheet',         desc: 'Daily ticket reconciliation' },
        { name: 'Inventory report',    desc: 'On-hand books by store' },
        { name: 'Lottery sales report',desc: 'Performance by game and store' },
      ],
    },
  ], [onOpenStores, onOpenSetup]);

  const allTools = useMemo(() => sections.flatMap(s => s.tools.map(tt => tt.name)), [sections]);
  const toolByName = useMemo(() => {
    const m = new Map<string, HubTool>();
    for (const s of sections) for (const tt of s.tools) m.set(tt.name, tt);
    return m;
  }, [sections]);

  const togglePin = (name: string) => {
    setPins(prev => {
      const next = prev.includes(name) ? prev.filter(p => p !== name) : [...prev, name];
      savePins(next); return next;
    });
  };

  const visibleSections = filter === 'All' ? sections : sections.filter(s => s.id === filter);
  const storeStat = totalStoreCount > 0 ? `${activeStoreCount} / ${totalStoreCount}` : '0 / 0';
  const q = query.trim().toLowerCase();

  return (
    <div style={{ background: t.s2, borderRadius: 12, padding: 20, border: `1px solid ${t.border}` }}>
      {/* Breadcrumb header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: t.text2 }}>
          <span>{company.name}</span>
          <span style={{ opacity: 0.5 }}>›</span>
          <span style={{ color: t.text, fontWeight: 600 }}>Store</span>
        </div>
      </div>

      {/* Search */}
      <div style={{
        background: t.s1, border: `1px solid ${t.border}`, borderRadius: 8,
        padding: '8px 14px', display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20,
      }}>
        <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={t.text3} strokeWidth={2}>
          <circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>
        </svg>
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search tools, reports, or jump to a screen…"
          style={{
            flex: 1, background: 'transparent', border: 'none', outline: 'none',
            color: t.text, fontSize: 14, fontFamily: t.font,
          }}
        />
        {query && (
          <button onClick={() => setQuery('')} title="Clear" style={{
            background: 'transparent', border: 'none', cursor: 'pointer',
            color: t.text3, fontSize: 16, padding: 0, lineHeight: 1,
          }}>×</button>
        )}
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 22 }}>
        <StatCard label="Today's sales" value="$48,210" hint="↑ 6.4% vs avg" hintColor={t.green} />
        <StatCard label="Pending tasks" value="3"       hint="EOD not closed" hintColor={t.amber} />
        <StatCard label="Active stores" value={storeStat} hint="All polling" hintColor={t.green} />
      </div>

      {/* Pinned */}
      <div style={{ marginBottom: 22 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: t.text3, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 }}>Pinned</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {pins.map(p => (
            <PinChip key={p} label={p} color={colorFor(p)} onOpen={toolByName.get(p)?.onClick} onRemove={() => togglePin(p)} />
          ))}
          <div style={{ position: 'relative' }}>
            <button onClick={() => setPinMenuOpen(v => !v)} style={{
              background: t.s1, border: `1px dashed ${t.border}`, borderRadius: 8,
              padding: '8px 12px', fontSize: 13, color: t.text3, cursor: 'pointer',
              fontFamily: t.font,
            }}>+ Pin a tool</button>
            {pinMenuOpen && (
              <>
                <div onClick={() => setPinMenuOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 10 }} />
                <div style={{
                  position: 'absolute', top: 38, left: 0, zIndex: 20,
                  minWidth: 240, maxHeight: 320, overflow: 'auto',
                  background: t.s1, border: `1px solid ${t.border}`, borderRadius: 9,
                  boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
                }}>
                  {allTools.map(name => {
                    const isPinned = pins.includes(name);
                    return (
                      <button key={name} onClick={() => togglePin(name)} style={{
                        width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 8,
                        padding: '8px 12px', background: 'transparent', border: 'none', cursor: 'pointer',
                        fontSize: 13, color: t.text, fontFamily: t.font,
                      }}
                        onMouseEnter={e => (e.currentTarget.style.background = t.s2)}
                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                      >
                        <span style={{
                          width: 14, height: 14, border: `1px solid ${isPinned ? t.amber : t.border}`,
                          borderRadius: 3, background: isPinned ? t.amber : 'transparent',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: t.bg, fontSize: 10, fontWeight: 700,
                        }}>{isPinned ? '✓' : ''}</span>
                        {name}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Filter tabs */}
      <div style={{
        display: 'flex', gap: 6, marginBottom: 16,
        borderBottom: `1px solid ${t.border}`, paddingBottom: 8,
      }}>
        {HUB_FILTERS.map(f => {
          const active = filter === f;
          return (
            <button key={f} onClick={() => setFilter(f)} style={{
              fontSize: 13, padding: '6px 12px',
              background: active ? t.s1 : 'transparent',
              border: active ? `1px solid ${t.border}` : '1px solid transparent',
              borderRadius: 8, color: active ? t.text : t.text2,
              fontWeight: active ? 600 : 400, cursor: 'pointer', fontFamily: t.font,
            }}>{f}</button>
          );
        })}
      </div>

      {/* Sections (with search filter + show-more) */}
      {visibleSections.map(s => {
        const matched = q
          ? s.tools.filter(tool => tool.name.toLowerCase().includes(q) || tool.desc.toLowerCase().includes(q))
          : s.tools;
        const isExpanded = !!expandedSections[s.id] || !!q;
        const collapseLimit = 7;
        const visibleTools = isExpanded || matched.length <= collapseLimit ? matched : matched.slice(0, collapseLimit);
        const hidden = matched.length - visibleTools.length;
        return (
          <HubSectionView
            key={s.id}
            section={s}
            visibleTools={visibleTools}
            hiddenCount={isExpanded ? matched.length - collapseLimit : hidden}
            expanded={isExpanded}
            onToggleExpand={() => setExpandedSections(prev => ({ ...prev, [s.id]: !prev[s.id] }))}
          />
        );
      })}

      {/* Empty search state */}
      {q && visibleSections.every(s => s.tools.every(tool => !tool.name.toLowerCase().includes(q) && !tool.desc.toLowerCase().includes(q))) && (
        <div style={{ textAlign: 'center', padding: 30, color: t.text3, fontSize: 13 }}>
          No tools match "{query}".
        </div>
      )}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────
export default function StorePage() {
  const t = useT();

  // List state
  const [stores, setStores] = useState<any[]>([]);
  const [search, setSearch] = useState('');

  // View mode
  const [view, setView]       = useState<'hub' | 'list' | 'form' | 'tax-groups' | 'fuel-grades' | 'departments' | 'family-class' | 'registers'>('hub');
  const [activeTab, setActiveTab] = useState<TabId>('details');
  const [mopSubTab, setMopSubTab] = useState<'mop' | 'fleet' | 'loyalty'>('mop');

  // Form state
  const [form, setForm]   = useState<any>(blankStore());
  const [orig, setOrig]   = useState<any>(blankStore());
  const [editId, setEditId] = useState<number | null>(null);
  const [saving, setSaving]           = useState(false);
  const [err, setErr]                 = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [delId, setDelId]             = useState<number | null>(null);

  // Child grid state (UI-only; would need backend changes for full persistence)
  const [glRows,      setGlRows]      = useState<GlRow[]>([]);
  const [rebateRows,  setRebateRows]  = useState<RebateRow[]>([]);
  const [deptRows,    setDeptRows]    = useState<DeptRow[]>([]);
  const [mopRows,     setMopRows]     = useState<MopRow[]>([]);
  const [fleetRows,   setFleetRows]   = useState<FleetRow[]>([]);
  const [loyaltyRows, setLoyaltyRows] = useState<LoyaltyRow[]>([]);
  const [pumpRows,    setPumpRows]    = useState<PumpRow[]>([]);
  const [tankRows,    setTankRows]    = useState<TankRow[]>([]);
  const [deptSource,  setDeptSource]  = useState('');
  const [deptLevel,   setDeptLevel]   = useState('');

  const load = useCallback(async () => {
    try {
      const p: Record<string, string> = {};
      if (search) p.search = search;
      setStores((await storeApi.list(p)).map(toCamel));
    } catch {}
  }, [search]);

  useEffect(() => { load(); }, [load]);

  // ─── Field updater — clears that field's error on change
  const f = useCallback((k: string, v: any) => {
    setForm((p: any) => ({ ...p, [k]: v }));
    setFieldErrors(prev => { const n = { ...prev }; delete n[k]; return n; });
  }, []);

  // ─── Grid mutators
  const gridAdd    = <T,>(setter: React.Dispatch<React.SetStateAction<T[]>>, blank: () => T) => () => setter(r => [...r, blank()]);
  const gridRemove = <T,>(setter: React.Dispatch<React.SetStateAction<T[]>>) => (i: number) => setter(r => r.filter((_, j) => j !== i));
  const gridChange = <T extends object>(setter: React.Dispatch<React.SetStateAction<T[]>>) => (i: number, key: keyof T, val: any) =>
    setter(r => r.map((row, j) => j === i ? { ...row, [key]: val } : row));

  // ─── Open / reset
  const resetGrids = () => {
    setGlRows([]); setRebateRows([]); setDeptRows([]); setMopRows([]);
    setFleetRows([]); setLoyaltyRows([]); setPumpRows([]); setTankRows([]);
    setDeptSource(''); setDeptLevel('');
  };

  const openNew = () => {
    const b = blankStore();
    setForm(b); setOrig(b); setEditId(null);
    resetGrids(); setActiveTab('details'); clearErrors(); setView('form');
  };

  const openEdit = (s: any) => {
    const mapped: any = {
      storeNo: s.storeNo ?? '', description: s.description ?? '',
      locationName: s.locationName ?? '', isConsignmentStore: !!s.isConsignmentStore,
      isActive: s.isActive ?? true, state: s.state ?? '', region: s.region ?? '',
      district: s.district ?? '', address: s.address ?? '', city: s.city ?? '',
      stateCode: s.stateCode ?? '', zipCode: s.zipCode ?? '', country: s.country ?? '',
      phone: s.phone ?? '', fax: s.fax ?? '', email: s.email ?? '', website: s.website ?? '',
      handheldDeviceCostBasis: s.handheldDeviceCostBasis ?? '',
      maximumPluNumber: s.maximumPluNumber ?? 0,
      treat7DigitUpcsAsPlus: !!s.treat7DigitUpcsAsPlus,
      numberOfShiftsInADay: s.numberOfShiftsInADay ?? 1,
      endOfDayCustomer: s.endOfDayCustomer ?? '',
      mopForCustomerCharges: s.mopForCustomerCharges ?? '',
      mopForCashTransactions: s.mopForCashTransactions ?? '',
      grossFuelSalesMetric: s.grossFuelSalesMetric ?? '',
      lastShiftOpenDate: s.lastShiftOpenDate ? s.lastShiftOpenDate.split('T')[0] : '',
      lastShiftNumber: s.lastShiftNumber ?? 0,
      customerChargesItem: s.customerChargesItem ?? '',
      overShortItem: s.overShortItem ?? '',
      fuelDiscountItem: s.fuelDiscountItem ?? '',
      stateSalesTax: s.stateSalesTax ?? '',
      posRegister1: s.posRegister1 ?? '', posRegister2: s.posRegister2 ?? '',
      reportDepartmentsAt: s.reportDepartmentsAt ?? '',
      allowRegisterMarkUpsDown: s.allowRegisterMarkUpsDown ?? '',
      registerEndOfDayDataEntry: s.registerEndOfDayDataEntry ?? '',
      consEnableCommission: s.consEnableCommission ?? true,
      consAllowNegativeCommission: !!s.consAllowNegativeCommission,
      commissionCalculationMethod: s.commissionCalculationMethod ?? 'M',
      consCentsPerGallonRate: s.consCentsPerGallonRate ?? 0,
      settleCommissionPaymentsToDealers: s.settleCommissionPaymentsToDealers ?? 'Daily',
      settleFuelPaymentsToDealers: s.settleFuelPaymentsToDealers ?? 'Daily',
      processPaymentsToDealersAsCommission: s.processPaymentsToDealersAsCommission ?? '',
      processPaymentsToDealersAsFuel: s.processPaymentsToDealersAsFuel ?? '',
      stopWhenCalculatedTankVarianceIsOutOfTolerance: !!s.stopWhenCalculatedTankVarianceIsOutOfTolerance,
      calculatedTankVarianceTolerance: s.calculatedTankVarianceTolerance ?? 0,
      atmFundIdealBalance: s.atmFundIdealBalance ?? '',
      noEffectOnDeposit: !!s.noEffectOnDeposit,
      nonLoyaltySponsorRollbackPpg: !!s.nonLoyaltySponsorRollbackPpg,
      loyaltySponsorRollbackPpg: !!s.loyaltySponsorRollbackPpg,
      reimburseReceiptLevelDiscount: !!s.reimburseReceiptLevelDiscount,
      reimburseLineItemDiscount: !!s.reimburseLineItemDiscount,
    };
    setForm(mapped); setOrig(mapped); setEditId(s.id);
    resetGrids(); setActiveTab('details'); clearErrors(); setView('form');
  };

  const clearErrors = () => { setErr(''); setFieldErrors({}); };
  const undo = () => { setForm({ ...orig }); clearErrors(); };

  const save = async () => {
    // ── Client-side validation ──
    const fe: Record<string, string> = {};
    if (!form.storeNo.trim()) fe.storeNo = 'Store No is required.';
    if (form.storeNo && !/^\d+$/.test(form.storeNo)) fe.storeNo = 'Store No must be numeric.';
    if (Object.keys(fe).length > 0) {
      setFieldErrors(fe);
      setErr('Please fill in all required fields before saving.');
      setActiveTab('details');
      return;
    }

    setSaving(true); clearErrors();
    try {
      const payload = toSnake({
        ...form,
        lastShiftOpenDate: form.lastShiftOpenDate || null,
        atmFundIdealBalance: form.atmFundIdealBalance === '' ? null : Number(form.atmFundIdealBalance),
      });
      if (editId) await storeApi.update(editId, payload);
      else        await storeApi.create(payload);
      setOrig({ ...form });
      await load();
      setView('list');
    } catch (e: any) {
      // Parse backend field errors (ASP.NET Core validation format)
      if (e.fieldErrors) {
        const mapped: Record<string, string> = {};
        for (const [k, msgs] of Object.entries(e.fieldErrors as Record<string, string[]>)) {
          // Convert PascalCase key to camelCase to match our form fields
          const camel = k.charAt(0).toLowerCase() + k.slice(1);
          mapped[camel] = (msgs as string[])[0];
        }
        setFieldErrors(mapped);
        setErr('Some fields have errors — see highlighted fields below.');
        // Jump to details tab if storeNo has an error
        if (mapped.storeNo) setActiveTab('details');
      } else {
        setErr(e.message);
      }
    } finally { setSaving(false); }
  };

  const doDelete = async (id: number) => {
    try { await storeApi.delete(id); await load(); setView('list'); }
    catch (e: any) { alert(e.message); }
    setDelId(null);
  };

  // ─────────────────────────────────────────────────────────
  // FORM VIEW
  // ─────────────────────────────────────────────────────────
  if (view === 'form') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 0 }}>
        {/* ── Toolbar ── */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6, padding: '10px 16px',
          background: t.s1, border: `1px solid ${t.border}`, borderRadius: '10px 10px 0 0',
          borderBottom: 'none', flexWrap: 'wrap',
        }}>
          <Btn small onClick={openNew}><Ico d={ICONS.plus} size={12} color={t.bg} /> New</Btn>
          <Btn small onClick={save} disabled={saving}>
            <Ico d={ICONS.check} size={12} color={t.bg} /> {saving ? 'Saving…' : 'Save'}
          </Btn>
          <Btn variant="ghost" small onClick={() => { setView('list'); load(); }}>
            <Ico d={ICONS.search} size={12} color={t.text2} /> Search
          </Btn>
          {editId && (
            <Btn variant="ghost" small onClick={() => setDelId(editId)}>
              <Ico d={ICONS.trash} size={12} color={t.red} /> Delete
            </Btn>
          )}
          <Btn variant="ghost" small onClick={undo}>
            <Ico d={ICONS.refresh} size={12} color={t.text2} /> Undo
          </Btn>
          <Btn variant="ghost" small onClick={() => setView('list')}>
            <Ico d={ICONS.x} size={12} color={t.text2} /> Close
          </Btn>
          {err && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 8, padding: '5px 12px', background: `${t.red}14`, border: `1px solid ${t.red}30`, borderRadius: 5 }}>
              <Ico d={ICONS.alert} size={12} color={t.red} />
              <span style={{ fontSize: 12, color: t.red }}>{err}</span>
            </div>
          )}
          {/* Store identity badge */}
          {form.storeNo && (
            <div style={{ marginLeft: err ? 0 : 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontFamily: t.mono, fontSize: 13, fontWeight: 700, color: t.amber }}>#{form.storeNo}</span>
              {form.description && <span style={{ fontSize: 12, color: t.text2 }}>{form.description}</span>}
              <span style={{
                padding: '2px 8px', borderRadius: 4, fontSize: 10.5, fontWeight: 600,
                textTransform: 'uppercase', letterSpacing: 0.3,
                background: form.isActive ? `${t.green}18` : `${t.red}14`,
                color: form.isActive ? t.green : t.red,
              }}>{form.isActive ? 'Active' : 'Inactive'}</span>
            </div>
          )}
          {/* Required fields legend — always right-aligned */}
          {!form.storeNo && (
            <div style={{ marginLeft: 'auto', fontSize: 11, color: t.text3 }}>
              <span style={{ color: t.red }}>* </span>Required
            </div>
          )}
          {form.storeNo && (
            <div style={{ fontSize: 11, color: t.text3, flexShrink: 0 }}>
              <span style={{ color: t.red }}>* </span>Required
            </div>
          )}
        </div>

        {/* ── Tab bar ── */}
        <div style={{ background: t.s2, borderLeft: `1px solid ${t.border}`, borderRight: `1px solid ${t.border}`, overflowX: 'auto' }}>
          <div style={{ display: 'flex', minWidth: 'max-content' }}>
            {TABS.map(tab => {
              const active = activeTab === tab.id;
              return (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
                  padding: '9px 16px', border: 'none', background: active ? t.s1 : 'transparent',
                  color: active ? t.amber : t.text3, fontSize: 12.5, fontWeight: active ? 600 : 400,
                  fontFamily: t.font, cursor: 'pointer', whiteSpace: 'nowrap',
                  borderBottom: active ? `2px solid ${t.amber}` : '2px solid transparent',
                  transition: 'color 0.15s',
                }}>
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Tab content ── */}
        <div style={{
          flex: 1, background: t.s1, border: `1px solid ${t.border}`,
          borderRadius: '0 0 10px 10px', overflow: 'auto', padding: 24,
        }}>

          {/* ════ DETAILS ════ */}
          {activeTab === 'details' && (
            <div style={{ display: 'flex', gap: 40, flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 340 }}>
                <SectionDivider label="Store Identity" />
                <FRow label="Store No" required error={fieldErrors.storeNo}>
                  <Input value={form.storeNo}
                    onChange={e => f('storeNo', e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="Numeric, max 10 digits"
                    style={{ maxWidth: 200, borderColor: fieldErrors.storeNo ? '#e85454' : undefined }} />
                </FRow>
                <FRow label="Description">
                  <Input value={form.description}
                    onChange={e => f('description', e.target.value.slice(0, 30))}
                    placeholder="Max 30 characters" style={{ maxWidth: 280 }} />
                </FRow>
                <FRow label="Location Code">
                  <Input value={form.locationName}
                    onChange={e => f('locationName', e.target.value)}
                    placeholder="Location name" style={{ maxWidth: 280 }} />
                </FRow>
                <FCheck label="Consignment Store" checked={form.isConsignmentStore} onChange={v => f('isConsignmentStore', v)} />
                <FCheck label="Active" checked={form.isActive} onChange={v => f('isActive', v)} />

                <SectionDivider label="Classification" />
                <FRow label="State">
                  <Input value={form.state} onChange={e => f('state', e.target.value)} placeholder="State" style={{ maxWidth: 280 }} />
                </FRow>
                <FRow label="Region">
                  <Input value={form.region} onChange={e => f('region', e.target.value)} placeholder="Region" style={{ maxWidth: 280 }} />
                </FRow>
                <FRow label="District">
                  <Input value={form.district} onChange={e => f('district', e.target.value)} placeholder="District" style={{ maxWidth: 280 }} />
                </FRow>
              </div>

              <div style={{ flex: 1, minWidth: 340 }}>
                <SectionDivider label="Address" />
                <FRow label="Street Address">
                  <textarea value={form.address} onChange={e => f('address', e.target.value)} rows={3}
                    style={{
                      width: '100%', maxWidth: 360, background: t.s2, border: `1px solid ${t.border}`,
                      borderRadius: 6, padding: '7px 10px', color: t.text, fontSize: 12.5,
                      fontFamily: t.font, resize: 'vertical', outline: 'none',
                    }} />
                </FRow>
                <FRow label="City">
                  <Input value={form.city} onChange={e => f('city', e.target.value)} placeholder="City" style={{ maxWidth: 220 }} />
                </FRow>
                <FRow label="State / Zip">
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Input value={form.stateCode} onChange={e => f('stateCode', e.target.value.slice(0, 2))} placeholder="ST" style={{ width: 60 }} />
                    <Input value={form.zipCode} onChange={e => f('zipCode', e.target.value)} placeholder="Zip / Postal" style={{ width: 140 }} />
                  </div>
                </FRow>
                <FRow label="Country">
                  <Input value={form.country} onChange={e => f('country', e.target.value)} placeholder="Country" style={{ maxWidth: 200 }} />
                </FRow>

                <SectionDivider label="Contact" />
                <FRow label="Phone">
                  <Input value={form.phone} onChange={e => f('phone', e.target.value.slice(0, 13))} placeholder="+1-555-0100" style={{ maxWidth: 180 }} />
                </FRow>
                <FRow label="Fax">
                  <Input value={form.fax} onChange={e => f('fax', e.target.value.slice(0, 20))} placeholder="Fax number" style={{ maxWidth: 180 }} />
                </FRow>
                <FRow label="Email">
                  <Input type="email" value={form.email} onChange={e => f('email', e.target.value.slice(0, 65))} placeholder="store@example.com" style={{ maxWidth: 280 }} />
                </FRow>
                <FRow label="Website">
                  <Input value={form.website} onChange={e => f('website', e.target.value.slice(0, 65))} placeholder="https://" style={{ maxWidth: 280 }} />
                </FRow>
              </div>
            </div>
          )}

          {/* ════ SETUP ════ */}
          {activeTab === 'setup' && (
            <div style={{ display: 'flex', gap: 40, flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 340 }}>
                <SectionDivider label="Device" />
                <FRow label="Handheld Device Cost Basis">
                  <FSelect value={form.handheldDeviceCostBasis} onChange={v => f('handheldDeviceCostBasis', v)} options={HANDHELD_COST_OPTIONS} />
                </FRow>
                <FRow label="Maximum PLU Number">
                  <Input type="number" value={form.maximumPluNumber} min={0} max={89999}
                    onChange={e => f('maximumPluNumber', Math.min(89999, Number(e.target.value)))} style={{ maxWidth: 160 }} />
                </FRow>
                <FCheck label="Treat 7 Digit UPCs as PLUs" checked={form.treat7DigitUpcsAsPlus} onChange={v => f('treat7DigitUpcsAsPlus', v)} />
                <FRow label="Number of Shifts in a Day">
                  <Input type="number" value={form.numberOfShiftsInADay} min={1}
                    onChange={e => f('numberOfShiftsInADay', Number(e.target.value))} style={{ maxWidth: 120 }} />
                </FRow>

                <SectionDivider label="End of Day" />
                <FRow label="End of Day Customer">
                  <Input value={form.endOfDayCustomer} onChange={e => f('endOfDayCustomer', e.target.value)} style={{ maxWidth: 280 }} />
                </FRow>
                <FRow label="MOP for Customer Charges">
                  <Input value={form.mopForCustomerCharges} onChange={e => f('mopForCustomerCharges', e.target.value)} style={{ maxWidth: 280 }} />
                </FRow>
                <FRow label="MOP for Cash Transactions">
                  <Input value={form.mopForCashTransactions} onChange={e => f('mopForCashTransactions', e.target.value)} style={{ maxWidth: 280 }} />
                </FRow>
                <FRow label="Fuel Sales Totals">
                  <FSelect value={form.grossFuelSalesMetric} onChange={v => f('grossFuelSalesMetric', v)} options={GROSS_FUEL_OPTIONS} />
                </FRow>
                <FRow label="Last Shift Open Date">
                  <Input type="date" value={form.lastShiftOpenDate} onChange={e => f('lastShiftOpenDate', e.target.value)} style={{ maxWidth: 190 }} />
                </FRow>
                <FRow label="Last Shift Number">
                  <Input type="number" value={form.lastShiftNumber} min={0}
                    onChange={e => f('lastShiftNumber', Number(e.target.value))} style={{ maxWidth: 140 }} />
                </FRow>
              </div>

              <div style={{ flex: 1, minWidth: 340 }}>
                <SectionDivider label="Items" />
                <FRow label="Customer Charges Item">
                  <Input value={form.customerChargesItem} onChange={e => f('customerChargesItem', e.target.value)} style={{ maxWidth: 280 }} />
                </FRow>
                <FRow label="Over / Short Item ID">
                  <Input value={form.overShortItem} onChange={e => f('overShortItem', e.target.value)} style={{ maxWidth: 280 }} />
                </FRow>
                <FRow label="Fuel Discount Item">
                  <Input value={form.fuelDiscountItem} onChange={e => f('fuelDiscountItem', e.target.value)} style={{ maxWidth: 280 }} />
                </FRow>
                <FRow label="State Sales Tax">
                  <Input value={form.stateSalesTax} onChange={e => f('stateSalesTax', e.target.value)} style={{ maxWidth: 280 }} />
                </FRow>

                <SectionDivider label="Commission / Consignment" />
                <FCheck label="Enable Commission" checked={form.consEnableCommission} onChange={v => f('consEnableCommission', v)} />
                <FCheck label="Allow Negative Commission" checked={form.consAllowNegativeCommission} onChange={v => f('consAllowNegativeCommission', v)} />
                <FRow label="Commission Calc Method">
                  <FSelect value={form.commissionCalculationMethod} onChange={v => f('commissionCalculationMethod', v)} options={COMM_METHOD_OPTIONS} w={120} />
                </FRow>
                <FRow label="Cents Per Gallon Rate">
                  <Input type="number" step="0.000001" value={form.consCentsPerGallonRate}
                    onChange={e => f('consCentsPerGallonRate', e.target.value)} style={{ maxWidth: 160 }} />
                </FRow>
                <FRow label="Settle Commission Payments">
                  <FSelect value={form.settleCommissionPaymentsToDealers} onChange={v => f('settleCommissionPaymentsToDealers', v)} options={SETTLE_OPTIONS} />
                </FRow>
                <FRow label="Settle Fuel Payments">
                  <FSelect value={form.settleFuelPaymentsToDealers} onChange={v => f('settleFuelPaymentsToDealers', v)} options={SETTLE_OPTIONS} />
                </FRow>
                <FRow label="Process Commission Payments As">
                  <Input value={form.processPaymentsToDealersAsCommission} onChange={e => f('processPaymentsToDealersAsCommission', e.target.value)} style={{ maxWidth: 280 }} />
                </FRow>
                <FRow label="Process Fuel Payments As">
                  <Input value={form.processPaymentsToDealersAsFuel} onChange={e => f('processPaymentsToDealersAsFuel', e.target.value)} style={{ maxWidth: 280 }} />
                </FRow>
              </div>
            </div>
          )}

          {/* ════ REGISTER ════ */}
          {activeTab === 'register' && (
            <div style={{ display: 'flex', gap: 40, flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 340 }}>
                <SectionDivider label="POS Registers" />
                <FRow label="POS Register 1 ID">
                  <Input value={form.posRegister1} onChange={e => f('posRegister1', e.target.value)} style={{ maxWidth: 280 }} />
                </FRow>
                <FRow label="POS Register 2 ID">
                  <Input value={form.posRegister2} onChange={e => f('posRegister2', e.target.value)} style={{ maxWidth: 280 }} />
                </FRow>
                <FRow label="Report Departments at Gross/Net">
                  <FSelect value={form.reportDepartmentsAt} onChange={v => f('reportDepartmentsAt', v)} options={GROSS_NET_OPTIONS} />
                </FRow>
                <FRow label="Allow Register Mark Ups/Down">
                  <FSelect value={form.allowRegisterMarkUpsDown} onChange={v => f('allowRegisterMarkUpsDown', v)} options={MARKUP_OPTIONS} />
                </FRow>
                <FRow label="Register End of Day Data Entry">
                  <FSelect value={form.registerEndOfDayDataEntry} onChange={v => f('registerEndOfDayDataEntry', v)} options={EOD_ENTRY_OPTIONS} />
                </FRow>
              </div>
              <div style={{ flex: 1, minWidth: 340 }}>
                <SectionDivider label="Tank Variance" />
                <FCheck label="Stop When Calculated Tank Variance Is Out of Tolerance"
                  checked={form.stopWhenCalculatedTankVarianceIsOutOfTolerance}
                  onChange={v => f('stopWhenCalculatedTankVarianceIsOutOfTolerance', v)} />
                <FRow label="Variance Tolerance">
                  <Input type="number" step="0.000001" value={form.calculatedTankVarianceTolerance}
                    onChange={e => f('calculatedTankVarianceTolerance', e.target.value)} style={{ maxWidth: 160 }} />
                </FRow>
                <FRow label="ATM Fund Ideal Balance">
                  <Input type="number" value={form.atmFundIdealBalance}
                    onChange={e => f('atmFundIdealBalance', e.target.value)} style={{ maxWidth: 160 }} />
                </FRow>
                <FCheck label="No Effect on Deposit" checked={form.noEffectOnDeposit} onChange={v => f('noEffectOnDeposit', v)} />

                <SectionDivider label="Loyalty / PPG" />
                <FCheck label="Non-Loyalty Sponsor Rollback PPG" checked={form.nonLoyaltySponsorRollbackPpg} onChange={v => f('nonLoyaltySponsorRollbackPpg', v)} />
                <FCheck label="Loyalty Sponsor Rollback PPG" checked={form.loyaltySponsorRollbackPpg} onChange={v => f('loyaltySponsorRollbackPpg', v)} />
                <FCheck label="Reimburse Receipt Level Discount" checked={form.reimburseReceiptLevelDiscount} onChange={v => f('reimburseReceiptLevelDiscount', v)} />
                <FCheck label="Reimburse Line Item Discount" checked={form.reimburseLineItemDiscount} onChange={v => f('reimburseLineItemDiscount', v)} />
              </div>
            </div>
          )}

          {/* ════ GL ACCOUNTS ════ */}
          {activeTab === 'glaccounts' && (
            <InlineGrid<GlRow>
              rows={glRows}
              onAdd={gridAdd(setGlRows, blankGl)}
              onRemove={gridRemove(setGlRows)}
              onChange={gridChange(setGlRows)}
              columns={[
                { key: 'description',       label: 'Description',        type: 'text', w: 220 },
                { key: 'accountId',         label: 'Account ID',         type: 'text', w: 160 },
                { key: 'accountDescription',label: 'Account Description', type: 'text', w: 260 },
              ]}
            />
          )}

          {/* ════ REBATES ════ */}
          {activeTab === 'rebates' && (
            <InlineGrid<RebateRow>
              rows={rebateRows}
              onAdd={gridAdd(setRebateRows, blankRebate)}
              onRemove={gridRemove(setRebateRows)}
              onChange={gridChange(setRebateRows)}
              columns={[
                { key: 'department', label: 'Department', type: 'text',  w: 240 },
                { key: 'tobacco',    label: 'Tobacco',    type: 'check' },
              ]}
            />
          )}

          {/* ════ DEPARTMENTS ════ */}
          {activeTab === 'departments' && (
            <div>
              <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', marginBottom: 16 }}>
                <FRow label="Collect Department Totals from" labelW={280}>
                  <FSelect value={deptSource} onChange={setDeptSource} options={DEPT_SOURCE_OPTIONS} />
                </FRow>
                <FRow label="Data level represents" labelW={200}>
                  <FSelect value={deptLevel} onChange={setDeptLevel} options={DEPT_LEVEL_OPTIONS} />
                </FRow>
              </div>
              <InlineGrid<DeptRow>
                rows={deptRows}
                onAdd={gridAdd(setDeptRows, blankDept)}
                onRemove={gridRemove(setDeptRows)}
                onChange={gridChange(setDeptRows)}
                columns={[
                  { key: 'category',    label: 'Category',    type: 'text', w: 180 },
                  { key: 'subcategory', label: 'Subcategory', type: 'text', w: 180 },
                  { key: 'fuel',        label: 'Fuel',        type: 'check' },
                  { key: 'register1',   label: 'Register 1 ID', type: 'text', w: 120 },
                  { key: 'register2',   label: 'Register 2 ID', type: 'text', w: 120 },
                ]}
              />
            </div>
          )}

          {/* ════ METHODS OF PAYMENT ════ */}
          {activeTab === 'mop' && (
            <div>
              {/* Sub-tabs */}
              <div style={{ display: 'flex', gap: 0, marginBottom: 16, borderBottom: `1px solid ${t.border}` }}>
                {([['mop', 'Methods of Payment'], ['fleet', 'Fleet Cards'], ['loyalty', 'Loyalty Rewards']] as const).map(([id, label]) => (
                  <button key={id} onClick={() => setMopSubTab(id)} style={{
                    padding: '7px 16px', border: 'none', background: 'transparent', cursor: 'pointer',
                    fontSize: 12.5, fontFamily: t.font, color: mopSubTab === id ? t.amber : t.text3,
                    fontWeight: mopSubTab === id ? 600 : 400,
                    borderBottom: mopSubTab === id ? `2px solid ${t.amber}` : '2px solid transparent',
                  }}>{label}</button>
                ))}
              </div>
              {mopSubTab === 'mop' && (
                <InlineGrid<MopRow>
                  rows={mopRows}
                  onAdd={gridAdd(setMopRows, blankMop)}
                  onRemove={gridRemove(setMopRows)}
                  onChange={gridChange(setMopRows)}
                  columns={[
                    { key: 'paymentOptionId', label: 'Payment Option ID',     type: 'text', w: 140 },
                    { key: 'description',     label: 'Description',            type: 'text', w: 160 },
                    { key: 'item',            label: 'Item',                   type: 'text', w: 120 },
                    { key: 'depositable',     label: 'Depositable',            type: 'check' },
                    { key: 'networkCardName', label: 'Network Credit Card Name', type: 'text', w: 180 },
                    { key: 'skipImport',      label: 'Skip Import',            type: 'check' },
                    { key: 'register1',       label: 'Register 1 ID',          type: 'text', w: 110 },
                    { key: 'register2',       label: 'Register 2 ID',          type: 'text', w: 110 },
                  ]}
                />
              )}
              {mopSubTab === 'fleet' && (
                <InlineGrid<FleetRow>
                  rows={fleetRows}
                  onAdd={gridAdd(setFleetRows, blankFleet)}
                  onRemove={gridRemove(setFleetRows)}
                  onChange={gridChange(setFleetRows)}
                  columns={[
                    { key: 'fleetCode',          label: 'Fleet Code',            type: 'text', w: 130 },
                    { key: 'twoDigitCode',        label: '2 Digit Fleet Code',    type: 'text', w: 130 },
                    { key: 'description',         label: 'Description',           type: 'text', w: 200 },
                    { key: 'removeFromDeposit',   label: 'Remove from EOD Deposit', type: 'check' },
                    { key: 'removeFromDcc',       label: 'Remove from DCC Module', type: 'check' },
                  ]}
                />
              )}
              {mopSubTab === 'loyalty' && (
                <InlineGrid<LoyaltyRow>
                  rows={loyaltyRows}
                  onAdd={gridAdd(setLoyaltyRows, blankLoyalty)}
                  onRemove={gridRemove(setLoyaltyRows)}
                  onChange={gridChange(setLoyaltyRows)}
                  columns={[
                    { key: 'loyaltyProgram', label: 'Loyalty Program', type: 'text', w: 200 },
                    { key: 'description',    label: 'Description',     type: 'text', w: 250 },
                    { key: 'item',           label: 'Item',            type: 'text', w: 150 },
                    { key: 'fuel',           label: 'Fuel',            type: 'check' },
                  ]}
                />
              )}
            </div>
          )}

          {/* ════ PUMP ITEMS ════ */}
          {activeTab === 'pumpitems' && (
            <InlineGrid<PumpRow>
              rows={pumpRows}
              onAdd={gridAdd(setPumpRows, blankPump)}
              onRemove={gridRemove(setPumpRows)}
              onChange={gridChange(setPumpRows)}
              columns={[
                { key: 'itemNo',      label: 'Item No.',    type: 'text', w: 120 },
                { key: 'description', label: 'Description', type: 'text', w: 200 },
                { key: 'uom',         label: 'UOM',         type: 'text', w: 80 },
                { key: 'price',       label: 'Price',       type: 'number', w: 100 },
                { key: 'category',    label: 'Category',    type: 'text', w: 140 },
                { key: 'taxGroup',    label: 'Tax Group',   type: 'text', w: 130 },
                { key: 'register1',   label: 'Register 1 ID', type: 'text', w: 110 },
                { key: 'register2',   label: 'Register 2 ID', type: 'text', w: 110 },
              ]}
            />
          )}

          {/* ════ FUEL TANKS ════ */}
          {activeTab === 'fueltanks' && (
            <InlineGrid<TankRow>
              rows={tankRows}
              onAdd={gridAdd(setTankRows, blankTank)}
              onRemove={gridRemove(setTankRows)}
              onChange={gridChange(setTankRows)}
              columns={[
                { key: 'tank',            label: 'Tank',            type: 'text', w: 140 },
                { key: 'consumptionSite', label: 'Consumption Site', type: 'text', w: 160 },
                { key: 'fuel',            label: 'Fuel',            type: 'text', w: 120 },
                { key: 'description',     label: 'Description',     type: 'text', w: 200 },
                { key: 'register1',       label: 'Register 1 ID',   type: 'number', w: 110 },
                { key: 'register2',       label: 'Register 2 ID',   type: 'number', w: 110 },
              ]}
            />
          )}
        </div>

        <ConfirmModal open={!!delId}
          message="Delete this store record? This action cannot be undone."
          onConfirm={() => delId && doDelete(delId)}
          onClose={() => setDelId(null)} />
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────
  // HUB VIEW
  // ─────────────────────────────────────────────────────────
  if (view === 'tax-groups')   return <TaxGroupsPage   onBack={() => setView('hub')} />;
  if (view === 'fuel-grades')  return <FuelGradesPage  onBack={() => setView('hub')} />;
  if (view === 'departments')  return <DepartmentsPage onBack={() => setView('hub')} />;
  if (view === 'family-class') return <FamilyClassPage onBack={() => setView('hub')} />;
  if (view === 'registers')   return <RegistersPage   onBack={() => setView('hub')} />;

  if (view === 'hub') {
    const activeCount = stores.filter(s => s.isActive).length;
    return (
      <StoreHub
        onOpenStores={() => setView('list')}
        onOpenSetup={(id) => setView(id)}
        activeStoreCount={activeCount}
        totalStoreCount={stores.length}
      />
    );
  }

  // ─────────────────────────────────────────────────────────
  // LIST VIEW
  // ─────────────────────────────────────────────────────────
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, fontSize: 13, color: t.text2 }}>
        <button onClick={() => setView('hub')} style={{
          background: 'transparent', border: 'none', cursor: 'pointer',
          color: t.text2, fontFamily: t.font, fontSize: 13, padding: 0,
          display: 'flex', alignItems: 'center', gap: 4,
        }}>
          <Ico d="M15 18l-6-6 6-6" size={14} color={t.text2} />
          Store hub
        </button>
        <span style={{ opacity: 0.5 }}>›</span>
        <span style={{ color: t.text, fontWeight: 600 }}>Stores</span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <SectionTitle>Stores</SectionTitle>
        <Btn onClick={openNew}><Ico d={ICONS.plus} size={14} color={t.bg} /> New Store</Btn>
      </div>
      <div style={{ marginBottom: 16 }}>
        <SearchBar value={search} onChange={setSearch} placeholder="Search by store no, description, region, district…" />
      </div>
      <TableWrap>
        <THead>
          <TH>Store No</TH>
          <TH>Description</TH>
          <TH>Location</TH>
          <TH>State</TH>
          <TH>Region</TH>
          <TH>District</TH>
          <TH>Status</TH>
          <TH>Actions</TH>
        </THead>
        <tbody>
          {stores.map(s => (
            <TR key={s.id} onClick={() => openEdit(s)}>
              <TD>
                <span style={{ fontFamily: t.mono, fontSize: 13, fontWeight: 700, color: t.amber }}>{s.storeNo}</span>
              </TD>
              <TD style={{ fontWeight: 500 }}>{s.description || '—'}</TD>
              <TD style={{ color: t.text2 }}>{s.locationName || '—'}</TD>
              <TD style={{ color: t.text2 }}>{s.state || '—'}</TD>
              <TD style={{ color: t.text2 }}>{s.region || '—'}</TD>
              <TD style={{ color: t.text2 }}>{s.district || '—'}</TD>
              <TD>
                <span style={{
                  display: 'inline-block', padding: '2px 8px', borderRadius: 4, fontSize: 11,
                  fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.3,
                  background: s.isActive ? `${t.green}18` : `${t.red}14`,
                  color: s.isActive ? t.green : t.red,
                }}>
                  {s.isActive ? 'Active' : 'Inactive'}
                </span>
              </TD>
              <TD onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', gap: 5 }}>
                  <Btn variant="ghost" small onClick={() => openEdit(s)}>
                    <Ico d={ICONS.edit} size={12} color={t.text2} />
                  </Btn>
                  <Btn variant="ghost" small onClick={() => setDelId(s.id)}>
                    <Ico d={ICONS.trash} size={12} color={t.red} />
                  </Btn>
                </div>
              </TD>
            </TR>
          ))}
        </tbody>
      </TableWrap>
      {stores.length === 0 && <Empty message="No stores found. Click New Store to create one." />}

      <ConfirmModal open={!!delId}
        message="Delete this store record? This action cannot be undone."
        onConfirm={() => delId && doDelete(delId)}
        onClose={() => setDelId(null)} />
    </div>
  );
}
