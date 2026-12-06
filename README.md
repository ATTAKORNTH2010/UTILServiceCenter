# UTIL Service Center — Internal Company Service Web App

> 🌐 **Live Prototype (Vercel):** https://util-service-center.vercel.app — เข้าใช้งานได้ทันทีด้วยปุ่ม 1-Click Demo

Prototype Web Application สำหรับใช้งาน **ภายในบริษัท ยูที เอ็นยิเนียริ่ง อินเตอร์เนชั่นแนล จำกัด (Utile Engineering International Co., Ltd.)** ออกแบบจากการศึกษา Business Process Flow, Customer Journey, มาตรฐานบริการ และ Theme สี/ฟอนต์จริงจาก [https://www.utile.co.th/](https://www.utile.co.th/)

## บทบาทผู้ใช้งานภายในบริษัท (Internal Roles)

- **Role: `user` (พนักงานบริษัท — วิศวกรภาคสนาม / เจ้าหน้าที่ประสานงาน / ฝ่ายขายวิศวกรรม)**
  - **Staff Workspace Dashboard**: ดูคิวงานที่ได้รับมอบหมาย, งานหน้างานที่กำลังทำ, งานติดตามใบ PO ลูกค้า, และเรดาร์เครื่องลูกค้าใกล้ถึงรอบ PM
  - **รับเรื่องลูกค้าเปิดใบงานใหม่ (Customer Intake Wizard)**: เลือกลูกค้าองค์กรจากฐานข้อมูล Utile, ระบุช่องทางที่ลูกค้าติดต่อเข้ามา (`LINE @utile`, `โทรศัพท์ 02-185-2831-4`, `สายด่วน 095-368-3813`, `เว็บ utile.co.th`, `แผน PM MA`) และเลือกเครื่องลูกค้า (หรือเครื่องต่างยี่ห้อ)
  - **ปฏิบัติงานหน้างานผ่านมือถือ/แท็บเล็ต**: เช็คอินเริ่มงาน, ติ๊ก Digital Checklist มาตรฐาน Utile (ล้าง Evap 2 ขั้นตอน DIOXID 6000 + Ozone + 10 จุด และ PM Dehumidifier 8 จุด), บันทึกค่า Before/After (°C / %RH / Amp), บันทึกเลข PO ลูกค้า, บันทึกชื่อผู้แทนลูกค้าที่เซ็นรับหน้างาน + คะแนน CSAT และพิมพ์ Digital Service Report ส่งมอบ
  - **ฐานข้อมูลลูกค้า & ทะเบียนเครื่องจักร**: ดู/เพิ่มลูกค้าองค์กรและเครื่องจักรลูกค้า, เช็คสัญญา MA และกดเปิดใบงานได้ทันที
  - **เช็คสต็อกอะไหล่ก่อนออกหน้างาน (Read-Only)**: ตรวจสอบสต็อก `CeLPad / Desiccant Rotor / DIOXID 6000 / UTFAN / UTI-200R8`
  - **เครื่องมือคำนวณสเปคระบบ (Engineering Sizing Tool)**: คำนวณขนาดเครื่องและประหยัดไฟให้ลูกค้าแล้วส่งเปิดใบงานสำรวจได้ทันที

- **Role: `admin` (ผู้ดูแลระบบ / ผู้จัดการศูนย์บริการ / หัวหน้าแผนก)**
  - **Admin Operations Dashboard**: KPI ภาพรวมทั้งบริษัท, งานฉุกเฉิน 24 ชม. / งานรอจ่ายงาน / งานรอตรวจ QC ปิดงาน, มูลค่าใบเสนอราคา, CSAT และสต็อกต่ำ
  - **Kanban Board & Dispatch Authority**: อนุมัติออกใบเสนอราคา / ยืนยันสิทธิ์สัญญา MA, จ่ายงานทีมวิศวกร (พร้อมใบรับรอง จป.), ตรวจ QC และอนุมัติปิดใบงาน (อัปเดตรอบ PM ถัดไป +3 เดือนอัตโนมัติ)
  - **ตารางทีมวิศวกร & PM Radar ทั้งบริษัท**
  - **จัดการคลังอะไหล่ (+/-)**: ปรับเบิกเข้า-ออกสต็อกอะไหล่แท้ Utile / HuTek / ProFlute
  - **จัดการบัญชีพนักงาน & สิทธิ์ Role**: ดูรหัสพนักงาน แผนก ตำแหน่ง ใบรับรอง จป. และสลับสิทธิ์ `User (พนักงาน) ↔ Admin` หรือเปิด/ระงับบัญชีได้จริง

## Responsive Design & Theme ตาม `utile.co.th`
- รองรับ **Desktop** (Sidebar + Table/Kanban), **Tablet** (Slide-over Drawer + Adaptive Grid) และ **Mobile** (Sticky Topbar + Fixed Bottom Navigation Bar + Touch-friendly Cards)
- สีหลัก: `#08257B` (Utile Navy), `#0B2054` (Deep Navy), `#0071AE` (Cooling Blue), `#2FA41E` (Green), `#CD332D` (Alert Red)
- ฟอนต์: **`Prompt`** (หลัก) และ **`Kanit`** (หัวข้อ/ตัวเลข KPI) + โลโก้ข้าวหลามตัด **UEI**

## วิธีเปิดใช้งานและบัญชีทดสอบ (Demo Internal Staff Accounts)

```bash
npm install
npm run dev
```

เปิดที่ `http://localhost:5173` (หรือผ่าน Network IP บนมือถือ/Tablet ใน Wi-Fi เดียวกัน)

| บทบาท (Role) | ชื่อพนักงาน / รหัส | อีเมล | รหัสผ่าน |
| :--- | :--- | :--- | :--- |
| **พนักงาน / วิศวกร (User)** | กิตติพงษ์ แสงทอง (`UEI-ENG-014` • ทีม A) | `kittipong@utile.co.th` | `staff1234` |
| **พนักงานประสานงาน (User)** | ศิริพร ชัยวัฒน์ (`UEI-SVC-021` • รับเรื่อง) | `siriporn@utile.co.th` | `staff1234` |
| **ผู้จัดการศูนย์บริการ (Admin)** | ธนกฤต ศรีสุวรรณ (`UEI-MGR-001` • Admin) | `admin@utile.co.th` | `admin1234` |
