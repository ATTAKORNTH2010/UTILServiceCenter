import React, { useMemo, useState } from 'react';
import {
  Building2,
  Calendar,
  MapPin,
  Phone,
  Plus,
  ShieldCheck,
  Thermometer,
  Wrench,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SYSTEM_CATEGORY_META } from '../../data/seedData';
import type { IndustryType, MATier, ServiceType, SystemCategory } from '../../types';

interface UserEquipmentViewProps {
  onRequestServiceForEquipment: (equipmentId: string, serviceType: ServiceType) => void;
}

const INDUSTRIES: IndustryType[] = [
  'อาหารและเครื่องดื่ม',
  'ยาและเวชภัณฑ์ / Cleanroom',
  'อิเล็กทรอนิกส์ / ชิ้นส่วน',
  'ฟาร์มปศุสัตว์ / โรงเรือนเกษตร',
  'โรงงานผลิต / คลังสินค้า',
  'อาคารสำนักงาน / โรงพยาบาล / โรงแรม',
];

/** Internal Customer Organizations & Installed Equipment Directory (Accessible by both Staff & Admin) */
export const UserEquipmentView: React.FC<UserEquipmentViewProps> = ({
  onRequestServiceForEquipment,
}) => {
  const { customers, equipment, addCustomer, addEquipment } = useApp();
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('all');
  const [showAddEq, setShowAddEq] = useState(false);
  const [showAddCust, setShowAddCust] = useState(false);

  // Add equipment form state
  const [eqCustomerId, setEqCustomerId] = useState(customers[0]?.id || '');
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('Utile Engineering');
  const [model, setModel] = useState('');
  const [category, setCategory] = useState<SystemCategory>('industrial_evap');
  const [locationArea, setLocationArea] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [targetTempC, setTargetTempC] = useState('26');
  const [targetRh, setTargetRh] = useState('60');
  const [maContract, setMaContract] = useState(true);

  // Add customer form state
  const [custName, setCustName] = useState('');
  const [custIndustry, setCustIndustry] = useState<IndustryType>('โรงงานผลิต / คลังสินค้า');
  const [custContact, setCustContact] = useState('');
  const [custPos, setCustPos] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [custAddr, setCustAddr] = useState('');
  const [custMaTier, setCustMaTier] = useState<MATier>('Gold MA');

  const visibleEquipment = useMemo(() => {
    if (selectedCustomerId === 'all') return equipment;
    return equipment.filter((e) => e.customerId === selectedCustomerId);
  }, [equipment, selectedCustomerId]);

  const handleAddEq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !model.trim() || !eqCustomerId) return;
    addEquipment({
      customerId: eqCustomerId,
      name: name.trim(),
      brand: brand.trim(),
      model: model.trim(),
      category,
      locationArea: locationArea.trim() || 'พื้นที่การผลิตหลัก',
      serialNumber: serialNumber.trim(),
      targetTempC: targetTempC ? Number(targetTempC) : undefined,
      targetRh: targetRh ? Number(targetRh) : undefined,
      maContract,
    });
    setShowAddEq(false);
    setName('');
    setModel('');
    setLocationArea('');
    setSerialNumber('');
  };

  const handleAddCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName.trim() || !custContact.trim()) return;
    const created = addCustomer({
      companyName: custName,
      industry: custIndustry,
      contactName: custContact,
      contactPosition: custPos,
      phone: custPhone,
      email: custEmail,
      siteAddress: custAddr,
      maTier: custMaTier,
    });
    setEqCustomerId(created.id);
    setSelectedCustomerId(created.id);
    setShowAddCust(false);
    setCustName('');
    setCustContact('');
    setCustPos('');
    setCustPhone('');
    setCustEmail('');
    setCustAddr('');
  };

  return (
    <div className="space-y-5">
      {/* Header & Action Buttons */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white rounded-2xl border border-[#DCE3F0] p-4 sm:p-5 shadow-xs">
        <div>
          <h2 className="text-lg font-display font-bold text-[#08257B]">
            ฐานข้อมูลลูกค้าองค์กร สัญญา MA และทะเบียนเครื่องจักรติดตั้ง
          </h2>
          <p className="text-xs text-[#474747] mt-0.5">
            ใช้ตรวจสอบข้อมูลโรงงานลูกค้า เบอร์ผู้ติดต่อ สถานะสัญญา MA และเปิดใบงาน PM/ซ่อมได้ทันที
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowAddCust(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EAF2FB] hover:bg-[#08257B] text-[#08257B] hover:text-white text-xs font-semibold transition cursor-pointer"
          >
            <Building2 className="w-4 h-4" />
            เพิ่มลูกค้าองค์กร
          </button>
          <button
            type="button"
            onClick={() => setShowAddEq(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#08257B] hover:bg-[#061A57] text-white text-xs font-semibold transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            ลงทะเบียนเครื่องจักรลูกค้า
          </button>
        </div>
      </div>

      {/* Customer Organizations Filter Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => setSelectedCustomerId('all')}
          className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
            selectedCustomerId === 'all'
              ? 'bg-[#08257B] text-white border-[#08257B]'
              : 'bg-white text-[#202020] border-[#DCE3F0] hover:border-[#08257B]/40'
          }`}
        >
          <p className="text-xs font-bold">ลูกค้าทั้งหมด ({customers.length} องค์กร)</p>
          <p className={`text-[11px] mt-1 ${selectedCustomerId === 'all' ? 'text-blue-200' : 'text-[#474747]'}`}>
            เครื่องจักรในฐานข้อมูลรวม {equipment.length} ระบบ
          </p>
        </button>

        {customers.map((c) => {
          const active = selectedCustomerId === c.id;
          const eqCount = equipment.filter((e) => e.customerId === c.id).length;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedCustomerId(c.id)}
              className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                active
                  ? 'bg-[#08257B] text-white border-[#08257B]'
                  : 'bg-white text-[#202020] border-[#DCE3F0] hover:border-[#08257B]/40'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className={`font-mono text-[10px] font-bold ${active ? 'text-sky-200' : 'text-[#0071AE]'}`}>
                  {c.code}
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    active
                      ? 'bg-white/20 text-white'
                      : c.maTier === 'On-Demand'
                        ? 'bg-slate-100 text-slate-600'
                        : 'bg-emerald-50 text-[#1F7A13]'
                  }`}
                >
                  {c.maTier}
                </span>
              </div>
              <p className="text-xs font-bold truncate mt-1">{c.companyName}</p>
              <p className={`text-[11px] truncate mt-0.5 flex items-center gap-1 ${active ? 'text-blue-200' : 'text-[#474747]'}`}>
                <Phone className="w-3 h-3 shrink-0" />
                {c.contactName} • {eqCount} เครื่อง
              </p>
            </button>
          );
        })}
      </div>

      {/* Equipment Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleEquipment.map((eq) => {
          const cat = SYSTEM_CATEGORY_META[eq.category];
          const pmType: ServiceType =
            eq.category === 'humidity_cleanroom' || eq.category === 'energy_saving'
              ? 'pm_dehumidifier'
              : 'pm_evap';
          return (
            <div
              key={eq.id}
              className="bg-white rounded-2xl border border-[#DCE3F0] p-5 shadow-xs flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-[#EAF2FB] text-[#08257B]">
                      {eq.code}
                    </span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${cat.colorClass}`}>
                      {cat.shortLabel}
                    </span>
                  </div>
                  {eq.maContract ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#1F7A13] border border-emerald-200">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      MA Active
                    </span>
                  ) : (
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      On-Demand
                    </span>
                  )}
                </div>

                <div>
                  <p className="text-xs font-bold text-[#0071AE]">{eq.companyName}</p>
                  <h3 className="font-display font-bold text-base text-[#08257B] mt-0.5">
                    {eq.name}
                  </h3>
                  <p className="text-xs text-[#474747] mt-0.5">
                    {eq.brand} • รุ่น {eq.model} • S/N:{' '}
                    <span className="font-mono">{eq.serialNumber}</span>
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs text-[#474747] bg-[#F4F7FC] p-3 rounded-xl">
                  <div className="flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#0071AE] shrink-0 mt-0.5" />
                    <span>{eq.locationArea}</span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <Thermometer className="w-3.5 h-3.5 text-[#0071AE] shrink-0 mt-0.5" />
                    <span>
                      สเปค: {eq.targetTempC ?? '-'}°C / {eq.targetRh ?? '-'}%RH
                    </span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#2FA41E] shrink-0 mt-0.5" />
                    <span>PM ล่าสุด: {eq.lastPmDate}</span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <span>
                      PM ถัดไป: <strong className="text-[#08257B]">{eq.nextPmDate}</strong>
                    </span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-[#474747] font-medium">สุขภาพระบบ (Equipment Health)</span>
                    <span
                      className={`font-bold ${
                        eq.healthScore >= 85
                          ? 'text-[#1F7A13]'
                          : eq.healthScore >= 70
                            ? 'text-amber-700'
                            : 'text-[#CD332D]'
                      }`}
                    >
                      {eq.healthScore}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        eq.healthScore >= 85
                          ? 'bg-[#2FA41E]'
                          : eq.healthScore >= 70
                            ? 'bg-amber-500'
                            : 'bg-[#CD332D]'
                      }`}
                      style={{ width: `${eq.healthScore}%` }}
                    />
                  </div>
                </div>

                {eq.notes && (
                  <p className="text-[11px] text-[#474747] bg-amber-50/70 border border-amber-200/70 p-2.5 rounded-lg">
                    บันทึกวิศวกร: {eq.notes}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-[#DCE3F0]">
                <button
                  type="button"
                  onClick={() => onRequestServiceForEquipment(eq.id, pmType)}
                  className="flex-1 py-2 px-3 rounded-xl bg-[#08257B] hover:bg-[#061A57] text-white text-xs font-semibold transition cursor-pointer"
                >
                  เปิดใบงาน PM เครื่องนี้
                </button>
                <button
                  type="button"
                  onClick={() => onRequestServiceForEquipment(eq.id, 'cm_repair')}
                  className="flex-1 py-2 px-3 rounded-xl bg-red-50 hover:bg-[#CD332D] text-[#CD332D] hover:text-white border border-red-200 text-xs font-semibold transition flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  เปิดใบแจ้งซ่อม CM
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Customer Modal */}
      {showAddCust && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4">
          <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-2xl border border-[#DCE3F0]">
            <div className="px-5 py-4 bg-[#08257B] text-white flex items-center justify-between">
              <h3 className="font-display font-bold text-base">เพิ่มข้อมูลลูกค้าองค์กรใหม่</h3>
              <button
                type="button"
                onClick={() => setShowAddCust(false)}
                className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddCustomer} className="p-5 space-y-3.5 max-h-[80vh] overflow-y-auto">
              <div>
                <label className="block text-xs font-semibold text-[#333333] mb-1">
                  ชื่อบริษัท / โรงงาน / ฟาร์มลูกค้า *
                </label>
                <input
                  type="text"
                  required
                  value={custName}
                  onChange={(e) => setCustName(e.target.value)}
                  placeholder="เช่น บจก. เอเชียฟู้ด แมนูแฟคเจอริ่ง จำกัด"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#CBD5E1] outline-none focus:border-[#08257B]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#333333] mb-1">อุตสาหกรรม</label>
                  <select
                    value={custIndustry}
                    onChange={(e) => setCustIndustry(e.target.value as IndustryType)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-[#CBD5E1] bg-white outline-none"
                  >
                    {INDUSTRIES.map((i) => (
                      <option key={i} value={i}>
                        {i}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#333333] mb-1">ระดับสัญญา MA</label>
                  <select
                    value={custMaTier}
                    onChange={(e) => setCustMaTier(e.target.value as MATier)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-[#CBD5E1] bg-white outline-none"
                  >
                    <option value="Gold MA">Gold MA (รายปี + ฉุกเฉิน 24 ชม.)</option>
                    <option value="Silver MA">Silver MA (PM รายไตรมาส)</option>
                    <option value="On-Demand">On-Demand (รายครั้ง)</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#333333] mb-1">
                    ชื่อผู้ติดต่อหลัก *
                  </label>
                  <input
                    type="text"
                    required
                    value={custContact}
                    onChange={(e) => setCustContact(e.target.value)}
                    placeholder="คุณ..."
                    className="w-full px-3 py-2 text-sm rounded-xl border border-[#CBD5E1] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#333333] mb-1">เบอร์โทรศัพท์ *</label>
                  <input
                    type="tel"
                    required
                    value={custPhone}
                    onChange={(e) => setCustPhone(e.target.value)}
                    placeholder="08X-XXX-XXXX"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-[#CBD5E1] outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#333333] mb-1">ตำแหน่งผู้ติดต่อ</label>
                  <input
                    type="text"
                    value={custPos}
                    onChange={(e) => setCustPos(e.target.value)}
                    placeholder="ผู้จัดการซ่อมบำรุง"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-[#CBD5E1] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#333333] mb-1">อีเมลลูกค้า</label>
                  <input
                    type="email"
                    value={custEmail}
                    onChange={(e) => setCustEmail(e.target.value)}
                    placeholder="contact@client.co.th"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-[#CBD5E1] outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#333333] mb-1">
                  ที่ตั้งโรงงาน / นิคมอุตสาหกรรม *
                </label>
                <input
                  type="text"
                  required
                  value={custAddr}
                  onChange={(e) => setCustAddr(e.target.value)}
                  placeholder="เช่น นิคมอุตสาหกรรมอมตะนคร จ.ชลบุรี"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-[#CBD5E1] outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddCust(false)}
                  className="px-4 py-2 rounded-xl bg-[#F4F7FC] text-[#333333] text-xs font-semibold cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#08257B] hover:bg-[#061A57] text-white text-xs font-semibold cursor-pointer"
                >
                  บันทึกลูกค้าใหม่
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Equipment Modal */}
      {showAddEq && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4">
          <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-2xl border border-[#DCE3F0]">
            <div className="px-5 py-4 bg-[#08257B] text-white flex items-center justify-between">
              <h3 className="font-display font-bold text-base">ลงทะเบียนเครื่องจักรของลูกค้า</h3>
              <button
                type="button"
                onClick={() => setShowAddEq(false)}
                className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddEq} className="p-5 space-y-3.5 max-h-[80vh] overflow-y-auto">
              <div>
                <label className="block text-xs font-semibold text-[#333333] mb-1">
                  ลูกค้าเจ้าของเครื่อง *
                </label>
                <select
                  value={eqCustomerId}
                  onChange={(e) => setEqCustomerId(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-[#CBD5E1] bg-white outline-none"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.companyName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#333333] mb-1">
                  ชื่อเครื่องจักร / ระบบ *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="เช่น เครื่องอีแวปโรงงาน DTN-180 อาคาร 3"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#CBD5E1] focus:border-[#08257B] outline-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#333333] mb-1">ยี่ห้อ *</label>
                  <input
                    type="text"
                    required
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="Utile / HuTek / ยี่ห้ออื่น"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-[#CBD5E1] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#333333] mb-1">รุ่น *</label>
                  <input
                    type="text"
                    required
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder="เช่น DTN-180, HD-150B, UTI-200R8"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-[#CBD5E1] outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#333333] mb-1">หมวดหมู่ระบบ</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as SystemCategory)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-[#CBD5E1] bg-white outline-none"
                >
                  {Object.entries(SYSTEM_CATEGORY_META).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#333333] mb-1">พื้นที่ติดตั้ง</label>
                  <input
                    type="text"
                    value={locationArea}
                    onChange={(e) => setLocationArea(e.target.value)}
                    placeholder="เช่น ไลน์บรรจุอาคาร 2"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-[#CBD5E1] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#333333] mb-1">Serial Number</label>
                  <input
                    type="text"
                    value={serialNumber}
                    onChange={(e) => setSerialNumber(e.target.value)}
                    placeholder="UEI-XXXX"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-[#CBD5E1] outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#333333] mb-1">
                    อุณหภูมิเป้าหมาย (°C)
                  </label>
                  <input
                    type="number"
                    value={targetTempC}
                    onChange={(e) => setTargetTempC(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-[#CBD5E1] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#333333] mb-1">
                    ความชื้นเป้าหมาย (%RH)
                  </label>
                  <input
                    type="number"
                    value={targetRh}
                    onChange={(e) => setTargetRh(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-[#CBD5E1] outline-none"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs text-[#333333] cursor-pointer">
                <input
                  type="checkbox"
                  checked={maContract}
                  onChange={(e) => setMaContract(e.target.checked)}
                  className="accent-[#08257B] w-4 h-4"
                />
                <span>อยู่ภายใต้สัญญาบำรุงรักษารายปี (MA Contract) กับ Utile</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddEq(false)}
                  className="px-4 py-2 rounded-xl bg-[#F4F7FC] text-[#333333] text-xs font-semibold cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#08257B] hover:bg-[#061A57] text-white text-xs font-semibold cursor-pointer"
                >
                  บันทึกเข้าทะเบียนเครื่องจักร
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
