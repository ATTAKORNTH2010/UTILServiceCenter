export type UserRole = 'user' | 'admin';

export type StaffDepartment =
  | 'วิศวกรรมบริการภาคสนาม (Evap & Industrial)'
  | 'วิศวกรรมบริการ (Dehumidifier & Cleanroom)'
  | 'วิศวกรรมบริการ (Evap Farm & Agri-Climate)'
  | 'ประสานงานบริการลูกค้า (Service Coordinator)'
  | 'วิศวกรโครงการ & Energy Audit'
  | 'คลังอะไหล่และจัดซื้อ (Spare Parts)'
  | 'ผู้บริหาร / ผู้จัดการศูนย์บริการ';

export type IndustryType =
  | 'อาหารและเครื่องดื่ม'
  | 'ยาและเวชภัณฑ์ / Cleanroom'
  | 'อิเล็กทรอนิกส์ / ชิ้นส่วน'
  | 'ฟาร์มปศุสัตว์ / โรงเรือนเกษตร'
  | 'โรงงานผลิต / คลังสินค้า'
  | 'อาคารสำนักงาน / โรงพยาบาล / โรงแรม';

export type MATier = 'Gold MA' | 'Silver MA' | 'On-Demand';

/** Internal Utile Engineering Employee Account (Role: user = พนักงานบริษัท, admin = ผู้ดูแลระบบ/ผู้จัดการศูนย์บริการ) */
export interface UserAccount {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  password: string;
  role: UserRole;
  department: StaffDepartment;
  position: string;
  phone: string;
  teamId?: string;
  safetyCert?: string;
  active: boolean;
  createdAt: string;
}

/** External Client Organization managed inside Utile's internal CRM/Service database */
export interface CustomerCompany {
  id: string;
  code: string;
  companyName: string;
  industry: IndustryType;
  contactName: string;
  contactPosition: string;
  phone: string;
  email: string;
  siteAddress: string;
  maTier: MATier;
  maExpiry?: string;
}

export type SystemCategory =
  | 'humidity_cleanroom'
  | 'evap_farm'
  | 'industrial_evap'
  | 'energy_saving';

export interface EquipmentAsset {
  id: string;
  customerId: string;
  companyName: string;
  code: string;
  name: string;
  brand: string;
  model: string;
  category: SystemCategory;
  locationArea: string;
  serialNumber: string;
  installDate: string;
  maContract: boolean;
  maExpiry?: string;
  lastPmDate: string;
  nextPmDate: string;
  targetTempC?: number;
  targetRh?: number;
  healthScore: number; // 0-100
  status: 'normal' | 'pm_due' | 'alert';
  notes?: string;
}

export type ServiceType =
  | 'pm_evap'
  | 'pm_dehumidifier'
  | 'cm_repair'
  | 'survey_install'
  | 'spare_parts';

export type TicketStatus =
  | 'pending_review'
  | 'quoted'
  | 'scheduled'
  | 'in_progress'
  | 'pending_signoff'
  | 'completed';

export type TicketPriority = 'normal' | 'urgent' | 'emergency';

export type IntakeChannel =
  | 'โทรศัพท์ 02-185-2831-4'
  | 'สายด่วน 095-368-3813'
  | 'LINE Official @utile'
  | 'แบบฟอร์มเว็บ utile.co.th'
  | 'แผน PM สัญญา MA อัตโนมัติ';

export interface ChecklistItem {
  id: string;
  label: string;
  category?: 'special_disinfection' | 'standard';
  checked: boolean;
  result: 'pending' | 'pass' | 'attention' | 'replaced';
  note?: string;
}

export interface TelemetryReadings {
  tempC?: number;
  humidityRh?: number;
  currentAmp?: number;
  padOrRotorNote?: string;
}

export interface QuotationItem {
  id: string;
  description: string;
  qty: number;
  unit: string;
  unitPrice: number;
}

export interface QuotationInfo {
  quoteNo: string;
  maCovered: boolean;
  items: QuotationItem[];
  totalAmount: number;
  issuedAt: string;
  issuedBy: string;
  approvedByCustomer: boolean;
  approvedAt?: string;
  customerPoRef?: string;
  note?: string;
}

export interface TicketTimelineEvent {
  id: string;
  timestamp: string;
  actor: string;
  title: string;
  detail?: string;
}

export interface ServiceTicket {
  id: string;
  ticketNo: string;
  customerId: string;
  customerName: string;
  companyName: string;
  contactPhone: string;
  siteLocation: string;
  createdByUserId: string;
  createdByName: string;
  serviceType: ServiceType;
  systemCategory: SystemCategory;
  equipmentId?: string;
  equipmentName: string;
  equipmentBrand: string;
  priority: TicketPriority;
  status: TicketStatus;
  subject: string;
  description: string;
  preferredDate: string;
  scheduledDate?: string;
  workPermitRequired: boolean;
  leadSource: IntakeChannel;
  assignedTeamId?: string;
  assignedTeamName?: string;
  assignedStaffId?: string;
  leadEngineer?: string;
  safetyCertNo?: string;
  dioxid6000Used?: boolean;
  ozoneUsed?: boolean;
  beforeReadings?: TelemetryReadings;
  afterReadings?: TelemetryReadings;
  checklist: ChecklistItem[];
  engineerSummary?: string;
  quotation?: QuotationInfo;
  timeline: TicketTimelineEvent[];
  csatRating?: number;
  customerFeedback?: string;
  signedBy?: string;
  signedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface EngineerTeam {
  id: string;
  name: string;
  leadStaffId: string;
  leadEngineer: string;
  membersCount: number;
  specialty: string;
  safetyCert: string;
  zone: string;
  status: 'available' | 'on_site' | 'standby';
  phone: string;
}

export interface SparePart {
  id: string;
  sku: string;
  name: string;
  category: SystemCategory | 'consumable';
  unit: string;
  unitPrice: number;
  stockQty: number;
  minStock: number;
  description: string;
  origin: 'HuTek (Asia)' | 'Utile Genuine' | 'ProFlute Sweden';
}

export interface AppNotification {
  id: string;
  targetRole: UserRole | 'all';
  targetUserId?: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  ticketId?: string;
}
