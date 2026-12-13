<script>
  import { ICONS } from '../styles/icons.js';
  /** Line icon from the app's icon library (src/styles/icons.js). Inherits the text colour. */
  let { name, size = 20, stroke = 1.75, label = undefined } = $props();
</script>

<svg
  class="icon"
  viewBox="0 0 24 24"
  width={size}
  height={size}
  fill="none"
  stroke="currentColor"
  stroke-width={stroke}
  stroke-linecap="round"
  stroke-linejoin="round"
  role={label ? 'img' : undefined}
  aria-label={label}
  aria-hidden={label ? undefined : 'true'}
>{@html ICONS[name] ?? ''}</svg>

<style>
  .icon { display: block; flex: none; }
</style>
