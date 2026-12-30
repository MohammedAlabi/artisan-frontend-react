import {
  PROJECT_STATUS_LABELS,
  ROLE_LABELS,
  SPRINT_STATUS_LABELS,
  type MemberRole,
  type ProjectStatus,
  type SprintStatus,
} from '../../types/api';

const projectStatusClasses: Record<ProjectStatus, string> = {
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  'In Progress': 'bg-blue-50 text-blue-700 border-blue-200',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Canceled: 'bg-rose-50 text-rose-700 border-rose-200',
};

const sprintStatusClasses: Record<SprintStatus, string> = {
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  finished: 'bg-slate-100 text-slate-700 border-slate-200',
};

const roleClasses: Record<MemberRole, string> = {
  Owner: 'bg-purple-50 text-purple-700 border-purple-200',
  Manager: 'bg-blue-50 text-blue-700 border-blue-200',
  Member: 'bg-slate-100 text-slate-700 border-slate-200',
};

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        projectStatusClasses[status] ?? 'bg-slate-100 text-slate-700 border-slate-200'
      }`}
    >
      {PROJECT_STATUS_LABELS[status] ?? status}
    </span>
  );
}

export function SprintStatusBadge({ status }: { status: SprintStatus }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        sprintStatusClasses[status] ?? 'bg-slate-100 text-slate-700 border-slate-200'
      }`}
    >
      {SPRINT_STATUS_LABELS[status] ?? status}
    </span>
  );
}

export function RoleBadge({ role }: { role: MemberRole }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        roleClasses[role] ?? 'bg-slate-100 text-slate-700 border-slate-200'
      }`}
    >
      {ROLE_LABELS[role] ?? role}
    </span>
  );
}
