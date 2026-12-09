import React from 'react';
import { CheckCircle2, Circle, ArrowRight, Info } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { OrderStatus } from '../../types';

const STATUS_SEQUENCE: OrderStatus[] = [
  'request_submitted',
  'fpo_verified',
  'vehicle_assigned',
  'delivered',
  'payment_credited',
];

export const OrdersTab: React.FC = () => {
  const { t, orders, advanceOrderStatus, session } = useApp();
  const canUpdate = session?.role === 'fpo_admin' || session?.role === 'farmer';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">{t.orders.title}</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{t.orders.subtitle}</p>
      </div>

      <div className="flex items-start gap-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 text-xs text-slate-600 dark:text-slate-400">
        <Info className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
        <span>
          <strong>{t.common.demonstrationData}:</strong> {t.orders.demoTxNotice}
        </span>
      </div>

      <div className="space-y-5">
        {orders.map((order) => {
          const currentIdx = STATUS_SEQUENCE.indexOf(order.status);
          const isComplete = currentIdx >= STATUS_SEQUENCE.length - 1;

          return (
            <div key={order.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                    {order.id} · {order.orderDate} {order.isDemo ? '· Simulated Demo Transaction' : ''}
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                    {order.crop} · {order.quantityQuintals} {t.common.quintals}
                  </h2>
                  <div className="text-xs text-slate-600 dark:text-slate-400 mt-1 space-y-0.5">
                    <div>Buyer: {order.buyerName}</div>
                    <div>FPO: {order.fpoName}</div>
                    <div>Transport: {order.transportInfo}</div>
                  </div>
                </div>

                <div className="text-right space-y-1">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Est. Settlement Value</div>
                  <div className="text-xl font-extrabold text-[#166534] dark:text-emerald-400 tabular-nums">
                    ₹{order.estimatedAmountInr.toLocaleString('en-IN')}
                  </div>
                  {canUpdate && !isComplete && (
                    <button
                      type="button"
                      onClick={() => advanceOrderStatus(order.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-emerald-700 text-white text-xs font-semibold hover:bg-slate-800 dark:hover:bg-emerald-600 transition-colors cursor-pointer mt-1"
                    >
                      <span>{t.orders.advanceStatus}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* 5-Step Visual Tracker */}
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                {t.orders.steps.map((stepLabel, idx) => {
                  const done = idx <= currentIdx;
                  const active = idx === currentIdx;
                  return (
                    <div
                      key={stepLabel}
                      className={`p-3 rounded-xl border text-xs flex sm:flex-col items-center sm:items-start gap-2 ${
                        done
                          ? 'bg-[#DCFCE7]/50 dark:bg-emerald-950/60 border-[#15803D]/30 text-[#166534] dark:text-emerald-300'
                          : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="w-4 h-4 text-[#15803D] dark:text-emerald-400 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
                      )}
                      <div>
                        <div className="text-[11px] font-bold">
                          0{idx + 1}. {stepLabel}
                        </div>
                        {active && <div className="text-[10px] font-semibold mt-0.5">Current Stage</div>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
