// TODO: What/Why is this being called using `this`?
export function isXhr(request = this) {
  return (
    request?.headers['x-requested-with'] === 'XMLHttpRequest' ||
    request?.headers['hx-request-type'] === 'partial' ||
    request?.headers['hx-request-type'] === 'full'
  )
}
