import { useEffect, useState } from 'react';
import { Calendar, Layers, Trash2, User as UserIcon } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { ApiError, sprintTasksApi, tasksApi } from '../../lib/api';
import { Modal } from '../ui/Modal';
import { ProjectStatusBadge } from '../ui/StatusBadge';
import type { ProjectMember, Sprint, SprintTask, Task } from '../../types/api';

interface TaskDetailModalProps {
  taskId: number | null;
  onClose: () => void;
  sprints: Sprint[];
  members: ProjectMember[];
  canManage: boolean;
}

export function TaskDetailModal({
  taskId,
  onClose,
  sprints,
  members,
  canManage,
}: TaskDetailModalProps) {
  const { showToast } = useToast();
  const [task, setTask] = useState<Task | null>(null);
  const [assignments, setAssignments] = useState<SprintTask[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!taskId) return;
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await tasksApi.get(taskId);
        if (active) {
          setTask(res.task);
          setAssignments(res.assignments ?? []);
        }
      } catch (err) {
        if (active) {
          showToast(err instanceof ApiError ? err.message : 'تعذر تحميل تفاصيل المهمة', 'error');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [taskId]);

  const getSprintName = (sprintId: number) =>
    sprints.find((s) => s.id === sprintId)?.name ?? `سبرنت #${sprintId}`;

  const getMemberName = (userId: number) => {
    const m = members.find((mem) => (mem.user?.id ?? mem.user_id) === userId);
    return m?.user?.name ?? m?.name ?? `مستخدم #${userId}`;
  };

  const handleUnassign = async (stId: number) => {
    if (!window.confirm('هل تريد إلغاء هذا الإسناد؟')) return;
    try {
      await sprintTasksApi.delete(stId);
      setAssignments((prev) => prev.filter((a) => a.id !== stId));
      showToast('تم إلغاء الإسناد', 'info');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'تعذر إلغاء الإسناد', 'error');
    }
  };

  return (
    <Modal
      open={Boolean(taskId)}
      onClose={onClose}
      title={task ? `تفاصيل المهمة: ${task.task_name}` : 'تفاصيل المهمة'}
      maxWidth="max-w-xl"
    >
      {loading ? (
        <div className="py-10 text-center text-slate-400 text-sm">جاري التحميل...</div>
      ) : !task ? (
        <div className="py-10 text-center text-slate-500 text-sm">تعذر العثور على المهمة.</div>
      ) : (
        <div className="space-y-5">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <ProjectStatusBadge status={task.status} />
              {task.deadline && (
                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <Calendar className="w-3.5 h-3.5" />
                  الموعد النهائي: {task.deadline}
                </span>
              )}
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              {task.description || 'لا يوجد وصف لهذه المهمة.'}
            </p>
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-3">
            <h4 className="text-sm font-extrabold text-slate-900">
              الإسنادات في السبرنتات ({assignments.length})
            </h4>
            {assignments.length === 0 ? (
              <p className="text-xs text-slate-500">لم يتم إسناد هذه المهمة إلى أي سبرنت بعد.</p>
            ) : (
              <div className="space-y-2">
                {assignments.map((a) => (
                  <div
                    key={a.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 flex items-center justify-between gap-3"
                  >
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center gap-3 font-bold text-slate-800">
                        <span className="inline-flex items-center gap-1">
                          <Layers className="w-3.5 h-3.5 text-[#2761BA]" />
                          {getSprintName(a.sprint_id)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <UserIcon className="w-3.5 h-3.5 text-emerald-600" />
                          {getMemberName(a.assigned_to)}
                        </span>
                      </div>
                      {a.comment && <p className="text-slate-600">ملاحظة: {a.comment}</p>}
                    </div>
                    {canManage && (
                      <button
                        type="button"
                        onClick={() => handleUnassign(a.id)}
                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                        title="إلغاء الإسناد"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
