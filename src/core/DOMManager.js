/**
 * Jedify - DOMManager
 * Handles all DOM manipulation for toast notifications.
 */

import { ICONS, TOAST_TYPES } from '../utils/constants.js';

/** @type {Map<string, HTMLElement>} */
const containers = new Map();

/**
 * Ensures a toast container exists for a given position.
 * @param {string} position
 * @returns {HTMLElement}
 */
export function getOrCreateContainer(position) {
    if (containers.has(position)) {
        return containers.get(position);
    }

    const container = document.createElement('div');
    container.className = `jedify-container jedify-position-${position}`;
    container.setAttribute('data-jedify-position', position);
    container.setAttribute('aria-live', 'polite');
    container.setAttribute('aria-relevant', 'additions removals');
    container.setAttribute('role', 'status');
    document.body.appendChild(container);
    containers.set(position, container);

    return container;
}

/**
 * Creates the DOM element for a single toast.
 * @param {object} toastData
 * @returns {HTMLElement}
 */
export function createToastElement(toastData) {
    const el = document.createElement('div');
    el.className = `jedify-toast jedify-toast--${toastData.type}`;
    el.setAttribute('data-jedify-id', toastData.id);
    el.setAttribute('role', 'alert');

    el.innerHTML = buildInnerHTML(toastData);

    // Trigger enter animation
    requestAnimationFrame(() => {
        el.classList.add('jedify-toast--visible');
    });

    return el;
}

/**
 * Builds the inner HTML of a toast element.
 * @param {object} toastData
 * @returns {string}
 */
function buildInnerHTML(toastData) {
    const icon = ICONS[toastData.type] || ICONS[TOAST_TYPES.DEFAULT];

    const closeBtn = toastData.dismissible
        ? `<button class="jedify-toast__close" aria-label="Close notification">&times;</button>`
        : '';

    const hasTitle = toastData.title && toastData.title.trim() !== '';
    const hasDescription = toastData.description && toastData.description.trim() !== '';

    let contentHTML = '';
    if (hasTitle) {
        contentHTML += `<div class="jedify-toast__title">${toastData.title}</div>`;
    }
    if (hasDescription) {
        contentHTML += `<div class="jedify-toast__description">${toastData.description}</div>`;
    }

    // Fallback to message if neither title nor description is provided
    if (!hasTitle && !hasDescription && toastData.message) {
        contentHTML = `<p class="jedify-toast__message">${toastData.message}</p>`;
    }

    return `
    <div class="jedify-toast__icon">${icon}</div>
    <div class="jedify-toast__content">
      ${contentHTML}
    </div>
    ${closeBtn}
    ${toastData.duration > 0 ? `<div class="jedify-toast__progress"><div class="jedify-toast__progress-bar" style="animation-duration: ${toastData.duration}ms"></div></div>` : ''}
  `;
}

/**
 * Removes a toast element from the DOM with exit animation.
 * @param {string} toastId
 * @returns {Promise<void>}
 */
export function removeToastElement(toastId) {
    return new Promise((resolve) => {
        const el = document.querySelector(`[data-jedify-id="${toastId}"]`);
        if (!el) {
            resolve();
            return;
        }

        el.classList.remove('jedify-toast--visible');
        el.classList.add('jedify-toast--exiting');

        const onEnd = () => {
            el.removeEventListener('animationend', onEnd);
            el.remove();

            // Clean up empty containers
            containers.forEach((container, position) => {
                if (container.children.length === 0) {
                    container.remove();
                    containers.delete(position);
                }
            });

            resolve();
        };

        el.addEventListener('animationend', onEnd);

        // Fallback in case animationend doesn't fire
        setTimeout(() => {
            if (el.parentNode) {
                el.remove();
            }
            resolve();
        }, 400);
    });
}

/**
 * Updates an existing toast element in the DOM.
 * @param {string} toastId
 * @param {object} toastData - The updated toast data
 */
export function updateToastElement(toastId, toastData) {
    const el = document.querySelector(`[data-jedify-id="${toastId}"]`);
    if (!el) return;

    // Update type class
    el.className = `jedify-toast jedify-toast--${toastData.type} jedify-toast--visible`;
    el.innerHTML = buildInnerHTML(toastData);
}
