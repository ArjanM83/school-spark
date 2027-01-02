import assert from 'node:assert/strict'
import { test } from 'node:test'
import { missesDigit, sum } from './questions.ts'

test('a right answer with a digit missing', () => {
  assert.ok(missesDigit('1', sum(4, 4)))
  assert.ok(missesDigit('10', sum(10, 10)))
  for (const given of ['', '6', '8', '16', '18', '161']) assert.ok(!missesDigit(given, sum(4, 4)), given)
  assert.ok(!missesDigit('7', sum(2, 4)))
})
