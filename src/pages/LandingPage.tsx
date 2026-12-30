import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, FolderKanban, Layers, ShieldCheck, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const features = [
  {
    icon: FolderKanban,
    title: 'إدارة مشاريع متكاملة',
    description: 'تابع جميع مشاريعك، حالاتها، ومواعيد تسليمها من لوحة واحدة واضحة وسريعة.',
    color: 'text-[#2761BA] bg-blue-50',
  },
  {
    icon: Layers,
    title: 'سبرنتات ومهام منظمة',
    description: 'قسّم العمل إلى سبرنتات مرنة وأسند المهام لأعضاء الفريق مع تتبع فوري للتقدم.',
    color: 'text-emerald-600 bg-emerald-50',
  },
  {
    icon: Users,
    title: 'صلاحيات ودعوات فورية',
    description: 'ادعُ أعضاء فريقك بالبريد الإلكتروني وحدد الأدوار (مالك، مدير، عضو) بدقة.',
    color: 'text-purple-600 bg-purple-50',
  },
  {
    icon: ShieldCheck,
    title: 'أداء فائق وأمان عالٍ',
    description: 'مدعوم بباك اند Rust سريع وآمن مع إشعارات فورية وتجربة مستخدم سلسة على كل الشاشات.',
    color: 'text-orange-600 bg-orange-50',
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-blue-50/40">
      {/* Navbar */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <img src="/logo.svg" alt="Artisan" className="w-9 h-9" />
            <span className="text-xl font-extrabold tracking-tight text-slate-900">ARTISAN</span>
          </Link>
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-[#2761BA] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#1d4d96] transition-colors"
              >
                لوحة التحكم
                <ArrowLeft className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  تسجيل الدخول
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2761BA] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#1d4d96] transition-colors"
                >
                  ابدأ مجاناً
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 lg:pt-24 lg:pb-28">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 border border-blue-200/80 px-4 py-1.5 text-xs font-bold text-[#2761BA]">
              <CheckCircle2 className="w-4 h-4" />
              منصة إدارة المشاريع الحديثة للفرق العربية
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 leading-tight">
              نظّم مشاريعك وفريقك
              <span className="block text-[#2761BA] mt-1">بكل احترافية وسلاسة</span>
            </h1>
            <p className="text-lg text-slate-600 leading-relaxed max-w-xl">
              ARTISAN يمنحك مساحة عمل متكاملة لإدارة المشاريع، تخطيط السبرنتات، توزيع المهام، ومتابعة
              مؤشرات الأداء لحظة بلحظة في واجهة عربية سريعة ومريحة.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to={isAuthenticated ? '/dashboard' : '/register'}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2761BA] px-7 py-3.5 text-base font-bold text-white shadow-lg shadow-blue-600/20 hover:bg-[#1d4d96] transition-all"
              >
                {isAuthenticated ? 'الانتقال إلى مساحة العمل' : 'أنشئ حسابك الآن'}
                <ArrowLeft className="w-5 h-5" />
              </Link>
              {!isAuthenticated && (
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-xl bg-white border border-slate-200 px-7 py-3.5 text-base font-bold text-slate-700 hover:bg-slate-50 transition-all"
                >
                  لدي حساب بالفعل
                </Link>
              )}
            </div>
          </div>

          {/* Visual Preview Card */}
          <div className="relative">
            <div className="rounded-3xl bg-white p-6 shadow-2xl shadow-slate-900/10 border border-slate-200/80 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <img src="/logo.svg" alt="Artisan" className="w-8 h-8" />
                  <div>
                    <p className="font-bold text-slate-900">مساحة عمل ARTISAN</p>
                    <p className="text-xs text-slate-500">نظرة سريعة على الأداء</p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 text-xs font-bold">
                  نشط الآن
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="shiny-blue rounded-2xl p-4 text-white">
                  <p className="text-xs opacity-90">إجمالي المشاريع</p>
                  <p className="text-2xl font-extrabold mt-1">12</p>
                </div>
                <div className="shiny-green rounded-2xl p-4 text-white">
                  <p className="text-xs opacity-90">المشاريع النشطة</p>
                  <p className="text-2xl font-extrabold mt-1">7</p>
                </div>
                <div className="shiny-purple rounded-2xl p-4 text-white">
                  <p className="text-xs opacity-90">المشاريع المكتملة</p>
                  <p className="text-2xl font-extrabold mt-1">4</p>
                </div>
                <div className="shiny-orange rounded-2xl p-4 text-white">
                  <p className="text-xs opacity-90">متوسط التقدم</p>
                  <p className="text-2xl font-extrabold mt-1">84%</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-extrabold text-slate-900">كل ما يحتاجه فريقك في مكان واحد</h2>
          <p className="text-slate-600 mt-3">
            تصميم مستوحى من بساطة العمل الجماعي مع تحسينات حديثة لتجربة أسرع وأوضح.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl bg-white p-6 border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow"
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${f.color}`}>
                <f.icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">{f.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
