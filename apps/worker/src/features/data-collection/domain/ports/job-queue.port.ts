// Job queue port (interface)
// Domain layer - defines the contract for job queue operations

export interface JobQueuePort {
  add(jobName: string, data: unknown, options?: unknown): Promise<unknown>;
}

