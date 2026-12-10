import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Area, AreaChart, CartesianGrid,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { ArrowDown, ArrowUp, ChevronsUpDown, Search, Trash2 } from 'lucide-react';
import Reveal from './Reveal';
import { deleteLogFromSql, fetchHistoryFromSql } from '../services/recordsService';
import { GMetricCard as MetricCard, GBadge as StatusBadge } from './medical/ClinicalUI';
import { useTranslation } from '../lib/TranslationContext';

const FALLBACK_SAMPLE_LOGS = [
  {
    id: 'sample-1',
    patientId: 'RM-2026-014',
    name: 'Pasien Sampel A',
    age: '44',
    date: '2026-10-18',
    createdAt: '2026-10-18T09:15:00Z',
    status: 'Kardiomegali',
    confidence: 91.4,
    doctorValidation: true,
    validatedBy: 'dr. Rina Pratama, Sp.Rad',
    validatedAt: '2026-10-18T09:30:00Z',
    imageUrl: null,
  },
  {
    id: 'sample-2',
    patientId: 'RM-2026-013',
    name: 'Pasien Sampel B',
    age: '32',
    date: '2026-10-12',
    createdAt: '2026-10-12T11:20:00Z',
    status: 'Normal',
    confidence: 95.8,
    doctorValidation: true,
    validatedBy: 'dr. Rina Pratama, Sp.Rad',
    validatedAt: '2026-10-12T11:40:00Z',
    imageUrl: null,
  },
  {
    id: 'sample-3',
    patientId: 'RM-2026-012',
    name: 'Pasien Sampel C',
    age: '51',
    date: '2026-09-25',
    createdAt: '2026-09-25T14:10:00Z',
    status: 'Kardiomegali',
    confidence: 68.2,
    doctorValidation: false,
    validatedBy: 'dr. Hendra Wijaya, Sp.PD',
    validatedAt: '2026-09-25T14:35:00Z',
    imageUrl: null,
  },
  {
    id: 'sample-4',
    patientId: 'RM-2026-011',
    name: 'Pasien Sampel D',
    age: '29',
    date: '2026-09-08',
    createdAt: '2026-09-08T08:45:00Z',
    status: 'Normal',
    confidence: 89.6,
    doctorValidation: true,
    validatedBy: 'dr. Rina Pratama, Sp.Rad',
    validatedAt: '2026-09-08T09:00:00Z',
    imageUrl: null,
  },
  {
    id: 'sample-5',
    patientId: 'RM-2026-010',
    name: 'Pasien Sampel E',
    age: '47',
    date: '2026-08-19',
    createdAt: '2026-08-19T10:05:00Z',
    status: 'Kardiomegali',
    confidence: 84.5,
    doctorValidation: true,
    validatedBy: 'dr. Hendra Wijaya, Sp.PD',
    validatedAt: '2026-08-19T10:25:00Z',
    imageUrl: null,
  },
];

const monthLabel = (value, locale) =>
  new Date(value).toLocaleDateString(locale, { month: 'short', year: '2-digit' });

const buildAnalytics = (logs, locale) => {
  const total        = logs.length;
  const normal       = logs.filter(item => item.status === 'Normal').length;
  const cardiomegaly = logs.filter(item => item.status === 'Kardiomegali').length;
  const validated    = logs.filter(item => item.doctorValidation !== null);
  const agreement    = validated.filter(item => item.doctorValidation === true).length;
  const validationRate = validated.length ? Math.round((agreement / validated.length) * 100) : 0;
  const manualReview   = logs.filter(item => item.doctorValidation === false || item.confidence < 70).length;

  const monthlyMap = new Map();
  for (const item of logs) {
    const date = new Date(item.createdAt || item.date);
    if (Number.isNaN(date.getTime())) continue;
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const entry = monthlyMap.get(key) || { key, label: monthLabel(date, locale), total: 0 };
    entry.total += 1;
    monthlyMap.set(key, entry);
  }

  return {
    total,
    normal,
    cardiomegaly,
    agreement,
    disagreement: validated.length - agreement,
    validationRate,
    manualReview,
    monthly: [...monthlyMap.values()].sort((a, b) => a.key.localeCompare(b.key)).slice(-8),
  };
};

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-[rgba(17,24,39,0.12)] rounded-lg px-3 py-2 shadow-[0_4px_12px_rgba(0,0,0,0.06)] text-xs">
      <p className="font-medium text-[#111827] mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.name} className="text-[#4B5565] font-mono-num">
          {p.name}: <span className="font-medium text-[#111827]">{p.value}</span>
        </p>
      ))}
    </div>
  );
}

export default function AnalyticsRecords({ onViewDetail }) {
  const { t, lang } = useTranslation();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [sortKey, setSortKey] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');

  const locale = lang === 'en' ? 'en-US' : 'id-ID';

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setUsingFallback(false);
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('SQL API timeout')), 3500)
      );
      const rows = await Promise.race([fetchHistoryFromSql(), timeoutPromise]);
      setLogs(rows);
    } catch (err) {
      console.error(err);
      setLogs(FALLBACK_SAMPLE_LOGS);
      setUsingFallback(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(loadData, 0);
    window.addEventListener('cardiomegaly:logs-updated', loadData);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('cardiomegaly:logs-updated', loadData);
    };
  }, [loadData]);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (window.confirm(t('an_delete_confirm'))) {
      if (usingFallback) {
        setLogs(prev => prev.filter(item => item.id !== id));
        return;
      }
      try {
        await deleteLogFromSql(id);
        await loadData();
      } catch {
        alert(t('an_delete_err'));
      }
    }
  };

  const analytics = useMemo(() => buildAnalytics(logs, locale), [logs, locale]);

  const filteredData = useMemo(() => {
    const q = search.toLowerCase();
    return logs.filter(item => {
      const ms = item.name.toLowerCase().includes(q) || item.patientId.toLowerCase().includes(q);
      const mt = statusFilter === 'Semua' || item.status === statusFilter;
      return ms && mt;
    });
  }, [logs, search, statusFilter]);

  const sortedData = useMemo(() => {
    return [...filteredData].sort((a, b) => {
      let av = a[sortKey];
      let bv = b[sortKey];
      if (['confidence', 'age'].includes(sortKey)) {
        av = Number.parseFloat(av) || 0;
        bv = Number.parseFloat(bv) || 0;
      }
      if (av < bv) return sortOrder === 'asc' ? -1 : 1;
      if (av > bv) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredData, sortKey, sortOrder]);

  const toggleSort = (key) => {
    if (sortKey === key) setSortOrder(o => (o === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setSortOrder('desc');
    }
  };

  const SortIcon = ({ k }) => {
    if (sortKey !== k) return <ChevronsUpDown className="w-3.5 h-3.5 text-[#9CA3AF]" strokeWidth={1.5} />;
    return sortOrder === 'asc'
      ? <ArrowUp className="w-3.5 h-3.5 text-[#2563EB]" strokeWidth={1.5} />
      : <ArrowDown className="w-3.5 h-3.5 text-[#2563EB]" strokeWidth={1.5} />;
  };

  const normalShare = analytics.total ? Math.round((analytics.normal / analytics.total) * 100) : 0;
  const cardioShare = analytics.total ? 100 - normalShare : 0;

  return (
    <div className="space-y-6">
      <Reveal>
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-flex items-center px-3 py-1 rounded-full border border-[rgba(17,24,39,0.12)] bg-[#F6F8FB] text-xs font-medium text-[#4B5565] mb-3">
            {t('an_pill')}
          </span>
          <h2 className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.025em] leading-[1.15] text-[#111827]">
            {t('an_title')}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#4B5565]">
            {t('an_sub', { rate: analytics.validationRate, total: analytics.total })}
          </p>
        </div>
      </Reveal>

      {usingFallback && (
        <div className="rounded-xl border border-[rgba(17,24,39,0.08)] bg-[#F6F8FB] px-4 py-3 text-xs text-[#4B5565] flex items-center justify-between gap-3">
          <span>{t('an_fallback')}</span>
          <span className="font-mono-num text-[#2563EB] shrink-0">{t('an_fallback_badge')}</span>
        </div>
      )}

      {/* 4 Stat Cards */}
      <Reveal delay={40}>
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard mist title={t('db_metric_total')}  value={loading ? '—' : analytics.total}        description={t('an_m1_desc')} />
          <MetricCard title={t('db_metric_normal')}      value={loading ? '—' : analytics.normal}       description={t('an_m2_desc')} />
          <MetricCard mist title={t('db_metric_cardi')}  value={loading ? '—' : analytics.cardiomegaly} description={t('an_m3_desc')} />
          <MetricCard title={t('db_metric_review')}      value={loading ? '—' : analytics.manualReview} description={t('an_m4_desc')} />
        </section>
      </Reveal>

      {/* Main Chart Bento + Distribution Bento */}
      <Reveal delay={80}>
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <article className="lg:col-span-8 rounded-2xl border border-[rgba(17,24,39,0.08)] bg-[#F6F8FB] p-6 interactive-card">
            <div className="flex items-baseline justify-between gap-4 mb-4">
              <div>
                <h3 className="text-base font-semibold text-[#111827]">{t('db_chart_time')}</h3>
                <p className="text-xs text-[#6B7487] mt-0.5">{t('db_chart_time_sub')}</p>
              </div>
              <span className="text-xs font-mono-num text-[#6B7487]">{t('an_chart_window')}</span>
            </div>

            <div className="rounded-xl border border-[rgba(17,24,39,0.08)] bg-white p-4 h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.monthly}>
                  <defs>
                    <linearGradient id="blueArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#2563EB" stopOpacity={0.16} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ECF2FA" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#6B7487', fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#6B7487', fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false} width={32} />
                  <Tooltip content={<ChartTooltip />} />
                  <Area type="monotone" dataKey="total" stroke="#2563EB" strokeWidth={2.2} fill="url(#blueArea)" name={t('db_chart_exam')} dot={{ fill: '#2563EB', r: 3.5 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </article>

          <article className="lg:col-span-4 rounded-2xl border border-[rgba(17,24,39,0.08)] card-mist-bg p-6 flex flex-col justify-between gap-4 interactive-card">
            <div>
              <h3 className="text-base font-semibold text-[#111827]">{t('an_dist_title')}</h3>
              <p className="text-xs text-[#6B7487] mt-0.5">{t('an_dist_sub')}</p>
            </div>

            <div className="rounded-xl border border-[rgba(17,24,39,0.08)] bg-white p-4 space-y-4 shadow-[0_2px_8px_rgba(17,24,39,0.03)]">
              <div className="h-2.5 w-full rounded-full bg-[#ECF2FA] overflow-hidden flex gap-0.5">
                <div className="h-full bg-[#15803D] transition-all duration-500" style={{ width: `${normalShare}%` }} />
                <div className="h-full bg-[#B91C1C] transition-all duration-500" style={{ width: `${cardioShare}%` }} />
              </div>

              <dl className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between py-1.5 border-b border-[rgba(17,24,39,0.06)]">
                  <dt className="flex items-center gap-2 text-[#4B5565]">
                    <span className="w-2 h-2 rounded-full bg-[#15803D]" />
                    {t('res_normal')}
                  </dt>
                  <dd className="font-mono-num text-[#111827]">{analytics.normal} ({normalShare}%)</dd>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-[rgba(17,24,39,0.06)]">
                  <dt className="flex items-center gap-2 text-[#4B5565]">
                    <span className="w-2 h-2 rounded-full bg-[#B91C1C]" />
                    {t('res_cardio')}
                  </dt>
                  <dd className="font-mono-num text-[#111827]">{analytics.cardiomegaly} ({cardioShare}%)</dd>
                </div>
              </dl>

              <div className="pt-2 border-t border-[rgba(17,24,39,0.06)]">
                <p className="text-[11px] font-medium text-[#6B7487] mb-2">{t('an_valid_title')}</p>
                <dl className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <dt className="text-[#4B5565]">{t('an_valid_agree')}</dt>
                    <dd className="font-mono-num font-medium text-[#15803D]">{analytics.agreement}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-[#4B5565]">{t('an_valid_correct')}</dt>
                    <dd className="font-mono-num font-medium text-[#B45309]">{analytics.disagreement}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </article>
        </section>
      </Reveal>

      {/* Searchable Medical Records Table */}
      <Reveal delay={120}>
        <section className="rounded-2xl border border-[rgba(17,24,39,0.08)] bg-[#F6F8FB] p-6 space-y-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h3 className="text-base font-semibold text-[#111827]">{t('an_table_title')}</h3>
              <p className="text-xs text-[#6B7487] mt-0.5">{t('an_table_sub')}</p>
            </div>

            <div className="flex flex-wrap w-full md:w-auto gap-2.5">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-[#6B7487] absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
                <input
                  type="text"
                  placeholder={t('an_search_ph')}
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full h-9 pl-9 pr-3 text-xs bg-white border border-[rgba(17,24,39,0.12)] rounded-lg focus:outline-none focus:border-[#2563EB] transition-colors"
                />
              </div>

              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="h-9 text-xs border border-[rgba(17,24,39,0.12)] bg-white rounded-lg px-3 focus:outline-none focus:border-[#2563EB] cursor-pointer"
              >
                <option value="Semua">{t('an_filter_all')}</option>
                <option value="Normal">{t('res_normal')}</option>
                <option value="Kardiomegali">{t('res_cardio')}</option>
              </select>
            </div>
          </div>

          <div className="rounded-xl border border-[rgba(17,24,39,0.08)] bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-[#FAFCFF] border-b border-[rgba(17,24,39,0.08)]">
                    {[
                      { key: 'name',       label: t('an_col_patient') },
                      { key: 'patientId',  label: t('an_col_id') },
                      { key: 'age',        label: t('an_col_age') },
                      { key: 'date',       label: t('an_col_date') },
                      { key: 'confidence', label: t('an_col_conf') },
                      { key: null,         label: t('an_col_status') },
                      { key: null,         label: t('an_col_action'), right: true },
                    ].map((col, i) => (
                      <th
                        key={i}
                        onClick={col.key ? () => toggleSort(col.key) : undefined}
                        className={`px-5 py-3 text-xs text-[#4B5565] font-medium ${col.key ? 'cursor-pointer hover:text-[#111827]' : ''} ${col.right ? 'text-right' : ''}`}
                      >
                        <span className={`inline-flex items-center gap-1 ${col.right ? 'justify-end' : ''}`}>
                          {col.label}
                          {col.key && <SortIcon k={col.key} />}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(17,24,39,0.06)]">
                  {loading ? (
                    <tr>
                      <td colSpan="7" className="px-6 py-10 text-center text-xs text-[#6B7487]">
                        {t('an_loading')}
                      </td>
                    </tr>
                  ) : sortedData.length > 0 ? sortedData.map(item => (
                    <tr key={item.id} className="hover:bg-[#F6F8FB] transition-colors">
                      <td className="px-5 py-3.5">
                        <p className="text-xs font-medium text-[#111827]">{item.name}</p>
                        <p className="text-xs text-[#6B7487]">{item.validatedBy || t('an_unvalidated')}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#4B5565] font-mono-num">{item.patientId}</td>
                      <td className="px-5 py-3.5 text-xs text-[#4B5565] font-mono-num">{item.age === '-' ? '-' : `${item.age} ${t('res_year_short')}`}</td>
                      <td className="px-5 py-3.5 text-xs text-[#4B5565] font-mono-num">{item.date}</td>
                      <td className="px-5 py-3.5">
                        <span className="text-xs font-medium text-[#111827] font-mono-num">
                          {Number(item.confidence).toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex justify-end items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onViewDetail(item)}
                            className="px-2.5 h-7 rounded-md text-xs font-medium text-[#2563EB] bg-[#EFF6FF] hover:bg-[#DBEAFE] transition-colors cursor-pointer"
                          >
                            {t('an_detail')}
                          </button>
                          <button
                            type="button"
                            onClick={e => handleDelete(item.id, e)}
                            className="w-7 h-7 rounded-md flex items-center justify-center text-[#6B7487] hover:bg-[#FEF2F2] hover:text-[#B91C1C] transition-colors cursor-pointer"
                            title={t('an_delete_title')}
                          >
                            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan="7" className="px-6 py-10 text-center text-xs text-[#6B7487]">
                        {t('an_no_data')}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {sortedData.length > 0 && (
              <div className="px-5 py-3 border-t border-[rgba(17,24,39,0.08)] bg-[#FAFCFF] text-xs text-[#6B7487] font-mono-num">
                {t('an_showing', { shown: sortedData.length, total: logs.length })}
              </div>
            )}
          </div>
        </section>
      </Reveal>
    </div>
  );
}
