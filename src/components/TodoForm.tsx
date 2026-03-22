import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { supabase, type Todo, type Label } from '../lib/supabase';

interface TodoFormProps {
  todo: Todo | null;
  onClose: () => void;
}

export default function TodoForm({ todo, onClose }: TodoFormProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [startDate, setStartDate] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [selectedLabelId, setSelectedLabelId] = useState<string | null>(null);
  const [labels, setLabels] = useState<Label[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchLabels();

    const labelSubscription = supabase
      .channel('labels_form')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'labels' },
        () => {
          fetchLabels();
        }
      )
      .subscribe();

    return () => {
      labelSubscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (todo) {
      setTitle(todo.title);
      setContent(todo.content);
      setStartDate((todo as any).start_date || '');
      setDueDate(todo.due_date || '');
      setSelectedLabelId(todo.label_id);
    } else {
      setTitle('');
      setContent('');
      setStartDate('');
      setDueDate('');
      setSelectedLabelId(null);
    }
  }, [todo]);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const todoData = {
      title,
      content,
      start_date: startDate || null,
      due_date: dueDate || null,
      label_id: selectedLabelId,
      updated_at: new Date().toISOString(),
    };

    if (todo) {
      const { error } = await supabase
        .from('todos')
        .update(todoData)
        .eq('id', todo.id);

      if (error) {
        console.error('Error updating todo:', error);
      }
    } else {
      const { error } = await supabase.from('todos').insert([todoData]);

      if (error) {
        console.error('Error creating todo:', error);
      }
    }

    setSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 animate-fade-in-scale">
      <div className="bg-white rounded-xl shadow-lg max-w-md w-full animate-fade-in-scale border border-gray-200">
        <div className="flex items-center justify-between p-6 bg-white border-b border-gray-200 rounded-t-xl">
          <h2 className="text-2xl font-bold text-gray-900">
            {todo ? 'Todoを編集' : '新しいTodo'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-all text-gray-400 hover:text-gray-600 hover:rotate-90"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              タイトル *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              placeholder="タイトルを入力"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              内容
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none"
              placeholder="内容を入力"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                開始日
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                終了日
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              ラベル
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {labels.map((label) => (
                <button
                  key={label.id}
                  type="button"
                  onClick={() => setSelectedLabelId(label.id)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition-all duration-300 hover:scale-105 active:scale-95"
                  style={{
                    borderColor: selectedLabelId === label.id ? label.color : '#E5E7EB',
                    backgroundColor: selectedLabelId === label.id ? `${label.color}15` : 'transparent',
                    color: selectedLabelId === label.id ? label.color : '#374151',
                  }}
                >
                  <div
                    className="w-3 h-3 rounded"
                    style={{ backgroundColor: label.color }}
                  />
                  <span className="text-sm font-medium">{label.name}</span>
                </button>
              ))}
            </div>
            {selectedLabelId && (
              <button
                type="button"
                onClick={() => setSelectedLabelId(null)}
                className="text-xs text-gray-500 hover:text-gray-700"
              >
                ラベルをクリア
              </button>
            )}
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all duration-300 hover:scale-105 active:scale-95"
            >
              キャンセル
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-300 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? '保存中...' : todo ? '更新' : '作成'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
