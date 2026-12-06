import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  SEED_CUSTOMERS,
  SEED_EQUIPMENT,
  SEED_NOTIFICATIONS,
  SEED_PARTS,
  SEED_TEAMS,
  SEED_TICKETS,
  SEED_USERS,
  createGeneralChecklist,
} from '../data/seedData';
import type {
  AppNotification,
  ChecklistItem,
  CustomerCompany,
  EngineerTeam,
  EquipmentAsset,
  IndustryType,
  IntakeChannel,
  MATier,
  QuotationItem,
  ServiceTicket,
  ServiceType,
  SparePart,
  StaffDepartment,
  SystemCategory,
  TelemetryReadings,
  TicketPriority,
  TicketStatus,
  UserAccount,
  UserRole,
} from '../types';

const STORAGE_KEY = 'util_service_center_internal_v2';

interface PersistedState {
  users: UserAccount[];
  customers: CustomerCompany[];
  currentUserId: string | null;
  equipment: EquipmentAsset[];
  tickets: ServiceTicket[];
  teams: EngineerTeam[];
  parts: SparePart[];
  notifications: AppNotification[];
}

interface RegisterPayload {
  fullName: string;
  employeeCode: string;
  email: string;
  password: string;
  role: UserRole;
  department: StaffDepartment;
  position: string;
  phone: string;
  safetyCert?: string;
}

interface CreateTicketPayload {
  customerId: string;
  customerName: string;
  companyName: string;
  contactPhone: string;
  siteLocation: string;
  leadSource: IntakeChannel;
  serviceType: ServiceType;
  systemCategory: SystemCategory;
  equipmentId?: string;
  equipmentName: string;
  equipmentBrand: string;
  priority: TicketPriority;
  subject: string;
  description: string;
  preferredDate: string;
  workPermitRequired: boolean;
  beforeTempC?: number;
  beforeRh?: number;
}

interface AddEquipmentPayload {
  customerId: string;
  name: string;
  brand: string;
  model: string;
  category: SystemCategory;
  locationArea: string;
  serialNumber: string;
  targetTempC?: number;
  targetRh?: number;
  maContract: boolean;
}

interface AddCustomerPayload {
  companyName: string;
  industry: IndustryType;
  contactName: string;
  contactPosition: string;
  phone: string;
  email: string;
  siteAddress: string;
  maTier: MATier;
}

interface AppContextValue {
  users: UserAccount[];
  customers: CustomerCompany[];
  currentUser: UserAccount | null;
  equipment: EquipmentAsset[];
  tickets: ServiceTicket[];
  teams: EngineerTeam[];
  parts: SparePart[];
  notifications: AppNotification[];
  login: (email: string, password: string) => { ok: boolean; error?: string };
  quickDemoLogin: (role: UserRole) => void;
  register: (payload: RegisterPayload) => { ok: boolean; error?: string };
  logout: () => void;
  createTicket: (payload: CreateTicketPayload) => ServiceTicket;
  addCustomer: (payload: AddCustomerPayload) => CustomerCompany;
  addEquipment: (payload: AddEquipmentPayload) => EquipmentAsset;
  issueQuotation: (
    ticketId: string,
    items: QuotationItem[],
    maCovered: boolean,
    note?: string
  ) => void;
  recordCustomerPoApproval: (ticketId: string, poRef?: string) => void;
  assignTeamAndSchedule: (ticketId: string, teamId: string, scheduledDate: string) => void;
  checkInStartJob: (ticketId: string) => void;
  updateTicketChecklistAndReadings: (
    ticketId: string,
    updates: {
      checklist: ChecklistItem[];
      dioxid6000Used?: boolean;
      ozoneUsed?: boolean;
      beforeReadings?: TelemetryReadings;
      afterReadings?: TelemetryReadings;
      engineerSummary?: string;
      customerSignedBy?: string;
      csatRating?: number;
      customerFeedback?: string;
      submitReport?: boolean;
    }
  ) => void;
  approveCloseTicket: (ticketId: string) => void;
  adjustPartStock: (partId: string, delta: number) => void;
  toggleUserRole: (userId: string) => void;
  toggleUserActive: (userId: string) => void;
  markAllNotificationsRead: () => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function nowStamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(
    d.getMinutes()
  )}`;
}

function todayDate(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function getInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (
        parsed &&
        Array.isArray(parsed.users) &&
        Array.isArray(parsed.customers) &&
        Array.isArray(parsed.tickets)
      ) {
        return parsed;
      }
    }
  } catch {
    // Fallback to seed data
  }
  return {
    users: SEED_USERS,
    customers: SEED_CUSTOMERS,
    currentUserId: null,
    equipment: SEED_EQUIPMENT,
    tickets: SEED_TICKETS,
    teams: SEED_TEAMS,
    parts: SEED_PARTS,
    notifications: SEED_NOTIFICATIONS,
  };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(getInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in prototype mode
    }
  }, [state]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId]
  );

  const login = (email: string, password: string) => {
    const normalized = email.trim().toLowerCase();
    const found = state.users.find((u) => u.email.toLowerCase() === normalized);
    if (!found) {
      return { ok: false, error: 'ไม่พบบัญชีพนักงานนี้ในระบบ กรุณาลงทะเบียนบัญชีพนักงานก่อน' };
    }
    if (!found.active) {
      return { ok: false, error: 'บัญชีพนักงานนี้ถูกระงับการใช้งานชั่วคราว กรุณาติดต่อ Admin' };
    }
    if (found.password !== password) {
      return { ok: false, error: 'รหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง' };
    }
    setState((prev) => ({ ...prev, currentUserId: found.id }));
    return { ok: true };
  };

  const quickDemoLogin = (role: UserRole) => {
    const targetId = role === 'admin' ? 'staff-admin-1' : 'staff-eng-1';
    setState((prev) => ({ ...prev, currentUserId: targetId }));
  };

  const register = (payload: RegisterPayload) => {
    const normalized = payload.email.trim().toLowerCase();
    if (state.users.some((u) => u.email.toLowerCase() === normalized)) {
      return { ok: false, error: 'อีเมลพนักงานนี้ถูกลงทะเบียนไว้แล้ว กรุณาเข้าสู่ระบบหรือใช้อีเมลอื่น' };
    }
    const autoEmpCode =
      payload.employeeCode.trim() ||
      `UEI-${payload.role === 'admin' ? 'MGR' : 'STF'}-${String(state.users.length + 10).padStart(
        3,
        '0'
      )}`;
    const newUser: UserAccount = {
      id: `staff-${Date.now()}`,
      employeeCode: autoEmpCode,
      fullName: payload.fullName.trim(),
      email: normalized,
      password: payload.password,
      role: payload.role,
      department: payload.department,
      position:
        payload.position.trim() ||
        (payload.role === 'admin' ? 'ผู้จัดการศูนย์บริการ' : 'วิศวกรบริการ / เจ้าหน้าที่'),
      phone: payload.phone.trim(),
      teamId: payload.role === 'user' ? 'team-1' : undefined,
      safetyCert: payload.safetyCert?.trim() || undefined,
      active: true,
      createdAt: todayDate(),
    };

    const welcomeNoti: AppNotification = {
      id: `noti-${Date.now()}`,
      targetRole: payload.role,
      targetUserId: newUser.id,
      title: 'เปิดใช้งานบัญชีพนักงาน Utile สำเร็จ',
      message:
        payload.role === 'admin'
          ? `ยินดีต้อนรับคุณ${newUser.fullName} (${autoEmpCode}) สู่ศูนย์ควบคุมงานบริการ (Admin)`
          : `ยินดีต้อนรับคุณ${newUser.fullName} (${autoEmpCode}) พร้อมรับเรื่องลูกค้าและบันทึกงานหน้างานแล้ว`,
      time: 'เมื่อสักครู่',
      read: false,
    };

    setState((prev) => ({
      ...prev,
      users: [newUser, ...prev.users],
      currentUserId: newUser.id,
      notifications: [welcomeNoti, ...prev.notifications],
    }));

    return { ok: true };
  };

  const logout = () => {
    setState((prev) => ({ ...prev, currentUserId: null }));
  };

  const addCustomer = (payload: AddCustomerPayload): CustomerCompany => {
    const newCust: CustomerCompany = {
      id: `cust-${Date.now()}`,
      code: `CUS-2569-${String(state.customers.length + 10).padStart(3, '0')}`,
      companyName: payload.companyName.trim(),
      industry: payload.industry,
      contactName: payload.contactName.trim(),
      contactPosition: payload.contactPosition.trim() || 'ผู้ประสานงานโรงงาน',
      phone: payload.phone.trim(),
      email: payload.email.trim(),
      siteAddress: payload.siteAddress.trim(),
      maTier: payload.maTier,
      maExpiry: payload.maTier === 'On-Demand' ? undefined : '2027-12-06',
    };
    setState((prev) => ({ ...prev, customers: [newCust, ...prev.customers] }));
    return newCust;
  };

  const createTicket = (payload: CreateTicketPayload): ServiceTicket => {
    const actor = currentUser!;
    const seq = 153 + state.tickets.length;
    const ticketNo = `UTL-2026-0${seq}`;
    const newTicket: ServiceTicket = {
      id: `tkt-${Date.now()}`,
      ticketNo,
      customerId: payload.customerId,
      customerName: payload.customerName,
      companyName: payload.companyName,
      contactPhone: payload.contactPhone,
      siteLocation: payload.siteLocation,
      createdByUserId: actor.id,
      createdByName: `${actor.fullName} (${actor.employeeCode})`,
      serviceType: payload.serviceType,
      systemCategory: payload.systemCategory,
      equipmentId: payload.equipmentId,
      equipmentName: payload.equipmentName,
      equipmentBrand: payload.equipmentBrand || 'Utile Engineering',
      priority: payload.priority,
      status: 'pending_review',
      subject: payload.subject,
      description: payload.description,
      preferredDate: payload.preferredDate,
      workPermitRequired: payload.workPermitRequired,
      leadSource: payload.leadSource,
      assignedStaffId: actor.role === 'user' ? actor.id : undefined,
      assignedTeamId: actor.teamId,
      assignedTeamName: actor.teamId
        ? state.teams.find((tm) => tm.id === actor.teamId)?.name
        : undefined,
      beforeReadings:
        payload.beforeTempC !== undefined || payload.beforeRh !== undefined
          ? {
              tempC: payload.beforeTempC,
              humidityRh: payload.beforeRh,
            }
          : undefined,
      checklist: createGeneralChecklist(payload.serviceType),
      timeline: [
        {
          id: `tl-${Date.now()}`,
          timestamp: nowStamp(),
          actor: `${actor.fullName} (${actor.employeeCode})`,
          title: `รับเรื่องลูกค้าและเปิดใบงาน ${ticketNo} (${payload.leadSource})`,
          detail: `${payload.companyName}: ${payload.subject}`,
        },
      ],
      createdAt: todayDate(),
      updatedAt: todayDate(),
    };

    const adminNoti: AppNotification = {
      id: `noti-${Date.now()}`,
      targetRole: 'admin',
      title: `พนักงานเปิดใบงานใหม่ ${ticketNo} (${payload.priority === 'emergency' ? 'ฉุกเฉิน' : 'รอประเมิน/จ่ายงาน'})`,
      message: `${actor.fullName} รับเรื่องจาก ${payload.companyName}: ${payload.subject}`,
      time: 'เมื่อสักครู่',
      read: false,
      ticketId: newTicket.id,
    };

    setState((prev) => ({
      ...prev,
      tickets: [newTicket, ...prev.tickets],
      notifications: [adminNoti, ...prev.notifications],
    }));

    return newTicket;
  };

  const addEquipment = (payload: AddEquipmentPayload): EquipmentAsset => {
    const cust = state.customers.find((c) => c.id === payload.customerId);
    const nextPm = new Date();
    nextPm.setMonth(nextPm.getMonth() + 3);
    const pad = (n: number) => String(n).padStart(2, '0');
    const nextPmStr = `${nextPm.getFullYear()}-${pad(nextPm.getMonth() + 1)}-${pad(
      nextPm.getDate()
    )}`;

    const asset: EquipmentAsset = {
      id: `eq-${Date.now()}`,
      customerId: payload.customerId,
      companyName: cust?.companyName || 'ลูกค้า Utile',
      code: `UTL-EQ-${String(state.equipment.length + 1).padStart(2, '0')}`,
      name: payload.name,
      brand: payload.brand || 'Utile Engineering',
      model: payload.model,
      category: payload.category,
      locationArea: payload.locationArea,
      serialNumber: payload.serialNumber || `SN-${Date.now().toString().slice(-6)}`,
      installDate: todayDate(),
      maContract: payload.maContract,
      maExpiry: payload.maContract ? '2027-12-06' : undefined,
      lastPmDate: todayDate(),
      nextPmDate: nextPmStr,
      targetTempC: payload.targetTempC,
      targetRh: payload.targetRh,
      healthScore: 98,
      status: 'normal',
    };

    setState((prev) => ({
      ...prev,
      equipment: [asset, ...prev.equipment],
    }));
    return asset;
  };

  const issueQuotation = (
    ticketId: string,
    items: QuotationItem[],
    maCovered: boolean,
    note?: string
  ) => {
    const actor = currentUser?.fullName || 'Admin Utile';
    const totalAmount = maCovered
      ? 0
      : items.reduce((sum, i) => sum + i.qty * i.unitPrice, 0);
    const quoteNo = `QT-2026-${String(Math.floor(1000 + Math.random() * 8999))}`;

    setState((prev) => {
      const target = prev.tickets.find((t) => t.id === ticketId);
      const nextStatus: TicketStatus = maCovered ? 'scheduled' : 'quoted';
      const staffNoti: AppNotification | null = target
        ? {
            id: `noti-${Date.now()}`,
            targetRole: 'user',
            targetUserId: target.assignedStaffId,
            title: maCovered
              ? `Admin ยืนยันสิทธิ์ MA สำหรับ ${target.ticketNo}`
              : `ออกใบเสนอราคา #${quoteNo} แล้ว (${target.ticketNo})`,
            message: maCovered
              ? `ใบงาน ${target.companyName} ครอบคลุมสัญญา MA พร้อมดำเนินการ`
              : `มูลค่า ${totalAmount.toLocaleString()} บาท ส่งให้ลูกค้ายืนยันใบ PO`,
            time: 'เมื่อสักครู่',
            read: false,
            ticketId,
          }
        : null;

      return {
        ...prev,
        tickets: prev.tickets.map((t) => {
          if (t.id !== ticketId) return t;
          return {
            ...t,
            status: nextStatus,
            quotation: {
              quoteNo,
              maCovered,
              items,
              totalAmount,
              issuedAt: nowStamp(),
              issuedBy: `${actor} (Admin)`,
              approvedByCustomer: maCovered,
              approvedAt: maCovered ? nowStamp() : undefined,
              customerPoRef: maCovered ? 'MA-COVERED' : undefined,
              note,
            },
            updatedAt: todayDate(),
            timeline: [
              ...t.timeline,
              {
                id: `tl-${Date.now()}`,
                timestamp: nowStamp(),
                actor: `${actor} (Admin)`,
                title: maCovered
                  ? `ยืนยันสิทธิ์สัญญา MA (#${quoteNo}) — 0 บาท`
                  : `อนุมัติออกใบเสนอราคา #${quoteNo} (${totalAmount.toLocaleString()} บาท)`,
                detail: note || (maCovered ? 'พร้อมจัดทีมวิศวกรเข้าหน้างาน' : 'ส่งใบเสนอราคาให้ลูกค้ารอใบ PO'),
              },
            ],
          };
        }),
        notifications: staffNoti ? [staffNoti, ...prev.notifications] : prev.notifications,
      };
    });
  };

  const recordCustomerPoApproval = (ticketId: string, poRef?: string) => {
    const actor = currentUser?.fullName || 'พนักงาน Utile';
    const refText = poRef?.trim() || `PO-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 899)}`;
    setState((prev) => {
      const target = prev.tickets.find((t) => t.id === ticketId);
      const adminNoti: AppNotification | null = target
        ? {
            id: `noti-${Date.now()}`,
            targetRole: 'admin',
            title: `บันทึกใบ PO ลูกค้าแล้ว (${target.ticketNo})`,
            message: `${actor} บันทึกการอนุมัติราคาจาก ${target.companyName} (อ้างอิง ${refText})`,
            time: 'เมื่อสักครู่',
            read: false,
            ticketId,
          }
        : null;

      return {
        ...prev,
        tickets: prev.tickets.map((t) => {
          if (t.id !== ticketId || !t.quotation) return t;
          return {
            ...t,
            status: 'scheduled',
            quotation: {
              ...t.quotation,
              approvedByCustomer: true,
              approvedAt: nowStamp(),
              customerPoRef: refText,
            },
            updatedAt: todayDate(),
            timeline: [
              ...t.timeline,
              {
                id: `tl-${Date.now()}`,
                timestamp: nowStamp(),
                actor: `${actor} (พนักงาน Utile)`,
                title: `บันทึกการอนุมัติใบเสนอราคาจากลูกค้า (${refText})`,
                detail: 'พร้อมเข้าปฏิบัติงานตามนัดหมายและเบิกอะไหล่จากคลัง',
              },
            ],
          };
        }),
        notifications: adminNoti ? [adminNoti, ...prev.notifications] : prev.notifications,
      };
    });
  };

  const assignTeamAndSchedule = (ticketId: string, teamId: string, scheduledDate: string) => {
    const team = state.teams.find((tm) => tm.id === teamId);
    if (!team) return;
    const actor = currentUser?.fullName || 'Admin Utile';

    setState((prev) => {
      const target = prev.tickets.find((t) => t.id === ticketId);
      const staffNoti: AppNotification | null = target
        ? {
            id: `noti-${Date.now()}`,
            targetRole: 'user',
            targetUserId: team.leadStaffId,
            title: `ได้รับมอบหมายงานใหม่ (${target.ticketNo})`,
            message: `${target.companyName} • นัดเข้าหน้างาน ${scheduledDate} (${team.name})`,
            time: 'เมื่อสักครู่',
            read: false,
            ticketId,
          }
        : null;

      return {
        ...prev,
        tickets: prev.tickets.map((t) => {
          if (t.id !== ticketId) return t;
          const nextStatus: TicketStatus =
            t.status === 'pending_review' || t.status === 'quoted' ? 'scheduled' : t.status;
          return {
            ...t,
            status: nextStatus,
            scheduledDate,
            assignedTeamId: team.id,
            assignedTeamName: team.name,
            assignedStaffId: team.leadStaffId,
            leadEngineer: team.leadEngineer,
            safetyCertNo: team.safetyCert,
            updatedAt: todayDate(),
            timeline: [
              ...t.timeline,
              {
                id: `tl-${Date.now()}`,
                timestamp: nowStamp(),
                actor: `${actor} (Admin)`,
                title: `จ่ายงานให้ ${team.name} (${team.leadEngineer})`,
                detail: `กำหนดเข้าหน้างาน ${scheduledDate} • ${team.safetyCert}`,
              },
            ],
          };
        }),
        notifications: staffNoti ? [staffNoti, ...prev.notifications] : prev.notifications,
      };
    });
  };

  const checkInStartJob = (ticketId: string) => {
    const actor = currentUser?.fullName || 'วิศวกร Utile';
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) => {
        if (t.id !== ticketId) return t;
        return {
          ...t,
          status: 'in_progress',
          updatedAt: todayDate(),
          timeline: [
            ...t.timeline,
            {
              id: `tl-${Date.now()}`,
              timestamp: nowStamp(),
              actor: `${actor} (วิศวกรภาคสนาม)`,
              title: 'เช็คอินเข้าพื้นที่ลูกค้าและเริ่มปฏิบัติงานหน้างาน',
              detail: 'ตรวจสอบ Work Permit และเตรียมอุปกรณ์ตรวจวัด/ทำความสะอาดเรียบร้อย',
            },
          ],
        };
      }),
    }));
  };

  const updateTicketChecklistAndReadings = (
    ticketId: string,
    updates: {
      checklist: ChecklistItem[];
      dioxid6000Used?: boolean;
      ozoneUsed?: boolean;
      beforeReadings?: TelemetryReadings;
      afterReadings?: TelemetryReadings;
      engineerSummary?: string;
      customerSignedBy?: string;
      csatRating?: number;
      customerFeedback?: string;
      submitReport?: boolean;
    }
  ) => {
    const actor = currentUser?.fullName || 'วิศวกร Utile';
    setState((prev) => {
      const target = prev.tickets.find((t) => t.id === ticketId);
      const adminNoti: AppNotification | null =
        updates.submitReport && target
          ? {
              id: `noti-${Date.now()}`,
              targetRole: 'admin',
              title: `ส่งรายงานหน้างานรอตรวจปิดงาน (${target.ticketNo})`,
              message: `${actor} ปฏิบัติงานที่ ${target.companyName} เสร็จสิ้นพร้อมลายเซ็นผู้แทนลูกค้าแล้ว`,
              time: 'เมื่อสักครู่',
              read: false,
              ticketId,
            }
          : null;

      return {
        ...prev,
        tickets: prev.tickets.map((t) => {
          if (t.id !== ticketId) return t;
          const nextStatus: TicketStatus = updates.submitReport
            ? 'pending_signoff'
            : t.status === 'scheduled'
              ? 'in_progress'
              : t.status;
          const checkedCount = updates.checklist.filter((c) => c.checked).length;

          return {
            ...t,
            status: nextStatus,
            checklist: updates.checklist,
            dioxid6000Used: updates.dioxid6000Used ?? t.dioxid6000Used,
            ozoneUsed: updates.ozoneUsed ?? t.ozoneUsed,
            beforeReadings: updates.beforeReadings ?? t.beforeReadings,
            afterReadings: updates.afterReadings ?? t.afterReadings,
            engineerSummary: updates.engineerSummary ?? t.engineerSummary,
            signedBy: updates.customerSignedBy?.trim() || t.signedBy,
            signedAt: updates.customerSignedBy?.trim() ? nowStamp() : t.signedAt,
            csatRating: updates.csatRating ?? t.csatRating,
            customerFeedback: updates.customerFeedback ?? t.customerFeedback,
            updatedAt: todayDate(),
            timeline: [
              ...t.timeline,
              {
                id: `tl-${Date.now()}`,
                timestamp: nowStamp(),
                actor: `${actor} (พนักงาน Utile)`,
                title: updates.submitReport
                  ? `ส่ง Digital Service Report (${checkedCount}/${updates.checklist.length} รายการ) รอ Admin ปิดงาน`
                  : `บันทึกผลการตรวจเช็คหน้างาน (${checkedCount}/${updates.checklist.length} รายการ)`,
                detail: updates.customerSignedBy
                  ? `ผู้แทนลูกค้าเซ็นรับหน้างาน: ${updates.customerSignedBy}`
                  : updates.engineerSummary,
              },
            ],
          };
        }),
        notifications: adminNoti ? [adminNoti, ...prev.notifications] : prev.notifications,
      };
    });
  };

  const approveCloseTicket = (ticketId: string) => {
    const actor = currentUser?.fullName || 'ผู้จัดการศูนย์บริการ';
    setState((prev) => {
      const target = prev.tickets.find((t) => t.id === ticketId);
      const nextPm = new Date();
      nextPm.setMonth(nextPm.getMonth() + 3);
      const pad = (n: number) => String(n).padStart(2, '0');
      const nextPmStr = `${nextPm.getFullYear()}-${pad(nextPm.getMonth() + 1)}-${pad(
        nextPm.getDate()
      )}`;

      const staffNoti: AppNotification | null = target
        ? {
            id: `noti-${Date.now()}`,
            targetRole: 'user',
            targetUserId: target.assignedStaffId,
            title: `อนุมัติปิดใบงานสมบูรณ์ (${target.ticketNo})`,
            message: `${actor} ตรวจสอบ QC รายงาน ${target.companyName} และอัปเดตรอบ PM ถัดไปแล้ว`,
            time: 'เมื่อสักครู่',
            read: false,
            ticketId,
          }
        : null;

      return {
        ...prev,
        tickets: prev.tickets.map((t) => {
          if (t.id !== ticketId) return t;
          return {
            ...t,
            status: 'completed',
            updatedAt: todayDate(),
            timeline: [
              ...t.timeline,
              {
                id: `tl-${Date.now()}`,
                timestamp: nowStamp(),
                actor: `${actor} (Admin)`,
                title: 'ตรวจสอบ QC รายงานและอนุมัติปิดใบงานสมบูรณ์',
                detail: 'อัปเดตประวัติเครื่องจักรและตั้งรอบแจ้งเตือน PM ถัดไป (+3 เดือน) อัตโนมัติ',
              },
            ],
          };
        }),
        equipment: prev.equipment.map((eq) => {
          if (target?.equipmentId && eq.id === target.equipmentId) {
            return {
              ...eq,
              lastPmDate: todayDate(),
              nextPmDate: nextPmStr,
              healthScore: Math.min(100, Math.max(eq.healthScore, 96)),
              status: 'normal',
            };
          }
          return eq;
        }),
        notifications: staffNoti ? [staffNoti, ...prev.notifications] : prev.notifications,
      };
    });
  };

  const adjustPartStock = (partId: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      parts: prev.parts.map((p) =>
        p.id === partId ? { ...p, stockQty: Math.max(0, p.stockQty + delta) } : p
      ),
    }));
  };

  const toggleUserRole = (userId: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId ? { ...u, role: u.role === 'admin' ? 'user' : 'admin' } : u
      ),
    }));
  };

  const toggleUserActive = (userId: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, active: !u.active } : u)),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      users: SEED_USERS,
      customers: SEED_CUSTOMERS,
      currentUserId: null,
      equipment: SEED_EQUIPMENT,
      tickets: SEED_TICKETS,
      teams: SEED_TEAMS,
      parts: SEED_PARTS,
      notifications: SEED_NOTIFICATIONS,
    });
  };

  return (
    <AppContext.Provider
      value={{
        users: state.users,
        customers: state.customers,
        currentUser,
        equipment: state.equipment,
        tickets: state.tickets,
        teams: state.teams,
        parts: state.parts,
        notifications: state.notifications,
        login,
        quickDemoLogin,
        register,
        logout,
        createTicket,
        addCustomer,
        addEquipment,
        issueQuotation,
        recordCustomerPoApproval,
        assignTeamAndSchedule,
        checkInStartJob,
        updateTicketChecklistAndReadings,
        approveCloseTicket,
        adjustPartStock,
        toggleUserRole,
        toggleUserActive,
        markAllNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
