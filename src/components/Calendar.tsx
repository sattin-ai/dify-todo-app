import { useState } from 'react';
import { ChevronLeft, ChevronRight, X, Calendar as CalendarIcon } from 'lucide-react';
import { supabase, type Todo, type Label } from '../lib/supabase';

interface CalendarProps {
  todos: Todo[];
  labels: Label[];
  onDateClick: (date: Date) => void;
  onTodoClick: (todo: Todo) => void;
}

export default function Calendar({ todos, labels, onDateClick, onTodoClick }: CalendarProps) {
  const [selectedTodo, setSelectedTodo] = useState<Todo | null>(null);
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay();

  const previousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const getTodosForDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;

    return todos.filter(todo => {
      const startDate = (todo as any).start_date;
      const endDate = todo.due_date;

      if (startDate && endDate) {
        return dateStr >= startDate && dateStr <= endDate;
      } else if (endDate) {
        return dateStr === endDate;
      }
      return false;
    });
  };

  const getDatePosition = (date: Date, startDate: string, endDate: string) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;

    const isStart = dateStr === startDate;
    const isEnd = dateStr === endDate;
    const isMiddle = dateStr > startDate && dateStr < endDate;

    return { isStart, isEnd, isMiddle, isSingle: isStart && isEnd };
  };

  const getLabelForTodo = (labelId: string | null) => {
    if (!labelId) return null;
    return labels.find((label) => label.id === labelId);
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isOverdue = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  };

  const days = [];
  for (let i = 0; i < startingDayOfWeek; i++) {
    days.push(<div key={`empty-${i}`} className="h-24 sm:h-28 border-r border-b border-gray-200 bg-gray-50" />);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const dayTodos = getTodosForDate(date);
    const today = isToday(date);
    const overdue = isOverdue(date);

    days.push(
      <div
        key={day}
        onClick={() => onDateClick(date)}
        className={`relative h-24 sm:h-28 border-r border-b border-gray-200 p-2 transition-all cursor-pointer hover:shadow-lg hover:-translate-y-0.5 ${
          today ? 'bg-blue-50' : 'bg-white hover:bg-gray-50'
        } ${overdue ? 'bg-red-50' : ''}`}
      >
        <div className={`text-lg sm:text-xl font-bold mb-1 ${today ? 'text-blue-600' : 'text-gray-900'}`}>
          {day}
        </div>
        <div className="space-y-1 overflow-y-auto max-h-16 sm:max-h-20">
          {dayTodos.slice(0, 3).map((todo) => {
            const label = getLabelForTodo(todo.label_id);
            const startDate = (todo as any).start_date;
            const endDate = todo.due_date;
            const position = startDate && endDate ? getDatePosition(date, startDate, endDate) : { isSingle: true, isStart: false, isEnd: false, isMiddle: false };

            return (
              <div
                key={todo.id}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedTodo(todo);
                }}
                className={`text-xs px-1.5 py-1 truncate transition-all relative cursor-pointer font-medium hover:shadow-md hover:-translate-y-0.5 ${
                  position.isSingle ? 'rounded' :
                  position.isStart ? 'rounded-l' :
                  position.isEnd ? 'rounded-r' : ''
                }`}
                style={{
                  backgroundColor: label ? `${label.color}20` : '#F3F4F6',
                  color: label ? label.color : '#6B7280',
                  borderLeft: position.isStart || position.isSingle ? `3px solid ${label?.color || '#9CA3AF'}` : 'none',
                  borderRight: position.isEnd && !position.isSingle ? `3px solid ${label?.color || '#9CA3AF'}` : 'none',
                }}
              >
                <span className={todo.completed ? 'line-through opacity-70' : ''}>
                  {position.isStart || position.isSingle ? todo.title : ''}
                </span>
                {position.isMiddle && (
                  <div
                    className="absolute inset-0 rounded"
                    style={{
                      backgroundColor: label ? label.color : '#9CA3AF',
                    }}
                  />
                )}
              </div>
            );
          })}
          {dayTodos.length > 3 && (
            <div className="text-xs text-gray-500 px-1.5">
              +{dayTodos.length - 3} 件
            </div>
          )}
        </div>
      </div>
    );
  }

  const weekDays = ['日', '月', '火', '水', '木', '金', '土'];
  const monthNames = [
    '1月', '2月', '3月', '4月', '5月', '6月',
    '7月', '8月', '9月', '10月', '11月', '12月'
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 border border-gray-200">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-gray-900">
          {year}年 {monthNames[month]}
        </h2>
        <div className="flex gap-2">
          <button
            onClick={previousMonth}
            className="p-2 bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg transition-all transform hover:scale-110 hover:shadow-md"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={nextMonth}
            className="p-2 bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg transition-all transform hover:scale-110 hover:shadow-md"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-0 mb-2">
        {weekDays.map((day, index) => (
          <div
            key={day}
            className={`text-center text-sm font-semibold py-2 ${
              index === 0 ? 'text-red-600' : index === 6 ? 'text-blue-600' : 'text-gray-700'
            }`}
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-0 border-t border-l border-gray-200">
        {days}
      </div>

      {selectedTodo && (
        <TodoEditModal
          todo={selectedTodo}
          labels={labels}
          onClose={() => setSelectedTodo(null)}
          onEdit={() => onTodoClick(selectedTodo)}
        />
      )}
    </div>
  );
}

interface TodoEditModalProps {
  todo: Todo;
  labels: Label[];
  onClose: () => void;
  onEdit: () => void;
}

function TodoEditModal({ todo, labels, onClose, onEdit }: TodoEditModalProps) {
  const [startDate, setStartDate] = useState((todo as any).start_date || '');
  const [endDate, setEndDate] = useState(todo.due_date || '');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const { error } = await supabase
      .from('todos')
      .update({
        start_date: startDate || null,
        due_date: endDate || null,
      })
      .eq('id', todo.id);

    if (error) {
      console.error('Error updating todo:', error);
    } else {
      onClose();
    }
  };

  const label = labels.find((l) => l.id === todo.label_id);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" onClick={onClose}>
      <div
        className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md animate-fade-in-up border border-gray-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-gray-900">日付を変更</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-all text-gray-400 hover:text-gray-600 hover:rotate-90"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <div className="flex items-start gap-2">
            <div className="flex-1">
              <h4 className="font-semibold text-gray-800">{todo.title}</h4>
              {label && (
                <span
                  className="inline-block px-2 py-1 rounded text-xs font-medium mt-2"
                  style={{
                    backgroundColor: `${label.color}20`,
                    color: label.color
                  }}
                >
                  {label.name}
                </span>
              )}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              開始日
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              期限日 *
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onEdit}
              className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all transform hover:scale-105 font-medium"
            >
              詳細編集
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all transform hover:scale-105 font-medium"
            >
              保存
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
