import React, { useMemo, useState } from 'react';
import { ArrowRight, PlusCircle, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PRIORITY_META, SERVICE_TYPE_META, TICKET_STATUS_META } from '../../data/seedData';
import type { TicketStatus } from '../../types';

interface UserTicketsViewProps {
  onOpenTicket: (ticketId: string) => void;
  onNewRequest: () => void;
}

const FILTERS: Array<{ id: 'all' | 'field' | 'quoted' | TicketStatus; label: string }> = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'field', label: 'งานหน้างาน (รอเข้า/กำลังทำ)' },
  { id: 'quoted', label: 'ติดตามใบ PO ลูกค้า' },
  { id: 'pending_signoff', label: 'รอ Admin ตรวจปิดงาน' },
  { id: 'completed', label: 'ปิดงานแล้ว' },
];

/** Internal Staff Job Queue & Field Execution View (Role: user) */
export const UserTicketsView: React.FC<UserTicketsViewProps> = ({ onOpenTicket, onNewRequest }) => {
  const { currentUser, tickets } = useApp();
  const [scope, setScope] = useState<'mine' | 'all'>('mine');
  const [filter, setFilter] = useState<'all' | 'field' | 'quoted' | TicketStatus>('all');
  const [query, setQuery] = useState('');

  const filteredTickets = useMemo(() => {
    const base =
      scope === 'all'
        ? tickets
        : tickets.filter(
            (t) =>
              t.assignedStaffId === currentUser?.id ||
              (currentUser?.teamId && t.assignedTeamId === currentUser.teamId) ||
              t.createdByUserId === currentUser?.id
          );

    return base.filter((t) => {
      if (filter === 'field' && t.status !== 'scheduled' && t.status !== 'in_progress') {
        return false;
      }
      if (filter === 'quoted' && t.status !== 'quoted') return false;
      if (filter === 'pending_signoff' && t.status !== 'pending_signoff') return false;
      if (filter === 'completed' && t.status !== 'completed') return false;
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
  }, [tickets, currentUser, scope, filter, query]);

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="bg-white rounded-2xl border border-[#DCE3F0] p-4 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row gap-2.5 flex-1">
            <div className="inline-flex rounded-xl bg-[#F4F7FC] p-1 border border-[#DCE3F0] shrink-0 self-start">
              <button
                type="button"
                onClick={() => setScope('mine')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  scope === 'mine' ? 'bg-[#08257B] text-white' : 'text-[#474747]'
                }`}
              >
                งานของฉัน / ทีมฉัน
              </button>
              <button
                type="button"
                onClick={() => setScope('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  scope === 'all' ? 'bg-[#08257B] text-white' : 'text-[#474747]'
                }`}
              >
                งานทั้งหมดในบริษัท ({tickets.length})
              </button>
            </div>
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ค้นหาเลขใบงาน, ชื่อลูกค้า, รุ่นเครื่อง..."
                className="w-full pl-10 pr-3.5 py-2 text-sm rounded-xl border border-[#CBD5E1] focus:border-[#08257B] outline-none"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={onNewRequest}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#08257B] hover:bg-[#061A57] text-white text-xs sm:text-sm font-semibold cursor-pointer shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            รับเรื่องลูกค้า / เปิดใบงาน
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                filter === f.id
                  ? 'bg-[#08257B] text-white'
                  : 'bg-[#F4F7FC] text-[#474747] hover:bg-[#EAF2FB] hover:text-[#08257B]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {filteredTickets.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#DCE3F0] p-10 text-center space-y-2">
          <p className="font-display font-bold text-[#08257B]">ไม่พบใบงานที่ตรงกับเงื่อนไข</p>
          <p className="text-xs text-[#474747]">
            ลองสลับดู "งานทั้งหมดในบริษัท" หรือกดเปิดใบงานรับเรื่องลูกค้าใหม่
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden lg:block bg-white rounded-2xl border border-[#DCE3F0] overflow-hidden shadow-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F4F7FC] border-b border-[#DCE3F0] text-xs text-[#08257B]">
                  <th className="py-3 px-4 font-bold">เลขใบงาน</th>
                  <th className="py-3 px-4 font-bold">ลูกค้า / สถานที่</th>
                  <th className="py-3 px-4 font-bold">บริการ / หัวข้อ</th>
                  <th className="py-3 px-4 font-bold">Checklist</th>
                  <th className="py-3 px-4 font-bold">สถานะ</th>
                  <th className="py-3 px-4 font-bold">กำหนดเข้างาน</th>
                  <th className="py-3 px-4 font-bold text-right">ปฏิบัติงาน</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE3F0] text-xs">
                {filteredTickets.map((t) => {
                  const st = TICKET_STATUS_META[t.status];
                  const sv = SERVICE_TYPE_META[t.serviceType];
                  const pr = PRIORITY_META[t.priority];
                  const doneChk = t.checklist.filter((c) => c.checked).length;
                  return (
                    <tr
                      key={t.id}
                      onClick={() => onOpenTicket(t.id)}
                      className="hover:bg-[#F4F7FC]/75 transition cursor-pointer"
                    >
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="font-mono font-bold text-[#08257B] block">
                          {t.ticketNo}
                        </span>
                        <span className={`inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${pr.badgeClass}`}>
                          {pr.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 max-w-[200px]">
                        <p className="font-bold text-[#202020] truncate">{t.companyName}</p>
                        <p className="text-[11px] text-[#474747] truncate">{t.siteLocation}</p>
                      </td>
                      <td className="py-3.5 px-4 max-w-xs">
                        <span className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded border mb-1 ${sv.badgeClass}`}>
                          {sv.shortLabel}
                        </span>
                        <p className="font-semibold text-[#202020] line-clamp-1">{t.subject}</p>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#08257B] whitespace-nowrap">
                        {doneChk}/{t.checklist.length} ข้อ
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${st.badgeClass}`}>
                          {st.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-[#474747]">
                        {t.scheduledDate || t.preferredDate}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 text-[#0071AE] font-semibold">
                          เปิดบันทึกงาน <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile & Tablet Cards */}
          <div className="lg:hidden space-y-3">
            {filteredTickets.map((t) => {
              const st = TICKET_STATUS_META[t.status];
              const sv = SERVICE_TYPE_META[t.serviceType];
              const pr = PRIORITY_META[t.priority];
              const doneChk = t.checklist.filter((c) => c.checked).length;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onOpenTicket(t.id)}
                  className="w-full text-left bg-white rounded-2xl border border-[#DCE3F0] p-4 shadow-xs space-y-2.5 cursor-pointer"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#08257B]">
                        {t.ticketNo}
                      </span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${pr.badgeClass}`}>
                        {pr.label}
                      </span>
                    </div>
                    <span className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${st.badgeClass}`}>
                      {st.label}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#0071AE]">{t.companyName}</p>
                    <p className="text-sm font-bold text-[#202020] mt-0.5">{t.subject}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#474747]">
                    <span className={`px-2 py-0.5 rounded border font-semibold ${sv.badgeClass}`}>
                      {sv.shortLabel}
                    </span>
                    <span>• Checklist {doneChk}/{t.checklist.length}</span>
                  </div>
                  <div className="pt-2 border-t border-[#DCE3F0] flex items-center justify-between text-xs">
                    <span className="text-[#474747]">
                      นัดเข้างาน:{' '}
                      <strong className="text-[#08257B]">{t.scheduledDate || t.preferredDate}</strong>
                    </span>
                    <span className="text-[#0071AE] font-semibold inline-flex items-center gap-1">
                      เปิดหน้างาน <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
