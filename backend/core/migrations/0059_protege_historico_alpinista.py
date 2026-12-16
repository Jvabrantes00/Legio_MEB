import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [('core', '0058_quadrante_saude')]

    operations = [
        migrations.AlterField(
            model_name='vinculoencontrolegado', name='alpinista',
            field=models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name='participacoes_encontros', to='core.alpinista'),
        ),
        migrations.AlterField(
            model_name='participacaoevento', name='alpinista',
            field=models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name='eventos', to='core.alpinista'),
        ),
        migrations.AlterField(
            model_name='palestra', name='alpinista',
            field=models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name='palestras', to='core.alpinista'),
        ),
    ]
