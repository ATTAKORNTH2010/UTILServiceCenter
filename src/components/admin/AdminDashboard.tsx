import React, { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  CheckCircle2,
  ClipboardList,
  Package,
  ShieldAlert,
  Star,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PRIORITY_META, SERVICE_TYPE_META, TICKET_STATUS_META } from '../../data/seedData';
import type { ServiceType } from '../../types';
import type { NavTabId } from '../AppShell';

interface AdminDashboardProps {
  onNavigate: (tab: NavTabId) => void;
  onOpenTicket: (ticketId: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate, onOpenTicket }) => {
  const { tickets, teams, parts, users, customers } = useApp();

  const urgentOrPending = useMemo(
    () =>
      tickets.filter(
        (t) =>
          (t.priority === 'emergency' && t.status !== 'completed') ||
          t.status === 'pending_review' ||
          t.status === 'pending_signoff'
      ),
    [tickets]
  );

  const openTickets = tickets.filter((t) => t.status !== 'completed');
  const completedTickets = tickets.filter((t) => t.status === 'completed');
  const quotedRevenue = tickets.reduce((sum, t) => sum + (t.quotation?.totalAmount || 0), 0);

  const ratedTickets = tickets.filter((t) => typeof t.csatRating === 'number');
  const avgCsat = ratedTickets.length
    ? (
        ratedTickets.reduce((s, t) => s + (t.csatRating || 0), 0) / ratedTickets.length
      ).toFixed(1)
    : '5.0';

  const lowStockParts = parts.filter((p) => p.stockQty <= p.minStock);

  const serviceBreakdown = useMemo(() => {
    const types: ServiceType[] = [
      'pm_evap',
      'pm_dehumidifier',
      'cm_repair',
      'survey_install',
      'spare_parts',
    ];
    return types.map((type) => {
      const count = tickets.filter((t) => t.serviceType === type).length;
      const pct = tickets.length ? Math.round((count / tickets.length) * 100) : 0;
      return { type, label: SERVICE_TYPE_META[type].shortLabel, count, pct };
    });
  }, [tickets]);

  return (
    <div className="space-y-6">
      {/* Operations Header */}
      <section className="rounded-2xl bg-gradient-to-r from-[#061A57] via-[#08257B] to-[#0B2054] text-white p-5 sm:p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-200 border border-amber-300/30">
            UTILE SERVICE OPERATIONS CENTER (ADMIN)
          </span>
          <h2 className="mt-2 text-xl sm:text-2xl font-display font-bold">
            ศูนย์ควบคุมงานบริการหลังการขายและทีมวิศวกร
          </h2>
          <p className="text-xs sm:text-sm text-blue-100/85 mt-1">
            ภาพรวมคิวใบงาน PM/CM, การจ่ายงานทีมวิศวกร จป., ใบเสนอราคา และสต็อกอะไหล่แท้ HuTek / Utile
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('tickets')}
            className="px-4 py-2.5 rounded-xl bg-white text-[#08257B] hover:bg-sky-50 text-xs sm:text-sm font-semibold transition cursor-pointer"
          >
            จัดการคิวใบงาน ({openTickets.length})
          </button>
          <button
            type="button"
            onClick={() => onNavigate('schedule')}
            className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs sm:text-sm font-semibold transition cursor-pointer"
          >
            ตารางทีมวิศวกร ({teams.length} ทีม)
          </button>
        </div>
      </section>

      {/* Emergency & Pending Triage Alert Strip */}
      {urgentOrPending.length > 0 && (
        <section className="rounded-2xl bg-red-50 border border-red-200 p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-[#CD332D]">
            <ShieldAlert className="w-5 h-5 shrink-0" />
            <h3 className="font-display font-bold text-sm sm:text-base">
              ใบงานเร่งด่วน / รอจ่ายงาน / รอตรวจ QC ปิดงาน ({urgentOrPending.length} รายการ)
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {urgentOrPending.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onOpenTicket(t.id)}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white hover:bg-red-50/40 border border-red-200 text-left transition cursor-pointer group"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-[11px] font-bold text-[#08257B]">
                      {t.ticketNo}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${PRIORITY_META[t.priority].badgeClass}`}>
                      {PRIORITY_META[t.priority].label}
                    </span>
                    <span className="text-[11px] text-[#474747] truncate">{t.companyName}</span>
                  </div>
                  <p className="text-xs font-semibold text-[#202020] truncate mt-1">{t.subject}</p>
                </div>
                <span className="text-xs font-bold text-[#CD332D] inline-flex items-center gap-1 shrink-0">
                  จ่ายงาน <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 4 Admin KPI Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          {
            label: 'ใบงานค้างดำเนินการ',
            value: openTickets.length,
            sub: `ปิดงานแล้ว ${completedTickets.length} รายการ`,
            icon: ClipboardList,
            color: 'bg-[#EAF2FB] text-[#08257B]',
          },
          {
            label: 'มูลค่าใบเสนอราคารวม',
            value: `${(quotedRevenue / 1000).toFixed(1)}K`,
            sub: `${quotedRevenue.toLocaleString()} บาท (+ สัญญา MA)`,
            icon: Banknote,
            color: 'bg-sky-100 text-[#0071AE]',
          },
          {
            label: 'พนักงาน / ลูกค้าองค์กร',
            value: `${users.length} / ${customers.length}`,
            sub: `Staff ${users.filter((u) => u.role === 'user').length} • Admin ${users.filter((u) => u.role === 'admin').length} • ลูกค้า ${customers.length}`,
            icon: Users,
            color: 'bg-indigo-100 text-indigo-800',
          },
          {
            label: 'คะแนน CSAT เฉลี่ย',
            value: `${avgCsat} / 5`,
            sub: 'SLA On-Time 96.4%',
            icon: Star,
            color: 'bg-emerald-100 text-[#1F7A13]',
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white rounded-2xl border border-[#DCE3F0] p-4 shadow-xs flex flex-col justify-between"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#474747]">{kpi.label}</span>
                <span className={`p-2 rounded-xl shrink-0 ${kpi.color}`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3">
                <p className="text-2xl sm:text-3xl font-display font-bold text-[#08257B]">
                  {kpi.value}
                </p>
                <p className="text-[11px] text-[#474747] mt-0.5">{kpi.sub}</p>
              </div>
            </div>
          );
        })}
      </section>

      {/* Main Analytics & Live Ops Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left 7 cols: Active Tickets Table/Cards + Service Mix */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white rounded-2xl border border-[#DCE3F0] p-4 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3.5">
              <h3 className="font-display font-bold text-base text-[#08257B]">
                ใบงานล่าสุดทั้งหมด
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('tickets')}
                className="text-xs font-semibold text-[#0071AE] hover:underline cursor-pointer"
              >
                เปิด Kanban / จัดการทั้งหมด
              </button>
            </div>
            <div className="space-y-2.5">
              {tickets.slice(0, 5).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onOpenTicket(t.id)}
                  className="w-full text-left p-3 rounded-xl border border-[#DCE3F0] hover:border-[#08257B]/50 hover:bg-[#F4F7FC]/60 transition cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-xs font-bold text-[#08257B]">
                        {t.ticketNo}
                      </span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${SERVICE_TYPE_META[t.serviceType].badgeClass}`}>
                        {SERVICE_TYPE_META[t.serviceType].shortLabel}
                      </span>
                      <span className="text-[11px] text-[#474747] truncate">{t.companyName}</span>
                    </div>
                    <p className="text-xs sm:text-sm font-semibold text-[#202020] truncate mt-1">
                      {t.subject}
                    </p>
                  </div>
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border self-start sm:self-center shrink-0 ${TICKET_STATUS_META[t.status].badgeClass}`}
                  >
                    {TICKET_STATUS_META[t.status].label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Service Mix Breakdown */}
          <div className="bg-white rounded-2xl border border-[#DCE3F0] p-4 sm:p-5 shadow-xs">
            <h3 className="font-display font-bold text-base text-[#08257B] mb-3.5">
              สัดส่วนประเภทงานบริการ (Service Mix)
            </h3>
            <div className="space-y-3">
              {serviceBreakdown.map((item) => (
                <div key={item.type}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-[#333333]">{item.label}</span>
                    <span className="font-bold text-[#08257B]">
                      {item.count} งาน ({item.pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#F4F7FC] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#08257B] to-[#0071AE]"
                      style={{ width: `${Math.max(item.pct, 4)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 5 cols: Engineer Teams Status + Low Stock Alerts */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-2xl border border-[#DCE3F0] p-4 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3.5">
              <h3 className="font-display font-bold text-base text-[#08257B]">
                สถานะทีมวิศวกรภาคสนาม (Certified จป.)
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('schedule')}
                className="text-xs font-semibold text-[#0071AE] hover:underline cursor-pointer"
              >
                ตารางงาน
              </button>
            </div>
            <div className="space-y-2.5">
              {teams.map((tm) => (
                <div
                  key={tm.id}
                  className="p-3 rounded-xl bg-[#F4F7FC] border border-[#DCE3F0] space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-[#08257B]">{tm.name}</p>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                        tm.status === 'available'
                          ? 'bg-emerald-100 text-[#1F7A13]'
                          : tm.status === 'on_site'
                            ? 'bg-sky-100 text-[#0071AE]'
                            : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {tm.status === 'available'
                        ? 'พร้อมจ่ายงาน'
                        : tm.status === 'on_site'
                          ? 'ปฏิบัติงานหน้างาน'
                          : 'Standby'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#333333]">{tm.leadEngineer} ({tm.membersCount} นาย)</p>
                  <p className="text-[10px] text-[#474747]">{tm.safetyCert} • {tm.zone}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#DCE3F0] p-4 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display font-bold text-base text-[#08257B] flex items-center gap-2">
                <Package className="w-4 h-4 text-amber-600" />
                แจ้งเตือนสต็อกอะไหล่ใกล้หมด ({lowStockParts.length})
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('inventory')}
                className="text-xs font-semibold text-[#0071AE] hover:underline cursor-pointer"
              >
                คลังอะไหล่
              </button>
            </div>
            {lowStockParts.length === 0 ? (
              <p className="text-xs text-[#1F7A13] flex items-center gap-1.5 py-2">
                <CheckCircle2 className="w-4 h-4" />
                อะไหล่ทุกรายการอยู่ในเกณฑ์ปกติ
              </p>
            ) : (
              <div className="space-y-2">
                {lowStockParts.map((p) => (
                  <div
                    key={p.id}
                    className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[#202020] truncate">{p.name}</p>
                      <p className="text-[11px] text-amber-800">
                        รหัส {p.sku} • ขั้นต่ำ {p.minStock} {p.unit}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 font-bold text-[#CD332D] shrink-0">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      เหลือ {p.stockQty}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
