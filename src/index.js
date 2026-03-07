/**
 * Jedify - Main Entry Point
 * Exports the public toast API.
 */

import './styles/jedify.css';
import ToastManager from './core/ToastManager.js';
import { toastTypes } from './components/Toast.js';

const manager = new ToastManager();

/**
 * The public toast API.
 */
const toast = {
    /**
     * Show a success toast.
     * @param {string} message
     * @param {object} [options]
     * @returns {string} Toast ID
     */
    success(message, options) {
        return manager.add(toastTypes.success(message, options));
    },

    /**
     * Show an error toast.
     * @param {string} message
     * @param {object} [options]
     * @returns {string} Toast ID
     */
    error(message, options) {
        return manager.add(toastTypes.error(message, options));
    },

    /**
     * Show an info toast.
     * @param {string} message
     * @param {object} [options]
     * @returns {string} Toast ID
     */
    info(message, options) {
        return manager.add(toastTypes.info(message, options));
    },

    /**
     * Show a warning toast.
     * @param {string} message
     * @param {object} [options]
     * @returns {string} Toast ID
     */
    warning(message, options) {
        return manager.add(toastTypes.warning(message, options));
    },

    /**
     * Show a generic toast.
     * @param {string} message
     * @param {object} [options]
     * @returns {string} Toast ID
     */
    show(message, options) {
        return manager.add(toastTypes.show(message, options));
    },

    /**
     * Update an existing toast.
     * @param {string} id - Toast ID
     * @param {object} options - New options (message, type, duration, dismissible)
     */
    update(id, options) {
        manager.update(id, options);
    },

    /**
     * Dismiss a specific toast.
     * @param {string} id - Toast ID
     */
    dismiss(id) {
        manager.remove(id);
    },

    /**
     * Clear all active toasts and the queue.
     */
    clearAll() {
        manager.clearAll();
    },

    /**
     * Set the ordering of new toasts.
     * @param {'newest'|'oldest'} order
     */
    setOrder(order) {
        manager.setOrder(order);
    },

    /**
     * Set the maximum visible toast count.
     * @param {number} count
     */
    setVisibleCount(count) {
        manager.setVisibleCount(count);
    },
};

export { toast };
export default toast;
