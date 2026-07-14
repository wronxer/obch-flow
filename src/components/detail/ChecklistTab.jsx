import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
  useDroppable,
} from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  arrayMove,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { SYSTEM_STATES, CHECKLIST_TEMPLATE_SOURCES, getCustomChecklistTemplate, saveCustomChecklistTemplate, getChecklistBySource } from '../../data/constants';
import { formatRelativeDate } from '../../utils/format';
import FollowupConditionsDialog from '../dialogs/FollowupConditionsDialog';

const STATE_COLORS = Object.fromEntries(SYSTEM_STATES.map(s => [s.code, s.accent]));
const STATE_ORDER = SYSTEM_STATES.map(s => s.code);

function getDefaultCollapsed(checklist, currentState) {
  const currentIdx = STATE_ORDER.indexOf(currentState);
  const collapsed = new Set();
  checklist.forEach(section => {
    const sectionIdx = STATE_ORDER.indexOf(section.phase);
    if (sectionIdx < currentIdx) {
      const allItems = [...(section.items || []), ...(section.custom_items || [])];
      if (allItems.length > 0 && allItems.every(i => i.checked)) {
        collapsed.add(section.phase);
      }
    }
  });
  return collapsed;
}

function getChecklistProgress(activity) {
  if (!activity.checklist) return { done: 0, total: 0 };
  let done = 0, total = 0;
  activity.checklist.forEach(section => {
    [...section.items, ...section.custom_items].forEach(item => {
      if (item.excluded) return;
      total++;
      if (item.checked) done++;
    });
  });
  return { done, total };
}

function getChecklistColor(progress) {
  if (progress.total === 0) return 'secondary';
  const ratio = progress.done / progress.total;
  if (ratio === 1) return 'success';
  if (ratio >= 0.5) return 'warning';
  return 'secondary';
}

function formatDate(isoStr) {
  if (!isoStr) return null;
  const [y, m, d] = isoStr.slice(0, 10).split('-');
  return `${d}. ${m}. ${y}`;
}

function ChecklistItemRow({ item, onToggle, onExclude, onDelete, isReadOnly, canDelete, dragHandleProps }) {
  return (
    <div
      className="d-flex align-items-start gap-2 py-2"
      style={{ borderBottom: '1px solid #f1f3f5', opacity: item.excluded ? 0.8 : 1 }}
    >
      {/* Checkbox / stavová ikona */}
      <button
        className="btn p-0 border-0 flex-shrink-0 mt-1"
        style={{ width: 18, height: 18, background: 'none' }}
        disabled={(isReadOnly && !item.is_custom) || item.excluded}
        onClick={() => !item.excluded && onToggle()}
        title={item.excluded ? 'Vyřazeno' : item.checked ? 'Splněno — klikem odznačit' : 'Označit jako splněno'}
      >
        {item.excluded ? (
          <span style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            width: 18, height: 18, borderRadius: 4,
            background: '#fef2f2', border: '1.5px solid #dc3545', color: '#dc3545',
          }}>
            <i className="bi bi-x" style={{ fontSize: '0.85rem' }} />
          </span>
        ) : item.checked ? (
          <span style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            width: 18, height: 18, borderRadius: 4,
            background: '#f0fdf4', border: '1.5px solid #16a34a', color: '#16a34a',
          }}>
            <i className="bi bi-check" style={{ fontSize: '0.85rem' }} />
          </span>
        ) : (
          <span style={{
            display: 'block', width: 18, height: 18, borderRadius: 4,
            border: '1.5px solid #ced4da',
          }} />
        )}
      </button>

      <div className="flex-grow-1">
        <span className="small" style={{
          textDecoration: (item.checked || item.excluded) ? 'line-through' : 'none',
          color: item.excluded ? '#dc3545' : item.checked ? '#6c757d' : 'inherit',
        }}>
          {item.text}
          {item.sys && (
            <span className="badge bg-secondary bg-opacity-25 text-secondary ms-1"
              style={{ fontSize: '0.65rem', fontFamily: 'monospace' }}>
              {item.sys}
            </span>
          )}
          {item.is_custom && (
            <span className="badge bg-info bg-opacity-25 text-info ms-1"
              style={{ fontSize: '0.65rem' }}>
              vlastní
            </span>
          )}
        </span>

        {item.excluded && item.excluded_at && (
          <div className="text-danger mt-1" style={{ fontSize: '0.72rem' }}>
            <i className="bi bi-x-circle me-1" />
            Vyřadil/a <strong>{item.excluded_by_name || 'Systém'}</strong>{' · '}{formatRelativeDate(item.excluded_at)}
          </div>
        )}
        {!item.excluded && item.checked_at && (
          <div className="text-success mt-1" style={{ fontSize: '0.72rem' }}>
            <i className="bi bi-check-circle me-1" />
            Splnil/a <strong>{item.checked_by_name || 'Systém'}</strong>{' · '}{formatRelativeDate(item.checked_at)}
          </div>
        )}
      </div>

      {dragHandleProps && (
        <span
          className="text-muted flex-shrink-0"
          style={{ cursor: 'grab', fontSize: 15, lineHeight: 1, paddingTop: 2, touchAction: 'none' }}
          title="Přetáhnout"
          {...dragHandleProps}
        >
          <i className="bi bi-grip-vertical" />
        </span>
      )}

      {/* Vyřadit / vrátit tlačítko */}
      {!isReadOnly && onExclude && (
        <button
          className={`btn btn-sm p-0 border-0 flex-shrink-0 mt-1 ${item.excluded ? 'text-secondary' : 'text-danger'}`}
          style={{ width: 20, height: 20, opacity: 0.55, fontSize: '0.8rem', lineHeight: 1 }}
          onClick={onExclude}
          title={item.excluded ? 'Vrátit zpět' : 'Označit jako cíleně neprovedený'}
        >
          <i className={`bi ${item.excluded ? 'bi-arrow-counterclockwise' : 'bi-x-lg'}`} />
        </button>
      )}

      {canDelete && !isReadOnly && !onExclude && (
        <button
          className="btn btn-link p-0 text-muted flex-shrink-0"
          style={{ fontSize: 13, lineHeight: 1, opacity: 0.5 }}
          title="Odebrat krok"
          onClick={onDelete}
        >
          <i className="bi bi-x" />
        </button>
      )}
    </div>
  );
}

function SortableChecklistItem({ item, sectionPhase, ...rest }) { // rest includes onExclude, onToggle, etc.
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
    data: { type: 'item', phase: sectionPhase },
  });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.35 : 1,
      }}
    >
      <ChecklistItemRow
        item={item}
        dragHandleProps={{ ...attributes, ...listeners }}
        {...rest}
      />
    </div>
  );
}

function DroppableSection({ phase, children }) {
  const { setNodeRef, isOver } = useDroppable({
    id: `droppable-${phase}`,
    data: { type: 'section', phase },
  });
  return (
    <div
      ref={setNodeRef}
      style={{
        minHeight: 16,
        borderRadius: 4,
        background: isOver ? '#e8f4fd' : 'transparent',
        transition: 'background 0.1s',
      }}
    >
      {children}
    </div>
  );
}

function LoadTemplatePanel({ currentSource, productType, subcategoryId, onLoad, onClose }) {
  const [selected, setSelected] = useState(currentSource || 'BT_GLOBAL');
  const sources = Object.values(CHECKLIST_TEMPLATE_SOURCES);
  const customStored = getCustomChecklistTemplate();

  return (
    <div className="border rounded p-3 mb-3" style={{ background: '#f8f9fa' }}>
      <div className="d-flex align-items-center justify-content-between mb-2">
        <span className="fw-semibold small">Načíst šablonu checklistu</span>
        <button className="btn btn-link btn-sm p-0 text-muted" onClick={onClose}>
          <i className="bi bi-x" />
        </button>
      </div>
      <div className="d-flex flex-column gap-2 mb-3">
        {sources.map(src => {
          const isCustomEmpty = src.id === 'CUSTOM' && !customStored;
          const editedBy = src.id === 'CUSTOM' && customStored ? customStored.savedByName : src.editedByName;
          const editedAt = src.id === 'CUSTOM' && customStored ? formatDate(customStored.savedAt) : formatDate(src.editedAt);
          return (
            <label
              key={src.id}
              className="d-flex align-items-start gap-2 p-2 rounded"
              style={{
                border: `1px solid ${selected === src.id ? '#0d6efd' : '#dee2e6'}`,
                background: selected === src.id ? '#f0f6ff' : '#fff',
                cursor: isCustomEmpty ? 'not-allowed' : 'pointer',
                opacity: isCustomEmpty ? 0.5 : 1,
              }}
            >
              <input
                type="radio"
                name="tpl-source"
                value={src.id}
                checked={selected === src.id}
                disabled={isCustomEmpty}
                onChange={() => setSelected(src.id)}
                className="mt-1 flex-shrink-0"
              />
              <div>
                <div className="fw-semibold" style={{ fontSize: 13 }}>{src.name}</div>
                <div className="text-muted" style={{ fontSize: 11 }}>
                  {isCustomEmpty
                    ? 'Dosud neuložená'
                    : <>Upravil: <strong>{editedBy}</strong>{editedAt ? ` · ${editedAt}` : ''}</>
                  }
                </div>
              </div>
            </label>
          );
        })}
      </div>
      <div className="alert alert-warning py-1 px-2 small mb-2">
        <i className="bi bi-exclamation-triangle me-1" />
        Načtením šablony se nahradí stávající checklist. Zaškrtnuté kroky se resetují.
      </div>
      <div className="d-flex gap-2">
        <button
          className="btn btn-sm btn-primary"
          onClick={() => onLoad(selected, productType, subcategoryId)}
        >
          Načíst šablonu
        </button>
        <button className="btn btn-sm btn-outline-secondary" onClick={onClose}>
          Zrušit
        </button>
      </div>
    </div>
  );
}

export default function ChecklistTab({ activity, onToggleChecklistItem, onExcludeChecklistItem, onAddCustomChecklistItem, onUpdateChecklist, onGenerateFollowupTasks, getEffectiveColor }) {
  const checklist = activity.checklist || [];
  const progress = getChecklistProgress(activity);
  const [newItemText, setNewItemText] = useState('');
  const [addingToPhase, setAddingToPhase] = useState(null);
  const [showLoadPanel, setShowLoadPanel] = useState(false);
  const [showSaveConfirm, setShowSaveConfirm] = useState(false);
  const [showFollowup, setShowFollowup] = useState(false);
  const [collapsedPhases, setCollapsedPhases] = useState(() =>
    getDefaultCollapsed(activity.checklist || [], activity.system_state)
  );
  const [activeId, setActiveId] = useState(null);

  const isReadOnly = activity.system_state === 'V_REALIZACI';
  const canReorder = !isReadOnly && !!onUpdateChecklist;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } })
  );

  function togglePhase(phase) {
    setCollapsedPhases(prev => {
      const next = new Set(prev);
      if (next.has(phase)) next.delete(phase); else next.add(phase);
      return next;
    });
  }

  const currentSource = activity.checklist_source || 'BT_GLOBAL';
  const sourceMeta = CHECKLIST_TEMPLATE_SOURCES[currentSource] || CHECKLIST_TEMPLATE_SOURCES.BT_GLOBAL;
  const customStored = getCustomChecklistTemplate();

  const hasCustomItems = checklist.some(s => s.custom_items?.length > 0);
  const hasDeletedItems = checklist.some(s => s.items?.some(i => i._deleted));
  const isModified = hasCustomItems || hasDeletedItems;

  function saveCustomItem(phase) {
    if (!newItemText.trim()) return;
    onAddCustomChecklistItem(activity.id, phase, newItemText.trim());
    setNewItemText('');
    setAddingToPhase(null);
  }

  function handleDeleteItem(sectionPhase, itemId) {
    if (!onUpdateChecklist) return;
    const updated = checklist.map(section => {
      if (section.phase !== sectionPhase) return section;
      return {
        ...section,
        items: section.items.filter(i => i.id !== itemId),
        custom_items: section.custom_items.filter(i => i.id !== itemId),
      };
    });
    onUpdateChecklist(updated);
  }

  function handleLoadTemplate(source, productType, subcategoryId) {
    if (!onUpdateChecklist) return;
    const template = getChecklistBySource(source, productType, subcategoryId);
    const newChecklist = template.map(section => ({
      phase: section.phase,
      label: section.label,
      items: section.items.map(item => ({
        ...item,
        checked: false,
        checked_by_id: null,
        checked_by_name: null,
        checked_at: null,
        is_custom: false,
      })),
      custom_items: [],
    }));
    onUpdateChecklist(newChecklist, source);
    setShowLoadPanel(false);
  }

  function handleSaveAsCustom() {
    const templateToSave = checklist.map(section => ({
      phase: section.phase,
      label: section.label,
      items: [
        ...section.items.filter(i => !i.excluded).map(item => ({ id: item.id, text: item.text, sys: item.sys || null })),
        ...section.custom_items.filter(i => !i.excluded).map(item => ({ id: item.id, text: item.text, sys: null })),
      ],
    }));
    saveCustomChecklistTemplate(templateToSave, 'Petra Svobodová');
    setShowSaveConfirm(false);
    if (onUpdateChecklist) onUpdateChecklist(checklist, 'CUSTOM');
  }

  function findActiveItem() {
    if (!activeId) return null;
    for (const section of checklist) {
      const item = [...section.items, ...section.custom_items].find(i => i.id === activeId);
      if (item) return item;
    }
    return null;
  }

  function handleDragStart({ active }) {
    setActiveId(active.id);
  }

  function handleDragEnd({ active, over }) {
    setActiveId(null);
    if (!over || active.id === over.id) return;

    const sourcePhase = active.data.current?.phase;
    const destPhase = over.data.current?.phase;
    const isDestItem = over.data.current?.type === 'item';

    if (!sourcePhase || !destPhase) return;

    const sourceSection = checklist.find(s => s.phase === sourcePhase);
    const destSection = checklist.find(s => s.phase === destPhase);
    if (!sourceSection || !destSection) return;

    const activeItem = [...sourceSection.items, ...sourceSection.custom_items].find(i => i.id === active.id);
    if (!activeItem) return;

    if (sourcePhase === destPhase && isDestItem) {
      // Stejná sekce — přeřadit
      const allItems = [...sourceSection.items, ...sourceSection.custom_items];
      const oldIdx = allItems.findIndex(i => i.id === active.id);
      const newIdx = allItems.findIndex(i => i.id === over.id);
      if (oldIdx === -1 || newIdx === -1 || oldIdx === newIdx) return;

      const reordered = arrayMove(allItems, oldIdx, newIdx);
      onUpdateChecklist(checklist.map(s =>
        s.phase !== sourcePhase ? s : { ...s, items: reordered, custom_items: [] }
      ));
    } else {
      // Jiná sekce (nebo přetažení na prázdnou oblast sekce)
      const destAll = [...destSection.items, ...destSection.custom_items].filter(i => i.id !== active.id);
      let insertIdx = (isDestItem && sourcePhase !== destPhase)
        ? destAll.findIndex(i => i.id === over.id)
        : destAll.length;
      if (insertIdx < 0) insertIdx = destAll.length;
      destAll.splice(insertIdx, 0, activeItem);

      const updated = checklist.map(s => {
        if (s.phase === sourcePhase && s.phase !== destPhase) {
          const all = [...s.items, ...s.custom_items].filter(i => i.id !== active.id);
          return { ...s, items: all, custom_items: [] };
        }
        if (s.phase === destPhase) {
          return { ...s, items: destAll, custom_items: [] };
        }
        return s;
      });
      onUpdateChecklist(updated);
    }
  }

  function handleDragCancel() {
    setActiveId(null);
  }

  const editedBy = currentSource === 'CUSTOM' && customStored ? customStored.savedByName : sourceMeta.editedByName;
  const editedAt = currentSource === 'CUSTOM' && customStored
    ? formatDate(customStored.savedAt)
    : formatDate(sourceMeta.editedAt);

  const pct = progress.total > 0 ? Math.round(progress.done / progress.total * 100) : 0;
  const activeItem = findActiveItem();

  return (
    <div>
      {/* Šablona info bar */}
      <div
        className="d-flex align-items-center gap-2 mb-2 px-2 py-1 rounded"
        style={{ background: '#f8f9fa', fontSize: 11 }}
      >
        <i className="bi bi-layout-text-sidebar-reverse text-muted" style={{ fontSize: 12 }} />
        <span className="fw-semibold text-muted">{sourceMeta.name}</span>
        {editedBy && (
          <span className="text-muted">
            · Upravil: <strong>{editedBy}</strong>{editedAt ? ` · ${editedAt}` : ''}
          </span>
        )}
        {!isReadOnly && (
          <button
            className="btn btn-link btn-sm p-0 ms-auto text-muted text-decoration-none"
            style={{ fontSize: 11 }}
            onClick={() => setShowLoadPanel(v => !v)}
          >
            <i className="bi bi-arrow-repeat me-1" />Načíst jinou
          </button>
        )}
      </div>

      {showLoadPanel && (
        <LoadTemplatePanel
          currentSource={currentSource}
          productType={activity.product_type}
          subcategoryId={activity.product_subcategory_id}
          onLoad={handleLoadTemplate}
          onClose={() => setShowLoadPanel(false)}
        />
      )}

      {/* Celkový progress */}
      <div className="d-flex justify-content-between align-items-center mb-1">
        <span className="text-muted small">Pokrok</span>
        <span className="fw-semibold small">{progress.done} / {progress.total}</span>
      </div>
      <div className="progress mb-3" style={{ height: 5 }}>
        <div
          className={`progress-bar bg-${getChecklistColor(progress)}`}
          style={{ width: `${pct}%`, transition: 'width 0.3s' }}
        />
      </div>

      {isReadOnly && (
        <div className="alert alert-info py-2 small mb-3">
          <i className="bi bi-info-circle me-1" />
          Aktivita je v realizaci — checklist je jen pro čtení.
        </div>
      )}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        {checklist.map(section => {
          const allItems = [...section.items, ...section.custom_items];
          const activeItems = allItems.filter(i => !i.excluded);
          const sectionDone = activeItems.filter(i => i.checked).length;
          const sectionTotal = activeItems.length;
          const isCurrentPhase = section.phase === activity.system_state;
          const isCollapsed = collapsedPhases.has(section.phase);
          const isComplete = sectionTotal > 0 && sectionDone === sectionTotal;
          const sectionColor = getEffectiveColor
            ? getEffectiveColor(section.phase)
            : (STATE_COLORS[section.phase] || '#adb5bd');

          return (
            <div
              key={section.phase}
              className="border rounded mb-2 overflow-hidden"
              style={isCurrentPhase ? { borderColor: sectionColor, borderWidth: 2 } : {}}
            >
              <div
                className="d-flex align-items-center gap-2 px-3 py-2"
                style={{
                  cursor: 'pointer',
                  userSelect: 'none',
                  ...(isCurrentPhase ? { background: sectionColor + '18' } : { background: 'var(--bs-gray-100)' }),
                }}
                onClick={() => togglePhase(section.phase)}
              >
                <span
                  className="rounded-circle d-inline-block flex-shrink-0"
                  style={{ width: 8, height: 8, background: sectionColor }}
                />
                <span className="fw-semibold small">{section.label}</span>
                {isCurrentPhase && (
                  <span
                    className="badge ms-1"
                    style={{ fontSize: '0.65rem', background: sectionColor, color: '#fff' }}
                  >aktuální</span>
                )}
                {isComplete && !isCurrentPhase && (
                  <i className="bi bi-check-circle-fill text-success ms-1" style={{ fontSize: 11 }} />
                )}
                <span className="ms-auto text-muted small me-2">{sectionDone}/{sectionTotal}</span>
                <i className={`bi bi-chevron-${isCollapsed ? 'right' : 'down'} text-muted`} style={{ fontSize: 11 }} />
              </div>

              {!isCollapsed && (
                <div className="px-3 py-1">
                  <SortableContext
                    items={allItems.map(i => i.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <DroppableSection phase={section.phase}>
                      {allItems.map(item => (
                        canReorder ? (
                          <SortableChecklistItem
                            key={item.id}
                            item={item}
                            sectionPhase={section.phase}
                            isReadOnly={isReadOnly && !item.is_custom}
                            canDelete={!!onUpdateChecklist}
                            onToggle={() => onToggleChecklistItem(activity.id, section.phase, item.id)}
                            onExclude={onExcludeChecklistItem ? () => onExcludeChecklistItem(activity.id, section.phase, item.id) : undefined}
                            onDelete={() => handleDeleteItem(section.phase, item.id)}
                          />
                        ) : (
                          <ChecklistItemRow
                            key={item.id}
                            item={item}
                            isReadOnly={isReadOnly && !item.is_custom}
                            canDelete={!!onUpdateChecklist}
                            onToggle={() => onToggleChecklistItem(activity.id, section.phase, item.id)}
                            onExclude={onExcludeChecklistItem ? () => onExcludeChecklistItem(activity.id, section.phase, item.id) : undefined}
                            onDelete={() => handleDeleteItem(section.phase, item.id)}
                          />
                        )
                      ))}
                    </DroppableSection>
                  </SortableContext>

                  {!isReadOnly && (
                    addingToPhase === section.phase ? (
                      <div className="d-flex gap-2 py-2">
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="Vlastní krok…"
                          value={newItemText}
                          onChange={e => setNewItemText(e.target.value)}
                          onKeyDown={e => {
                            if (e.key === 'Enter') saveCustomItem(section.phase);
                            if (e.key === 'Escape') setAddingToPhase(null);
                          }}
                          autoFocus
                        />
                        <button className="btn btn-sm btn-primary" onClick={() => saveCustomItem(section.phase)}>
                          Přidat
                        </button>
                        <button className="btn btn-sm btn-outline-secondary" onClick={() => setAddingToPhase(null)}>
                          ✕
                        </button>
                      </div>
                    ) : (
                      <button
                        className="btn btn-sm btn-link text-muted ps-0 py-2"
                        style={{ fontSize: '0.8rem' }}
                        onClick={() => { setAddingToPhase(section.phase); setNewItemText(''); }}
                      >
                        + Přidat krok
                      </button>
                    )
                  )}
                </div>
              )}
            </div>
          );
        })}

        <DragOverlay dropAnimation={null}>
          {activeItem && (
            <div style={{
              background: 'white',
              borderRadius: 6,
              padding: '0 12px',
              boxShadow: '0 6px 24px rgba(0,0,0,0.18)',
              border: '1px solid #dee2e6',
              opacity: 0.95,
            }}>
              <ChecklistItemRow
                item={activeItem}
                isReadOnly={false}
                canDelete={false}
                onToggle={() => {}}
                onDelete={() => {}}
              />
            </div>
          )}
        </DragOverlay>
      </DndContext>

      {/* Uložit jako vlastní šablonu */}
      {!isReadOnly && onUpdateChecklist && (
        <div className="mt-2 pt-2 border-top">
          {showSaveConfirm ? (
            <div className="d-flex align-items-center gap-2 p-2 rounded" style={{ background: '#fff8e1', border: '1px solid #ffc107' }}>
              <span className="small">Uložit aktuální stav jako šablonu <strong>Moje</strong>?</span>
              <button className="btn btn-sm btn-warning ms-auto" onClick={handleSaveAsCustom}>
                <i className="bi bi-floppy me-1" />Uložit
              </button>
              <button className="btn btn-sm btn-link p-0 text-muted" onClick={() => setShowSaveConfirm(false)}>Zrušit</button>
            </div>
          ) : (
            <button
              className="btn btn-link btn-sm text-muted p-0 text-decoration-none"
              style={{ fontSize: 11 }}
              onClick={() => setShowSaveConfirm(true)}
            >
              <i className="bi bi-floppy me-1" />Uložit jako šablonu „Moje"
            </button>
          )}
        </div>
      )}

      {/* Následné podmínky — pouze pro hypotéku */}
      {activity.product_type === 'HYPOTEKA' && onGenerateFollowupTasks && (
        <div className="mt-3 pt-2 border-top">
          <button
            className="btn btn-outline-primary btn-sm w-100"
            onClick={() => setShowFollowup(true)}
          >
            <i className="bi bi-list-check me-1" />
            Následné podmínky čerpání
          </button>
        </div>
      )}

      {showFollowup && (
        <FollowupConditionsDialog
          show={showFollowup}
          onHide={() => setShowFollowup(false)}
          activity={activity}
          onGenerate={onGenerateFollowupTasks}
        />
      )}
    </div>
  );
}
