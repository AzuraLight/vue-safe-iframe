/**
 * @file iframe 기능 진입점.
 *
 * 외부 페이지 임베드 + 모달 셸만 필요한 사용자는 이 경로 하나만 import:
 *
 * ```ts
 * import { IframeFrame, ModalShell } from '@/lib/iframe';
 * ```
 *
 * force-graph 와는 완전히 독립이며, postMessage origin 검증·sandbox 기본값 등 보안 표준을 내장합니다.
 */
export { default as IframeFrame } from './components/IframeFrame.vue';
export { default as ModalShell } from './components/ModalShell.vue';
export type { IframeMessagePayload } from './types';
