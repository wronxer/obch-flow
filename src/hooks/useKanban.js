import { useState, useMemo } from 'react';
import { mockActivities, makeChecklist, makeChecklistFromSource, MOCK_CLIENTS } from '../data/mockData';
import { MOCK_SUBCATEGORIES, ADVISORS, MANAGER } from '../data/constants';

const ALL_PEOPLE = [MANAGER, ...ADVISORS];

let nextId = 100;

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

export function useKanban() {
  const [activities, setActivities] = useState(mockActivities);
  const [clients, setClients] = useState(MOCK_CLIENTS);

  const activitiesWithProgress = useMemo(() =>
    activities.map(a => {
      const ownerPerson = a.owner_id
        ? ALL_PEOPLE.find(p => p.id === a.owner_id) || null
        : ALL_PEOPLE.find(p => p.id === a.advisor_id) || null;
      const creatorPerson = ALL_PEOPLE.find(p => p.id === (a.created_by_id || a.advisor_id)) || null;
      const ownerId = a.owner_id || a.advisor_id || null;
      const assigneePerson = a.assignee_id
        ? ALL_PEOPLE.find(p => p.id === a.assignee_id) || null
        : null;
      return {
        ...a,
        checklist_progress: getChecklistProgress(a),
        owner_id: ownerId,
        owner_name: a.owner_name || ownerPerson?.name || null,
        owner_initials: a.owner_initials || ownerPerson?.initials || null,
        owner_color: a.owner_color || ownerPerson?.color || null,
        created_by_id: a.created_by_id || a.advisor_id || null,
        created_by_name: a.created_by_name || creatorPerson?.name || null,
        assignee_id: a.assignee_id || ownerId,
        assignee_name: a.assignee_name || assigneePerson?.name || a.owner_name || ownerPerson?.name || null,
        assignee_initials: a.assignee_initials || assigneePerson?.initials || a.owner_initials || ownerPerson?.initials || null,
        assignee_color: a.assignee_color || assigneePerson?.color || a.owner_color || ownerPerson?.color || null,
      };
    })
  , [activities]);

  function moveActivity(id, newState) {
    const activity = activities.find(a => a.id === id);
    if (!activity) return;

    if (newState === 'V_REALIZACI') {
      return { error: "Do stavu 'V realizaci' se aktivita dostává pouze akcí Sjednat." };
    }
    if (activity.system_state === 'V_REALIZACI') {
      setActivities(prev => prev.map(a =>
        a.id === id ? { ...a, system_state: newState, updated_at: new Date().toISOString() } : a
      ));
      return;
    }

    setActivities(prev => prev.map(a =>
      a.id === id
        ? { ...a, system_state: newState, updated_at: new Date().toISOString() }
        : a
    ));
  }

  function addActivity(data, currentUser) {
    const id = `act-${++nextId}`;
    const productType = data.product_type || null;
    const subcategoryId = data.product_subcategory_id || null;
    const now = new Date().toISOString();

    let clientCardId = data.client_card_id || null;
    const records = [];

    if (data.is_new && data.client_name) {
      clientCardId = 'kk-stub-' + Date.now();
      records.push({
        id: 'rec-client-' + Date.now(),
        type: 'CLIENT_CREATED',
        title: `Klient vytvořen: ${data.client_name}`,
        date: now.slice(0, 10),
        created_by: currentUser?.id || 'adv-001',
        created_at: now,
        is_system: true,
      });
    }

    const ownerFromForm = data.owner_id ? ALL_PEOPLE.find(p => p.id === data.owner_id) : null;
    const owner = ownerFromForm || currentUser || ALL_PEOPLE.find(p => p.id === 'adv-001');
    const creator = currentUser || ALL_PEOPLE.find(p => p.id === 'adv-001');
    const newAct = {
      id,
      title: data.title || 'Nová aktivita',
      system_state: data.system_state || 'KE_ZPRACOVANI',
      product_type: productType,
      product_subcategory_id: subcategoryId,
      product_subcategory_label: data.product_subcategory_label || null,
      product_subcategory_color: data.product_subcategory_color || null,
      source: data.source || 'Koupený',
      client_name: data.client_name || null,
      client_card_id: clientCardId,
      advisor_id: owner?.id || 'adv-001',
      advisor_name: owner?.name || 'Petra Svobodová',
      owner_id: owner?.id || null,
      owner_name: data.owner_name || owner?.name || null,
      owner_initials: data.owner_initials || owner?.initials || null,
      owner_color: data.owner_color || owner?.color || null,
      created_by_id: creator?.id || null,
      created_by_name: creator?.name || null,
      lf_substate_label: null,
      lf_count: 0,
      has_lf: false,
      archive_status: null,
      created_at: now,
      updated_at: now,
      note: data.note || '',
      deadline_date: data.deadline_date || null,
      assignee_id: owner?.id || null,
      assignee_name: owner?.name || null,
      assignee_initials: owner?.initials || null,
      assignee_color: owner?.color || null,
      product_attributes: {},
      checklist_source: data.checklist_source || 'BT_GLOBAL',
      checklist: data.checklist_source
        ? makeChecklistFromSource(data.checklist_source, productType, subcategoryId)
        : makeChecklist(productType, subcategoryId),
      records,
      comments: [],
      value_czk: data.value_czk || null,
      value_points: data.value_points || null,
      duplicated_from: data.duplicated_from || null,
    };
    setActivities(prev => [newAct, ...prev]);
    return newAct;
  }

  function updateActivity(id, data) {
    setActivities(prev => prev.map(a => {
      if (a.id !== id) return a;
      const updated = { ...a, ...data, updated_at: new Date().toISOString() };
      // Regenerate checklist template if product_type changed
      if (data.product_type !== undefined && data.product_type !== a.product_type) {
        updated.checklist = makeChecklist(data.product_type);
      }
      return updated;
    }));
  }

  function archiveActivity(id, { status, reason }) {
    setActivities(prev => prev.map(a =>
      a.id === id
        ? { ...a, archive_status: status || 'ARCHIVED_LOSS', archive_reason: reason, updated_at: new Date().toISOString() }
        : a
    ));
  }

  function addRecord(activityId, record) {
    setActivities(prev => prev.map(a =>
      a.id === activityId
        ? { ...a, records: [record, ...(a.records || [])], updated_at: new Date().toISOString() }
        : a
    ));
  }

  function toggleChecklistItem(activityId, phase, itemId, currentUser) {
    setActivities(prev => prev.map(a => {
      if (a.id !== activityId) return a;
      const now = new Date().toISOString();
      const newChecklist = a.checklist.map(section => {
        if (section.phase !== phase) return section;
        const toggle = (items) => items.map(item =>
          item.id === itemId ? {
            ...item,
            checked: !item.checked,
            checked_by_id: currentUser?.id || null,
            checked_by_name: currentUser?.name || null,
            checked_at: now,
          } : item
        );
        return {
          ...section,
          items: toggle(section.items),
          custom_items: toggle(section.custom_items),
        };
      });
      return { ...a, checklist: newChecklist, updated_at: now };
    }));
  }

  function excludeChecklistItem(activityId, phase, itemId, currentUser) {
    setActivities(prev => prev.map(a => {
      if (a.id !== activityId) return a;
      const now = new Date().toISOString();
      const newChecklist = a.checklist.map(section => {
        if (section.phase !== phase) return section;
        const toggle = (items) => items.map(item => {
          if (item.id !== itemId) return item;
          const nowExcluded = !item.excluded;
          return {
            ...item,
            excluded: nowExcluded,
            checked: false,
            excluded_by_id: nowExcluded ? (currentUser?.id || null) : null,
            excluded_by_name: nowExcluded ? (currentUser?.name || null) : null,
            excluded_at: nowExcluded ? now : null,
          };
        });
        return { ...section, items: toggle(section.items), custom_items: toggle(section.custom_items) };
      });
      return { ...a, checklist: newChecklist, updated_at: now };
    }));
  }

  function addCustomChecklistItem(activityId, phase, text) {
    setActivities(prev => prev.map(a => {
      if (a.id !== activityId) return a;
      const newChecklist = a.checklist.map(section => {
        if (section.phase !== phase) return section;
        const customItem = {
          id: `custom-${Date.now()}`,
          text,
          checked: false,
          checked_at: null,
          is_custom: true,
          sys: null,
        };
        return { ...section, custom_items: [...section.custom_items, customItem] };
      });
      return { ...a, checklist: newChecklist, updated_at: new Date().toISOString() };
    }));
  }

  function duplicateActivity(sourceId, { title, productType, subcategoryId, initialState }) {
    const source = activities.find(a => a.id === sourceId);
    if (!source) return;
    const subcategory = subcategoryId ? MOCK_SUBCATEGORIES.find(s => s.id === subcategoryId) : null;
    const newActivity = {
      ...source,
      id: `act-${Date.now()}`,
      title,
      system_state: initialState,
      product_type: productType || null,
      product_subcategory_id: subcategoryId || null,
      product_subcategory_label: subcategory?.label || null,
      product_subcategory_color: subcategory?.color || null,
      product_attributes: {},
      checklist: makeChecklist(productType, subcategoryId),
      records: [],
      value_czk: null,
      value_points: null,
      has_lf: false,
      lf_count: 0,
      lf_substate_label: null,
      duplicated_from: sourceId,
      transferred_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setActivities(prev => [...prev, newActivity]);
    return newActivity;
  }

  function sjednat(id) {
    const now = new Date();
    const sjednatRecord = {
      id: `rec-lf-${now.getTime()}`,
      type: 'STATE_CHANGE',
      title: 'K podpisu → V realizaci',
      date: now.toISOString().slice(0, 10),
      created_by: 'adv-001',
      created_at: now.toISOString(),
      is_system: true,
    };
    setActivities(prev => prev.map(a =>
      a.id === id
        ? {
            ...a,
            system_state: 'V_REALIZACI',
            has_lf: true,
            lf_count: 1,
            lf_substate_label: 'Čeká na zpracování',
            updated_at: now.toISOString(),
            records: [sjednatRecord, ...(a.records || [])],
          }
        : a
    ));
  }

  function transferActivity({ activityId, newOwnerId, newOwnerName, newOwnerInitials, newOwnerColor, note, newClientCardId }, currentUser) {
    setActivities(prev => prev.map(a => {
      if (a.id !== activityId) return a;
      const transferRecord = {
        id: 'rec-transfer-' + Date.now(),
        type: 'OWNER_CHANGED',
        title: 'Aktivita předána',
        date: new Date().toISOString().slice(0, 10),
        from_owner_name: a.owner_name || a.advisor_name,
        to_owner_name: newOwnerName,
        note: note || null,
        created_by: currentUser.id,
        created_at: new Date().toISOString(),
        is_system: true,
      };
      return {
        ...a,
        advisor_id: newOwnerId,
        advisor_name: newOwnerName,
        owner_id: newOwnerId,
        owner_name: newOwnerName,
        owner_initials: newOwnerInitials,
        owner_color: newOwnerColor,
        client_card_id: newClientCardId || a.client_card_id,
        records: [...(a.records || []), transferRecord],
        transferred_at: new Date().toISOString(),
      };
    }));
  }

  function assignSolver({ activityId, newAssigneeId, newAssigneeName, newAssigneeInitials, newAssigneeColor, note, newClientCardId }, currentUser) {
    setActivities(prev => prev.map(a => {
      if (a.id !== activityId) return a;
      const assignRecord = {
        id: 'rec-assign-' + Date.now(),
        type: 'ASSIGNEE_CHANGED',
        title: 'Řešitel aktivity změněn',
        date: new Date().toISOString().slice(0, 10),
        from_assignee_name: a.assignee_name || a.owner_name || a.advisor_name,
        to_assignee_name: newAssigneeName,
        note: note || null,
        created_by: currentUser.id,
        created_at: new Date().toISOString(),
        is_system: true,
      };
      return {
        ...a,
        assignee_id: newAssigneeId,
        assignee_name: newAssigneeName,
        assignee_initials: newAssigneeInitials,
        assignee_color: newAssigneeColor,
        client_card_id: newClientCardId || a.client_card_id,
        records: [...(a.records || []), assignRecord],
      };
    }));
  }

  function copyClientCard(sourceClientId, targetAdvisorId) {
    const source = clients.find(c => c.id === sourceClientId);
    if (!source) return null;
    const copy = {
      ...source,
      id: 'kk-copy-' + Date.now(),
      advisor_id: targetAdvisorId,
      copied_from: source.id,
      is_stub: false,
    };
    setClients(prev => [...prev, copy]);
    return copy;
  }

  function restoreActivity(id) {
    setActivities(prev => prev.map(a =>
      a.id === id
        ? { ...a, archive_status: null, archive_reason: null, updated_at: new Date().toISOString() }
        : a
    ));
  }

  function deleteActivity(activityId) {
    setActivities(prev => prev.filter(a => a.id !== activityId));
  }

  function generateFollowupTasks(activityId, conditions) {
    setActivities(prev => prev.map(a => {
      if (a.id !== activityId) return a;
      const newTasks = conditions.map(c => ({
        id: 'rec-fc-' + c.id + '-' + Date.now(),
        type: 'TASK',
        title: c.label,
        deadline_date: c.deadline || null,
        task_status: 'OPEN',
        is_followup_condition: true,
        followup_condition_id: c.id,
        created_at: new Date().toISOString(),
        is_system: false,
      }));
      return { ...a, records: [...(a.records || []), ...newTasks] };
    }));
  }

  function addComment(activityId, body, currentUser) {
    const comment = {
      id: 'cmt-' + Date.now(),
      author_id: currentUser.id,
      author_name: currentUser.name,
      author_initials: currentUser.initials,
      author_color: currentUser.color,
      body: body.trim(),
      created_at: new Date().toISOString(),
      updated_at: null,
      edited: false,
      deleted: false,
    };
    setActivities(prev => prev.map(a =>
      a.id === activityId
        ? { ...a, comments: [...(a.comments || []), comment] }
        : a
    ));
  }

  function editComment(activityId, commentId, newBody) {
    setActivities(prev => prev.map(a => {
      if (a.id !== activityId) return a;
      return {
        ...a,
        comments: a.comments.map(c =>
          c.id === commentId
            ? { ...c, body: newBody.trim(), updated_at: new Date().toISOString(), edited: true }
            : c
        ),
      };
    }));
  }

  function deleteComment(activityId, commentId) {
    setActivities(prev => prev.map(a => {
      if (a.id !== activityId) return a;
      return {
        ...a,
        comments: a.comments.map(c =>
          c.id === commentId
            ? { ...c, deleted: true, body: '' }
            : c
        ),
      };
    }));
  }

  return {
    activities: activitiesWithProgress,
    clients,
    moveActivity,
    addActivity,
    updateActivity,
    archiveActivity,
    sjednat,
    restoreActivity,
    addRecord,
    deleteActivity,
    generateFollowupTasks,
    toggleChecklistItem,
    excludeChecklistItem,
    addCustomChecklistItem,
    duplicateActivity,
    addComment,
    editComment,
    deleteComment,
    transferActivity,
    assignSolver,
    copyClientCard,
  };
}
