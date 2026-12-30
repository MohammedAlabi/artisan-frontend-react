import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, User, Mail, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ApiError } from '../lib/api';

const AVATAR_INDICES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export default function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [avatarIndex, setAvatarIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleGoogleRegister = () => {
    const googleUrl = import.meta.env.VITE_GOOGLE_AUTH_URL;
    if (googleUrl) {
      window.location.href = googleUrl;
    } else {
      showToast('التسجيل عبر Google يتطلب تفعيل مسار OAuth في باك اند Rust أولاً', 'info');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError('يجب أن تتكون كلمة المرور من 8 أحرف على الأقل');
      return;
    }
    setSubmitting(true);
    try {
      await register(name.trim(), email.trim(), password, avatarIndex);
      showToast('تم إنشاء الحساب بنجاح، مرحباً بك!', 'success');
      navigate('/dashboard');
    } catch (err) {
      if (err instanceof ApiError) {
        const details = err.errors ? Object.values(err.errors).flat().join(' — ') : '';
        setError(details || err.message);
      } else {
        setError('تعذر الاتصال بالخادم، تأكد من تشغيل الباك اند على المنفذ 8000');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#010101] via-[#0c192c] to-[#010101] p-4">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-[#C7DBF3]/40 p-8">
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center gap-2.5 mb-3">
            <img src="/logos/logo-blue.svg" alt="Artisan" className="w-11 h-11" />
            <span className="text-2xl font-extrabold text-slate-900">ARTISAN</span>
          </Link>
          <h1 className="text-xl font-bold text-slate-900">إنشاء حساب جديد</h1>
          <p className="text-sm text-slate-500 mt-1">اختر صورتك الرمزية وابدأ إدارة مشاريعك</p>
        </div>

        {error && (
          <div className="mb-5 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Avatar Picker */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">اختر الصورة الرمزية</label>
            <div className="grid grid-cols-5 gap-2.5">
              {AVATAR_INDICES.map((idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setAvatarIndex(idx)}
                  className={`p-1.5 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-center ${
                    avatarIndex === idx
                      ? 'border-[#2761BA] bg-blue-50 scale-105 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300 bg-slate-50'
                  }`}
                >
                  <img
                    src={`/avatars/${idx}.png`}
                    alt={`Avatar ${idx}`}
                    className="w-11 h-11 rounded-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">الاسم الكامل</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="أحمد محمد"
                className="w-full rounded-xl border border-slate-300 bg-slate-50/50 pr-10 pl-4 py-2.5 text-sm focus:bg-white focus:border-[#2761BA] focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">البريد الإلكتروني</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full rounded-xl border border-slate-300 bg-slate-50/50 pr-10 pl-4 py-2.5 text-sm focus:bg-white focus:border-[#2761BA] focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">كلمة المرور</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="8 أحرف على الأقل"
                className="w-full rounded-xl border border-slate-300 bg-slate-50/50 pr-10 pl-4 py-2.5 text-sm focus:bg-white focus:border-[#2761BA] focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#2761BA] py-3 text-sm font-bold text-white shadow-md shadow-blue-600/20 hover:bg-[#1d4d96] disabled:opacity-60 transition-all cursor-pointer mt-2"
          >
            <UserPlus className="w-4 h-4" />
            {submitting ? 'جاري إنشاء الحساب...' : 'إنشاء الحساب'}
          </button>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-slate-200" />
            <span className="mx-3 text-xs text-slate-400 font-medium">أو</span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

          <button
            type="button"
            onClick={handleGoogleRegister}
            className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer"
          >
            <img src="/assets/icons8-google 1.svg" alt="Google" className="w-5 h-5" />
            التسجيل باستخدام Google
          </button>
        </form>

        <p className="text-center text-sm text-slate-600 mt-6">
          لديك حساب بالفعل؟{' '}
          <Link to="/login" className="font-bold text-[#2761BA] hover:underline">
            تسجيل الدخول
          </Link>
        </p>
      </div>
    </div>
  );
}
