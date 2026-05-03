// Wrapper around @caffeineai/core-infrastructure useActor
// Pre-binds the project's createActor function so hooks don't need to pass it
import { useActor as _useActor } from "@caffeineai/core-infrastructure";
import { createActor } from "../backend";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyActor = any;

export function useActor(): { actor: AnyActor | null; isFetching: boolean } {
  // createActor is typed as createActorFunction<Backend>; cast to any to
  // satisfy the generic parameter while still returning a usable actor.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const result = _useActor(createActor as any);
  return result as { actor: AnyActor | null; isFetching: boolean };
}
