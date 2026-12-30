import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckSquare, FolderKanban } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { ApiError, sprintTasksApi, tasksApi } from '../lib/api';
import { ProjectStatusBadge } from '../components/ui/StatusBadge';
import {
  PROJECT_STATUS_LABELS,
  PROJECT_STATUS_OPTIONS,
  type MyTasksGroup,
  type ProjectStatus,
  type SprintTask,
} from '../types/api';

export default function MyTasksPage() {
  const { showToast } = useToast();
  const [groups, setGroups] = useState<MyTasksGroup[]>([]);
  const [sprintTasks, setSprintTasks] = useState<SprintTask[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [g, st] = await Promise.all([
        tasksApi.myTasks().catch(() => []),
        sprintTasksApi.list().catch(() => []),
      ]);
      setGroups(g);
      setSprintTasks(st);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'تعذر تحميل مهامك', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const findSprintTaskId = (taskId: number, explicitId?: number): number | undefined => {
    if (explicitId) return explicitId;
    return sprintTasks.find((st) => st.task_id === taskId)?.id;
  };

  const handleStatusChange = async (
    taskId: number,
    sprintTaskId: number | undefined,
    status: ProjectStatus
  ) => {
    if (!sprintTaskId) {
      showToast('لم يتم العثور على معرف إسناد المهمة', 'error');
      return;
    }
    try {
      await sprintTasksApi.updateStatus(sprintTaskId, status);
      setGroups((prev) =>
        prev.map((g) => ({
          ...g,
          tasks: g.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)),
        }))
      );
      showToast('تم تحديث حالة المهمة بنجاح', 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'تعذر تحديث حالة المهمة', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">مهامي</h1>
        <p className="text-sm text-slate-500 mt-1">
          جميع المهام المسندة إليك عبر المشاريع مع إمكانية تحديث حالتها مباشرة
        </p>
      </div>

      {loading ? (
        <div className="py-16 text-center text-slate-400">جاري تحميل مهامك...</div>
      ) : groups.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center space-y-2">
          <CheckSquare className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="font-bold text-slate-600">لا توجد مهام مسندة إليك حالياً</p>
          <p className="text-xs text-slate-400">
            عندما يتم إسناد مهمة لك داخل أي مشروع ستظهر هنا تلقائياً.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groups.map((group) => (
            <div
              key={group.project.id}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden"
            >
              <div className="px-6 py-4 bg-slate-50/70 border-b border-slate-100 flex items-center justify-between">
                <Link
                  to={`/projects/${group.project.id}`}
                  className="inline-flex items-center gap-2 font-extrabold text-slate-900 hover:text-[#2761BA]"
                >
                  <FolderKanban className="w-5 h-5 text-[#2761BA]" />
                  {group.project.name}
                </Link>
                <span className="text-xs font-bold text-slate-500">
                  {group.tasks.length} مهام
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {group.tasks.map((task) => {
                  const stId = findSprintTaskId(
                    task.id,
                    task.sprint_task_id ?? task.sprint_tasks?.[0]?.id
                  );
                  return (
                    <div
                      key={task.id}
                      className="px-6 py-4 flex flex-wrap items-center justify-between gap-4"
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

                      {stId && (
                        <select
                          value={task.status}
                          onChange={(e) =>
                            handleStatusChange(task.id, stId, e.target.value as ProjectStatus)
                          }
                          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 focus:border-[#2761BA] outline-none"
                        >
                          {PROJECT_STATUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {PROJECT_STATUS_LABELS[opt]}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
