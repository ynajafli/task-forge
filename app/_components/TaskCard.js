"use client";

export default function TaskCard({ task, onToggle, onDelete, onEdit }) {
  return (
    <div
      onClick={onEdit}
      className="
        flex 
        items-center 
        justify-between 
        border 
        rounded 
        px-3 
        py-2 
        cursor-pointer
        hover:bg-gray-50
        hover:border-blue-300
        transition
      "
    >
      <div className="flex items-center gap-2 flex-1">
        <input
        type="checkbox"
        checked={task.completed}
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => onToggle(e.target.checked)}
        className="cursor-pointer"
        />


        <div>
          <p
            className={`text-sm ${
              task.completed
                ? "line-through text-gray-400"
                : "text-gray-900"
            }`}
          >
            {task.title}
          </p>

          <p className="text-[11px] text-gray-500 uppercase">
            Priority: {task.priority}
          </p>
        </div>
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        className="
          ml-2 
          text-xs 
          text-red-600 
          cursor-pointer
          hover:underline
        "
        type="button"
      >
        Delete
      </button>
    </div>
  );
}
