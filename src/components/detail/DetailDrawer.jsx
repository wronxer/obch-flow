import { useState } from 'react';
import Badge from '../shared/Badge';
import TimelineTab from './TimelineTab';
import ChecklistTab from './ChecklistTab';
import ProduktTab from './ProduktTab';
import { SYSTEM_STATES, PRODUCT_TYPES, LEAD_SOURCES } from '../../data/constants';

const TABS = ['Detail', 'Produkt', 'Checklist', 'Časová osa'];

export default function DetailDrawer({ activity, onClose, onSjednat, onDuplikovat, onArchivovat, onUpdate, onAddRecord, onShowToast, currentRole }) {
  const [activeTab, setActiveTab] = useState(0);
  const isManager = currentRole === 'manager';
  const isOtherAdvisor = isManager && activity.advisor_id !== 'adv-001';

  return (
    <>
      {/* Backdrop */}
      <div
        className="offcanvas-backdrop fade show"
        style={{ zIndex: 1044 }}
        onClick={onClose}
      />

      {/* Offcanvas */}
      <div
        className="offcanvas offcanvas-end show detail-drawer"
        style={{ zIndex: 1045, visibility: 'visible' }}
        tabIndex="-1"
      >
        {/* Header */}
        <div className="offcanvas-header border-bottom pb-2">
          <div className="flex-grow-1 me-2">
            <h5 className="offcanvas-title fw-bold mb-1" style={{ fontSize: 15 }}>{activity.title}</h5>
            <Badge type="state" code={activity.system_state} />
          </div>
          <div className="d-flex gap-1 align-items-center flex-wrap">
            <button
              className="btn btn-sm btn-primary"
              onClick={onSjednat}
              disabled={isOtherAdvisor || activity.system_state === 'V_REALIZACI'}
              title={isOtherAdvisor ? 'Manažer nemůže editovat aktivity poradce' : ''}
            >
              Sjednat
            </button>
            <button
              className="btn btn-sm btn-outline-secondary"
              onClick={onDuplikovat}
            >
              Duplikovat
            </button>
            <button
              className="btn btn-sm btn-outline-danger"
              onClick={onArchivovat}
              disabled={isOtherAdvisor}
              title={isOtherAdvisor ? 'Manažer nemůže editovat aktivity poradce' : ''}
            >
              Archivovat
            </button>
            <button className="btn-close ms-1" onClick={onClose} />
          </div>
        </div>

        {/* Manager readonly notice */}
        {isOtherAdvisor && (
          <div className="alert alert-warning py-1 px-3 mb-0 rounded-0 small">
            <i className="bi bi-eye me-1"></i>
            Manažer nemůže editovat aktivity poradce — pouze prohlížení.
          </div>
        )}

        {/* Tabs */}
        <ul className="nav nav-tabs px-3 pt-2" style={{ fontSize: 13 }}>
          {TABS.map((tab, i) => (
            <li key={tab} className="nav-item">
              <button
                className={`nav-link py-1 px-2 ${activeTab === i ? 'active' : ''}`}
                onClick={() => setActiveTab(i)}
              >
                {tab}
              </button>
            </li>
          ))}
        </ul>

        {/* Body */}
        <div className="offcanvas-body pt-3">
          {activeTab === 0 && (
            <DetailTab activity={activity} onUpdate={onUpdate} disabled={isOtherAdvisor} />
          )}
          {activeTab === 1 && (
            <ProduktTab activity={activity} onUpdate={onUpdate} />
          )}
          {activeTab === 2 && (
            <ChecklistTab activity={activity} onUpdate={onUpdate} />
          )}
          {activeTab === 3 && (
            <TimelineTab activity={activity} onUpdate={onUpdate} onAddRecord={onAddRecord} onShowToast={onShowToast} />
          )}
        </div>
      </div>
    </>
  );
}

function DetailTab({ activity, onUpdate, disabled }) {
  return (
    <div>
      <div className="mb-3">
        <label className="form-label small fw-semibold">Název aktivity</label>
        <input
          type="text"
          className="form-control form-control-sm"
          value={activity.title}
          disabled={disabled}
          onChange={e => onUpdate({ title: e.target.value })}
        />
      </div>

      <div className="row g-2 mb-3">
        <div className="col-6">
          <label className="form-label small fw-semibold">Stav</label>
          <select
            className="form-select form-select-sm"
            value={activity.system_state}
            disabled={disabled}
            onChange={e => onUpdate({ system_state: e.target.value })}
          >
            {SYSTEM_STATES.map(s => (
              <option key={s.code} value={s.code}>{s.label}</option>
            ))}
          </select>
        </div>
        <div className="col-6">
          <label className="form-label small fw-semibold">Typ produktu</label>
          <select
            className="form-select form-select-sm"
            value={activity.product_type || ''}
            disabled={disabled}
            onChange={e => onUpdate({ product_type: e.target.value || null })}
          >
            <option value="">— nevybráno —</option>
            {PRODUCT_TYPES.map(p => (
              <option key={p.code} value={p.code}>{p.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="mb-3">
        <label className="form-label small fw-semibold">Zdroj leadu</label>
        <select
          className="form-select form-select-sm"
          value={activity.source || ''}
          disabled={disabled}
          onChange={e => onUpdate({ source: e.target.value })}
        >
          {LEAD_SOURCES.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="mb-3">
        <label className="form-label small fw-semibold">Klient</label>
        <input
          type="text"
          className="form-control form-control-sm"
          value={activity.client_name || ''}
          disabled={disabled}
          placeholder="Anonymní lead"
          onChange={e => onUpdate({ client_name: e.target.value || null })}
        />
        {activity.client_card_id && (
          <div className="mt-1">
            <a href="#" className="small text-primary" onClick={e => e.preventDefault()}>
              <i className="bi bi-person-badge me-1"></i>Karta klienta #{activity.client_card_id}
            </a>
          </div>
        )}
      </div>

      <div className="mb-3">
        <label className="form-label small fw-semibold">Poznámka</label>
        <textarea
          className="form-control form-control-sm"
          rows={3}
          value={activity.note || ''}
          disabled={disabled}
          onChange={e => onUpdate({ note: e.target.value })}
        />
      </div>

      <div className="text-muted" style={{ fontSize: 11 }}>
        <div>Vytvořeno: {activity.created_at?.slice(0, 10)}</div>
        <div>Aktualizováno: {activity.updated_at?.slice(0, 10)}</div>
        <div>Poradce: {activity.advisor_name}</div>
      </div>
    </div>
  );
}
