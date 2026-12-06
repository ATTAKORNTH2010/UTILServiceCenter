import React, { useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  CheckCircle2,
  Eye,
  EyeOff,
  GitBranch,
  HardHat,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { STAFF_DEPARTMENTS } from '../data/seedData';
import type { StaffDepartment, UserRole } from '../types';
import { UtileLogo } from './UtileLogo';
import { BusinessFlowView } from './BusinessFlowView';

export const AuthPage: React.FC = () => {
  const { login, register, quickDemoLogin } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [showFlowModal, setShowFlowModal] = useState(false);

  // Login state
  const [loginEmail, setLoginEmail] = useState('kittipong@utile.co.th');
  const [loginPassword, setLoginPassword] = useState('staff1234');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Register state (Internal Employee)
  const [regRole, setRegRole] = useState<UserRole>('user');
  const [regName, setRegName] = useState('');
  const [regEmpCode, setRegEmpCode] = useState('');
  const [regDept, setRegDept] = useState<StaffDepartment>(STAFF_DEPARTMENTS[0]);
  const [regPosition, setRegPosition] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regSafetyCert, setRegSafetyCert] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [acceptPolicy, setAcceptPolicy] = useState(true);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const res = login(loginEmail, loginPassword);
    if (!res.ok) {
      setErrorMsg(res.error || 'เข้าสู่ระบบไม่สำเร็จ');
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!regName.trim() || !regEmail.trim() || !regPhone.trim()) {
      setErrorMsg('กรุณากรอกชื่อ-นามสกุล อีเมลพนักงาน และเบอร์โทรศัพท์ให้ครบถ้วน');
      return;
    }
    if (regPassword.length < 6) {
      setErrorMsg('รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร');
      return;
    }
    if (regPassword !== regConfirm) {
      setErrorMsg('รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน');
      return;
    }
    if (!acceptPolicy) {
      setErrorMsg('กรุณายอมรับระเบียบการรักษาความลับและใช้งานระบบภายในบริษัทก่อนลงทะเบียน');
      return;
    }
    const res = register({
      fullName: regName,
      employeeCode: regEmpCode,
      email: regEmail,
      password: regPassword,
      role: regRole,
      department: regDept,
      position: regPosition,
      phone: regPhone,
      safetyCert: regSafetyCert,
    });
    if (!res.ok) {
      setErrorMsg(res.error || 'ลงทะเบียนไม่สำเร็จ');
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7FC] flex flex-col lg:flex-row">
      {/* Left Brand Panel */}
      <aside className="relative bg-gradient-to-br from-[#061A57] via-[#08257B] to-[#0B2054] text-white lg:w-[46%] xl:w-[44%] p-6 sm:p-8 lg:p-12 flex flex-col justify-between overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />
        <div className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-[#0071AE]/30 blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-center justify-between gap-3">
            <UtileLogo variant="dark" />
            <button
              type="button"
              onClick={() => setShowFlowModal(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white transition cursor-pointer"
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">ดู Business Flow & Journey</span>
              <span className="sm:hidden">Flow</span>
            </button>
          </div>

          <div className="mt-7 lg:mt-12">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full bg-[#0071AE]/35 border border-sky-300/30 text-sky-100">
              <Sparkles className="w-3.5 h-3.5" />
              Internal Service Operations Platform • สำหรับพนักงาน Utile
            </span>
            <h1 className="mt-4 text-2xl sm:text-3xl lg:text-4xl font-display font-bold leading-snug tracking-tight">
              ระบบบริหารงานบริการภายใน
              <br />
              <span className="text-sky-300">Utile Engineering Service Center</span>
            </h1>
            <p className="mt-3 text-sm sm:text-base text-blue-100/85 leading-relaxed max-w-xl">
              เครื่องมือทำงานครบวงจรสำหรับพนักงาน วิศวกรภาคสนาม ฝ่ายประสานงาน และผู้จัดการศูนย์บริการ
              ใช้รับเรื่องลูกค้า (โทร / LINE @utile / เว็บ), จ่ายงาน, บันทึก Checklist หน้างานบนมือถือ/แท็บเล็ต
              และออก Digital Service Report
            </p>
          </div>

          <div className="mt-6 lg:mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              {
                title: 'รับเรื่องลูกค้า & เปิดใบงานด่วน',
                desc: 'บันทึกงานจาก LINE @utile, โทรศัพท์ และแผน PM สัญญา MA ในที่เดียว',
              },
              {
                title: 'Digital Checklist หน้างาน (Mobile)',
                desc: 'ล้าง Evap DIOXID 6000 + Ozone (12 จุด) และ Dehumidifier (8 จุด)',
              },
              {
                title: 'จ่ายงานทีมวิศวกร จป. & คลังอะไหล่',
                desc: 'เช็คสต็อก CeLPad / Desiccant Rotor / DIOXID 6000 ก่อนออกปฏิบัติงาน',
              },
              {
                title: 'รายงาน & เครื่องคำนวณสเปค',
                desc: 'บันทึกค่า Before-After °C/%RH พร้อมคำนวณสเปคระบบให้ลูกค้าได้ทันที',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-xl bg-white/[0.08] border border-white/15 p-3.5 backdrop-blur-xs"
              >
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs sm:text-sm font-semibold text-white">{item.title}</p>
                    <p className="text-[11px] sm:text-xs text-blue-100/80 mt-0.5 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 mt-6 lg:mt-10 pt-5 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-blue-100/80">
          <div>
            <p className="font-medium text-white">
              บริษัท ยูที เอ็นยิเนียริ่ง อินเตอร์เนชั่นแนล จำกัด (Internal Use Only)
            </p>
            <p className="text-[11px]">
              91 ซ.อรรคพัฒน์ (ทองหล่อ 17) สุขุมวิท 55 กรุงเทพฯ 10110
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-sky-200">
            <span>ศูนย์บริการ 02-185-2831-4</span>
            <span>•</span>
            <span>สายด่วน 095-368-3813</span>
            <span>•</span>
            <span>LINE @utile</span>
          </div>
        </div>
      </aside>

      {/* Right Auth Form Panel */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-10">
        <div className="w-full max-w-lg">
          {/* Quick Demo Access Banner */}
          <div className="mb-5 rounded-2xl bg-white border border-[#DCE3F0] p-4 shadow-xs">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-semibold text-[#08257B] flex items-center gap-1.5">
                <Wrench className="w-4 h-4 text-[#0071AE]" />
                ทดลองเข้าใช้งานระบบภายในทันที (1-Click Demo)
              </span>
              <span className="text-[11px] text-[#474747]">สลับบทบาทได้ตลอดเวลา</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => quickDemoLogin('user')}
                className="group flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#EAF2FB] hover:bg-[#08257B] text-[#08257B] hover:text-white border border-[#08257B]/15 transition cursor-pointer text-left"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold flex items-center gap-1.5">
                    <HardHat className="w-3.5 h-3.5 shrink-0" />
                    พนักงาน / วิศวกร (User)
                  </p>
                  <p className="text-[11px] opacity-80 truncate">
                    กิตติพงษ์ แสงทอง (ทีม A)
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button
                type="button"
                onClick={() => quickDemoLogin('admin')}
                className="group flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#08257B] hover:bg-[#061A57] text-white border border-[#08257B] transition cursor-pointer text-left"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-sky-300" />
                    ผู้จัดการ / Admin
                  </p>
                  <p className="text-[11px] text-blue-100 truncate">
                    ธนกฤต ศรีสุวรรณ (Service Mgr)
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>

          {/* Main Login / Register Card */}
          <div className="bg-white rounded-2xl border border-[#DCE3F0] shadow-sm overflow-hidden">
            <div className="grid grid-cols-2 bg-[#F4F7FC] p-1.5 border-b border-[#DCE3F0]">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg('');
                }}
                className={`py-2.5 text-sm font-semibold rounded-xl transition cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-[#08257B] shadow-xs'
                    : 'text-[#474747] hover:text-[#08257B]'
                }`}
              >
                เข้าสู่ระบบพนักงาน
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setErrorMsg('');
                }}
                className={`py-2.5 text-sm font-semibold rounded-xl transition cursor-pointer ${
                  mode === 'register'
                    ? 'bg-white text-[#08257B] shadow-xs'
                    : 'text-[#474747] hover:text-[#08257B]'
                }`}
              >
                ลงทะเบียนพนักงานใหม่
              </button>
            </div>

            <div className="p-5 sm:p-7">
              {errorMsg && (
                <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-[#CD332D] font-medium">
                  {errorMsg}
                </div>
              )}

              {mode === 'login' ? (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <h2 className="text-xl font-display font-bold text-[#08257B]">
                      เข้าสู่ระบบ UTIL Service Center
                    </h2>
                    <p className="text-xs sm:text-sm text-[#474747] mt-1">
                      สำหรับพนักงานบริษัท (User) และผู้จัดการ / ผู้ดูแลระบบ (Admin)
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#333333] mb-1.5">
                      อีเมลพนักงานบริษัท (@utile.co.th)
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="name@utile.co.th"
                        className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-[#CBD5E1] focus:border-[#08257B] focus:ring-2 focus:ring-[#08257B]/15 outline-none transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#333333] mb-1.5">
                      รหัสผ่าน
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-[#CBD5E1] focus:border-[#08257B] focus:ring-2 focus:ring-[#08257B]/15 outline-none transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#08257B] cursor-pointer"
                        aria-label="แสดง/ซ่อนรหัสผ่าน"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Internal Staff Demo Reference */}
                  <div className="rounded-xl bg-[#F4F7FC] border border-[#DCE3F0] p-3 text-[11px] text-[#474747] space-y-1.5">
                    <p className="font-semibold text-[#08257B]">บัญชีพนักงานทดสอบในระบบ:</p>
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span>
                        <strong>พนักงาน (User):</strong> kittipong@utile.co.th /{' '}
                        <code className="bg-white px-1 rounded">staff1234</code>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setLoginEmail('kittipong@utile.co.th');
                          setLoginPassword('staff1234');
                        }}
                        className="text-[#0071AE] font-semibold hover:underline cursor-pointer"
                      >
                        กรอกอัตโนมัติ
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span>
                        <strong>ประสานงาน (User):</strong> siriporn@utile.co.th /{' '}
                        <code className="bg-white px-1 rounded">staff1234</code>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setLoginEmail('siriporn@utile.co.th');
                          setLoginPassword('staff1234');
                        }}
                        className="text-[#0071AE] font-semibold hover:underline cursor-pointer"
                      >
                        กรอกอัตโนมัติ
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span>
                        <strong>ผู้จัดการ (Admin):</strong> admin@utile.co.th /{' '}
                        <code className="bg-white px-1 rounded">admin1234</code>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setLoginEmail('admin@utile.co.th');
                          setLoginPassword('admin1234');
                        }}
                        className="text-[#0071AE] font-semibold hover:underline cursor-pointer"
                      >
                        กรอกอัตโนมัติ
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-[#08257B] hover:bg-[#061A57] text-white font-semibold text-sm shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    เข้าสู่ระบบพนักงาน
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                  <div>
                    <h2 className="text-xl font-display font-bold text-[#08257B]">
                      ลงทะเบียนบัญชีพนักงาน Utile ใหม่
                    </h2>
                    <p className="text-xs text-[#474747] mt-0.5">
                      กำหนดสิทธิ์การใช้งานภายในบริษัท (User พนักงาน / Admin ผู้ดูแลระบบ)
                    </p>
                  </div>

                  {/* Role Selector */}
                  <div>
                    <label className="block text-xs font-semibold text-[#333333] mb-1.5">
                      ระดับสิทธิ์พนักงาน (Role)
                    </label>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setRegRole('user')}
                        className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                          regRole === 'user'
                            ? 'bg-[#EAF2FB] border-[#08257B] ring-2 ring-[#08257B]/15'
                            : 'bg-white border-[#CBD5E1] hover:border-[#08257B]/40'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <HardHat
                            className={`w-4 h-4 ${
                              regRole === 'user' ? 'text-[#08257B]' : 'text-slate-400'
                            }`}
                          />
                          <span className="text-xs font-bold text-[#08257B]">
                            พนักงานบริษัท (User)
                          </span>
                        </div>
                        <p className="text-[11px] text-[#474747] mt-1">
                          วิศวกรภาคสนาม / ประสานงาน รับเรื่องและบันทึก Checklist
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setRegRole('admin')}
                        className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                          regRole === 'admin'
                            ? 'bg-[#EAF2FB] border-[#08257B] ring-2 ring-[#08257B]/15'
                            : 'bg-white border-[#CBD5E1] hover:border-[#08257B]/40'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <ShieldCheck
                            className={`w-4 h-4 ${
                              regRole === 'admin' ? 'text-[#08257B]' : 'text-slate-400'
                            }`}
                          />
                          <span className="text-xs font-bold text-[#08257B]">
                            ผู้ดูแลระบบ (Admin)
                          </span>
                        </div>
                        <p className="text-[11px] text-[#474747] mt-1">
                          จ่ายงาน อนุมัติใบเสนอราคา คุมสต็อก และสิทธิ์พนักงาน
                        </p>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#333333] mb-1">
                        ชื่อ-นามสกุล *
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          required
                          value={regName}
                          onChange={(e) => setRegName(e.target.value)}
                          placeholder="เช่น อนุชา วิศวกรดี"
                          className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-[#CBD5E1] focus:border-[#08257B] outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#333333] mb-1">
                        รหัสพนักงาน
                      </label>
                      <div className="relative">
                        <BadgeCheck className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={regEmpCode}
                          onChange={(e) => setRegEmpCode(e.target.value)}
                          placeholder="เช่น UEI-ENG-031"
                          className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-[#CBD5E1] focus:border-[#08257B] outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#333333] mb-1">
                      แผนก / ฝ่ายที่สังกัด
                    </label>
                    <select
                      value={regDept}
                      onChange={(e) => setRegDept(e.target.value as StaffDepartment)}
                      className="w-full px-3 py-2 text-sm rounded-xl border border-[#CBD5E1] focus:border-[#08257B] outline-none bg-white"
                    >
                      {STAFF_DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#333333] mb-1">
                        ตำแหน่งงาน
                      </label>
                      <div className="relative">
                        <Briefcase className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={regPosition}
                          onChange={(e) => setRegPosition(e.target.value)}
                          placeholder="เช่น วิศวกรบริการภาคสนาม"
                          className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-[#CBD5E1] focus:border-[#08257B] outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#333333] mb-1">
                        เบอร์โทรศัพท์ / เบอร์ต่อ *
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="tel"
                          required
                          value={regPhone}
                          onChange={(e) => setRegPhone(e.target.value)}
                          placeholder="095-368-3813 ต่อ ..."
                          className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-[#CBD5E1] focus:border-[#08257B] outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#333333] mb-1">
                      เลขใบรับรองความปลอดภัย จป. (สำหรับวิศวกรเข้าโรงงาน — ไม่บังคับ)
                    </label>
                    <input
                      type="text"
                      value={regSafetyCert}
                      onChange={(e) => setRegSafetyCert(e.target.value)}
                      placeholder="เช่น จป.หัวหน้างาน #SAF-TH-2569-XXX"
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#CBD5E1] focus:border-[#08257B] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#333333] mb-1">
                      อีเมลบริษัท (@utile.co.th) *
                    </label>
                    <input
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="firstname@utile.co.th"
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#CBD5E1] focus:border-[#08257B] outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#333333] mb-1">
                        รหัสผ่าน (≥ 6 ตัวอักษร) *
                      </label>
                      <input
                        type="password"
                        required
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="••••••"
                        className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#CBD5E1] focus:border-[#08257B] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#333333] mb-1">
                        ยืนยันรหัสผ่าน *
                      </label>
                      <input
                        type="password"
                        required
                        value={regConfirm}
                        onChange={(e) => setRegConfirm(e.target.value)}
                        placeholder="••••••"
                        className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#CBD5E1] focus:border-[#08257B] outline-none"
                      />
                    </div>
                  </div>

                  <label className="flex items-start gap-2.5 text-xs text-[#474747] cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={acceptPolicy}
                      onChange={(e) => setAcceptPolicy(e.target.checked)}
                      className="mt-0.5 accent-[#08257B] w-4 h-4 rounded"
                    />
                    <span>
                      ยืนยันว่าเป็นพนักงานของ{' '}
                      <strong className="text-[#08257B]">บจก. ยูที เอ็นยิเนียริ่ง อินเตอร์เนชั่นแนล</strong>{' '}
                      และปฏิบัติตามนโยบายความปลอดภัยข้อมูลลูกค้าภายในองค์กร
                    </span>
                  </label>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-[#08257B] hover:bg-[#061A57] text-white font-semibold text-sm shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    สร้างบัญชีพนักงานและเข้าสู่ระบบ
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>

      {showFlowModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
          <div className="bg-[#F4F7FC] rounded-2xl w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between px-4 sm:px-6 py-4 bg-[#08257B] text-white">
              <div className="flex items-center gap-2.5">
                <GitBranch className="w-5 h-5 text-sky-300" />
                <div>
                  <h3 className="font-display font-bold text-base sm:text-lg">
                    Internal Service Process Flow & Customer Journey — Utile Engineering
                  </h3>
                  <p className="text-xs text-blue-200">
                    จากการศึกษาโครงสร้างธุรกิจและบริการจริงบน https://www.utile.co.th/
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowFlowModal(false)}
                className="p-2 rounded-lg hover:bg-white/15 transition cursor-pointer"
                aria-label="ปิดหน้าต่าง"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 sm:p-6 overflow-y-auto">
              <BusinessFlowView />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
