import { useState, useMemo } from 'react';
import Avatar from '../shared/Avatar';
import { findClientCardForAdvisor } from '../../utils/clientMatch';

const ALL_COMPANY_USERS = [
  { id: 'adv-001', name: 'Petra Svobodová', personal_number: '10234', color: '#0d6efd', initials: 'PS' },
  { id: 'adv-002', name: 'Tomáš Krejčí',   personal_number: '10567', color: '#198754', initials: 'TK' },
  { id: 'adv-003', name: 'Jana Horáková',  personal_number: '10892', color: '#dc3545', initials: 'JH' },
  { id: 'adv-004', name: 'Michal Blaha',   personal_number: '11023', color: '#fd7e14', initials: 'MB' },
  { id: 'mgr-001', name: 'Martin Novák',   personal_number: '10001', color: '#6f42c1', initials: 'MN' },
  { id: 'adv-005', name: 'Lucie Marková',  personal_number: '11245', color: '#0891b2', initials: 'LM' },
  { id: 'adv-006', name: 'Pavel Dvořák',   personal_number: '11367', color: '#7c3aed', initials: 'PD' },
];

const MODE_TEXT = {
  owner: {
    title: 'Předat aktivitu',
    currentLabel: 'Současný vlastník',
    targetLabel: 'Předat na',
    submitLabel: 'Předat aktivitu',
    notePlaceholder: "Např. 'Jedu na dovolenou, převezmi prosím'",
  },
  assignee: {
    title: 'Přiřadit řešitele',
    currentLabel: 'Současný řešitel',
    targetLabel: 'Přiřadit na',
    submitLabel: 'Přiřadit řešitele',
    notePlaceholder: "Např. 'Zaskoč prosím za mě, jsem na dovolené'",
  },
};

export default function TransferDialog({ show, onHide, activity, currentUser, onTransfer, onAssign, clients = [], onCopyClientCard, mode = 'owner' }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [note, setNote] = useState('');
  const [copyCard, setCopyCard] = useState(true);

  const t = MODE_TEXT[mode];
  const currentPersonId = mode === 'owner' ? activity.owner_id : activity.assignee_id;
  const currentPersonName = mode === 'owner' ? activity.owner_name : activity.assignee_name;
  const currentPersonInitials = mode === 'owner' ? activity.owner_initials : activity.assignee_initials;
  const currentPersonColor = mode === 'owner' ? activity.owner_color : activity.assignee_color;

  const filteredUsers = useMemo(() =>
    ALL_COMPANY_USERS
      .filter(u => u.id !== currentUser.id && u.id !== currentPersonId)
      .filter(u =>
        u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.personal_number.includes(searchQuery)
      ),
    [searchQuery, currentPersonId, currentUser.id]
  );

  const selected = ALL_COMPANY_USERS.find(u => u.id === selectedUserId);

  const clientCard = activity.client_card_id ? clients.find(c => c.id === activity.client_card_id) : null;
  const existingCardForTarget = (clientCard && selectedUserId)
    ? findClientCardForAdvisor(clients, clientCard, selectedUserId)
    : null;
  const needsCopy = !!(clientCard && selectedUserId && !existingCardForTarget);

  function handleSubmit() {
    if (!selectedUserId) return;

    let newClientCardId = null;
    if (needsCopy && copyCard && onCopyClientCard) {
      const copied = onCopyClientCard(clientCard.id, selectedUserId);
      newClientCardId = copied?.id || null;
    } else if (existingCardForTarget) {
      newClientCardId = existingCardForTarget.id;
    }

    const payload = {
      activityId: activity.id,
      note: note.trim(),
      newClientCardId,
    };

    if (mode === 'owner') {
      onTransfer({
        ...payload,
        newOwnerId: selectedUserId,
        newOwnerName: selected.name,
        newOwnerInitials: selected.initials,
        newOwnerColor: selected.color,
      });
    } else {
      onAssign({
        ...payload,
        newAssigneeId: selectedUserId,
        newAssigneeName: selected.name,
        newAssigneeInitials: selected.initials,
        newAssigneeColor: selected.color,
      });
    }
    onHide();
  }

  if (!show) return null;

  return (
    <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.4)', zIndex: 1055 }}>
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: 540 }}>
        <div className="modal-content border-0 shadow-lg" style={{ borderRadius: 12 }}>

          <div className="modal-header border-0 pb-2">
            <div>
              <h5 className="modal-title fw-semibold mb-1">{t.title}</h5>
              <div className="text-muted small">{activity.title}</div>
            </div>
            <button className="btn-close" onClick={onHide} />
          </div>

          <div className="modal-body pt-2">
            <div className="mb-3 pb-3 border-bottom">
              <div className="text-muted text-uppercase fw-semibold mb-2"
                style={{ fontSize: '0.68rem', letterSpacing: '0.05em' }}>
                {t.currentLabel}
              </div>
              <div className="d-flex align-items-center gap-2">
                <Avatar advisor={{
                  name: currentPersonName,
                  initials: currentPersonInitials,
                  color: currentPersonColor,
                }} size="sm" />
                <span className="fw-semibold small">{currentPersonName}</span>
              </div>
            </div>

            <div className="mb-3">
              <label className="text-muted text-uppercase fw-semibold d-block mb-2"
                style={{ fontSize: '0.68rem', letterSpacing: '0.05em' }}>
                {t.targetLabel}
              </label>
              <div className="input-group input-group-sm mb-2">
                <span className="input-group-text bg-light border-end-0">
                  <i className="bi bi-search text-muted" />
                </span>
                <input
                  type="text"
                  className="form-control border-start-0"
                  placeholder="Jméno nebo osobní číslo…"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="border rounded" style={{ maxHeight: 220, overflowY: 'auto' }}>
                {filteredUsers.length === 0 ? (
                  <div className="text-muted small text-center py-3">
                    Žádný uživatel nenalezen
                  </div>
                ) : (
                  filteredUsers.map(u => (
                    <button
                      key={u.id}
                      className={`btn w-100 text-start border-0 d-flex align-items-center gap-2 px-3 py-2 ${
                        selectedUserId === u.id ? 'bg-primary bg-opacity-10' : ''
                      }`}
                      style={{ borderRadius: 0 }}
                      onClick={() => setSelectedUserId(u.id)}
                    >
                      <Avatar advisor={u} size="sm" />
                      <span className="fw-semibold small">{u.name}</span>
                      <span className="text-muted ms-auto" style={{ fontSize: '0.72rem', fontFamily: 'monospace' }}>
                        #{u.personal_number}
                      </span>
                      {selectedUserId === u.id && (
                        <i className="bi bi-check-circle-fill text-primary" />
                      )}
                    </button>
                  ))
                )}
              </div>
            </div>

            {needsCopy && (
              <div className="alert alert-warning py-2 px-3 small mb-3">
                <div className="d-flex align-items-start gap-2">
                  <i className="bi bi-exclamation-triangle mt-1" />
                  <div className="flex-grow-1">
                    <div className="mb-1">
                      <strong>{selected?.name}</strong> zatím nemá kartu klienta{activity.client_name ? ` „${activity.client_name}“` : ''}.
                      Klienty zatím neumíme mezi poradci sdílet — lze ale zkopírovat klientskou kartu.
                    </div>
                    <div className="form-check">
                      <input
                        type="checkbox"
                        className="form-check-input"
                        id="copyCardCheck"
                        checked={copyCard}
                        onChange={e => setCopyCard(e.target.checked)}
                      />
                      <label className="form-check-label" htmlFor="copyCardCheck">
                        Zkopírovat klientskou kartu k novému {mode === 'owner' ? 'vlastníkovi' : 'řešiteli'}
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {existingCardForTarget && (
              <div className="alert alert-success py-2 px-3 small mb-3">
                <i className="bi bi-check-circle me-1" />
                <strong>{selected?.name}</strong> už kartu tohoto klienta má — aktivita se na ni napojí.
              </div>
            )}

            <div className="mb-3">
              <label className="text-muted text-uppercase fw-semibold d-block mb-2"
                style={{ fontSize: '0.68rem', letterSpacing: '0.05em' }}>
                Poznámka pro nového {mode === 'owner' ? 'vlastníka' : 'řešitele'} (volitelné)
              </label>
              <textarea
                className="form-control form-control-sm"
                rows={2}
                placeholder={t.notePlaceholder}
                value={note}
                onChange={e => setNote(e.target.value)}
                style={{ resize: 'none', fontSize: '0.875rem' }}
              />
            </div>

            <div className="alert alert-info py-2 px-3 small mb-0">
              <i className="bi bi-bell me-1" />
              Nový {mode === 'owner' ? 'vlastník' : 'řešitel'} bude upozorněn notifikací.
            </div>
          </div>

          <div className="modal-footer border-0 pt-0">
            <button className="btn btn-sm btn-outline-secondary" onClick={onHide}>
              Zrušit
            </button>
            <button
              className="btn btn-sm btn-primary"
              onClick={handleSubmit}
              disabled={!selectedUserId}
            >
              {t.submitLabel}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
