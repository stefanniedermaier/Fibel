/**
 * Exercise components are loaded when they are first needed, each in its own chunk, so
 * the app starts faster. Offline they come from the service worker's cache like
 * everything else.
 */
import { defineAsyncComponent, type Component } from 'vue'

export const lazy = (load: () => Promise<Component | { default: Component }>) =>
  defineAsyncComponent(load)
