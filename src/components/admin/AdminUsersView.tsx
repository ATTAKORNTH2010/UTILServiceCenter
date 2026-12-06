import React, { useState } from 'react';
import { Briefcase, HardHat, RefreshCw, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';

/** Internal Utile Employee Accounts & Role Permissions Management (Admin Only) */
export const AdminUsersView: React.FC = () => {
  const { users, currentUser, tickets, toggleUserRole, toggleUserActive } = useApp();
  const [roleFilter, setRoleFilter] = useState<'all' | 'user' | 'admin'>('all');

  const filtered = users.filter((u) => (roleFilter === 'all' ? true : u.role === roleFilter));

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-[#DCE3F0] p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-display font-bold text-[#08257B]">
            จัดการบัญชีพนักงานบริษัทและสิทธิ์ (Role: Admin / User)
          </h2>
          <p className="text-xs text-[#474747]">
            แสดงบัญชีพนักงาน Utile Engineering ทั้งหมดรวมถึงผู้ที่ลงทะเบียนใหม่ สามารถสลับสิทธิ์ User (พนักงาน) ↔ Admin หรือเปิด/ระงับบัญชีได้ทันที
          </p>
        </div>
        <div className="inline-flex rounded-xl bg-[#F4F7FC] p-1 border border-[#DCE3F0] self-start">
          {[
            { id: 'all', label: `ทั้งหมด (${users.length})` },
            { id: 'user', label: `พนักงาน User (${users.filter((u) => u.role === 'user').length})` },
            { id: 'admin', label: `ผู้ดูแล Admin (${users.filter((u) => u.role === 'admin').length})` },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setRoleFilter(f.id as 'all' | 'user' | 'admin')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                roleFilter === f.id ? 'bg-[#08257B] text-white' : 'text-[#474747]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden lg:block bg-white rounded-2xl border border-[#DCE3F0] overflow-hidden shadow-xs">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F4F7FC] border-b border-[#DCE3F0] text-xs text-[#08257B]">
              <th className="py-3 px-4 font-bold">รหัส / พนักงาน</th>
              <th className="py-3 px-4 font-bold">แผนก & ตำแหน่ง</th>
              <th className="py-3 px-4 font-bold">ใบรับรอง จป.</th>
              <th className="py-3 px-4 font-bold">บทบาท (Role)</th>
              <th className="py-3 px-4 font-bold">งานรับผิดชอบ</th>
              <th className="py-3 px-4 font-bold">สถานะ</th>
              <th className="py-3 px-4 font-bold text-right">จัดการสิทธิ์</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCE3F0] text-xs">
            {filtered.map((u) => {
              const isMe = u.id === currentUser?.id;
              const jobCount = tickets.filter(
                (t) =>
                  t.assignedStaffId === u.id ||
                  (u.teamId && t.assignedTeamId === u.teamId) ||
                  t.createdByUserId === u.id
              ).length;
              return (
                <tr key={u.id} className="hover:bg-[#F4F7FC]/60">
                  <td className="py-3.5 px-4">
                    <span className="font-mono text-[11px] font-bold text-[#0071AE] block">
                      {u.employeeCode}
                    </span>
                    <p className="font-bold text-[#202020]">
                      {u.fullName}{' '}
                      {isMe && (
                        <span className="text-[10px] font-semibold text-[#0071AE]">(คุณ)</span>
                      )}
                    </p>
                    <p className="text-[11px] text-[#474747]">{u.email}</p>
                    <p className="text-[11px] text-[#474747]">{u.phone}</p>
                  </td>
                  <td className="py-3.5 px-4 max-w-[230px]">
                    <p className="font-semibold text-[#202020]">{u.position}</p>
                    <p className="text-[11px] text-[#474747]">{u.department}</p>
                  </td>
                  <td className="py-3.5 px-4 text-[#474747] max-w-[180px]">
                    {u.safetyCert ? (
                      <span className="text-[11px] font-medium text-[#1F7A13]">{u.safetyCert}</span>
                    ) : (
                      <span className="text-[11px] text-slate-400">งานสำนักงาน/ประสานงาน</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        u.role === 'admin'
                          ? 'bg-[#08257B] text-white'
                          : 'bg-[#EAF2FB] text-[#08257B]'
                      }`}
                    >
                      {u.role === 'admin' ? (
                        <ShieldCheck className="w-3 h-3" />
                      ) : (
                        <HardHat className="w-3 h-3" />
                      )}
                      {u.role === 'admin' ? 'ADMIN' : 'STAFF (USER)'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-bold text-[#08257B]">{jobCount} งาน</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        u.active ? 'bg-emerald-50 text-[#1F7A13]' : 'bg-red-50 text-[#CD332D]'
                      }`}
                    >
                      {u.active ? 'ใช้งานปกติ' : 'ระงับชั่วคราว'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                    <button
                      type="button"
                      disabled={isMe}
                      onClick={() => toggleUserRole(u.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EAF2FB] hover:bg-[#08257B] text-[#08257B] hover:text-white text-[11px] font-semibold transition cursor-pointer disabled:opacity-40"
                    >
                      <RefreshCw className="w-3 h-3" />
                      สลับ Role
                    </button>
                    <button
                      type="button"
                      disabled={isMe}
                      onClick={() => toggleUserActive(u.id)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#333333] text-[11px] font-semibold transition cursor-pointer disabled:opacity-40"
                    >
                      {u.active ? 'ระงับ' : 'เปิดใช้'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile & Tablet Cards */}
      <div className="lg:hidden space-y-3">
        {filtered.map((u) => {
          const isMe = u.id === currentUser?.id;
          return (
            <div
              key={u.id}
              className="bg-white rounded-2xl border border-[#DCE3F0] p-4 shadow-xs space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[11px] font-bold text-[#0071AE]">
                    {u.employeeCode}
                  </span>
                  <p className="text-sm font-bold text-[#08257B]">
                    {u.fullName} {isMe && '(คุณ)'}
                  </p>
                  <p className="text-xs text-[#474747]">{u.email}</p>
                </div>
                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                    u.role === 'admin' ? 'bg-[#08257B] text-white' : 'bg-[#EAF2FB] text-[#08257B]'
                  }`}
                >
                  {u.role === 'admin' ? 'ADMIN' : 'USER'}
                </span>
              </div>
              <div className="text-xs text-[#474747] flex items-start gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-[#0071AE] shrink-0 mt-0.5" />
                <span>
                  {u.position} • {u.department}
                </span>
              </div>
              {u.safetyCert && (
                <p className="text-[11px] text-[#1F7A13] font-medium">{u.safetyCert}</p>
              )}
              {!isMe && (
                <div className="pt-2 border-t border-[#DCE3F0] flex gap-2">
                  <button
                    type="button"
                    onClick={() => toggleUserRole(u.id)}
                    className="flex-1 py-1.5 rounded-lg bg-[#EAF2FB] text-[#08257B] text-xs font-semibold cursor-pointer"
                  >
                    สลับเป็น {u.role === 'admin' ? 'พนักงาน (User)' : 'ผู้ดูแล (Admin)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleUserActive(u.id)}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 text-[#333333] text-xs font-semibold cursor-pointer"
                  >
                    {u.active ? 'ระงับบัญชี' : 'เปิดใช้งาน'}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
