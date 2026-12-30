import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  FolderKanban,
  Plus,
  Settings,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { projectsApi, tasksApi } from '../lib/api';
import { ProjectStatusBadge } from '../components/ui/StatusBadge';
import type { MyTasksGroup, Project } from '../types/api';

export default function DashboardPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [myTaskGroups, setMyTaskGroups] = useState<MyTasksGroup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [projList, taskGroups] = await Promise.all([
          projectsApi.list().catch(() => []),
          tasksApi.myTasks().catch(() => []),
        ]);
        setProjects(projList);
        setMyTaskGroups(taskGroups);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const totalProjects = projects.length;
  const completedProjects = projects.filter((p) => p.status === 'Completed').length;
  const activeProjects = projects.filter((p) => p.status === 'In Progress').length;
  const pendingProjects = projects.filter((p) => p.status === 'Pending').length;

  const allMyTasks = myTaskGroups.flatMap((g) => g.tasks ?? []);
  const totalTasks = allMyTasks.length;
  const completedTasks = allMyTasks.filter((t) => t.status === 'Completed').length;
  const pendingTasks = allMyTasks.filter((t) => t.status === 'Pending').length;
  const inProgressTasks = allMyTasks.filter((t) => t.status === 'In Progress').length;

  const pct = (part: number, total: number) => (total === 0 ? 0 : Math.round((part / total) * 100));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            مرحباً، {user?.name ?? 'بك'} 👋
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            إليك ملخص نشاطك ومؤشرات الأداء في مساحة عمل ARTISAN
          </p>
        </div>
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 rounded-xl bg-[#2761BA] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#1d4d96] transition-colors"
        >
          <Plus className="w-4 h-4" />
          إدارة المشاريع
        </Link>
      </div>

      {/* Top Stat Cards */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="shiny-blue rounded-2xl p-5 text-white shadow-md flex items-center justify-between">
          <div>
            <p className="text-xs font-medium opacity-90">إجمالي المشاريع</p>
            <p className="text-3xl font-extrabold mt-1">{loading ? '—' : totalProjects}</p>
          </div>
          <FolderKanban className="w-9 h-9 opacity-80" />
        </div>

        <div className="shiny-green rounded-2xl p-5 text-white shadow-md flex items-center justify-between">
          <div>
            <p className="text-xs font-medium opacity-90">المشاريع النشطة</p>
            <p className="text-3xl font-extrabold mt-1">{loading ? '—' : activeProjects}</p>
          </div>
          <TrendingUp className="w-9 h-9 opacity-80" />
        </div>

        <div className="shiny-purple rounded-2xl p-5 text-white shadow-md flex items-center justify-between">
          <div>
            <p className="text-xs font-medium opacity-90">المشاريع المكتملة</p>
            <p className="text-3xl font-extrabold mt-1">{loading ? '—' : completedProjects}</p>
          </div>
          <CheckCircle2 className="w-9 h-9 opacity-80" />
        </div>

        <div className="shiny-orange rounded-2xl p-5 text-white shadow-md flex items-center justify-between">
          <div>
            <p className="text-xs font-medium opacity-90">نسبة إنجاز المهام</p>
            <p className="text-3xl font-extrabold mt-1">
              {loading ? '—' : `${pct(completedTasks, totalTasks)}%`}
            </p>
          </div>
          <Clock className="w-9 h-9 opacity-80" />
        </div>
      </div>

      {/* Profile + Performance KPIs (inspired by WorkshopPageView) */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col items-center text-center">
          <p className="text-sm font-bold text-slate-500 mb-4 self-start">البروفايل الشخصي</p>
          <img
            src={`/avatars/${user?.avatar_index ?? 0}.png`}
            alt={user?.name}
            className="w-24 h-24 rounded-full object-cover border-4 border-blue-50 shadow-sm mb-3"
          />
          <h2 className="text-lg font-extrabold text-slate-900">{user?.name}</h2>
          <p className="text-sm text-slate-500 mb-5">{user?.email}</p>
          <Link
            to="/settings"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <Settings className="w-4 h-4" />
            تحديث المعلومات الشخصية
          </Link>
        </div>

        {/* KPI Progress Bars */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900">مؤشرات الأداء</h2>
            <span className="text-xs text-slate-500">تحديث مباشر من الخادم</span>
          </div>

          <div className="space-y-4">
            <KpiRow
              label="المشاريع المكتملة"
              current={completedProjects}
              total={totalProjects}
              barClass="bg-[#2761BA]"
            />
            <KpiRow
              label="المشاريع قيد الانتظار"
              current={pendingProjects}
              total={totalProjects}
              barClass="bg-amber-500"
            />
            <KpiRow
              label="المهام المنجزة"
              current={completedTasks}
              total={totalTasks}
              barClass="bg-emerald-500"
            />
            <KpiRow
              label="المهام قيد التنفيذ"
              current={inProgressTasks}
              total={totalTasks}
              barClass="bg-purple-500"
            />
            <KpiRow
              label="المهام المعلقة"
              current={pendingTasks}
              total={totalTasks}
              barClass="bg-[#F57B78]"
            />
          </div>
        </div>
      </div>

      {/* Recent Projects */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-extrabold text-slate-900">أحدث المشاريع</h2>
          <Link
            to="/projects"
            className="inline-flex items-center gap-1 text-sm font-bold text-[#2761BA] hover:underline"
          >
            عرض الكل
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="py-10 text-center text-slate-400 text-sm">جاري التحميل...</div>
        ) : projects.length === 0 ? (
          <div className="py-10 text-center space-y-3">
            <p className="text-slate-500 text-sm">لا توجد مشاريع حتى الآن.</p>
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 rounded-xl bg-[#2761BA] px-4 py-2 text-sm font-bold text-white"
            >
              <Plus className="w-4 h-4" />
              أنشئ أول مشروع
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.slice(0, 6).map((project) => (
              <Link
                key={project.id}
                to={`/projects/${project.id}`}
                className="group rounded-xl border border-slate-200 p-4 hover:border-[#2761BA] hover:shadow-md transition-all bg-slate-50/40 hover:bg-white"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-bold text-slate-900 group-hover:text-[#2761BA] transition-colors line-clamp-1">
                    {project.name}
                  </h3>
                  <ProjectStatusBadge status={project.status} />
                </div>
                <p className="text-xs text-slate-500 line-clamp-2 min-h-8">
                  {project.description || 'لا يوجد وصف للمشروع'}
                </p>
                {project.deadline && (
                  <p className="text-xs text-slate-400 mt-3">
                    الموعد النهائي: <span className="font-semibold text-slate-600">{project.deadline}</span>
                  </p>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function KpiRow({
  label,
  current,
  total,
  barClass,
}: {
  label: string;
  current: number;
  total: number;
  barClass: string;
}) {
  const percent = total === 0 ? 0 : Math.round((current / total) * 100);
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs font-semibold">
        <span className="text-slate-700">{label}</span>
        <span className="text-slate-500">
          {current} / {total} ({percent}%)
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barClass}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
