import React, { useEffect, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AuthPage } from './components/AuthPage';
import { AppShell, type NavTabId } from './components/AppShell';
import { BusinessFlowView } from './components/BusinessFlowView';
import { TicketDetailModal } from './components/TicketDetailModal';
import { UserDashboard } from './components/user/UserDashboard';
import { NewServiceRequest } from './components/user/NewServiceRequest';
import { UserTicketsView } from './components/user/UserTicketsView';
import { UserEquipmentView } from './components/user/UserEquipmentView';
import { ClimateAdvisorView } from './components/user/ClimateAdvisorView';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminTicketsView } from './components/admin/AdminTicketsView';
import { AdminScheduleView } from './components/admin/AdminScheduleView';
import { AdminInventoryView } from './components/admin/AdminInventoryView';
import { AdminUsersView } from './components/admin/AdminUsersView';
import type { ServiceType } from './types';

const AuthenticatedWorkspace: React.FC = () => {
  const { currentUser } = useApp();
  const [activeTab, setActiveTab] = useState<NavTabId>('dashboard');
  const [openTicketId, setOpenTicketId] = useState<string | null>(null);

  // Preset parameters for NewServiceRequest intake wizard
  const [presetService, setPresetService] = useState<ServiceType | undefined>(undefined);
  const [presetEqId, setPresetEqId] = useState<string | undefined>(undefined);
  const [presetDesc, setPresetDesc] = useState<string | undefined>(undefined);

  useEffect(() => {
    setActiveTab('dashboard');
    setOpenTicketId(null);
  }, [currentUser?.id, currentUser?.role]);

  if (!currentUser) {
    return <AuthPage />;
  }

  const isAdmin = currentUser.role === 'admin';

  const handleSelectTab = (tab: NavTabId) => {
    if (tab !== 'new_request') {
      setPresetService(undefined);
      setPresetEqId(undefined);
      setPresetDesc(undefined);
    }
    setActiveTab(tab);
  };

  const handleStaffNavigate = (tab: NavTabId, serviceType?: ServiceType) => {
    setPresetService(serviceType);
    setPresetEqId(undefined);
    setPresetDesc(undefined);
    setActiveTab(tab);
  };

  const handleRequestForEquipment = (equipmentId: string, serviceType: ServiceType) => {
    setPresetEqId(equipmentId);
    setPresetService(serviceType);
    setPresetDesc(undefined);
    setActiveTab('new_request');
  };

  const handleSurveyFromAdvisor = (summaryText: string) => {
    setPresetService('survey_install');
    setPresetEqId(undefined);
    setPresetDesc(summaryText);
    setActiveTab('new_request');
  };

  const renderContent = () => {
    if (activeTab === 'flow') {
      return <BusinessFlowView />;
    }

    if (activeTab === 'new_request') {
      return (
        <NewServiceRequest
          key={`${presetService || ''}-${presetEqId || ''}-${presetDesc ? 'adv' : 'std'}`}
          initialServiceType={presetService}
          initialEquipmentId={presetEqId}
          initialDescription={presetDesc}
          onCreated={(ticketId) => {
            setActiveTab('tickets');
            setOpenTicketId(ticketId);
          }}
        />
      );
    }

    if (activeTab === 'equipment') {
      return <UserEquipmentView onRequestServiceForEquipment={handleRequestForEquipment} />;
    }

    if (activeTab === 'inventory') {
      return <AdminInventoryView />;
    }

    if (activeTab === 'advisor') {
      return <ClimateAdvisorView onSendSurveyWithEstimate={handleSurveyFromAdvisor} />;
    }

    if (isAdmin) {
      switch (activeTab) {
        case 'tickets':
          return <AdminTicketsView onOpenTicket={(id) => setOpenTicketId(id)} />;
        case 'schedule':
          return <AdminScheduleView onOpenTicket={(id) => setOpenTicketId(id)} />;
        case 'users':
          return <AdminUsersView />;
        case 'dashboard':
        default:
          return (
            <AdminDashboard
              onNavigate={handleSelectTab}
              onOpenTicket={(id) => setOpenTicketId(id)}
            />
          );
      }
    }

    // Internal Staff (Role: user) views
    switch (activeTab) {
      case 'tickets':
        return (
          <UserTicketsView
            onOpenTicket={(id) => setOpenTicketId(id)}
            onNewRequest={() => handleStaffNavigate('new_request')}
          />
        );
      case 'dashboard':
      default:
        return (
          <UserDashboard
            onNavigate={handleStaffNavigate}
            onOpenTicket={(id) => setOpenTicketId(id)}
          />
        );
    }
  };

  return (
    <>
      <AppShell
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onOpenTicketFromNoti={(ticketId) => setOpenTicketId(ticketId)}
      >
        {renderContent()}
      </AppShell>

      <TicketDetailModal ticketId={openTicketId} onClose={() => setOpenTicketId(null)} />
    </>
  );
};

export function App() {
  return (
    <AppProvider>
      <AuthenticatedWorkspace />
    </AppProvider>
  );
}

export default App;
