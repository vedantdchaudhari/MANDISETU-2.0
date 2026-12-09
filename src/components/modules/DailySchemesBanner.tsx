import React, { useMemo, useState } from 'react';
import { BellRing, ChevronDown, ChevronUp, ExternalLink, Landmark, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DAILY_GOVERNMENT_NOTICES } from '../../data/demoData';
import { filterSchemeNotices, type NoticeFilter } from '../../utils/ecosystemEngines';

const FILTER_OPTIONS: NoticeFilter[] = [
  'All',
  'New',
  'Closing Soon',
  'Active',
  'Maharashtra',
  'Central Government',
  'Equipment Subsidies',
  'Crop Support',
  'Insurance',
];

export const DailySchemesBanner: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { t, setActiveSubModule } = useApp();
  const [filter, setFilter] = useState<NoticeFilter>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const visibleNotices = useMemo(() => {
    const list = filterSchemeNotices(DAILY_GOVERNMENT_NOTICES, filter);
    return compact && filter === 'All' ? list.slice(0, 3) : list;
  }, [compact, filter]);

  const statusBadge = (status: 'New' | 'Closing Soon' | 'Active') => {
    if (status === 'Closing Soon') {
      return 'bg-[#FEF3C7] text-[#92400E] dark:bg-amber-900/50 dark:text-amber-200';
    }
    if (status === 'New') {
      return 'bg-[#DCFCE7] text-[#166534] dark:bg-emerald-900/50 dark:text-emerald-200';
    }
    return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
  };

  return (
    <section
      aria-labelledby="daily-schemes-heading"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <BellRing className="w-5 h-5 text-[#D97706]" />
            <h2 id="daily-schemes-heading" className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {t.ecosystem.dailySchemesTitle}
            </h2>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Verified portal announcements & farmer deadlines. Always confirm final dates directly on official MahaDBT / PMFBY / PM-KISAN portals.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveSubModule('schemes')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#DCFCE7] dark:bg-emerald-950/60 text-[#166534] dark:text-emerald-300 text-xs font-bold hover:opacity-90 cursor-pointer"
        >
          <Landmark className="w-3.5 h-3.5" />
          <span>Check My Scheme Eligibility</span>
        </button>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => setFilter(opt)}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              filter === opt
                ? 'bg-[#15803D] text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>

      {/* Notice Cards */}
      <div className="space-y-3">
        {visibleNotices.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-3">
            No announcements match the "{filter}" filter.
          </p>
        ) : (
          visibleNotices.map((notice) => {
            const isExpanded = expandedId === notice.id;
            return (
              <div
                key={notice.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className={`font-bold px-2 py-0.5 rounded ${statusBadge(notice.status)}`}>
                        {notice.status}
                      </span>
                      <span className="font-semibold text-slate-600 dark:text-slate-300">{notice.scope}</span>
                      <span className="text-slate-400">·</span>
                      <span className="text-slate-500 dark:text-slate-400">{notice.category}</span>
                      <span className="text-slate-400">·</span>
                      <span className="text-slate-500 dark:text-slate-400">
                        Verified {notice.lastVerifiedDate}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{notice.title}</h3>
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      {notice.department} · Cutoff note: <strong className="text-slate-800 dark:text-slate-200">{notice.deadlineDate}</strong>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : notice.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <span>{isExpanded ? 'Hide Details' : 'Details'}</span>
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>

                    <a
                      href={notice.officialLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#15803D] text-white text-xs font-semibold hover:bg-[#166534]"
                    >
                      <span>Portal</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                {isExpanded && (
                  <div className="pt-2.5 border-t border-slate-200 dark:border-slate-700 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-700 dark:text-slate-300">
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white mb-0.5">Eligibility</div>
                      <p>{notice.eligibilitySummary}</p>
                    </div>
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white mb-0.5">Required Documents</div>
                      <p>{notice.requiredDocuments.join(' · ')}</p>
                    </div>
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white mb-0.5">Potential Support</div>
                      <p>{notice.potentialBenefits}</p>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#15803D] dark:text-emerald-400" />
          <span>No fabricated deadlines. Government approval depends on official department verification.</span>
        </span>
        {compact && DAILY_GOVERNMENT_NOTICES.length > 3 && filter === 'All' && (
          <button
            type="button"
            onClick={() => setActiveSubModule('schemes')}
            className="font-bold text-[#15803D] dark:text-emerald-400 hover:underline cursor-pointer"
          >
            View all {DAILY_GOVERNMENT_NOTICES.length} notices
          </button>
        )}
      </div>
    </section>
  );
};
