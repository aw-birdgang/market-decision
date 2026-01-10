// BullMQ Queue Adapter
// Infrastructure layer - implements JobQueuePort

import { Queue } from 'bullmq';
import { JobQueuePort } from '../../domain/ports';

export class BullMQQueueAdapter implements JobQueuePort {
  constructor(private queue: Queue) {}

  async add(jobName: string, data: unknown, options?: unknown): Promise<unknown> {
    return this.queue.add(jobName, data, options as any);
  }
}

