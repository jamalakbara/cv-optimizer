import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Verify signature
    const serverKey = process.env.MIDTRANS_SERVER_KEY!;
    const signatureKey = crypto
      .createHash("sha512")
      .update(body.order_id + body.status_code + body.gross_amount + serverKey)
      .digest("hex");

    if (body.signature_key !== signatureKey) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 403 });
    }

    const transactionStatus = body.transaction_status;
    const orderId = body.order_id;

    console.log(`Payment notification received for order ${orderId}: ${transactionStatus}`);

    // Handle different transaction statuses
    if (transactionStatus === "capture" || transactionStatus === "settlement") {
      // Payment successful - update user subscription
      // TODO: Update user's subscription status in database
      console.log(`Payment successful for order ${orderId}`);
    } else if (transactionStatus === "pending") {
      // Payment pending
      console.log(`Payment pending for order ${orderId}`);
    } else if (
      transactionStatus === "deny" ||
      transactionStatus === "cancel" ||
      transactionStatus === "expire"
    ) {
      // Payment failed
      console.log(`Payment failed for order ${orderId}: ${transactionStatus}`);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
