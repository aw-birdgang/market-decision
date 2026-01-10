import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Inject,
} from '@nestjs/common';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { Reflector } from '@nestjs/core';
import { CACHE_TTL_KEY, CACHE_KEY_PREFIX } from '../decorators/cache.decorator';

@Injectable()
export class CacheInterceptor implements NestInterceptor {
  constructor(
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    private reflector: Reflector,
  ) {}

  async intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest();
    const { method, url, query, params } = request;

    // GET 요청만 캐싱
    if (method !== 'GET') {
      return next.handle();
    }

    // 캐시 키 생성
    const cacheKeyPrefix = this.reflector.get<string>(
      CACHE_KEY_PREFIX,
      context.getHandler(),
    ) || 'default';
    
    const cacheKey = `${cacheKeyPrefix}:${url}:${JSON.stringify({ ...query, ...params })}`;

    // 캐시에서 조회
    const cachedData = await this.cacheManager.get(cacheKey);
    if (cachedData) {
      console.log(`[CacheInterceptor] Cache HIT for key: ${cacheKey}`);
      console.log(`[CacheInterceptor] Cached data:`, JSON.stringify(cachedData).substring(0, 200));
      return of(cachedData);
    }
    
    console.log(`[CacheInterceptor] Cache MISS for key: ${cacheKey}`);

    // 캐시 TTL 가져오기 (기본 60초)
    const ttl = this.reflector.get<number>(CACHE_TTL_KEY, context.getHandler()) || 60;

    return next.handle().pipe(
      tap(async (data) => {
        // 응답 데이터 캐싱
        await this.cacheManager.set(cacheKey, data, ttl * 1000);
      }),
    );
  }
}

