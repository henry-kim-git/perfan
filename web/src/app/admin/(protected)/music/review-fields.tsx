'use client'

import { parseCredits, type ReviewFields } from '@/lib/admin-music'

const RATINGS = Array.from({ length: 10 }, (_, index) => String(10 - index))

export function ReviewFieldInputs({
  fields,
  onChange,
}: {
  fields: ReviewFields
  onChange: (fields: ReviewFields) => void
}) {
  const change = (name: keyof ReviewFields, value: string) => onChange({ ...fields, [name]: value })

  return (
    <>
      <p>
        <label>
          별점(10점 만점){' '}
          <select required value={fields.rating} onChange={(event) => change('rating', event.target.value)}>
            <option value="">선택</option>
            {RATINGS.map((rating) => (
              <option key={rating} value={rating}>
                {rating}
              </option>
            ))}
          </select>
        </label>
      </p>
      <p>
        <label>
          평론
          <br />
          <textarea rows={10} cols={60} value={fields.body} onChange={(event) => change('body', event.target.value)} />
        </label>
      </p>
      <p>
        <label>
          태그(쉼표 구분, 영문 소문자·숫자·하이픈){' '}
          <input value={fields.tags} onChange={(event) => change('tags', event.target.value)} />
        </label>
      </p>
      <p>
        <label>
          장르(쉼표 구분){' '}
          <input value={fields.genres} onChange={(event) => change('genres', event.target.value)} />
        </label>
      </p>
      <p>
        <label>
          참여자(한 줄에 하나, 역할: 이름)
          <br />
          <textarea rows={6} cols={60} value={fields.credits} onChange={(event) => change('credits', event.target.value)} />
        </label>
        <br />
        인식된 참여자 {parseCredits(fields.credits).length}명
      </p>
      <p>
        <label>
          청취일{' '}
          <input
            type="date"
            required
            value={fields.listenedOn}
            onChange={(event) => change('listenedOn', event.target.value)}
          />
        </label>
      </p>
    </>
  )
}
