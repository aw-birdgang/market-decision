import Link from 'next/link';
import { Button } from '@market-decision/ui';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Market Decision
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Crypto & Stock Market Decision Support Platform
          </p>
          <p className="text-lg text-gray-700 mb-12 max-w-2xl mx-auto">
            코인과 주식 시장 지표를 구조화하여 사용자가 매매 타이밍을 판단할 수 있도록 지원하는 플랫폼입니다.
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/dashboard">
              <Button size="lg">대시보드 시작하기</Button>
            </Link>
            <Link href="/watchlist">
              <Button variant="outline" size="lg">
                관심 자산 관리
              </Button>
            </Link>
          </div>
        </div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl font-semibold mb-3">실시간 지표</h3>
            <p className="text-gray-600">
              RSI, MACD, MA 등 다양한 기술적 분석 지표를 실시간으로 제공합니다.
            </p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl font-semibold mb-3">합의도 분석</h3>
            <p className="text-gray-600">
              여러 지표의 방향성을 종합하여 0~100 점수로 합의도를 계산합니다.
            </p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl font-semibold mb-3">시그널 알림</h3>
            <p className="text-gray-600">
              과열, 추세 변화, 리스크 등 중요한 시그널을 자동으로 감지합니다.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
