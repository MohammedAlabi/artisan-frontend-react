import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-8 text-center shadow-sm space-y-4">
        <img src="/logo.svg" alt="Artisan" className="w-14 h-14 mx-auto" />
        <p className="text-5xl font-extrabold text-[#2761BA]">404</p>
        <h1 className="text-xl font-extrabold text-slate-900">الصفحة غير موجودة</h1>
        <p className="text-sm text-slate-500">
          عذراً، الصفحة التي تحاول الوصول إليها غير متوفرة أو تم نقلها.
        </p>
        <div className="pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl bg-[#2761BA] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1d4d96] transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
            العودة إلى الرئيسية
          </Link>
        </div>
      </div>
    </div>
  );
}
