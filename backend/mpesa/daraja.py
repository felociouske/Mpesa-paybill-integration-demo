import base64
import logging
from datetime import datetime

import requests
from django.conf import settings

logger = logging.getLogger(__name__)


def get_access_token():
    """
    Safaricom uses Basic Auth to issue a short-lived token.
    Every other API call needs this token.
    """
    url = f"{settings.MPESA_BASE_URL}/oauth/v1/generate?grant_type=client_credentials"

    credentials = f"{settings.MPESA_CONSUMER_KEY}:{settings.MPESA_CONSUMER_SECRET}"
    encoded = base64.b64encode(credentials.encode()).decode()

    response = requests.get(
        url,
        headers={"Authorization": f"Basic {encoded}"},
        timeout=15,
    )
    response.raise_for_status()

    token = response.json().get("access_token")
    if not token:
        raise ValueError(f"No access_token in response: {response.json()}")
    return token


def stk_push(phone, amount, reference, description):
    """
    Sends an STK push prompt to the customer's phone.
    """
    token = get_access_token()

    timestamp = datetime.now().strftime("%Y%m%d%H%M%S")

    # Password = base64(shortcode + passkey + timestamp)
    raw_password = f"{settings.MPESA_SHORTCODE}{settings.MPESA_PASSKEY}{timestamp}"
    password = base64.b64encode(raw_password.encode()).decode()

    payload = {
        "BusinessShortCode": settings.MPESA_SHORTCODE,
        "Password":          password,
        "Timestamp":         timestamp,
        "TransactionType":   "CustomerPayBillOnline",
        "Amount":            int(amount),
        "PartyA":            phone,
        "PartyB":            settings.MPESA_SHORTCODE,
        "PhoneNumber":       phone,
        "CallBackURL":       settings.MPESA_CALLBACK_URL,
        "AccountReference":  reference[:12],
        "TransactionDesc":   description[:20],
    }

    url = f"{settings.MPESA_BASE_URL}/mpesa/stkpush/v1/processrequest"
    response = requests.post(
        url,
        json=payload,
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type":  "application/json",
        },
        timeout=30,
    )

    data = response.json()
    logger.info("STK Push response: %s", data)

    if data.get("ResponseCode") != "0":
        raise ValueError(data.get("ResponseDescription", "STK Push failed"))

    return data