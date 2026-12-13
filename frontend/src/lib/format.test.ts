import { describe, expect, it } from 'vitest'
import { formatSchedule, yearRange } from './format'

describe('yearRange', () => {
  it('handles running, ended and single-year shows', () => {
    expect(yearRange('2012-04-15', null, 'Running')).toBe('2012 – present')
    expect(yearRange('2012-04-15', '2017-04-16', 'Ended')).toBe('2012 – 2017')
    expect(yearRange('2020-01-01', '2020-06-01', 'Ended')).toBe('2020')
    expect(yearRange(null, null, 'In Development')).toBeNull()
  })
})

describe('formatSchedule', () => {
  it('joins days and time', () => {
    expect(formatSchedule(['Monday', 'Tuesday'], '21:00')).toBe('Monday, Tuesday at 21:00')
    expect(formatSchedule(['Sunday'], null)).toBe('Sunday')
    expect(formatSchedule([], '21:00')).toBeNull()
  })
})
