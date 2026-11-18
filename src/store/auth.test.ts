import { AxiosError, AxiosHeaders, type AxiosResponse } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '@/lib/api';
import type { User } from '@/types';
import { useAuthStore } from './auth';

const user: User = {
  id: 7,
  name: 'Priya Sharma',
  email: 'priya@example.com',
  phone: null,
  avatar_url: null,
  role: 'user',
  created_at: '2026-08-28T09:30:00',
};

function httpError(status: number): AxiosError {
  const config = { headers: new AxiosHeaders() };
  const response = { status, data: {}, statusText: '', headers: {}, config } as AxiosResponse;
  return new AxiosError('Request failed', 'ERR', config, {}, response);
}

describe('auth store hydrate()', () => {
  beforeEach(() => {
    useAuthStore.setState({ user, token: 'token', isAuthenticated: true, isAdmin: false });
  });

  it('refreshes the user when the token is accepted', async () => {
    vi.spyOn(api, 'get').mockResolvedValue({ data: { ...user, role: 'admin' } });
    await useAuthStore.getState().hydrate();
    expect(useAuthStore.getState()).toMatchObject({ isAuthenticated: true, isAdmin: true });
  });

  it.each([401, 403])('ends the session on a %i', async (status) => {
    vi.spyOn(api, 'get').mockRejectedValue(httpError(status));
    await useAuthStore.getState().hydrate();
    expect(useAuthStore.getState()).toMatchObject({
      user: null,
      token: null,
      isAuthenticated: false,
    });
  });

  it.each([
    ['the network is down', new AxiosError('Network Error', 'ERR_NETWORK')],
    ['the server errors', httpError(500)],
  ])('keeps the session when %s', async (_label, error) => {
    vi.spyOn(api, 'get').mockRejectedValue(error);
    await useAuthStore.getState().hydrate();
    expect(useAuthStore.getState()).toMatchObject({
      user,
      token: 'token',
      isAuthenticated: true,
    });
  });
});
