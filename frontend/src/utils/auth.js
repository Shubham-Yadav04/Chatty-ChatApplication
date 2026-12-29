export function beginOAuthLogin(requestedReturnTo) {
  const currentPath = `${window.location.pathname}${window.location.search}${window.location.hash}`
  const returnTo = requestedReturnTo ?? (window.location.pathname === '/' ? '/home' : currentPath)
  const safeReturnTo = returnTo.startsWith('/') && !returnTo.startsWith('//')
    ? returnTo
    : '/home'

  window.localStorage.setItem('chatty.oauthReturnTo', safeReturnTo)
  window.location.assign(`${import.meta.env.VITE_BACKEND_URI}oauth2/authorization/google`)
}
