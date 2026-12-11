import {API_BASE_URL} from '../../shared/api/config';

export type AuthUser = {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image?: string;
};

export type LoginResponse = AuthUser & {
  accessToken: string;
  refreshToken: string;
};

export type RegisterInput = {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
};

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH';
  body?: unknown;
  token?: string;
};

async function request<T>(
  path: string,
  {method = 'GET', body, token}: RequestOptions = {},
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? {Authorization: `Bearer ${token}`} : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      data && typeof data.message === 'string' ? data.message : 'Request failed';
    throw new Error(message);
  }
  return data as T;
}

export function login(username: string, password: string) {
  return request<LoginResponse>('/auth/login', {
    method: 'POST',
    body: {username, password, expiresInMins: 60},
  });
}

export async function verifyCredentials(username: string, password: string): Promise<void> {
  await login(username, password);
}

export function getCurrentUser(token: string) {
  return request<AuthUser>('/auth/me', {token});
}

export async function updateProfile(
  userId: number,
  profile: Pick<AuthUser, 'firstName' | 'lastName'>,
  token?: string,
): Promise<void> {
  await request<unknown>(`/users/${userId}`, {
    method: 'PATCH',
    body: profile,
    token,
  });
}

export async function updatePassword(
  userId: number,
  password: string,
  token: string,
): Promise<void> {
  await request<unknown>(`/users/${userId}`, {
    method: 'PATCH',
    body: {password},
    token,
  });
}

// DummyJSON simulates registration: it replies as if the user was created
// but does not actually save it.
export function registerUser(input: RegisterInput) {
  return request<{id: number}>('/users/add', {method: 'POST', body: input});
}