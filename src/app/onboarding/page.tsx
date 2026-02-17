'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { StepIndicator } from '@/components/onboarding/step-indicator';
import { useOnboarding } from '@/hooks/use-onboarding';
import type { DayOfWeek, WorkType, ExperienceLevel } from '@/types';

const WORK_TYPE_OPTIONS = [
  { value: 'freelancer', label: '프리랜서 / 1인 사업자' },
  { value: 'employee', label: '직장인' },
  { value: 'student', label: '학생' },
  { value: 'other', label: '기타' },
];

const EXPERIENCE_OPTIONS = [
  { value: 'beginner', label: '초보 - 처음 사용해요' },
  { value: 'intermediate', label: '중급 - 일정 관리 앱을 써봤어요' },
  { value: 'advanced', label: '고급 - 생산성 도구에 익숙해요' },
];

const DAYS: { value: DayOfWeek; label: string }[] = [
  { value: 'mon', label: '월' },
  { value: 'tue', label: '화' },
  { value: 'wed', label: '수' },
  { value: 'thu', label: '목' },
  { value: 'fri', label: '금' },
  { value: 'sat', label: '토' },
  { value: 'sun', label: '일' },
];

const TOTAL_STEPS = 3;

export default function OnboardingPage() {
  const router = useRouter();
  const { saving, error, saveOnboarding } = useOnboarding();

  const [step, setStep] = useState(0);
  const [workType, setWorkType] = useState<WorkType>('freelancer');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('beginner');
  const [workStart, setWorkStart] = useState('09:00');
  const [workEnd, setWorkEnd] = useState('18:00');
  const [workDays, setWorkDays] = useState<DayOfWeek[]>(['mon', 'tue', 'wed', 'thu', 'fri']);

  const toggleDay = (day: DayOfWeek) => {
    setWorkDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  };

  const handleFinish = async () => {
    const result = await saveOnboarding({
      work_type: workType,
      work_hours: {
        start: workStart,
        end: workEnd,
        days: workDays,
      },
      calendar_connected: true,
      experience_level: experienceLevel,
    });

    if (result) {
      router.push('/');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-stone-50 px-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-stone-900">환영합니다!</h1>
          <p className="mt-1 text-sm text-stone-500">
            몇 가지 설정으로 나에게 맞는 스케줄을 시작해요.
          </p>
        </div>

        <StepIndicator currentStep={step} totalSteps={TOTAL_STEPS} />

        {step === 0 && (
          <div className="space-y-6 rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="font-medium text-stone-900">나의 업무 유형</h2>
            <Select
              options={WORK_TYPE_OPTIONS}
              value={workType}
              onChange={(e) => setWorkType(e.target.value as WorkType)}
            />
            <Select
              label="도구 숙련도"
              options={EXPERIENCE_OPTIONS}
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}
            />
            <Button className="w-full" onClick={() => setStep(1)}>
              다음
            </Button>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-6 rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="font-medium text-stone-900">근무 시간 설정</h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-stone-700">시작 시간</label>
                <input
                  type="time"
                  value={workStart}
                  onChange={(e) => setWorkStart(e.target.value)}
                  className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-stone-700">종료 시간</label>
                <input
                  type="time"
                  value={workEnd}
                  onChange={(e) => setWorkEnd(e.target.value)}
                  className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-stone-700">근무 요일</label>
              <div className="flex gap-2">
                {DAYS.map((day) => (
                  <button
                    key={day.value}
                    onClick={() => toggleDay(day.value)}
                    className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-medium transition-colors ${
                      workDays.includes(day.value)
                        ? 'bg-stone-900 text-white'
                        : 'border border-stone-200 text-stone-500 hover:bg-stone-50'
                    }`}
                  >
                    {day.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="secondary" className="flex-1" onClick={() => setStep(0)}>
                이전
              </Button>
              <Button className="flex-1" onClick={() => setStep(2)} disabled={workDays.length === 0}>
                다음
              </Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="font-medium text-stone-900">설정 확인</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-stone-500">업무 유형</span>
                <span className="text-stone-900">
                  {WORK_TYPE_OPTIONS.find((o) => o.value === workType)?.label}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">근무 시간</span>
                <span className="text-stone-900">
                  {workStart} - {workEnd}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">근무 요일</span>
                <span className="text-stone-900">
                  {workDays
                    .map((d) => DAYS.find((day) => day.value === d)?.label)
                    .join(', ')}
                </span>
              </div>
            </div>

            {error && <p className="text-sm text-red-500">{error}</p>}

            <div className="flex gap-2">
              <Button variant="secondary" className="flex-1" onClick={() => setStep(1)}>
                이전
              </Button>
              <Button className="flex-1" onClick={handleFinish} disabled={saving}>
                {saving ? '저장 중...' : '시작하기'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
