import { PageTitle } from '@/components/admin/ui'
import { ReviewCreateForm } from './review-create-form'

export default function NewReviewPage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <PageTitle title="새 평론" />
      <ReviewCreateForm />
    </div>
  )
}
