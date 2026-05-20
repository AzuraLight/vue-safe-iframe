<script setup lang="ts">
/**
 * Iframe Basic — `IframeFrame` 단독 사용 예.
 * 외부 URL 을 안전한 sandbox 기본값으로 임베드합니다.
 */
import { ref } from 'vue';
import { IframeFrame, type IframeMessagePayload } from '../lib';

const url = ref('https://example.com');
const inputUrl = ref(url.value);
const lastMessage = ref<IframeMessagePayload | null>(null);

function applyUrl(): void {
  url.value = inputUrl.value;
}

function onMessage(payload: IframeMessagePayload): void {
  lastMessage.value = payload;
}
</script>

<template>
  <div class="demo-page">
    <header class="demo-header">
      <h1>Iframe Basic</h1>
      <p>외부 URL 임베드 + postMessage 수신 시연.</p>
      <form class="url-form" @submit.prevent="applyUrl">
        <input v-model="inputUrl" type="url" placeholder="https://..." />
        <button type="submit">load</button>
      </form>
      <div v-if="lastMessage" class="msg">
        last message: <code>{{ JSON.stringify(lastMessage) }}</code>
      </div>
    </header>
    <div class="demo-stage">
      <IframeFrame :url="url" @message="onMessage" />
    </div>
  </div>
</template>

<style scoped>
.demo-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #f6f7fb;
}
.demo-header {
  padding: 16px 24px;
}
.demo-header h1 {
  margin: 0;
  font-size: 18px;
  color: #111827;
}
.demo-header p {
  margin: 4px 0 0 0;
  color: #6b7280;
  font-size: 13px;
}
.url-form {
  display: flex;
  gap: 6px;
  margin-top: 10px;
}
.url-form input {
  flex: 1;
  padding: 6px 10px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  font-size: 13px;
}
.url-form button {
  padding: 6px 14px;
  border: 0;
  border-radius: 6px;
  background: #4338ca;
  color: #fff;
  font-size: 13px;
  cursor: pointer;
}
.msg {
  margin-top: 8px;
  font-size: 12px;
  color: #374151;
}
.msg code {
  background: #eef2ff;
  padding: 1px 6px;
  border-radius: 4px;
}
.demo-stage {
  flex: 1;
  min-height: 0;
  padding: 0 24px 24px;
  display: flex;
}
</style>
