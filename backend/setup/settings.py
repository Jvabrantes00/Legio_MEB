"""
Django settings for escalada_sia_backend project.

Base settings for the SIA/MEB backend running on Django 5.2.

For more information on this file, see
https://docs.djangoproject.com/en/5.2/topics/settings/

For the full list of settings and their values, see
https://docs.djangoproject.com/en/5.2/ref/settings/
"""

from pathlib import Path
from datetime import timedelta
import os

from django.core.exceptions import ImproperlyConfigured
from dotenv import load_dotenv


# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent

# Carrega backend/.env apenas no ambiente local. Variaveis definidas pelo
# sistema operacional ou pela plataforma de deploy sempre têm prioridade.
load_dotenv(BASE_DIR / '.env')


def env_bool(name, default=False):
    value = os.getenv(name)
    if value is None:
        return default
    return value.strip().lower() in {'1', 'true', 'yes', 'on'}


def env_list(name, default=''):
    value = os.getenv(name, default)
    return [item.strip() for item in value.split(',') if item.strip()]


def env_int(name, default):
    value = os.getenv(name, str(default))
    try:
        return int(value)
    except ValueError as error:
        raise ImproperlyConfigured(
            f'A variável de ambiente {name} deve ser um número inteiro.'
        ) from error


def env_float(name, default):
    value = os.getenv(name, str(default))
    try:
        return float(value)
    except ValueError as error:
        raise ImproperlyConfigured(
            f'A variável de ambiente {name} deve ser numérica.'
        ) from error


def required_env(name):
    value = os.getenv(name)
    if not value:
        raise ImproperlyConfigured(
            f'A variável de ambiente obrigatória {name} não foi configurada.'
        )
    return value


# Quick-start development settings - unsuitable for production
# See https://docs.djangoproject.com/en/5.2/howto/deployment/checklist/

# SECURITY WARNING: keep the secret key used in production secret!
SECRET_KEY = required_env('DJANGO_SECRET_KEY')

# Use uma chave exclusiva para assinar JWTs. Separá-la da SECRET_KEY permite
# rotacionar tokens sem afetar sessões e outros recursos criptográficos do Django.
JWT_SIGNING_KEY = required_env('JWT_SIGNING_KEY')

# SECURITY WARNING: don't run with debug turned on in production!
DEBUG = env_bool('DJANGO_DEBUG', default=False)

ALLOWED_HOSTS = env_list('DJANGO_ALLOWED_HOSTS')
if not ALLOWED_HOSTS:
    raise ImproperlyConfigured(
        'A variável de ambiente obrigatória DJANGO_ALLOWED_HOSTS não foi configurada.'
    )


# Application definition

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'core',
    'rest_framework',
    'rest_framework_simplejwt.token_blacklist',
    'corsheaders',
    'django_filters',
]

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'corsheaders.middleware.CorsMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'setup.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'setup.wsgi.application'


# Database
# https://docs.djangoproject.com/en/5.2/ref/settings/#databases

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': required_env('POSTGRES_DB'),
        'USER': required_env('POSTGRES_USER'),
        'PASSWORD': required_env('POSTGRES_PASSWORD'),
        'HOST': os.getenv('POSTGRES_HOST', 'localhost'),
        'PORT': os.getenv('POSTGRES_PORT', '5432'),
    }
}


# Password validation
# https://docs.djangoproject.com/en/5.2/ref/settings/#auth-password-validators

AUTH_PASSWORD_VALIDATORS = [
    {
        'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
    },
]


# Internationalization
# https://docs.djangoproject.com/en/5.2/topics/i18n/

LANGUAGE_CODE = 'pt-br'

TIME_ZONE = 'America/Sao_Paulo'

USE_I18N = True

USE_TZ = True


# Static files (CSS, JavaScript, Images)
# https://docs.djangoproject.com/en/5.2/howto/static-files/

STATIC_URL = 'static/'

CORS_ALLOWED_ORIGINS = env_list(
    'DJANGO_CORS_ALLOWED_ORIGINS',
)

# Origens adicionais devem ser configuradas explicitamente por ambiente.
CORS_ALLOWED_ORIGIN_REGEXES = env_list(
    'DJANGO_CORS_ALLOWED_ORIGIN_REGEXES',
)

# Cabeçalhos aceitos nas integrações HTTP autorizadas com a API.
CORS_ALLOW_HEADERS = [
    'accept',
    'accept-encoding',
    'authorization',
    'content-type',
    'dnt',
    'origin',
    'user-agent',
    'x-csrftoken',
    'x-requested-with',
]

# Aqui você coloca tanto o Front quanto o Back para liberar formulários
CSRF_TRUSTED_ORIGINS = env_list(
    'DJANGO_CSRF_TRUSTED_ORIGINS',
)

REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ),
    'DEFAULT_PERMISSION_CLASSES': (
        'core.permissions.HasAnySiaRole',
    ),
    'DEFAULT_THROTTLE_RATES': {
        'login_minute': '5/minute',
        'login_hour': '30/hour',
        'public_registration_read': os.getenv(
            'SIA_PUBLIC_REGISTRATION_READ_RATE',
            '60/minute',
        ),
        'public_registration_submit': os.getenv(
            'SIA_PUBLIC_REGISTRATION_SUBMIT_RATE',
            '10/minute',
        ),
        'public_invitation': os.getenv(
            'SIA_PUBLIC_INVITATION_RATE',
            '10/minute',
        ),
    },

    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 10,
}

SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=15),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
    'ROTATE_REFRESH_TOKENS': True,
    'BLACKLIST_AFTER_ROTATION': True,
    'UPDATE_LAST_LOGIN': False,
    'ALGORITHM': 'HS256',
    'SIGNING_KEY': JWT_SIGNING_KEY,
    'AUTH_HEADER_TYPES': ('Bearer',),
    'USER_ID_FIELD': 'id',
    'USER_ID_CLAIM': 'user_id',
    'TOKEN_TYPE_CLAIM': 'token_type',
    'AUTH_TOKEN_CLASSES': (
        'rest_framework_simplejwt.tokens.AccessToken',
    ),
}

# Adapters de entrega de convites. O transporte é configurado por ambiente e
# permanece desacoplado do lifecycle da campanha.
SIA_INVITATION_EMAIL_BACKEND = os.getenv(
    'SIA_INVITATION_EMAIL_BACKEND',
    'smtp',
).strip().lower()
SIA_SMTP_HOST = os.getenv('SIA_SMTP_HOST', '')
SIA_SMTP_PORT = env_int('SIA_SMTP_PORT', 25)
SIA_SMTP_USERNAME = os.getenv('SIA_SMTP_USERNAME', '')
SIA_SMTP_PASSWORD = os.getenv('SIA_SMTP_PASSWORD', '')
SIA_SMTP_FROM_EMAIL = os.getenv('SIA_SMTP_FROM_EMAIL', '')
SIA_SMTP_USE_TLS = env_bool('SIA_SMTP_USE_TLS', default=False)
SIA_SMTP_USE_SSL = env_bool('SIA_SMTP_USE_SSL', default=False)
SIA_SMTP_TIMEOUT = env_float('SIA_SMTP_TIMEOUT', 10)

SIA_WHATSAPP_BACKEND = os.getenv(
    'SIA_WHATSAPP_BACKEND',
    'mock',
).strip().lower()
SIA_WHATSAPP_MOCK_MODE = os.getenv(
    'SIA_WHATSAPP_MOCK_MODE',
    'sucesso',
).strip().lower()

# Processamento assíncrono de convites. Redis transporta somente IDs; todo
# estado durável e canônico permanece no PostgreSQL.
CELERY_BROKER_URL = os.getenv(
    'CELERY_BROKER_URL',
    'redis://127.0.0.1:6379/0',
)
CELERY_RESULT_BACKEND = None
CELERY_TASK_IGNORE_RESULT = True
CELERY_TASK_SERIALIZER = 'json'
CELERY_RESULT_SERIALIZER = 'json'
CELERY_ACCEPT_CONTENT = ['json']
CELERY_TIMEZONE = TIME_ZONE
CELERY_ENABLE_UTC = True
CELERY_TASK_ACKS_LATE = True
CELERY_TASK_REJECT_ON_WORKER_LOST = True
CELERY_WORKER_PREFETCH_MULTIPLIER = 1
CELERY_BROKER_TRANSPORT_OPTIONS = {'visibility_timeout': 3600}

SIA_INVITATION_OUTBOX_KEY = os.getenv('SIA_INVITATION_OUTBOX_KEY', '')
SIA_QUADRANTE_SAUDE_KEY = os.getenv('SIA_QUADRANTE_SAUDE_KEY', '')
SIA_PUBLIC_INVITATION_BASE_URL = os.getenv(
    'SIA_PUBLIC_INVITATION_BASE_URL',
    '',
).rstrip('/')
SIA_CELERY_OUTBOX_INTERVAL = env_int('SIA_CELERY_OUTBOX_INTERVAL', 300)
SIA_CELERY_CAMPAIGN_INTERVAL = env_int(
    'SIA_CELERY_CAMPAIGN_INTERVAL',
    300,
)

CELERY_BEAT_SCHEDULE = {
    'reconciliar-outbox-convites': {
        'task': 'core.reconciliar_outboxes_convites',
        'schedule': SIA_CELERY_OUTBOX_INTERVAL,
    },
    'processar-prazos-campanhas': {
        'task': 'core.processar_prazos_campanhas',
        'schedule': SIA_CELERY_CAMPAIGN_INTERVAL,
    },
    'processar-sinais-reposicao': {
        'task': 'core.processar_sinais_reposicao',
        'schedule': SIA_CELERY_CAMPAIGN_INTERVAL,
    },
}

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

MEDIA_URL = '/media/'
MEDIA_ROOT = os.path.join(BASE_DIR, 'media')

if env_bool('SIA_PRODUCAO'):
    from .producao import ajustes_producao

    globals().update(ajustes_producao(
        os.environ, debug=DEBUG, hosts=ALLOWED_HOSTS,
        secret_key=SECRET_KEY, jwt_key=JWT_SIGNING_KEY,
    ))
