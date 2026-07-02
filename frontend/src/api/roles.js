/**
 * Get the list of available user roles.
 * Roles are fixed and do not require an API call.
 * @returns {string[]} Array of role names
 */
export function getRoles() {
  return ['Admin', 'Manager', 'Reviewer', 'Viewer'];
}
