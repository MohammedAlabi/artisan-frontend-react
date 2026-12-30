import { useEffect, useState } from 'react';
import { Bell, Check, CheckCheck, MailOpen, Trash2, X } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { ApiError, invitationsApi, notificationsApi } from '../lib/api';
import { RoleBadge } from '../components/ui/StatusBadge';
import type { AppNotification, Invitation } from '../types/api';

export default function InboxPage() {
  const { showToast } = useToast();
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [invs, notifs] = await Promise.all([
        invitationsApi.list().catch(() => []),
        notificationsApi.list().catch(() => []),
      ]);
      setInvitations(invs);
      setNotifications(notifs);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleAccept = async (invId: number) => {
    try {
      await invitationsApi.accept(invId);
      setInvitations((prev) => prev.filter((i) => i.id !== invId));
      showToast('تم قبول الدعوة والانضمام للمشروع', 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'تعذر قبول الدعوة', 'error');
    }
  };

  const handleDecline = async (invId: number) => {
    try {
      await invitationsApi.decline(invId);
      setInvitations((prev) => prev.filter((i) => i.id !== invId));
      showToast('تم رفض الدعوة', 'info');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'تعذر رفض الدعوة', 'error');
    }
  };

  const handleMarkRead = async (id: number) => {
    try {
      await notificationsApi.markRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'تعذر تحديث الإشعار', 'error');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationsApi.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      showToast('تم تحديد جميع الإشعارات كمقروءة', 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'تعذر تحديث الإشعارات', 'error');
    }
  };

  const handleDeleteNotif = async (id: number) => {
    try {
      await notificationsApi.delete(id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'تعذر حذف الإشعار', 'error');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">الإشعارات والدعوات</h1>
        <p className="text-sm text-slate-500 mt-1">
          تابع دعوات الانضمام للمشاريع وإشعارات المهام الجديدة
        </p>
      </div>

      {loading ? (
        <div className="py-16 text-center text-slate-400">جاري التحميل...</div>
      ) : (
        <>
          {/* Pending Invitations */}
          <section className="space-y-3">
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <MailOpen className="w-5 h-5 text-[#2761BA]" />
              دعوات المشاريع المعلقة ({invitations.length})
            </h2>

            {invitations.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 text-sm text-slate-500 text-center">
                لا توجد دعوات معلقة حالياً.
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {invitations.map((inv) => (
                  <div
                    key={inv.id}
                    className="bg-white rounded-2xl border border-blue-200/80 p-5 shadow-xs flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-extrabold text-slate-900">
                          {inv.project?.name ?? inv.project_name ?? `مشروع #${inv.project_id}`}
                        </h3>
                        <RoleBadge role={inv.role} />
                      </div>
                      <p className="text-xs text-slate-500">
                        تمت دعوتك للانضمام إلى هذا المشروع.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleAccept(inv.id)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                        قبول
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDecline(inv.id)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                        رفض
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Notifications */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#2761BA]" />
                الإشعارات ({notifications.length})
              </h2>
              {notifications.some((n) => !n.is_read) && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2761BA] hover:underline cursor-pointer"
                >
                  <CheckCheck className="w-4 h-4" />
                  تحديد الكل كمقروء
                </button>
              )}
            </div>

            {notifications.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-500 text-center">
                لا توجد إشعارات حتى الآن.
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-4 flex items-start justify-between gap-4 ${
                      n.is_read ? 'bg-white' : 'bg-blue-50/40'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        {!n.is_read && <span className="w-2 h-2 rounded-full bg-[#2761BA]" />}
                        <h3 className="font-bold text-sm text-slate-900">{n.title}</h3>
                      </div>
                      <p className="text-xs text-slate-600">{n.message}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {!n.is_read && (
                        <button
                          type="button"
                          onClick={() => handleMarkRead(n.id)}
                          className="p-1.5 rounded-lg text-[#2761BA] hover:bg-blue-100/60 cursor-pointer"
                          title="تحديد كمقروء"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteNotif(n.id)}
                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                        title="حذف"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
