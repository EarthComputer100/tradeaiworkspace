"use client";

import { useEffect, useState } from "react";
import { initializePaddle, Paddle } from "@paddle/paddle-js";

interface PaddleCheckoutButtonProps {
  priceId: string;
  label: string;
  userId: string;
  userEmail: string;
  className?: string;
  onSuccessRedirect?: string;
}

export function PaddleCheckoutButton({
  priceId,
  label,
  userId,
  userEmail,
  className,
  onSuccessRedirect = "/workspace/canvas/test-ea?checkout=success",
}: PaddleCheckoutButtonProps) {
  const [paddle, setPaddle] = useState<Paddle | undefined>();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const env =
      process.env.NEXT_PUBLIC_PADDLE_ENV === "production"
        ? "production"
        : "sandbox";
    const token = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN;

    if (!token) {
      console.error("Missing NEXT_PUBLIC_PADDLE_CLIENT_TOKEN");
      return;
    }

    initializePaddle({
      environment: env,
      token,
      eventCallback: (event) => {
        if (event.name === "checkout.completed") {
          window.location.href = onSuccessRedirect;
        }
      },
    }).then((paddleInstance) => {
      if (paddleInstance) {
        setPaddle(paddleInstance);
      }
    });
  }, [onSuccessRedirect]);

  const handleCheckout = () => {
    if (!paddle) return;
    setLoading(true);

    try {
      paddle.Checkout.open({
        items: [{ priceId, quantity: 1 }],
        customer: { email: userEmail },
        customData: {
          user_id: userId,
        },
        settings: {
          displayMode: "overlay",
          theme: "dark",
          allowLogout: false,
        },
      });
    } catch (err) {
      console.error("Failed to open Paddle checkout:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCheckout}
      disabled={!paddle || loading}
      className={
        className ??
        "w-full rounded-lg bg-emerald-500 px-4 py-2.5 text-center text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
      }
    >
      {loading ? "Loading checkout..." : label}
    </button>
  );
}
