import { useTranslation } from 'react-i18next'
import Badge from '@/components/ui/Badge'
import type { CampaignStatus, DonationStatus, ProjectStatus } from '@/data/types'

type AnyStatus = CampaignStatus | DonationStatus | ProjectStatus

const COLOR: Record<AnyStatus, 'brand' | 'success' | 'warning' | 'error' | 'gray'> = {
  // campaigns
  ativa: 'brand',
  concluida: 'success',
  rascunho: 'gray',
  // donations
  confirmada: 'success',
  pendente: 'warning',
  falha: 'error',
  // projects
  andamento: 'brand',
  planejado: 'warning',
  concluido: 'success',
}

interface Props {
  status: AnyStatus
  /** translation namespace: 'campaignStatus' | 'donationStatus' | 'projectStatus' */
  kind: 'campaignStatus' | 'donationStatus' | 'projectStatus'
}

export default function StatusPill({ status, kind }: Props) {
  const { t } = useTranslation()
  return (
    <Badge color={COLOR[status]} dot>
      {t(`${kind}.${status}`)}
    </Badge>
  )
}
