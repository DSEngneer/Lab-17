import React, { useState, useCallback } from 'react';

interface AddTodoFormProps {
  onAddTodo: (text: string) => Promise<void>;
}

const AddTodoForm: React.FC<AddTodoFormProps> = ({ onAddTodo }) => {
  const [input, setInput] = useState('');

  const handleSubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const text = input.trim();
      if (!text) return;
      await onAddTodo(text);
      setInput('');
    },
    [input, onAddTodo]
  );

  return (
    <form onSubmit={handleSubmit} aria-label="Add new todo">
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Add a new task..."
        aria-label="New todo text"
        required
      />
      <button type="submit" aria-label="Add task">
        Add Task
      </button>
    </form>
  );
};

export default React.memo(AddTodoForm);