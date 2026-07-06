import json

from passlib.utils import os
from pywebpush import WebPushException, webpush

VAPID_PRIVATE_KEY = os.getenv("VAPID_PRIVATE_KEY")
VAPID_CLAIMS = {
    "sub": "https://kortex.com",
}


def send_push(
    subscription: str,
    title: str,
    body: str,
    url: str = "/",
):
    try:
        webpush(
            subscription_info=json.loads(subscription),
            data=json.dumps(
                {
                    "title": title,
                    "body": body,
                    "url": url,
                }
            ),
            vapid_private_key=VAPID_PRIVATE_KEY,
            vapid_claims=VAPID_CLAIMS,  # type: ignore
        )

        return True

    except WebPushException as ex:
        print(ex)
