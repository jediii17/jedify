/**
 * Jedify - Button Component
 * A reusable, premium glassmorphic button component.
 */

import { ICONS, TOAST_TYPES } from '../utils/constants.js';

class JedifyButton extends HTMLElement {
    constructor() {
        super();
    }

    connectedCallback() {
        this.render();
    }

    static get observedAttributes() {
        return ['variant', 'icon', 'label', 'active'];
    }

    attributeChangedCallback() {
        this.render();
    }

    render() {
        const hasVariant = this.hasAttribute('variant');
        const variantAttr = this.getAttribute('variant') || 'default';
        const iconAttr = this.getAttribute('icon') || '';
        const labelAttr = this.getAttribute('label') || '';
        const isActive = this.hasAttribute('active');

        // Map variant attribute to TOAST_TYPES
        const typeMap = {
            success: TOAST_TYPES.SUCCESS,
            error: TOAST_TYPES.ERROR,
            warning: TOAST_TYPES.WARNING,
            info: TOAST_TYPES.INFO,
            default: TOAST_TYPES.DEFAULT
        };

        const type = typeMap[variantAttr] || TOAST_TYPES.DEFAULT;

        // Define variant colors for the SVG
        const colors = {
            success: 'text-emerald-500',
            error: 'text-rose-500',
            warning: 'text-amber-500',
            info: 'text-primary',
            default: 'text-slate-500'
        };

        const iconColor = colors[variantAttr] || colors.default;
        const activeClasses = isActive ? 'border-2 border-primary text-primary' : 'text-slate-600 dark:text-zinc-300';

        // Use the SVG icon from constants if it exists for the type and a variant was provided
        const svgIcon = hasVariant ? ICONS[type] : null;

        this.innerHTML = `
            <button class="glass-card px-4 py-2 rounded-[0.7rem] flex items-center gap-2 hover:scale-105 active:scale-95 transition-all group ${activeClasses}">
                ${svgIcon ? `<span class="${iconColor} flex items-center justify-center">${svgIcon}</span>` : ''}
                <span class="text-[11px] tracking-[0.1rem] font-bold uppercase">${labelAttr}</span>
            </button>
        `;

        // Ensure SVGs within the button have the right size if not already set
        const svg = this.querySelector('svg');
        if (svg) {
            svg.setAttribute('width', '16');
            svg.setAttribute('height', '16');
        }
    }
}

customElements.define('jedify-button', JedifyButton);
