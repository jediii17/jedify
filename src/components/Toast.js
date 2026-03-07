/**
 * Jedify - Toast Component
 * Provides convenience methods for creating toasts of specific types.
 */

import { TOAST_TYPES } from '../utils/constants.js';

/**
 * Creates a typed toast options config.
 * @param {string|object} content - The message string or an object with { title, description }
 * @param {string} type
 * @param {object} [options]
 * @returns {object}
 */
export function createToastOptions(content, type, options = {}) {
    if (typeof content === 'object' && content !== null) {
        return {
            title: content.title || '',
            description: content.description || '',
            message: content.message || content.description || '', // Fallback for backward compatibility
            type,
            ...options,
        };
    }
    return {
        message: content,
        type,
        ...options,
    };
}

/**
 * Shortcut creators for each toast type.
 */
export const toastTypes = {
    success: (message, options) =>
        createToastOptions(message, TOAST_TYPES.SUCCESS, options),

    error: (message, options) =>
        createToastOptions(message, TOAST_TYPES.ERROR, options),

    info: (message, options) =>
        createToastOptions(message, TOAST_TYPES.INFO, options),

    warning: (message, options) =>
        createToastOptions(message, TOAST_TYPES.WARNING, options),

    show: (message, options) =>
        createToastOptions(message, TOAST_TYPES.DEFAULT, options),
};
