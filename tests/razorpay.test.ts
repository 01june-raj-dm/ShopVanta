import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  createRazorpayOrder,
  isRazorpayConfigured,
  verifyRazorpaySignature,
  verifyRazorpayWebhookSignature,
} from "@/lib/razorpay";

describe("Razorpay Cryptographic Verification & Safety", () => {
  const testSecret = "rzp_test_secret_1234567890";

  it("verifies valid Razorpay HMAC-SHA256 payment signatures", () => {
    const orderId = "order_P9xAbCdEfGhIjK";
    const paymentId = "pay_P9xZyXwVuTsRqP";
    const validSig = crypto
      .createHmac("sha256", testSecret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    expect(
      verifyRazorpaySignature({
        orderId,
        paymentId,
        signature: validSig,
        secretOverride: testSecret,
      })
    ).toBe(true);
  });

  it("rejects tampered payment IDs or mismatched signatures", () => {
    const orderId = "order_P9xAbCdEfGhIjK";
    const paymentId = "pay_P9xZyXwVuTsRqP";
    const validSig = crypto
      .createHmac("sha256", testSecret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    expect(
      verifyRazorpaySignature({
        orderId,
        paymentId: "pay_TAMPERED",
        signature: validSig,
        secretOverride: testSecret,
      })
    ).toBe(false);

    expect(
      verifyRazorpaySignature({
        orderId,
        paymentId,
        signature: "bad_signature",
        secretOverride: testSecret,
      })
    ).toBe(false);
  });

  it("verifies valid webhook HMAC signatures and rejects tampered body", () => {
    const rawBody = JSON.stringify({ event: "payment.captured" });
    const sig = crypto
      .createHmac("sha256", testSecret)
      .update(rawBody)
      .digest("hex");

    expect(
      verifyRazorpayWebhookSignature({
        rawBody,
        signature: sig,
        secretOverride: testSecret,
      })
    ).toBe(true);

    expect(
      verifyRazorpayWebhookSignature({
        rawBody: rawBody + " ",
        signature: sig,
        secretOverride: testSecret,
      })
    ).toBe(false);
  });

  it("never simulates payment success when Razorpay credentials are absent", async () => {
    expect(isRazorpayConfigured()).toBe(false);
    await expect(
      createRazorpayOrder({ amountInInr: 1500, receipt: "SV-TEST-001" })
    ).rejects.toThrow(/not configured/i);
  });
});
