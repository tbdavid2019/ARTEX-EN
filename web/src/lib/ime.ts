"use client";

import * as React from "react";

export const SAFARI_IME_GRACE_MS = 120;

export function isImeComposingEvent(
  nativeEvent?: { isComposing?: boolean; keyCode?: number } | null,
  composing = false,
  lastCompositionEndAt = -Infinity,
  graceMs = SAFARI_IME_GRACE_MS,
): boolean {
  if (composing || nativeEvent?.isComposing || nativeEvent?.keyCode === 229) {
    return true;
  }
  return Date.now() - lastCompositionEndAt < graceMs;
}

export function useImeGuard(graceMs = SAFARI_IME_GRACE_MS) {
  const composingRef = React.useRef(false);
  const lastCompositionEndAtRef = React.useRef(-Infinity);

  const onCompositionStart = React.useCallback(() => {
    composingRef.current = true;
  }, []);

  const onCompositionEnd = React.useCallback(() => {
    composingRef.current = false;
    lastCompositionEndAtRef.current = Date.now();
  }, []);

  const onBlur = React.useCallback(() => {
    composingRef.current = false;
  }, []);

  const isImeActive = React.useCallback(
    (nativeEvent?: { isComposing?: boolean; keyCode?: number } | null) =>
      isImeComposingEvent(nativeEvent, composingRef.current, lastCompositionEndAtRef.current, graceMs),
    [graceMs],
  );

  const onFormKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLElement>) => {
      if (event.key === "Enter" && isImeActive(event.nativeEvent)) {
        const target = event.target as HTMLElement | null;
        if (!target || target.tagName !== "TEXTAREA") {
          event.preventDefault();
        }
      }
    },
    [isImeActive],
  );

  return {
    onCompositionStart,
    onCompositionEnd,
    onBlur,
    isImeActive,
    formProps: {
      onCompositionStart,
      onCompositionEnd,
      onBlur,
      onKeyDown: onFormKeyDown,
    },
  };
}
