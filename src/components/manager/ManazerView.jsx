import KanbanBoard from '../kanban/KanbanBoard';
import { SYSTEM_STATES, ADVISORS } from '../../data/constants';

export default function ManazerView(props) {
  const { activities } = props;

  // Aggregate counts per state per advisor
  function getAdvisorCounts(stateCode) {
    return ADVISORS.map(a => ({
      ...a,
      count: activities.filter(act => act.system_state === stateCode && act.advisor_id === a.id).length,
    })).filter(a => a.count > 0);
  }

  return (
    <div>
      {/* Aggregated header */}
      <div className="d-flex gap-2 mb-3 flex-wrap">
        {SYSTEM_STATES.map(state => {
          const total = activities.filter(a => a.system_state === state.code).length;
          const byAdvisor = getAdvisorCounts(state.code);
          return (
            <div key={state.code} className="card border-0 shadow-sm px-3 py-2 text-center" style={{ minWidth: 120 }}>
              <div className="fw-semibold" style={{ fontSize: 12 }}>{state.label}</div>
              <div className="fs-5 fw-bold">{total}</div>
              {byAdvisor.length > 0 && (
                <div style={{ fontSize: 10 }} className="text-muted">
                  {byAdvisor.map(a => `${a.initials}:${a.count}`).join(' ')}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <KanbanBoard {...props} showAvatars={true} />
    </div>
  );
}
