import React, { useMemo, useState } from 'react';
import {
  Bell,
  Building2,
  Calculator,
  CalendarClock,
  ClipboardList,
  GitBranch,
  HardHat,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PhoneCall,
  PlusCircle,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UtileLogo } from './UtileLogo';

export type NavTabId =
  | 'dashboard'
  | 'new_request'
  | 'tickets'
  | 'equipment'
  | 'advisor'
  | 'schedule'
  | 'inventory'
  | 'users'
  | 'flow';

interface NavItem {
  id: NavTabId;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  mobilePrimary?: boolean;
}

interface AppShellProps {
  activeTab: NavTabId;
  onSelectTab: (tab: NavTabId) => void;
  onOpenTicketFromNoti?: (ticketId: string) => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  activeTab,
  onSelectTab,
  onOpenTicketFromNoti,
  children,
}) => {
  const {
    currentUser,
    tickets,
    parts,
    notifications,
    logout,
    quickDemoLogin,
    markAllNotificationsRead,
    resetDemoData,
  } = useApp();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notiOpen, setNotiOpen] = useState(false);

  const isAdmin = currentUser?.role === 'admin';

  const myAssignedOpenCount = useMemo(() => {
    if (!currentUser || isAdmin) return 0;
    return tickets.filter(
      (t) =>
        (t.assignedStaffId === currentUser.id ||
          (currentUser.teamId && t.assignedTeamId === currentUser.teamId)) &&
        t.status !== 'completed'
    ).length;
  }, [tickets, currentUser, isAdmin]);

  const adminPendingCount = useMemo(
    () =>
      tickets.filter(
        (t) =>
          t.status === 'pending_review' ||
          t.status === 'pending_signoff' ||
          (t.priority === 'emergency' && t.status !== 'completed')
      ).length,
    [tickets]
  );

  const lowStockCount = useMemo(
    () => parts.filter((p) => p.stockQty <= p.minStock).length,
    [parts]
  );

  const visibleNotifications = useMemo(() => {
    if (!currentUser) return [];
    return notifications.filter(
      (n) =>
        n.targetRole === 'all' ||
        (n.targetRole === currentUser.role &&
          (!n.targetUserId || n.targetUserId === currentUser.id))
    );
  }, [notifications, currentUser]);

  const unreadCount = visibleNotifications.filter((n) => !n.read).length;

  const navItems: NavItem[] = isAdmin
    ? [
        {
          id: 'dashboard',
          label: 'ศูนย์บัญชาการ (Admin)',
          shortLabel: 'ภาพรวม',
          icon: LayoutDashboard,
          mobilePrimary: true,
        },
        {
          id: 'tickets',
          label: 'คิวใบงาน Kanban & จ่ายงาน',
          shortLabel: 'คิวใบงาน',
          icon: ClipboardList,
          badge: adminPendingCount || undefined,
          mobilePrimary: true,
        },
        {
          id: 'schedule',
          label: 'ตารางทีมวิศวกร & แผน PM',
          shortLabel: 'ตารางทีม',
          icon: CalendarClock,
          mobilePrimary: true,
        },
        {
          id: 'inventory',
          label: 'จัดการคลังอะไหล่ (+/-)',
          shortLabel: 'คลังอะไหล่',
          icon: Package,
          badge: lowStockCount || undefined,
          mobilePrimary: true,
        },
        {
          id: 'equipment',
          label: 'ฐานข้อมูลลูกค้า & สัญญา MA',
          shortLabel: 'ลูกค้า/MA',
          icon: Building2,
          mobilePrimary: false,
        },
        {
          id: 'users',
          label: 'บัญชีพนักงาน & สิทธิ์ Role',
          shortLabel: 'พนักงาน',
          icon: Users,
          mobilePrimary: false,
        },
        {
          id: 'new_request',
          label: 'รับเรื่องลูกค้า / เปิดใบงาน',
          shortLabel: 'เปิดใบงาน',
          icon: PlusCircle,
          mobilePrimary: false,
        },
        {
          id: 'flow',
          label: 'Business Flow & Journey',
          shortLabel: 'Flow',
          icon: GitBranch,
          mobilePrimary: false,
        },
      ]
    : [
        {
          id: 'dashboard',
          label: 'หน้าหลักพนักงาน',
          shortLabel: 'หน้าหลัก',
          icon: LayoutDashboard,
          mobilePrimary: true,
        },
        {
          id: 'tickets',
          label: 'งานของฉัน & หน้างาน',
          shortLabel: 'งานของฉัน',
          icon: ClipboardList,
          badge: myAssignedOpenCount || undefined,
          mobilePrimary: true,
        },
        {
          id: 'new_request',
          label: 'รับเรื่องลูกค้า / เปิดใบงาน',
          shortLabel: 'รับเรื่อง',
          icon: PlusCircle,
          mobilePrimary: true,
        },
        {
          id: 'equipment',
          label: 'ลูกค้า & ทะเบียนเครื่องจักร',
          shortLabel: 'ลูกค้า',
          icon: Building2,
          mobilePrimary: true,
        },
        {
          id: 'inventory',
          label: 'เช็คสต็อกอะไหล่ก่อนออกงาน',
          shortLabel: 'สต็อกอะไหล่',
          icon: Package,
          mobilePrimary: false,
        },
        {
          id: 'advisor',
          label: 'คำนวณสเปคระบบให้ลูกค้า',
          shortLabel: 'คำนวณสเปค',
          icon: Calculator,
          mobilePrimary: false,
        },
        {
          id: 'flow',
          label: 'Business Flow & Journey',
          shortLabel: 'Flow',
          icon: GitBranch,
          mobilePrimary: false,
        },
      ];

  const activeNav = navItems.find((i) => i.id === activeTab) || navItems[0];

  const handleSelect = (id: NavTabId) => {
    onSelectTab(id);
    setDrawerOpen(false);
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-[#0B2054] text-white">
      <div className="p-5 border-b border-white/10 flex items-center justify-between">
        <UtileLogo variant="dark" />
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="lg:hidden p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
          aria-label="ปิดเมนู"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Internal Employee Identity Card */}
      <div className="px-4 pt-4">
        <div className="rounded-xl bg-white/[0.08] border border-white/15 p-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#0071AE] flex items-center justify-center font-display font-bold text-sm shrink-0">
              {currentUser?.fullName.slice(0, 2)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white truncate">{currentUser?.fullName}</p>
              <p className="text-[11px] text-blue-200 truncate">
                {currentUser?.employeeCode} • {currentUser?.position}
              </p>
            </div>
          </div>
          <div className="mt-2.5 flex items-center justify-between gap-1.5">
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                isAdmin ? 'bg-amber-400/20 text-amber-200' : 'bg-sky-400/20 text-sky-200'
              }`}
            >
              {isAdmin ? <ShieldCheck className="w-3 h-3" /> : <HardHat className="w-3 h-3" />}
              {isAdmin ? 'ROLE: ADMIN' : 'ROLE: STAFF (USER)'}
            </span>
            <button
              type="button"
              onClick={() => {
                quickDemoLogin(isAdmin ? 'user' : 'admin');
                onSelectTab('dashboard');
                setDrawerOpen(false);
              }}
              title="สลับ Role ทดสอบ Prototype"
              className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              สลับ {isAdmin ? 'พนักงาน' : 'Admin'}
            </button>
          </div>
        </div>
      </div>

      {/* Nav Menu */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                active
                  ? 'bg-[#08257B] text-white shadow-sm ring-1 ring-sky-400/40'
                  : 'text-blue-100/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-sky-300' : 'text-blue-200/80'}`} />
                <span className="truncate text-xs sm:text-sm">{item.label}</span>
              </span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#CD332D] text-white shrink-0">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Internal Dispatch Hotline & Logout */}
      <div className="p-4 border-t border-white/10 space-y-2.5">
        <div className="rounded-xl bg-[#08257B]/80 border border-white/10 p-3 text-[11px] text-blue-100 space-y-1">
          <p className="font-semibold text-white flex items-center gap-1.5">
            <PhoneCall className="w-3.5 h-3.5 text-sky-300" />
            ศูนย์ประสานงานภายใน Utile
          </p>
          <p>โทร: 02-185-2831-4 • 095-368-3813</p>
          <p className="text-sky-200">ช่องทางลูกค้า: LINE @utile</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={logout}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white/10 hover:bg-red-500/80 text-xs font-semibold text-white transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            ออกจากระบบ
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('รีเซ็ตข้อมูล Prototype กลับสู่ค่าเริ่มต้นทั้งหมด?')) {
                resetDemoData();
              }
            }}
            title="รีเซ็ตข้อมูล Demo"
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-blue-100 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  const mobilePrimaryTabs = navItems.filter((n) => n.mobilePrimary).slice(0, 4);

  return (
    <div className="min-h-screen bg-[#F4F7FC] flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 sticky top-0 h-screen no-print">
        {renderSidebarContent()}
      </aside>

      {/* Tablet / Mobile Slide-Over Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full shadow-2xl z-10">
            {renderSidebarContent()}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#DCE3F0] px-4 sm:px-6 h-16 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden p-2 -ml-1.5 rounded-xl text-[#08257B] hover:bg-[#EAF2FB] transition cursor-pointer"
              aria-label="เปิดเมนูนำทาง"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="lg:hidden shrink-0">
              <UtileLogo compact />
            </div>
            <div className="min-w-0">
              <h1 className="font-display font-bold text-sm sm:text-lg text-[#08257B] truncate">
                {activeNav.label}
              </h1>
              <p className="hidden sm:block text-[11px] text-[#474747] truncate">
                {isAdmin
                  ? 'Internal Operations Center (Admin) • จ่ายงาน อนุมัติราคา คุมสต็อก และสิทธิ์พนักงาน'
                  : `${currentUser?.department} • ${currentUser?.employeeCode}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {activeTab !== 'new_request' && (
              <button
                type="button"
                onClick={() => onSelectTab('new_request')}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#08257B] hover:bg-[#061A57] text-white text-xs font-semibold shadow-xs transition cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                รับเรื่องลูกค้า / เปิดใบงาน
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                quickDemoLogin(isAdmin ? 'user' : 'admin');
                onSelectTab('dashboard');
              }}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EAF2FB] hover:bg-[#08257B] text-[#08257B] hover:text-white border border-[#08257B]/15 text-xs font-semibold transition cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              สลับมุมมอง {isAdmin ? 'พนักงาน (User)' : 'ผู้จัดการ (Admin)'}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotiOpen((v) => !v)}
                className="relative p-2 rounded-xl bg-[#F4F7FC] hover:bg-[#EAF2FB] text-[#08257B] border border-[#DCE3F0] transition cursor-pointer"
                aria-label="การแจ้งเตือน"
              >
                <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#CD332D] text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notiOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setNotiOpen(false)} />
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 max-w-[92vw] bg-white rounded-2xl border border-[#DCE3F0] shadow-xl z-40 overflow-hidden">
                    <div className="px-4 py-3 bg-[#F4F7FC] border-b border-[#DCE3F0] flex items-center justify-between">
                      <span className="text-xs font-bold text-[#08257B]">
                        การแจ้งเตือนภายใน ({unreadCount} ใหม่)
                      </span>
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-[11px] font-semibold text-[#0071AE] hover:underline cursor-pointer"
                      >
                        อ่านทั้งหมด
                      </button>
                    </div>
                    <div className="max-h-80 overflow-y-auto divide-y divide-[#DCE3F0]">
                      {visibleNotifications.length === 0 ? (
                        <p className="p-4 text-xs text-center text-[#474747]">
                          ไม่มีการแจ้งเตือนใหม่
                        </p>
                      ) : (
                        visibleNotifications.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              setNotiOpen(false);
                              if (n.ticketId && onOpenTicketFromNoti) {
                                onOpenTicketFromNoti(n.ticketId);
                              }
                            }}
                            className={`w-full text-left px-4 py-3 hover:bg-[#F4F7FC] transition cursor-pointer ${
                              !n.read ? 'bg-[#EAF2FB]/45' : ''
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-xs font-bold text-[#08257B]">{n.title}</p>
                              <span className="text-[10px] text-[#474747] shrink-0">{n.time}</span>
                            </div>
                            <p className="text-xs text-[#474747] mt-0.5 leading-relaxed">
                              {n.message}
                            </p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 md:pb-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>

        {/* Mobile Bottom Navigation Bar (< md) */}
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#DCE3F0] px-1 pt-1.5 pb-safe shadow-[0_-4px_16px_rgba(8,37,123,0.06)] no-print">
          <div className="grid grid-cols-5 gap-0.5">
            {mobilePrimaryTabs.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition cursor-pointer ${
                    active ? 'text-[#08257B] bg-[#EAF2FB]' : 'text-[#474747]'
                  }`}
                >
                  <div className="relative">
                    <Icon className="w-5 h-5" />
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#CD332D] text-white text-[9px] font-bold flex items-center justify-center">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-semibold mt-0.5 truncate max-w-full">
                    {item.shortLabel}
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-[#474747] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
              <span className="text-[10px] font-semibold mt-0.5">เพิ่มเติม</span>
            </button>
          </div>
        </nav>
      </div>
    </div>
  );
};
