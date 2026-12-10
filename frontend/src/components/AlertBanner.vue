<script setup>
defineProps({
  message: { type: String, default: '' },
  type: { type: String, default: 'info' },
});
</script>

<template>
  <div v-if="message" class="alert" :class="`alert--${type}`" role="status" aria-live="polite">
    <span class="alert__dot" aria-hidden="true"></span>
    <span>{{ message }}</span>
  </div>
</template>
