import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Cpu,
  Droplets,
  PhoneIncoming,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SERVICE_TYPE_META, SYSTEM_CATEGORY_META } from '../../data/seedData';
import type { IntakeChannel, ServiceType, SystemCategory, TicketPriority } from '../../types';

interface NewServiceRequestProps {
  initialServiceType?: ServiceType;
  initialEquipmentId?: string;
  initialDescription?: string;
  onCreated: (ticketId: string) => void;
}

const INTAKE_CHANNELS: IntakeChannel[] = [
  'LINE Official @utile',
  'โทรศัพท์ 02-185-2831-4',
  'สายด่วน 095-368-3813',
  'แบบฟอร์มเว็บ utile.co.th',
  'แผน PM สัญญา MA อัตโนมัติ',
];

const SERVICE_OPTIONS: Array<{
  id: ServiceType;
  icon: React.ComponentType<{ className?: string }>;
  defaultSystem: SystemCategory;
  highlights: string[];
}> = [
  {
    id: 'pm_evap',
    icon: Sparkles,
    defaultSystem: 'industrial_evap',
    highlights: ['พ่นสารฆ่าเชื้อ DIOXID 6000 ก่อนล้าง', 'บำบัดระบบ Ozone หลังล้าง', 'ตรวจเช็คครบ 10 จุด + Service Report'],
  },
  {
    id: 'pm_dehumidifier',
    icon: Droplets,
    defaultSystem: 'humidity_cleanroom',
    highlights: ['ตรวจวัด %RH และ °C ห้องใช้งาน', 'ล้างวงล้อ Desiccant, ฟิลเตอร์, Condensing', 'ตรวจ Bearing Motor และระบบไฟฟ้าควบคุม'],
  },
  {
    id: 'cm_repair',
    icon: Wrench,
    defaultSystem: 'humidity_cleanroom',
    highlights: ['รองรับเครื่องลูกค้าทุกยี่ห้อ ทุกรุ่น', 'SLA สายด่วนฉุกเฉิน 24 ชม. สำหรับ Clean Room', 'ตรวจวิเคราะห์ Root Cause พร้อมอะไหล่แท้'],
  },
  {
    id: 'survey_install',
    icon: ClipboardCheck,
    defaultSystem: 'industrial_evap',
    highlights: ['นัดทีมวิศวกรสำรวจหน้างานและคำนวณลม/ความชื้น', 'ออกแบบ Area/Spot Cooling, Evap Farm, Cleanroom', 'ส่งข้อมูลให้ Admin ออกใบเสนอราคาโครงการ'],
  },
  {
    id: 'spare_parts',
    icon: Cpu,
    defaultSystem: 'evap_farm',
    highlights: ['แผ่น CeLPad Series (Nano Xtreme / Dark / GLasPad)', 'วงล้อ Desiccant Rotor (HTS/HTH/HTM) แท้', 'พัดลม UTFAN, ปั๊มน้ำ DTN, คอนโทรล UTI-200R8'],
  },
];

/** Internal Staff Customer Intake Wizard (พนักงานรับเรื่องลูกค้าเปิดใบงาน) */
export const NewServiceRequest: React.FC<NewServiceRequestProps> = ({
  initialServiceType,
  initialEquipmentId,
  initialDescription,
  onCreated,
}) => {
  const { customers, equipment, createTicket } = useApp();

  const preEq = equipment.find((e) => e.id === initialEquipmentId);
  const initialCustomer =
    customers.find((c) => c.id === preEq?.customerId) || customers[0];

  const [step, setStep] = useState<1 | 2 | 3>(initialEquipmentId ? 2 : 1);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(initialCustomer?.id || '');
  const [leadSource, setLeadSource] = useState<IntakeChannel>('LINE Official @utile');
  const [serviceType, setServiceType] = useState<ServiceType>(initialServiceType || 'pm_evap');
  const [systemCategory, setSystemCategory] = useState<SystemCategory>(
    preEq?.category || 'industrial_evap'
  );

  const customerEquipment = useMemo(
    () => equipment.filter((e) => e.customerId === selectedCustomerId),
    [equipment, selectedCustomerId]
  );

  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId) || customers[0];

  const [useRegisteredEq, setUseRegisteredEq] = useState<boolean>(true);
  const [selectedEqId, setSelectedEqId] = useState<string>(preEq?.id || '');
  const [customEqName, setCustomEqName] = useState('');
  const [customEqBrand, setCustomEqBrand] = useState('ยี่ห้ออื่น (Non-Utile)');
  const [priority, setPriority] = useState<TicketPriority>('normal');
  const [subject, setSubject] = useState(
    initialDescription ? 'นัดสำรวจหน้างานตามผลคำนวณ Utile Sizing Tool' : ''
  );
  const [description, setDescription] = useState(initialDescription || '');
  const [beforeTempC, setBeforeTempC] = useState('');
  const [beforeRh, setBeforeRh] = useState('');
  const [siteLocation, setSiteLocation] = useState(
    preEq
      ? `${initialCustomer?.siteAddress || ''} (${preEq.locationArea})`
      : initialCustomer?.siteAddress || ''
  );
  const [contactName, setContactName] = useState(initialCustomer?.contactName || '');
  const [contactPhone, setContactPhone] = useState(initialCustomer?.phone || '');
  const [preferredDate, setPreferredDate] = useState('2026-12-10');
  const [workPermitRequired, setWorkPermitRequired] = useState(true);
  const [createdNo, setCreatedNo] = useState<{ id: string; no: string } | null>(null);

  const activeEq =
    customerEquipment.find((e) => e.id === selectedEqId) || customerEquipment[0];

  const handleCustomerChange = (custId: string) => {
    setSelectedCustomerId(custId);
    const c = customers.find((x) => x.id === custId);
    if (c) {
      setSiteLocation(c.siteAddress);
      setContactName(c.contactName);
      setContactPhone(c.phone);
    }
    const eqList = equipment.filter((e) => e.customerId === custId);
    setSelectedEqId(eqList[0]?.id || '');
    setUseRegisteredEq(eqList.length > 0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) return;
    const eqName =
      useRegisteredEq && activeEq
        ? activeEq.name
        : customEqName || 'ระบบควบคุมอากาศหน้างานลูกค้า';
    const eqBrand = useRegisteredEq && activeEq ? activeEq.brand : customEqBrand;
    const autoSubject =
      subject.trim() || `${SERVICE_TYPE_META[serviceType].shortLabel} — ${eqName}`;

    const ticket = createTicket({
      customerId: selectedCustomer.id,
      customerName: contactName || selectedCustomer.contactName,
      companyName: selectedCustomer.companyName,
      contactPhone: contactPhone || selectedCustomer.phone,
      siteLocation: siteLocation || selectedCustomer.siteAddress,
      leadSource,
      serviceType,
      systemCategory: useRegisteredEq && activeEq ? activeEq.category : systemCategory,
      equipmentId: useRegisteredEq && activeEq ? activeEq.id : undefined,
      equipmentName: eqName,
      equipmentBrand: eqBrand,
      priority,
      subject: autoSubject,
      description:
        description.trim() ||
        `รับเรื่องบริการ ${SERVICE_TYPE_META[serviceType].label} สำหรับ ${selectedCustomer.companyName}`,
      preferredDate,
      workPermitRequired,
      beforeTempC: beforeTempC ? Number(beforeTempC) : undefined,
      beforeRh: beforeRh ? Number(beforeRh) : undefined,
    });
    setCreatedNo({ id: ticket.id, no: ticket.ticketNo });
  };

  if (createdNo) {
    return (
      <div className="max-w-xl mx-auto bg-white rounded-2xl border border-[#DCE3F0] p-6 sm:p-8 text-center shadow-sm space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-[#2FA41E] mx-auto flex items-center justify-center">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <div>
          <span className="font-mono text-xs font-bold px-3 py-1 rounded-full bg-[#EAF2FB] text-[#08257B]">
            เปิดใบงานเลขที่: {createdNo.no}
          </span>
          <h2 className="mt-3 text-xl font-display font-bold text-[#08257B]">
            บันทึกใบงานเข้าสู่ระบบศูนย์บริการแล้ว!
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-[#474747]">
            แจ้งเตือนไปยังผู้จัดการศูนย์บริการ (Admin) เพื่อตรวจสอบสิทธิ์สัญญา MA ออกใบเสนอราคา
            และจัดคิวจ่ายงานทีมวิศวกรเรียบร้อยแล้ว
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-2">
          <button
            type="button"
            onClick={() => onCreated(createdNo.id)}
            className="px-5 py-2.5 rounded-xl bg-[#08257B] hover:bg-[#061A57] text-white text-sm font-semibold transition cursor-pointer"
          >
            เปิดดูใบงาน {createdNo.no}
          </button>
          <button
            type="button"
            onClick={() => {
              setCreatedNo(null);
              setStep(1);
              setSubject('');
              setDescription('');
            }}
            className="px-5 py-2.5 rounded-xl bg-[#F4F7FC] hover:bg-[#EAF2FB] text-[#08257B] text-sm font-semibold transition cursor-pointer"
          >
            รับเรื่องลูกค้าเปิดใบงานถัดไป
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="bg-white rounded-2xl border border-[#DCE3F0] p-4 shadow-xs">
        <div className="grid grid-cols-3 gap-2">
          {[
            { num: 1, label: '1. ลูกค้า & ประเภทบริการ' },
            { num: 2, label: '2. เครื่องจักรและอาการ' },
            { num: 3, label: '3. นัดหมายและเปิดใบงาน' },
          ].map((s) => (
            <button
              key={s.num}
              type="button"
              onClick={() => setStep(s.num as 1 | 2 | 3)}
              className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold text-center transition cursor-pointer ${
                step === s.num
                  ? 'bg-[#08257B] text-white shadow-xs'
                  : step > s.num
                    ? 'bg-emerald-50 text-[#1F7A13] border border-emerald-200'
                    : 'bg-[#F4F7FC] text-[#474747]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-[#DCE3F0] p-5 sm:p-6 shadow-xs space-y-5"
      >
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-display font-bold text-[#08257B]">
                รับเรื่องลูกค้าเปิดใบงานบริการ (Staff Service Intake)
              </h2>
              <p className="text-xs text-[#474747] mt-0.5">
                เลือกลูกค้าองค์กร ช่องทางที่ติดต่อเข้ามา และประเภทงานบริการที่ลูกค้าต้องการ
              </p>
            </div>

            {/* Client Selection + Intake Channel */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 p-4 rounded-2xl bg-[#F4F7FC] border border-[#DCE3F0]">
              <div>
                <label className="block text-xs font-bold text-[#08257B] mb-1.5 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-[#0071AE]" />
                  เลือกลูกค้าองค์กร / โรงงาน / ฟาร์ม *
                </label>
                <select
                  value={selectedCustomerId}
                  onChange={(e) => handleCustomerChange(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-[#CBD5E1] bg-white focus:border-[#08257B] outline-none"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.companyName} ({c.maTier})
                    </option>
                  ))}
                </select>
                {selectedCustomer && (
                  <p className="text-[11px] text-[#474747] mt-1">
                    ผู้ติดต่อ: {selectedCustomer.contactName} • {selectedCustomer.phone}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-[#08257B] mb-1.5 flex items-center gap-1.5">
                  <PhoneIncoming className="w-3.5 h-3.5 text-[#0071AE]" />
                  ช่องทางที่ลูกค้าติดต่อเข้ามา *
                </label>
                <select
                  value={leadSource}
                  onChange={(e) => setLeadSource(e.target.value as IntakeChannel)}
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-[#CBD5E1] bg-white focus:border-[#08257B] outline-none"
                >
                  {INTAKE_CHANNELS.map((ch) => (
                    <option key={ch} value={ch}>
                      {ch}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-[#474747] mt-1">
                  บันทึกแหล่งที่มาเพื่อสรุปรายงานปริมาณงานแยกตามช่องทาง
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {SERVICE_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const meta = SERVICE_TYPE_META[opt.id];
                const selected = serviceType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setServiceType(opt.id);
                      setSystemCategory(opt.defaultSystem);
                    }}
                    className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                      selected
                        ? 'bg-[#EAF2FB] border-[#08257B] ring-2 ring-[#08257B]/15'
                        : 'bg-white border-[#DCE3F0] hover:border-[#08257B]/40'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`p-2 rounded-xl ${
                          selected ? 'bg-[#08257B] text-white' : 'bg-[#F4F7FC] text-[#08257B]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#08257B]">{meta.shortLabel}</p>
                        <p className="text-[11px] text-[#0071AE] font-medium">{meta.slaText}</p>
                      </div>
                    </div>
                    <ul className="mt-3 space-y-1 text-xs text-[#474747]">
                      {opt.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#2FA41E] shrink-0 mt-0.5" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#08257B] hover:bg-[#061A57] text-white text-sm font-semibold cursor-pointer"
              >
                ถัดไป: เลือกเครื่องจักรและอาการ
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-display font-bold text-[#08257B]">
              ระบุเครื่องจักรลูกค้า อาการเบื้องต้น และระดับความเร่งด่วน
            </h2>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={customerEquipment.length === 0}
                onClick={() => setUseRegisteredEq(true)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer disabled:opacity-40 ${
                  useRegisteredEq && customerEquipment.length > 0
                    ? 'bg-[#08257B] text-white border-[#08257B]'
                    : 'bg-[#F4F7FC] text-[#333333] border-[#DCE3F0]'
                }`}
              >
                เลือกจากทะเบียนเครื่องของลูกค้า ({customerEquipment.length})
              </button>
              <button
                type="button"
                onClick={() => setUseRegisteredEq(false)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                  !useRegisteredEq || customerEquipment.length === 0
                    ? 'bg-[#08257B] text-white border-[#08257B]'
                    : 'bg-[#F4F7FC] text-[#333333] border-[#DCE3F0]'
                }`}
              >
                ระบุเครื่องใหม่ / เครื่องต่างยี่ห้อ (รับดูแลทุกยี่ห้อ)
              </button>
            </div>

            {useRegisteredEq && customerEquipment.length > 0 ? (
              <div>
                <label className="block text-xs font-semibold text-[#333333] mb-1.5">
                  เครื่องจักรในทะเบียนของ {selectedCustomer?.companyName}
                </label>
                <select
                  value={activeEq?.id || ''}
                  onChange={(e) => {
                    setSelectedEqId(e.target.value);
                    const eq = customerEquipment.find((x) => x.id === e.target.value);
                    if (eq) setSystemCategory(eq.category);
                  }}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#CBD5E1] bg-white focus:border-[#08257B] outline-none"
                >
                  {customerEquipment.map((eq) => (
                    <option key={eq.id} value={eq.id}>
                      [{eq.code}] {eq.name} — {eq.locationArea} ({eq.maContract ? 'MA Active' : 'On-Demand'})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#333333] mb-1">
                    ชื่อเครื่องจักร / ระบบที่ลูกค้าแจ้ง *
                  </label>
                  <input
                    type="text"
                    required={!useRegisteredEq || customerEquipment.length === 0}
                    value={customEqName}
                    onChange={(e) => setCustomEqName(e.target.value)}
                    placeholder="เช่น เครื่องอีแวปโรงงาน 4 ชุด, เครื่องลดความชื้นห้องแล็บ"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#CBD5E1] focus:border-[#08257B] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#333333] mb-1">ยี่ห้อเครื่อง</label>
                  <input
                    type="text"
                    value={customEqBrand}
                    onChange={(e) => setCustomEqBrand(e.target.value)}
                    placeholder="Utile / HuTek / ยี่ห้ออื่น"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#CBD5E1] focus:border-[#08257B] outline-none"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-xs font-semibold text-[#333333] mb-1">กลุ่มระบบงาน</label>
                  <select
                    value={systemCategory}
                    onChange={(e) => setSystemCategory(e.target.value as SystemCategory)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#CBD5E1] bg-white focus:border-[#08257B] outline-none"
                  >
                    {Object.entries(SYSTEM_CATEGORY_META).map(([key, meta]) => (
                      <option key={key} value={key}>
                        {meta.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#333333] mb-1">
                  ระดับความเร่งด่วน (SLA)
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TicketPriority)}
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-[#CBD5E1] bg-white focus:border-[#08257B] outline-none"
                >
                  <option value="normal">ปกติ (ตามรอบนัดหมาย)</option>
                  <option value="urgent">ด่วน (ภายใน 48 ชม.)</option>
                  <option value="emergency">ฉุกเฉิน 24 ชม. (กระทบสายการผลิต)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#333333] mb-1">
                  อุณหภูมิที่ลูกค้าแจ้ง (°C)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={beforeTempC}
                  onChange={(e) => setBeforeTempC(e.target.value)}
                  placeholder="เช่น 34.5"
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-[#CBD5E1] focus:border-[#08257B] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#333333] mb-1">
                  ความชื้นที่ลูกค้าแจ้ง (%RH)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={beforeRh}
                  onChange={(e) => setBeforeRh(e.target.value)}
                  placeholder="เช่น 65"
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-[#CBD5E1] focus:border-[#08257B] outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#333333] mb-1">หัวข้อใบงาน *</label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="เช่น นัดล้างระบบ Evap DTN-300 ด้วย DIOXID 6000 + Ozone"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#CBD5E1] focus:border-[#08257B] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#333333] mb-1">
                บันทึกอาการ / รายละเอียดจากลูกค้า
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="บันทึกข้อมูลที่สอบถามจากลูกค้า รุ่นอะไหล่ที่ต้องเตรียม หรือข้อกำหนดเข้าโรงงาน..."
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#CBD5E1] focus:border-[#08257B] outline-none"
              />
            </div>

            <div className="flex justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F4F7FC] text-[#333333] text-sm font-semibold cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                ย้อนกลับ
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#08257B] hover:bg-[#061A57] text-white text-sm font-semibold cursor-pointer"
              >
                ถัดไป: นัดหมายและยืนยัน
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-lg font-display font-bold text-[#08257B]">
              ข้อมูลประสานงานหน้างานลูกค้าและยืนยันเปิดใบงาน
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#333333] mb-1">
                  วันที่ลูกค้าสะดวก *
                </label>
                <input
                  type="date"
                  required
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#CBD5E1] focus:border-[#08257B] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#333333] mb-1">
                  ชื่อผู้ติดต่อหน้างานลูกค้า *
                </label>
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#CBD5E1] focus:border-[#08257B] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#333333] mb-1">
                  เบอร์โทรลูกค้า *
                </label>
                <input
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#CBD5E1] focus:border-[#08257B] outline-none"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-[#333333] mb-1">
                  สถานที่โรงงาน / ฟาร์ม / โซนปฏิบัติงาน *
                </label>
                <input
                  type="text"
                  required
                  value={siteLocation}
                  onChange={(e) => setSiteLocation(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#CBD5E1] focus:border-[#08257B] outline-none"
                />
              </div>
            </div>

            <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#EAF2FB]/70 border border-[#08257B]/15 cursor-pointer">
              <input
                type="checkbox"
                checked={workPermitRequired}
                onChange={(e) => setWorkPermitRequired(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-[#08257B]"
              />
              <span className="text-xs text-[#202020]">
                <strong className="text-[#08257B] flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-[#2FA41E]" />
                  โรงงานลูกค้าต้องขอ Work Permit และแนบใบรับรอง จป. ล่วงหน้า
                </strong>
                ระบบจะแนบเลขใบ Certificate จป. ของหัวหน้าทีมที่ Admin จ่ายงานให้อัตโนมัติ
              </span>
            </label>

            <div className="rounded-xl bg-[#F4F7FC] border border-[#DCE3F0] p-4 text-xs space-y-1.5">
              <p className="font-bold text-[#08257B] text-sm mb-2">สรุปใบงานที่จะเปิดเข้าศูนย์บริการ</p>
              <p>
                <strong>ลูกค้า:</strong> {selectedCustomer?.companyName} ({selectedCustomer?.maTier}) •{' '}
                <strong>ช่องทาง:</strong> {leadSource}
              </p>
              <p>
                <strong>ประเภทบริการ:</strong> {SERVICE_TYPE_META[serviceType].label}
              </p>
              <p>
                <strong>เครื่องจักร:</strong>{' '}
                {useRegisteredEq && activeEq ? activeEq.name : customEqName || '-'}
              </p>
              <p>
                <strong>หัวข้อ:</strong> {subject || SERVICE_TYPE_META[serviceType].shortLabel}
              </p>
            </div>

            <div className="flex justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F4F7FC] text-[#333333] text-sm font-semibold cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                ย้อนกลับ
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#08257B] hover:bg-[#061A57] text-white text-sm font-semibold shadow-sm transition cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                ยืนยันเปิดใบงานเข้าสู่ระบบ
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};
