import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { setToken } from '../lib/api';

export default function GoogleCallbackPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    const token = params.get('token');
    const error = params.get('error');

    if (error || !token) {
      showToast('فشل تسجيل الدخول عبر Google', 'error');
      navigate('/login', { replace: true });
      return;
    }

    const complete = async () => {
      setToken(token);
      await refreshUser();
      showToast('تم تسجيل الدخول عبر Google بنجاح', 'success');
      navigate('/dashboard', { replace: true });
    };

    void complete();
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#010101] text-[#C7DBF3]">
      <div className="text-center space-y-3">
        <div className="w-10 h-10 rounded-full border-4 border-[#C7DBF3]/30 border-t-[#407BFF] animate-spin mx-auto" />
        <p className="text-sm font-bold">جاري إتمام تسجيل الدخول عبر Google...</p>
      </div>
    </div>
  );
}
