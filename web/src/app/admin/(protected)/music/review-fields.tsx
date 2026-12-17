'use client'

import { Field, inputClass } from '@/components/admin/ui'
import { ScoreBadge } from '@/components/ui/score-badge'
import { parseCredits, type ReviewFields } from '@/lib/admin-music'
import { VibeInput } from './vibe-input'

type ReviewFieldProps = {
  fields: ReviewFields
  onChange: (fields: ReviewFields) => void
}

const isScore = (value: string) => value !== '' && Number.isInteger(Number(value)) && Number(value) >= 0 && Number(value) <= 100

export function ReviewFieldInputs({ fields, onChange }: ReviewFieldProps) {
  const change = (name: keyof ReviewFields, value: string) => onChange({ ...fields, [name]: value })

  return (
    <>
      <div className="flex items-end gap-3">
        <Field label="점수(100점 만점)" className="w-40">
          <input
            type="number"
            required
            min={0}
            max={100}
            step={1}
            inputMode="numeric"
            value={fields.rating}
            onChange={(event) => change('rating', event.target.value)}
            className={inputClass}
          />
        </Field>
        {isScore(fields.rating) && <ScoreBadge rating={Number(fields.rating)} />}
      </div>
      <div className="flex flex-col gap-1">
        <Field label="평론">
          <textarea
            rows={12}
            value={fields.body}
            onChange={(event) => change('body', event.target.value)}
            className={`${inputClass} resize-y`}
          />
        </Field>
        <p className="text-right text-caption text-muted tabular-nums">{fields.body.length}자</p>
      </div>
      <VibeInput value={fields.tags} onChange={(tags) => onChange({ ...fields, tags })} />
      <Field label="장르(쉼표 구분)">
        <input value={fields.genres} onChange={(event) => change('genres', event.target.value)} className={inputClass} />
      </Field>
    </>
  )
}

export function CreditsInput({ fields, onChange, formId }: ReviewFieldProps & { formId: string }) {
  return (
    <div className="flex flex-col gap-1">
      <Field label="참여자(한 줄에 하나, 역할: 이름)">
        <textarea
          form={formId}
          rows={6}
          value={fields.credits}
          onChange={(event) => onChange({ ...fields, credits: event.target.value })}
          className={`${inputClass} resize-y`}
        />
      </Field>
      <p className="text-right text-caption text-muted">인식된 참여자 {parseCredits(fields.credits).length}명</p>
    </div>
  )
}
