import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  MapPin,
  Phone,
  PlayCircle,
  Plus,
  Printer,
  ShieldCheck,
  Sparkles,
  Star,
  Thermometer,
  Trash2,
  UserCheck,
  Wrench,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  PRIORITY_META,
  SERVICE_TYPE_META,
  SYSTEM_CATEGORY_META,
  TICKET_STATUS_META,
} from '../data/seedData';
import type { ChecklistItem, QuotationItem, ServiceTicket, TicketStatus } from '../types';
import { UtileLogo } from './UtileLogo';

interface TicketDetailModalProps {
  ticketId: string | null;
  onClose: () => void;
}

const FLOW_STEPS: Array<{ status: TicketStatus; label: string }> = [
  { status: 'pending_review', label: 'รับเรื่อง' },
  { status: 'quoted', label: 'เสนอราคา' },
  { status: 'scheduled', label: 'จ่ายงาน' },
  { status: 'in_progress', label: 'ปฏิบัติงาน' },
  { status: 'pending_signoff', label: 'ตรวจ QC' },
  { status: 'completed', label: 'ปิดงาน' },
];

export const TicketDetailModal: React.FC<TicketDetailModalProps> = ({ ticketId, onClose }) => {
  const {
    currentUser,
    tickets,
    teams,
    issueQuotation,
    recordCustomerPoApproval,
    assignTeamAndSchedule,
    checkInStartJob,
    updateTicketChecklistAndReadings,
    approveCloseTicket,
  } = useApp();

  const ticket: ServiceTicket | undefined = tickets.find((t) => t.id === ticketId);
  const isAdmin = currentUser?.role === 'admin';

  const [tab, setTab] = useState<'overview' | 'checklist'>('overview');

  // Admin quotation builder state
  const [maCovered, setMaCovered] = useState(false);
  const [quoteItems, setQuoteItems] = useState<QuotationItem[]>([]);
  const [quoteNote, setQuoteNote] = useState('ราคายังไม่รวม VAT 7% รับประกันงานบริการ 6 เดือน');

  // Record Customer PO approval (Staff or Admin)
  const [poRefInput, setPoRefInput] = useState('');

  // Admin dispatch state
  const [selectedTeamId, setSelectedTeamId] = useState(teams[0]?.id || 'team-1');
  const [scheduleDateTime, setScheduleDateTime] = useState('2026-12-08 09:00');

  // Field Engineer / Staff checklist & readings state (editable by both Staff & Admin while not completed)
  const [editChecklist, setEditChecklist] = useState<ChecklistItem[]>([]);
  const [dioxidUsed, setDioxidUsed] = useState(false);
  const [ozoneUsed, setOzoneUsed] = useState(false);
  const [beforeTemp, setBeforeTemp] = useState('');
  const [beforeRh, setBeforeRh] = useState('');
  const [beforeAmp, setBeforeAmp] = useState('');
  const [afterTemp, setAfterTemp] = useState('');
  const [afterRh, setAfterRh] = useState('');
  const [afterAmp, setAfterAmp] = useState('');
  const [afterPadNote, setAfterPadNote] = useState('');
  const [engSummary, setEngSummary] = useState('');
  const [customerSignedBy, setCustomerSignedBy] = useState('');
  const [rating, setRating] = useState(5);
  const [customerFeedback, setCustomerFeedback] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  useEffect(() => {
    if (!ticket) return;
    setEditChecklist(ticket.checklist.map((c) => ({ ...c })));
    setDioxidUsed(Boolean(ticket.dioxid6000Used));
    setOzoneUsed(Boolean(ticket.ozoneUsed));
    setBeforeTemp(ticket.beforeReadings?.tempC?.toString() || '');
    setBeforeRh(ticket.beforeReadings?.humidityRh?.toString() || '');
    setBeforeAmp(ticket.beforeReadings?.currentAmp?.toString() || '');
    setAfterTemp(ticket.afterReadings?.tempC?.toString() || '');
    setAfterRh(ticket.afterReadings?.humidityRh?.toString() || '');
    setAfterAmp(ticket.afterReadings?.currentAmp?.toString() || '');
    setAfterPadNote(ticket.afterReadings?.padOrRotorNote || '');
    setEngSummary(ticket.engineerSummary || '');
    setCustomerSignedBy(ticket.signedBy || ticket.customerName || '');
    setRating(ticket.csatRating || 5);
    setCustomerFeedback(ticket.customerFeedback || '');
    setPoRefInput(ticket.quotation?.customerPoRef || '');
    setSelectedTeamId(ticket.assignedTeamId || teams[0]?.id || 'team-1');
    setScheduleDateTime(ticket.scheduledDate || `${ticket.preferredDate} 09:00`);
    setMaCovered(ticket.quotation?.maCovered ?? false);
    if (ticket.quotation?.items?.length) {
      setQuoteItems(ticket.quotation.items.map((i) => ({ ...i })));
    } else {
      setQuoteItems([
        {
          id: `q-${Date.now()}`,
          description:
            ticket.serviceType === 'pm_evap'
              ? 'บริการล้างระบบ Evap + พ่นฆ่าเชื้อ DIOXID 6000 & บำบัด Ozone'
              : ticket.serviceType === 'pm_dehumidifier'
                ? 'บริการ PM เครื่องลดความชื้น Dehumidifier (8 จุดตรวจมาตรฐาน)'
                : 'ค่าบริการวิศวกรเข้าตรวจสอบและซ่อมแซมหน้างาน',
          qty: 1,
          unit: 'งาน',
          unitPrice: 5500,
        },
      ]);
    }
    setTab(
      ticket.status === 'in_progress' || ticket.status === 'pending_signoff'
        ? 'checklist'
        : 'overview'
    );
    setToastMsg('');
  }, [ticket?.id, ticket?.updatedAt]);

  if (!ticket) return null;

  const canEditFieldWork = ticket.status !== 'completed';
  const statusMeta = TICKET_STATUS_META[ticket.status];
  const serviceMeta = SERVICE_TYPE_META[ticket.serviceType];
  const systemMeta = SYSTEM_CATEGORY_META[ticket.systemCategory];
  const priorityMeta = PRIORITY_META[ticket.priority];

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3500);
  };

  const handleSaveQuotation = () => {
    issueQuotation(ticket.id, quoteItems, maCovered, quoteNote);
    showToast(
      maCovered
        ? 'ยืนยันสิทธิ์สัญญา MA เรียบร้อย พร้อมจ่ายงานทีมวิศวกร'
        : 'อนุมัติออกใบเสนอราคาเรียบร้อยแล้ว'
    );
  };

  const handleDispatch = () => {
    assignTeamAndSchedule(ticket.id, selectedTeamId, scheduleDateTime);
    showToast('มอบหมายทีมวิศวกรและแจ้งเตือนพนักงานเรียบร้อยแล้ว');
  };

  const handleSaveChecklist = (submitReport: boolean) => {
    updateTicketChecklistAndReadings(ticket.id, {
      checklist: editChecklist,
      dioxid6000Used: dioxidUsed,
      ozoneUsed: ozoneUsed,
      beforeReadings: {
        tempC: beforeTemp ? Number(beforeTemp) : undefined,
        humidityRh: beforeRh ? Number(beforeRh) : undefined,
        currentAmp: beforeAmp ? Number(beforeAmp) : undefined,
        padOrRotorNote: ticket.beforeReadings?.padOrRotorNote,
      },
      afterReadings: {
        tempC: afterTemp ? Number(afterTemp) : undefined,
        humidityRh: afterRh ? Number(afterRh) : undefined,
        currentAmp: afterAmp ? Number(afterAmp) : undefined,
        padOrRotorNote: afterPadNote,
      },
      engineerSummary: engSummary,
      customerSignedBy: submitReport ? customerSignedBy : undefined,
      csatRating: submitReport ? rating : undefined,
      customerFeedback: submitReport ? customerFeedback : undefined,
      submitReport,
    });
    showToast(
      submitReport
        ? 'ส่งรายงาน Digital Service Report พร้อมลายเซ็นลูกค้ารอ Admin ปิดงานแล้ว'
        : 'บันทึกความคืบหน้าการปฏิบัติงานหน้างานเรียบร้อยแล้ว'
    );
  };

  const checkedCount = editChecklist.filter((c) => c.checked).length;
  const quoteTotal = maCovered
    ? 0
    : quoteItems.reduce((sum, item) => sum + item.qty * item.unitPrice, 0);

  const tempDelta =
    beforeTemp && afterTemp ? (Number(afterTemp) - Number(beforeTemp)).toFixed(1) : null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4">
      <div className="print-report bg-white w-full sm:max-w-5xl h-[94vh] sm:h-auto sm:max-h-[92vh] rounded-t-3xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-[#DCE3F0]">
        {/* Top Modal Header */}
        <div className="px-4 sm:px-6 py-4 bg-gradient-to-r from-[#061A57] to-[#08257B] text-white flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-white/15 text-sky-200">
                {ticket.ticketNo}
              </span>
              <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${priorityMeta.badgeClass}`}>
                {priorityMeta.label}
              </span>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white text-[#08257B]">
                {statusMeta.label}
              </span>
              <span className="text-[11px] text-sky-200 hidden sm:inline">
                ช่องทาง: {ticket.leadSource}
              </span>
            </div>
            <h2 className="mt-1.5 font-display font-bold text-base sm:text-lg leading-snug">
              {ticket.subject}
            </h2>
            <p className="text-xs text-blue-200 truncate">
              ลูกค้า: {ticket.companyName} • {ticket.equipmentName} ({ticket.equipmentBrand})
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              title="พิมพ์รายงานบริการ (Service Report)"
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
            >
              <Printer className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
              aria-label="ปิด"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>

        {/* 6-Stage Progress Stepper */}
        <div className="px-4 sm:px-6 py-3 bg-[#F4F7FC] border-b border-[#DCE3F0] overflow-x-auto shrink-0 no-print">
          <div className="flex items-center justify-between min-w-[520px] gap-1">
            {FLOW_STEPS.map((step, idx) => {
              const currentIdx = statusMeta.stepIndex;
              const isDone = idx < currentIdx || ticket.status === 'completed';
              const isCurrent = idx === currentIdx && ticket.status !== 'completed';
              return (
                <React.Fragment key={step.status}>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center ${
                        isDone
                          ? 'bg-[#2FA41E] text-white'
                          : isCurrent
                            ? 'bg-[#08257B] text-white ring-4 ring-[#08257B]/20'
                            : 'bg-white text-slate-400 border border-slate-300'
                      }`}
                    >
                      {isDone ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        isDone
                          ? 'text-[#1F7A13]'
                          : isCurrent
                            ? 'text-[#08257B]'
                            : 'text-slate-400'
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                  {idx < FLOW_STEPS.length - 1 && (
                    <div
                      className={`flex-1 h-0.5 rounded-full mx-1 ${
                        idx < currentIdx ? 'bg-[#2FA41E]' : 'bg-slate-200'
                      }`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Tabs Bar */}
        <div className="px-4 sm:px-6 pt-3 bg-white border-b border-[#DCE3F0] flex items-center justify-between gap-2 shrink-0 no-print">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab('overview')}
              className={`px-3.5 py-2 text-xs sm:text-sm font-semibold border-b-2 transition cursor-pointer ${
                tab === 'overview'
                  ? 'border-[#08257B] text-[#08257B]'
                  : 'border-transparent text-[#474747] hover:text-[#08257B]'
              }`}
            >
              รายละเอียดงาน / ใบเสนอราคา / จ่ายงาน
            </button>
            <button
              type="button"
              onClick={() => setTab('checklist')}
              className={`px-3.5 py-2 text-xs sm:text-sm font-semibold border-b-2 transition flex items-center gap-1.5 cursor-pointer ${
                tab === 'checklist'
                  ? 'border-[#08257B] text-[#08257B]'
                  : 'border-transparent text-[#474747] hover:text-[#08257B]'
              }`}
            >
              <span>บันทึกงานหน้างาน (Field Checklist)</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#EAF2FB] text-[#08257B]">
                {checkedCount}/{editChecklist.length}
              </span>
            </button>
          </div>
          {toastMsg && (
            <span className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-[#1F7A13] bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {toastMsg}
            </span>
          )}
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {toastMsg && (
            <div className="sm:hidden p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-[#1F7A13] flex items-center gap-2 no-print">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {toastMsg}
            </div>
          )}

          {/* Print-only Company Letterhead */}
          <div className="hidden print-only pb-4 border-b-2 border-[#08257B] mb-4">
            <div className="flex items-center justify-between">
              <UtileLogo variant="light" />
              <div className="text-right text-xs text-[#333333]">
                <p className="font-bold text-[#08257B]">MAINTENANCE SERVICE REPORT</p>
                <p>เลขที่ใบงาน: {ticket.ticketNo}</p>
                <p>ลูกค้า: {ticket.companyName}</p>
                <p>วันที่ออกรายงาน: {ticket.updatedAt}</p>
              </div>
            </div>
          </div>

          {tab === 'overview' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Left 7 cols */}
              <div className="lg:col-span-7 space-y-4">
                {/* Quick Check-in Button for Field Staff when scheduled */}
                {ticket.status === 'scheduled' && (
                  <div className="rounded-2xl bg-[#EAF2FB] border-2 border-[#08257B]/25 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
                    <div>
                      <p className="text-xs font-bold text-[#08257B]">
                        พร้อมปฏิบัติงานหน้างานที่ {ticket.companyName}
                      </p>
                      <p className="text-[11px] text-[#474747]">
                        กดเช็คอินเมื่อทีมวิศวกรเดินทางถึงหน้างาน เพื่อเริ่มบันทึก Digital Checklist
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        checkInStartJob(ticket.id);
                        setTab('checklist');
                        showToast('เช็คอินเข้าพื้นที่ลูกค้าแล้ว เริ่มบันทึก Checklist หน้างานได้เลย');
                      }}
                      className="px-4 py-2.5 rounded-xl bg-[#08257B] hover:bg-[#061A57] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <PlayCircle className="w-4 h-4" />
                      เช็คอินเริ่มปฏิบัติงานหน้างาน
                    </button>
                  </div>
                )}

                {/* Core Job Information */}
                <div className="rounded-2xl border border-[#DCE3F0] p-4 bg-[#F4F7FC]/60 space-y-3">
                  <div className="flex flex-wrap gap-2">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${serviceMeta.badgeClass}`}>
                      {serviceMeta.label}
                    </span>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${systemMeta.colorClass}`}>
                      {systemMeta.shortLabel}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#333333] leading-relaxed">
                    {ticket.description}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-[#DCE3F0] text-xs text-[#474747]">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-[#0071AE] shrink-0 mt-0.5" />
                      <span>{ticket.siteLocation}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Phone className="w-4 h-4 text-[#0071AE] shrink-0 mt-0.5" />
                      <span>
                        ผู้ติดต่อลูกค้า: {ticket.customerName} ({ticket.contactPhone})
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Calendar className="w-4 h-4 text-[#0071AE] shrink-0 mt-0.5" />
                      <span>
                        ลูกค้าสะดวก: <strong>{ticket.preferredDate}</strong>
                        {ticket.scheduledDate && (
                          <span className="block text-[#08257B] font-semibold">
                            กำหนดเข้าหน้างาน: {ticket.scheduledDate}
                          </span>
                        )}
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#2FA41E] shrink-0 mt-0.5" />
                      <span>
                        Work Permit / จป.:{' '}
                        <strong>{ticket.workPermitRequired ? 'ต้องแนบใบรับรอง จป.' : 'ไม่ระบุ'}</strong>
                        <span className="block text-[11px] text-[#474747]">
                          ผู้รับเรื่อง: {ticket.createdByName}
                        </span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Assigned Certified Team Card */}
                {ticket.assignedTeamName && (
                  <div className="rounded-2xl border border-[#08257B]/20 bg-[#EAF2FB]/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="p-2.5 rounded-xl bg-[#08257B] text-white shrink-0">
                        <UserCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#08257B]">{ticket.assignedTeamName}</p>
                        <p className="text-xs text-[#333333] mt-0.5">
                          หัวหน้าทีม: <strong>{ticket.leadEngineer}</strong>
                        </p>
                        <p className="text-[11px] text-[#0071AE] font-medium mt-0.5">
                          ใบรับรองความปลอดภัย: {ticket.safetyCertNo}
                        </p>
                      </div>
                    </div>
                    {ticket.scheduledDate && (
                      <div className="text-xs bg-white px-3 py-2 rounded-xl border border-[#DCE3F0] shrink-0">
                        <p className="text-[10px] text-[#474747]">กำหนดเข้าหน้างาน</p>
                        <p className="font-bold text-[#08257B]">{ticket.scheduledDate}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Quotation Card (Staff & Admin View + Record Customer PO) */}
                {ticket.quotation && (
                  <div className="rounded-2xl border border-[#DCE3F0] bg-white overflow-hidden">
                    <div className="px-4 py-3 bg-[#F4F7FC] border-b border-[#DCE3F0] flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-[#08257B]" />
                        <span className="text-xs sm:text-sm font-bold text-[#08257B]">
                          ใบเสนอราคา #{ticket.quotation.quoteNo}
                        </span>
                      </div>
                      {ticket.quotation.maCovered ? (
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#1F7A13]">
                          ครอบคลุมสัญญา MA (0 บาท)
                        </span>
                      ) : ticket.quotation.approvedByCustomer ? (
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#1F7A13]">
                          ลูกค้ายืนยัน PO แล้ว ({ticket.quotation.customerPoRef || ticket.quotation.approvedAt})
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                          ส่งลูกค้าแล้ว — รอใบ PO ยืนยัน
                        </span>
                      )}
                    </div>
                    <div className="p-4 space-y-3">
                      <div className="divide-y divide-[#DCE3F0] text-xs">
                        {ticket.quotation.items.map((item) => (
                          <div key={item.id} className="py-2 flex items-start justify-between gap-3">
                            <div>
                              <p className="font-medium text-[#202020]">{item.description}</p>
                              <p className="text-[11px] text-[#474747]">
                                {item.qty} {item.unit} × {item.unitPrice.toLocaleString()} บาท
                              </p>
                            </div>
                            <p className="font-bold text-[#08257B] shrink-0">
                              {(item.qty * item.unitPrice).toLocaleString()} ฿
                            </p>
                          </div>
                        ))}
                      </div>
                      <div className="pt-2.5 border-t border-[#DCE3F0] flex items-center justify-between">
                        <span className="text-xs font-bold text-[#333333]">ยอดรวมสุทธิ (ก่อน VAT)</span>
                        <span className="text-lg font-display font-bold text-[#08257B]">
                          {ticket.quotation.totalAmount.toLocaleString()} บาท
                        </span>
                      </div>
                      {ticket.quotation.note && (
                        <p className="text-[11px] text-[#474747] bg-[#F4F7FC] p-2.5 rounded-lg">
                          หมายเหตุ: {ticket.quotation.note} (ผู้ออก: {ticket.quotation.issuedBy})
                        </p>
                      )}

                      {/* Internal Staff or Admin records customer PO confirmation */}
                      {!ticket.quotation.approvedByCustomer && (
                        <div className="pt-2 border-t border-[#DCE3F0] flex flex-col sm:flex-row gap-2 no-print">
                          <input
                            type="text"
                            value={poRefInput}
                            onChange={(e) => setPoRefInput(e.target.value)}
                            placeholder="เลขที่ใบ PO ลูกค้า (เช่น PO-2026-4412)"
                            className="flex-1 px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:border-[#08257B] outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              recordCustomerPoApproval(ticket.id, poRefInput);
                              showToast('บันทึกการอนุมัติใบ PO จากลูกค้าแล้ว พร้อมดำเนินการหน้างาน');
                            }}
                            className="px-4 py-2 rounded-xl bg-[#2FA41E] hover:bg-[#248517] text-white font-semibold text-xs shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            บันทึกลูกค้าอนุมัติราคา / รับ PO
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Admin-Only Controls: Dispatch & Quotation Builder */}
                {isAdmin && ticket.status !== 'completed' && (
                  <div className="space-y-4 no-print">
                    <div className="rounded-2xl border-2 border-[#08257B]/20 bg-white p-4 space-y-3">
                      <h4 className="text-sm font-display font-bold text-[#08257B] flex items-center gap-2">
                        <Wrench className="w-4 h-4 text-[#0071AE]" />
                        จ่ายงานและจัดตารางทีมวิศวกร (สิทธิ์ Admin)
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-[#333333] mb-1">
                            เลือกทีมวิศวกร (มีใบรับรอง จป.)
                          </label>
                          <select
                            value={selectedTeamId}
                            onChange={(e) => setSelectedTeamId(e.target.value)}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] bg-white focus:border-[#08257B] outline-none"
                          >
                            {teams.map((tm) => (
                              <option key={tm.id} value={tm.id}>
                                {tm.name} — {tm.leadEngineer}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#333333] mb-1">
                            วัน-เวลานัดเข้าหน้างาน
                          </label>
                          <input
                            type="text"
                            value={scheduleDateTime}
                            onChange={(e) => setScheduleDateTime(e.target.value)}
                            placeholder="YYYY-MM-DD HH:mm"
                            className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:border-[#08257B] outline-none"
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleDispatch}
                        className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#08257B] hover:bg-[#061A57] text-white text-xs font-semibold transition cursor-pointer"
                      >
                        ยืนยันจ่ายงานให้ทีมวิศวกร
                      </button>
                    </div>

                    {(!ticket.quotation || !ticket.quotation.approvedByCustomer) && (
                      <div className="rounded-2xl border border-[#DCE3F0] bg-[#F4F7FC] p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-sm font-display font-bold text-[#08257B] flex items-center gap-2">
                            <FileText className="w-4 h-4 text-[#0071AE]" />
                            อนุมัติออกใบเสนอราคา / สิทธิ์สัญญา MA (สิทธิ์ Admin)
                          </h4>
                          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#08257B] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={maCovered}
                              onChange={(e) => setMaCovered(e.target.checked)}
                              className="accent-[#08257B] w-4 h-4"
                            />
                            ครอบคลุมในสัญญา MA (0 บาท)
                          </label>
                        </div>

                        {!maCovered && (
                          <div className="space-y-2">
                            {quoteItems.map((qi, idx) => (
                              <div
                                key={qi.id}
                                className="grid grid-cols-12 gap-2 items-center bg-white p-2 rounded-xl border border-[#DCE3F0]"
                              >
                                <input
                                  type="text"
                                  value={qi.description}
                                  onChange={(e) => {
                                    const next = [...quoteItems];
                                    next[idx] = { ...next[idx], description: e.target.value };
                                    setQuoteItems(next);
                                  }}
                                  placeholder="รายการค่าบริการ / อะไหล่"
                                  className="col-span-12 sm:col-span-6 px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 outline-none focus:border-[#08257B]"
                                />
                                <input
                                  type="number"
                                  min={1}
                                  value={qi.qty}
                                  onChange={(e) => {
                                    const next = [...quoteItems];
                                    next[idx] = {
                                      ...next[idx],
                                      qty: Math.max(1, Number(e.target.value)),
                                    };
                                    setQuoteItems(next);
                                  }}
                                  className="col-span-4 sm:col-span-2 px-2 py-1.5 text-xs rounded-lg border border-slate-200 outline-none text-center"
                                />
                                <input
                                  type="number"
                                  min={0}
                                  value={qi.unitPrice}
                                  onChange={(e) => {
                                    const next = [...quoteItems];
                                    next[idx] = {
                                      ...next[idx],
                                      unitPrice: Math.max(0, Number(e.target.value)),
                                    };
                                    setQuoteItems(next);
                                  }}
                                  className="col-span-6 sm:col-span-3 px-2 py-1.5 text-xs rounded-lg border border-slate-200 outline-none text-right"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setQuoteItems(quoteItems.filter((_, i) => i !== idx))
                                  }
                                  className="col-span-2 sm:col-span-1 p-1.5 text-slate-400 hover:text-[#CD332D] flex justify-center cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                            <button
                              type="button"
                              onClick={() =>
                                setQuoteItems([
                                  ...quoteItems,
                                  {
                                    id: `q-${Date.now()}`,
                                    description: 'อะไหล่แท้ Utile / CeLPad',
                                    qty: 1,
                                    unit: 'ชุด',
                                    unitPrice: 2450,
                                  },
                                ])
                              }
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0071AE] hover:underline cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              เพิ่มรายการ
                            </button>
                          </div>
                        )}

                        <input
                          type="text"
                          value={quoteNote}
                          onChange={(e) => setQuoteNote(e.target.value)}
                          placeholder="หมายเหตุใบเสนอราคา"
                          className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] bg-white outline-none"
                        />

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <span className="text-xs font-bold text-[#08257B]">
                            ยอดเสนอราคา: {quoteTotal.toLocaleString()} บาท
                          </span>
                          <button
                            type="button"
                            onClick={handleSaveQuotation}
                            className="px-4 py-2 rounded-xl bg-[#0071AE] hover:bg-[#08257B] text-white text-xs font-semibold transition cursor-pointer"
                          >
                            {maCovered ? 'ยืนยันสิทธิ์สัญญา MA' : 'อนุมัติออกใบเสนอราคา'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Right 5 cols: Activity Timeline */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-[#DCE3F0] p-4 bg-white">
                  <h4 className="text-sm font-display font-bold text-[#08257B] flex items-center gap-2 mb-3">
                    <Clock className="w-4 h-4 text-[#0071AE]" />
                    ประวัติการดำเนินงานภายใน (Audit Trail)
                  </h4>
                  <ol className="relative border-l-2 border-[#DCE3F0] ml-2.5 space-y-4">
                    {[...ticket.timeline].reverse().map((ev) => (
                      <li key={ev.id} className="ml-4">
                        <span className="absolute -left-[7px] w-3 h-3 rounded-full bg-[#08257B] ring-4 ring-white" />
                        <p className="text-[11px] font-mono text-[#474747]">{ev.timestamp}</p>
                        <p className="text-xs font-bold text-[#202020] mt-0.5">{ev.title}</p>
                        <p className="text-[11px] text-[#0071AE] font-medium">{ev.actor}</p>
                        {ev.detail && (
                          <p className="text-xs text-[#474747] mt-1 bg-[#F4F7FC] p-2 rounded-lg">
                            {ev.detail}
                          </p>
                        )}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
          ) : (
            /* TAB 2: Field Execution Checklist & Digital Service Report (Staff & Admin) */
            <div className="space-y-5">
              {/* Evap 2-Step Special Disinfection Banner */}
              {(ticket.serviceType === 'pm_evap' ||
                ticket.systemCategory === 'industrial_evap' ||
                ticket.systemCategory === 'evap_farm') && (
                <div className="rounded-2xl bg-gradient-to-r from-[#08257B] to-[#0071AE] text-white p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-sky-200 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4" />
                        มาตรฐานพิเศษ Utile สำหรับวิศวกรภาคสนาม
                      </p>
                      <h4 className="font-display font-bold text-sm sm:text-base mt-0.5">
                        ขั้นตอนฆ่าเชื้อ 2 ขั้นตอนพิเศษ (DIOXID 6000 + Ozone)
                      </h4>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <label
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                          dioxidUsed
                            ? 'bg-[#2FA41E] border-emerald-300 text-white'
                            : 'bg-white/10 border-white/25 text-blue-100'
                        } ${canEditFieldWork ? 'cursor-pointer' : ''}`}
                      >
                        <input
                          type="checkbox"
                          disabled={!canEditFieldWork}
                          checked={dioxidUsed}
                          onChange={(e) => setDioxidUsed(e.target.checked)}
                          className="accent-white w-3.5 h-3.5"
                        />
                        1. DIOXID 6000 (ก่อนล้าง)
                      </label>
                      <label
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                          ozoneUsed
                            ? 'bg-[#2FA41E] border-emerald-300 text-white'
                            : 'bg-white/10 border-white/25 text-blue-100'
                        } ${canEditFieldWork ? 'cursor-pointer' : ''}`}
                      >
                        <input
                          type="checkbox"
                          disabled={!canEditFieldWork}
                          checked={ozoneUsed}
                          onChange={(e) => setOzoneUsed(e.target.checked)}
                          className="accent-white w-3.5 h-3.5"
                        />
                        2. Ozone Treatment (หลังล้าง)
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* HTH Rotor Advisory */}
              {ticket.serviceType === 'pm_dehumidifier' && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>มาตรฐานช่าง HuTek Desiccant Rotor:</strong> สำหรับวงล้อรุ่น{' '}
                    <strong>HTH (Hygienic)</strong> หากล้างน้ำยาอ่อนที่ไม่เป็นด่าง ต้องส่ง{' '}
                    <strong>Re-impregnate LiCl โดย HuTek</strong> หลังล้างทุกครั้ง
                  </span>
                </div>
              )}

              {/* Before / After Telemetry Readings */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-[#DCE3F0] p-4 bg-[#F4F7FC]">
                  <h4 className="text-xs font-bold text-[#474747] uppercase tracking-wider flex items-center gap-1.5 mb-3">
                    <Thermometer className="w-4 h-4 text-amber-600" />
                    ค่าตรวจวัดก่อนบริการ (Before)
                  </h4>
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="bg-white rounded-xl p-2.5 border border-[#DCE3F0]">
                      <label className="text-[10px] text-[#474747] block">อุณหภูมิ (°C)</label>
                      <input
                        type="number"
                        step="0.1"
                        disabled={!canEditFieldWork}
                        value={beforeTemp}
                        onChange={(e) => setBeforeTemp(e.target.value)}
                        placeholder="-"
                        className="w-full font-display font-bold text-base text-[#08257B] outline-none mt-0.5 disabled:bg-transparent"
                      />
                    </div>
                    <div className="bg-white rounded-xl p-2.5 border border-[#DCE3F0]">
                      <label className="text-[10px] text-[#474747] block">ความชื้น (%RH)</label>
                      <input
                        type="number"
                        step="0.1"
                        disabled={!canEditFieldWork}
                        value={beforeRh}
                        onChange={(e) => setBeforeRh(e.target.value)}
                        placeholder="-"
                        className="w-full font-display font-bold text-base text-[#08257B] outline-none mt-0.5 disabled:bg-transparent"
                      />
                    </div>
                    <div className="bg-white rounded-xl p-2.5 border border-[#DCE3F0]">
                      <label className="text-[10px] text-[#474747] block">กระแสไฟ (A)</label>
                      <input
                        type="number"
                        step="0.1"
                        disabled={!canEditFieldWork}
                        value={beforeAmp}
                        onChange={(e) => setBeforeAmp(e.target.value)}
                        placeholder="-"
                        className="w-full font-display font-bold text-base text-[#08257B] outline-none mt-0.5 disabled:bg-transparent"
                      />
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#2FA41E]/30 p-4 bg-emerald-50/50">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-xs font-bold text-[#1F7A13] uppercase tracking-wider flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-[#2FA41E]" />
                      ค่าตรวจวัดหลังบริการ (After)
                    </h4>
                    {tempDelta && Number(tempDelta) < 0 && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#2FA41E] text-white">
                        ลดอุณหภูมิ {Math.abs(Number(tempDelta))}°C
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="bg-white rounded-xl p-2.5 border border-emerald-200">
                      <label className="text-[10px] text-[#474747] block">อุณหภูมิ (°C)</label>
                      <input
                        type="number"
                        step="0.1"
                        disabled={!canEditFieldWork}
                        value={afterTemp}
                        onChange={(e) => setAfterTemp(e.target.value)}
                        placeholder="-"
                        className="w-full font-display font-bold text-base text-[#1F7A13] outline-none mt-0.5 disabled:bg-transparent"
                      />
                    </div>
                    <div className="bg-white rounded-xl p-2.5 border border-emerald-200">
                      <label className="text-[10px] text-[#474747] block">ความชื้น (%RH)</label>
                      <input
                        type="number"
                        step="0.1"
                        disabled={!canEditFieldWork}
                        value={afterRh}
                        onChange={(e) => setAfterRh(e.target.value)}
                        placeholder="-"
                        className="w-full font-display font-bold text-base text-[#1F7A13] outline-none mt-0.5 disabled:bg-transparent"
                      />
                    </div>
                    <div className="bg-white rounded-xl p-2.5 border border-emerald-200">
                      <label className="text-[10px] text-[#474747] block">กระแสไฟ (A)</label>
                      <input
                        type="number"
                        step="0.1"
                        disabled={!canEditFieldWork}
                        value={afterAmp}
                        onChange={(e) => setAfterAmp(e.target.value)}
                        placeholder="-"
                        className="w-full font-display font-bold text-base text-[#1F7A13] outline-none mt-0.5 disabled:bg-transparent"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Engineering Checklist */}
              <div className="rounded-2xl border border-[#DCE3F0] overflow-hidden">
                <div className="px-4 py-3 bg-[#F4F7FC] border-b border-[#DCE3F0] flex items-center justify-between">
                  <h4 className="text-xs sm:text-sm font-bold text-[#08257B] flex items-center gap-2">
                    <ClipboardCheck className="w-4 h-4 text-[#0071AE]" />
                    รายการตรวจเช็คมาตรฐาน Utile ({checkedCount}/{editChecklist.length} รายการ)
                  </h4>
                  {canEditFieldWork && (
                    <button
                      type="button"
                      onClick={() =>
                        setEditChecklist(
                          editChecklist.map((c) => ({ ...c, checked: true, result: 'pass' }))
                        )
                      }
                      className="text-xs font-semibold text-[#0071AE] hover:underline cursor-pointer no-print"
                    >
                      ติ๊กผ่านทั้งหมด
                    </button>
                  )}
                </div>
                <div className="divide-y divide-[#DCE3F0] bg-white">
                  {editChecklist.map((item, idx) => (
                    <div
                      key={item.id}
                      className={`px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                        item.category === 'special_disinfection' ? 'bg-[#EAF2FB]/45' : ''
                      }`}
                    >
                      <label
                        className={`flex items-start gap-3 flex-1 ${
                          canEditFieldWork ? 'cursor-pointer' : ''
                        }`}
                      >
                        <input
                          type="checkbox"
                          disabled={!canEditFieldWork}
                          checked={item.checked}
                          onChange={(e) => {
                            const next = [...editChecklist];
                            next[idx] = {
                              ...next[idx],
                              checked: e.target.checked,
                              result: e.target.checked ? 'pass' : 'pending',
                            };
                            setEditChecklist(next);
                          }}
                          className="mt-0.5 w-4 h-4 accent-[#08257B] rounded shrink-0"
                        />
                        <span
                          className={`text-xs sm:text-sm ${
                            item.checked ? 'text-[#202020] font-medium' : 'text-[#474747]'
                          }`}
                        >
                          {item.label}
                        </span>
                      </label>

                      {canEditFieldWork ? (
                        <select
                          value={item.result}
                          onChange={(e) => {
                            const val = e.target.value as ChecklistItem['result'];
                            const next = [...editChecklist];
                            next[idx] = {
                              ...next[idx],
                              result: val,
                              checked: val !== 'pending',
                            };
                            setEditChecklist(next);
                          }}
                          className="text-xs px-2.5 py-1 rounded-lg border border-slate-200 bg-white outline-none self-end sm:self-center no-print"
                        >
                          <option value="pending">รอตรวจ</option>
                          <option value="pass">ผ่านปกติ</option>
                          <option value="attention">ควรติดตาม</option>
                          <option value="replaced">เปลี่ยนอะไหล่</option>
                        </select>
                      ) : (
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded-full self-start sm:self-center ${
                            item.result === 'pass'
                              ? 'bg-emerald-50 text-[#1F7A13]'
                              : item.result === 'attention'
                                ? 'bg-amber-50 text-amber-800'
                                : item.result === 'replaced'
                                  ? 'bg-sky-50 text-[#0071AE]'
                                  : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {item.result === 'pass'
                            ? 'ผ่านปกติ'
                            : item.result === 'attention'
                              ? 'ควรติดตาม'
                              : item.result === 'replaced'
                                ? 'เปลี่ยนอะไหล่'
                                : 'รอตรวจ'}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Engineer Summary + On-site Customer Sign-off Capture */}
              <div className="rounded-2xl border border-[#DCE3F0] p-4 bg-white space-y-3">
                <div>
                  <label className="text-xs font-bold text-[#08257B] block mb-1.5">
                    สรุปผลการปฏิบัติงานและข้อเสนอแนะถึงลูกค้า (วิศวกรผู้ปฏิบัติงาน)
                  </label>
                  <textarea
                    rows={3}
                    disabled={!canEditFieldWork}
                    value={engSummary}
                    onChange={(e) => setEngSummary(e.target.value)}
                    placeholder="บันทึกรายละเอียดสภาพแผ่น CeLPad / วงล้อ Desiccant, อะไหล่ที่เปลี่ยน และคำแนะนำการดูแลรักษา..."
                    className="w-full p-3 text-xs sm:text-sm rounded-xl border border-[#CBD5E1] focus:border-[#08257B] outline-none disabled:bg-[#F4F7FC]"
                  />
                </div>

                {canEditFieldWork && (
                  <div className="rounded-xl bg-[#F4F7FC] border border-[#DCE3F0] p-3.5 space-y-3 no-print">
                    <p className="text-xs font-bold text-[#08257B]">
                      บันทึกการเซ็นตรวจรับงานจากผู้แทนลูกค้าหน้างาน (On-site Handover)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#333333] mb-1">
                          ชื่อผู้แทนลูกค้าที่เซ็นรับรายงาน
                        </label>
                        <input
                          type="text"
                          value={customerSignedBy}
                          onChange={(e) => setCustomerSignedBy(e.target.value)}
                          placeholder="เช่น คุณสมชาย วัฒนากูล"
                          className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] bg-white outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#333333] mb-1">
                          คะแนนประเมินความพึงพอใจจากลูกค้า
                        </label>
                        <div className="flex items-center gap-1 pt-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setRating(star)}
                              className="cursor-pointer"
                            >
                              <Star
                                className={`w-5 h-5 ${
                                  star <= rating
                                    ? 'fill-amber-400 text-amber-400'
                                    : 'text-slate-300'
                                }`}
                              />
                            </button>
                          ))}
                          <span className="ml-1.5 text-xs font-bold text-[#08257B]">{rating}/5</span>
                        </div>
                      </div>
                    </div>
                    <input
                      type="text"
                      value={customerFeedback}
                      onChange={(e) => setCustomerFeedback(e.target.value)}
                      placeholder="ความเห็นเพิ่มเติมจากลูกค้า (ถ้ามี)..."
                      className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] bg-white outline-none"
                    />
                  </div>
                )}

                {canEditFieldWork && (
                  <div className="flex flex-wrap gap-2 pt-1 no-print">
                    <button
                      type="button"
                      onClick={() => handleSaveChecklist(false)}
                      className="px-4 py-2.5 rounded-xl bg-[#EAF2FB] hover:bg-[#08257B] text-[#08257B] hover:text-white text-xs font-semibold transition cursor-pointer"
                    >
                      บันทึกความคืบหน้าหน้างาน
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveChecklist(true)}
                      className="px-4 py-2.5 rounded-xl bg-[#0071AE] hover:bg-[#08257B] text-white text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      ส่งรายงานหน้างานรอ Admin ตรวจปิดงาน
                    </button>
                  </div>
                )}
              </div>

              {/* Admin QC & Final Ticket Close Box */}
              {isAdmin && ticket.status === 'pending_signoff' && (
                <div className="rounded-2xl border-2 border-[#2FA41E]/40 bg-emerald-50/70 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
                  <div>
                    <h4 className="font-display font-bold text-base text-[#08257B]">
                      ตรวจสอบ QC รายงานและอนุมัติปิดใบงาน (สิทธิ์ Admin)
                    </h4>
                    <p className="text-xs text-[#474747] mt-0.5">
                      วิศวกรส่งมอบ Checklist ครบถ้วนพร้อมผู้แทนลูกค้าเซ็นรับแล้ว ({ticket.signedBy || ticket.customerName})
                      — กดปิดงานเพื่ออัปเดตประวัติเครื่องจักรและตั้งรอบ PM ถัดไปอัตโนมัติ
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      approveCloseTicket(ticket.id);
                      showToast('อนุมัติปิดใบงานสมบูรณ์และอัปเดตรอบ PM ถัดไปเรียบร้อยแล้ว!');
                    }}
                    className="px-5 py-3 rounded-xl bg-[#2FA41E] hover:bg-[#248517] text-white text-xs sm:text-sm font-semibold shadow-sm transition flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    อนุมัติ QC และปิดใบงานสมบูรณ์
                  </button>
                </div>
              )}

              {/* Completed Sign-off Stamp */}
              {ticket.status === 'completed' && (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-[#1F7A13]">
                      ปิดงานสมบูรณ์ • ผู้แทนลูกค้าเซ็นรับ: {ticket.signedBy || ticket.customerName} (
                      {ticket.signedAt || ticket.updatedAt})
                    </p>
                    {ticket.customerFeedback && (
                      <p className="text-xs text-[#333333] mt-1">“{ticket.customerFeedback}”</p>
                    )}
                  </div>
                  {ticket.csatRating && (
                    <div className="flex items-center gap-1 bg-white px-3 py-1.5 rounded-xl border border-emerald-200 shrink-0">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                      <span className="text-xs font-bold text-[#08257B]">
                        {ticket.csatRating}.0 / 5.0
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
