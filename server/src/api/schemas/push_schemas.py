from .base_schemas import CamelModel


class SubscriptionKeys(CamelModel):
    p256dh: str
    auth: str


class PushSubscriptionRequest(CamelModel):
    endpoint: str
    expirationTime: int | None = None
    keys: SubscriptionKeys
