import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CheckSquare,
  Edit3,
  Eye,
  Layers,
  Link2,
  ListChecks,
  Plus,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  ApiError,
  invitationsApi,
  membersApi,
  projectsApi,
  sprintsApi,
  sprintTasksApi,
  tasksApi,
} from '../lib/api';
import { Modal } from '../components/ui/Modal';
import { ProjectStatusBadge, RoleBadge, SprintStatusBadge } from '../components/ui/StatusBadge';
import { SprintTasksModal } from '../components/project/SprintTasksModal';
import { TaskDetailModal } from '../components/project/TaskDetailModal';
import {
  PROJECT_STATUS_LABELS,
  PROJECT_STATUS_OPTIONS,
  type MemberRole,
  type MemberStatus,
  type ProjectDetail,
  type ProjectMember,
  type ProjectStatus,
  type Sprint,
  type SprintStatus,
  type Task,
} from '../types/api';

type TabKey = 'overview' | 'sprints' | 'tasks';

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const projectId = Number(id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState<TabKey>('overview');
  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [members, setMembers] = useState<ProjectMember[]>([]);
  const [sprints, setSprints] = useState<Sprint[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit Project modal
  const [editProjectOpen, setEditProjectOpen] = useState(false);
  const [projName, setProjName] = useState('');
  const [projDesc, setProjDesc] = useState('');
  const [projStatus, setProjStatus] = useState<ProjectStatus>('Pending');
  const [projDeadline, setProjDeadline] = useState('');

  // Invite modal
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'Manager' | 'Member'>('Member');

  // Sprint Create/Edit modal
  const [sprintOpen, setSprintOpen] = useState(false);
  const [editingSprint, setEditingSprint] = useState<Sprint | null>(null);
  const [sprintName, setSprintName] = useState('');
  const [sprintDesc, setSprintDesc] = useState('');
  const [sprintStatus, setSprintStatus] = useState<SprintStatus>('active');
  const [sprintStart, setSprintStart] = useState('');
  const [sprintDeadline, setSprintDeadline] = useState('');

  // Sprint Tasks Viewer modal
  const [viewingSprint, setViewingSprint] = useState<Sprint | null>(null);

  // Task Create/Edit modal
  const [taskOpen, setTaskOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskName, setTaskName] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskStatus, setTaskStatus] = useState<ProjectStatus>('Pending');
  const [taskDeadline, setTaskDeadline] = useState('');

  // Task Detail modal
  const [viewingTaskId, setViewingTaskId] = useState<number | null>(null);

  // Assign Task to Sprint modal
  const [assignOpen, setAssignOpen] = useState(false);
  const [assignTaskId, setAssignTaskId] = useState<number>(0);
  const [assignSprintId, setAssignSprintId] = useState<number>(0);
  const [assignUserId, setAssignUserId] = useState<number>(0);
  const [assignComment, setAssignComment] = useState('');

  const loadAll = async () => {
    if (!projectId) return;
    setLoading(true);
    try {
      const [proj, mems, sprintsRes, taskList] = await Promise.all([
        projectsApi.get(projectId),
        membersApi.list(projectId).catch(() => []),
        sprintsApi.listByProject(projectId).catch(() => ({
          project_id: projectId,
          project_name: '',
          sprints: [],
        })),
        tasksApi.listByProject(projectId).catch(() => []),
      ]);
      setProject(proj);
      setMembers(mems.length ? mems : proj.members ?? []);
      setSprints(sprintsRes.sprints ?? []);
      setTasks(taskList);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'تعذر تحميل تفاصيل المشروع', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll();
  }, [projectId]);

  const myMemberRecord = members.find((m) => m.user_id === user?.id || m.user?.id === user?.id);
  const myRole: MemberRole =
    project?.owner_id === user?.id ? 'Owner' : myMemberRecord?.role ?? 'Member';
  const isOwner = myRole === 'Owner';
  const canManage = myRole === 'Owner' || myRole === 'Manager';

  // Project handlers
  const openEditProject = () => {
    if (!project) return;
    setProjName(project.name);
    setProjDesc(project.description ?? '');
    setProjStatus(project.status);
    setProjDeadline(project.deadline ?? '');
    setEditProjectOpen(true);
  };

  const handleUpdateProject = async (e: FormEvent) => {
    e.preventDefault();
    if (!project) return;
    try {
      const updated = await projectsApi.update(project.id, {
        name: projName.trim(),
        description: projDesc.trim() || null,
        status: projStatus,
        deadline: projDeadline || null,
      });
      setProject((prev) => (prev ? { ...prev, ...updated } : prev));
      setEditProjectOpen(false);
      showToast('تم تحديث المشروع بنجاح', 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'تعذر تحديث المشروع', 'error');
    }
  };

  const handleDeleteProject = async () => {
    if (!project) return;
    if (!window.confirm(`هل أنت متأكد من حذف المشروع "${project.name}" نهائياً؟`)) return;
    try {
      await projectsApi.delete(project.id);
      showToast('تم حذف المشروع', 'info');
      navigate('/projects');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'تعذر حذف المشروع', 'error');
    }
  };

  // Member handlers
  const handleInvite = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await invitationsApi.invite(projectId, { email: inviteEmail.trim(), role: inviteRole });
      showToast('تم إرسال الدعوة بنجاح', 'success');
      setInviteEmail('');
      setInviteOpen(false);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'تعذر إرسال الدعوة', 'error');
    }
  };

  const handleUpdateMember = async (
    member: ProjectMember,
    payload: { role?: 'Manager' | 'Member'; status?: MemberStatus }
  ) => {
    try {
      const updated = await membersApi.update(projectId, member.id, payload);
      setMembers((prev) => prev.map((m) => (m.id === member.id ? { ...m, ...updated } : m)));
      showToast('تم تحديث بيانات العضو', 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'تعذر تحديث العضو', 'error');
    }
  };

  const handleRemoveMember = async (member: ProjectMember) => {
    if (!window.confirm('هل تريد إزالة هذا العضو من المشروع؟')) return;
    try {
      await membersApi.remove(projectId, member.id);
      setMembers((prev) => prev.filter((m) => m.id !== member.id));
      showToast('تمت إزالة العضو', 'info');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'تعذر إزالة العضو', 'error');
    }
  };

  // Sprint handlers
  const openCreateSprint = () => {
    setEditingSprint(null);
    setSprintName('');
    setSprintDesc('');
    setSprintStatus('active');
    setSprintStart('');
    setSprintDeadline('');
    setSprintOpen(true);
  };

  const openEditSprint = (sprint: Sprint) => {
    setEditingSprint(sprint);
    setSprintName(sprint.name);
    setSprintDesc(sprint.description ?? '');
    setSprintStatus(sprint.status);
    setSprintStart(sprint.must_start_at ?? '');
    setSprintDeadline(sprint.deadline ?? '');
    setSprintOpen(true);
  };

  const handleSaveSprint = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (editingSprint) {
        const updated = await sprintsApi.update(editingSprint.id, {
          name: sprintName.trim(),
          description: sprintDesc.trim() || null,
          status: sprintStatus,
          must_start_at: sprintStart || null,
          deadline: sprintDeadline || null,
        });
        setSprints((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
        showToast('تم تحديث السبرنت بنجاح', 'success');
      } else {
        const created = await sprintsApi.create({
          name: sprintName.trim(),
          project_id: projectId,
          description: sprintDesc.trim() || null,
          status: sprintStatus,
          must_start_at: sprintStart || null,
          deadline: sprintDeadline || null,
        });
        setSprints((prev) => [created, ...prev]);
        showToast('تم إنشاء السبرنت بنجاح', 'success');
      }
      setSprintOpen(false);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'تعذر حفظ السبرنت', 'error');
    }
  };

  const handleToggleSprintStatus = async (sprint: Sprint) => {
    const nextStatus: SprintStatus = sprint.status === 'active' ? 'finished' : 'active';
    try {
      const updated = await sprintsApi.update(sprint.id, { status: nextStatus });
      setSprints((prev) => prev.map((s) => (s.id === sprint.id ? updated : s)));
      showToast('تم تحديث حالة السبرنت', 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'تعذر تحديث السبرنت', 'error');
    }
  };

  const handleDeleteSprint = async (sprintId: number) => {
    if (!window.confirm('هل تريد حذف هذا السبرنت؟')) return;
    try {
      await sprintsApi.delete(sprintId);
      setSprints((prev) => prev.filter((s) => s.id !== sprintId));
      showToast('تم حذف السبرنت', 'info');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'تعذر حذف السبرنت', 'error');
    }
  };

  // Task handlers
  const openCreateTask = () => {
    setEditingTask(null);
    setTaskName('');
    setTaskDesc('');
    setTaskStatus('Pending');
    setTaskDeadline('');
    setTaskOpen(true);
  };

  const openEditTask = (task: Task) => {
    setEditingTask(task);
    setTaskName(task.task_name);
    setTaskDesc(task.description ?? '');
    setTaskStatus(task.status);
    setTaskDeadline(task.deadline ?? '');
    setTaskOpen(true);
  };

  const handleSaveTask = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (editingTask) {
        const updated = await tasksApi.update(editingTask.id, {
          task_name: taskName.trim(),
          description: taskDesc.trim() || null,
          status: taskStatus,
          deadline: taskDeadline || null,
        });
        setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
        showToast('تم تحديث المهمة بنجاح', 'success');
      } else {
        const created = await tasksApi.create({
          task_name: taskName.trim(),
          project_id: projectId,
          description: taskDesc.trim() || null,
          status: taskStatus,
          deadline: taskDeadline || null,
        });
        setTasks((prev) => [created, ...prev]);
        showToast('تم إنشاء المهمة بنجاح', 'success');
      }
      setTaskOpen(false);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'تعذر حفظ المهمة', 'error');
    }
  };

  const handleUpdateTaskStatus = async (task: Task, status: ProjectStatus) => {
    try {
      const updated = await tasksApi.update(task.id, { status });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)));
      showToast('تم تحديث حالة المهمة', 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'تعذر تحديث المهمة', 'error');
    }
  };

  const handleDeleteTask = async (taskId: number) => {
    if (!window.confirm('هل تريد حذف هذه المهمة؟')) return;
    try {
      await tasksApi.delete(taskId);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      showToast('تم حذف المهمة', 'info');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'تعذر حذف المهمة', 'error');
    }
  };

  const openAssignModal = (taskId: number) => {
    setAssignTaskId(taskId);
    setAssignSprintId(sprints[0]?.id ?? 0);
    setAssignUserId(members[0]?.user?.id ?? members[0]?.user_id ?? 0);
    setAssignComment('');
    setAssignOpen(true);
  };

  const handleAssignTask = async (e: FormEvent) => {
    e.preventDefault();
    if (!assignSprintId || !assignUserId) {
      showToast('يرجى اختيار السبرنت والعضو أولاً', 'error');
      return;
    }
    try {
      await sprintTasksApi.create({
        sprint_id: assignSprintId,
        task_id: assignTaskId,
        assigned_to: assignUserId,
        comment: assignComment.trim() || null,
      });
      setAssignOpen(false);
      showToast('تم إسناد المهمة للعضو داخل السبرنت بنجاح', 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'تعذر إسناد المهمة', 'error');
    }
  };

  if (loading) {
    return <div className="py-20 text-center text-slate-400">جاري تحميل تفاصيل المشروع...</div>;
  }

  if (!project) {
    return (
      <div className="py-20 text-center space-y-3">
        <p className="text-slate-600 font-bold">المشروع غير موجود أو ليس لديك صلاحية الوصول إليه.</p>
        <Link to="/projects" className="text-[#2761BA] font-bold hover:underline">
          العودة إلى المشاريع
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Header */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#2761BA]"
        >
          <ArrowRight className="w-4 h-4" />
          العودة إلى المشاريع
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-extrabold text-slate-900">{project.name}</h1>
              <ProjectStatusBadge status={project.status} />
              <RoleBadge role={myRole} />
            </div>
            <p className="text-sm text-slate-600 max-w-2xl">
              {project.description || 'لا يوجد وصف للمشروع.'}
            </p>
            {project.deadline && (
              <p className="text-xs text-slate-500 flex items-center gap-1.5 pt-1">
                <Calendar className="w-3.5 h-3.5" />
                الموعد النهائي: <span className="font-bold text-slate-700">{project.deadline}</span>
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {canManage && (
              <button
                type="button"
                onClick={() => setInviteOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2761BA] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#1d4d96] transition-colors cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                دعوة عضو
              </button>
            )}
            {isOwner && (
              <>
                <button
                  type="button"
                  onClick={openEditProject}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                  تعديل
                </button>
                <button
                  type="button"
                  onClick={handleDeleteProject}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  حذف
                </button>
              </>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 border-t border-slate-100 pt-4 flex-wrap">
          <TabButton
            active={tab === 'overview'}
            onClick={() => setTab('overview')}
            icon={Users}
            label={`الأعضاء (${members.length})`}
          />
          <TabButton
            active={tab === 'sprints'}
            onClick={() => setTab('sprints')}
            icon={Layers}
            label={`السبرنتات (${sprints.length})`}
          />
          <TabButton
            active={tab === 'tasks'}
            onClick={() => setTab('tasks')}
            icon={CheckSquare}
            label={`المهام (${tasks.length})`}
          />
        </div>
      </div>

      {/* Tab Content: Overview & Members */}
      {tab === 'overview' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">أعضاء الفريق</h2>

          {members.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">لا يوجد أعضاء مسجلون بعد.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {members.map((m) => {
                const memberName = m.user?.name ?? m.name ?? `مستخدم #${m.user_id}`;
                const memberEmail = m.user?.email ?? m.email ?? '';
                const avatar = m.user?.avatar_index ?? m.avatar_index ?? 0;
                return (
                  <div
                    key={m.id}
                    className="py-3.5 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={`/avatars/${avatar}.png`}
                        alt={memberName}
                        className="w-10 h-10 rounded-full object-cover border border-slate-200"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-slate-900 text-sm">{memberName}</p>
                          {m.status === 'Suspended' && (
                            <span className="rounded-full bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 text-[11px] font-bold">
                              موقوف
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500">{memberEmail}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {isOwner && m.role !== 'Owner' ? (
                        <>
                          <select
                            value={m.role}
                            onChange={(e) =>
                              handleUpdateMember(m, {
                                role: e.target.value as 'Manager' | 'Member',
                              })
                            }
                            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold"
                          >
                            <option value="Manager">مدير</option>
                            <option value="Member">عضو</option>
                          </select>
                          <select
                            value={m.status ?? 'Active'}
                            onChange={(e) =>
                              handleUpdateMember(m, {
                                status: e.target.value as MemberStatus,
                              })
                            }
                            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold"
                          >
                            <option value="Active">نشط</option>
                            <option value="Suspended">موقوف</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => handleRemoveMember(m)}
                            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                            title="إزالة العضو"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <RoleBadge role={m.role} />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab Content: Sprints */}
      {tab === 'sprints' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">سبرنتات المشروع</h2>
            {canManage && (
              <button
                type="button"
                onClick={openCreateSprint}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2761BA] px-4 py-2 text-sm font-bold text-white hover:bg-[#1d4d96] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                إضافة سبرنت
              </button>
            )}
          </div>

          {sprints.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-500 text-sm">
              لا توجد سبرنتات بعد.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {sprints.map((sprint) => (
                <div
                  key={sprint.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-extrabold text-slate-900">{sprint.name}</h3>
                      <SprintStatusBadge status={sprint.status} />
                    </div>
                    <p className="text-sm text-slate-600">
                      {sprint.description || 'لا يوجد وصف للسبرنت.'}
                    </p>
                    <div className="text-xs text-slate-500 flex flex-wrap gap-3 pt-1">
                      {sprint.must_start_at && <span>البداية: {sprint.must_start_at}</span>}
                      {sprint.deadline && <span>النهاية: {sprint.deadline}</span>}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setViewingSprint(sprint)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 text-[#2761BA] px-3 py-1.5 text-xs font-bold hover:bg-blue-100 cursor-pointer"
                    >
                      <ListChecks className="w-3.5 h-3.5" />
                      مهام السبرنت
                    </button>

                    {canManage && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleToggleSprintStatus(sprint)}
                          className="text-xs font-bold text-slate-600 hover:text-[#2761BA] px-2 py-1 cursor-pointer"
                        >
                          {sprint.status === 'active' ? 'إنهاء' : 'تفعيل'}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditSprint(sprint)}
                          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                          title="تعديل السبرنت"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSprint(sprint.id)}
                          className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                          title="حذف السبرنت"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab Content: Tasks */}
      {tab === 'tasks' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">مهام المشروع</h2>
            {canManage && (
              <button
                type="button"
                onClick={openCreateTask}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2761BA] px-4 py-2 text-sm font-bold text-white hover:bg-[#1d4d96] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                إضافة مهمة
              </button>
            )}
          </div>

          {tasks.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-500 text-sm">
              لا توجد مهام في هذا المشروع بعد.
            </div>
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="font-bold text-slate-900">{task.task_name}</h3>
                      <ProjectStatusBadge status={task.status} />
                    </div>
                    {task.description && (
                      <p className="text-xs text-slate-500">{task.description}</p>
                    )}
                    {task.deadline && (
                      <p className="text-xs text-slate-400">الموعد النهائي: {task.deadline}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setViewingTaskId(task.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 px-2.5 py-1.5 text-xs font-bold hover:bg-slate-100 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      تفاصيل
                    </button>

                    {canManage && (
                      <>
                        <select
                          value={task.status}
                          onChange={(e) =>
                            handleUpdateTaskStatus(task, e.target.value as ProjectStatus)
                          }
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold"
                        >
                          {PROJECT_STATUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {PROJECT_STATUS_LABELS[opt]}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => openAssignModal(task.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-blue-50 text-[#2761BA] px-3 py-1.5 text-xs font-bold hover:bg-blue-100 cursor-pointer"
                        >
                          <Link2 className="w-3.5 h-3.5" />
                          إسناد لسبرنت
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditTask(task)}
                          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                          title="تعديل المهمة"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteTask(task.id)}
                          className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                          title="حذف المهمة"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Edit Project Modal */}
      <Modal
        open={editProjectOpen}
        onClose={() => setEditProjectOpen(false)}
        title="تعديل المشروع"
      >
        <form onSubmit={handleUpdateProject} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">اسم المشروع</label>
            <input
              type="text"
              required
              value={projName}
              onChange={(e) => setProjName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#2761BA]"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">الوصف</label>
            <textarea
              rows={3}
              value={projDesc}
              onChange={(e) => setProjDesc(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#2761BA]"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">الحالة</label>
              <select
                value={projStatus}
                onChange={(e) => setProjStatus(e.target.value as ProjectStatus)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              >
                {PROJECT_STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {PROJECT_STATUS_LABELS[opt]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                الموعد النهائي
              </label>
              <input
                type="date"
                value={projDeadline}
                onChange={(e) => setProjDeadline(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditProjectOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600 cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#2761BA] px-5 py-2 text-sm font-bold text-white cursor-pointer"
            >
              حفظ التعديلات
            </button>
          </div>
        </form>
      </Modal>

      {/* Invite Modal */}
      <Modal open={inviteOpen} onClose={() => setInviteOpen(false)} title="دعوة عضو جديد">
        <form onSubmit={handleInvite} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              البريد الإلكتروني للعضو
            </label>
            <input
              type="email"
              required
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="member@example.com"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#2761BA]"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">الدور</label>
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as 'Manager' | 'Member')}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#2761BA]"
            >
              <option value="Member">عضو (Member)</option>
              <option value="Manager">مدير (Manager)</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setInviteOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600 cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#2761BA] px-5 py-2 text-sm font-bold text-white cursor-pointer"
            >
              إرسال الدعوة
            </button>
          </div>
        </form>
      </Modal>

      {/* Create / Edit Sprint Modal */}
      <Modal
        open={sprintOpen}
        onClose={() => setSprintOpen(false)}
        title={editingSprint ? 'تعديل السبرنت' : 'إنشاء سبرنت جديد'}
      >
        <form onSubmit={handleSaveSprint} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">اسم السبرنت</label>
            <input
              type="text"
              required
              value={sprintName}
              onChange={(e) => setSprintName(e.target.value)}
              placeholder="Sprint 1"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#2761BA]"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">الوصف</label>
            <textarea
              rows={2}
              value={sprintDesc}
              onChange={(e) => setSprintDesc(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#2761BA]"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">تاريخ البداية</label>
              <input
                type="date"
                value={sprintStart}
                onChange={(e) => setSprintStart(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">الموعد النهائي</label>
              <input
                type="date"
                value={sprintDeadline}
                onChange={(e) => setSprintDeadline(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">الحالة</label>
            <select
              value={sprintStatus}
              onChange={(e) => setSprintStatus(e.target.value as SprintStatus)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            >
              <option value="active">نشط</option>
              <option value="finished">منتهي</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSprintOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600 cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#2761BA] px-5 py-2 text-sm font-bold text-white cursor-pointer"
            >
              {editingSprint ? 'حفظ التعديلات' : 'حفظ السبرنت'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Create / Edit Task Modal */}
      <Modal
        open={taskOpen}
        onClose={() => setTaskOpen(false)}
        title={editingTask ? 'تعديل المهمة' : 'إنشاء مهمة جديدة'}
      >
        <form onSubmit={handleSaveTask} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">عنوان المهمة</label>
            <input
              type="text"
              required
              value={taskName}
              onChange={(e) => setTaskName(e.target.value)}
              placeholder="مثال: تصميم واجهة لوحة التحكم"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#2761BA]"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">الوصف</label>
            <textarea
              rows={2}
              value={taskDesc}
              onChange={(e) => setTaskDesc(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#2761BA]"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">الحالة</label>
              <select
                value={taskStatus}
                onChange={(e) => setTaskStatus(e.target.value as ProjectStatus)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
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
                value={taskDeadline}
                onChange={(e) => setTaskDeadline(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setTaskOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600 cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#2761BA] px-5 py-2 text-sm font-bold text-white cursor-pointer"
            >
              {editingTask ? 'حفظ التعديلات' : 'حفظ المهمة'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Assign Task to Sprint Modal */}
      <Modal
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        title="إسناد المهمة إلى سبرنت وعضو"
      >
        <form onSubmit={handleAssignTask} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">السبرنت</label>
            <select
              required
              value={assignSprintId}
              onChange={(e) => setAssignSprintId(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            >
              {sprints.length === 0 && <option value={0}>لا توجد سبرنتات متاحة</option>}
              {sprints.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              العضو المسند إليه
            </label>
            <select
              required
              value={assignUserId}
              onChange={(e) => setAssignUserId(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            >
              {members.map((m) => {
                const uid = m.user?.id ?? m.user_id;
                const uname = m.user?.name ?? m.name ?? `مستخدم #${uid}`;
                return (
                  <option key={m.id} value={uid}>
                    {uname}
                  </option>
                );
              })}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">ملاحظة (اختياري)</label>
            <input
              type="text"
              value={assignComment}
              onChange={(e) => setAssignComment(e.target.value)}
              placeholder="مثال: أولوية عالية"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAssignOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600 cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#2761BA] px-5 py-2 text-sm font-bold text-white cursor-pointer"
            >
              تأكيد الإسناد
            </button>
          </div>
        </form>
      </Modal>

      {/* Sprint Tasks Viewer Modal */}
      <SprintTasksModal
        sprint={viewingSprint}
        onClose={() => setViewingSprint(null)}
        tasks={tasks}
        members={members}
        canManage={canManage}
        onTaskStatusUpdated={(taskId, status) =>
          setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status } : t)))
        }
      />

      {/* Task Detail Modal */}
      <TaskDetailModal
        taskId={viewingTaskId}
        onClose={() => setViewingTaskId(null)}
        sprints={sprints}
        members={members}
        canManage={canManage}
      />
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof Users;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all cursor-pointer ${
        active
          ? 'bg-blue-50 text-[#2761BA] border border-blue-200'
          : 'text-slate-600 hover:bg-slate-100'
      }`}
    >
      <Icon className="w-4 h-4" />
      {label}
    </button>
  );
}
