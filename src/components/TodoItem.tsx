import React, { useState, useCallback } from 'react';

interface Todo {
  id: number;
  todo: string;
  completed: boolean;
}

interface TodoItemProps {
  todo: Todo;
  onToggleComplete: (id: number) => Promise<void>;
  onDeleteTodo: (id: number) => Promise<void>;
  onEditTodo: (id: number, newTitle: string) => Promise<void>;
}

const TodoItem: React.FC<TodoItemProps> = ({
  todo,
  onToggleComplete,
  onDeleteTodo,
  onEditTodo,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(todo.todo);

  const handleSave = useCallback(async () => {
    const trimmed = editText.trim();
    if (!trimmed || trimmed === todo.todo) {
      setIsEditing(false);
      return;
    }
    await onEditTodo(todo.id, trimmed);
    setIsEditing(false);
  }, [editText, todo.todo, todo.id, onEditTodo]);

  const handleCancel = useCallback(() => {
    setEditText(todo.todo);
    setIsEditing(false);
  }, [todo.todo]);

  return (
    <li className={todo.completed ? 'completed' : ''} role="listitem">
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggleComplete(todo.id)}
        aria-label={`Mark "${todo.todo}" as ${todo.completed ? 'incomplete' : 'complete'}`}
      />

      {isEditing ? (
        <input
          type="text"
          value={editText}
          onChange={(e) => setEditText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSave()}
          onBlur={handleSave}
          autoFocus
          aria-label="Edit todo"
          className="edit-input"
        />
      ) : (
        <span>{todo.todo}</span>
      )}

      <div className="actions">
        {isEditing ? (
          <>
            <button onClick={handleSave} aria-label="Save changes">
              Save
            </button>
            <button onClick={handleCancel} aria-label="Cancel editing">
              Cancel
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => setIsEditing(true)}
              aria-label={`Edit "${todo.todo}"`}
            >
              Edit
            </button>
            <button
              onClick={() => onDeleteTodo(todo.id)}
              aria-label={`Delete "${todo.todo}"`}
            >
              Delete
            </button>
          </>
        )}
      </div>
    </li>
  );
};

export default React.memo(TodoItem);