/** Full page load after sign-in state changes, so no cached admin screens survive. */
export function reloadTo(path: "/admin/login" | "/admin/login?expired=1" | "/admin/dashboard") {
  window.location.assign(path);
}
