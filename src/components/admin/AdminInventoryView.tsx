import React, { useMemo, useState } from 'react';
import { AlertTriangle, Eye, Minus, Package, Plus, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const AdminInventoryView: React.FC = () => {
  const { currentUser, parts, adjustPartStock } = useApp();
  const isAdmin = currentUser?.role === 'admin';
  const [query, setQuery] = useState('');
  const [onlyLow, setOnlyLow] = useState(false);

  const filtered = useMemo(() => {
    return parts.filter((p) => {
      if (onlyLow && p.stockQty > p.minStock) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.origin.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [parts, query, onlyLow]);

  const lowCount = parts.filter((p) => p.stockQty <= p.minStock).length;

  return (
    <div className="space-y-4">
      {!isAdmin && (
        <div className="rounded-xl bg-[#EAF2FB] border border-[#08257B]/15 px-4 py-3 text-xs text-[#08257B] flex items-center gap-2">
          <Eye className="w-4 h-4 text-[#0071AE] shrink-0" />
          <span>
            <strong>โหมดตรวจสอบสต็อกสำหรับพนักงาน (Staff View):</strong> ใช้เช็คจำนวนอะไหล่แท้
            CeLPad / Rotor / DIOXID 6000 ก่อนออกปฏิบัติงานหน้างาน (การปรับเพิ่ม-ลดยอดสต็อกสงวนสิทธิ์เฉพาะ Admin)
          </span>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-[#DCE3F0] p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหา CeLPad, Rotor, DIOXID 6000, UTI-200R8..."
            className="w-full pl-10 pr-3.5 py-2 text-sm rounded-xl border border-[#CBD5E1] focus:border-[#08257B] outline-none"
          />
        </div>
        <button
          type="button"
          onClick={() => setOnlyLow((v) => !v)}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
            onlyLow
              ? 'bg-[#CD332D] text-white border-[#CD332D]'
              : 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          เฉพาะสต็อกต่ำกว่าเกณฑ์ ({lowCount})
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((p) => {
          const isLow = p.stockQty <= p.minStock;
          return (
            <div
              key={p.id}
              className={`bg-white rounded-2xl border p-4 shadow-xs flex flex-col justify-between gap-3 ${
                isLow ? 'border-amber-300 ring-1 ring-amber-200' : 'border-[#DCE3F0]'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[#EAF2FB] text-[#08257B]">
                    {p.sku}
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    {p.origin}
                  </span>
                </div>
                <h3 className="font-display font-bold text-sm text-[#08257B] leading-snug">
                  {p.name}
                </h3>
                <p className="text-xs text-[#474747] leading-relaxed">{p.description}</p>
              </div>

              <div className="pt-3 border-t border-[#DCE3F0] flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] text-[#474747]">ราคาตั้งมาตรฐาน</p>
                  <p className="font-display font-bold text-base text-[#08257B]">
                    {p.unitPrice.toLocaleString()} ฿{' '}
                    <span className="text-[11px] font-normal text-[#474747]">/ {p.unit}</span>
                  </p>
                </div>

                {isAdmin ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => adjustPartStock(p.id, -1)}
                      className="w-8 h-8 rounded-lg bg-[#F4F7FC] hover:bg-red-50 hover:text-[#CD332D] border border-[#DCE3F0] flex items-center justify-center cursor-pointer"
                      aria-label="เบิกออก 1"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <div className="text-center min-w-[46px]">
                      <p
                        className={`font-display font-bold text-base leading-none ${
                          isLow ? 'text-[#CD332D]' : 'text-[#1F7A13]'
                        }`}
                      >
                        {p.stockQty}
                      </p>
                      <p className="text-[10px] text-[#474747]">ขั้นต่ำ {p.minStock}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => adjustPartStock(p.id, 1)}
                      className="w-8 h-8 rounded-lg bg-[#08257B] hover:bg-[#061A57] text-white flex items-center justify-center cursor-pointer"
                      aria-label="รับเข้า 1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="text-right">
                    <p
                      className={`font-display font-bold text-base leading-none ${
                        isLow ? 'text-[#CD332D]' : 'text-[#1F7A13]'
                      }`}
                    >
                      คงเหลือ {p.stockQty} {p.unit}
                    </p>
                    <p className="text-[10px] text-[#474747] mt-1">
                      {isLow ? 'สต็อกต่ำกว่าเกณฑ์' : 'พร้อมเบิกออกหน้างาน'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="bg-white rounded-2xl border border-[#DCE3F0] p-10 text-center">
          <Package className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="mt-2 text-sm font-bold text-[#08257B]">ไม่พบรายการอะไหล่ที่ค้นหา</p>
        </div>
      )}
    </div>
  );
};
