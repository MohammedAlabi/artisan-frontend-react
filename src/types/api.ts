export interface User {
  id: number;
  name: string;
  email: string;
  avatar_index: number;
  email_verified_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export type ProjectStatus = 'Pending' | 'In Progress' | 'Completed' | 'Canceled';
export type SprintStatus = 'active' | 'finished';
export type MemberRole = 'Owner' | 'Manager' | 'Member';
export type MemberStatus = 'Active' | 'Suspended';

export interface Project {
  id: number;
  name: string;
  description: string | null;
  status: ProjectStatus;
  deadline: string | null;
  owner_id: number;
  created_at: string;
  updated_at: string;
}

export interface ProjectMember {
  id: number;
  project_id: number;
  user_id: number;
  role: MemberRole;
  status: MemberStatus;
  user?: User;
  name?: string;
  email?: string;
  avatar_index?: number;
  created_at?: string;
  updated_at?: string;
}

export interface ProjectDetail extends Project {
  owner?: User;
  members?: ProjectMember[];
  sprints_count?: number;
  tasks_count?: number;
}

export interface Invitation {
  id: number;
  project_id: number;
  inviter_id?: number;
  invitee_id?: number;
  email?: string;
  role: MemberRole;
  status: string;
  project?: Project;
  project_name?: string;
  inviter?: User;
  created_at: string;
  updated_at?: string;
}

export interface Sprint {
  id: number;
  name: string;
  description: string | null;
  project_id: number;
  status: SprintStatus;
  must_start_at: string | null;
  finished_at: string | null;
  deadline: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProjectSprintsResponse {
  project_id: number;
  project_name: string;
  sprints: Sprint[];
}

export interface Task {
  id: number;
  task_name: string;
  project_id: number;
  description: string | null;
  status: ProjectStatus;
  started_at: string | null;
  finished_at: string | null;
  deadline: string | null;
  created_at: string;
  updated_at: string;
}

export interface SprintTask {
  id: number;
  sprint_id: number;
  task_id: number;
  assigned_to: number;
  file_path: string | null;
  comment: string | null;
  created_at: string;
  updated_at: string;
  task?: Task;
  sprint?: Sprint;
  assignee?: User;
}

export interface MyTasksGroup {
  project: Project;
  tasks: (Task & { sprint_task_id?: number; sprint_tasks?: SprintTask[] })[];
}

export interface AppNotification {
  id: number;
  kind: 'project_invitation' | 'task_assigned' | string;
  title: string;
  message: string;
  data: Record<string, unknown> | null;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
}

export const PROJECT_STATUS_OPTIONS: ProjectStatus[] = [
  'Pending',
  'In Progress',
  'Completed',
  'Canceled',
];

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  Pending: 'قيد الانتظار',
  'In Progress': 'قيد التنفيذ',
  Completed: 'مكتمل',
  Canceled: 'ملغي',
};

export const SPRINT_STATUS_LABELS: Record<SprintStatus, string> = {
  active: 'نشط',
  finished: 'منتهي',
};

export const ROLE_LABELS: Record<MemberRole, string> = {
  Owner: 'مالك',
  Manager: 'مدير',
  Member: 'عضو',
};
