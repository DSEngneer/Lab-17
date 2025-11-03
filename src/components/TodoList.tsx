import React from 'react';
import useTodos from '../hooks/useTodos';
import TodoItem from './TodoItem';
import AddTodoForm from './AddTodoForm';

const TodoList: React.FC = () => {
  const {
    todos,
    isLoading,
    error,
    addTodo,
    deleteTodo,
    toggleTodo,
    editTodoTitle,
    currentPage,
    limitPerPage,
    totalTodos,
    goToNextPage,
    goToPrevPage,
    setLimit,
    setSearchTerm,
  } = useTodos();

  if (isLoading) return <p aria-live="polite">Loading tasks...</p>;
  if (error) return <p role="alert">Error: {error}</p>;

  return (
    <section aria-labelledby="todo-heading">
      <h1 id="todo-heading">TODO LIST</h1>

      <input
        type="search"
        placeholder="Search todos..."
        onChange={(e) => setSearchTerm(e.target.value)}
        aria-label="Search todos"
      />

      <AddTodoForm onAddTodo={addTodo} />

      <ul role="list" aria-label="Todo items">
        {todos.map((todo) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onToggleComplete={toggleTodo}
            onDeleteTodo={deleteTodo}
            onEditTodo={editTodoTitle}
          />
        ))}
      </ul>

      {todos.length === 0 && (
        <p aria-live="polite">No tasks found. Add one or adjust your search!</p>
      )}

      <nav aria-label="Pagination" className="pagination">
        <button onClick={goToPrevPage} disabled={currentPage === 1}>
          Previous
        </button>

        <span aria-live="polite">
          Page {currentPage} of {Math.ceil(totalTodos / limitPerPage)}
        </span>

        <button
          onClick={goToNextPage}
          disabled={currentPage * limitPerPage >= totalTodos}
        >
          Next
        </button>

        <label>
          <span className="visually-hidden">Tasks per page</span>
          <select
            value={limitPerPage}
            onChange={(e) => setLimit(Number(e.target.value))}
            aria-label="Tasks per page"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
          </select>
        </label>
      </nav>
    </section>
  );
};

export default React.memo(TodoList);