# PATCH: UI/UX Redesign — Obchodní nástěnka

## Prioritní problémy k opravě (v tomto pořadí)

---

## 1. OPRAV Drag & Drop (KRITICKÉ — nefunguje vůbec)

Pravděpodobná příčina: @dnd-kit potřebuje správně nastavený `DndContext`, `SortableContext`
a `useSortable` hook. Časté chyby jsou chybějící `id` prop na DraggableItem,
špatný `collisionDetection`, nebo missing `over` check v `onDragEnd`.

### Co opravit v `KanbanBoard.jsx` a `useKanban.js`:

```jsx
// KanbanBoard.jsx — správná struktura
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';

const sensors = useSensors(
  useSensor(PointerSensor, {
    activationConstraint: { distance: 8 }, // zabrání náhodnému drag při kliku
  })
);

function handleDragEnd(event) {
  const { active, over } = event;
  if (!over) return;                        // puštěno mimo droppable
  if (active.id === over.id) return;        // přetaženo zpět

  const sourceActivity = findActivityById(active.id);
  const targetColumnId = over.id;           // over.id = column code nebo card id

  // Zjisti cílový sloupec — over může být card nebo column
  const targetState = getTargetState(over.id, activities);

  // Pravidlo: zakázat přetažení do V_REALIZACI
  if (targetState === 'V_REALIZACI') {
    showToast('Do stavu "V realizaci" se aktivita dostává pouze sjednáním.', 'warning');
    return;
  }

  moveActivity(sourceActivity.id, targetState);
}

// DragOverlay — zobrazí "duch" kartičky při přetahování
const [activeId, setActiveId] = useState(null);

<DndContext
  sensors={sensors}
  collisionDetection={closestCorners}
  onDragStart={({ active }) => setActiveId(active.id)}
  onDragEnd={handleDragEnd}
  onDragCancel={() => setActiveId(null)}
>
  {/* sloupce */}
  <DragOverlay>
    {activeId ? <ObchodniKarta activity={findById(activeId)} isDragging /> : null}
  </DragOverlay>
</DndContext>
```

```jsx
// KanbanColumn.jsx — musí být DroppableColumn
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';

function KanbanColumn({ state, activities, ... }) {
  const { setNodeRef, isOver } = useDroppable({ id: state.code });

  return (
    <div
      ref={setNodeRef}
      className={`kanban-column ${isOver ? 'column-drag-over' : ''}`}
    >
      {/* záhlaví */}
      <SortableContext
        items={activities.map(a => a.id)}
        strategy={verticalListSortingStrategy}
      >
        {activities.map(a => <DraggableCard key={a.id} activity={a} />)}
      </SortableContext>
    </div>
  );
}
```

```jsx
// DraggableCard.jsx (obal pro ObchodniKarta)
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

function DraggableCard({ activity, onCardClick }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: activity.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    cursor: isDragging ? 'grabbing' : 'grab',
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <ObchodniKarta activity={activity} onCardClick={onCardClick} />
    </div>
  );
}
```

**CSS pro drag-over stav:**
```css
.column-drag-over {
  background-color: rgba(13, 110, 253, 0.05);
  border: 2px dashed #0d6efd;
  border-radius: 8px;
}
```

---

## 2. NAHRAĎ Drawer → Modal pro detail aktivity

Drawer (offcanvas z pravé strany) je pro takto komplexní obsah nevhodný —
je úzký, nepohodlný na čtení, špatný na tabletu. Nahraď ho **velkým Bootstrap modalem**.

### Nová struktura `ActivityDetailModal.jsx`:

```jsx
// Smaž DetailDrawer.jsx, vytvoř ActivityDetailModal.jsx

// Modal: xl size na desktopu, fullscreen na mobilu
<div className="modal-dialog modal-xl modal-dialog-scrollable modal-fullscreen-lg-down">
  <div className="modal-content">

    {/* ZÁHLAVÍ — 2 sloupce */}
    <div className="modal-header border-0 pb-0">
      <div className="d-flex flex-column flex-grow-1">
        {/* Název (editovatelný inline) */}
        <h5 className="modal-title fw-bold mb-1">{activity.title}</h5>
        {/* Metainfo řádek */}
        <div className="d-flex align-items-center gap-2 text-muted small">
          <StateBadge state={activity.system_state} />
          <span>·</span>
          <SourceBadge source={activity.source} />
          {activity.product_type && <>
            <span>·</span>
            <ProductTypeBadge type={activity.product_type} />
          </>}
          <span>·</span>
          <span>Upraveno {formatRelativeDate(activity.updated_at)}</span>
        </div>
      </div>
      {/* Akční tlačítka vpravo */}
      <div className="d-flex gap-2 ms-3">
        <button className="btn btn-primary btn-sm">
          <i className="bi bi-arrow-right-circle me-1" /> Sjednat
        </button>
        <div className="dropdown">
          <button className="btn btn-outline-secondary btn-sm" data-bs-toggle="dropdown">
            <i className="bi bi-three-dots" />
          </button>
          <ul className="dropdown-menu dropdown-menu-end">
            <li><button className="dropdown-item">
              <i className="bi bi-copy me-2" />Duplikovat
            </button></li>
            <li><button className="dropdown-item text-danger">
              <i className="bi bi-archive me-2" />Archivovat
            </button></li>
          </ul>
        </div>
        <button className="btn-close" data-bs-dismiss="modal" />
      </div>
    </div>

    {/* TĚLO — 2 sloupce vedle sebe */}
    <div className="modal-body pt-2">
      <div className="row g-4">

        {/* Levý sloupec (col-8) — záložky */}
        <div className="col-lg-8">
          <ul className="nav nav-tabs mb-3">
            <li className="nav-item">
              <button className={`nav-link ${activeTab==='detail' ? 'active' : ''}`}
                onClick={() => setActiveTab('detail')}>Detail</button>
            </li>
            <li className="nav-item">
              <button className={`nav-link ${activeTab==='produkt' ? 'active' : ''}`}
                onClick={() => setActiveTab('produkt')}>Produkt</button>
            </li>
            <li className="nav-item">
              <button className={`nav-link ${activeTab==='checklist' ? 'active' : ''}`}
                onClick={() => setActiveTab('checklist')}>
                Checklist
                <span className="badge bg-secondary ms-1">
                  {activity.checklist_progress.done}/{activity.checklist_progress.total}
                </span>
              </button>
            </li>
            <li className="nav-item">
              <button className={`nav-link ${activeTab==='timeline' ? 'active' : ''}`}
                onClick={() => setActiveTab('timeline')}>Časová osa</button>
            </li>
          </ul>
          {/* obsah záložek */}
          <TabContent activeTab={activeTab} activity={activity} />
        </div>

        {/* Pravý sloupec (col-4) — vždy viditelný sidebar */}
        <div className="col-lg-4">
          <ActivitySidebar activity={activity} />
        </div>

      </div>
    </div>

  </div>
</div>
```

### `ActivitySidebar.jsx` — pravý sloupec (vždy viditelný, bez záložek):

```jsx
function ActivitySidebar({ activity }) {
  return (
    <div className="d-flex flex-column gap-3">

      {/* Klient */}
      <div>
        <label className="text-muted small text-uppercase fw-semibold mb-1">Klient</label>
        {activity.client_name
          ? <div className="d-flex align-items-center gap-2">
              <i className="bi bi-person-circle text-primary" />
              <a href="#" className="text-decoration-none">{activity.client_name}</a>
            </div>
          : <span className="text-muted fst-italic">Nepřiřazen</span>
        }
      </div>

      {/* Poradce */}
      <div>
        <label className="text-muted small text-uppercase fw-semibold mb-1">Poradce</label>
        <div className="d-flex align-items-center gap-2">
          <Avatar advisor={activity.advisor} size="sm" />
          <span>{activity.advisor_name}</span>
        </div>
      </div>

      {/* Zdroj leadu */}
      <div>
        <label className="text-muted small text-uppercase fw-semibold mb-1">Zdroj</label>
        <SourceBadge source={activity.source} />
      </div>

      {/* Nejbližší aktivita */}
      {nextRecord && (
        <div>
          <label className="text-muted small text-uppercase fw-semibold mb-1">
            Nejbližší aktivita
          </label>
          <div className="d-flex align-items-center gap-2">
            <i className={`bi ${RECORD_TYPES[nextRecord.type].icon} text-${RECORD_TYPES[nextRecord.type].color}`} />
            <span className="small">{nextRecord.title}</span>
            <span className="text-muted small">{formatDate(nextRecord.date)}</span>
          </div>
        </div>
      )}

      {/* LegalFlow vazby (pokud V_REALIZACI) */}
      {activity.has_lf && (
        <div>
          <label className="text-muted small text-uppercase fw-semibold mb-1">
            LegalFlow <span className="badge bg-success ms-1">{activity.lf_count}</span>
          </label>
          <div className="d-flex align-items-center gap-2">
            <i className="bi bi-check-circle-fill text-success" />
            <span className="small">{activity.lf_substate_label ?? 'Sjednáno'}</span>
          </div>
        </div>
      )}

      {/* Metadata */}
      <div className="border-top pt-3 mt-1">
        <div className="text-muted small">
          <div>Vytvořeno: {formatDate(activity.created_at)}</div>
          <div>Upraveno: {formatRelativeDate(activity.updated_at)}</div>
        </div>
      </div>

    </div>
  );
}
```

---

## 3. PŘIDEJ Hover preview na kartičce kanbanu

Při najetí myší na kartičku se zobrazí **Bootstrap Popover** s náhledem detailu.
Klik na kartičku otevře plný detail (ActivityDetailModal).

### Implementace v `ObchodniKarta.jsx`:

```jsx
// Přidej hover state
const [showPreview, setShowPreview] = useState(false);
const [hoverTimer, setHoverTimer] = useState(null);

const handleMouseEnter = () => {
  // Zpoždění 400ms aby se preview nezobrazovalo při rychlém přejíždění
  const timer = setTimeout(() => setShowPreview(true), 400);
  setHoverTimer(timer);
};

const handleMouseLeave = () => {
  clearTimeout(hoverTimer);
  setShowPreview(false);
};

// Render
return (
  <div
    className="activity-card card mb-2 shadow-sm position-relative"
    onMouseEnter={handleMouseEnter}
    onMouseLeave={handleMouseLeave}
    onClick={() => onCardClick(activity)}
    style={{ cursor: 'pointer' }}
  >
    {/* ... obsah kartičky ... */}

    {/* Hover preview */}
    {showPreview && !isDragging && (
      <ActivityHoverPreview activity={activity} />
    )}
  </div>
);
```

### `ActivityHoverPreview.jsx` — overlay komponenta:

```jsx
function ActivityHoverPreview({ activity }) {
  const nextRecord = getNextRecord(activity);
  const lastRecord = getLastRecord(activity);

  return (
    <div
      className="activity-hover-preview card shadow-lg border-0"
      style={{
        position: 'absolute',
        left: 'calc(100% + 8px)',
        top: 0,
        width: '280px',
        zIndex: 1050,
        pointerEvents: 'none',  // nekliká se, jen se zobrazuje
      }}
    >
      <div className="card-body p-3">
        {/* Název + stav */}
        <div className="d-flex justify-content-between align-items-start mb-2">
          <h6 className="mb-0 fw-bold">{activity.title}</h6>
          <StateBadge state={activity.system_state} small />
        </div>

        {/* Klient */}
        {activity.client_name && (
          <div className="d-flex align-items-center gap-1 text-muted small mb-2">
            <i className="bi bi-person" />
            {activity.client_name}
          </div>
        )}

        {/* Produkt */}
        {activity.product_type && (
          <div className="mb-2">
            <ProductTypeBadge type={activity.product_type} />
          </div>
        )}

        {/* Checklist progress */}
        <div className="mb-2">
          <div className="d-flex justify-content-between small text-muted mb-1">
            <span>Checklist</span>
            <span>{activity.checklist_progress.done}/{activity.checklist_progress.total}</span>
          </div>
          <div className="progress" style={{ height: '4px' }}>
            <div
              className={`progress-bar bg-${getChecklistColor(activity.checklist_progress)}`}
              style={{
                width: `${(activity.checklist_progress.done / activity.checklist_progress.total) * 100}%`
              }}
            />
          </div>
        </div>

        {/* Nejbližší záznam */}
        {nextRecord && (
          <div className="d-flex align-items-center gap-2 small border-top pt-2">
            <i className={`bi ${RECORD_TYPES[nextRecord.type].icon} text-${RECORD_TYPES[nextRecord.type].color}`} />
            <span className="text-truncate">{nextRecord.title}</span>
            <span className="text-muted ms-auto text-nowrap">{formatDate(nextRecord.date)}</span>
          </div>
        )}

        {/* Poslední aktivita */}
        {!nextRecord && lastRecord && (
          <div className="text-muted small border-top pt-2">
            Naposledy: {formatRelativeDate(lastRecord.created_at)}
          </div>
        )}

        {/* Hint */}
        <div className="text-muted small mt-2 text-center fst-italic">
          Klikni pro otevření detailu
        </div>
      </div>
    </div>
  );
}
```

**Důležité:** Pokud je kartička v posledním sloupci (nebo blízko pravého okraje), preview se zobrazí vlevo:
```jsx
// Detekce pozice — přidej do ActivityHoverPreview
const isLastColumn = columnIndex >= totalColumns - 1;
const previewStyle = {
  left: isLastColumn ? 'auto' : 'calc(100% + 8px)',
  right: isLastColumn ? 'calc(100% + 8px)' : 'auto',
};
```

---

## 4. VYLEPŠI vizuál kanbanu

### Kartička `ObchodniKarta.jsx`:

```jsx
<div className={`activity-card card mb-2 border-0 shadow-sm ${
  activity.system_state === 'V_REALIZACI' ? 'border-start border-success border-3' : ''
} ${isOverdue ? 'border-start border-danger border-3' : ''}`}
  style={{ borderRadius: '8px', transition: 'box-shadow 0.15s ease' }}
>
  <div className="card-body p-3">

    {/* Řádek 1: Název + product badge */}
    <div className="d-flex justify-content-between align-items-start mb-1">
      <span className="fw-semibold text-dark lh-sm" style={{ fontSize: '0.875rem' }}>
        {activity.title}
      </span>
      {activity.product_type && <ProductTypeBadge type={activity.product_type} />}
    </div>

    {/* Řádek 2: Klient (pokud existuje) */}
    {activity.client_name && (
      <div className="text-muted d-flex align-items-center gap-1 mb-2" style={{ fontSize: '0.8rem' }}>
        <i className="bi bi-person" style={{ fontSize: '0.75rem' }} />
        {activity.client_name}
      </div>
    )}

    {/* Řádek 3: LF substate (jen V_REALIZACI) */}
    {activity.lf_substate_label && (
      <div className="text-success d-flex align-items-center gap-1 mb-2" style={{ fontSize: '0.8rem' }}>
        <i className="bi bi-check-circle-fill" />
        {activity.lf_substate_label}
      </div>
    )}

    {/* Řádek 4: Nejbližší aktivita */}
    {nextRecord && (
      <div className="text-muted d-flex align-items-center gap-1 mb-2" style={{ fontSize: '0.78rem' }}>
        <i className={`bi ${RECORD_TYPES[nextRecord.type].icon} text-${RECORD_TYPES[nextRecord.type].color}`} />
        {nextRecord.title} · {formatDate(nextRecord.date)}
      </div>
    )}

    {/* Spodní řádek: source ikona + checklist + avatar */}
    <div className="d-flex justify-content-between align-items-center mt-2">
      <div className="d-flex align-items-center gap-2">
        <SourceIcon source={activity.source} />
        <ChecklistBadge progress={activity.checklist_progress} />
        {activity.has_lf && (
          <span className="badge bg-success-subtle text-success border border-success-subtle" style={{ fontSize: '0.7rem' }}>
            <i className="bi bi-check-circle me-1" />Sjednáno
          </span>
        )}
      </div>
      <Avatar advisor={{ id: activity.advisor_id, name: activity.advisor_name }} size="sm" />
    </div>

    {/* Warning bez aktivity */}
    {isOverdue && (
      <div className="mt-2">
        <span className="badge bg-warning-subtle text-warning border border-warning-subtle" style={{ fontSize: '0.7rem' }}>
          ⚠ bez aktivity 14+ dní
        </span>
      </div>
    )}

  </div>
</div>
```

### Záhlaví sloupce `KanbanColumn.jsx`:

```jsx
<div className="kanban-column-header d-flex justify-content-between align-items-center px-1 pb-2 mb-2">
  <div className="d-flex align-items-center gap-2">
    <span className={`badge rounded-pill bg-${state.color} bg-opacity-15 text-${state.color} border border-${state.color} border-opacity-25`}
      style={{ fontSize: '0.75rem', padding: '4px 10px' }}>
      {columnLabel}
    </span>
    <span className="text-muted fw-semibold" style={{ fontSize: '0.8rem' }}>
      {activities.length}
    </span>
  </div>
  <button
    className="btn btn-sm btn-ghost p-1 text-muted"
    onClick={onAddActivity}
    title="Nová aktivita"
  >
    <i className="bi bi-plus-lg" />
  </button>
</div>
```

---

## 5. VYLEPŠI celkový layout a sidebar

### Sidebar `Sidebar.jsx`:

```jsx
// Nahraď stávající dark sidebar čistějším designem
<div
  className="sidebar d-flex flex-column"
  style={{
    width: '220px',
    minHeight: '100vh',
    backgroundColor: '#1e293b',   // slate-800, moderní tmavá
    color: '#e2e8f0',
    padding: '0',
    position: 'fixed',
    left: 0, top: 0, bottom: 0,
  }}
>
  {/* Logo */}
  <div className="px-4 py-4 border-bottom border-white border-opacity-10">
    <div className="fw-bold text-white fs-5">BeTy <span className="text-primary">2</span></div>
    <div className="text-white-50 small">Broker Trust</div>
  </div>

  {/* Navigace */}
  <nav className="flex-grow-1 px-2 py-3">
    {NAV_ITEMS.map(item => (
      <button
        key={item.id}
        className={`sidebar-nav-item w-100 text-start d-flex align-items-center gap-3 px-3 py-2 rounded mb-1 border-0
          ${currentView === item.id
            ? 'bg-primary text-white'
            : 'text-white-50 hover-bg'
          }`}
        style={{ fontSize: '0.875rem', transition: 'all 0.15s' }}
        onClick={() => onNavigate(item.id)}
      >
        <i className={`bi ${item.icon}`} style={{ fontSize: '1rem' }} />
        {item.label}
        {item.id === 'placeholder' && (
          <span className="badge bg-secondary ms-auto" style={{ fontSize: '0.65rem' }}>brzy</span>
        )}
      </button>
    ))}
  </nav>

  {/* User + role switcher */}
  <div className="px-3 py-3 border-top border-white border-opacity-10">
    <div className="d-flex align-items-center gap-2 mb-2">
      <Avatar advisor={currentUser} size="sm" />
      <div>
        <div className="text-white small fw-semibold">{currentUser.name}</div>
        <div className="text-white-50" style={{ fontSize: '0.72rem' }}>{currentRole === 'manager' ? 'Manažer' : 'Poradce'}</div>
      </div>
    </div>
    <button
      className="btn btn-outline-secondary btn-sm w-100"
      style={{ fontSize: '0.75rem', borderColor: 'rgba(255,255,255,0.2)', color: '#94a3b8' }}
      onClick={onToggleRole}
    >
      <i className="bi bi-arrow-left-right me-1" />
      Přepnout roli
    </button>
  </div>
</div>
```

### CSS pro sidebar hover:
```css
.sidebar-nav-item:hover:not(.bg-primary) {
  background-color: rgba(255, 255, 255, 0.08) !important;
  color: white !important;
}
```

---

## 6. VYLEPŠI TopBar

```jsx
<div
  className="topbar d-flex align-items-center justify-content-between px-4 py-3 border-bottom bg-white"
  style={{ position: 'sticky', top: 0, zIndex: 100 }}
>
  {/* Levá část: název + přepínač Moje/Tým */}
  <div className="d-flex align-items-center gap-3">
    <h4 className="mb-0 fw-bold text-dark">Obchodní nástěnka</h4>
    {currentRole === 'manager' && (
      <div className="btn-group btn-group-sm" role="group">
        <button
          className={`btn ${viewMode === 'mine' ? 'btn-primary' : 'btn-outline-secondary'}`}
          onClick={() => setViewMode('mine')}
        >
          Moje
        </button>
        <button
          className={`btn ${viewMode === 'team' ? 'btn-primary' : 'btn-outline-secondary'}`}
          onClick={() => setViewMode('team')}
        >
          Můj tým
        </button>
      </div>
    )}
  </div>

  {/* Pravá část: filtry + akce */}
  <div className="d-flex align-items-center gap-2">
    {/* Filter chips */}
    <select className="form-select form-select-sm" style={{ width: 'auto' }}>
      <option value="">Všechny produkty</option>
      {PRODUCT_TYPES.map(p => <option key={p.code} value={p.code}>{p.label}</option>)}
    </select>
    <select className="form-select form-select-sm" style={{ width: 'auto' }}>
      <option value="">Všechny zdroje</option>
      {LEAD_SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
    </select>
    {currentRole === 'manager' && (
      <button className="btn btn-sm btn-outline-secondary" onClick={onManageColumns}>
        <i className="bi bi-gear" />
      </button>
    )}
    <button className="btn btn-sm btn-primary" onClick={onNewActivity}>
      <i className="bi bi-plus-lg me-1" />Nová aktivita
    </button>
  </div>
</div>
```

---

## 7. CSS — přidej do `index.css`

```css
/* === Kanban layout === */
.kanban-container {
  display: flex;
  gap: 16px;
  padding: 20px;
  overflow-x: auto;
  align-items: flex-start;
  min-height: calc(100vh - 70px);
}

.kanban-column {
  flex: 0 0 260px;
  min-width: 260px;
  background-color: #f8fafc;
  border-radius: 10px;
  padding: 12px;
  border: 1px solid #e2e8f0;
  transition: background-color 0.15s, border-color 0.15s;
}

/* === Kartičky === */
.activity-card {
  cursor: pointer;
  transition: box-shadow 0.15s ease, transform 0.1s ease;
  border-radius: 8px !important;
}

.activity-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12) !important;
  transform: translateY(-1px);
}

/* === Hover preview === */
.activity-hover-preview {
  animation: fadeIn 0.15s ease;
  border-radius: 10px !important;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateX(-4px); }
  to   { opacity: 1; transform: translateX(0); }
}

/* === Modal detail === */
.modal-xl {
  max-width: 1100px;
}

/* === Sidebar === */
.sidebar {
  flex-shrink: 0;
}

.main-content {
  margin-left: 220px;
  flex: 1;
  overflow-x: hidden;
}

/* === LegalFlow blok === */
.legalflow-block {
  flex: 0 0 200px;
  min-width: 200px;
  opacity: 0.5;
  border: 2px dashed #dee2e6;
  border-radius: 10px;
  padding: 12px;
  pointer-events: none;
}

/* === Mobile === */
@media (max-width: 768px) {
  .main-content { margin-left: 0; }
  .kanban-column { flex: 0 0 85vw; scroll-snap-align: start; }
  .kanban-container { scroll-snap-type: x mandatory; }
  .activity-hover-preview { display: none !important; }
}
```

---

## Shrnutí změn pro TASKS.md

Přidej na konec TASKS.md tyto úkoly:

```markdown
- [ ] T-32 Oprav drag & drop — DndContext, DroppableColumn, DraggableCard, DragOverlay, PointerSensor s distance:8
- [ ] T-33 Nahraď DetailDrawer za ActivityDetailModal (modal-xl, dvousloupcový layout s ActivitySidebar)
- [ ] T-34 Přidej ActivityHoverPreview na ObchodniKarta (hover 400ms delay, zobrazení vlevo pokud poslední sloupec)
- [ ] T-35 Redesign ObchodniKarta — nová struktura řádků, border-start pro V_REALIZACI a prošlé TASKy
- [ ] T-36 Redesign KanbanColumn — nové záhlaví, drag-over stav
- [ ] T-37 Redesign Sidebar — slate-800, hover efekty, user sekce s role switcher
- [ ] T-38 Redesign TopBar — sticky, filtry jako select, správné zarovnání
- [ ] T-39 Přidej CSS do index.css — kanban layout, animace, mobile scroll-snap
- [ ] T-40 Otestuj: drag & drop mezi všemi sloupci, hover preview, modal otevírání/zavírání, mobile layout
```

---

## Poznámky

- Hover preview NEZOBRAZUJ na mobile (CSS `display: none` pod 768px)
- DragOverlay zobrazuje "duch" kartičky — použij mírně průhlednou verzi ObchodniKarta
- Modal-xl je 1100px — na menších obrazovkách (< 992px) přejde do fullscreen automaticky via `modal-fullscreen-lg-down`
- Hover preview má `pointer-events: none` — nezabraňuje kliknutí na kartičku
- Delay 400ms na hover preview zabraňuje blikání při rychlém přejíždění myší přes kanban
