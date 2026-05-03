import { useMutation } from "@tanstack/react-query";
import { useActor } from "./useActor";
import { useInternetIdentity } from "./useInternetIdentity";

export function useDeleteAccount() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Actor not available");
      if (!identity) throw new Error("Must be authenticated to delete account");
      return actor.deleteAccount();
    },
  });
}

// Export alias for backward compatibility
export const useAccountDeletion = useDeleteAccount;
