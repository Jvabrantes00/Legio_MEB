import hashlib
import threading
from collections.abc import Mapping

from rest_framework.throttling import AnonRateThrottle, SimpleRateThrottle


_login_account_lock = threading.Lock()


class LoginAccountThrottle(SimpleRateThrottle):
    scope = 'login_minute'

    def __init__(self):
        super().__init__()
        self.hour_requests, self.hour_duration = self.parse_rate(
            self.THROTTLE_RATES['login_hour']
        )

    def allow_request(self, request, view):
        if request.method != 'POST':
            return True
        data = request.data
        username = data.get('username') if isinstance(data, Mapping) else None
        if isinstance(username, bool) or not isinstance(username, (str, int, float)):
            return True
        normalized = str(username).strip().casefold().encode('utf-8', errors='surrogatepass')
        ident = hashlib.sha256(normalized).hexdigest()
        self.key = self.cache_format % {'scope': 'login_account', 'ident': ident}
        with _login_account_lock:
            self.now = self.timer()
            history = [stamp for stamp in self.cache.get(self.key, [])
                       if stamp > self.now - self.hour_duration]
            minute = [stamp for stamp in history if stamp > self.now - self.duration]
            waits = []
            if len(minute) >= self.num_requests:
                waits.append(self.duration - (self.now - minute[-1]))
            if len(history) >= self.hour_requests:
                waits.append(self.hour_duration - (self.now - history[-1]))
            if waits:
                self.retry_after = max(waits)
                return False
            history.insert(0, self.now)
            self.cache.set(self.key, history, self.hour_duration)
            return True

    def wait(self):
        return self.retry_after


class PublicRegistrationReadThrottle(AnonRateThrottle):
    scope = 'public_registration_read'


class PublicRegistrationSubmitThrottle(AnonRateThrottle):
    scope = 'public_registration_submit'


class PublicInvitationThrottle(AnonRateThrottle):
    scope = 'public_invitation'
