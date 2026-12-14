const PUBLICATION_TIME_ZONE = 'Asia/Seoul'

const isoDateFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: PUBLICATION_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

export const toPublicationDate = (instant: string) => isoDateFormat.format(new Date(instant))
