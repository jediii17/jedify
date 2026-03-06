# Jedify

A simple, lightweight, and flexible toast notification library for web applications.

**Framework-agnostic** -- works with vanilla JS, Vue, React, and any other framework.

---

## Installation

```bash
npm install jedify
```

## Quick Start

```javascript
import { toast } from "jedify"
import "jedify/styles.css"

toast.success("Saved successfully")
toast.error("Something went wrong")
toast.info("New update available")
toast.warning("Your session will expire soon")
```

## Toast Types

| Method | Description |
|---|---|
| `toast.success(message, options?)` | Success notification |
| `toast.error(message, options?)` | Error notification |
| `toast.info(message, options?)` | Info notification |
| `toast.warning(message, options?)` | Warning notification |
| `toast.show(message, options?)` | Default/generic notification |

## Options

Each toast method accepts an optional `options` object:

```javascript
toast.success("Profile updated", {
  duration: 4000,       // Auto-dismiss time in ms (default: 3000, set to 0 for persistent)
  dismissible: true,    // Show close button (default: true)
  position: "top-right" // Toast position (default: "bottom-right")
})
```

### Supported Positions

| Position | Description |
|---|---|
| `"top"` | Top center |
| `"bottom"` | Bottom center |
| `"top-right"` | Top right corner |
| `"top-left"` | Top left corner |
| `"bottom-right"` | Bottom right corner (default) |
| `"bottom-left"` | Bottom left corner |
| `"center"` | Center of screen |

## Notification Ordering

Control whether newest or oldest toasts appear first:

```javascript
toast.setOrder("newest")  // Newest notifications appear first
toast.setOrder("oldest")  // Oldest notifications appear first (default)
```

## Visible Toast Limit

Control how many toasts can be visible simultaneously:

```javascript
toast.setVisibleCount(3)
```

If more notifications are triggered, extras are **queued** and appear as previous ones dismiss.

```
Visible count = 3
If 5 notifications are triggered:
  - 3 appear immediately
  - 2 remain in queue
  - When one disappears, the next queued notification appears
```

## Programmatic Control

### Update an Existing Toast

```javascript
const id = toast.show("Uploading...")

toast.update(id, {
  message: "Upload complete",
  type: "success"
})
```

### Dismiss a Toast

```javascript
const id = toast.info("Processing...")

// Dismiss it programmatically
toast.dismiss(id)
```

### Clear All Toasts

```javascript
toast.clearAll()
```

## Vue.js Integration

Jedify works seamlessly with Vue.js. Simply import and use:

```vue
<template>
  <button @click="handleSave">Save</button>
</template>

<script setup>
import { toast } from "jedify"
import "jedify/styles.css"

function handleSave() {
  toast.success("Saved successfully")
}
</script>
```

### Global Plugin (Optional)

```javascript
// main.js
import { toast } from "jedify"
import "jedify/styles.css"

app.config.globalProperties.$toast = toast
app.provide("toast", toast)
```

Then in any component:

```vue
<script setup>
import { inject } from "vue"
const toast = inject("toast")

toast.info("Hello from Vue!")
</script>
```

## API Reference

| Method | Parameters | Returns | Description |
|---|---|---|---|
| `toast.success(message, options?)` | `string`, `object` | `string` (ID) | Show success toast |
| `toast.error(message, options?)` | `string`, `object` | `string` (ID) | Show error toast |
| `toast.info(message, options?)` | `string`, `object` | `string` (ID) | Show info toast |
| `toast.warning(message, options?)` | `string`, `object` | `string` (ID) | Show warning toast |
| `toast.show(message, options?)` | `string`, `object` | `string` (ID) | Show default toast |
| `toast.update(id, options)` | `string`, `object` | `void` | Update existing toast |
| `toast.dismiss(id)` | `string` | `void` | Dismiss a toast |
| `toast.clearAll()` | none | `void` | Clear all toasts |
| `toast.setOrder(order)` | `'newest' \| 'oldest'` | `void` | Set notification order |
| `toast.setVisibleCount(count)` | `number` | `void` | Set max visible toasts |

## License

MIT
