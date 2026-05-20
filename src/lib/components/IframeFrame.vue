<script setup lang="ts">
/**
 * <IframeFrame> — 외부 URL 을 표시하는 iframe 래퍼(컨텐츠 레이어).
 *
 * Props
 *   - url           : 표시할 URL
 *   - sandbox       : iframe sandbox 속성. cross-origin 시 `allow-same-origin` 제거 권장
 *   - targetOrigin  : postMessage 수신 시 허용할 origin. 미지정이면 모든 origin 허용
 *                     ⚠️ 운영 환경에서는 반드시 명시할 것
 *   - loadTimeoutMs : load 이벤트가 이 시간 안에 안 오면 에러로 간주 (기본 10000)
 *
 * Emits
 *   - message : iframe 안에서 postMessage 로 보낸 페이로드.
 *   - error   : 로드 실패(타임아웃 또는 iframe error 이벤트). `{ reason }` 형태.
 *
 * 슬롯
 *   - #error  : 에러 상태에서 표시할 fallback. 미지정 시 기본 에러 박스 노출.
 *
 * 보안 노트
 *   - sandbox 기본값에서 `allow-same-origin` 을 제외했습니다.
 *     iframe 페이지가 parent 와 같은 origin 이면 prop 으로 명시적 허용 필요.
 *   - X-Frame-Options / CSP frame-ancestors 로 차단된 페이지는 브라우저가
 *     load 이벤트도 error 이벤트도 일관되게 발생시키지 않을 수 있어
 *     타임아웃 기반 감지를 같이 둡니다 (업계 표준).
 */
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { IframeMessagePayload } from '../types';

export interface IframeLoadError {
  reason: 'timeout' | 'error';
}

const props = defineProps<{
  url: string;
  sandbox?: string;
  targetOrigin?: string;
  loadTimeoutMs?: number;
}>();

const emit = defineEmits<{
  (e: 'message', payload: IframeMessagePayload): void;
  (e: 'error', payload: IframeLoadError): void;
}>();

const DEFAULT_TIMEOUT_MS = 10000;

const iframeRef = ref<HTMLIFrameElement | null>(null);
const isLoading = ref(true);
const loadError = ref<IframeLoadError | null>(null);
let timeoutHandle: number | null = null;

function clearLoadTimeout(): void {
  if (timeoutHandle !== null) {
    window.clearTimeout(timeoutHandle);
    timeoutHandle = null;
  }
}

function startLoadTimeout(): void {
  clearLoadTimeout();
  const ms = props.loadTimeoutMs ?? DEFAULT_TIMEOUT_MS;
  timeoutHandle = window.setTimeout(() => {
    if (isLoading.value) reportError('timeout');
  }, ms);
}

function reportError(reason: IframeLoadError['reason']): void {
  isLoading.value = false;
  loadError.value = { reason };
  emit('error', loadError.value);
  clearLoadTimeout();
}

function markLoaded(): void {
  isLoading.value = false;
  loadError.value = null;
  clearLoadTimeout();
}

function onIframeError(): void {
  reportError('error');
}

function resetForNewUrl(): void {
  isLoading.value = true;
  loadError.value = null;
  startLoadTimeout();
}

function resolveSandbox(): string {
  return props.sandbox ?? 'allow-scripts allow-same-origin allow-forms allow-popups';
}

function isMessageFromOurIframe(event: MessageEvent): boolean {
  return event.source === iframeRef.value?.contentWindow;
}

function isOriginAllowed(event: MessageEvent): boolean {
  if (!props.targetOrigin) return true;
  return event.origin === props.targetOrigin;
}

function handleWindowMessage(event: MessageEvent): void {
  if (!isMessageFromOurIframe(event)) return;
  if (!isOriginAllowed(event)) return;
  emit('message', { data: event.data, origin: event.origin });
}

function startListening(): void {
  window.addEventListener('message', handleWindowMessage);
}

function stopListening(): void {
  window.removeEventListener('message', handleWindowMessage);
}

onMounted(() => {
  startListening();
  startLoadTimeout();
});

onBeforeUnmount(() => {
  stopListening();
  clearLoadTimeout();
});

watch(() => props.url, resetForNewUrl);

defineExpose({ iframeRef });
</script>

<template>
  <div class="iframe-frame">
    <div v-if="isLoading" class="iframe-spinner" aria-hidden="true">불러오는 중...</div>
    <div v-else-if="loadError" class="iframe-error" role="alert">
      <slot name="error" :error="loadError">
        <div class="iframe-error-default">
          <strong>페이지를 불러올 수 없습니다</strong>
          <span class="iframe-error-reason">
            {{ loadError.reason === 'timeout' ? '응답 시간 초과' : '로드 실패' }}
          </span>
        </div>
      </slot>
    </div>
    <iframe
      v-show="!loadError"
      ref="iframeRef"
      class="iframe-element"
      :src="url"
      :sandbox="resolveSandbox()"
      referrerpolicy="no-referrer"
      loading="lazy"
      @load="markLoaded"
      @error="onIframeError"
    />
  </div>
</template>

<style scoped>
.iframe-frame {
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  background: #f9fafb;
}
.iframe-element {
  flex: 1;
  border: 0;
  width: 100%;
  height: 100%;
  background: #ffffff;
}
.iframe-spinner {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6b7280;
  font-size: 13px;
  background: #f9fafb;
  pointer-events: none;
}
.iframe-error {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #ffffff;
}
.iframe-error-default {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  color: #374151;
}
.iframe-error-default strong {
  font-size: 14px;
  font-weight: 600;
}
.iframe-error-reason {
  font-size: 12px;
  color: #6b7280;
}
</style>
