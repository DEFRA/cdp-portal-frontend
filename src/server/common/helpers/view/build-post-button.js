export function buildPostButton({
  action,
  text,
  csrf,
  classes = [
    'govuk-button',
    'app-button',
    'app-button--primary',
    'app-button--small'
  ],
  formClasses = [],
  hiddenFields = {},
  preventDoubleClick = false,
  dataTestId = 'app-button'
}) {
  const formClassAttribute = formClasses.length
    ? ` class="${formClasses.join(' ')}"`
    : ''
  const hiddenInputs = Object.entries(hiddenFields)
    .map(
      ([name, value]) => `<input type="hidden" name="${name}" value="${value}">`
    )
    .join('')

  return `<form action="${action}" method="POST"${formClassAttribute}>
    <input type="hidden" name="csrfToken" value="${csrf}">${hiddenInputs}
    <button
      type="submit"
      class="${classes.join(' ')}"
      data-module="govuk-button"${preventDoubleClick ? ' data-prevent-double-click="true"' : ''}
      data-testid="${dataTestId}">
      ${text}
    </button>
  </form>`
}
