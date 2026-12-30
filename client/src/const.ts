/** Compatibility helper for existing view components; authentication is local email/password only. */
export const startLogin = () => {
  window.location.assign("/login");
};
