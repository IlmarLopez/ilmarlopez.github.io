<script setup lang="ts">
// The "Say hi" dialog is not part of the first load: the first request (plugins/actions.client.ts) sets this flag
// and only then does the layout mount it. `Lazy` makes its code a chunk of its own.
const { state: hi } = useHiDialog()
// The command palette, the same way: mounted the first time ⌘K or Ctrl+K asks for it.
const { state: palette } = useCommandPalette()
</script>

<template>
  <div>
    <!-- The first Tab stop, out of sight until it has the focus. -->
    <a href="#main" class="skip-link">Skip to content</a>
    <SiteNav />
    <!-- `tabindex`: following the skip link moves the focus here too, in every browser. -->
    <main id="main" tabindex="-1">
      <slot />
    </main>
    <SiteFooter />
    <LazyHiDialog v-if="hi.requested" />
    <LazyCommandPalette v-if="palette.requested" />
  </div>
</template>

<style scoped>
.skip-link {
  position: fixed;
  top: var(--space-xs);
  left: var(--space-xs);
  z-index: var(--z-toast);
  padding: var(--space-xs) var(--space-md);
  border-radius: var(--radius-pill);
  background: var(--color-ink);
  color: var(--color-paper);
  translate: 0 -200%;
}

.skip-link:focus {
  translate: none;
}

main:focus {
  outline: none;
}
</style>
