import django.db.models.deletion
from django.db import migrations, models


def criar_grupo(apps, schema_editor):
    apps.get_model('auth', 'Group').objects.get_or_create(name='Saúde do Quadrante')


class Migration(migrations.Migration):
    dependencies = [('core', '0057_quadrante_pdf'), ('auth', '0012_alter_user_first_name_max_length')]

    operations = [
        migrations.CreateModel(
            name='VersaoQuadranteSaude',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('conteudo', models.BinaryField()),
                ('criado_em', models.DateTimeField(auto_now_add=True)),
                ('versao', models.OneToOneField(on_delete=django.db.models.deletion.CASCADE, related_name='saude', to='core.versaoquadrante')),
            ],
        ),
        migrations.RunPython(criar_grupo, migrations.RunPython.noop),
    ]
