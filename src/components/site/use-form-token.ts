"use client";

import { type FormEvent, type RefObject, useEffect, useRef, useState } from "react";
import { getFormToken } from "@/app/actions/forms";

/** A token is kept for this long in an open tab; the server accepts one for 12 hours. */
const MAX_AGE_MS = 11 * 60 * 60 * 1000;
/** A little over the server's minimum, which it measures from slightly earlier (when it issued the token). */
const MARGIN_MS = 150;

/**
 * The anti-spam token for a public form (see verifyFormToken). It is fetched when the visitor
 * first touches the form, and the server refuses a form sent too soon after that, as bots do.
 *
 * A person can be that quick too: pick the email from the browser's autofill and press the
 * button at once (11 December 2026, a visitor saw "We could not verify this request"). So a
 * form sent before its token is ready waits the remaining moment, then sends itself.
 *
 *   const formRef = useRef<HTMLFormElement>(null);
 *   const form = useFormToken(1, formRef);
 *   <form ref={formRef} action={action} onFocus={form.request} onPointerDown={form.request} onSubmit={form.onSubmit}>
 *     <input type="hidden" name="token" value={form.token} />
 */
export function useFormToken(minSeconds: number, formRef: RefObject<HTMLFormElement | null>) {
  const [token, setToken] = useState("");
  const [waiting, setWaiting] = useState(false);
  const [resend, setResend] = useState(0);
  const receivedAt = useRef(0);
  const inflight = useRef<Promise<void> | null>(null);
  // Lets the queued send through once, even if the token could not be fetched (the server then explains).
  const letThrough = useRef(false);

  const fresh = () => receivedAt.current > 0 && Date.now() - receivedAt.current < MAX_AGE_MS;
  const fetchToken = () => {
    inflight.current ??= getFormToken()
      .then((value) => {
        receivedAt.current = Date.now();
        setToken(value);
      })
      .finally(() => {
        inflight.current = null;
      });
    return inflight.current;
  };

  const request = () => {
    if (!fresh() && !inflight.current) fetchToken().catch(() => {});
  };

  /** Returns false when it held the form back to send it a moment later. */
  const onSubmit = (event: FormEvent<HTMLFormElement>): boolean => {
    const ready = fresh() && Date.now() - receivedAt.current >= minSeconds * 1000 + MARGIN_MS;
    if (ready || letThrough.current) {
      letThrough.current = false;
      return true;
    }
    event.preventDefault();
    if (waiting) return false;
    setWaiting(true);
    void (async () => {
      try {
        if (!fresh()) await fetchToken();
        const remaining = minSeconds * 1000 + MARGIN_MS - (Date.now() - receivedAt.current);
        if (remaining > 0) await new Promise((resolve) => setTimeout(resolve, remaining));
      } catch {
        // Send anyway: the server replies with a message the visitor can act on.
      }
      letThrough.current = true;
      setWaiting(false);
      setResend((n) => n + 1);
    })();
    return false;
  };

  // Sends the held-back form once the token is in the hidden field.
  useEffect(() => {
    if (resend) formRef.current?.requestSubmit();
  }, [resend, formRef]);

  return { token, request, onSubmit, waiting };
}
