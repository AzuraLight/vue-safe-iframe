/**
 * iframe → parent 로 들어오는 postMessage 페이로드.
 *
 * `IframeFrame` 의 `@message` 이벤트에서 전달됩니다.
 * origin 검증을 통과한 메시지만 emit 되므로, 수신측은 `data` 의 타입만 검증하면 됩니다.
 */
export interface IframeMessagePayload {
  data: unknown;
  origin: string;
}
