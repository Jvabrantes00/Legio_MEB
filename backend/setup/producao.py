from django.core.exceptions import ImproperlyConfigured


def ajustes_producao(env, *, debug, hosts, secret_key, jwt_key):
    if debug:
        raise ImproperlyConfigured('Desative DJANGO_DEBUG em produção.')
    if '*' in hosts:
        raise ImproperlyConfigured('DJANGO_ALLOWED_HOSTS exige hosts explícitos.')
    if len(secret_key) < 50:
        raise ImproperlyConfigured('DJANGO_SECRET_KEY muito curta.')
    if len(jwt_key) < 32 or jwt_key == secret_key:
        raise ImproperlyConfigured('JWT_SIGNING_KEY curta ou reutilizada.')
    url = env.get('SIA_CACHE_URL', '')
    if not url.startswith(('redis://', 'rediss://')) or not url.partition('://')[2]:
        raise ImproperlyConfigured('SIA_CACHE_URL deve apontar para Redis.')

    return {
        'CACHES': {'default': {
            'BACKEND': 'django.core.cache.backends.redis.RedisCache',
            'LOCATION': url,
            'KEY_PREFIX': 'sia_producao',
        }},
        'SESSION_COOKIE_SECURE': True,
        'CSRF_COOKIE_SECURE': True,
        # HTTPS e HSTS ficam na borda. O BFF usa HTTP em 127.0.0.1.
        'SILENCED_SYSTEM_CHECKS': ['security.W004', 'security.W008'],
        'LOGGING': {
            'version': 1,
            'disable_existing_loggers': False,
            'formatters': {'seguro': {'()': 'setup.log_seguro.FormatterSeguro'}},
            'handlers': {'stderr': {
                'class': 'logging.StreamHandler',
                'stream': 'ext://sys.stderr',
                'level': 'INFO',
                'formatter': 'seguro',
            }},
            'root': {'handlers': ['stderr'], 'level': 'INFO'},
            'loggers': {
                name: {'handlers': [], 'level': 'INFO', 'propagate': True}
                for name in ('django', 'django.server', 'django.request', 'django.security')
            },
        },
    }
