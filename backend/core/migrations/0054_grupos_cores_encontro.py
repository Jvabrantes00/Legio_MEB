import django.core.validators
import django.db.models.deletion
import django.db.models.functions.text
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [('core', '0053_encontro_modelo_equipes')]

    operations = [
        migrations.CreateModel(
            name='GrupoCorEncontro',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('nome', models.CharField(max_length=40)),
                ('cor', models.CharField(max_length=7, validators=[django.core.validators.RegexValidator('^#[0-9A-F]{6}$')])),
                ('criado_em', models.DateTimeField(auto_now_add=True)),
                ('atualizado_em', models.DateTimeField(auto_now=True)),
                ('encontro', models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, to='core.encontro')),
            ],
            options={'constraints': [models.UniqueConstraint(django.db.models.functions.text.Lower('nome'), models.F('encontro'), name='grupo_cor_nome_unico'), models.UniqueConstraint(fields=('encontro', 'cor'), name='grupo_cor_valor_unico')]},
        ),
        migrations.CreateModel(
            name='AtribuicaoGrupoCor',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('criado_em', models.DateTimeField(auto_now_add=True)),
                ('atualizado_em', models.DateTimeField(auto_now=True)),
                ('encontro', models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, to='core.encontro')),
                ('grupo', models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, to='core.grupocorencontro')),
                ('pessoa', models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, to='core.pessoa')),
            ],
            options={'constraints': [models.UniqueConstraint(fields=('encontro', 'pessoa'), name='grupo_cor_pessoa_unica')]},
        ),
    ]
