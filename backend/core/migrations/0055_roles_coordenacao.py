from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('core', '0054_grupos_cores_encontro'),
    ]

    operations = [
        migrations.AddField(
            model_name='roleequipeencontro',
            name='eh_coordenacao',
            field=models.BooleanField(db_default=False, default=False),
        ),
        migrations.AddField(
            model_name='templateroleequipe',
            name='eh_coordenacao',
            field=models.BooleanField(db_default=False, default=False),
        ),
    ]
