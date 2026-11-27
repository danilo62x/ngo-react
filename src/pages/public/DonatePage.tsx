import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useNgoStore } from '@/stores/ngo'
import { useDonateStore } from '@/stores/donate'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { findCampaign } from '@/data/query'
import { formatCurrency } from '@/lib/format'
import type { DonationType, PaymentMethod } from '@/data/types'
import { TextField } from '@/components/ui/FormikField'
import DonationForm from '@/components/ngo/DonationForm'
import IconBase from '@/components/ui/IconBase'

interface DonorValues {
  name: string
  email: string
  cpf: string
  payment: PaymentMethod
  cardNumber: string
  cardName: string
  cardExpiry: string
  cardCvv: string
}

const STEPS = ['amount', 'data', 'payment', 'done'] as const
type Step = (typeof STEPS)[number]

export default function DonatePage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle(t('donate.title'))
  const navigate = useNavigate()
  const [params] = useSearchParams()

  const campaigns = useNgoStore((s) => s.campaigns)
  const addDonation = useNgoStore((s) => s.addDonation)
  const user = useAuthStore((s) => s.user)
  const notify = useUiStore((s) => s.notifySuccess)

  const amount = useDonateStore((s) => s.amount)
  const recurrence = useDonateStore((s) => s.recurrence)
  const campaignId = useDonateStore((s) => s.campaignId)
  const setAmount = useDonateStore((s) => s.setAmount)
  const setRecurrence = useDonateStore((s) => s.setRecurrence)
  const setCampaign = useDonateStore((s) => s.setCampaign)
  const resetDraft = useDonateStore((s) => s.reset)

  const [stepIndex, setStepIndex] = useState(0)
  const step: Step = STEPS[stepIndex]

  // Seed the campaign from the ?c=slug query param.
  const slug = params.get('c')
  useEffect(() => {
    if (slug) {
      const c = findCampaign(campaigns, slug)
      if (c) setCampaign(c.id)
    }
  }, [slug, campaigns, setCampaign])

  const campaign = campaignId != null ? campaigns.find((c) => c.id === campaignId) : undefined
  const activeCampaigns = campaigns.filter((c) => c.status === 'ativa')

  const req = t('donate.validation.required')
  const schema = Yup.object({
    name: Yup.string().required(req).min(3, t('donate.validation.min')),
    email: Yup.string().email(t('donate.validation.email')).required(req),
    cpf: Yup.string().required(req),
    cardNumber: Yup.string().when('payment', { is: 'card', then: (s) => s.required(req).min(13, t('donate.validation.card')) }),
    cardName: Yup.string().when('payment', { is: 'card', then: (s) => s.required(req) }),
    cardExpiry: Yup.string().when('payment', { is: 'card', then: (s) => s.required(req) }),
    cardCvv: Yup.string().when('payment', { is: 'card', then: (s) => s.required(req).min(3, t('donate.validation.cvv')) }),
  })

  const initialValues: DonorValues = {
    name: user?.name ?? '',
    email: user?.email ?? '',
    cpf: '',
    payment: 'pix',
    cardNumber: '',
    cardName: '',
    cardExpiry: '',
    cardCvv: '',
  }

  function handleSubmit(values: DonorValues) {
    if (step === 'data') {
      setStepIndex(2)
      return
    }
    // payment step -> record the donation
    addDonation({
      donorId: user?.id ?? 0,
      donorName: values.name,
      campaignId: campaign?.id ?? null,
      campaignTitle: campaign?.title ?? t('donate.generalFund'),
      amount,
      type: recurrence,
      status: 'confirmada',
      method: values.payment,
    })
    notify(t('donate.thankYou'))
    setStepIndex(3)
  }

  // Confirmation screen
  if (step === 'done') {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-success-50 text-success-500 dark:bg-success-500/15">
          <IconBase name="check-circle" size={40} />
        </span>
        <h1 className="mt-6 text-2xl font-bold text-heading sm:text-3xl">{t('donate.confirmTitle')}</h1>
        <p className="mt-3 text-muted">
          {t('donate.confirmText', {
            amount: formatCurrency(amount, lang),
            recurrence: t(`donate.${recurrence}`).toLowerCase(),
          })}
        </p>
        {campaign && <p className="mt-1 text-sm text-muted">{t('donate.confirmCampaign', { campaign: campaign.title })}</p>}
        <div className="mt-8 flex justify-center gap-3">
          <Link to="/campanhas" className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white hover:bg-brand-600">
            {t('nav.campaigns')}
          </Link>
          <Link
            to="/"
            onClick={() => resetDraft()}
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-themed px-5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <IconBase name="home" size={16} />
            {t('notFound.home')}
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-center text-3xl font-bold text-heading sm:text-4xl">{t('donate.title')}</h1>
      <p className="mt-2 text-center text-muted">{t('donate.subtitle')}</p>

      {/* Stepper */}
      <div className="mx-auto mt-8 flex max-w-md items-center">
        {(['amount', 'data', 'payment'] as Step[]).map((s, i) => (
          <div key={s} className="flex flex-1 items-center last:flex-none">
            <div className="flex items-center gap-2">
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition ${
                  i < stepIndex ? 'bg-success-500 text-white' : i === stepIndex ? 'bg-brand-500 text-white' : 'border border-themed text-muted'
                }`}
              >
                {i < stepIndex ? <IconBase name="check" size={16} /> : i + 1}
              </span>
              <span className={`hidden text-sm font-medium sm:block ${i === stepIndex ? 'text-heading' : 'text-muted'}`}>
                {t(`donate.steps.${s}`)}
              </span>
            </div>
            {i < 2 && <span className={`mx-3 h-px flex-1 ${i < stepIndex ? 'bg-success-500' : 'bg-gray-200 dark:bg-gray-700'}`} />}
          </div>
        ))}
      </div>

      <div className="surface-card mt-8 rounded-2xl border p-6 sm:p-8">
        {step === 'amount' && (
          <div className="space-y-6">
            <div>
              <label className="mb-2 block text-sm font-medium text-heading">{t('donate.selectCampaign')}</label>
              <select
                value={campaignId ?? ''}
                onChange={(e) => setCampaign(e.target.value ? Number(e.target.value) : null)}
                className="focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body"
              >
                <option value="">{t('donate.generalFund')}</option>
                {activeCampaigns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
            <DonationForm
              amount={amount}
              recurrence={recurrence}
              onAmount={setAmount}
              onRecurrence={(r: DonationType) => setRecurrence(r)}
            />
            <button
              type="button"
              onClick={() => setStepIndex(1)}
              disabled={amount <= 0}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-50"
            >
              {t('common.continue')}
              <IconBase name="arrow-right" size={16} />
            </button>
          </div>
        )}

        {(step === 'data' || step === 'payment') && (
          <Formik initialValues={initialValues} validationSchema={schema} onSubmit={handleSubmit}>
            {({ values, setFieldValue }) => (
              <Form className="space-y-5">
                {step === 'data' && (
                  <>
                    <h2 className="text-lg font-semibold text-heading">{t('donate.yourData')}</h2>
                    <TextField name="name" label={t('donate.name')} />
                    <TextField name="email" type="email" label={t('donate.email')} />
                    <TextField name="cpf" label={t('donate.cpf')} placeholder="000.000.000-00" />
                  </>
                )}

                {step === 'payment' && (
                  <>
                    <h2 className="text-lg font-semibold text-heading">{t('donate.payment')}</h2>
                    <div className="grid grid-cols-3 gap-2">
                      {(['pix', 'card', 'boleto'] as PaymentMethod[]).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setFieldValue('payment', m)}
                          className={`flex flex-col items-center gap-2 rounded-lg border px-3 py-4 text-sm font-medium transition ${
                            values.payment === m ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/10' : 'border-themed text-body'
                          }`}
                        >
                          <IconBase name={m === 'card' ? 'credit-card' : m === 'pix' ? 'zap' : 'list'} size={22} />
                          {t(`donate.methods.${m}`)}
                        </button>
                      ))}
                    </div>
                    {values.payment === 'card' && (
                      <div className="space-y-4 pt-2">
                        <TextField name="cardNumber" label={t('donate.cardNumber')} placeholder="0000 0000 0000 0000" />
                        <TextField name="cardName" label={t('donate.cardName')} />
                        <div className="grid grid-cols-2 gap-4">
                          <TextField name="cardExpiry" label={t('donate.cardExpiry')} placeholder="MM/AA" />
                          <TextField name="cardCvv" label={t('donate.cardCvv')} placeholder="123" />
                        </div>
                      </div>
                    )}
                    {values.payment === 'pix' && (
                      <p className="rounded-lg bg-blue-light-50 p-4 text-sm text-blue-light-700 dark:bg-blue-light-500/10">{t('donate.pixInfo')}</p>
                    )}
                    {values.payment === 'boleto' && (
                      <p className="rounded-lg bg-warning-50 p-4 text-sm text-warning-700 dark:bg-warning-500/10">{t('donate.boletoInfo')}</p>
                    )}
                  </>
                )}

                {/* Summary line */}
                <div className="flex items-center justify-between rounded-lg bg-gray-50 px-4 py-3 text-sm dark:bg-white/5">
                  <span className="text-muted">{t('donate.summary')}</span>
                  <span className="font-semibold text-heading">
                    {formatCurrency(amount, lang)} · {t(`donate.${recurrence}`)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setStepIndex((i) => i - 1)}
                    className="flex h-11 items-center gap-2 rounded-lg border border-themed px-5 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    <IconBase name="arrow-left" size={16} />
                    {t('common.back')}
                  </button>
                  <button
                    type="submit"
                    className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600 sm:flex-none"
                  >
                    {step === 'payment' ? t('donate.confirmDonation') : t('common.continue')}
                    <IconBase name="arrow-right" size={16} />
                  </button>
                </div>
              </Form>
            )}
          </Formik>
        )}
      </div>
    </div>
  )
}
