import React, { useMemo, useState } from 'react';
import { ArrowRight, Kanban, List, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PRIORITY_META, SERVICE_TYPE_META, TICKET_STATUS_META } from '../../data/seedData';
import type { ServiceType, TicketPriority, TicketStatus } from '../../types';

interface AdminTicketsViewProps {
  onOpenTicket: (ticketId: string) => void;
}

const KANBAN_COLS: TicketStatus[] = [
  'pending_review',
  'quoted',
  'scheduled',
  'in_progress',
  'pending_signoff',
  'completed',
];

export const AdminTicketsView: React.FC<AdminTicketsViewProps> = ({ onOpenTicket }) => {
  const { tickets } = useApp();
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | ServiceType>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TicketPriority>('all');

  const filtered = useMemo(() => {
    return tickets.filter((t) => {
      if (typeFilter !== 'all' && t.serviceType !== typeFilter) return false;
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        return (
          t.ticketNo.toLowerCase().includes(q) ||
          t.companyName.toLowerCase().includes(q) ||
          t.subject.toLowerCase().includes(q) ||
          t.equipmentName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [tickets, query, typeFilter, priorityFilter]);

  return (
    <div className="space-y-4">
      {/* Filter & View Switcher Toolbar */}
      <div className="bg-white rounded-2xl border border-[#DCE3F0] p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row gap-2.5 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ค้นหาเลขใบงาน, ชื่อบริษัท, รุ่นเครื่อง..."
              className="w-full pl-10 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-[#CBD5E1] focus:border-[#08257B] outline-none"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'all' | ServiceType)}
            className="px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] bg-white outline-none"
          >
            <option value="all">ทุกประเภทบริการ</option>
            {Object.entries(SERVICE_TYPE_META).map(([k, v]) => (
              <option key={k} value={k}>
                {v.shortLabel}
              </option>
            ))}
          </select>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as 'all' | TicketPriority)}
            className="px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] bg-white outline-none"
          >
            <option value="all">ทุกระดับความเร่งด่วน</option>
            <option value="emergency">ฉุกเฉิน 24 ชม.</option>
            <option value="urgent">ด่วน</option>
            <option value="normal">ปกติ</option>
          </select>
        </div>

        <div className="inline-flex rounded-xl bg-[#F4F7FC] p-1 border border-[#DCE3F0] self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('kanban')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              viewMode === 'kanban' ? 'bg-[#08257B] text-white' : 'text-[#474747]'
            }`}
          >
            <Kanban className="w-3.5 h-3.5" />
            Kanban Board
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              viewMode === 'list' ? 'bg-[#08257B] text-white' : 'text-[#474747]'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            รายการ/ตาราง
          </button>
        </div>
      </div>

      <p className="text-xs text-[#474747] px-1">
        คลิกที่ใบงานเพื่อ <strong>ออกใบเสนอราคา / จ่ายงานทีมวิศวกร / บันทึก Digital Checklist 12+8 จุด</strong> และส่งมอบรายงานให้ลูกค้า
      </p>

      {viewMode === 'kanban' ? (
        <div className="overflow-x-auto pb-3">
          <div className="flex gap-3.5 min-w-[1180px]">
            {KANBAN_COLS.map((statusKey) => {
              const meta = TICKET_STATUS_META[statusKey];
              const colTickets = filtered.filter((t) => t.status === statusKey);
              return (
                <div
                  key={statusKey}
                  className="w-72 shrink-0 bg-[#EAF2FB]/60 rounded-2xl border border-[#DCE3F0] p-3 flex flex-col max-h-[72vh]"
                >
                  <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[#DCE3F0]">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${meta.dotClass}`} />
                      <h3 className="text-xs font-bold text-[#08257B] truncate">{meta.label}</h3>
                    </div>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white text-[#08257B] border border-[#DCE3F0]">
                      {colTickets.length}
                    </span>
                  </div>

                  <div className="space-y-2.5 overflow-y-auto flex-1 pr-0.5">
                    {colTickets.length === 0 ? (
                      <div className="p-4 text-center text-[11px] text-slate-400 border border-dashed border-slate-300 rounded-xl">
                        ไม่มีใบงานในขั้นตอนนี้
                      </div>
                    ) : (
                      colTickets.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => onOpenTicket(t.id)}
                          className="w-full text-left bg-white hover:border-[#08257B] rounded-xl border border-[#DCE3F0] p-3 shadow-xs transition space-y-2 cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-mono text-[11px] font-bold text-[#08257B]">
                              {t.ticketNo}
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${PRIORITY_META[t.priority].badgeClass}`}>
                              {PRIORITY_META[t.priority].label}
                            </span>
                          </div>
                          <p className="text-xs font-bold text-[#202020] line-clamp-2 leading-snug">
                            {t.subject}
                          </p>
                          <p className="text-[11px] text-[#474747] truncate">{t.companyName}</p>
                          <div className="flex flex-wrap items-center justify-between gap-1 pt-1.5 border-t border-slate-100 text-[10px]">
                            <span className={`px-1.5 py-0.5 rounded border font-semibold ${SERVICE_TYPE_META[t.serviceType].badgeClass}`}>
                              {SERVICE_TYPE_META[t.serviceType].shortLabel}
                            </span>
                            <span className="text-[#474747]">
                              {t.assignedTeamName ? t.leadEngineer?.replace('วิศวกร', 'วศ.') : 'ยังไม่จ่ายงาน'}
                            </span>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden lg:block bg-white rounded-2xl border border-[#DCE3F0] overflow-hidden shadow-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F4F7FC] border-b border-[#DCE3F0] text-xs text-[#08257B]">
                  <th className="py-3 px-4 font-bold">เลขใบงาน</th>
                  <th className="py-3 px-4 font-bold">ลูกค้า / โรงงาน</th>
                  <th className="py-3 px-4 font-bold">ประเภท & หัวข้อ</th>
                  <th className="py-3 px-4 font-bold">ทีมวิศวกร</th>
                  <th className="py-3 px-4 font-bold">สถานะ</th>
                  <th className="py-3 px-4 font-bold text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE3F0] text-xs">
                {filtered.map((t) => (
                  <tr
                    key={t.id}
                    onClick={() => onOpenTicket(t.id)}
                    className="hover:bg-[#F4F7FC]/75 transition cursor-pointer"
                  >
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="font-mono font-bold text-[#08257B] block">{t.ticketNo}</span>
                      <span className={`inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${PRIORITY_META[t.priority].badgeClass}`}>
                        {PRIORITY_META[t.priority].label}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 max-w-[200px]">
                      <p className="font-semibold text-[#202020] truncate">{t.companyName}</p>
                      <p className="text-[11px] text-[#474747] truncate">{t.siteLocation}</p>
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      <span className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded border mb-1 ${SERVICE_TYPE_META[t.serviceType].badgeClass}`}>
                        {SERVICE_TYPE_META[t.serviceType].shortLabel}
                      </span>
                      <p className="font-medium text-[#202020] line-clamp-1">{t.subject}</p>
                    </td>
                    <td className="py-3.5 px-4 text-[#474747]">
                      {t.leadEngineer || <span className="text-amber-700 font-semibold">รอจ่ายงาน</span>}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${TICKET_STATUS_META[t.status].badgeClass}`}>
                        {TICKET_STATUS_META[t.status].label}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 text-[#0071AE] font-semibold">
                        ดำเนินการ <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile & Tablet Cards */}
          <div className="lg:hidden space-y-3">
            {filtered.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onOpenTicket(t.id)}
                className="w-full text-left bg-white rounded-2xl border border-[#DCE3F0] p-4 shadow-xs space-y-2 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-xs font-bold text-[#08257B]">{t.ticketNo}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${PRIORITY_META[t.priority].badgeClass}`}>
                      {PRIORITY_META[t.priority].label}
                    </span>
                  </div>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${TICKET_STATUS_META[t.status].badgeClass}`}>
                    {TICKET_STATUS_META[t.status].label}
                  </span>
                </div>
                <p className="text-sm font-bold text-[#202020]">{t.subject}</p>
                <p className="text-xs text-[#474747]">{t.companyName} • {t.siteLocation}</p>
                <div className="pt-2 border-t border-[#DCE3F0] flex items-center justify-between text-xs">
                  <span className="text-[#474747]">
                    {t.leadEngineer || 'ยังไม่ได้จ่ายงาน'}
                  </span>
                  <span className="text-[#0071AE] font-semibold inline-flex items-center gap-1">
                    เปิดจัดการ <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
