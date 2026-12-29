export function beginOAuthLogin() {
  const currentPath = `${window.location.pathname}${window.location.search}${window.location.hash}`
  const returnTo = window.location.pathname === '/' ? '/home' : currentPath

  window.localStorage.setItem('chatty.oauthReturnTo', returnTo)
  window.location.assign(`${import.meta.env.VITE_BACKEND_URI}oauth2/authorization/google`)
}
