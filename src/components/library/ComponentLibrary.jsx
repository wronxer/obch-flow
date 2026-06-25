import { useState } from 'react';
import Badge from '../shared/Badge';
import Avatar from '../shared/Avatar';
import ObchodniKarta from '../kanban/ObchodniKarta';
import { SYSTEM_STATES, PRODUCT_TYPES, ADVISORS } from '../../data/constants';

const MOCK_CARD_BASIC = {
  id: 'demo-1', title: 'Ukázková aktivita — bez KK', system_state: 'KE_ZPRACOVANI',
  product_type: 'HYPOTEKA', source: 'Doporučení', client_name: null, advisor_id: 'adv-001',
  advisor_name: 'Petra Svobodová', checklist_progress: { done: 2, total: 5 },
  lf_substate_label: null, lf_count: 0, has_lf: false, archive_status: null,
};
const MOCK_CARD_KK = {
  ...MOCK_CARD_BASIC, id: 'demo-2', title: 'Aktivita s kartou klienta', client_name: 'Jan Novák',
  client_card_id: 'kk-001', checklist_progress: { done: 4, total: 5 },
};
const MOCK_CARD_REAL = {
  ...MOCK_CARD_BASIC, id: 'demo-3', title: 'Dvořák Martin — V realizaci', system_state: 'V_REALIZACI',
  client_name: 'Martin Dvořák', has_lf: true, lf_count: 1, lf_substate_label: 'Čeká na zpracování',
  checklist_progress: { done: 5, total: 5 },
};

const COMPONENTS = [
  { name: 'Badge', file: 'src/components/shared/Badge.jsx', props: 'type, code', desc: 'Barevný badge pro stav, produkt nebo zdroj' },
  { name: 'Avatar', file: 'src/components/shared/Avatar.jsx', props: 'advisor, name, size', desc: 'Kruhový avatar s iniciálami poradce' },
  { name: 'Toast', file: 'src/components/shared/Toast.jsx', props: 'toasts[]', desc: 'Toast notifikace (bottom-right, auto-dismiss 3s)' },
  { name: 'ObchodniKarta', file: 'src/components/kanban/ObchodniKarta.jsx', props: 'activity, onCardClick, showAvatar', desc: 'Kartička aktivity v kanbanu' },
  { name: 'KanbanColumn', file: 'src/components/kanban/KanbanColumn.jsx', props: 'state, activities, onCardClick, onNewActivity', desc: 'Sloupec kanbanu s droppable zónou' },
  { name: 'KanbanBoard', file: 'src/components/kanban/KanbanBoard.jsx', props: 'activities, onMoveActivity, ...', desc: 'Hlavní kanban s DnD kontextem' },
  { name: 'LegalFlowBlock', file: 'src/components/kanban/LegalFlowBlock.jsx', props: '—', desc: 'Disabled blok napravo — LF není v dodávce' },
  { name: 'DetailDrawer', file: 'src/components/detail/DetailDrawer.jsx', props: 'activity, onClose, onSjednat, ...', desc: 'Bootstrap offcanvas s detailem aktivity (4 záložky)' },
  { name: 'TimelineTab', file: 'src/components/detail/TimelineTab.jsx', props: 'activity, onUpdate', desc: 'Záložka časová osa v DrawerDetail' },
  { name: 'ChecklistTab', file: 'src/components/detail/ChecklistTab.jsx', props: 'activity, onUpdate', desc: 'Záložka checklist (5 tabů dle stavu)' },
  { name: 'ProduktTab', file: 'src/components/detail/ProduktTab.jsx', props: 'activity, onUpdate', desc: 'Záložka produktových atributů' },
  { name: 'NovaAktivitaDialog', file: 'src/components/dialogs/NovaAktivitaDialog.jsx', props: 'defaultState, onSave, onClose', desc: 'Modal pro vytvoření nové aktivity' },
  { name: 'SjednatDialog', file: 'src/components/dialogs/SjednatDialog.jsx', props: 'activity, onConfirm, onClose', desc: 'Modal pro sjednání aktivity do LegalFlow' },
  { name: 'DuplikovatDialog', file: 'src/components/dialogs/DuplikovatDialog.jsx', props: 'activity, onConfirm, onClose', desc: 'Modal pro duplikaci aktivity' },
  { name: 'ArchivovatDialog', file: 'src/components/dialogs/ArchivovatDialog.jsx', props: 'activity, onConfirm, onClose', desc: 'Modal pro archivaci (Prohra / Jiné)' },
  { name: 'Sidebar', file: 'src/components/layout/Sidebar.jsx', props: 'currentView, onNavigate, currentRole, onRoleToggle', desc: 'Dark sidebar s navigací a přepínačem role' },
  { name: 'TopBar', file: 'src/components/layout/TopBar.jsx', props: 'currentRole, teamView, filters, ...', desc: 'Záhlaví s filtry, přepínačem Moje/Tým a akcemi' },
  { name: 'ManazerView', file: 'src/components/manager/ManazerView.jsx', props: 'stejné jako KanbanBoard', desc: 'Wrapper manažerského pohledu s agregací' },
  { name: 'SpravaSloupcuPanel', file: 'src/components/manager/SpravaSloupcuPanel.jsx', props: 'onClose', desc: 'Modal správy a konfigurace sloupců kanbanu' },
];

export default function ComponentLibrary() {
  const [toastDemo, setToastDemo] = useState(false);

  return (
    <div className="container-fluid py-4" style={{ maxWidth: 1000 }}>
      <h2 className="fw-bold mb-4">Knihovna komponent</h2>
      <p className="text-muted mb-5">
        Přehled všech React komponent prototypu Obchodní nástěnky (PR-289). Tech stack: React 18, Bootstrap 5.3, @dnd-kit.
      </p>

      {/* SEKCE: Základní */}
      <h5 className="fw-semibold border-bottom pb-2 mb-3">Základní komponenty</h5>
      <div className="row g-3 mb-5">
        <div className="col-12">
          <div className="card border-0 shadow-sm p-3">
            <div className="fw-semibold small mb-2">Badge — stavy</div>
            <div className="d-flex flex-wrap gap-2">
              {SYSTEM_STATES.map(s => <Badge key={s.code} type="state" code={s.code} />)}
            </div>
          </div>
        </div>
        <div className="col-12">
          <div className="card border-0 shadow-sm p-3">
            <div className="fw-semibold small mb-2">Badge — produkty</div>
            <div className="d-flex flex-wrap gap-2">
              {PRODUCT_TYPES.map(p => <Badge key={p.code} type="product" code={p.code} />)}
            </div>
          </div>
        </div>
        <div className="col-12">
          <div className="card border-0 shadow-sm p-3">
            <div className="fw-semibold small mb-2">Avatar — poradci</div>
            <div className="d-flex gap-2 align-items-center">
              {ADVISORS.map(a => <Avatar key={a.id} advisor={a} size="md" />)}
              {ADVISORS.map(a => <Avatar key={a.id + 'sm'} advisor={a} size="sm" />)}
            </div>
          </div>
        </div>
        <div className="col-12">
          <div className="card border-0 shadow-sm p-3">
            <div className="fw-semibold small mb-2">Toast — notifikace</div>
            <button className="btn btn-sm btn-outline-primary" onClick={() => { setToastDemo(true); setTimeout(() => setToastDemo(false), 3000); }}>
              Zobrazit ukázkový toast
            </button>
            {toastDemo && (
              <div className="toast show align-items-center text-bg-success border-0 mt-2" style={{ width: 'fit-content' }}>
                <div className="toast-body">LegalFlow byl založen ✓</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SEKCE: Kanban */}
      <h5 className="fw-semibold border-bottom pb-2 mb-3">Kanban</h5>
      <div className="row g-3 mb-5">
        <div className="col-md-4">
          <div className="card border-0 shadow-sm p-2">
            <div className="fw-semibold small mb-2 px-1">ObchodniKarta — bez KK</div>
            <ObchodniKarta activity={MOCK_CARD_BASIC} onCardClick={() => {}} showAvatar={false} />
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border-0 shadow-sm p-2">
            <div className="fw-semibold small mb-2 px-1">ObchodniKarta — s KK</div>
            <ObchodniKarta activity={MOCK_CARD_KK} onCardClick={() => {}} showAvatar={true} />
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border-0 shadow-sm p-2">
            <div className="fw-semibold small mb-2 px-1">ObchodniKarta — V realizaci</div>
            <ObchodniKarta activity={MOCK_CARD_REAL} onCardClick={() => {}} showAvatar={false} />
          </div>
        </div>
      </div>

      {/* SEKCE: Tabulka komponent */}
      <h5 className="fw-semibold border-bottom pb-2 mb-3">Přehled všech komponent</h5>
      <div className="table-responsive">
        <table className="table table-sm table-bordered align-middle" style={{ fontSize: 12 }}>
          <thead className="table-light">
            <tr>
              <th>Název</th>
              <th>Soubor</th>
              <th>Props</th>
              <th>Popis</th>
            </tr>
          </thead>
          <tbody>
            {COMPONENTS.map(c => (
              <tr key={c.name}>
                <td className="fw-semibold">{c.name}</td>
                <td className="text-muted font-monospace" style={{ fontSize: 11 }}>{c.file}</td>
                <td className="text-muted">{c.props}</td>
                <td>{c.desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
