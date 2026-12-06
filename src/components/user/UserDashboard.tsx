import React, { useMemo } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calculator,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  HardHat,
  Package,
  PlayCircle,
  PlusCircle,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PRIORITY_META, SERVICE_TYPE_META, TICKET_STATUS_META } from '../../data/seedData';
import type { ServiceType } from '../../types';
import type { NavTabId } from '../AppShell';

interface UserDashboardProps {
  onNavigate: (tab: NavTabId, presetService?: ServiceType) => void;
  onOpenTicket: (ticketId: string) => void;
}

/** Internal Company Staff Workspace Dashboard (Role: user) */
export const UserDashboard: React.FC<UserDashboardProps> = ({ onNavigate, onOpenTicket }) => {
  const { currentUser, tickets, equipment, parts } = useApp();

  const myAssignedTickets = useMemo(() => {
    if (!currentUser) return [];
    return tickets.filter(
      (t) =>
        t.assignedStaffId === currentUser.id ||
        (currentUser.teamId && t.assignedTeamId === currentUser.teamId) ||
        t.createdByUserId === currentUser.id
    );
  }, [tickets, currentUser]);

  const activeAssigned = myAssignedTickets.filter((t) => t.status !== 'completed');
  const inProgressOrScheduled = activeAssigned.filter(
    (t) => t.status === 'in_progress' || t.status === 'scheduled'
  );
  const quotedFollowUp = activeAssigned.filter((t) => t.status === 'quoted');
  const completedCount = myAssignedTickets.filter((t) => t.status === 'completed').length;
  const pmDueEquipment = equipment.filter((e) => e.status === 'pm_due' || e.status === 'alert');
  const lowStockCount = parts.filter((p) => p.stockQty <= p.minStock).length;

  return (
    <div className="space-y-6">
      {/* Staff Welcome Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-[#061A57] via-[#08257B] to-[#0071AE] text-white p-5 sm:p-6 shadow-sm relative overflow-hidden">
        <div className="pointer-events-none absolute -right-12 -top-12 w-56 h-56 rounded-full bg-white/10 blur-2xl" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/15 text-sky-200">
                <HardHat className="w-3.5 h-3.5" />
                {currentUser?.employeeCode} • STAFF WORKSPACE
              </span>
              {currentUser?.safetyCert && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-emerald-400/20 text-emerald-100">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {currentUser.safetyCert}
                </span>
              )}
            </div>
            <h2 className="mt-2 text-xl sm:text-2xl font-display font-bold">
              สวัสดีคุณ{currentUser?.fullName}
            </h2>
            <p className="text-xs sm:text-sm text-blue-100/90 mt-1">
              {currentUser?.position} • {currentUser?.department}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('new_request')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#08257B] hover:bg-sky-50 font-semibold text-xs sm:text-sm shadow-xs transition cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              รับเรื่องลูกค้า / เปิดใบงาน
            </button>
            <button
              type="button"
              onClick={() => onNavigate('advisor')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 font-semibold text-xs sm:text-sm transition cursor-pointer"
            >
              <Calculator className="w-4 h-4" />
              คำนวณสเปคให้ลูกค้า
            </button>
          </div>
        </div>
      </section>

      {/* Active Field / Follow-Up Callout */}
      {(inProgressOrScheduled.length > 0 || quotedFollowUp.length > 0) && (
        <section className="rounded-2xl bg-[#EAF2FB] border border-[#08257B]/20 p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-[#08257B]">
            <PlayCircle className="w-5 h-5 text-[#0071AE] shrink-0" />
            <h3 className="font-display font-bold text-sm sm:text-base">
              งานหน้างานและรายการติดตามลูกค้าของคุณ ({inProgressOrScheduled.length + quotedFollowUp.length} งาน)
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {[...inProgressOrScheduled, ...quotedFollowUp].slice(0, 4).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onOpenTicket(t.id)}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white hover:border-[#08257B] border border-[#DCE3F0] text-left transition cursor-pointer group"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-[11px] font-bold text-[#08257B]">
                      {t.ticketNo}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${TICKET_STATUS_META[t.status].badgeClass}`}>
                      {TICKET_STATUS_META[t.status].label}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-[#202020] truncate mt-1">{t.companyName}</p>
                  <p className="text-[11px] text-[#474747] truncate">{t.subject}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#08257B] shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 4 Staff KPI Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          {
            label: 'งานที่ได้รับมอบหมาย (ค้างทำ)',
            value: activeAssigned.length,
            unit: 'ใบงาน',
            icon: ClipboardCheck,
            color: 'text-[#08257B] bg-[#EAF2FB]',
          },
          {
            label: 'กำลังปฏิบัติงาน / รอเข้าพื้นที่',
            value: inProgressOrScheduled.length,
            unit: 'งานหน้างาน',
            icon: Wrench,
            color: 'text-[#0071AE] bg-sky-100',
          },
          {
            label: 'ปิดงานสำเร็จแล้ว',
            value: completedCount,
            unit: 'ใบงาน',
            icon: CheckCircle2,
            color: 'text-[#1F7A13] bg-emerald-100',
          },
          {
            label: 'อะไหล่สต็อกใกล้หมด',
            value: lowStockCount,
            unit: 'รายการ',
            icon: Package,
            color: 'text-amber-700 bg-amber-100',
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white rounded-2xl border border-[#DCE3F0] p-4 shadow-xs flex flex-col justify-between"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#474747] leading-tight">{kpi.label}</span>
                <span className={`p-2 rounded-xl shrink-0 ${kpi.color}`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-2xl sm:text-3xl font-display font-bold text-[#08257B]">
                  {kpi.value}
                </span>
                <span className="text-xs text-[#474747]">{kpi.unit}</span>
              </div>
            </div>
          );
        })}
      </section>

      {/* Quick Internal Tools */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display font-bold text-base sm:text-lg text-[#08257B]">
            เปิดใบงานรับเรื่องลูกค้าด่วน (Staff Intake Shortcuts)
          </h3>
          <span className="text-xs text-[#0071AE] font-medium">สำหรับเจ้าหน้าที่รับสาย / LINE @utile / วิศวกร</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {[
            {
              type: 'pm_evap' as ServiceType,
              title: 'รับนัด PM ล้างระบบ Evap',
              desc: 'เตรียม DIOXID 6000 + Ozone และใบตรวจเช็ค 10 จุดมาตรฐาน',
              icon: Sparkles,
            },
            {
              type: 'pm_dehumidifier' as ServiceType,
              title: 'รับนัด PM Dehumidifier / Cleanroom',
              desc: 'ใบตรวจเช็ค 8 จุด ล้างวงล้อ Desiccant, ฟิลเตอร์, Bearing',
              icon: ClipboardCheck,
            },
            {
              type: 'cm_repair' as ServiceType,
              title: 'เปิดใบแจ้งซ่อมฉุกเฉิน (CM)',
              desc: 'ลูกค้าแจ้งด่วนสายด่วน 095-368-3813 ความชื้นเกิน/ลมไม่เย็น',
              icon: AlertCircle,
            },
            {
              type: 'survey_install' as ServiceType,
              title: 'นัดสำรวจหน้างาน / อะไหล่',
              desc: 'ลูกค้าขอติดตั้ง Evap/Cleanroom ใหม่ หรือเปลี่ยน CeLPad',
              icon: Wrench,
            },
          ].map((svc) => {
            const Icon = svc.icon;
            return (
              <button
                key={svc.type}
                type="button"
                onClick={() => onNavigate('new_request', svc.type)}
                className="bg-white rounded-2xl border border-[#DCE3F0] hover:border-[#08257B] p-4 text-left shadow-xs hover:shadow-md transition cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#EAF2FB] text-[#08257B] flex items-center justify-center group-hover:bg-[#08257B] group-hover:text-white transition">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="mt-3 font-display font-bold text-sm text-[#08257B]">{svc.title}</h4>
                  <p className="mt-1 text-xs text-[#474747] leading-relaxed">{svc.desc}</p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#0071AE]">
                  เปิดฟอร์มรับเรื่อง <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Bottom 2-Col: Assigned Queue + Customer PM Radar */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-[#DCE3F0] p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-bold text-base text-[#08257B]">
              คิวใบงานของฉัน / ทีมของฉัน ({myAssignedTickets.length})
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('tickets')}
              className="text-xs font-semibold text-[#0071AE] hover:underline cursor-pointer"
            >
              ดูงานทั้งหมด
            </button>
          </div>

          <div className="space-y-3">
            {(myAssignedTickets.length > 0 ? myAssignedTickets : tickets).slice(0, 4).map((t) => {
              const st = TICKET_STATUS_META[t.status];
              const sv = SERVICE_TYPE_META[t.serviceType];
              const pr = PRIORITY_META[t.priority];
              const checked = t.checklist.filter((c) => c.checked).length;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onOpenTicket(t.id)}
                  className="w-full text-left p-3.5 rounded-xl border border-[#DCE3F0] hover:border-[#08257B]/50 hover:bg-[#F4F7FC]/60 transition cursor-pointer"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-xs font-bold text-[#08257B]">
                        {t.ticketNo}
                      </span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${sv.badgeClass}`}>
                        {sv.shortLabel}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${pr.badgeClass}`}>
                        {pr.label}
                      </span>
                    </div>
                    <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${st.badgeClass}`}>
                      {st.label}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs sm:text-sm font-bold text-[#202020]">{t.companyName}</p>
                  <p className="text-xs text-[#474747] mt-0.5">{t.subject}</p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#474747]">
                    <span>นัดหมาย: {t.scheduledDate || t.preferredDate}</span>
                    <span className="font-semibold text-[#08257B]">
                      Checklist หน้างาน: {checked}/{t.checklist.length} ข้อ
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl border border-[#DCE3F0] p-4 sm:p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-base text-[#08257B] flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-amber-600" />
                เครื่องลูกค้าครบกำหนด PM ({pmDueEquipment.length})
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('equipment')}
                className="text-xs font-semibold text-[#0071AE] hover:underline cursor-pointer"
              >
                ฐานข้อมูลลูกค้า
              </button>
            </div>
            <div className="space-y-3">
              {pmDueEquipment.map((eq) => (
                <div
                  key={eq.id}
                  className="p-3 rounded-xl bg-[#F4F7FC] border border-[#DCE3F0] space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold text-[#08257B]">{eq.code}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        eq.status === 'alert'
                          ? 'bg-red-100 text-[#CD332D]'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {eq.status === 'alert' ? 'แจ้งเตือนด่วน' : 'ถึงรอบ PM'}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-[#202020] truncate">{eq.companyName}</p>
                  <p className="text-[11px] text-[#474747] truncate">{eq.name}</p>
                  <p className="text-[11px] text-[#0071AE] font-semibold">
                    กำหนด PM: {eq.nextPmDate}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('inventory')}
            className="mt-4 w-full py-2.5 rounded-xl bg-[#EAF2FB] hover:bg-[#08257B] text-[#08257B] hover:text-white text-xs font-semibold transition cursor-pointer"
          >
            ตรวจสอบสต็อกอะไหล่ก่อนออกหน้างาน
          </button>
        </div>
      </section>
    </div>
  );
};
