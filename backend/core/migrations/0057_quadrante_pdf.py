import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [('core', '0056_versoes_quadrante')]

    operations = [
        migrations.CreateModel(
            name='VersaoQuadrantePdf',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('template_version', models.PositiveIntegerField()),
                ('resumido', models.BinaryField()),
                ('sha256', models.CharField(max_length=64)),
                ('tamanho', models.PositiveIntegerField()),
                ('criado_em', models.DateTimeField(auto_now_add=True)),
                ('versao', models.OneToOneField(on_delete=django.db.models.deletion.CASCADE, related_name='pdf', to='core.versaoquadrante')),
            ],
        ),
    ]
