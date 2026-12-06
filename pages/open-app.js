// Existing Today home-screen shortcuts may still open the old root URL.
const installedToday =
  window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true
location.replace(installedToday ? './today/' : './spot/')
