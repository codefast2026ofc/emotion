import { NextResponse } from "next/server";
import crypto from "crypto";
import { checkoutSchema } from "@/lib/validation";
import {
  appendAuditLog,
  findCouponByCode,
  generateOrderNumber,
  readDb,
  writeDb,
} from "@/lib/store-db";
import { quoteShipping } from "@/lib/shipping";
import { createPaymentIntent } from "@/lib/payment";
import { buildWhatsAppLink } from "@/lib/env";
import type { Order, OrderItem } from "@/types/store";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Revise os campos do formulário.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const db = await readDb();

    // Idempotência: evita criação de pedidos duplicados
    const existingOrder = db.orders.find(
      (o) => o.idempotencyKey === parsed.data.idempotencyKey
    );
    if (existingOrder) {
      return NextResponse.json({
        orderNumber: existingOrder.orderNumber,
        status: existingOrder.status,
        totalCents: existingOrder.totalCents,
        duplicate: true,
        payment: {
          configured: Boolean(existingOrder.paymentProvider),
          provider: existingOrder.paymentProvider,
          status: existingOrder.paymentPixCopyPaste || existingOrder.paymentPixQrCode
            ? "CREATED"
            : "PENDING_INTEGRATION",
          pixCopyPaste: existingOrder.paymentPixCopyPaste ?? null,
          pixQrCode: existingOrder.paymentPixQrCode ?? null,
          expiresAt: existingOrder.paymentExpiresAt ?? null,
          message: existingOrder.paymentPixCopyPaste || existingOrder.paymentPixQrCode
            ? "Cobrança Pix recuperada para este pedido."
            : "Pedido já registrado anteriormente.",
        },
      });
    }

    // Validação e cálculo EXCLUSIVAMENTE no servidor (nunca confia em preços do cliente)
    const orderItems: OrderItem[] = [];
    for (const reqItem of parsed.data.items) {
      const product = db.products.find(
        (p) => p.id === reqItem.productId && p.published
      );
      if (!product) {
        return NextResponse.json(
          { error: "Um ou mais itens do carrinho não estão mais disponíveis." },
          { status: 409 }
        );
      }

      const unitPrice = product.promoPriceCents ?? product.priceCents;
      const priceNeedsReview =
        typeof unitPrice === "number" &&
        typeof product.supplierReferencePriceCents === "number" &&
        unitPrice < product.supplierReferencePriceCents / 2;
      if (
        product.availability !== "AVAILABLE" ||
        typeof unitPrice !== "number" ||
        unitPrice <= 0 ||
        priceNeedsReview
      ) {
        return NextResponse.json(
          {
            error: `O preço de "${product.name}" está em revisão. Nenhum pedido ou cobrança foi criado.`,
          },
          { status: 409 }
        );
      }

      if (
        typeof product.stockQuantity === "number" &&
        reqItem.quantity > product.stockQuantity
      ) {
        return NextResponse.json(
          {
            error: `Quantidade solicitada indisponível para "${product.name}".`,
          },
          { status: 409 }
        );
      }

      orderItems.push({
        productId: product.id,
        sku: product.sku,
        name: product.name,
        unitPriceCents: unitPrice,
        quantity: reqItem.quantity,
        lineTotalCents: unitPrice * reqItem.quantity,
      });
    }

    const subtotalCents = orderItems.reduce(
      (sum, item) => sum + item.lineTotalCents,
      0
    );

    let discountCents = 0;
    let appliedCoupon: string | null = null;
    if (parsed.data.couponCode) {
      const coupon = await findCouponByCode(parsed.data.couponCode);
      if (coupon) {
        const notExpired =
          !coupon.expiresAt || new Date(coupon.expiresAt) >= new Date();
        const meetsMin =
          coupon.minOrderCents === null || subtotalCents >= coupon.minOrderCents;
        if (notExpired && meetsMin) {
          appliedCoupon = coupon.code;
          discountCents =
            coupon.type === "PERCENT"
              ? Math.round((subtotalCents * coupon.value) / 100)
              : Math.min(coupon.value, subtotalCents);
        }
      }
    }

    const shippingResult = await quoteShipping({
      cep: parsed.data.shippingAddress.cep,
      items: parsed.data.items,
    });
    const matchedOption = parsed.data.selectedCarrier
      ? shippingResult.options.find(
          (o) => o.carrier === parsed.data.selectedCarrier
        )
      : undefined;

    if (!matchedOption) {
      return NextResponse.json(
        {
          error:
            "Ainda não conseguimos calcular a entrega para este CEP. Nenhum pedido ou cobrança foi criado. Fale com a loja para confirmar o frete.",
        },
        { status: 503 }
      );
    }

    const shippingCents = matchedOption.priceCents;
    const totalCents = Math.max(
      0,
      subtotalCents - discountCents + shippingCents
    );

    const now = new Date().toISOString();
    const orderNumber = generateOrderNumber();
    const isCard = parsed.data.paymentMethod === "CARD";

    const paymentResult = isCard
      ? {
          configured: true,
          provider: "whatsapp_antifraud",
          status: "UNDER_REVIEW" as const,
          whatsappUrl:
            buildWhatsAppLink(
              `Olá! Finalizei o pedido ${orderNumber} no cartão de crédito (${parsed.data.installments || 1}x) e o sistema direcionou para análise antifraude. Gostaria de concluir o pagamento.`
            ) || "https://wa.me/5511920886058",
          message:
            "Devido ao valor do pedido, sua solicitação entrou em análise antifraude. Finalize o atendimento pelo WhatsApp oficial da E-MOTION para validação e envio do link de pagamento.",
        }
      : await createPaymentIntent({
          orderNumber,
          totalCents,
          customer: parsed.data.customer,
          shippingAddress: parsed.data.shippingAddress,
          items: orderItems.map((item) => ({
            name: item.name,
            unitPriceCents: item.unitPriceCents,
            quantity: item.quantity,
          })),
        });

    const newOrder: Order = {
      id: crypto.randomUUID(),
      orderNumber,
      idempotencyKey: parsed.data.idempotencyKey,
      status: "AWAITING_PAYMENT",
      customer: parsed.data.customer,
      shippingAddress: parsed.data.shippingAddress,
      items: orderItems,
      subtotalCents,
      discountCents,
      couponCode: appliedCoupon,
      shippingCents,
      shippingCarrier: matchedOption?.carrier ?? null,
      shippingDeadlineDays: matchedOption?.estimatedBusinessDays ?? null,
      shippingPendingQuote: !matchedOption,
      totalCents,
      paymentProvider: paymentResult.provider,
      paymentExternalId:
        "externalId" in paymentResult ? paymentResult.externalId ?? null : null,
      paymentPixCopyPaste:
        "pixCopyPaste" in paymentResult ? paymentResult.pixCopyPaste ?? null : null,
      paymentPixQrCode:
        "pixQrCode" in paymentResult ? paymentResult.pixQrCode ?? null : null,
      paymentExpiresAt:
        "expiresAt" in paymentResult ? paymentResult.expiresAt ?? null : null,
      paymentStatus: "PENDING",
      trackingCode: null,
      trackingUrl: null,
      events: [
        {
          at: now,
          type: isCard ? "ANTIFRAUD_REVIEW" : "ORDER_CREATED",
          message: isCard
            ? `Pedido registrado no cartão (${parsed.data.installments || 1}x) e encaminhado para análise antifraude via WhatsApp.`
            : "Pedido criado com valores validados no servidor.",
          actor: "SYSTEM",
        },
      ],
      createdAt: now,
      updatedAt: now,
    };

    db.orders.unshift(newOrder);
    appendAuditLog(db, {
      actor: "SYSTEM",
      action: "ORDER_CREATED",
      entity: "ORDER",
      entityId: newOrder.id,
      metadata: {
        orderNumber,
        totalCents,
        shippingPendingQuote: newOrder.shippingPendingQuote,
      },
    });
    await writeDb(db);

    return NextResponse.json(
      {
        orderNumber: newOrder.orderNumber,
        status: newOrder.status,
        subtotalCents: newOrder.subtotalCents,
        discountCents: newOrder.discountCents,
        shippingCents: newOrder.shippingCents,
        shippingPendingQuote: newOrder.shippingPendingQuote,
        totalCents: newOrder.totalCents,
        payment: paymentResult,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Erro ao registrar pedido. Tente novamente." },
      { status: 500 }
    );
  }
}
