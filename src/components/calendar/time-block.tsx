interface TimeBlockProps {
  title: string;
  startTime: string;
  endTime: string;
  priority: 'high' | 'medium' | 'low';
  topPercent: number;
  heightPercent: number;
}

const priorityColors = {
  high: 'bg-red-50 border-red-200 text-red-700',
  medium: 'bg-amber-50 border-amber-200 text-amber-700',
  low: 'bg-stone-50 border-stone-200 text-stone-600',
};

export function TimeBlock({ title, startTime, endTime, priority, topPercent, heightPercent }: TimeBlockProps) {
  return (
    <div
      className={`absolute left-0 right-0 mx-1 overflow-hidden rounded-md border px-2 py-1 text-xs ${priorityColors[priority]}`}
      style={{
        top: `${topPercent}%`,
        height: `${Math.max(heightPercent, 3)}%`,
      }}
    >
      <p className="truncate font-medium">{title}</p>
      <p className="truncate opacity-75">
        {startTime} - {endTime}
      </p>
    </div>
  );
}
