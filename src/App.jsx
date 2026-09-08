import { useState, useCallback } from 'react';
import Sidebar from './components/layout/Sidebar';
import TopBar from './components/layout/TopBar';
import KanbanBoard from './components/kanban/KanbanBoard';
import ManazerView from './components/manager/ManazerView';
import ComponentLibrary from './components/library/ComponentLibrary';
import ActivityDetailPage from './components/detail/ActivityDetailPage';
import NovaAktivitaDialog from './components/dialogs/NovaAktivitaDialog';
import SjednatDialog from './components/dialogs/SjednatDialog';
import DuplikovatDialog from './components/dialogs/DuplikovatDialog';
import ArchivovatDialog from './components/dialogs/ArchivovatDialog';
import SpravaSloupcuPanel from './components/manager/SpravaSloupcuPanel';
import MojeNastaveniSloupcu from './components/manager/MojeNastaveniSloupcu';
import ToastContainer from './components/shared/Toast';
import ClientCardMock from './pages/ClientCardMock';
import { useKanban } from './hooks/useKanban';
import { useColumnOverrides } from './hooks/useColumnOverrides';
import { ADVISORS, MANAGER } from './data/constants';
import { normalizeText, sortActivities } from './utils/format';

export default function App() {
  if (window.location.pathname.startsWith('/klient/')) {
    return <ClientCardMock />;
  }
  const [currentView, setCurrentView] = useState('board');
  const [currentRole, setCurrentRole] = useState('advisor'); // 'advisor' | 'manager'
  const [teamView, setTeamView] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [filters, setFilters] = useState({ productTypes: [], source: '', advisors: [], search: '', sortField: '', sortDir: 'asc' });
  const [showNewActivity, setShowNewActivity] = useState(false);
  const [newActivityDefaultState, setNewActivityDefaultState] = useState(null);
  const [showSjednat, setShowSjednat] = useState(false);
  const [showDuplikovat, setShowDuplikovat] = useState(false);
  const [showArchivovat, setShowArchivovat] = useState(false);
  const [showColumnManager, setShowColumnManager] = useState(false);
  const [showMyColumns, setShowMyColumns] = useState(false);
  const [showArchive, setShowArchive] = useState(false);
  const [initialRecord, setInitialRecord] = useState(null);

  const { userOverrides, setPreviewOverrides, getEffectiveColor, getEffectiveLabel, isColumnHidden, saveOverrides, resetAllOverrides } = useColumnOverrides();

  const { activities, clients, moveActivity, addActivity, updateActivity, archiveActivity, sjednat, restoreActivity, deleteActivity, generateFollowupTasks, addRecord, toggleChecklistItem, excludeChecklistItem, addCustomChecklistItem, duplicateActivity, addComment, editComment, deleteComment, transferActivity, assignSolver, copyClientCard } = useKanban();

  const currentUser = currentRole === 'manager' ? MANAGER : ADVISORS[0];

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3200);
  }, []);

  function handleRoleToggle() {
    setCurrentRole(r => {
      const next = r === 'advisor' ? 'manager' : 'advisor';
      if (next === 'advisor') setTeamView(false);
      return next;
    });
  }

  function handleNewActivity(defaultState) {
    setNewActivityDefaultState(defaultState);
    setShowNewActivity(true);
  }

  function handleCardClick(activity) {
    setSelectedActivity(activity);
  }

  function handleDrawerClose() {
    setSelectedActivity(null);
    setInitialRecord(null);
    setShowSjednat(false);
    setShowDuplikovat(false);
    setShowArchivovat(false);
  }

  function handleRecordClick(activity, record) {
    setSelectedActivity(activity);
    setInitialRecord(record);
  }

  function handleSjednat(activity) {
    setSelectedActivity(activity);
    setShowSjednat(true);
  }

  function handleDuplikovat(activity) {
    setSelectedActivity(activity);
    setShowDuplikovat(true);
  }

  function handleArchivovat(activity) {
    setSelectedActivity(activity);
    setShowArchivovat(true);
  }

  function handleSjednatConfirm(activityId) {
    sjednat(activityId);
    setShowSjednat(false);
    const updated = activities.find(a => a.id === activityId);
    if (updated) setSelectedActivity({ ...updated, system_state: 'V_REALIZACI', has_lf: true, lf_count: 1, lf_substate_label: 'Čeká na zpracování' });
    showToast('LegalFlow byl založen ✓', 'success');
  }

  function handleDuplikovatConfirm(data) {
    const newAct = duplicateActivity(selectedActivity.id, data);
    setShowDuplikovat(false);
    showToast('Aktivita duplikována ✓', 'success');
    return newAct;
  }

  function handleArchivovatConfirm(activityId, archiveData) {
    archiveActivity(activityId, archiveData);
    setShowArchivovat(false);
    setSelectedActivity(null);
    showToast('Aktivita archivována', 'warning');
  }

  function handleNewActivitySave(data) {
    const newAct = addActivity(data, currentUser);
    setShowNewActivity(false);
    showToast(data.is_new ? `Aktivita vytvořena, klient '${data.client_name}' přidán ✓` : 'Aktivita vytvořena', 'success');
    return newAct;
  }

  function handleMoveActivity(id, newState, onError) {
    const result = moveActivity(id, newState);
    if (result && result.error) {
      showToast(result.error, 'danger');
      if (onError) onError();
    }
  }

  function handleActivityUpdate(id, data) {
    updateActivity(id, data);
    if (selectedActivity?.id === id) {
      setSelectedActivity(prev => ({ ...prev, ...data }));
    }
  }

  function handleRestore(id) {
    restoreActivity(id);
    showToast('Aktivita obnovena', 'success');
  }

  const activeActivities = activities.filter(a => !a.archive_status);
  const archivedActivities = activities.filter(a => a.archive_status);

  const searchQuery = normalizeText(filters.search?.trim());

  const filteredActivities = sortActivities(
    activeActivities.filter(a => {
      if (filters.productTypes?.length && !filters.productTypes.includes(a.product_type)) return false;
      if (filters.subcategoryId && a.product_subcategory_id !== filters.subcategoryId) return false;
      if (filters.source && a.source !== filters.source) return false;
      if (currentRole === 'manager' && teamView && filters.advisors?.length && !filters.advisors.includes(a.advisor_id)) return false;
      if (currentRole === 'advisor' && !teamView) {
        // show only advisor-001 activities in advisor view for demo
        if (a.advisor_id !== 'adv-001') return false;
      }
      if (searchQuery && !normalizeText(a.title).includes(searchQuery) && !normalizeText(a.client_name).includes(searchQuery)) return false;
      return true;
    }),
    filters.sortField,
    filters.sortDir
  );

  const selectedActivityLive = selectedActivity
    ? activities.find(a => a.id === selectedActivity.id) || selectedActivity
    : null;

  const boardProps = {
    activities: filteredActivities,
    onMoveActivity: handleMoveActivity,
    onCardClick: handleCardClick,
    onRecordClick: handleRecordClick,
    onNewActivity: handleNewActivity,
    showAvatars: currentRole === 'manager' && teamView,
    showArchive,
    onToggleArchive: () => setShowArchive(v => !v),
    archivedActivities,
    onRestore: handleRestore,
    currentRole,
    onShowToast: showToast,
    getEffectiveColor,
    getEffectiveLabel,
    isColumnHidden,
  };

  return (
    <div className="d-flex" style={{ minHeight: '100vh' }}>
      <Sidebar
        currentView={currentView}
        onNavigate={setCurrentView}
        currentRole={currentRole}
        onRoleToggle={handleRoleToggle}
      />

      <div className="main-content" style={{ marginLeft: 220, flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
        {currentView !== 'library' && !selectedActivityLive && (
          <TopBar
            currentRole={currentRole}
            teamView={teamView}
            onToggleTeamView={setTeamView}
            onNewActivity={handleNewActivity}
            onOpenColumnManager={() => setShowColumnManager(true)}
            onOpenMyColumns={() => setShowMyColumns(true)}
            filters={filters}
            onFiltersChange={setFilters}
          />
        )}

        <main className="flex-grow-1 p-3">
          {selectedActivityLive ? (
            <ActivityDetailPage
              activity={selectedActivityLive}
              initialRecord={initialRecord}
              onClose={handleDrawerClose}
              onSjednat={() => { handleDrawerClose(); setTimeout(() => handleSjednat(selectedActivityLive), 50); }}
              onDuplikovat={() => { handleDrawerClose(); setTimeout(() => handleDuplikovat(selectedActivityLive), 50); }}
              onArchivovat={() => { handleDrawerClose(); setTimeout(() => handleArchivovat(selectedActivityLive), 50); }}
              onUpdate={(data) => handleActivityUpdate(selectedActivityLive.id, data)}
              onAddRecord={addRecord}
              onShowToast={showToast}
              onToggleChecklistItem={(actId, phase, itemId) => toggleChecklistItem(actId, phase, itemId, currentUser)}
              onExcludeChecklistItem={(actId, phase, itemId) => excludeChecklistItem(actId, phase, itemId, currentUser)}
              onAddCustomChecklistItem={addCustomChecklistItem}
              onGenerateFollowupTasks={(actId, tasks) => { generateFollowupTasks(actId, tasks); showToast(`Vygenerováno ${tasks.length} úkolů následných podmínek ✓`, 'success'); }}
              onAddComment={addComment}
              onEditComment={editComment}
              onDeleteComment={deleteComment}
              onTransfer={transferActivity}
              onAssign={assignSolver}
              clients={clients}
              onCopyClientCard={copyClientCard}
              onDelete={(id) => { deleteActivity(id); setSelectedActivity(null); }}
              onRestore={(id) => { handleRestore(id); }}
              currentUser={currentUser}
              currentRole={currentRole}
              getEffectiveColor={getEffectiveColor}
            />
          ) : currentView === 'board' && currentRole === 'manager' && teamView ? (
            <ManazerView {...boardProps} />
          ) : currentView === 'board' ? (
            <KanbanBoard {...boardProps} />
          ) : currentView === 'library' ? (
            <ComponentLibrary />
          ) : (
            <div className="d-flex align-items-center justify-content-center h-100 text-muted">
              <div className="text-center">
                <i className="bi bi-hammer fs-1 d-block mb-2"></i>
                <p>Tato sekce není součástí prototypu.</p>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Modals */}
      {showNewActivity && (
        <NovaAktivitaDialog
          defaultState={newActivityDefaultState}
          onSave={handleNewActivitySave}
          onClose={() => setShowNewActivity(false)}
          currentUser={currentUser}
        />
      )}
      {showSjednat && selectedActivityLive && (
        <SjednatDialog
          activity={selectedActivityLive}
          onConfirm={() => handleSjednatConfirm(selectedActivityLive.id)}
          onClose={() => setShowSjednat(false)}
        />
      )}
      {showDuplikovat && selectedActivityLive && (
        <DuplikovatDialog
          activity={selectedActivityLive}
          onConfirm={handleDuplikovatConfirm}
          onClose={() => setShowDuplikovat(false)}
        />
      )}
      {showArchivovat && selectedActivityLive && (
        <ArchivovatDialog
          activity={selectedActivityLive}
          onConfirm={(archiveData) => handleArchivovatConfirm(selectedActivityLive.id, archiveData)}
          onClose={() => setShowArchivovat(false)}
        />
      )}
      {showColumnManager && (
        <SpravaSloupcuPanel onClose={() => setShowColumnManager(false)} />
      )}
      <MojeNastaveniSloupcu
        show={showMyColumns}
        onHide={() => { setShowMyColumns(false); setPreviewOverrides(null); }}
        userOverrides={userOverrides}
        onPreviewChange={setPreviewOverrides}
        onSave={saveOverrides}
        onReset={resetAllOverrides}
      />

      <ToastContainer toasts={toasts} />
    </div>
  );
}
