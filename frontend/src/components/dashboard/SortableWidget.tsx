import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { X } from 'lucide-react';

interface SortableWidgetProps {
  id: string;
  children: React.ReactNode;
  className?: string;
  onRemove?: () => void;
}

export const SortableWidget: React.FC<SortableWidgetProps> = ({ id, children, className, onRemove }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`relative group h-full ${className || ''} ${isDragging ? 'opacity-80 scale-[1.02] ring-2 ring-blue-500/50 shadow-2xl rounded-2xl' : ''}`}
    >
      <div 
        {...attributes} 
        {...listeners}
        className="absolute top-2 left-1/2 -translate-x-1/2 z-20 cursor-grab active:cursor-grabbing p-1.5 bg-zinc-800/90 hover:bg-zinc-700 rounded-md text-slate-500 dark:text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm shadow-md border border-zinc-600/50"
        title="Sürükle"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/></svg>
      </div>
      {onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="absolute top-2.5 right-2.5 z-20 p-1 text-slate-500 hover:text-red-400 bg-[#18181b] hover:bg-[#09090b] rounded-md opacity-0 group-hover:opacity-100 transition-all border border-transparent hover:border-zinc-800"
          title="Kaldır"
        >
          <X className="w-4 h-4" />
        </button>
      )}
      {children}
    </div>
  );
};
