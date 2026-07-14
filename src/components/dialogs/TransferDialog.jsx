import { useState, useMemo } from 'react';
import Avatar from '../shared/Avatar';

const ALL_COMPANY_USERS = [
  { id: 'adv-001', name: 'Petra Svobodová', personal_number: '10234', color: '#0d6efd', initials: 'PS' },
  { id: 'adv-002', name: 'Tomáš Krejčí',   personal_number: '10567', color: '#198754', initials: 'TK' },
  { id: 'adv-003', name: 'Jana Horáková',  personal_number: '10892', color: '#dc3545', initials: 'JH' },
  { id: 'adv-004', name: 'Michal Blaha',   personal_number: '11023', color: '#fd7e14', initials: 'MB' },
  { id: 'mgr-001', name: 'Martin Novák',   personal_number: '10001', color: '#6f42c1', initials: 'MN' },
  { id: 'adv-005', name: 'Lucie Marková',  personal_number: '11245', color: '#0891b2', initials: 'LM' },
  { id: 'adv-006', name: 'Pavel Dvořák',   personal_number: '11367', color: '#7c3aed', initials: 'PD' },
];

export default function TransferDialog({ show, onHide, activity, currentUser, onTransfer }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [note, setNote] = useState('');

  const filteredUsers = useMemo(() =>
    ALL_COMPANY_USERS
      .filter(u => u.id !== currentUser.id && u.id !== activity.owner_id)
      .filter(u =>
        u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.personal_number.includes(searchQuery)
      ),
    [searchQuery, activity.owner_id, currentUser.id]
  );

  const selected = ALL_COMPANY_USERS.find(u => u.id === selectedUserId);

  function handleSubmit() {
    if (!selectedUserId) return;
    onTransfer({
      activityId: activity.id,
      newOwnerId: selectedUserId,
      newOwnerName: selected.name,
      newOwnerInitials: selected.initials,
      newOwnerColor: selected.color,
      note: note.trim(),
    });
    onHide();
  }

  if (!show) return null;

  return (
    <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.4)', zIndex: 1055 }}>
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: 540 }}>
        <div className="modal-content border-0 shadow-lg" style={{ borderRadius: 12 }}>

          <div className="modal-header border-0 pb-2">
            <div>
              <h5 className="modal-title fw-semibold mb-1">Předat aktivitu</h5>
              <div className="text-muted small">{activity.title}</div>
            </div>
            <button className="btn-close" onClick={onHide} />
          </div>

          <div className="modal-body pt-2">
            <div className="mb-3 pb-3 border-bottom">
              <div className="text-muted text-uppercase fw-semibold mb-2"
                style={{ fontSize: '0.68rem', letterSpacing: '0.05em' }}>
                Současný vlastník
              </div>
              <div className="d-flex align-items-center gap-2">
                <Avatar advisor={{
                  name: activity.owner_name,
                  initials: activity.owner_initials,
                  color: activity.owner_color,
                }} size="sm" />
                <span className="fw-semibold small">{activity.owner_name}</span>
              </div>
            </div>

            <div className="mb-3">
              <label className="text-muted text-uppercase fw-semibold d-block mb-2"
                style={{ fontSize: '0.68rem', letterSpacing: '0.05em' }}>
                Předat na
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

            <div className="mb-3">
              <label className="text-muted text-uppercase fw-semibold d-block mb-2"
                style={{ fontSize: '0.68rem', letterSpacing: '0.05em' }}>
                Poznámka pro nového vlastníka (volitelné)
              </label>
              <textarea
                className="form-control form-control-sm"
                rows={2}
                placeholder="Např. 'Jedu na dovolenou, převezmi prosím'"
                value={note}
                onChange={e => setNote(e.target.value)}
                style={{ resize: 'none', fontSize: '0.875rem' }}
              />
            </div>

            <div className="alert alert-info py-2 px-3 small mb-0">
              <i className="bi bi-bell me-1" />
              Nový vlastník bude upozorněn notifikací.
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
              Předat aktivitu
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
