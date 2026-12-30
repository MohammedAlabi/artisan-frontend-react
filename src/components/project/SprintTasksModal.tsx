import { useEffect, useState } from 'react';
import { Trash2, User as UserIcon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ApiError, sprintTasksApi } from '../../lib/api';
import { Modal } from '../ui/Modal';
import { ProjectStatusBadge } from '../ui/StatusBadge';
import {
  PROJECT_STATUS_LABELS,
  PROJECT_STATUS_OPTIONS,
  type ProjectMember,
  type ProjectStatus,
  type Sprint,
  type SprintTask,
  type Task,
} from '../../types/api';

interface SprintTasksModalProps {
  sprint: Sprint | null;
  onClose: () => void;
  tasks: Task[];
  members: ProjectMember[];
  canManage: boolean;
  onTaskStatusUpdated?: (taskId: number, status: ProjectStatus) => void;
}

export function SprintTasksModal({
  sprint,
  onClose,
  tasks,
  members,
  canManage,
  onTaskStatusUpdated,
}: SprintTasksModalProps) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [items, setItems] = useState<SprintTask[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!sprint) return;
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const list = await sprintTasksApi.list(sprint.id);
        if (active) setItems(list);
      } catch (err) {
        if (active) {
          showToast(err instanceof ApiError ? err.message : 'تعذر تحميل مهام السبرنت', 'error');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [sprint]);

  const getTask = (st: SprintTask) => st.task ?? tasks.find((t) => t.id === st.task_id);
  const getAssigneeName = (st: SprintTask) => {
    if (st.assignee?.name) return st.assignee.name;
    const m = members.find((mem) => (mem.user?.id ?? mem.user_id) === st.assigned_to);
    return m?.user?.name ?? m?.name ?? `مستخدم #${st.assigned_to}`;
  };

  const handleStatusChange = async (st: SprintTask, status: ProjectStatus) => {
    try {
      await sprintTasksApi.updateStatus(st.id, status);
      setItems((prev) =>
        prev.map((item) =>
          item.id === st.id && item.task
            ? { ...item, task: { ...item.task, status } }
            : item
        )
      );
      onTaskStatusUpdated?.(st.task_id, status);
      showToast('تم تحديث حالة المهمة', 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'تعذر تحديث الحالة', 'error');
    }
  };

  const handleRemove = async (stId: number) => {
    if (!window.confirm('هل تريد إزالة هذا الإسناد من السبرنت؟')) return;
    try {
      await sprintTasksApi.delete(stId);
      setItems((prev) => prev.filter((i) => i.id !== stId));
      showToast('تمت إزالة المهمة من السبرنت', 'info');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'تعذر إزالة الإسناد', 'error');
    }
  };

  return (
    <Modal
      open={Boolean(sprint)}
      onClose={onClose}
      title={sprint ? `مهام السبرنت: ${sprint.name}` : ''}
      maxWidth="max-w-2xl"
    >
      {loading ? (
        <div className="py-10 text-center text-slate-400 text-sm">جاري تحميل مهام السبرنت...</div>
      ) : items.length === 0 ? (
        <div className="py-10 text-center text-slate-500 text-sm">
          لا توجد مهام مسندة لهذا السبرنت حتى الآن.
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {items.map((st) => {
            const task = getTask(st);
            const canUpdateStatus = canManage || st.assigned_to === user?.id;
            return (
              <div
                key={st.id}
                className="py-3.5 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-slate-900">
                      {task?.task_name ?? `مهمة #${st.task_id}`}
                    </span>
                    {task && <ProjectStatusBadge status={task.status} />}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap">
                    <span className="inline-flex items-center gap-1">
                      <UserIcon className="w-3.5 h-3.5" />
                      {getAssigneeName(st)}
                    </span>
                    {st.comment && (
                      <span className="text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                        {st.comment}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {canUpdateStatus && task && (
                    <select
                      value={task.status}
                      onChange={(e) => handleStatusChange(st, e.target.value as ProjectStatus)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold"
                    >
                      {PROJECT_STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {PROJECT_STATUS_LABELS[opt]}
                        </option>
                      ))}
                    </select>
                  )}
                  {canManage && (
                    <button
                      type="button"
                      onClick={() => handleRemove(st.id)}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                      title="إزالة من السبرنت"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Modal>
  );
}
