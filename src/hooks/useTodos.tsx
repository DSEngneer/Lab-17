import { useState, useEffect, useMemo, useCallback } from 'react';

export interface Todo {
  id: number;
  todo: string;
  completed: boolean;
  userId: number;
}

interface UseTodosReturn {
  todos: Todo[];
  isLoading: boolean;
  error: string | null;
  currentPage: number;
  limitPerPage: number;
  totalTodos: number;
  searchTerm: string;
  addTodo: (text: string) => Promise<void>;
  deleteTodo: (id: number) => Promise<void>;
  toggleTodo: (id: number) => Promise<void>;
  editTodoTitle: (id: number, newTitle: string) => Promise<void>;
  goToNextPage: () => void;
  goToPrevPage: () => void;
  setLimit: (limit: number) => void;
  setSearchTerm: (term: string) => void;
}

const API_BASE = 'https://dummyjson.com/todos';

export const useTodos = (): UseTodosReturn => {
  const [allTodos, setAllTodos] = useState<Todo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [limitPerPage, setLimitPerPage] = useState(10);
  const [totalTodos, setTotalTodos] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchTodos = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const skip = (currentPage - 1) * limitPerPage;
      const res = await fetch(`${API_BASE}?limit=${limitPerPage}&skip=${skip}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setAllTodos(data.todos);
      setTotalTodos(data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch todos');
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, limitPerPage]);

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  const filteredTodos = useMemo(() => {
    if (!searchTerm) return allTodos;
    const term = searchTerm.toLowerCase();
    return allTodos.filter((t) => t.todo.toLowerCase().includes(term));
  }, [allTodos, searchTerm]);

  const paginatedTodos = useMemo(() => {
    const start = (currentPage - 1) * limitPerPage;
    return filteredTodos.slice(start, start + limitPerPage);
  }, [filteredTodos, currentPage, limitPerPage]);

  const addTodo = useCallback(async (text: string) => {
    const tempId = Date.now();
    const newTodo: Todo = { id: tempId, todo: text, completed: false, userId: 1 };
    setAllTodos((prev) => [...prev, newTodo]);

    try {
      const res = await fetch(`${API_BASE}/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTodo),
      });
      const data = await res.json();
      setAllTodos((prev) => prev.map((t) => (t.id === tempId ? data : t)));
    } catch {
      setError('Failed to add todo');
      setAllTodos((prev) => prev.filter((t) => t.id !== tempId));
    }
  }, []);

  const deleteTodo = useCallback(async (id: number) => {
    setAllTodos((prev) => prev.filter((t) => t.id !== id));
    try {
      await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
    } catch {
      setError('Failed to delete');
      fetchTodos();
    }
  }, [fetchTodos]);

  const toggleTodo = useCallback(async (id: number) => {
    setAllTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
    try {
      await fetch(`${API_BASE}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !allTodos.find((t) => t.id === id)?.completed }),
      });
    } catch {
      setError('Failed to update');
      fetchTodos();
    }
  }, [allTodos, fetchTodos]);

  const editTodoTitle = useCallback(async (id: number, newTitle: string) => {
    setAllTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, todo: newTitle } : t))
    );
    try {
      await fetch(`${API_BASE}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ todo: newTitle }),
      });
    } catch {
      setError('Failed to edit');
      fetchTodos();
    }
  }, [fetchTodos]);

  const goToNextPage = useCallback(() => {
    if (currentPage * limitPerPage < totalTodos) {
      setCurrentPage((p) => p + 1);
    }
  }, [currentPage, limitPerPage, totalTodos]);

  const goToPrevPage = useCallback(() => {
    if (currentPage > 1) setCurrentPage((p) => p - 1);
  }, [currentPage]);

  const setLimit = useCallback((limit: number) => {
    setLimitPerPage(limit);
    setCurrentPage(1);
  }, []);

  return {
    todos: paginatedTodos,
    isLoading,
    error,
    currentPage,
    limitPerPage,
    totalTodos,
    searchTerm,
    addTodo,
    deleteTodo,
    toggleTodo,
    editTodoTitle,
    goToNextPage,
    goToPrevPage,
    setLimit,
    setSearchTerm,
  };
};

export default useTodos;