import { Module } from '@nestjs/common';
import { SignalController } from './presentation/signal.controller';
import { GetSignalsUseCase } from './application/get-signals.usecase';
import { GetSignalTimelineUseCase } from './application/get-signal-timeline.usecase';
import { PrismaSignalRepository } from './infrastructure/repositories/prisma-signal.repository';
import { SignalRepository } from '@market-decision/core';
import { SIGNAL_REPOSITORY_TOKEN } from './signal.tokens';

@Module({
  controllers: [SignalController],
  providers: [
    GetSignalsUseCase,
    GetSignalTimelineUseCase,
    {
      provide: SIGNAL_REPOSITORY_TOKEN,
      useClass: PrismaSignalRepository,
    },
  ],
  exports: [SIGNAL_REPOSITORY_TOKEN],
})
export class SignalModule {}

