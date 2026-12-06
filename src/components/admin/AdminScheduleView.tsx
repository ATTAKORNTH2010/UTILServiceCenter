import React from 'react';
import { CalendarClock, MapPin, Phone, ShieldCheck, Wrench } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SYSTEM_CATEGORY_META, TICKET_STATUS_META } from '../../data/seedData';

interface AdminScheduleViewProps {
  onOpenTicket: (ticketId: string) => void;
}

export const AdminScheduleView: React.FC<AdminScheduleViewProps> = ({ onOpenTicket }) => {
  const { teams, tickets, equipment } = useApp();

  const scheduledTickets = tickets.filter(
    (t) => t.status === 'scheduled' || t.status === 'in_progress'
  );

  return (
    <div className="space-y-6">
      {/* Certified Teams Directory */}
      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-display font-bold text-[#08257B]">
            ทีมวิศวกรและช่างบริการภาคสนาม Utile (ประสบการณ์ &gt; 10 ปี พร้อม Certificate จป.)
          </h2>
          <p className="text-xs text-[#474747]">
            รองรับงานเข้าโรงงานอุตสาหกรรม ฟาร์มระบบปิด และห้อง Clean Room ที่ต้องใช้ใบรับรองความปลอดภัย
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {teams.map((tm) => {
            const activeCount = tickets.filter(
              (t) => t.assignedTeamId === tm.id && t.status !== 'completed'
            ).length;
            return (
              <div
                key={tm.id}
                className="bg-white rounded-2xl border border-[#DCE3F0] p-4 sm:p-5 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display font-bold text-sm sm:text-base text-[#08257B]">
                      {tm.name}
                    </h3>
                    <p className="text-xs font-semibold text-[#202020] mt-0.5">
                      หัวหน้าทีม: {tm.leadEngineer} (สมาชิก {tm.membersCount} คน)
                    </p>
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                      tm.status === 'available'
                        ? 'bg-emerald-100 text-[#1F7A13]'
                        : tm.status === 'on_site'
                          ? 'bg-sky-100 text-[#0071AE]'
                          : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {tm.status === 'available'
                      ? 'ว่างพร้อมออกงาน'
                      : tm.status === 'on_site'
                        ? 'กำลังปฏิบัติงาน'
                        : 'Standby'}
                  </span>
                </div>

                <p className="text-xs text-[#474747] bg-[#F4F7FC] p-2.5 rounded-xl">
                  <strong className="text-[#08257B]">ความเชี่ยวชาญ:</strong> {tm.specialty}
                </p>

                <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[#474747]">
                  <span className="inline-flex items-center gap-1.5 text-[#1F7A13] font-medium">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {tm.safetyCert}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#0071AE]" />
                    {tm.zone}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#0071AE]" />
                    {tm.phone}
                  </span>
                </div>

                <div className="pt-2 border-t border-[#DCE3F0] flex items-center justify-between text-xs">
                  <span className="text-[#474747]">ใบงานที่รับผิดชอบปัจจุบัน</span>
                  <span className="font-bold text-[#08257B]">{activeCount} ใบงาน</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Scheduled Field Jobs + Upcoming Customer PM Radar */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#DCE3F0] p-4 sm:p-5 shadow-xs">
          <h3 className="font-display font-bold text-base text-[#08257B] flex items-center gap-2 mb-4">
            <Wrench className="w-4 h-4 text-[#0071AE]" />
            ตารางนัดเข้าหน้างานที่ยืนยันแล้ว ({scheduledTickets.length})
          </h3>
          {scheduledTickets.length === 0 ? (
            <p className="text-xs text-[#474747] py-6 text-center">ยังไม่มีคิวนัดหมายหน้างาน</p>
          ) : (
            <div className="space-y-3">
              {scheduledTickets.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onOpenTicket(t.id)}
                  className="w-full text-left p-3.5 rounded-xl bg-[#F4F7FC] hover:bg-[#EAF2FB] border border-[#DCE3F0] transition cursor-pointer space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#08257B]">
                      {t.scheduledDate || t.preferredDate}
                    </span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${TICKET_STATUS_META[t.status].badgeClass}`}>
                      {TICKET_STATUS_META[t.status].label}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-[#202020]">
                    {t.ticketNo} — {t.companyName}
                  </p>
                  <p className="text-xs text-[#474747] line-clamp-1">{t.subject}</p>
                  <p className="text-[11px] text-[#0071AE] font-medium">
                    ทีม: {t.assignedTeamName || 'รอระบุทีม'}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#DCE3F0] p-4 sm:p-5 shadow-xs">
          <h3 className="font-display font-bold text-base text-[#08257B] flex items-center gap-2 mb-4">
            <CalendarClock className="w-4 h-4 text-amber-600" />
            เรดาร์รอบบำรุงรักษา (PM Radar ลูกค้าทั้งหมด)
          </h3>
          <div className="space-y-2.5">
            {equipment.map((eq) => (
              <div
                key={eq.id}
                className="p-3 rounded-xl border border-[#DCE3F0] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[11px] font-bold text-[#08257B]">{eq.code}</span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${SYSTEM_CATEGORY_META[eq.category].colorClass}`}>
                      {SYSTEM_CATEGORY_META[eq.category].shortLabel}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#202020] truncate mt-1">{eq.name}</p>
                  <p className="text-[11px] text-[#474747] truncate">{eq.companyName}</p>
                </div>
                <div className="sm:text-right shrink-0">
                  <p className="text-[11px] text-[#474747]">รอบ PM ถัดไป</p>
                  <p className="text-xs font-bold text-[#08257B]">{eq.nextPmDate}</p>
                  <span
                    className={`inline-block mt-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      eq.status === 'alert'
                        ? 'bg-red-100 text-[#CD332D]'
                        : eq.status === 'pm_due'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-50 text-[#1F7A13]'
                    }`}
                  >
                    {eq.status === 'alert'
                      ? 'แจ้งเตือนผิดปกติ'
                      : eq.status === 'pm_due'
                        ? 'ใกล้ถึงกำหนด PM'
                        : 'ปกติ'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
