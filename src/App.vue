<script setup lang="ts">
import BasicIframeView from './views/BasicIframeView.vue';
</script>

<template>
  <div class="app-shell">
    <header class="app-header">
      <div class="brand">vue-safe-iframe</div>
      <div class="tag">Vue 3 · 안전한 iframe 임베드 + 모달</div>
    </header>
    <main class="app-main">
      <BasicIframeView />
    </main>
  </div>
</template>

<style scoped>
.app-shell { display: flex; flex-direction: column; height: 100%; background: #f6f7fb; }
.app-header {
  padding: 12px 20px;
  background: #ffffff;
  border-bottom: 1px solid #e5e7eb;
}
.brand { font-size: 14px; font-weight: 700; color: #111827; }
.tag { font-size: 12px; color: #6b7280; margin-top: 2px; }
.app-main { flex: 1; min-height: 0; display: flex; flex-direction: column; }
</style>
