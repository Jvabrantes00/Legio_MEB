import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ('core', '0055_roles_coordenacao'),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]
    operations = [
        migrations.CreateModel(
            name='VersaoQuadrante',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('numero', models.PositiveIntegerField()),
                ('gerado_em', models.DateTimeField(auto_now_add=True)),
                ('schema_version', models.PositiveIntegerField()),
                ('snapshot', models.JSONField()),
                ('justificativa', models.TextField(blank=True, default='')),
                ('encontro', models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, to='core.encontro')),
                ('gerado_por', models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, to=settings.AUTH_USER_MODEL)),
            ],
            options={'constraints': [
                models.UniqueConstraint(fields=('encontro', 'numero'), name='quadrante_versao_unica'),
                models.CheckConstraint(condition=models.Q(('numero__gt', 0)), name='quadrante_numero_positivo'),
            ]},
        ),
    ]
