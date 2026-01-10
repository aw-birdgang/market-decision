// Consensus scoring logic

import {
  ConsensusCalculator,
  ConsensusCalculationResult,
  IndicatorDirection,
  Timeframe,
  Indicator,
  IndicatorType,
} from '@market-decision/core';

export class ConsensusScorer implements ConsensusCalculator {
  async calculate(
    indicators: Indicator[],
    timeframe: Timeframe,
  ): Promise<ConsensusCalculationResult> {
    if (indicators.length === 0) {
      return {
        score: 50, // 중립
        indicators: {},
        conflicts: [],
      };
    }

    // 지표별 방향성 분석
    const directions = this.analyzeIndicatorDirections(indicators);

    // 합의도 점수 계산
    const score = this.calculateConsensusScore(directions);

    // 충돌 지표 감지
    const conflicts = this.detectConflicts(directions);

    return {
      score: Math.round(score),
      indicators: Object.fromEntries(
        directions.map((d) => [
          d.indicatorType,
          {
            indicatorType: d.indicatorType,
            value: d.value,
            direction: d.direction,
            strength: d.strength,
          },
        ]),
      ),
      conflicts,
    };
  }

  private analyzeIndicatorDirections(indicators: Indicator[]): IndicatorDirection[] {
    return indicators.map((indicator) => {
      const direction = this.getIndicatorDirection(indicator);
      return {
        indicatorType: indicator.type,
        value: indicator.value,
        direction: direction.direction,
        strength: direction.strength,
      };
    });
  }

  private getIndicatorDirection(indicator: Indicator): {
    direction: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
    strength: number;
  } {
    switch (indicator.type) {
      case IndicatorType.RSI:
        return this.getRSIDirection(indicator.value);
      case IndicatorType.MACD:
        return this.getMACDDirection(indicator.value);
      case IndicatorType.MA:
        return this.getMADirection(indicator.value);
      case IndicatorType.VOLUME:
        return this.getVolumeDirection(indicator.value);
      case IndicatorType.ATR:
        return this.getATRDirection(indicator.value);
      default:
        return { direction: 'NEUTRAL', strength: 0 };
    }
  }

  private getRSIDirection(value: number): {
    direction: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
    strength: number;
  } {
    if (value >= 70) {
      return { direction: 'BEARISH', strength: Math.min(100, ((value - 70) / 30) * 100) };
    } else if (value <= 30) {
      return { direction: 'BULLISH', strength: Math.min(100, ((30 - value) / 30) * 100) };
    } else if (value > 50) {
      return { direction: 'BEARISH', strength: ((value - 50) / 20) * 50 };
    } else {
      return { direction: 'BULLISH', strength: ((50 - value) / 20) * 50 };
    }
  }

  private getMACDDirection(value: number): {
    direction: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
    strength: number;
  } {
    if (value > 0) {
      return { direction: 'BULLISH', strength: Math.min(100, Math.abs(value) * 10) };
    } else if (value < 0) {
      return { direction: 'BEARISH', strength: Math.min(100, Math.abs(value) * 10) };
    } else {
      return { direction: 'NEUTRAL', strength: 0 };
    }
  }

  private getMADirection(value: number): {
    direction: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
    strength: number;
  } {
    // MA는 단독으로는 방향성을 판단하기 어려우므로 NEUTRAL 반환
    return { direction: 'NEUTRAL', strength: 0 };
  }

  private getVolumeDirection(value: number): {
    direction: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
    strength: number;
  } {
    // Volume ratio가 1보다 크면 거래량 증가 (강세 신호)
    if (value > 1.2) {
      return { direction: 'BULLISH', strength: Math.min(100, ((value - 1) / 1) * 100) };
    } else if (value < 0.8) {
      return { direction: 'BEARISH', strength: Math.min(100, ((1 - value) / 1) * 100) };
    } else {
      return { direction: 'NEUTRAL', strength: 0 };
    }
  }

  private getATRDirection(value: number): {
    direction: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
    strength: number;
  } {
    // ATR은 변동성 지표이므로 방향성 판단에 직접 사용하기 어려움
    return { direction: 'NEUTRAL', strength: 0 };
  }

  private calculateConsensusScore(directions: IndicatorDirection[]): number {
    if (directions.length === 0) {
      return 50; // 중립
    }

    let bullishScore = 0;
    let bearishScore = 0;
    let totalStrength = 0;

    for (const direction of directions) {
      if (direction.direction === 'BULLISH') {
        bullishScore += direction.strength;
        totalStrength += direction.strength;
      } else if (direction.direction === 'BEARISH') {
        bearishScore += direction.strength;
        totalStrength += direction.strength;
      }
    }

    if (totalStrength === 0) {
      return 50; // 중립
    }

    // 0-100 점수로 변환 (50이 중립)
    // bullishScore가 높으면 50 이상, bearishScore가 높으면 50 이하
    const score = 50 + ((bullishScore - bearishScore) / totalStrength) * 50;

    return Math.max(0, Math.min(100, score));
  }

  private detectConflicts(directions: IndicatorDirection[]): string[] {
    const conflicts: string[] = [];

    const bullishCount = directions.filter((d) => d.direction === 'BULLISH').length;
    const bearishCount = directions.filter((d) => d.direction === 'BEARISH').length;

    // 강세와 약세 신호가 모두 존재하면 충돌로 간주
    if (bullishCount > 0 && bearishCount > 0) {
      const strongBullish = directions.filter(
        (d) => d.direction === 'BULLISH' && d.strength > 50,
      );
      const strongBearish = directions.filter(
        (d) => d.direction === 'BEARISH' && d.strength > 50,
      );

      if (strongBullish.length > 0 && strongBearish.length > 0) {
        conflicts.push(
          `강세 지표 ${strongBullish.length}개와 약세 지표 ${strongBearish.length}개가 충돌`,
        );
      }
    }

    return conflicts;
  }
}
