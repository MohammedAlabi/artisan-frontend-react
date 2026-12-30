import type {
  AppNotification,
  Invitation,
  MemberRole,
  MemberStatus,
  MyTasksGroup,
  Project,
  ProjectDetail,
  ProjectMember,
  ProjectSprintsResponse,
  ProjectStatus,
  Sprint,
  SprintStatus,
  SprintTask,
  Task,
  User,
} from '../types/api';

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api';
const TOKEN_KEY = 'artisan_token';

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export class ApiError extends Error {
  status: number;
  errors?: Record<string, string[]>;

  constructor(status: number, message: string, errors?: Record<string, string[]>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers as Record<string, string> | undefined),
  };

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (res.status === 204) {
    return undefined as T;
  }

  const body = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new ApiError(res.status, body.message ?? 'حدث خطأ في الاتصال بالخادم', body.errors);
  }

  return (body.data !== undefined ? body.data : body) as T;
}

export const authApi = {
  register: (payload: { name: string; email: string; password: string; avatar_index?: number }) =>
    api<{ user: User; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (payload: { email: string; password: string; device_name?: string }) =>
    api<{ user: User; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ device_name: 'artisan-react-web', ...payload }),
    }),
  me: () => api<User>('/auth/me'),
  logout: () => api<void>('/auth/logout', { method: 'POST' }),
};

export const profileApi = {
  get: () => api<User>('/profile'),
  update: (payload: { name?: string; avatar_index?: number }) =>
    api<User>('/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
};

export const projectsApi = {
  list: () => api<Project[]>('/projects'),
  get: (id: number) => api<ProjectDetail>(`/projects/${id}`),
  create: (payload: {
    name: string;
    description?: string | null;
    status?: ProjectStatus;
    deadline?: string | null;
  }) =>
    api<Project>('/projects', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (
    id: number,
    payload: {
      name?: string;
      description?: string | null;
      status?: ProjectStatus;
      deadline?: string | null;
    }
  ) =>
    api<Project>(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  delete: (id: number) => api<void>(`/projects/${id}`, { method: 'DELETE' }),
};

export const membersApi = {
  list: (projectId: number) => api<ProjectMember[]>(`/projects/${projectId}/members`),
  update: (
    projectId: number,
    memberId: number,
    payload: { role?: Exclude<MemberRole, 'Owner'>; status?: MemberStatus }
  ) =>
    api<ProjectMember>(`/projects/${projectId}/members/${memberId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  remove: (projectId: number, memberId: number) =>
    api<void>(`/projects/${projectId}/members/${memberId}`, { method: 'DELETE' }),
};

export const invitationsApi = {
  list: () => api<Invitation[]>('/invitations'),
  invite: (projectId: number, payload: { email: string; role: Exclude<MemberRole, 'Owner'> }) =>
    api<Invitation>(`/projects/${projectId}/invitations`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  accept: (invitationId: number) =>
    api<void>(`/invitations/${invitationId}/accept`, { method: 'POST' }),
  decline: (invitationId: number) =>
    api<void>(`/invitations/${invitationId}/decline`, { method: 'POST' }),
};

export const sprintsApi = {
  listByProject: (projectId: number) =>
    api<ProjectSprintsResponse>(`/projects/${projectId}/sprints`),
  get: (sprintId: number) => api<Sprint>(`/sprints/${sprintId}`),
  create: (payload: {
    name: string;
    project_id: number;
    description?: string | null;
    status?: SprintStatus;
    must_start_at?: string | null;
    deadline?: string | null;
  }) =>
    api<Sprint>('/sprints', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (
    sprintId: number,
    payload: {
      name?: string;
      description?: string | null;
      status?: SprintStatus;
      must_start_at?: string | null;
      deadline?: string | null;
    }
  ) =>
    api<Sprint>(`/sprints/${sprintId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  delete: (sprintId: number) => api<void>(`/sprints/${sprintId}`, { method: 'DELETE' }),
};

export const tasksApi = {
  myTasks: () => api<MyTasksGroup[]>('/tasks'),
  listByProject: (projectId: number) => api<Task[]>(`/tasks?project_id=${projectId}`),
  get: (taskId: number) => api<{ task: Task; assignments: SprintTask[] }>(`/tasks/${taskId}`),
  create: (payload: {
    task_name: string;
    project_id: number;
    description?: string | null;
    status?: ProjectStatus;
    deadline?: string | null;
  }) =>
    api<Task>('/tasks', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (
    taskId: number,
    payload: {
      task_name?: string;
      description?: string | null;
      status?: ProjectStatus;
      deadline?: string | null;
    }
  ) =>
    api<Task>(`/tasks/${taskId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  delete: (taskId: number) => api<void>(`/tasks/${taskId}`, { method: 'DELETE' }),
};

export const sprintTasksApi = {
  list: (sprintId?: number) =>
    api<SprintTask[]>(sprintId ? `/sprint-tasks?sprint_id=${sprintId}` : '/sprint-tasks'),
  get: (sprintTaskId: number) =>
    api<{ sprint_task: SprintTask; task: Task; sprint: Sprint; assignee: User }>(
      `/sprint-tasks/${sprintTaskId}`
    ),
  create: (payload: {
    sprint_id: number;
    task_id: number;
    assigned_to: number;
    comment?: string | null;
    file_path?: string | null;
  }) =>
    api<SprintTask>('/sprint-tasks', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (
    sprintTaskId: number,
    payload: {
      assigned_to?: number;
      comment?: string | null;
      file_path?: string | null;
    }
  ) =>
    api<SprintTask>(`/sprint-tasks/${sprintTaskId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  updateStatus: (sprintTaskId: number, status: ProjectStatus) =>
    api<void>(`/sprint-tasks/${sprintTaskId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    }),
  delete: (sprintTaskId: number) =>
    api<void>(`/sprint-tasks/${sprintTaskId}`, { method: 'DELETE' }),
};

export const notificationsApi = {
  list: () => api<AppNotification[]>('/notifications'),
  markRead: (id: number) => api<void>(`/notifications/${id}/read`, { method: 'PUT' }),
  markAllRead: () => api<void>('/notifications/read-all', { method: 'PUT' }),
  delete: (id: number) => api<void>(`/notifications/${id}`, { method: 'DELETE' }),
};
