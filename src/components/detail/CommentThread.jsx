import { useState, useRef, useEffect } from 'react';
import Avatar from '../shared/Avatar';
import { formatRelativeDate } from '../../utils/format';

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
      onMouseLeave={() => setHovering(false)}
    >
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

      <div className="flex-grow-1" style={{ minWidth: 0 }}>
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

const MENTION_SUGGESTIONS = [
  { id: 'adv-001', name: 'Petra Svobodová' },
  { id: 'adv-002', name: 'Tomáš Krejčí' },
  { id: 'adv-003', name: 'Jana Horáková' },
  { id: 'adv-004', name: 'Michal Blaha' },
  { id: 'mgr-001', name: 'Martin Novák' },
];

export default function CommentThread({ activity, currentUser, onAdd, onEdit, onDelete, maxListHeight = 380 }) {
  const [text, setText] = useState('');
  const [showMentions, setShowMentions] = useState(false);
  const [mentionQuery, setMentionQuery] = useState('');
  const inputRef = useRef(null);
  const bottomRef = useRef(null);

  const comments = activity.comments || [];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [comments.length]);

  const filteredSuggestions = MENTION_SUGGESTIONS.filter(u =>
    u.id !== currentUser.id &&
    u.name.toLowerCase().includes(mentionQuery.toLowerCase())
  );

  const handleInput = (e) => {
    const val = e.target.value;
    setText(val);
    const lastAt = val.lastIndexOf('@');
    if (lastAt !== -1 && !val.slice(lastAt + 1).includes(' ')) {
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

  const insertMention = (name) => {
    const lastAt = text.lastIndexOf('@');
    setText(text.slice(0, lastAt) + '@' + name + ' ');
    setShowMentions(false);
    inputRef.current?.focus();
  };

  return (
    <div className="d-flex flex-column h-100">

      <div
        className="flex-grow-1 overflow-auto"
        style={{ maxHeight: maxListHeight, paddingRight: 4 }}
      >
        {comments.length === 0 ? (
          <div className="text-center py-5">
            <div style={{ fontSize: '1.5rem', marginBottom: 8 }}>💬</div>
            <div className="text-muted small">Zatím žádné komentáře.</div>
            <div className="text-muted small">Napište první zprávu...</div>
          </div>
        ) : (
          <>
            {comments.map(c => (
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

      <div className="border-top mt-2 pt-2">
        <div className="d-flex gap-2 align-items-start position-relative">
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

            {text.length > 1500 && (
              <div
                className={`text-end mt-1 small ${text.length > 1900 ? 'text-danger' : 'text-muted'}`}
                style={{ fontSize: '0.72rem' }}
              >
                {text.length} / 2000
              </div>
            )}

            {showMentions && filteredSuggestions.length > 0 && (
              <div
                className="card shadow border-0 position-absolute"
                style={{ bottom: '100%', left: 0, right: 0, zIndex: 1060, marginBottom: 4 }}
              >
                {filteredSuggestions.map(u => (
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

          <button
            className="btn btn-primary btn-sm align-self-end"
            style={{ borderRadius: 8 }}
            onClick={handleSubmit}
            disabled={!text.trim() || text.length > 2000}
          >
            <i className="bi bi-send" />
          </button>
        </div>

        <div className="text-muted mt-1" style={{ fontSize: '0.7rem', paddingLeft: 40 }}>
          Ctrl+Enter pro odeslání · @ pro zmínění kolegy
        </div>
      </div>
    </div>
  );
}
