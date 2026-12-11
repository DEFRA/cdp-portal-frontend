import upperFirst from 'lodash/upperFirst.js'
import kebabCase from 'lodash/kebabCase.js'
import assign from 'lodash/assign.js'
import isArray from 'lodash/isArray.js'
import isObject from 'lodash/isObject.js'
import isNil from 'lodash/isNil.js'
import compact from 'lodash/compact.js'
import union from 'lodash/union.js'
import startCase from 'lodash/startCase.js'
import find from 'lodash/find.js'
import pickBy from 'lodash/pickBy.js'
import { formatDistanceToNow } from 'date-fns'
import { uid } from 'uid'

import { pluralise } from '#server/common/helpers/pluralise.js'
import { formatDate } from '#server/common/helpers/date/format-date.js'
import { relativeDate } from '#server/common/helpers/date/relative-date.js'
import { sanitiseUser } from '#server/common/helpers/sanitisation/sanitise-user.js'
import { partial } from 'filesize'

import { encodePathSegments } from '#server/common/services/bucket-service/encodePathSegments.js'
import escapeRegExp from 'lodash/escapeRegExp.js'

const formatText = (value) => upperFirst(kebabCase(value))

const numberFormatter = new Intl.NumberFormat('en-GB', {
  notation: 'compact',
  maximumSignificantDigits: 3
})
const formatNumber = (value) => numberFormatter.format(value)

const formatFileSize = partial({
  locale: 'en-GB'
})

function uppercaseMatch(value, matches = []) {
  return value
    .split(' ')
    .map((word) =>
      matches.includes(word.toLowerCase()) ? word.toUpperCase() : word
    )
    .join(' ')
}

function replaceIgnoreCase(value, original, replacement) {
  return value?.replace(new RegExp(escapeRegExp(original), 'gi'), replacement)
}

function includes(value, match) {
  return value?.includes(match)
}

export {
  assign,
  compact,
  find,
  formatDate,
  formatDistanceToNow,
  formatText,
  formatNumber,
  kebabCase,
  isArray,
  isNil,
  pluralise,
  relativeDate,
  sanitiseUser,
  startCase,
  union,
  pickBy,
  uppercaseMatch,
  isObject,
  formatFileSize,
  encodePathSegments,
  uid,
  replaceIgnoreCase,
  includes
}
