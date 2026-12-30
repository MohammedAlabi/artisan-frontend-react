import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navLinks = [
  { label: 'الرئيسية', href: '#hero' },
  { label: 'مميزاتنا', href: '#features' },
  { label: 'المطورون', href: '#features' },
  { label: 'الداعمون', href: '#features' },
  { label: 'المجتمع', href: '#features' },
  { label: 'المساعدة', href: '#features' },
];

const featureCards = [
  {
    title: 'جودة التنظيم والترتيب',
    image: '/assets/Illustration.svg',
    bg: '/assets/Vector1.svg',
  },
  {
    title: 'مجاني تماماً',
    image: '/assets/OBJECTS2.svg',
    bg: '/assets/Vector2.svg',
  },
  {
    title: 'إدارة السبرنتات والمهام',
    image: '/assets/OBJECTS3.svg',
    bg: '/assets/Vector3.svg',
  },
  {
    title: 'تعاون الفريق بسهولة',
    image: '/assets/o4.svg',
    bg: '/assets/Vector4.svg',
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-[#010101] text-[#C7DBF3]">
      {/* Top Navbar (matching PMS-main Nav.vue) */}
      <header className="sticky top-0 z-40 bg-[#010101]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-20 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 shrink-0">
            <img src="/assets/logo.svg" alt="ARTISAN" className="w-12 h-12" />
            <span className="text-2xl sm:text-3xl font-extrabold tracking-wide text-[#C7DBF3]">
              ARTISAN
            </span>
          </Link>

          {/* Center Pill Links */}
          <nav className="hidden lg:flex items-center gap-1 rounded-full bg-white/5 border border-white/10 px-3 py-1.5">
            {navLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="px-4 py-1.5 rounded-full text-sm font-bold text-[#C7DBF3] hover:bg-[#C7DBF3] hover:text-[#010101] transition-all"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* User & Settings Icons */}
          <div className="flex items-center gap-3">
            <Link
              to={isAuthenticated ? '/dashboard' : '/login'}
              title={isAuthenticated ? 'لوحة التحكم' : 'تسجيل الدخول'}
              className="w-11 h-11 rounded-full bg-white/10 hover:bg-[#C7DBF3]/20 border border-white/15 flex items-center justify-center transition-all"
            >
              <img src="/assets/user icon.svg" alt="user" className="w-6 h-6" />
            </Link>
            <Link
              to={isAuthenticated ? '/settings' : '/login'}
              title="الإعدادات"
              className="w-11 h-11 rounded-full bg-white/10 hover:bg-[#C7DBF3]/20 border border-white/15 flex items-center justify-center transition-all"
            >
              <img src="/assets/gear-solid 1.svg" alt="settings" className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section (matching PMS-main Hero.vue) */}
      <section
        id="hero"
        className="bg-[#010101] text-[#C7DBF3] py-16 sm:py-24 px-4 sm:px-6 lg:px-10"
      >
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          {/* Text Column */}
          <div className="space-y-6 text-right order-1">
            <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight text-[#C7DBF3]">
              لماذا من الأفضل استخدام مدير المشاريع؟
            </h1>
            <p className="text-base sm:text-xl leading-loose text-[#C7DBF3]/85 font-medium">
              استخدام مدير المشاريع يساعد على تنظيم العمل وتخطيطه بطريقة فعالة تضمن توزيع المهام
              بشكل صحيح وإدارة الموارد بكفاءة. كما يساهم في مراقبة تقدم المشروع والتأكد من الالتزام
              بالجداول الزمنية المحددة مما يقلل من المخاطر ويضمن تحقيق الأهداف المرجوة ضمن المدة
              الزمنية المحددة.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-4">
              <a
                href="#features"
                className="inline-flex items-center justify-center rounded-full bg-[#407BFF] hover:bg-[#2f6af0] text-[#010101] font-extrabold text-lg px-8 py-3 shadow-lg shadow-[#407BFF]/25 transition-all"
              >
                تعرف على المزيد
              </a>
              <Link
                to={isAuthenticated ? '/dashboard' : '/register'}
                className="inline-flex items-center justify-center rounded-full bg-[#C7DBF3] hover:bg-white text-[#010101] font-extrabold text-lg px-8 py-3 shadow-lg transition-all"
              >
                {isAuthenticated ? 'لوحة التحكم' : 'سجل الآن'}
              </Link>
            </div>
          </div>

          {/* Illustration Column */}
          <div className="flex justify-center order-2">
            <img
              src="/assets/image 1.svg"
              alt="إدارة المشاريع"
              className="w-full max-w-md lg:max-w-lg drop-shadow-2xl"
            />
          </div>
        </div>
      </section>

      {/* More / Features Section (matching PMS-main More.vue) */}
      <section
        id="features"
        className="bg-[#C7DBF3] text-[#010101] py-16 sm:py-20 px-4 sm:px-6 lg:px-10 flex-1"
      >
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="flex justify-center">
            <img
              src="/assets/Group 4.1.svg"
              alt="مميزات ARTISAN"
              className="w-56 sm:w-72"
            />
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 justify-items-center">
            {featureCards.map((card) => (
              <div
                key={card.title}
                className="w-full max-w-72 rounded-3xl p-6 flex flex-col items-center justify-center text-center bg-no-repeat bg-center bg-contain transition-transform hover:-translate-y-1.5"
                style={{ backgroundImage: `url('${card.bg}')` }}
              >
                <img
                  src={card.image}
                  alt={card.title}
                  className="w-44 h-44 object-contain my-3"
                />
                <h2 className="text-xl font-extrabold text-[#010101] mt-3">{card.title}</h2>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
