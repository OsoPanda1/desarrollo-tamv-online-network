/**
 * Explicit halt control for governed agent runs.
 *
 * The default is halted. Resuming is an in-memory state change made by the
 * caller; it is not production authorization, an approval or a signed order.
 */

const UTC_MS = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

export interface KillSwitchState {
  halted: boolean;
  reason: string | null;
  changedAt: string;
}

function assertUtc(value: string): void {
  if (typeof value !== "string" || !UTC_MS.test(value)) {
    throw new TypeError("changedAt must be UTC with milliseconds");
  }
}

export function createKillSwitch(initial: {
  halted?: boolean;
  reason?: string | null;
  changedAt: string;
}) {
  assertUtc(initial.changedAt);
  let state: KillSwitchState = {
    halted: initial.halted ?? true,
    reason: initial.reason ?? (initial.halted === false ? null : "default-deny: kill switch starts halted"),
    changedAt: initial.changedAt,
  };

  return {
    snapshot(): KillSwitchState {
      return { ...state };
    },

    halt(reason: string, changedAt: string): KillSwitchState {
      assertUtc(changedAt);
      if (typeof reason !== "string" || reason.trim().length === 0) {
        throw new TypeError("halt reason must be a non-empty string");
      }
      state = { halted: true, reason: reason.slice(0, 200), changedAt };
      return this.snapshot();
    },

    resume(changedAt: string): KillSwitchState {
      assertUtc(changedAt);
      state = { halted: false, reason: null, changedAt };
      return this.snapshot();
    },
  };
}

export type KillSwitch = ReturnType<typeof createKillSwitch>;
