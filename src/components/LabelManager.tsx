import { useState, useEffect } from 'react';
import { X, Plus, Trash2, CreditCard as Edit2, Check } from 'lucide-react';
import { supabase, type Label } from '../lib/supabase';

interface LabelManagerProps {
  onClose: () => void;
}

export default function LabelManager({ onClose }: LabelManagerProps) {
  const [labels, setLabels] = useState<Label[]>([]);
  const [newLabelName, setNewLabelName] = useState('');
  const [newLabelColor, setNewLabelColor] = useState('#3B82F6');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState('');

  useEffect(() => {
    fetchLabels();
  }, []);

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

  const handleAddLabel = async () => {
    if (!newLabelName.trim()) return;

    const { error } = await supabase
      .from('labels')
      .insert([{ name: newLabelName.trim(), color: newLabelColor }]);

    if (error) {
      console.error('Error adding label:', error);
      alert('ラベルの追加に失敗しました');
    } else {
      setNewLabelName('');
      setNewLabelColor('#3B82F6');
      fetchLabels();
    }
  };

  const handleDeleteLabel = async (id: string) => {
    const { error } = await supabase.from('labels').delete().eq('id', id);

    if (error) {
      console.error('Error deleting label:', error);
      alert('ラベルの削除に失敗しました');
    } else {
      fetchLabels();
    }
  };

  const handleStartEdit = (label: Label) => {
    setEditingId(label.id);
    setEditName(label.name);
    setEditColor(label.color);
  };

  const handleSaveEdit = async () => {
    if (!editingId || !editName.trim()) return;

    const { error } = await supabase
      .from('labels')
      .update({ name: editName.trim(), color: editColor })
      .eq('id', editingId);

    if (error) {
      console.error('Error updating label:', error);
      alert('ラベルの更新に失敗しました');
    } else {
      setEditingId(null);
      setEditName('');
      setEditColor('');
      fetchLabels();
    }
  };

  const PRESET_COLORS = [
    '#EF4444', '#F97316', '#F59E0B', '#EAB308', '#84CC16',
    '#10B981', '#06B6D4', '#3B82F6', '#6366F1', '#8B5CF6',
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-gray-200">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-xl">
          <h2 className="text-2xl font-bold text-gray-900">ラベル管理</h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all hover:rotate-90"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6">
          <div className="mb-6 bg-gray-50 p-4 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">新しいラベルを追加</h3>
            <div className="space-y-3">
              <input
                type="text"
                value={newLabelName}
                onChange={(e) => setNewLabelName(e.target.value)}
                placeholder="ラベル名を入力"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  カラーを選択
                </label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {PRESET_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setNewLabelColor(color)}
                      className="w-10 h-10 rounded-lg border-2 transition-all hover:scale-110"
                      style={{
                        backgroundColor: color,
                        borderColor: newLabelColor === color ? '#1F2937' : color,
                      }}
                    />
                  ))}
                </div>
                <input
                  type="color"
                  value={newLabelColor}
                  onChange={(e) => setNewLabelColor(e.target.value)}
                  className="w-full h-10 rounded-lg cursor-pointer"
                />
              </div>
              <button
                onClick={handleAddLabel}
                disabled={!newLabelName.trim()}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
              >
                <Plus size={20} />
                追加
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">登録済みラベル</h3>
            <div className="space-y-2">
              {labels.length === 0 ? (
                <p className="text-gray-500 text-center py-4">ラベルがありません</p>
              ) : (
                labels.map((label) => (
                  <div
                    key={label.id}
                    className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-all hover:shadow-md hover:-translate-y-0.5"
                  >
                    {editingId === label.id ? (
                      <>
                        <input
                          type="color"
                          value={editColor}
                          onChange={(e) => setEditColor(e.target.value)}
                          className="w-10 h-10 rounded cursor-pointer"
                        />
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                        />
                        <button
                          onClick={handleSaveEdit}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                        >
                          <Check size={20} />
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="p-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-all hover:rotate-90"
                        >
                          <X size={20} />
                        </button>
                      </>
                    ) : (
                      <>
                        <div
                          className="w-10 h-10 rounded flex-shrink-0"
                          style={{ backgroundColor: label.color }}
                        />
                        <span className="flex-1 font-medium text-gray-800">{label.name}</span>
                        <button
                          onClick={() => handleStartEdit(label)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          onClick={() => handleDeleteLabel(label.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all hover:rotate-12"
                        >
                          <Trash2 size={18} />
                        </button>
                      </>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
