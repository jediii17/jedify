/**
 * Jedify - DOMManager
 * Handles all DOM manipulation for toast notifications.
 */

import { gsap } from 'gsap';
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

    // Determine alignment for the notch styling (top-right anchors to right, etc.)
    const alignMap = {
        'top-right': 'right',
        'bottom-right': 'right',
        'top-left': 'left',
        'bottom-left': 'left',
        'top': 'center',
        'bottom': 'center',
        'top-center': 'center',
        'bottom-center': 'center'
    };
    const align = alignMap[toastData.position] || 'center';
    el.setAttribute('data-align', align);

    el.innerHTML = buildInnerHTML(toastData);

    // Trigger enter animation
    requestAnimationFrame(() => {
        el.classList.add('jedify-toast--visible');

        const body = el.querySelector('.jedify-toast__body');
        const header = el.querySelector('.jedify-toast__header');

        if (body) {
            const tl = gsap.timeline();
            tl.fromTo(body,
                { height: 0, opacity: 0 },
                { height: "auto", opacity: 1, duration: 0.5, ease: "back.out(1.2)", delay: 0.1 }
            );
            tl.to(header, { "--notch-opacity": 1, duration: 0.3 }, "-=0.35");
        }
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

    const progressHTML = toastData.duration > 0
        ? `<div class="jedify-toast__progress"><div class="jedify-toast__progress-bar" style="animation-duration: ${toastData.duration}ms"></div></div>`
        : '';

    let headerHTML = `
      <div class="jedify-toast__header">
          <div class="jedify-toast__icon">${icon}</div>
          ${hasTitle ? `<div class="jedify-toast__title">${toastData.title}</div>` : ''}
          ${!hasTitle && toastData.message ? `<div class="jedify-toast__title">${toastData.message}</div>` : ''}
          ${closeBtn}
          ${progressHTML}
      </div>
    `;

    let bodyHTML = '';
    if (hasDescription) {
        bodyHTML = `
            <div class="jedify-toast__body">
                <div class="jedify-toast__body-inner">
                    <div class="jedify-toast__description">${toastData.description}</div>
                </div>
            </div>
        `;
    }

    return headerHTML + bodyHTML;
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

        const body = el.querySelector('.jedify-toast__body');
        const header = el.querySelector('.jedify-toast__header');

        const cleanup = () => {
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

        const tl = gsap.timeline({ onComplete: cleanup });

        if (body) {
            // Collapse body and notches
            tl.to(header, { "--notch-opacity": 0, duration: 0.2 })
                .to(body, { height: 0, opacity: 0, padding: 0, duration: 0.3, ease: "power2.inOut" }, "<");

            // Fade out the whole toast
            tl.to(el, { opacity: 0, y: "-=10", scale: 0.95, duration: 0.3, filter: "blur(8px)" }, "-=0.1");
        } else {
            // No body, just fade out
            tl.to(el, { opacity: 0, y: "-=10", scale: 0.95, duration: 0.3, filter: "blur(8px)" });
        }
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

    // Ensure body is visible since GSAP inline styles were reset by innerHTML replacement
    const body = el.querySelector('.jedify-toast__body');
    const header = el.querySelector('.jedify-toast__header');
    if (body) {
        gsap.set(body, { height: "auto", opacity: 1 });
        gsap.set(header, { "--notch-opacity": 1 });
    }
}
