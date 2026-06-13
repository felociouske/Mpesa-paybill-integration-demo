from django.urls import path
from . import views

urlpatterns = [
    path("pay/",                      views.initiate_payment, name="mpesa-pay"),
    path("callback/",                 views.mpesa_callback,   name="mpesa-callback"),
    path("status/<str:checkout_id>/", views.payment_status,   name="mpesa-status"),
]