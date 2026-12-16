import htmx from 'htmx.org'
import 'htmx.org/dist/ext/hx-head.js'
import 'htmx.org/dist/ext/hx-csp.js'

htmx.config.history = 'reload'
htmx.config.safeEval = true

// Reload page on auth error
htmx.on('htmx:response:error', (event) => {
  const statusCode = event.detail?.ctx?.response?.status
  if (statusCode === 401 || statusCode === 404) {
    window.location.reload(true)
  }
})

// Re-init GDS and CDP Modules
htmx.on('htmx:after:process', (event) => {
  if (event.target !== document.body) {
    window.cdp.initAll(event.target)
  }
})

htmx.registerExtension('history-push-no-empty-params', {
  htmx_before_history_update: (_elt, detail) => {
    const url = new URL(detail.history.path, window.location.origin)

    for (const [key, value] of [...url.searchParams.entries()]) {
      if (value === '') {
        url.searchParams.delete(key)
      }
    }

    detail.history.path = `${url.pathname}${url.search}`
  }
})
