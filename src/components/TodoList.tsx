import { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, CheckCircle2, Circle, Calendar, Settings, CalendarDays, List } from 'lucide-react';
import { supabase, type Todo, type Label } from '../lib/supabase';
import TodoForm from './TodoForm';
import LabelManager from './LabelManager';
import CalendarView from './Calendar';

export default function TodoList() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [labels, setLabels] = useState<Label[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTodo, setSelectedTodo] = useState<Todo | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showLabelManager, setShowLabelManager] = useState(false);
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [completedTodos, setCompletedTodos] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchTodos();
    fetchLabels();
    const todoSubscription = supabase
      .channel('todos')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'todos' },
        () => {
          fetchTodos();
        }
      )
      .subscribe();

    const labelSubscription = supabase
      .channel('labels')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'labels' },
        () => {
          fetchLabels();
        }
      )
      .subscribe();

    return () => {
      todoSubscription.unsubscribe();
      labelSubscription.unsubscribe();
    };
  }, []);

  const fetchTodos = async () => {
    const { data, error } = await supabase
      .from('todos')
      .select('*')
      .order('due_date', { ascending: true, nullsFirst: false })
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching todos:', error);
    } else {
      setTodos(data || []);
    }
    setLoading(false);
  };

  const fetchLabels = async () => {
    const { data, error } = await supabase
      .from('labels')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error fetching labels:', error);
    } else {
      setLabels(data || []);
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('todos').delete().eq('id', id);
    if (error) {
      console.error('Error deleting todo:', error);
    } else {
      setTodos(todos.filter((todo) => todo.id !== id));
    }
  };

  const handleToggleComplete = async (todo: Todo) => {
    if (!todo.completed) {
      setCompletedTodos(prev => new Set(prev).add(todo.id));
      setTimeout(() => {
        setCompletedTodos(prev => {
          const next = new Set(prev);
          next.delete(todo.id);
          return next;
        });
      }, 400);
    }

    const { error } = await supabase
      .from('todos')
      .update({ completed: !todo.completed })
      .eq('id', todo.id);

    if (error) {
      console.error('Error updating todo:', error);
    } else {
      setTodos(
        todos.map((t) => (t.id === todo.id ? { ...t, completed: !t.completed } : t))
      );
    }
  };

  const handleEdit = (todo: Todo) => {
    setSelectedTodo(todo);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setSelectedTodo(null);
    fetchTodos();
  };

  const handleAddNew = () => {
    setSelectedTodo(null);
    setShowForm(true);
  };

  const handleCloseLabelManager = () => {
    setShowLabelManager(false);
    fetchLabels();
  };

  const handleDateClick = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;
    setSelectedTodo({
      id: '',
      title: '',
      content: '',
      due_date: dateStr,
      completed: false,
      created_at: '',
      updated_at: '',
      label_id: null,
    } as Todo);
    setShowForm(true);
  };

  const isOverdue = (dueDate: string | null) => {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date() && new Date(dueDate).toDateString() !== new Date().toDateString();
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('ja-JP', { month: 'short', day: 'numeric' });
  };

  const formatDateRange = (startDate: string | null, endDate: string | null) => {
    if (startDate && endDate) {
      return `${formatDate(startDate)} 〜 ${formatDate(endDate)}`;
    } else if (endDate) {
      return formatDate(endDate);
    }
    return '';
  };

  const filteredTodos = selectedLabel
    ? todos.filter((todo) => todo.label_id === selectedLabel)
    : todos;

  const getLabelForTodo = (labelId: string | null) => {
    if (!labelId) return null;
    return labels.find((label) => label.id === labelId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-cyan-100 to-emerald-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            My Todo List
          </h1>
          <p className="text-gray-600 text-sm">
            {todos.length} 件のタスク
          </p>
        </div>

        <div className="flex gap-3 mb-6">
          <button
            onClick={handleAddNew}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 font-medium shadow-sm"
          >
            <Plus size={20} />
            新しいタスクを追加
          </button>
          <button
            onClick={() => setViewMode(viewMode === 'list' ? 'calendar' : 'list')}
            className="px-6 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200 font-medium shadow-sm flex items-center gap-2"
          >
            {viewMode === 'list' ? (
              <>
                <CalendarDays size={20} />
                カレンダー
              </>
            ) : (
              <>
                <List size={20} />
                リスト
              </>
            )}
          </button>
        </div>

        <div className="mb-6 bg-white rounded-lg shadow-sm p-4 border border-gray-200">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-gray-700">ラベルでフィルター</span>
            <button
              onClick={() => setShowLabelManager(true)}
              className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Settings size={16} />
              ラベル管理
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedLabel(null)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                selectedLabel === null
                  ? 'bg-gray-800 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              すべて
            </button>
            {labels.map((label) => (
              <button
                key={label.id}
                onClick={() => setSelectedLabel(label.id)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors duration-200"
                style={{
                  backgroundColor: selectedLabel === label.id ? label.color : 'white',
                  color: selectedLabel === label.id ? 'white' : label.color,
                  borderColor: label.color,
                  borderWidth: '2px',
                  borderStyle: 'solid',
                }}
              >
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: selectedLabel === label.id ? 'white' : label.color }}
                />
                {label.name}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600 text-sm">読み込み中...</p>
          </div>
        ) : viewMode === 'calendar' ? (
          <CalendarView
            todos={filteredTodos}
            labels={labels}
            onDateClick={handleDateClick}
            onTodoClick={handleEdit}
          />
        ) : filteredTodos.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center border border-gray-200">
            <div className="text-6xl mb-4">📝</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              タスクがありません
            </h2>
            <p className="text-gray-600">
              上のボタンからタスクを追加してみましょう！
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTodos.map((todo, index) => (
              <div
                key={todo.id}
                className={`bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-200 p-4 flex items-start gap-3 border-l-4 animate-fade-in-up ${
                  todo.completed ? 'opacity-60' : ''
                }`}
                style={{
                  borderLeftColor: getLabelForTodo(todo.label_id)?.color || '#E5E7EB',
                  animationDelay: `${index * 50}ms`,
                }}
              >
                <button
                  onClick={() => handleToggleComplete(todo)}
                  className={`flex-shrink-0 mt-1 text-gray-400 hover:text-green-600 transition-colors duration-200 ${
                    completedTodos.has(todo.id) ? 'animate-bounce-check' : ''
                  }`}
                >
                  {todo.completed ? (
                    <CheckCircle2 size={24} className="text-green-500" />
                  ) : (
                    <Circle size={24} />
                  )}
                </button>

                <div
                  onClick={() => handleEdit(todo)}
                  className="flex-1 min-w-0 cursor-pointer"
                >
                  <h3
                    className={`text-lg font-semibold text-gray-800 break-words ${
                      todo.completed ? 'line-through text-gray-500' : ''
                    }`}
                  >
                    {todo.title}
                  </h3>
                  {getLabelForTodo(todo.label_id) && (
                    <div className="flex items-center gap-2 mt-2">
                      <span
                        className="px-3 py-1.5 rounded-full text-sm font-bold text-white shadow-md"
                        style={{ backgroundColor: getLabelForTodo(todo.label_id)?.color }}
                      >
                        {getLabelForTodo(todo.label_id)?.name}
                      </span>
                    </div>
                  )}
                  {todo.content && (
                    <p className="text-gray-600 text-sm mt-1 line-clamp-2">
                      {todo.content}
                    </p>
                  )}
                  {((todo as any).start_date || todo.due_date) && (
                    <div
                      className={`flex items-center gap-1 mt-2 text-sm font-medium ${
                        isOverdue(todo.due_date)
                          ? 'text-red-600'
                          : 'text-gray-500'
                      }`}
                    >
                      <Calendar size={16} />
                      {formatDateRange((todo as any).start_date, todo.due_date)}
                      {isOverdue(todo.due_date) && (
                        <span className="ml-1 px-2 py-0.5 bg-red-100 text-red-700 rounded text-xs font-semibold">
                          期限切れ
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => handleDelete(todo.id)}
                  className="flex-shrink-0 p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200 hover:rotate-12"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {showForm && (
        <TodoForm todo={selectedTodo} onClose={handleCloseForm} />
      )}

      {showLabelManager && (
        <LabelManager onClose={handleCloseLabelManager} />
      )}
    </div>
  );
}
