import logging

from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .daraja import stk_push
from .models import Payments

logger = logging.getLogger(__name__)


@api_view(["POST"])
def initiate_payment(request):
    phone       = request.data.get("phone", "").strip().replace(" ", "")
    amount      = request.data.get("amount")
    reference   = request.data.get("reference", "DEMO")
    description = request.data.get("description", "Demo payment")

    # Normalise phone to 254XXXXXXXXX
    if phone.startswith("07") or phone.startswith("01"):
        phone = "254" + phone[1:]

    if not phone or not amount:
        return Response({"error": "phone and amount are required"}, status=400)

    try:
        daraja_response = stk_push(phone, amount, reference, description)
    except Exception as e:
        logger.error("STK Push error: %s", e)
        return Response({"error": str(e)}, status=502)

    payment = Payments.objects.create(
        checkout_request_id = daraja_response["CheckoutRequestID"],
        phone       = phone,
        amount      = amount,
        reference   = reference,
        description = description,
    )

    return Response({
        "message":             "STK Push sent. Check your phone.",
        "checkout_request_id": payment.checkout_request_id,
    }, status=201)


@api_view(["POST"])
def mpesa_callback(request):
    try:
        callback = request.data.get("Body", {}).get("stkCallback", {})
        checkout_id = callback.get("CheckoutRequestID")
        result_code = callback.get("ResultCode")
        result_desc = callback.get("ResultDesc", "")

        print("=== CALLBACK RECEIVED ===")
        print("checkout_id:", checkout_id)
        print("result_code:", result_code)

        payment = Payments.objects.get(checkout_request_id=checkout_id)
        print("payment found:", payment)

        # Don't overwrite a final status
        if payment.status != Payments.Status.PENDING:
            print("payment already resolved, ignoring callback")
            return Response({"ResultCode": 0, "ResultDesc": "Accepted"})

        if result_code == 0:
            items = callback.get("CallbackMetadata", {}).get("Item", [])
            meta = {item["Name"]: item.get("Value") for item in items}
            print("meta:", meta)

            payment.status = Payments.Status.SUCCESS
            payment.mpesa_receipt_number = meta.get("MpesaReceiptNumber", "")
        else:
            payment.status = Payments.Status.CANCELLED if result_code == 1032 else Payments.Status.FAILED

        payment.result_code = result_code
        payment.result_desc = result_desc
        payment.save()
        print("payment saved, status:", payment.status)

    except Exception as e:
        print("=== CALLBACK ERROR ===", e)

    return Response({"ResultCode": 0, "ResultDesc": "Accepted"})


@api_view(["GET"])
def payment_status(request, checkout_id):
    """Frontend polls this every 3 seconds until status != PENDING."""
    try:
        payment = Payments.objects.get(checkout_request_id=checkout_id)
    except Payments.DoesNotExist:
        return Response({"error": "Payment not found"}, status=404)

    return Response({
        "status":               payment.status,
        "mpesa_receipt_number": payment.mpesa_receipt_number,
        "amount":               payment.amount,
        "phone":                payment.phone,
        "result_desc":          payment.result_desc,
    })