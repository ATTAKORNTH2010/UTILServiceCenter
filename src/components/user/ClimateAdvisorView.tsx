import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Droplets,
  Factory,
  Gauge,
  PhoneCall,
  Sparkles,
  ThermometerSnowflake,
  Zap,
} from 'lucide-react';

interface ClimateAdvisorViewProps {
  onSendSurveyWithEstimate: (summaryText: string) => void;
}

type SpaceType = 'factory' | 'warehouse' | 'livestock' | 'cleanroom';

export const ClimateAdvisorView: React.FC<ClimateAdvisorViewProps> = ({
  onSendSurveyWithEstimate,
}) => {
  const [spaceType, setSpaceType] = useState<SpaceType>('factory');
  const [areaSqm, setAreaSqm] = useState<number>(600);
  const [heightM, setHeightM] = useState<number>(6);
  const [outdoorTemp, setOutdoorTemp] = useState<number>(36);
  const [hoursPerDay, setHoursPerDay] = useState<number>(10);

  const calc = useMemo(() => {
    const volumeM3 = areaSqm * heightM;
    if (spaceType === 'cleanroom') {
      const airChanges = 20;
      const requiredCmh = Math.round(volumeM3 * airChanges);
      const units = Math.max(1, Math.ceil(areaSqm / 180));
      return {
        model: 'HuTek Desiccant Dehumidifier + Arid Cool (Cleanroom Control)',
        units,
        unitLabel: 'ชุดระบบควบคุมความชื้น 1–99%RH',
        expectedTemp: '20 – 22 °C (ควบคุมคงที่ 30–40%RH)',
        tempDropText: 'ควบคุมความชื้นแม่นยำ ป้องกันเชื้อรา/สนิม/ฝุ่น PM2.5',
        acMonthlyCost: Math.round(areaSqm * 85 * (hoursPerDay / 10)),
        utileMonthlyCost: Math.round(areaSqm * 48 * (hoursPerDay / 10)),
        savingPct: 43,
        extraTip: `แนะนำเสริมวงล้อ Rotary Heat Exchanger (ประหยัดไฟระบบแอร์เพิ่ม ≥ 40%) • ปริมาณลมหมุนเวียน ~${requiredCmh.toLocaleString()} CMH`,
      };
    }

    if (spaceType === 'livestock') {
      const airChanges = 35;
      const requiredCmh = Math.round(volumeM3 * airChanges);
      const fans = Math.max(4, Math.ceil(requiredCmh / 42000));
      const padSqm = Math.max(18, Math.round(requiredCmh / 6500));
      const expectedLow = Math.max(25, outdoorTemp - 8);
      return {
        model: `พัดลมไฟเบอร์กลาส UTFAN 50" + แผ่น CeLPad Dark (~${padSqm} ตร.ม.) + คอนโทรล UTI-200R8`,
        units: fans,
        unitLabel: 'ตัว (พัดลม UTFAN IP55)',
        expectedTemp: `${expectedLow} – ${expectedLow + 2} °C`,
        tempDropText: `ลดอุณหภูมิได้ ~6–8°C พร้อมระบบปิดกันแสงและโรคสัตว์`,
        acMonthlyCost: Math.round(areaSqm * 70 * (hoursPerDay / 10)),
        utileMonthlyCost: Math.round(fans * 1.1 * hoursPerDay * 30 * 4.2),
        savingPct: 88,
        extraTip: `แนะนำ CeLPad Nano Xtreme หากใช้น้ำบาดาลเพื่อลดคราบตะกรันแคลเซียม`,
      };
    }

    // Factory or Warehouse Evap Cooling (DTN-180 / DTN-300 / Area Cooling MTO)
    const airChanges = spaceType === 'factory' ? 25 : 18;
    const requiredCmh = Math.round(volumeM3 * airChanges);
    const useDtn300 = areaSqm >= 400;
    const cmhPerUnit = useDtn300 ? 30000 : 18000;
    const units = Math.max(1, Math.ceil(requiredCmh / cmhPerUnit));
    const kwPerUnit = useDtn300 ? 3.0 : 1.5;
    const utileMonthlyCost = Math.round(units * kwPerUnit * hoursPerDay * 26 * 4.2);
    const acMonthlyCost = Math.round(utileMonthlyCost * 10.5); // Evap uses ~5-10% electricity of AC per utile.co.th
    const expectedLow = Math.max(25, outdoorTemp - 9);

    return {
      model: useDtn300
        ? 'Utile DTN-300 (30,000 CMH) หรือ Area Cooling MTO (D) ต่อท่อลม'
        : 'Utile DTN-180 (18,000 CMH) / Spot Cooling + Jet Fan',
      units,
      unitLabel: 'เครื่อง',
      expectedTemp: `${expectedLow} – ${expectedLow + 2} °C`,
      tempDropText: 'ลดอุณหภูมิได้ 6–10°C อากาศบริสุทธิ์ 100% สร้าง Positive Pressure กันฝุ่น',
      acMonthlyCost,
      utileMonthlyCost,
      savingPct: 90,
      extraTip: `ปริมาณลมเป้าหมาย ~${requiredCmh.toLocaleString()} CMH • ต้นทุนติดตั้งไม่เกิน 30% ของระบบแอร์ทั่วไป`,
    };
  }, [spaceType, areaSqm, heightM, outdoorTemp, hoursPerDay]);

  const monthlySaving = Math.max(0, calc.acMonthlyCost - calc.utileMonthlyCost);

  const handleRequestSurvey = () => {
    const summary = `[ผลคำนวณเบื้องต้นจาก UTIL Climate Advisor]\nประเภทพื้นที่: ${spaceType} | พื้นที่: ${areaSqm} ตร.ม. × สูง ${heightM} ม. | อุณหภูมิภายนอก: ${outdoorTemp}°C | ใช้งาน ${hoursPerDay} ชม./วัน\nระบบที่แนะนำ: ${calc.model} จำนวน ${calc.units} ${calc.unitLabel}\nคาดการณ์ประหยัดค่าไฟ: ~${monthlySaving.toLocaleString()} บาท/เดือน (${calc.savingPct}%)\nขอให้ทีมวิศวกร Utile นัดเข้าสำรวจหน้างานเพื่อออกแบบและเสนอราคาอย่างเป็นทางการ`;
    onSendSurveyWithEstimate(summary);
  };

  return (
    <div className="space-y-6">
      {/* Interactive Estimator Card */}
      <section className="bg-white rounded-2xl border border-[#DCE3F0] shadow-xs overflow-hidden">
        <div className="px-5 py-4 bg-gradient-to-r from-[#061A57] to-[#08257B] text-white flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white/15 text-sky-200">
              <Sparkles className="w-3.5 h-3.5" />
              Internal Engineering & Sales Sizing Tool
            </span>
            <h2 className="mt-1.5 text-lg sm:text-xl font-display font-bold flex items-center gap-2">
              <Calculator className="w-5 h-5 text-sky-300" />
              เครื่องมือคำนวณสเปค Evap / ความชื้น และประหยัดพลังงานให้ลูกค้า
            </h2>
          </div>
          <span className="text-xs text-blue-200">
            อ้างอิงสเปคจริง DTN-180 / DTN-300 / UTFAN / HuTek จาก utile.co.th
          </span>
        </div>

        <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Inputs */}
          <div className="lg:col-span-5 space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#08257B] mb-2">
                1. เลือกลักษณะพื้นที่ใช้งาน
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'factory', label: 'โรงงานผลิต', icon: Factory },
                  { id: 'warehouse', label: 'คลังสินค้า/โถงใหญ่', icon: ThermometerSnowflake },
                  { id: 'livestock', label: 'โรงเรือน/อีแวปฟาร์ม', icon: Gauge },
                  { id: 'cleanroom', label: 'ห้องควบคุมความชื้น/ยา', icon: Droplets },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = spaceType === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSpaceType(opt.id as SpaceType)}
                      className={`p-3 rounded-xl border text-left text-xs font-semibold flex items-center gap-2 transition cursor-pointer ${
                        active
                          ? 'bg-[#08257B] text-white border-[#08257B]'
                          : 'bg-[#F4F7FC] text-[#333333] border-[#DCE3F0] hover:border-[#08257B]/40'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-sky-300' : 'text-[#0071AE]'}`} />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-[#333333]">ขนาดพื้นที่ (ตร.ม.)</span>
                <span className="text-[#08257B] font-bold">{areaSqm.toLocaleString()} ตร.ม.</span>
              </div>
              <input
                type="range"
                min={100}
                max={3000}
                step={50}
                value={areaSqm}
                onChange={(e) => setAreaSqm(Number(e.target.value))}
                className="w-full accent-[#08257B]"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#333333] mb-1">
                  ความสูง (ม.)
                </label>
                <input
                  type="number"
                  min={2.5}
                  max={15}
                  step={0.5}
                  value={heightM}
                  onChange={(e) => setHeightM(Math.max(2.5, Number(e.target.value)))}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-[#CBD5E1] outline-none focus:border-[#08257B]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#333333] mb-1">
                  อุณหภูมิภายนอก (°C)
                </label>
                <input
                  type="number"
                  min={28}
                  max={44}
                  value={outdoorTemp}
                  onChange={(e) => setOutdoorTemp(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-[#CBD5E1] outline-none focus:border-[#08257B]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#333333] mb-1">
                  ใช้งาน (ชม./วัน)
                </label>
                <input
                  type="number"
                  min={4}
                  max={24}
                  value={hoursPerDay}
                  onChange={(e) => setHoursPerDay(Math.min(24, Math.max(4, Number(e.target.value))))}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-[#CBD5E1] outline-none focus:border-[#08257B]"
                />
              </div>
            </div>
          </div>

          {/* Right Computed Result */}
          <div className="lg:col-span-7 rounded-2xl bg-[#F4F7FC] border border-[#DCE3F0] p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#0071AE] uppercase tracking-wider">
                  ผลการประเมินเบื้องต้นโดย Utile Advisor
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-[#2FA41E] text-white">
                  <Zap className="w-3.5 h-3.5" />
                  ประหยัดไฟ ~{calc.savingPct}%
                </span>
              </div>

              <div className="bg-white rounded-xl border border-[#DCE3F0] p-4">
                <p className="text-xs text-[#474747]">ระบบและรุ่นเครื่องที่แนะนำ</p>
                <p className="font-display font-bold text-base sm:text-lg text-[#08257B] mt-0.5">
                  {calc.model}
                </p>
                <div className="mt-3 grid grid-cols-2 gap-3 pt-3 border-t border-[#DCE3F0]">
                  <div>
                    <p className="text-[11px] text-[#474747]">จำนวนแนะนำเบื้องต้น</p>
                    <p className="text-xl font-display font-bold text-[#08257B]">
                      {calc.units} <span className="text-xs font-normal">{calc.unitLabel}</span>
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#474747]">อุณหภูมิคาดการณ์</p>
                    <p className="text-xl font-display font-bold text-[#0071AE]">
                      {calc.expectedTemp}
                    </p>
                  </div>
                </div>
                <p className="mt-2.5 text-xs text-[#1F7A13] font-medium flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  {calc.tempDropText}
                </p>
              </div>

              {/* Monthly Electricity Comparison */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="bg-white rounded-xl border border-[#DCE3F0] p-3">
                  <p className="text-[11px] text-[#474747]">ค่าไฟแอร์ทั่วไป/เดือน</p>
                  <p className="text-base font-display font-bold text-slate-500 line-through">
                    {calc.acMonthlyCost.toLocaleString()} ฿
                  </p>
                </div>
                <div className="bg-white rounded-xl border border-[#08257B]/20 p-3">
                  <p className="text-[11px] text-[#474747]">ค่าไฟระบบ Utile/เดือน</p>
                  <p className="text-base font-display font-bold text-[#08257B]">
                    {calc.utileMonthlyCost.toLocaleString()} ฿
                  </p>
                </div>
                <div className="bg-emerald-50 rounded-xl border border-emerald-200 p-3">
                  <p className="text-[11px] text-[#1F7A13] font-semibold">ประหยัดได้ประมาณ/เดือน</p>
                  <p className="text-base font-display font-bold text-[#1F7A13]">
                    {monthlySaving.toLocaleString()} ฿
                  </p>
                </div>
              </div>

              <p className="text-[11px] text-[#474747]">{calc.extraTip}</p>
            </div>

            <button
              type="button"
              onClick={handleRequestSurvey}
              className="w-full py-3 rounded-xl bg-[#08257B] hover:bg-[#061A57] text-white text-sm font-semibold shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
            >
              นำผลคำนวณนี้ไปเปิดใบงานสำรวจหน้างานให้ลูกค้า
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Contact & Direct Channels Card */}
      <section className="rounded-2xl bg-white border border-[#DCE3F0] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-start gap-3">
          <div className="p-3 rounded-2xl bg-[#EAF2FB] text-[#08257B] shrink-0">
            <PhoneCall className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-[#08257B]">
              ปรึกษาทีมวิศวกร Utile Engineering โดยตรง
            </h3>
            <p className="text-xs text-[#474747] mt-0.5">
              บริษัท ยูที เอ็นยิเนียริ่ง อินเตอร์เนชั่นแนล จำกัด • 91 ซ.อรรคพัฒน์ (ทองหล่อ 17) สุขุมวิท 55 กทม. 10110
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="tel:021852831"
            className="px-4 py-2 rounded-xl bg-[#08257B] text-white text-xs font-semibold hover:bg-[#061A57] transition"
          >
            โทร 02-185-2831-4
          </a>
          <a
            href="tel:0953683813"
            className="px-4 py-2 rounded-xl bg-[#0071AE] text-white text-xs font-semibold hover:bg-[#08257B] transition"
          >
            สายด่วน 095-368-3813
          </a>
          <a
            href="https://line.me/ti/p/~@utile"
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2 rounded-xl bg-[#2FA41E] text-white text-xs font-semibold hover:opacity-90 transition"
          >
            LINE @utile
          </a>
        </div>
      </section>
    </div>
  );
};
