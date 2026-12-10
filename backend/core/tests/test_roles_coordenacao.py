from django.test import TestCase

from core.models import (
    Encontro,
    RoleEquipeEncontro,
    TemplateEquipeEncontro,
    TemplateRoleEquipe,
)
from core.services.trabalhos import preparar_equipes_encontro
from core.tests.factories import make_encontro_canonico


class RolesCoordenacaoTests(TestCase):
    def setUp(self):
        self.encontro = make_encontro_canonico(tipo=Encontro.Tipo.ESCALADA)
        self.template = TemplateEquipeEncontro.objects.create(
            tipo_encontro=Encontro.Tipo.ESCALADA,
            codigo='equipe',
            nome='Equipe',
        )

    def test_default_false_nos_dois_modelos(self):
        template_role = TemplateRoleEquipe.objects.create(
            template_equipe=self.template, codigo='funcao', nome='Função',
        )
        role = preparar_equipes_encontro(self.encontro)[0].roles.get()
        template_role.refresh_from_db()
        role.refresh_from_db()
        self.assertFalse(template_role.eh_coordenacao)
        self.assertFalse(role.eh_coordenacao)
        self.assertIs(RoleEquipeEncontro._meta.get_field('eh_coordenacao').db_default, False)
        self.assertIs(TemplateRoleEquipe._meta.get_field('eh_coordenacao').db_default, False)

    def test_copia_e_preserva_valores_independentes_de_nome_codigo_e_presenca(self):
        coordenacao = TemplateRoleEquipe.objects.create(
            template_equipe=self.template, codigo='integrante', nome='Integrante',
            eh_coordenacao=True, concede_registro_presenca=False,
        )
        integrante = TemplateRoleEquipe.objects.create(
            template_equipe=self.template, codigo='coordenador', nome='Coordenador',
            eh_coordenacao=False, concede_registro_presenca=True,
        )
        equipe = preparar_equipes_encontro(self.encontro)[0]
        roles = {role.codigo: role for role in equipe.roles.all()}
        self.assertTrue(roles['integrante'].eh_coordenacao)
        self.assertFalse(roles['integrante'].concede_registro_presenca)
        self.assertFalse(roles['coordenador'].eh_coordenacao)
        self.assertTrue(roles['coordenador'].concede_registro_presenca)

        coordenacao.eh_coordenacao = False
        coordenacao.save(update_fields=['eh_coordenacao'])
        integrante.eh_coordenacao = True
        integrante.save(update_fields=['eh_coordenacao'])
        equipe_repetida = preparar_equipes_encontro(self.encontro)[0]
        self.assertEqual(equipe.pk, equipe_repetida.pk)
        roles = {role.codigo: role for role in equipe_repetida.roles.all()}
        self.assertTrue(roles['integrante'].eh_coordenacao)
        self.assertFalse(roles['coordenador'].eh_coordenacao)
