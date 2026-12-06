import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Cpu,
  Droplets,
  Factory,
  FileText,
  Gauge,
  Palette,
  ShieldCheck,
  Sparkles,
  ThermometerSnowflake,
  Users,
  Wrench,
} from 'lucide-react';

const PROCESS_STAGES = [
  {
    step: 1,
    title: 'Intake & Logging',
    thai: 'พนักงานรับเรื่องลูกค้า / เปิดใบงาน',
    actor: 'พนักงานประสานงาน / วิศวกร (User)',
    icon: ClipboardCheck,
    details:
      'รับเรื่องลูกค้าจาก LINE @utile, โทร 02-185-2831-4, สายด่วน 095-368-3813 หรือฟอร์มเว็บ utile.co.th เลือกบริษัทลูกค้าและเครื่องจักร (หรือเครื่องต่างยี่ห้อ) บันทึกค่า °C / %RH และออกเลขใบงาน UTL-YYYY-XXXX ทันที',
    outputs: ['เลขใบงาน Tracking', 'แหล่งที่มาช่องทางติดต่อ', 'สถานะ Work Permit'],
  },
  {
    step: 2,
    title: 'Triage & MA Check',
    thai: 'ตรวจสอบสิทธิ์สัญญา MA & SLA',
    actor: 'ผู้จัดการศูนย์บริการ (Admin)',
    icon: ShieldCheck,
    details:
      'Admin ตรวจสอบสัญญาบำรุงรักษาของลูกค้า (Gold/Silver MA หรือ On-Demand), ประวัติเครื่องจักร และจัดลำดับความเร่งด่วน (ปกติ / ด่วน / ฉุกเฉิน 24 ชม. สำหรับ Clean Room)',
    outputs: ['กำหนด SLA ตอบรับ', 'ยืนยันสิทธิ์สัญญา MA', 'เช็คความพร้อมอะไหล่'],
  },
  {
    step: 3,
    title: 'Quotation & PO',
    thai: 'อนุมัติใบเสนอราคา & บันทึก PO ลูกค้า',
    actor: 'Admin ออกราคา → พนักงานบันทึก PO',
    icon: FileText,
    details:
      'กรณีอยู่นอกสัญญา MA หรือเปลี่ยนอะไหล่ (CeLPad, Desiccant Rotor, UTFAN) Admin ออกใบเสนอราคาในระบบ และเมื่อลูกค้ายืนยันทางอีเมล/LINE พนักงานหรือ Admin บันทึกเลขใบ PO เพื่อเดินหน้าจ่ายงาน',
    outputs: ['ใบเสนอราคา #QT-XXXX', 'เลขอ้างอิง PO ลูกค้า', 'ยืนยันรายการเบิกอะไหล่'],
  },
  {
    step: 4,
    title: 'Certified Dispatch',
    thai: 'จัดตารางและจ่ายงานทีมวิศวกร จป.',
    actor: 'ผู้จัดการศูนย์บริการ (Admin)',
    icon: Users,
    details:
      'มอบหมายงานให้ทีมวิศวกร (Role: User) ที่มี Certificate ความปลอดภัยระดับหัวหน้างาน/บริหาร พร้อมเช็คสต็อก DIOXID 6000, เครื่อง Ozone และอะไหล่แท้ HuTek/Utile ก่อนออกปฏิบัติงาน',
    outputs: ['แจ้งเตือนวิศวกรผู้รับผิดชอบ', 'แนบเลขใบรับรอง จป.', 'วัน-เวลานัดเข้าหน้างาน'],
  },
  {
    step: 5,
    title: 'Field Execution',
    thai: 'เช็คอินหน้างาน & Digital Checklist',
    actor: 'พนักงาน / วิศวกรภาคสนาม (User บนมือถือ)',
    icon: Wrench,
    details:
      'วิศวกรเช็คอินหน้างานผ่านมือถือ/แท็บเล็ต ติ๊ก Digital Checklist มาตรฐาน Utile: ล้าง Evap 2 ขั้นตอน (DIOXID 6000 + Ozone) + 10 ข้อ หรือ PM Dehumidifier 8 ข้อ พร้อมบันทึกค่า Before/After °C, %RH, Amp',
    outputs: ['Digital Checklist ครบทุกข้อ', 'ค่าเปรียบเทียบ Before / After', 'สรุปข้อเสนอแนะวิศวกร'],
  },
  {
    step: 6,
    title: 'Handover & Admin QC',
    thai: 'เซ็นรับหน้างาน & Admin ตรวจ QC ปิดงาน',
    actor: 'พนักงานบันทึกเซ็นรับ → Admin ปิดงาน',
    icon: CheckCircle2,
    details:
      'วิศวกรพิมพ์/ส่งมอบ Digital Service Report ให้ผู้แทนลูกค้าเซ็นตรวจรับพร้อมบันทึกคะแนน CSAT แล้วส่งให้ Admin ตรวจสอบ QC อนุมัติปิดใบงานในระบบ',
    outputs: ['Digital Service Report พร้อมพิมพ์', 'บันทึกผู้แทนลูกค้าเซ็นรับ & CSAT', 'QC Approved'],
  },
  {
    step: 7,
    title: 'PM Lifecycle Loop',
    thai: 'อัปเดตประวัติเครื่อง & แจ้งเตือนรอบ PM',
    actor: 'ระบบ UTIL Service Center',
    icon: Clock,
    details:
      'ระบบอัปเดตสุขภาพเครื่องจักร (Equipment Health Score) และคำนวณกำหนดการล้าง Evap / ตรวจเช็ค Desiccant Rotor รอบถัดไปอัตโนมัติ (ทุก 3 เดือน) เพื่อป้องกันเครื่องหยุดกลางสายการผลิต',
    outputs: ['Equipment Health Score', 'ตารางแจ้งเตือน PM รอบถัดไป', 'ข้อมูลต่อสัญญา MA'],
  },
];

const JOURNEY_ROWS = [
  {
    stage: '1. ลูกค้าติดต่อสอบถาม / ขอประเมินระบบ',
    asIs: 'ลูกค้าอ่านเว็บ utile.co.th แล้วโทรหรือทัก LINE พนักงานต้องเปิดตารางคำนวณสเปคแยกต่างหาก',
    toBe: 'พนักงานใช้เครื่องคำนวณ Sizing & Energy Advisor ในแอปประเมินจำนวนเครื่อง DTN-180/300 และค่าไฟที่ประหยัดได้ทันทีขณะคุยกับลูกค้า',
  },
  {
    stage: '2. รับเรื่องแจ้งซ่อม / นัดล้าง PM',
    asIs: 'จดบันทึกจากโทรศัพท์/LINE @utile/ฟอร์มเว็บลงกระดาษหรือแชทกลุ่ม ข้อมูลเครื่องและสัญญา MA กระจัดกระจาย',
    toBe: 'เจ้าหน้าที่ (User) เปิดใบงานจากฐานข้อมูลลูกค้าและทะเบียนเครื่องจักร ระบุช่องทางที่ติดต่อ ออกรหัส UTL-XXXX เข้าคิวศูนย์บริการทันที',
  },
  {
    stage: '3. เสนอราคาและจัดคิวทีมวิศวกร',
    asIs: 'ทำใบเสนอราคาแยกไฟล์ โทรเช็คคิวช่าง เช็คสต็อก CeLPad/DIOXID 6000 และเอกสาร จป. ด้วยมือ',
    toBe: 'Admin อนุมัติใบเสนอราคา/สิทธิ์ MA จ่ายงานบน Kanban Board แนบใบรับรอง จป. และเช็คสต็อกอะไหล่พร้อมกันในหน้าจอเดียว',
  },
  {
    stage: '4. วิศวกรปฏิบัติงานหน้างาน',
    asIs: 'กรอกใบตรวจเช็คกระดาษหน้างาน ข้อมูลค่า °C / %RH ย้อนหลังเทียบลำบากและเอกสารเสี่ยงสูญหาย',
    toBe: 'วิศวกร (User) เช็คอินผ่านมือถือ/แท็บเล็ต ติ๊ก Digital Checklist มาตรฐาน (DIOXID 6000+Ozone 12 ข้อ / Dehumidifier 8 ข้อ) และบันทึก Before/After',
  },
  {
    stage: '5. ส่งมอบรายงาน & วางแผน PM ต่อเนื่อง',
    asIs: 'รวบรวมใบงานกระดาษกลับออฟฟิศ พิมพ์รายงานส่งทีหลัง และต้องตามเตือนรอบ PM ด้วย Excel',
    toBe: 'พิมพ์ Digital Service Report ส่งมอบลูกค้าหน้างานทันที Admin ตรวจ QC ปิดงาน และระบบอัปเดต PM Radar ของลูกค้าทุกรายอัตโนมัติ',
  },
];

export const BusinessFlowView: React.FC = () => {
  const [selectedStep, setSelectedStep] = useState<number>(1);
  const activeStage = PROCESS_STAGES.find((s) => s.step === selectedStep) || PROCESS_STAGES[0];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#061A57] via-[#08257B] to-[#0071AE] text-white p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white/15 text-sky-100">
              <Sparkles className="w-3.5 h-3.5" />
              Blueprint จากการวิเคราะห์ https://www.utile.co.th/
            </span>
            <h2 className="mt-2.5 text-xl sm:text-2xl font-display font-bold">
              Business Process Flow & Customer Journey — Utile Engineering
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-blue-100/90 max-w-3xl">
              สรุปโครงสร้างธุรกิจ 4 เสาหลักของ บจก. ยูที เอ็นยิเนียริ่ง อินเตอร์เนชั่นแนล (ร่วมทุน
              ProFlute AB สวีเดน / HuTek Asia) และกระบวนการให้บริการ PM/CM แบบ End-to-End
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <div className="bg-white/10 border border-white/20 rounded-xl px-3.5 py-2 text-center">
              <p className="text-lg font-display font-bold">4</p>
              <p className="text-[11px] text-blue-100">กลุ่มธุรกิจหลัก</p>
            </div>
            <div className="bg-white/10 border border-white/20 rounded-xl px-3.5 py-2 text-center">
              <p className="text-lg font-display font-bold">7</p>
              <p className="text-[11px] text-blue-100">ขั้นตอน Service Flow</p>
            </div>
            <div className="bg-white/10 border border-white/20 rounded-xl px-3.5 py-2 text-center">
              <p className="text-lg font-display font-bold">12+8</p>
              <p className="text-[11px] text-blue-100">จุดตรวจ PM จริง</p>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Core Business Pillars */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        {[
          {
            icon: Droplets,
            title: '1. Humidity Control & Clean Room',
            sub: 'ควบคุมความชื้น 1–99%RH',
            items: [
              'HuTek Portable HD-16A / 38A / 60B / 150B',
              'Desiccant Dehumidifier & Rotor (HTS/HTH/HTM)',
              'Arid Cool เติมอากาศบริสุทธิ์ กัน PM2.5',
              'Clean Room Class 100K / 10K / 100',
            ],
            accent: 'border-t-[#08257B]',
          },
          {
            icon: Factory,
            title: '2. Evap Farm & Greenhouse',
            sub: 'โรงเรือนระบบปิดปศุสัตว์/เกษตร',
            items: [
              'CeLPad Series (Black+, Dark, Nano Xtreme)',
              'GLasPad ใยแก้วทนไฟ ไม่ติดไฟ',
              'พัดลมไฟเบอร์กลาส UTFAN มอก.934-2558',
              'ชุดคอนโทรลอุณหภูมิ-ความชื้น UTI-200R8',
            ],
            accent: 'border-t-[#2FA41E]',
          },
          {
            icon: ThermometerSnowflake,
            title: '3. Industrial Ventilation & Evap',
            sub: 'ลดอุณหภูมิ 4–10°C ประหยัดไฟ 90%',
            items: [
              'Area Cooling: MTO (P), MTO (D), Close System',
              'Spot Cooling: DTN-180 (18K), DTN-300 (30K CMH)',
              'Jet Fan 2/3/4 หัว & แบบล้อเข็น ส่งลมไกล 20–30 ม.',
              'สร้าง Positive Pressure ป้องกันฝุ่นและแมลง',
            ],
            accent: 'border-t-[#0071AE]',
          },
          {
            icon: Gauge,
            title: '4. Energy Recovery & Saving',
            sub: 'ลดพลังงานระบบแอร์ ≥ 40%',
            items: [
              'Rotary Heat Exchanger ประสิทธิภาพสูงสุด 90%',
              'Air-to-Air Heat Exchanger (Pre-cool & Reheat)',
              'Pre-Cool+ ลดอุณหภูมิอากาศหน้าคอยล์ร้อน',
              'รองรับอากาศอุณหภูมิ 5°C ถึง 350°C',
            ],
            accent: 'border-t-amber-500',
          },
        ].map((pillar) => {
          const Icon = pillar.icon;
          return (
            <div
              key={pillar.title}
              className={`bg-white rounded-2xl border border-[#DCE3F0] border-t-4 ${pillar.accent} p-4 shadow-xs`}
            >
              <div className="flex items-start gap-2.5">
                <div className="p-2 rounded-xl bg-[#F4F7FC] text-[#08257B]">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-sm text-[#08257B]">{pillar.title}</h3>
                  <p className="text-[11px] text-[#0071AE] font-medium">{pillar.sub}</p>
                </div>
              </div>
              <ul className="mt-3 space-y-1.5 text-xs text-[#474747]">
                {pillar.items.map((it) => (
                  <li key={it} className="flex items-start gap-1.5">
                    <span className="text-[#08257B] mt-0.5">•</span>
                    <span>{it}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </section>

      {/* Interactive 7-Stage Business Process Flow */}
      <section className="bg-white rounded-2xl border border-[#DCE3F0] p-4 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-lg font-display font-bold text-[#08257B]">
              End-to-End Service Business Process Flow (คลิกแต่ละขั้นตอนเพื่อดูรายละเอียด)
            </h3>
            <p className="text-xs text-[#474747]">
              ออกแบบ workflow รองรับทั้งงาน PM รายรอบ, แจ้งซ่อมฉุกเฉิน CM, สำรวจติดตั้งใหม่ และสั่งอะไหล่
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#EAF2FB] text-[#08257B] self-start">
            ขั้นตอนที่ {activeStage.step} / 7
          </span>
        </div>

        {/* Horizontal Interactive Stepper */}
        <div className="overflow-x-auto pb-2">
          <div className="flex items-stretch gap-2 min-w-[720px]">
            {PROCESS_STAGES.map((stage, idx) => {
              const Icon = stage.icon;
              const isActive = stage.step === selectedStep;
              return (
                <React.Fragment key={stage.step}>
                  <button
                    type="button"
                    onClick={() => setSelectedStep(stage.step)}
                    className={`flex-1 p-3 rounded-xl border text-left transition cursor-pointer ${
                      isActive
                        ? 'bg-[#08257B] text-white border-[#08257B] shadow-md'
                        : 'bg-[#F4F7FC] text-[#333333] border-[#DCE3F0] hover:border-[#08257B]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                          isActive ? 'bg-white/20 text-white' : 'bg-[#08257B]/10 text-[#08257B]'
                        }`}
                      >
                        STEP {stage.step}
                      </span>
                      <Icon className={`w-4 h-4 ${isActive ? 'text-sky-300' : 'text-[#0071AE]'}`} />
                    </div>
                    <p className="mt-2 text-xs font-bold leading-snug">{stage.title}</p>
                    <p
                      className={`mt-0.5 text-[11px] leading-tight ${
                        isActive ? 'text-blue-100' : 'text-[#474747]'
                      }`}
                    >
                      {stage.thai}
                    </p>
                  </button>
                  {idx < PROCESS_STAGES.length - 1 && (
                    <div className="flex items-center text-slate-300 shrink-0">
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Selected Stage Detail Card */}
        <div className="mt-4 rounded-xl bg-[#EAF2FB]/60 border border-[#08257B]/15 p-4 sm:p-5">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#08257B] text-white text-xs font-semibold">
                  ขั้นตอนที่ {activeStage.step}: {activeStage.title}
                </span>
                <span className="text-xs font-medium text-[#0071AE] bg-white px-2.5 py-0.5 rounded-full border border-[#DCE3F0]">
                  ผู้รับผิดชอบ: {activeStage.actor}
                </span>
              </div>
              <h4 className="mt-2 text-base font-display font-bold text-[#08257B]">
                {activeStage.thai}
              </h4>
              <p className="mt-1.5 text-xs sm:text-sm text-[#333333] leading-relaxed">
                {activeStage.details}
              </p>
            </div>
            <div className="md:w-72 bg-white rounded-xl border border-[#DCE3F0] p-3.5 shrink-0">
              <p className="text-xs font-bold text-[#08257B] mb-2">ผลลัพธ์ในระบบ (Deliverables)</p>
              <ul className="space-y-1.5">
                {activeStage.outputs.map((out) => (
                  <li key={out} className="text-xs text-[#333333] flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#2FA41E] shrink-0" />
                    <span>{out}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Journey As-Is vs To-Be Table / Cards */}
      <section className="bg-white rounded-2xl border border-[#DCE3F0] p-4 sm:p-6 shadow-xs">
        <h3 className="text-lg font-display font-bold text-[#08257B] mb-1">
          Customer Journey Transformation (As-Is บนเว็บไซต์ → To-Be Web App)
        </h3>
        <p className="text-xs text-[#474747] mb-4">
          ยกระดับประสบการณ์ลูกค้าโรงงานและฟาร์มจาก Corporate Website สู่ Digital Service Center
        </p>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F4F7FC] text-[#08257B] text-xs">
                <th className="py-3 px-4 rounded-tl-xl font-bold w-56">Customer Journey Stage</th>
                <th className="py-3 px-4 font-bold">ปัจจุบัน (As-Is บน utile.co.th)</th>
                <th className="py-3 px-4 rounded-tr-xl font-bold">ระบบใหม่ (To-Be UTIL Service Center)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE3F0] text-xs sm:text-sm">
              {JOURNEY_ROWS.map((row) => (
                <tr key={row.stage} className="hover:bg-[#F4F7FC]/60">
                  <td className="py-3.5 px-4 font-semibold text-[#08257B] align-top">{row.stage}</td>
                  <td className="py-3.5 px-4 text-[#474747] align-top">{row.asIs}</td>
                  <td className="py-3.5 px-4 text-[#202020] font-medium align-top">
                    <span className="inline-flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#2FA41E] shrink-0 mt-0.5" />
                      <span>{row.toBe}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden space-y-3">
          {JOURNEY_ROWS.map((row) => (
            <div key={row.stage} className="rounded-xl border border-[#DCE3F0] p-3.5 bg-[#F4F7FC]/50">
              <p className="text-xs font-bold text-[#08257B]">{row.stage}</p>
              <div className="mt-2 space-y-2 text-xs">
                <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                  <span className="text-[10px] font-bold uppercase text-slate-500">As-Is:</span>
                  <p className="text-[#474747] mt-0.5">{row.asIs}</p>
                </div>
                <div className="p-2.5 rounded-lg bg-[#EAF2FB] border border-[#08257B]/15">
                  <span className="text-[10px] font-bold uppercase text-[#0071AE]">To-Be Web App:</span>
                  <p className="text-[#08257B] font-medium mt-0.5">{row.toBe}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Theme Colors, Fonts & Recommendations */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-[#DCE3F0] p-5 shadow-xs">
          <h3 className="text-base font-display font-bold text-[#08257B] flex items-center gap-2">
            <Palette className="w-4 h-4 text-[#0071AE]" />
            Theme สีและฟอนต์จริงจาก utile.co.th
          </h3>
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {[
              { name: 'Utile Navy', hex: '#08257B', text: 'text-white' },
              { name: 'Deep Navy', hex: '#0B2054', text: 'text-white' },
              { name: 'Cooling Blue', hex: '#0071AE', text: 'text-white' },
              { name: 'Healthy Green', hex: '#2FA41E', text: 'text-white' },
              { name: 'Alert Red', hex: '#CD332D', text: 'text-white' },
              { name: 'Clean Surface', hex: '#F4F7FC', text: 'text-[#08257B] border border-[#DCE3F0]' },
            ].map((c) => (
              <div
                key={c.hex}
                className={`rounded-xl p-3 ${c.text}`}
                style={{ backgroundColor: c.hex }}
              >
                <p className="text-xs font-bold">{c.name}</p>
                <p className="text-[11px] opacity-90 font-mono">{c.hex}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 p-3 rounded-xl bg-[#F4F7FC] border border-[#DCE3F0] text-xs text-[#333333] space-y-1">
            <p>
              <strong>Primary UI Font:</strong> <span className="font-sans font-semibold text-[#08257B]">Prompt</span> (ฟอนต์หลักของเมนู เนื้อหา และฟอร์มบน utile.co.th)
            </p>
            <p>
              <strong>Display / KPI Font:</strong> <span className="font-display font-semibold text-[#08257B]">Kanit</span> (ฟอนต์หัวข้อและตัวเลขหลักบน utile.co.th)
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#DCE3F0] p-5 shadow-xs">
          <h3 className="text-base font-display font-bold text-[#08257B] flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#0071AE]" />
            ข้อเสนอแนะต่อยอดในระยะถัดไป (Production Roadmap)
          </h3>
          <ul className="mt-3.5 space-y-2.5 text-xs sm:text-sm text-[#333333]">
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[#08257B] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                1
              </span>
              <span>
                <strong>เชื่อมต่อ LINE OA (@utile) + LIFF:</strong> แจ้งเตือนสถานะช่างกำลังเดินทาง,
                ใบเสนอราคาพร้อมอนุมัติ และเตือนรอบล้าง Evap อัตโนมัติผ่าน LINE
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[#08257B] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                2
              </span>
              <span>
                <strong>QR Code Sticker ประจำตัวเครื่อง:</strong> ติดบนเครื่อง DTN-300 / HuTek
                Dehumidifier / UTI-200R8 ให้ช่างและลูกค้าสแกนดูประวัติหรือแจ้งซ่อมได้ทันที
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[#08257B] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                3
              </span>
              <span>
                <strong>IoT Telemetry (UTI-200R8 & Cleanroom Sensor):</strong> รับค่า °C / %RH
                แบบเรียลไทม์ เพื่อเปิดใบแจ้งซ่อมเชิงพยากรณ์ (Predictive Maintenance) อัตโนมัติ
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[#08257B] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                4
              </span>
              <span>
                <strong>เชื่อมต่อ ERP & ใบกำกับภาษีอิเล็กทรอนิกส์:</strong> ผูกระบบคลังอะไหล่
                CeLPad/Rotor กับการออกใบเสนอราคาและใบแจ้งหนี้อัตโนมัติ
              </span>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
};
