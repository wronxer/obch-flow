import { useRef } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import ObchodniKarta from './ObchodniKarta';

export default function DraggableCard({ activity, onCardClick, onRecordClick, showAvatar, accentColor, columnIndex, totalColumns }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: activity.id });
  const didDrag = useRef(false);
  const pointerIsDown = useRef(false);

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
        listeners?.onPointerDown?.(e);
      }}
      onPointerMove={() => { if (pointerIsDown.current) didDrag.current = true; }}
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
