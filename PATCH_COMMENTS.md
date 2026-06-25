# PATCH: FREQ-289-25 — Interní komentáře / chat vlákno na aktivitě

## Co implementovat

Přidat pátou záložku "Komentáře" do detailu aktivity (ActivityDetailModal).
Teams-like lineární chat s avatary, @mention zvýrazněním, relativním časem
a hover akcemi (Upravit / Smazat). Vše mockované — žádný real-time.

---

## 1. Datový model — přidej do mockData.js

```js
// Přidej comments[] na každou aktivitu
// Na 2-3 aktivitách předvyplň realistické komentáře:

{
  id: 'act-001',
  // ... ostatní pole ...
  comments: [
    {
      id: 'cmt-001',
      author_id: 'adv-002',
      author_name: 'Tomáš Krejčí',
      author_initials: 'TK',
      author_color: '#198754',
      body: 'Klient potvrdil zájem, čeká na ocenění nemovitosti.',
      created_at: '2026-04-20T10:15:00Z',
      updated_at: null,
      edited: false,
      deleted: false,
    },
    {
      id: 'cmt-002',
      author_id: 'adv-001',
      author_name: 'Petra Svobodová',
      author_initials: 'PS',
      author_color: '#0d6efd',
      body: '@Tomáš Krejčí díky, mám kontakt na odhadce, zkusím domluvit na příští týden.',
      created_at: '2026-04-20T10:32:00Z',
      updated_at: '2026-04-20T10:34:00Z',
      edited: true,
      deleted: false,
    },
    {
      id: 'cmt-003',
      author_id: 'mgr-001',
      author_name: 'Martin Novák',
      author_initials: 'MN',
      author_color: '#6f42c1',
      body: 'Super, dejte vědět jak to dopadlo. Klient je důležitý.',
      created_at: '2026-04-20T14:05:00Z',
      updated_at: null,
      edited: false,
      deleted: false,
    },
  ],
}

// Na ostatních aktivitách dej prázdné pole:
comments: []
```

---

## 2. Aktualizuj useKanban.js — funkce pro komentáře

```js
// Přidat komentář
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

// Upravit komentář (jen vlastní, mockujeme bez time limit)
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

// Smazat komentář (soft delete)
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
```

---

## 3. Vytvoř CommentThread.jsx

Soubor: `/src/components/detail/CommentThread.jsx`

```jsx
import { useState, useRef, useEffect } from 'react';
import Avatar from '../shared/Avatar';
import { formatRelativeDate } from '../../utils/format';

// Parsuje @mention v textu a zvýrazní je
function renderBody(body) {
  const parts = body.split(/(@\S+)/g);
  return parts.map((part, i) =>
    part.startsWith('@')
      ? <strong key={i} className="text-primary">{part}</strong>
      : <span key={i}>{part}</span>
  );
}

function CommentBubble({ comment, currentUser, onEdit, onDelete }) {
  const [hovering, setHovering] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(comment.body);
  const isOwn = comment.author_id === currentUser.id;

  if (comment.deleted) {
    return (
      <div className="d-flex gap-2 py-2 opacity-50">
        <div style={{ width: 32, flexShrink: 0 }} />
        <span className="text-muted fst-italic small">zpráva smazána</span>
      </div>
    );
  }

  return (
    <div
      className="d-flex gap-2 py-2 position-relative"
      style={{ borderRadius: 8 }}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => { setHovering(false); }}
    >
      {/* Avatar */}
      <div style={{ flexShrink: 0, paddingTop: 2 }}>
        <Avatar
          advisor={{
            name: comment.author_name,
            initials: comment.author_initials,
            color: comment.author_color,
          }}
          size="sm"
        />
      </div>

      {/* Tělo */}
      <div className="flex-grow-1" style={{ minWidth: 0 }}>
        {/* Hlavička */}
        <div className="d-flex align-items-baseline gap-2 mb-1">
          <span className="fw-semibold" style={{ fontSize: '0.85rem' }}>
            {comment.author_name}
          </span>
          <span className="text-muted" style={{ fontSize: '0.75rem' }}>
            {formatRelativeDate(comment.created_at)}
          </span>
          {comment.edited && (
            <span className="text-muted" style={{ fontSize: '0.7rem' }}>
              · upraveno
            </span>
          )}
        </div>

        {/* Text nebo edit mode */}
        {editing ? (
          <div>
            <textarea
              className="form-control form-control-sm mb-1"
              rows={2}
              value={editText}
              onChange={e => setEditText(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                  onEdit(comment.id, editText);
                  setEditing(false);
                }
                if (e.key === 'Escape') {
                  setEditing(false);
                  setEditText(comment.body);
                }
              }}
              autoFocus
              style={{ resize: 'none', fontSize: '0.875rem' }}
            />
            <div className="d-flex gap-2">
              <button
                className="btn btn-sm btn-primary"
                style={{ fontSize: '0.75rem', padding: '2px 10px' }}
                onClick={() => { onEdit(comment.id, editText); setEditing(false); }}
                disabled={!editText.trim() || editText === comment.body}
              >
                Uložit
              </button>
              <button
                className="btn btn-sm btn-outline-secondary"
                style={{ fontSize: '0.75rem', padding: '2px 10px' }}
                onClick={() => { setEditing(false); setEditText(comment.body); }}
              >
                Zrušit
              </button>
            </div>
          </div>
        ) : (
          <p className="mb-0" style={{ fontSize: '0.875rem', lineHeight: 1.5, wordBreak: 'break-word' }}>
            {renderBody(comment.body)}
          </p>
        )}
      </div>

      {/* Hover akce — jen vlastní zprávy */}
      {hovering && isOwn && !editing && (
        <div
          className="d-flex gap-1 position-absolute"
          style={{
            top: 6, right: 0,
            background: 'white',
            border: '1px solid #e9ecef',
            borderRadius: 6,
            padding: '2px 4px',
            boxShadow: '0 1px 4px rgba(0,0,0,0.1)',
          }}
        >
          <button
            className="btn btn-sm p-0 border-0 text-muted"
            style={{ width: 24, height: 24, fontSize: '0.8rem' }}
            title="Upravit"
            onClick={() => setEditing(true)}
          >
            <i className="bi bi-pencil" />
          </button>
          <button
            className="btn btn-sm p-0 border-0 text-danger"
            style={{ width: 24, height: 24, fontSize: '0.8rem' }}
            title="Smazat"
            onClick={() => onDelete(comment.id)}
          >
            <i className="bi bi-trash" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function CommentThread({ activity, currentUser, onAdd, onEdit, onDelete }) {
  const [text, setText] = useState('');
  const [showMentions, setShowMentions] = useState(false);
  const [mentionQuery, setMentionQuery] = useState('');
  const inputRef = useRef(null);
  const bottomRef = useRef(null);

  const activeComments = (activity.comments || []).filter(c => !c.deleted || true); // zobraz i smazané (jako "zpráva smazána")

  // Auto-scroll na nový komentář
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activity.comments?.length]);

  const handleInput = (e) => {
    const val = e.target.value;
    setText(val);
    // Detekce @mention
    const lastAt = val.lastIndexOf('@');
    if (lastAt !== -1 && lastAt === val.length - 1) {
      setShowMentions(true);
      setMentionQuery('');
    } else if (lastAt !== -1 && !val.slice(lastAt + 1).includes(' ')) {
      setShowMentions(true);
      setMentionQuery(val.slice(lastAt + 1));
    } else {
      setShowMentions(false);
    }
  };

  const handleSubmit = () => {
    if (!text.trim()) return;
    onAdd(activity.id, text, currentUser);
    setText('');
    setShowMentions(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      handleSubmit();
    }
  };

  // Mock @mention suggestions — poradci z týmu
  const MENTION_SUGGESTIONS = [
    { id: 'adv-001', name: 'Petra Svobodová' },
    { id: 'adv-002', name: 'Tomáš Krejčí' },
    { id: 'adv-003', name: 'Jana Horáková' },
    { id: 'mgr-001', name: 'Martin Novák' },
  ].filter(u =>
    u.id !== currentUser.id &&
    u.name.toLowerCase().includes(mentionQuery.toLowerCase())
  );

  const insertMention = (name) => {
    const lastAt = text.lastIndexOf('@');
    setText(text.slice(0, lastAt) + '@' + name + ' ');
    setShowMentions(false);
    inputRef.current?.focus();
  };

  return (
    <div className="d-flex flex-column h-100">

      {/* Seznam komentářů */}
      <div
        className="flex-grow-1 overflow-auto"
        style={{ maxHeight: 380, paddingRight: 4 }}
      >
        {activeComments.length === 0 ? (
          <div className="text-center py-5">
            <div style={{ fontSize: '1.5rem', marginBottom: 8 }}>💬</div>
            <div className="text-muted small">Zatím žádné komentáře.</div>
            <div className="text-muted small">Napište první zprávu...</div>
          </div>
        ) : (
          <>
            {activeComments.map(c => (
              <CommentBubble
                key={c.id}
                comment={c}
                currentUser={currentUser}
                onEdit={(id, body) => onEdit(activity.id, id, body)}
                onDelete={(id) => onDelete(activity.id, id)}
              />
            ))}
            <div ref={bottomRef} />
          </>
        )}
      </div>

      {/* Oddělovač */}
      <div className="border-top mt-2 pt-2">

        {/* Input area */}
        <div className="d-flex gap-2 align-items-start position-relative">
          {/* Avatar aktuálního uživatele */}
          <Avatar advisor={currentUser} size="sm" />

          <div className="flex-grow-1 position-relative">
            <textarea
              ref={inputRef}
              className="form-control"
              rows={2}
              placeholder="Napište komentář... (Ctrl+Enter pro odeslání)"
              value={text}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
              style={{
                resize: 'none',
                fontSize: '0.875rem',
                lineHeight: 1.5,
                border: '1px solid #e9ecef',
                borderRadius: 8,
              }}
            />

            {/* Počítadlo znaků */}
            {text.length > 1500 && (
              <div
                className={`text-end mt-1 small ${text.length > 1900 ? 'text-danger' : 'text-muted'}`}
                style={{ fontSize: '0.72rem' }}
              >
                {text.length} / 2000
              </div>
            )}

            {/* @mention dropdown */}
            {showMentions && MENTION_SUGGESTIONS.length > 0 && (
              <div
                className="card shadow border-0 position-absolute"
                style={{ bottom: '100%', left: 0, right: 0, zIndex: 1060, marginBottom: 4 }}
              >
                {MENTION_SUGGESTIONS.map(u => (
                  <button
                    key={u.id}
                    className="btn btn-sm text-start px-3 py-2 border-0"
                    style={{ fontSize: '0.85rem' }}
                    onMouseDown={(e) => { e.preventDefault(); insertMention(u.name); }}
                  >
                    <strong>@{u.name}</strong>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Odeslat */}
          <button
            className="btn btn-primary btn-sm align-self-end"
            style={{ borderRadius: 8 }}
            onClick={handleSubmit}
            disabled={!text.trim() || text.length > 2000}
          >
            <i className="bi bi-send" />
          </button>
        </div>

        {/* Hint */}
        <div className="text-muted mt-1" style={{ fontSize: '0.7rem', paddingLeft: 40 }}>
          Ctrl+Enter pro odeslání · @ pro zmínění kolegy
        </div>

      </div>
    </div>
  );
}
```

---

## 4. Přidej záložku do ActivityDetailModal.jsx

```jsx
// Přidej pátou záložku do nav tabs:
<li className="nav-item">
  <button
    className={`nav-link ${activeTab === 'comments' ? 'active' : ''}`}
    onClick={() => setActiveTab('comments')}
  >
    Komentáře
    {(activity.comments?.filter(c => !c.deleted).length > 0) && (
      <span className="badge bg-secondary ms-1" style={{ fontSize: '0.65rem' }}>
        {activity.comments.filter(c => !c.deleted).length}
      </span>
    )}
  </button>
</li>

// Přidej case do TabContent nebo renderTab:
{activeTab === 'comments' && (
  <CommentThread
    activity={activity}
    currentUser={currentUser}  // předej z App context
    onAdd={addComment}
    onEdit={editComment}
    onDelete={deleteComment}
  />
)}
```

---

## 5. Aktualizuj ObchodniKarta.jsx — indikátor nových komentářů (volitelné)

Pokud aktivita má alespoň 1 komentář, zobraz malý chat indikátor na kartičce:

```jsx
{(activity.comments?.filter(c => !c.deleted).length > 0) && (
  <span
    className="d-flex align-items-center gap-1 text-muted"
    style={{ fontSize: '0.72rem' }}
    title={`${activity.comments.filter(c => !c.deleted).length} komentářů`}
  >
    <i className="bi bi-chat-dots" style={{ fontSize: '0.75rem' }} />
    {activity.comments.filter(c => !c.deleted).length}
  </span>
)}
```

Přidej do spodního řádku kartičky vedle checklist progress.

---

## 6. Přidej helper do utils/format.js

```js
// Ujisti se že formatRelativeDate je v utils/format.js (přidali jsme v T-54)
// Pokud ještě není, přidej:
export function formatRelativeDate(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  const diff = Date.now() - date.getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return 'právě teď';
  if (mins < 60) return `před ${mins} min`;
  if (hours < 24) {
    return `dnes ${date.toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' })}`;
  }
  if (days === 1) return 'včera';
  if (days < 7) return `před ${days} dny`;
  return date.toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric', year: days > 365 ? 'numeric' : undefined });
}
```

---

## 7. Aktualizuj TASKS.md

```markdown
- [ ] T-72 Přidej comments[] do mockData.js — na 3 aktivitách předvyplň realistické komentáře (mix autorů, @mention, jedno "upraveno")
- [ ] T-73 Aktualizuj useKanban.js — addComment(), editComment(), deleteComment()
- [ ] T-74 Vytvoř CommentThread.jsx — CommentBubble s avatarem, jménem, časem, renderBody (@mention), hover akce (Upravit/Smazat), edit mode inline, prázdný stav, @mention autocomplete dropdown, Ctrl+Enter submit, počítadlo znaků
- [ ] T-75 Přidej záložku "Komentáře" do ActivityDetailModal.jsx s badge počtu
- [ ] T-76 Přidej chat indikátor na ObchodniKarta.jsx (bi-chat-dots + počet, jen pokud > 0)
- [ ] T-77 Ověř formatRelativeDate v utils/format.js, otestuj: přidat komentář, upravit, smazat (zobrazí "zpráva smazána"), @mention zvýrazní modře
```

---

## Poznámky k implementaci

- `renderBody()` — jednoduchý split na `@\S+` regex, obalí mentions do `<strong className="text-primary">`
- Edit mode — inline textarea přímo v bublině, Escape = zruší, Ctrl+Enter = uloží
- Soft delete — `deleted: true`, body = '', zobrazí se jako "zpráva smazána" (šedý italic text, bez avataru jména)
- @mention autocomplete — onMouseDown místo onClick (zabrání blurnutí textarea před vložením)
- Auto-scroll — useEffect na délku comments[], scrollIntoView na dummy div na konci seznamu
- V prototypu není real-time — komentáře se ukládají jen do React state, zmizí po refreshi
