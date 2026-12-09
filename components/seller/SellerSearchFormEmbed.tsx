'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { SellerStep1 } from './steps/SellerStep1';
import { SellerStep2 } from './steps/SellerStep2';
import { SellerStep3 } from './steps/SellerStep3';
import type { Step1Data } from './steps/SellerStep1';
import type { Step2Data } from './steps/SellerStep2';
import { SellerContactStep, type ContactData } from './steps/SellerContactStep';
import { startSellerSearch, updateSellerSearch } from '@/app/actions/seller-search';

const TOTAL_STEPS = 3;

const STEP_HEADERS = [
  { titleKey: 'step1.title', subtitleKey: 'step1.subtitle' },
  { titleKey: 'step2.title', subtitleKey: 'step2.subtitle' },
  { titleKey: 'step3.title', subtitleKey: 'step3.subtitle' },
] as const;

// shortForm: campaign pages. Step 1 asks only name, email and phone and saves
// the row at once; the usual questions follow as optional steps that update it.
export function SellerSearchFormEmbed({ shortForm }: { shortForm?: { vertical: string; source?: string } } = {}) {
  const t = useTranslations('sellerSearch');
  if (shortForm) return <ShortSellerSearchForm vertical={shortForm.vertical} source={shortForm.source} />;
  return <FullSellerSearchForm t={t} />;
}

type T = ReturnType<typeof useTranslations<'sellerSearch'>>;

function FullSellerSearchForm({ t }: { t: T }) {

  const [currentStep, setCurrentStep] = useState(1);
  const [step1Data, setStep1Data] = useState<Step1Data | null>(null);
  const [step2Data, setStep2Data] = useState<Step2Data | null>(null);
  const [completed, setCompleted] = useState(false);

  function handleStep1Complete(data: Step1Data) {
    setStep1Data(data);
    setCurrentStep(2);
  }

  function handleStep2Complete(data: Step2Data) {
    setStep2Data(data);
    setCurrentStep(3);
  }

  function handleStep3Complete() {
    setCompleted(true);
  }

  if (completed) return <Success t={t} />;

  const { titleKey, subtitleKey } = STEP_HEADERS[currentStep - 1];

  return (
    <div>
      <StepHeader t={t} step={currentStep} total={TOTAL_STEPS} title={t(titleKey)} subtitle={t(subtitleKey)} />

      {currentStep === 1 && <SellerStep1 onComplete={handleStep1Complete} />}
      {currentStep === 2 && <SellerStep2 onComplete={handleStep2Complete} />}
      {currentStep === 3 && step1Data && step2Data && (
        <SellerStep3 step1={step1Data} step2={step2Data} onComplete={handleStep3Complete} />
      )}
    </div>
  );
}

const SHORT_TOTAL_STEPS = 4;

function ShortSellerSearchForm({ vertical, source }: { vertical: string; source?: string }) {
  const t = useTranslations('sellerSearch');
  const [step, setStep] = useState(1);
  const [rowId, setRowId] = useState<string | null>(null);
  const [step1Data, setStep1Data] = useState<Step1Data | null>(null);
  const [step2Data, setStep2Data] = useState<Step2Data | null>(null);
  const [completed, setCompleted] = useState(false);

  async function handleContact(data: ContactData) {
    setRowId(await startSellerSearch({ ...data, vertical, source }));
    setStep(2);
  }

  // Optional answers are saved as each step is left; the contact details are
  // already stored, so a failure here never blocks the visitor.
  function saveAnswers(answers: Parameters<typeof updateSellerSearch>[1]) {
    if (!rowId) return;
    updateSellerSearch(rowId, answers).catch((error) => console.error('[seller-search] update failed', error));
  }

  if (completed) return <Success t={t} />;

  const headers = [
    { title: t('short.contactTitle'), subtitle: t('short.contactSubtitle') },
    { title: t('step1.title'), subtitle: t('short.optionalSubtitle') },
    { title: t('step2.title'), subtitle: t('short.optionalSubtitle') },
    { title: t('step3.title'), subtitle: t('short.optionalSubtitle') },
  ];

  return (
    <div>
      <StepHeader t={t} step={step} total={SHORT_TOTAL_STEPS} {...headers[step - 1]} />

      {step === 1 && <SellerContactStep onSubmit={handleContact} />}
      {step === 2 && (
        <SellerStep1
          optional
          presetVertical={vertical}
          onComplete={(data) => {
            setStep1Data(data);
            saveAnswers({ revenue_range: data.revenue_range, had_valuation: data.had_valuation });
            setStep(3);
          }}
        />
      )}
      {step === 3 && (
        <SellerStep2
          optional
          onComplete={(data) => {
            setStep2Data(data);
            saveAnswers({ priorities: data.priorities, timeline: data.timeline });
            setStep(4);
          }}
        />
      )}
      {step === 4 && step1Data && step2Data && rowId && (
        <SellerStep3
          step1={step1Data}
          step2={step2Data}
          onComplete={() => setCompleted(true)}
          shortForm={{ onSave: (answers) => updateSellerSearch(rowId, answers) }}
        />
      )}
    </div>
  );
}

function Success({ t }: { t: T }) {
  return (
      <div className="py-12 text-center">
        <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#EBF1ED]">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M5 13L9 17L19 7" stroke="var(--color-accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <p className="font-[family-name:var(--font-serif)] text-[22px] font-semibold tracking-[-0.02em] text-[var(--color-text)] mb-2">
          {t('success.heading')}
        </p>
        <p className="text-[14px] text-[var(--color-muted)] leading-[1.65]">
          {t('success.body')}
        </p>
      </div>
  );
}

function StepHeader({ t, step, total, title, subtitle }: { t: T; step: number; total: number; title: string; subtitle: string }) {
  return (
    <>
      <div className="mb-5 h-[3px] w-full overflow-hidden rounded-full bg-[var(--color-border)]">
        <div
          className="h-full rounded-full bg-[var(--color-accent)] transition-all duration-300"
          style={{ width: `${(step / total) * 100}%` }}
        />
      </div>
      <p className="mb-2 text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--color-accent)]">
        {t('steps.stepPrefix')} {step} {t('steps.stepOf')} {total}
      </p>
      <h2 className="font-[family-name:var(--font-serif)] text-[26px] font-semibold tracking-[-0.02em] leading-[1.2] text-[var(--color-text)] mb-2">
        {title}
      </h2>
      <p className="text-[14px] text-[var(--color-muted)] leading-[1.6] mb-8">
        {subtitle}
      </p>
    </>
  );
}
