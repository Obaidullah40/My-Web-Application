'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { api, ApiError } from '@/lib/api';
import { formatMoney, todayInput } from '@/lib/format';
import type { Invoice, InvoiceListResponse, InvoicePayload, ItemType } from '@/types/invoice';
import type { Client, ClientListResponse } from '@/types/client';
import type { ProjectListItem, ProjectListResponse } from '@/types/project';
import type { SettingsResponse } from '@/types/settings';

interface Props {
  mode: 'create' | 'edit';
  initial?: Invoice;
  lockParties?: boolean; // true when the invoice already has payments
  cancelHref: string;
  onSubmit: (payload: InvoicePayload) => Promise<void>;
}

interface ItemRow {
  type: ItemType; // project: the project price | domain | hosting | other
  projectId: string; // which project the item belongs to ('' = the main project)
  description: string;
  details: string; // shown under the description on the invoice (for a project: its technologies)
  quantity: string;
  rate: string; // taka price per unit (when not priced in dollars)
  inUsd: boolean;
  usdAmount: string; // dollar price per unit
  exchangeRate: string; // taka for 1 dollar
  hasCharge: boolean; // domain only: has an extra charge in dollars
  chargeUsd: string; // the extra charge in dollars, per unit
}

type DiscountMode = 'none' | 'percent' | 'fixed';

const INPUT = 'w-full rounded border border-gray-300 px-3 py-2 text-sm';
const SMALL_BUTTON = 'rounded border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50';
const TYPE_LABEL: Record<ItemType, string> = {
  project: 'Project (website or app)',
  domain: 'Domain',
  hosting: 'Hosting',
  other: 'Other service',
};

const toDateInput = (value?: string | null) => (value ? value.slice(0, 10) : '');
const today = todayInput;
const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
const num = (text: string) => {
  const n = Number(text);
  return Number.isFinite(n) ? n : 0;
};

const emptyRow = (type: ItemType = 'other'): ItemRow => ({
  type,
  projectId: '',
  description: '',
  details: '',
  quantity: '1',
  rate: '',
  inUsd: false,
  usdAmount: '',
  exchangeRate: '',
  hasCharge: false,
  chargeUsd: '',
});

const isBlank = (row: ItemRow) => row.type === 'other' && !row.description && !row.rate && !row.inUsd;

// Taka price of one unit of an item (dollar price + extra charge) x exchange rate
const rowRate = (row: ItemRow) =>
  row.inUsd
    ? round2((num(row.usdAmount) + (row.type === 'domain' && row.hasCharge ? num(row.chargeUsd) : 0)) * num(row.exchangeRate))
    : num(row.rate);

const rowAmount = (row: ItemRow) => round2(num(row.quantity) * rowRate(row));

export default function InvoiceForm({ mode, initial, lockParties = false, cancelHref, onSubmit }: Props) {
  const [clients, setClients] = useState<Client[]>([]);
  const [projects, setProjects] = useState<ProjectListItem[]>([]);
  const [projectWarnings, setProjectWarnings] = useState<string[]>([]);

  const [clientId, setClientId] = useState(initial?.clientId ?? '');
  const [selectedProjectIds, setSelectedProjectIds] = useState<string[]>(
    initial ? (initial.projectIds && initial.projectIds.length > 0 ? initial.projectIds : [initial.projectId]) : []
  );
  const [issueDate, setIssueDate] = useState(initial ? toDateInput(initial.issueDate) : today());
  const [dueDate, setDueDate] = useState(toDateInput(initial?.dueDate));
  const [currency, setCurrency] = useState(initial?.currency ?? 'BDT');
  const [items, setItems] = useState<ItemRow[]>(
    initial && initial.items.length > 0
      ? initial.items.map((i) => ({
          type: i.itemType ?? 'other',
          projectId: i.projectId ?? '',
          description: i.description,
          details: i.details ?? '',
          quantity: String(i.quantity),
          rate: String(i.rate),
          inUsd: Boolean(i.usdAmount),
          usdAmount: i.usdAmount ? String(i.usdAmount) : '',
          exchangeRate: i.exchangeRate ? String(i.exchangeRate) : '',
          hasCharge: Boolean(i.extraChargeUsd),
          chargeUsd: i.extraChargeUsd ? String(i.extraChargeUsd) : '',
        }))
      : [emptyRow()]
  );

  const [discountMode, setDiscountMode] = useState<DiscountMode>(
    initial && (initial.discountPercent ?? 0) > 0 ? 'percent' : initial && initial.discount > 0 ? 'fixed' : 'none'
  );
  const [discountPercent, setDiscountPercent] = useState(
    initial && (initial.discountPercent ?? 0) > 0 ? String(initial.discountPercent) : ''
  );
  const [discount, setDiscount] = useState(
    initial && (initial.discountPercent ?? 0) === 0 && initial.discount > 0 ? String(initial.discount) : ''
  );
  const [additionalCharge, setAdditionalCharge] = useState(initial ? String(initial.additionalCharge) : '');
  const [tax, setTax] = useState(initial ? String(initial.tax) : '');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [terms, setTerms] = useState(initial?.terms ?? '');

  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  // Blocks a second click before the button has had time to turn grey.
  const savingRef = useRef(false);

  // A new invoice starts with the defaults from Settings (currency, due date, terms, notes).
  // Only empty or untouched fields are filled, so nothing the admin typed is replaced.
  const [nextNumberHint, setNextNumberHint] = useState('');
  useEffect(() => {
    if (mode !== 'create' || initial) return;
    api<SettingsResponse>('/settings')
      .then(({ settings, invoiceNumbering }) => {
        setNextNumberHint(invoiceNumbering.preview);
        if (settings.defaultCurrency) {
          setCurrency((current) => (current === 'BDT' ? settings.defaultCurrency : current));
        }
        if (settings.defaultTerms) setTerms((current) => current || settings.defaultTerms);
        if (settings.defaultNotes) setNotes((current) => current || settings.defaultNotes);
        if (settings.defaultDueDays !== null) {
          const days = settings.defaultDueDays;
          setDueDate((current) => {
            if (current) return current;
            const date = new Date(`${today()}T00:00:00Z`);
            date.setUTCDate(date.getUTCDate() + days);
            return date.toISOString().slice(0, 10);
          });
        }
      })
      .catch(() => {
        // Defaults are a convenience: the form still works without them.
      });
  }, [mode, initial]);

  useEffect(() => {
    api<ClientListResponse>('/clients?limit=100')
      .then((res) => setClients(res.data))
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Could not load clients'));
  }, []);

  // Load the projects of the chosen client.
  useEffect(() => {
    if (!clientId) {
      setProjects([]);
      return;
    }
    api<ProjectListResponse>(`/projects?clientId=${clientId}&limit=100`)
      .then((res) => setProjects(res.data))
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Could not load projects'));
  }, [clientId]);

  // When creating, warn if a chosen project was already invoiced (to avoid billing it twice).
  const selectedKey = selectedProjectIds.join(',');
  useEffect(() => {
    if (mode !== 'create' || selectedProjectIds.length === 0) {
      setProjectWarnings([]);
      return;
    }
    Promise.all(
      selectedProjectIds.map((id) =>
        api<InvoiceListResponse>(`/invoices?projectId=${id}&limit=100`).then((res) => ({
          id,
          active: res.data.filter((i) => i.status !== 'cancelled'),
        }))
      )
    )
      .then((results) => {
        setProjectWarnings(
          results
            .filter((r) => r.active.length > 0)
            .map((r) => {
              const name = projects.find((p) => p._id === r.id)?.name ?? 'A selected project';
              const total = r.active.reduce((sum, i) => sum + i.total, 0);
              return `${name} already has ${r.active.length} invoice(s) totalling ${formatMoney(total, r.active[0].currency)}.`;
            })
        );
      })
      .catch(() => setProjectWarnings([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, selectedKey]);

  function handleClientChange(newClientId: string) {
    setClientId(newClientId);
    setSelectedProjectIds([]);
    if (mode === 'create') {
      setItems((prev) => {
        const rest = prev.filter((row) => row.type !== 'project');
        return rest.length > 0 ? rest : [emptyRow()];
      });
    }
  }

  // Ticking a project adds its price as an invoice item. Unticking removes that item.
  function toggleProject(project: ProjectListItem) {
    const isSelected = selectedProjectIds.includes(project._id);

    if (isSelected) {
      setSelectedProjectIds((prev) => prev.filter((id) => id !== project._id));
      setItems((prev) => {
        // the project price item of this project goes away; other items of it move to the main project
        const rest = prev
          .filter((row) => !(row.type === 'project' && row.projectId === project._id))
          .map((row) => (row.projectId === project._id ? { ...row, projectId: '' } : row));
        return rest.length > 0 ? rest : [emptyRow()];
      });
      return;
    }

    setSelectedProjectIds((prev) => [...prev, project._id]);
    setItems((prev) => {
      const projectRow: ItemRow = {
        ...emptyRow('project'),
        projectId: project._id,
        description: project.name,
        // the technologies used in the project, shown under its name on the invoice
        details:
          project.technologies && project.technologies.length > 0
            ? `Technologies: ${project.technologies.join(', ')}`
            : '',
        rate: project.budget > 0 ? String(project.budget) : '',
      };
      const kept = prev.filter((row) => !isBlank(row));
      let lastProject = -1;
      kept.forEach((row, index) => {
        if (row.type === 'project') lastProject = index;
      });
      return [...kept.slice(0, lastProject + 1), projectRow, ...kept.slice(lastProject + 1)];
    });
  }

  function updateItem(index: number, changes: Partial<ItemRow>) {
    setItems((prev) => prev.map((row, i) => (i === index ? { ...row, ...changes } : row)));
  }

  function lastExchangeRate(rows: ItemRow[]) {
    const withRate = [...rows].reverse().find((row) => row.exchangeRate);
    return withRate ? withRate.exchangeRate : '';
  }

  function toggleUsd(index: number, inUsd: boolean) {
    setItems((prev) =>
      prev.map((row, i) =>
        i === index ? { ...row, inUsd, exchangeRate: row.exchangeRate || lastExchangeRate(prev) } : row
      )
    );
  }

  function changeType(index: number, type: ItemType) {
    setItems((prev) =>
      prev.map((row, i) => {
        if (i !== index) return row;
        const dollarByDefault = (type === 'domain' || type === 'hosting') && !row.inUsd && !row.rate;
        return {
          ...row,
          type,
          inUsd: dollarByDefault ? true : row.inUsd,
          exchangeRate: dollarByDefault ? row.exchangeRate || lastExchangeRate(prev) : row.exchangeRate,
          hasCharge: type === 'domain' ? row.hasCharge : false,
        };
      })
    );
  }

  function addItem() {
    setItems((prev) => [...prev, emptyRow()]);
  }

  // Extra service such as a domain or hosting. Domain and hosting start in dollars.
  function addService(type: ItemType, description: string) {
    const inUsd = type === 'domain' || type === 'hosting';
    setItems((prev) => [
      ...prev.filter((row) => !isBlank(row)),
      { ...emptyRow(type), description, inUsd, exchangeRate: inUsd ? lastExchangeRate(prev) : '' },
    ]);
  }

  function removeItem(index: number) {
    setItems((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : [emptyRow()]));
  }

  // On-screen preview only. The server always calculates the real total.
  const subtotal = round2(items.reduce((sum, row) => sum + rowAmount(row), 0));
  const projectSubtotal = round2(items.filter((row) => row.type === 'project').reduce((sum, row) => sum + rowAmount(row), 0));
  const discountAmount =
    discountMode === 'percent'
      ? round2((projectSubtotal * num(discountPercent)) / 100)
      : discountMode === 'fixed'
        ? num(discount)
        : 0;
  const total = round2(subtotal - discountAmount + num(additionalCharge) + num(tax));

  async function submit(status?: 'draft' | 'sent') {
    if (savingRef.current) return;
    savingRef.current = true;
    setError('');
    setSaving(true);
    try {
      await onSubmit({
        clientId,
        projectIds: selectedProjectIds,
        issueDate,
        dueDate,
        currency,
        items: items.map((row) => {
          const base = {
            description: row.description,
            details: row.details,
            itemType: row.type,
            projectId: row.projectId || selectedProjectIds[0],
            quantity: Number(row.quantity),
          };
          return row.inUsd
            ? {
                ...base,
                usdAmount: Number(row.usdAmount),
                exchangeRate: Number(row.exchangeRate),
                extraChargeUsd: row.type === 'domain' && row.hasCharge ? Number(row.chargeUsd) : undefined,
              }
            : { ...base, rate: Number(row.rate) };
        }),
        discountPercent: discountMode === 'percent' ? Number(discountPercent) : 0,
        discount: discountMode === 'fixed' ? Number(discount) : 0,
        additionalCharge: additionalCharge === '' ? 0 : Number(additionalCharge),
        tax: tax === '' ? 0 : Number(tax),
        notes,
        terms,
        status,
      });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save. Please try again.');
      savingRef.current = false;
      setSaving(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (selectedProjectIds.length === 0) {
      setError('Select at least one project');
      return;
    }
    submit(mode === 'create' ? 'draft' : undefined);
  }

  const selectedProjects = selectedProjectIds
    .map((id) => projects.find((p) => p._id === id))
    .filter((p): p is ProjectListItem => Boolean(p));

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-5 rounded-lg border border-gray-200 bg-white p-5">
      {error && (
        <p role="alert" className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {nextNumberHint && (
        <p className="text-sm text-gray-600">
          Invoice number: <span className="font-medium text-gray-900">{nextNumberHint}</span> (given when saved;{' '}
          <Link href="/admin/settings" className="underline">
            change in Settings
          </Link>
          )
        </p>
      )}

      <div>
        <label htmlFor="clientId" className="mb-1 block text-sm font-medium">
          Client *
        </label>
        <select
          id="clientId"
          required
          disabled={lockParties}
          value={clientId}
          onChange={(e) => handleClientChange(e.target.value)}
          className={INPUT}
        >
          <option value="">Select a client</option>
          {clients.map((client) => (
            <option key={client._id} value={client._id}>
              {client.name}
              {client.company ? ` (${client.company})` : ''}
            </option>
          ))}
        </select>
      </div>

      <fieldset disabled={lockParties || !clientId}>
        <legend className="mb-1 text-sm font-medium">Projects * (tick one or more)</legend>
        {!clientId && <p className="text-xs text-gray-500">Select a client first.</p>}
        {clientId && projects.length === 0 && (
          <p className="text-xs text-gray-500">
            This client has no projects.{' '}
            <Link href="/admin/projects/new" className="underline">
              Add a project first
            </Link>
            .
          </p>
        )}
        <div className="space-y-1">
          {projects.map((project) => (
            <label key={project._id} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={selectedProjectIds.includes(project._id)}
                onChange={() => toggleProject(project)}
              />
              <span>
                {project.name} <span className="text-gray-500">({formatMoney(project.budget, currency)})</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      {lockParties && (
        <p className="-mt-3 text-xs text-gray-500">
          Client and projects cannot be changed because this invoice already has payments.
        </p>
      )}

      {mode === 'create' && selectedProjects.length > 0 && (
        <p className="rounded bg-blue-50 px-3 py-2 text-sm text-blue-900">
          The price of each ticked project was added as an invoice item from its budget. You can change the amounts
          below.
        </p>
      )}
      {mode === 'create' &&
        projectWarnings.map((warning) => (
          <p key={warning} className="rounded bg-yellow-50 px-3 py-2 text-sm text-yellow-900">
            {warning} Check the amounts so it is not billed twice.
          </p>
        ))}

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="issueDate" className="mb-1 block text-sm font-medium">
            Issue date *
          </label>
          <input
            id="issueDate"
            type="date"
            required
            value={issueDate}
            onChange={(e) => setIssueDate(e.target.value)}
            className={INPUT}
          />
        </div>
        <div>
          <label htmlFor="dueDate" className="mb-1 block text-sm font-medium">
            Due date
          </label>
          <input
            id="dueDate"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className={INPUT}
          />
        </div>
        <div>
          <label htmlFor="currency" className="mb-1 block text-sm font-medium">
            Currency
          </label>
          <input
            id="currency"
            maxLength={3}
            value={currency}
            onChange={(e) => setCurrency(e.target.value.toUpperCase())}
            className={INPUT}
          />
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium">Invoice items *</p>
        <div className="space-y-3">
          {items.map((row, index) => (
            <div key={index} className="rounded border border-gray-200 p-3">
              <div className="grid grid-cols-12 items-center gap-2">
                <select
                  aria-label={`Item ${index + 1} type`}
                  value={row.type}
                  onChange={(e) => changeType(index, e.target.value as ItemType)}
                  className={`${INPUT} col-span-12 sm:col-span-4`}
                >
                  {(Object.keys(TYPE_LABEL) as ItemType[]).map((type) => (
                    <option key={type} value={type}>
                      {TYPE_LABEL[type]}
                    </option>
                  ))}
                </select>
                {selectedProjects.length > 1 ? (
                  <select
                    aria-label={`Item ${index + 1} belongs to project`}
                    value={row.projectId || selectedProjectIds[0]}
                    onChange={(e) => updateItem(index, { projectId: e.target.value })}
                    className={`${INPUT} col-span-12 sm:col-span-6`}
                  >
                    {selectedProjects.map((project) => (
                      <option key={project._id} value={project._id}>
                        For: {project.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="hidden sm:col-span-6 sm:block" />
                )}
                <button
                  type="button"
                  onClick={() => removeItem(index)}
                  aria-label={`Remove item ${index + 1}`}
                  className="col-span-12 text-right text-sm text-red-700 sm:col-span-2"
                >
                  Remove
                </button>
              </div>

              <div className="mt-2 grid grid-cols-12 items-center gap-2">
                <input
                  aria-label={`Item ${index + 1} description`}
                  required
                  placeholder="Description"
                  value={row.description}
                  onChange={(e) => updateItem(index, { description: e.target.value })}
                  className={`${INPUT} col-span-8 sm:col-span-9`}
                />
                <input
                  aria-label={`Item ${index + 1} quantity`}
                  required
                  type="number"
                  min="0"
                  step="any"
                  placeholder="Qty"
                  value={row.quantity}
                  onChange={(e) => updateItem(index, { quantity: e.target.value })}
                  className={`${INPUT} col-span-4 sm:col-span-3`}
                />
              </div>

              <input
                aria-label={`Item ${index + 1} details`}
                placeholder="Details shown under the description (optional), for example technologies"
                maxLength={500}
                value={row.details}
                onChange={(e) => updateItem(index, { details: e.target.value })}
                className={`${INPUT} mt-2`}
              />

              <label className="mt-2 flex items-center gap-2 text-sm">
                <input type="checkbox" checked={row.inUsd} onChange={(e) => toggleUsd(index, e.target.checked)} />
                Price is in US dollars (convert to {currency})
              </label>

              <div className="mt-2 grid grid-cols-12 items-end gap-2">
                {row.inUsd ? (
                  <>
                    <div className="col-span-6 sm:col-span-3">
                      <label className="mb-1 block text-xs text-gray-600">USD price (each)</label>
                      <input
                        aria-label={`Item ${index + 1} USD price`}
                        required
                        type="number"
                        min="0"
                        step="0.01"
                        value={row.usdAmount}
                        onChange={(e) => updateItem(index, { usdAmount: e.target.value })}
                        className={INPUT}
                      />
                    </div>
                    <div className="col-span-6 sm:col-span-4">
                      <label className="mb-1 block text-xs text-gray-600">{currency} for 1 USD (rate)</label>
                      <input
                        aria-label={`Item ${index + 1} exchange rate`}
                        required
                        type="number"
                        min="0"
                        step="0.0001"
                        value={row.exchangeRate}
                        onChange={(e) => updateItem(index, { exchangeRate: e.target.value })}
                        className={INPUT}
                      />
                    </div>
                    <p className="col-span-12 text-sm text-gray-700 sm:col-span-5 sm:text-right">
                      = {formatMoney(rowRate(row), currency)} each
                    </p>
                  </>
                ) : (
                  <div className="col-span-12 sm:col-span-4">
                    <label className="mb-1 block text-xs text-gray-600">Rate ({currency}, each)</label>
                    <input
                      aria-label={`Item ${index + 1} rate`}
                      required
                      type="number"
                      min="0"
                      step="any"
                      value={row.rate}
                      onChange={(e) => updateItem(index, { rate: e.target.value })}
                      className={INPUT}
                    />
                  </div>
                )}
              </div>

              {row.type === 'domain' && row.inUsd && (
                <div className="mt-2">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={row.hasCharge}
                      onChange={(e) => updateItem(index, { hasCharge: e.target.checked })}
                    />
                    This domain has an extra charge
                  </label>
                  {row.hasCharge && (
                    <div className="mt-2 max-w-xs">
                      <label className="mb-1 block text-xs text-gray-600">Domain charge in USD (each)</label>
                      <input
                        aria-label={`Item ${index + 1} domain charge in USD`}
                        required
                        type="number"
                        min="0"
                        step="0.01"
                        value={row.chargeUsd}
                        onChange={(e) => updateItem(index, { chargeUsd: e.target.value })}
                        className={INPUT}
                      />
                    </div>
                  )}
                </div>
              )}

              <p className="mt-2 text-right text-sm font-medium">
                Amount: {formatMoney(rowAmount(row), currency)}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={addItem} className={SMALL_BUTTON}>
            Add item
          </button>
          <button type="button" onClick={() => addService('domain', 'Domain registration')} className={SMALL_BUTTON}>
            Add domain
          </button>
          <button type="button" onClick={() => addService('hosting', 'Web hosting')} className={SMALL_BUTTON}>
            Add hosting
          </button>
          <button type="button" onClick={() => addService('other', '')} className={SMALL_BUTTON}>
            Add other service
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="discountMode" className="mb-1 block text-sm font-medium">
            Discount
          </label>
          <select
            id="discountMode"
            value={discountMode}
            onChange={(e) => setDiscountMode(e.target.value as DiscountMode)}
            className={INPUT}
          >
            <option value="none">No discount</option>
            <option value="percent">Percentage (%) of the project price</option>
            <option value="fixed">Fixed amount</option>
          </select>
        </div>
        {discountMode === 'percent' && (
          <div>
            <label htmlFor="discountPercent" className="mb-1 block text-sm font-medium">
              Discount (%)
            </label>
            <input
              id="discountPercent"
              type="number"
              required
              min="0"
              max="100"
              step="any"
              value={discountPercent}
              onChange={(e) => setDiscountPercent(e.target.value)}
              className={INPUT}
            />
          </div>
        )}
        {discountMode === 'fixed' && (
          <div>
            <label htmlFor="discount" className="mb-1 block text-sm font-medium">
              Discount amount ({currency})
            </label>
            <input
              id="discount"
              type="number"
              required
              min="0"
              step="any"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
              className={INPUT}
            />
          </div>
        )}
      </div>
      {discountMode === 'percent' && (
        <p className="-mt-3 text-xs text-gray-600">
          The percentage applies only to the project price ({formatMoney(projectSubtotal, currency)}). Domain, hosting
          and other items are not discounted.
          {projectSubtotal === 0 && ' Add a project item first, or the discount cannot be calculated.'}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="additionalCharge" className="mb-1 block text-sm font-medium">
            Additional charge
          </label>
          <input
            id="additionalCharge"
            type="number"
            min="0"
            step="any"
            value={additionalCharge}
            onChange={(e) => setAdditionalCharge(e.target.value)}
            className={INPUT}
          />
        </div>
        <div>
          <label htmlFor="tax" className="mb-1 block text-sm font-medium">
            Tax (amount)
          </label>
          <input
            id="tax"
            type="number"
            min="0"
            step="any"
            value={tax}
            onChange={(e) => setTax(e.target.value)}
            className={INPUT}
          />
        </div>
      </div>

      <div className="rounded bg-gray-50 p-3 text-sm">
        <p className="flex justify-between">
          <span>Subtotal</span>
          <span>{formatMoney(subtotal, currency)}</span>
        </p>
        {discountAmount > 0 && (
          <p className="mt-1 flex justify-between">
            <span>Discount{discountMode === 'percent' ? ` (${discountPercent}% of project price)` : ''}</span>
            <span>- {formatMoney(discountAmount, currency)}</span>
          </p>
        )}
        <p className="mt-1 flex justify-between font-semibold">
          <span>Estimated total</span>
          <span>{formatMoney(total, currency)}</span>
        </p>
        <p className="mt-1 text-xs text-gray-500">The server calculates the final total when you save.</p>
      </div>

      <div>
        <label htmlFor="notes" className="mb-1 block text-sm font-medium">
          Notes
        </label>
        <textarea id="notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className={INPUT} />
      </div>

      <div>
        <label htmlFor="terms" className="mb-1 block text-sm font-medium">
          Payment terms
        </label>
        <textarea id="terms" rows={2} value={terms} onChange={(e) => setTerms(e.target.value)} className={INPUT} />
      </div>

      <div className="flex flex-wrap gap-3">
        {mode === 'create' ? (
          <>
            <button
              type="submit"
              disabled={saving}
              className="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save as draft'}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => {
                if (selectedProjectIds.length === 0) {
                  setError('Select at least one project');
                  return;
                }
                submit('sent');
              }}
              className="rounded border border-gray-900 px-4 py-2 text-sm font-medium disabled:opacity-60"
            >
              Save and mark as sent
            </button>
          </>
        ) : (
          <button
            type="submit"
            disabled={saving}
            className="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        )}
        <Link href={cancelHref} className="rounded border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50">
          Cancel
        </Link>
      </div>
    </form>
  );
}
