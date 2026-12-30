import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, Mail, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ApiError } from '../lib/api';

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleGoogleLogin = () => {
    const googleUrl = import.meta.env.VITE_GOOGLE_AUTH_URL;
    if (googleUrl) {
      window.location.href = googleUrl;
    } else {
      showToast('تسجيل الدخول عبر Google يتطلب تفعيل مسار OAuth في باك اند Rust أولاً', 'info');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      showToast('تم تسجيل الدخول بنجاح', 'success');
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
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-[#C7DBF3]/40 p-8">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2.5 mb-3">
            <img src="/logos/logo-blue.svg" alt="Artisan" className="w-11 h-11" />
            <span className="text-2xl font-extrabold text-slate-900">ARTISAN</span>
          </Link>
          <h1 className="text-xl font-bold text-slate-900">مرحباً بعودتك</h1>
          <p className="text-sm text-slate-500 mt-1">سجّل دخولك لمتابعة مشاريعك ومهامك</p>
        </div>

        {error && (
          <div className="mb-5 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-300 bg-slate-50/50 pr-10 pl-4 py-2.5 text-sm focus:bg-white focus:border-[#2761BA] focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#2761BA] py-3 text-sm font-bold text-white shadow-md shadow-blue-600/20 hover:bg-[#1d4d96] disabled:opacity-60 transition-all cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            {submitting ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول'}
          </button>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-slate-200" />
            <span className="mx-3 text-xs text-slate-400 font-medium">أو</span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer"
          >
            <img src="/assets/icons8-google 1.svg" alt="Google" className="w-5 h-5" />
            المتابعة باستخدام Google
          </button>
        </form>

        <p className="text-center text-sm text-slate-600 mt-6">
          ليس لديك حساب؟{' '}
          <Link to="/register" className="font-bold text-[#2761BA] hover:underline">
            إنشاء حساب جديد
          </Link>
        </p>
      </div>
    </div>
  );
}
