import { useRef } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import ObchodniKarta from './ObchodniKarta';

export default function DraggableCard({ activity, onCardClick, onRecordClick, showAvatar, accentColor, columnIndex, totalColumns }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: activity.id });
  const didDrag = useRef(false);
  const pointerIsDown = useRef(false);
  const pointerStart = useRef({ x: 0, y: 0 });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onPointerDown={(e) => {
        didDrag.current = false;
        pointerIsDown.current = true;
        pointerStart.current = { x: e.clientX, y: e.clientY };
        listeners?.onPointerDown?.(e);
      }}
      onPointerMove={(e) => {
        if (pointerIsDown.current) {
          const dx = e.clientX - pointerStart.current.x;
          const dy = e.clientY - pointerStart.current.y;
          if (Math.abs(dx) > 6 || Math.abs(dy) > 6) didDrag.current = true;
        }
      }}
      onPointerUp={() => { pointerIsDown.current = false; }}
      onClick={() => { if (!didDrag.current) onCardClick(activity); }}
    >
      <ObchodniKarta
        activity={activity}
        showAvatar={showAvatar}
        accentColor={accentColor}
        isDragging={isDragging}
        columnIndex={columnIndex}
        totalColumns={totalColumns}
        onRecordClick={onRecordClick ? record => onRecordClick(activity, record) : undefined}
      />
    </div>
  );
}
