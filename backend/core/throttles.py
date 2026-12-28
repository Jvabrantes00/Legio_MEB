import hashlib
import threading
from collections.abc import Mapping
from time import sleep
from uuid import uuid4

from django.core.cache import cache as default_cache, caches
from django.core.cache.backends.redis import RedisCache
from rest_framework.throttling import AnonRateThrottle, SimpleRateThrottle


_login_account_lock = threading.Lock()
_LOCK_TTL = 5
_LOCK_ATTEMPTS = 3


def _redis_if_owner(cache, lock_key, owner, *, key=None, history=None, timeout=None):
    # O lock pode expirar durante uma pausa do processo. Compare e grave (ou
    # libere) atomicamente, usando o prefixo e a serialização do RedisCache.
    client = cache._cache.get_client(write=True)
    dumps = cache._cache._serializer.dumps
    lock = cache.make_key(lock_key)
    if key is None:
        return client.eval("""
            if redis.call('GET', KEYS[1]) ~= ARGV[1] then return 0 end
            return redis.call('DEL', KEYS[1])
        """, 1, lock, dumps(owner))
    return client.eval("""
        if redis.call('GET', KEYS[1]) ~= ARGV[1] then return 0 end
        return redis.call('SET', KEYS[2], ARGV[2], 'EX', ARGV[3])
    """, 2, lock, cache.make_key(key), dumps(owner), dumps(history), timeout)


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
            cache = caches['default'] if self.cache is default_cache else self.cache
            lock_key = f'{self.key}:lock'
            owner = uuid4().hex
            for attempt in range(_LOCK_ATTEMPTS):
                if attempt:
                    sleep(0.01)
                if cache.add(lock_key, owner, timeout=_LOCK_TTL):
                    break
            else:
                self.retry_after = _LOCK_TTL
                return False
            return self._count_locked(cache, lock_key, owner)

    def _count_locked(self, cache, lock_key, owner):
        try:
            self.now = self.timer()
            history = [stamp for stamp in cache.get(self.key, [])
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
            if isinstance(cache, RedisCache):
                if not _redis_if_owner(cache, lock_key, owner, key=self.key,
                                       history=history, timeout=self.hour_duration):
                    self.retry_after = _LOCK_TTL
                    return False
            else:
                cache.set(self.key, history, self.hour_duration)
            return True
        finally:
            if isinstance(cache, RedisCache):
                _redis_if_owner(cache, lock_key, owner)
            elif cache.get(lock_key) == owner:
                cache.delete(lock_key)

    def wait(self):
        return self.retry_after


class PublicRegistrationReadThrottle(AnonRateThrottle):
    scope = 'public_registration_read'


class PublicRegistrationSubmitThrottle(AnonRateThrottle):
    scope = 'public_registration_submit'


class PublicInvitationThrottle(AnonRateThrottle):
    scope = 'public_invitation'
