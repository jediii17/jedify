/**
 * Jedify - ToastManager
 * Central state manager for all toast notifications.
 */

import { DEFAULTS, ORDERING, TOAST_TYPES } from '../utils/constants.js';
import {
    getOrCreateContainer,
    createToastElement,
    removeToastElement,
    updateToastElement,
} from './DOMManager.js';

let idCounter = 0;

function generateId() {
    idCounter += 1;
    return `jedify-${Date.now()}-${idCounter}`;
}

class ToastManager {
    constructor() {
        /** @type {Map<string, object>} Active (visible) toasts */
        this.active = new Map();

        /** @type {Array<object>} Queued toasts waiting to be shown */
        this.queue = [];

        /** @type {Map<string, number>} Timer IDs for auto-dismiss */
        this.timers = new Map();

        /** @type {string} Ordering mode: 'newest' or 'oldest' */
        this.order = DEFAULTS.order;

        /** @type {number} Max visible toasts */
        this.visibleCount = DEFAULTS.visibleCount;

        /** @type {string} Default position */
        this.defaultPosition = DEFAULTS.position;

        /** @type {number} Default duration */
        this.defaultDuration = DEFAULTS.duration;
    }

    /**
     * Adds a new toast notification.
     * @param {object} options
     * @returns {string} The toast ID
     */
    add(options) {
        const toastData = {
            id: generateId(),
            title: options.title || '',
            description: options.description || '',
            message: options.message || '',
            type: options.type || DEFAULTS.type,
            duration: options.duration !== undefined ? options.duration : this.defaultDuration,
            dismissible: options.dismissible !== undefined ? options.dismissible : DEFAULTS.dismissible,
            position: options.position || this.defaultPosition,
        };

        // Check if we have room to display
        const activeCount = this._countActiveByPosition(toastData.position);

        if (activeCount >= this.visibleCount) {
            // Queue the toast
            this.queue.push(toastData);
            return toastData.id;
        }

        this._showToast(toastData);
        return toastData.id;
    }

    /**
     * Actually renders a toast on screen.
     * @param {object} toastData
     * @private
     */
    _showToast(toastData) {
        this.active.set(toastData.id, toastData);

        const container = getOrCreateContainer(toastData.position);
        const el = createToastElement(toastData);

        // Always prepend in DOM so newest is visually in front without extra z-index hacks,
        // though our --index css var handles z-depth properly now.
        container.prepend(el);

        // Bind close button
        if (toastData.dismissible) {
            const closeBtn = el.querySelector('.jedify-toast__close');
            if (closeBtn) {
                closeBtn.addEventListener('click', () => this.remove(toastData.id));
            }
        }

        // Auto dismiss timer
        if (toastData.duration > 0) {
            const timerId = setTimeout(() => {
                this.remove(toastData.id);
            }, toastData.duration);
            this.timers.set(toastData.id, timerId);
        }

        // Recalculate stacking offsets for this group
        this._updatePositions(toastData.position);
    }

    /**
     * Removes a toast by ID.
     * @param {string} toastId
     */
    async remove(toastId) {
        const toastData = this.active.get(toastId);
        if (!toastData) return;

        // Clear timer
        if (this.timers.has(toastId)) {
            clearTimeout(this.timers.get(toastId));
            this.timers.delete(toastId);
        }

        // Trigger staggered exit animation (closing description first)
        const el = document.querySelector(`[data-jedify-id="${toastId}"]`);
        if (el) {
            el.classList.add('jedify-toast--closing-description');
            // Give 400ms delay for description to collapse before removal
            await new Promise(resolve => setTimeout(resolve, 400));
        }

        this.active.delete(toastId);
        await removeToastElement(toastId);

        // Ensure stack adjusts fluidly after removal
        this._updatePositions(toastData.position);

        // Show next queued toast for this position if available
        this._processQueue(toastData.position);
    }

    /**
     * Updates CSS variables for 3D stacking and hover expansion.
     * @param {string} position The top-* or bottom-* position group to update
     * @private
     */
    _updatePositions(position) {
        const isTop = position.includes('top');
        const direction = isTop ? 1 : -1;
        const stackOffset = 14; // pixels to peek out

        // Get array of active toast DOM elements for this position, 
        // assumed to be returned in standard DOM order (newest first due to prepend)
        const container = document.querySelector(`.jedify-container.jedify-position-${position}`);
        if (!container) return;

        const toasts = Array.from(container.querySelectorAll('.jedify-toast'));
        let hoverAccumulator = 0;

        toasts.forEach((el, index) => {
            // Set Z-depth index (0 is newest/frontmost)
            el.style.setProperty('--index', index);

            // Set stacked overlapping offset
            el.style.setProperty('--y-offset', `${direction * index * stackOffset}px`);

            // Set hover expansion offset (add up actual heights plus gap)
            el.style.setProperty('--hover-offset-y', `${direction * hoverAccumulator}px`);

            // accumulate height + 12px gap for the next toast's hover position
            const toastHeight = el.getBoundingClientRect().height || 50;
            hoverAccumulator += toastHeight + 12;
        });
    }

    /**
     * Process the queue: show the next toast if there is space.
     * @param {string} position
     * @private
     */
    _processQueue(position) {
        if (this.queue.length === 0) return;

        const activeCount = this._countActiveByPosition(position);
        if (activeCount >= this.visibleCount) return;

        // Find the next queued toast for this position
        const idx = this.queue.findIndex((t) => t.position === position);
        if (idx === -1) return;

        const nextToast = this.queue.splice(idx, 1)[0];
        this._showToast(nextToast);
    }

    /**
     * Count active toasts for a given position.
     * @param {string} position
     * @returns {number}
     * @private
     */
    _countActiveByPosition(position) {
        let count = 0;
        this.active.forEach((t) => {
            if (t.position === position) count++;
        });
        return count;
    }

    /**
     * Updates an existing toast.
     * @param {string} toastId
     * @param {object} newOptions
     */
    update(toastId, newOptions) {
        const existing = this.active.get(toastId);
        if (!existing) return;

        // Merge new options
        if (newOptions.message !== undefined) existing.message = newOptions.message;
        if (newOptions.type !== undefined) existing.type = newOptions.type;
        if (newOptions.dismissible !== undefined) existing.dismissible = newOptions.dismissible;

        // Update DOM
        updateToastElement(toastId, existing);

        // Re-bind close button
        if (existing.dismissible) {
            const el = document.querySelector(`[data-jedify-id="${toastId}"]`);
            if (el) {
                const closeBtn = el.querySelector('.jedify-toast__close');
                if (closeBtn) {
                    closeBtn.addEventListener('click', () => this.remove(toastId));
                }
            }
        }

        // Reset timer if new duration provided
        if (newOptions.duration !== undefined) {
            if (this.timers.has(toastId)) {
                clearTimeout(this.timers.get(toastId));
                this.timers.delete(toastId);
            }
            if (newOptions.duration > 0) {
                existing.duration = newOptions.duration;
                const timerId = setTimeout(() => {
                    this.remove(toastId);
                }, newOptions.duration);
                this.timers.set(toastId, timerId);
            }
        }

        this.active.set(toastId, existing);
    }

    /**
     * Sets the ordering mode.
     * @param {'newest'|'oldest'} order
     */
    setOrder(order) {
        if (order === ORDERING.NEWEST || order === ORDERING.OLDEST) {
            this.order = order;
        }
    }

    /**
     * Sets the maximum visible toast count.
     * @param {number} count
     */
    setVisibleCount(count) {
        if (typeof count === 'number' && count > 0) {
            this.visibleCount = count;
        }
    }

    /**
     * Clears all active toasts and the queue.
     */
    clearAll() {
        this.timers.forEach((timerId) => clearTimeout(timerId));
        this.timers.clear();

        this.active.forEach((_, toastId) => {
            removeToastElement(toastId);
        });
        this.active.clear();
        this.queue = [];
    }
}

export default ToastManager;
