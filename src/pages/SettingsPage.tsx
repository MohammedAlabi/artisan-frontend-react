import { useState, type FormEvent } from 'react';
import { Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ApiError, profileApi } from '../lib/api';

const AVATAR_INDICES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export default function SettingsPage() {
  const { user, setUser } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name ?? '');
  const [avatarIndex, setAvatarIndex] = useState(user?.avatar_index ?? 0);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await profileApi.update({
        name: name.trim(),
        avatar_index: avatarIndex,
      });
      setUser(updated);
      showToast('تم تحديث ملفك الشخصي بنجاح', 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'تعذر تحديث الملف الشخصي', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">إعدادات الحساب</h1>
        <p className="text-sm text-slate-500 mt-1">حدّث اسمك وصورتك الرمزية في ARTISAN</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-6"
      >
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-3">الصورة الرمزية</label>
          <div className="grid grid-cols-5 gap-3">
            {AVATAR_INDICES.map((idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setAvatarIndex(idx)}
                className={`p-2 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-center ${
                  avatarIndex === idx
                    ? 'border-[#2761BA] bg-blue-50 scale-105 shadow-sm'
                    : 'border-slate-200 hover:border-slate-300 bg-slate-50'
                }`}
              >
                <img
                  src={`/avatars/${idx}.png`}
                  alt={`Avatar ${idx}`}
                  className="w-12 h-12 rounded-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">الاسم الكامل</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-[#2761BA] outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">البريد الإلكتروني</label>
          <input
            type="email"
            disabled
            value={user?.email ?? ''}
            className="w-full rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-sm text-slate-500"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#2761BA] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#1d4d96] disabled:opacity-60 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {saving ? 'جاري الحفظ...' : 'حفظ التغييرات'}
        </button>
      </form>
    </div>
  );
}
