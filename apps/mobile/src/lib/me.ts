import { useAuth } from '@clerk/expo';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { api, type User } from '@/lib/api';

// The signed-in learner's profile from our API (Clerk only knows their name and email).
export function useMe() {
  const { isSignedIn, userId } = useAuth();
  return useQuery({ queryKey: ['me', userId], queryFn: api.me, enabled: !!isSignedIn, retry: 1 });
}

export function useSetMe() {
  const { userId } = useAuth();
  const queryClient = useQueryClient();
  return (user: User) => queryClient.setQueryData(['me', userId], user);
}
