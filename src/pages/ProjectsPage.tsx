import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  Edit3,
  FolderKanban,
  Plus,
  Search,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ApiError, projectsApi } from '../lib/api';
import { Modal } from '../components/ui/Modal';
import { ProjectStatusBadge } from '../components/ui/StatusBadge';
import {
  PROJECT_STATUS_LABELS,
  PROJECT_STATUS_OPTIONS,
  type Project,
  type ProjectStatus,
} from '../types/api';

export default function ProjectsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('Pending');
  const [deadline, setDeadline] = useState('');
  const [saving, setSaving] = useState(false);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const list = await projectsApi.list();
      setProjects(list);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'تعذر تحميل المشاريع', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadProjects();
  }, []);

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.description ?? '').toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [projects, statusFilter, search]);

  const total = projects.length;
  const active = projects.filter((p) => p.status === 'In Progress').length;
  const completed = projects.filter((p) => p.status === 'Completed').length;
  const progressPct = total === 0 ? 0 : Math.round((completed / total) * 100);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setStatus('Pending');
    setDeadline('');
    setModalOpen(true);
  };

  const openEdit = (project: Project) => {
    setEditing(project);
    setName(project.name);
    setDescription(project.description ?? '');
    setStatus(project.status);
    setDeadline(project.deadline ?? '');
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        description: description.trim() || null,
        status,
        deadline: deadline || null,
      };
      if (editing) {
        const updated = await projectsApi.update(editing.id, payload);
        setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        showToast('تم تحديث المشروع بنجاح', 'success');
      } else {
        const created = await projectsApi.create(payload);
        setProjects((prev) => [created, ...prev]);
        showToast('تم إنشاء المشروع بنجاح', 'success');
      }
      setModalOpen(false);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'تعذر حفظ المشروع', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (project: Project) => {
    if (!window.confirm(`هل أنت متأكد من حذف المشروع "${project.name}"؟`)) return;
    try {
      await projectsApi.delete(project.id);
      setProjects((prev) => prev.filter((p) => p.id !== project.id));
      showToast('تم حذف المشروع', 'info');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'تعذر حذف المشروع', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">إدارة المشاريع</h1>
          <p className="text-sm text-slate-500 mt-1">أنشئ مشاريعك وتابع حالتها وأعضاءها</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[#2761BA] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#1d4d96] transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          إنشاء مشروع جديد
        </button>
      </div>

      {/* Shiny Stats */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="shiny-blue rounded-2xl p-5 text-white shadow-md flex items-center justify-between">
          <div>
            <p className="text-xs opacity-90">إجمالي المشاريع</p>
            <p className="text-2xl font-extrabold mt-1">{total}</p>
          </div>
          <FolderKanban className="w-8 h-8 opacity-85" />
        </div>
        <div className="shiny-green rounded-2xl p-5 text-white shadow-md flex items-center justify-between">
          <div>
            <p className="text-xs opacity-90">المشاريع النشطة</p>
            <p className="text-2xl font-extrabold mt-1">{active}</p>
          </div>
          <TrendingUp className="w-8 h-8 opacity-85" />
        </div>
        <div className="shiny-purple rounded-2xl p-5 text-white shadow-md flex items-center justify-between">
          <div>
            <p className="text-xs opacity-90">المشاريع المكتملة</p>
            <p className="text-2xl font-extrabold mt-1">{completed}</p>
          </div>
          <CheckCircle2 className="w-8 h-8 opacity-85" />
        </div>
        <div className="shiny-orange rounded-2xl p-5 text-white shadow-md flex items-center justify-between">
          <div>
            <p className="text-xs opacity-90">متوسط الإنجاز</p>
            <p className="text-2xl font-extrabold mt-1">{progressPct}%</p>
          </div>
          <Calendar className="w-8 h-8 opacity-85" />
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-56">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث باسم المشروع أو الوصف..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 pr-10 pl-4 py-2 text-sm focus:bg-white focus:border-[#2761BA] outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 focus:bg-white focus:border-[#2761BA] outline-none"
        >
          <option value="ALL">جميع الحالات</option>
          {PROJECT_STATUS_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {PROJECT_STATUS_LABELS[opt]}
            </option>
          ))}
        </select>
      </div>

      {/* Projects Grid */}
      {loading ? (
        <div className="py-16 text-center text-slate-400">جاري تحميل المشاريع...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center space-y-3">
          <FolderKanban className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-slate-600 font-semibold">لا توجد مشاريع مطابقة</p>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2761BA] px-4 py-2 text-sm font-bold text-white cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            إنشاء مشروع جديد
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((project) => {
            const isOwner = user?.id === project.owner_id;
            return (
              <div
                key={project.id}
                className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs hover:shadow-md hover:border-blue-300 transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/projects/${project.id}`}
                      className="text-lg font-extrabold text-slate-900 hover:text-[#2761BA] transition-colors line-clamp-1"
                    >
                      {project.name}
                    </Link>
                    <ProjectStatusBadge status={project.status} />
                  </div>
                  <p className="text-sm text-slate-600 line-clamp-2 min-h-10">
                    {project.description || 'لا يوجد وصف مضاف لهذا المشروع.'}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="text-xs text-slate-500 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {project.deadline ? project.deadline : 'بدون موعد نهائي'}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Link
                      to={`/projects/${project.id}`}
                      className="rounded-lg bg-blue-50 text-[#2761BA] px-3 py-1.5 text-xs font-bold hover:bg-blue-100 transition-colors"
                    >
                      فتح
                    </Link>
                    {isOwner && (
                      <>
                        <button
                          type="button"
                          onClick={() => openEdit(project)}
                          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                          title="تعديل"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(project)}
                          className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                          title="حذف"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'تعديل المشروع' : 'إنشاء مشروع جديد'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">اسم المشروع</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثال: تطوير منصة Artisan"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#2761BA] outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">الوصف</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="وصف مختصر لأهداف المشروع..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#2761BA] outline-none"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">الحالة</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#2761BA] outline-none"
              >
                {PROJECT_STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {PROJECT_STATUS_LABELS[opt]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">الموعد النهائي</label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#2761BA] outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#2761BA] px-5 py-2 text-sm font-bold text-white hover:bg-[#1d4d96] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'جاري الحفظ...' : editing ? 'حفظ التعديلات' : 'إنشاء المشروع'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
