/**
 * Shared frontend API configuration. Keep the existing environment override so
 * deployments do not need to change individual feature modules.
 */
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';
