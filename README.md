# vue-safe-iframe

> 안전한 iframe 임베드 + 모달 셸 — Vue 3 + TypeScript

`<iframe>` 을 sandbox·origin 검증·로드 타임아웃·에러 fallback 까지 표준대로 처리한 두 가지 컴포넌트.
외부 의존성: `vue` (^3).

## 설치

```bash
pnpm add vue-safe-iframe
```

## `<IframeFrame>` — 안전한 iframe 래퍼

```vue
<script setup lang="ts">
import { IframeFrame, type IframeMessagePayload } from 'vue-safe-iframe';

function onMessage(payload: IframeMessagePayload): void {
  // origin 검증을 통과한 페이로드만 도착
}
</script>

<template>
  <IframeFrame
    url="https://example.com"
    target-origin="https://example.com"
    :load-timeout-ms="5000"
    @message="onMessage"
  >
    <template #error="{ error }">
      <button @click="retry">재시도 ({{ error.reason }})</button>
    </template>
  </IframeFrame>
</template>
```

### Props

| prop | 타입 | 설명 |
|---|---|---|
| `url` | `string` | 표시할 URL |
| `sandbox?` | `string` | 기본 `allow-scripts allow-same-origin allow-forms allow-popups` |
| `targetOrigin?` | `string` | postMessage 출처 검증. **운영 환경 필수** |
| `loadTimeoutMs?` | `number` | 로드 타임아웃 (기본 10000) |

### Emits

- `@message({ data, origin })` — origin 검증 통과 후
- `@error({ reason: 'timeout' \| 'error' })` — 로드 실패

## `<ModalShell>` — 순수 모달 셸

백드롭 + 카드. 자동 처리:

- ESC / 백드롭 클릭으로 닫기
- body scroll lock
- 닫힐 때 직전 포커스 요소로 자동 복귀 (WCAG 2.4.3)
- `aria-modal="true"`

```vue
<ModalShell :open="isOpen" title="과정 상세" @close="isOpen = false">
  <IframeFrame :url="url" />
</ModalShell>
```

## 보안 표준

- sandbox 기본값에 위험 권한(`allow-top-navigation`, `allow-modals` 등) 미포함
- `targetOrigin` 미지정 시 모든 origin postMessage 수신 — **운영에선 명시 필수**
- `referrerpolicy="no-referrer"`
- X-Frame-Options / CSP `frame-ancestors` 차단 → 타임아웃 기반 에러 감지

## 데모

```bash
pnpm install
pnpm dev
```