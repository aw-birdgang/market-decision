// Rule engine for signal evaluation

import {
  SignalEvaluator,
  SignalEvaluationResult,
  SignalType,
  SignalLevel,
  IndicatorType,
  Timeframe,
  Indicator,
  IndicatorDirection,
} from '@market-decision/core';

export class RuleEngine implements SignalEvaluator {
  async evaluate(
    indicators: Indicator[],
    timeframe: Timeframe,
  ): Promise<SignalEvaluationResult | null> {
    if (indicators.length === 0) {
      return null;
    }

    // 지표별 방향성 분석
    const directions = this.analyzeIndicatorDirections(indicators);

    // 룰 평가
    const rules = this.getRules();
    const evaluations: SignalEvaluationResult[] = [];

    for (const rule of rules) {
      const result = rule.evaluate(directions, timeframe);
      if (result) {
        evaluations.push(result);
      }
    }

    if (evaluations.length === 0) {
      return null;
    }

    // 가장 높은 신뢰도의 시그널 반환
    const bestSignal = evaluations.reduce((best, current) =>
      current.confidence > best.confidence ? current : best,
    );

    return bestSignal;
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
    } else {
      return { direction: 'NEUTRAL', strength: 0 };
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
    // 실제로는 현재 가격과 비교해야 함
    return { direction: 'NEUTRAL', strength: 0 };
  }

  private getVolumeDirection(value: number): {
    direction: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
    strength: number;
  } {
    // Volume ratio가 1보다 크면 거래량 증가 (강세 신호)
    if (value > 1.5) {
      return { direction: 'BULLISH', strength: Math.min(100, ((value - 1) / 1) * 100) };
    } else if (value < 0.5) {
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

  private getRules(): Array<{
    evaluate: (
      directions: IndicatorDirection[],
      timeframe: Timeframe,
    ) => SignalEvaluationResult | null;
  }> {
    return [
      // 과열 룰: RSI가 70 이상이면 과열 신호
      {
        evaluate: (directions, timeframe) => {
          const rsi = directions.find((d) => d.indicatorType === IndicatorType.RSI);
          if (rsi && rsi.direction === 'BEARISH' && rsi.strength > 70) {
            return {
              type: SignalType.OVERHEAT,
              level: SignalLevel.RISK_WARNING,
              message: `RSI 과열 신호 (${rsi.value.toFixed(2)})`,
              indicators: { RSI: rsi.value },
              confidence: rsi.strength,
            };
          }
          return null;
        },
      },
      // 매수 기회 룰: RSI가 30 이하이고 MACD가 양수면 매수 기회
      {
        evaluate: (directions, timeframe) => {
          const rsi = directions.find((d) => d.indicatorType === IndicatorType.RSI);
          const macd = directions.find((d) => d.indicatorType === IndicatorType.MACD);
          if (
            rsi &&
            rsi.direction === 'BULLISH' &&
            rsi.strength > 50 &&
            macd &&
            macd.direction === 'BULLISH'
          ) {
            return {
              type: SignalType.OPPORTUNITY,
              level: SignalLevel.ENTRY_CONSIDER,
              message: `매수 기회 신호 (RSI: ${rsi.value.toFixed(2)}, MACD: ${macd.value.toFixed(2)})`,
              indicators: { RSI: rsi.value, MACD: macd.value },
              confidence: (rsi.strength + macd.strength) / 2,
            };
          }
          return null;
        },
      },
      // 추세 변화 룰: MACD가 음수에서 양수로 전환
      {
        evaluate: (directions, timeframe) => {
          const macd = directions.find((d) => d.indicatorType === IndicatorType.MACD);
          if (macd && macd.direction === 'BULLISH' && macd.strength > 60) {
            return {
              type: SignalType.TREND_CHANGE,
              level: SignalLevel.ENTRY_CONSIDER,
              message: `추세 변화 신호 (MACD: ${macd.value.toFixed(2)})`,
              indicators: { MACD: macd.value },
              confidence: macd.strength,
            };
          }
          return null;
        },
      },
      // 리스크 경고 룰: 여러 지표가 약세 신호
      {
        evaluate: (directions, timeframe) => {
          const bearishSignals = directions.filter((d) => d.direction === 'BEARISH');
          if (bearishSignals.length >= 2) {
            const avgStrength =
              bearishSignals.reduce((sum, d) => sum + d.strength, 0) / bearishSignals.length;
            if (avgStrength > 50) {
              return {
                type: SignalType.RISK_WARNING,
                level: SignalLevel.RISK_WARNING,
                message: `리스크 경고 신호 (약세 지표 ${bearishSignals.length}개)`,
                indicators: Object.fromEntries(
                  bearishSignals.map((d) => [d.indicatorType, d.value]),
                ),
                confidence: avgStrength,
              };
            }
          }
          return null;
        },
      },
    ];
  }
}
