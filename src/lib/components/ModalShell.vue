<script setup lang="ts">
/**
 * <ModalShell> — 백드롭 + 카드형 컨테이너로 구성된 순수 모달 셸.
 *
 * 슬롯
 *   - header  : 상단 영역(제목/액션). 기본 닫기 버튼은 자동 포함.
 *   - default : 본문 영역(어떤 컨텐츠도 가능 — iframe, 폼, 텍스트 등).
 *
 * Props/Emits 는 controlled 패턴:
 *   - open    : 표시 여부
 *   - title   : 상단 제목
 *   - close   : 닫힘 트리거(백드롭 클릭 또는 ESC)
 */
import { onBeforeUnmount, onMounted, watch } from 'vue';

const props = defineProps<{ open: boolean; title?: string }>();
const emit = defineEmits<{ (e: 'close'): void }>();

/**
 * 모달이 열린 직전에 포커스를 가지고 있던 요소.
 * 모달이 닫힐 때 이 요소로 포커스를 되돌립니다 — WCAG 2.4.3 표준.
 */
let previouslyFocused: HTMLElement | SVGElement | null = null;

function capturePreviousFocus(): void {
  const active = document.activeElement;
  if (active instanceof HTMLElement || active instanceof SVGElement) {
    previouslyFocused = active;
  } else {
    previouslyFocused = null;
  }
}

function restorePreviousFocus(): void {
  const target = previouslyFocused;
  previouslyFocused = null;
  if (!target || !document.body.contains(target)) return;
  if (typeof (target as HTMLElement).focus === 'function') {
    (target as HTMLElement).focus();
  }
}

function emitClose(): void {
  emit('close');
}

function onBackdropClick(): void {
  emitClose();
}

function onCardClick(event: MouseEvent): void {
  event.stopPropagation();
}

function onEscapeKey(event: KeyboardEvent): void {
  if (event.key === 'Escape') emitClose();
}

function attachEscapeListener(): void {
  window.addEventListener('keydown', onEscapeKey);
}

function detachEscapeListener(): void {
  window.removeEventListener('keydown', onEscapeKey);
}

function lockBodyScroll(): void {
  document.body.style.overflow = 'hidden';
}

function unlockBodyScroll(): void {
  document.body.style.overflow = '';
}

function applyOpenState(open: boolean): void {
  if (open) {
    capturePreviousFocus();
    lockBodyScroll();
  } else {
    unlockBodyScroll();
    restorePreviousFocus();
  }
}

onMounted(() => {
  attachEscapeListener();
  applyOpenState(props.open);
});

onBeforeUnmount(() => {
  detachEscapeListener();
  unlockBodyScroll();
});

watch(() => props.open, applyOpenState);
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="modal-backdrop" role="presentation" @click="onBackdropClick">
      <div
        class="modal-card"
        role="dialog"
        aria-modal="true"
        :aria-label="title"
        @click="onCardClick"
      >
        <header class="modal-header">
          <slot name="header">
            <h2 class="modal-title">{{ title }}</h2>
          </slot>
          <button type="button" class="modal-close" aria-label="닫기" @click="emitClose">×</button>
        </header>
        <div class="modal-body">
          <slot />
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 24px;
  box-sizing: border-box;
}
.modal-card {
  background: #ffffff;
  border-radius: 14px;
  width: min(960px, 100%);
  height: min(640px, 100%);
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 60px rgba(15, 23, 42, 0.25);
  overflow: hidden;
}
.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 18px;
  border-bottom: 1px solid #e5e7eb;
}
.modal-title {
  font-size: 15px;
  margin: 0;
  color: #111827;
}
.modal-close {
  background: transparent;
  border: 0;
  font-size: 22px;
  line-height: 1;
  cursor: pointer;
  color: #6b7280;
  padding: 4px 8px;
  border-radius: 6px;
}
.modal-close:hover {
  background: #f3f4f6;
  color: #111827;
}
.modal-body {
  flex: 1;
  min-height: 0;
  display: flex;
}
</style>
