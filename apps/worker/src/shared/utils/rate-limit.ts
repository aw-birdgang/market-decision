// Rate limiting utilities

export class RateLimiter {
  private queue: Array<() => void> = [];
  private running = 0;
  private maxConcurrent: number;
  private minDelay: number;
  private lastCallTime = 0;

  constructor(maxConcurrent: number = 1, minDelay: number = 1000) {
    this.maxConcurrent = maxConcurrent;
    this.minDelay = minDelay;
  }

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      this.queue.push(async () => {
        try {
          const now = Date.now();
          const timeSinceLastCall = now - this.lastCallTime;
          if (timeSinceLastCall < this.minDelay) {
            await new Promise((resolve) =>
              setTimeout(resolve, this.minDelay - timeSinceLastCall),
            );
          }
          this.lastCallTime = Date.now();
          const result = await fn();
          resolve(result);
        } catch (error) {
          reject(error);
        } finally {
          this.running--;
          this.processQueue();
        }
      });
      this.processQueue();
    });
  }

  private processQueue(): void {
    if (this.running >= this.maxConcurrent || this.queue.length === 0) {
      return;
    }
    this.running++;
    const task = this.queue.shift();
    if (task) {
      task();
    }
  }
}
