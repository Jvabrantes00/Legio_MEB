import re
from datetime import date
from zoneinfo import ZoneInfo

from django.template.loader import render_to_string
from weasyprint import HTML

from core.services.exportacao_calendario import _LogoFetcher, carregar_logo_oficial
from core.services import quadrante_saude


TEMPLATE_VERSION = 1
_CORES = re.compile(r'^#[0-9A-F]{6}$')
_MESES = ('janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
          'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro')
_STATUS = {'previsto': 'Previsto', 'ministrou': 'Ministrou',
           'nao_ministrou': 'Não ministrou', 'planejada': 'Planejada',
           'realizada': 'Realizada', 'cancelada': 'Cancelada'}
_CAMPOS_SAUDE = (
    ('possui_alergias', 'Possui alergias'), ('alergias', 'Alergias'),
    ('possui_restricoes_intolerancias', 'Possui restrições ou intolerâncias'),
    ('restricoes_intolerancias', 'Restrições ou intolerâncias'),
    ('usa_medicamentos', 'Usa medicamentos'), ('medicamentos', 'Medicamentos'),
    ('horarios_medicamentos', 'Horários dos medicamentos'),
    ('observacoes_medicamentos', 'Observações sobre medicamentos'),
    ('neurodivergencia_apoio', 'Neurodivergência ou apoio'),
    ('neurodivergencia_condicao', 'Condição de neurodivergência'),
    ('necessidades_apoio', 'Necessidades de apoio'),
    ('sensibilidades_desconfortos', 'Sensibilidades ou desconfortos'),
    ('o_que_ajuda', 'O que ajuda'), ('outras_informacoes', 'Outras informações'),
)
_DETALHES = {
    'possui_alergias': ('alergias',),
    'possui_restricoes_intolerancias': ('restricoes_intolerancias',),
    'usa_medicamentos': ('medicamentos', 'horarios_medicamentos', 'observacoes_medicamentos'),
    'neurodivergencia_apoio': ('neurodivergencia_condicao', 'necessidades_apoio', 'sensibilidades_desconfortos', 'o_que_ajuda'),
}


def _campos_saude(dados):
    resultado = []
    for campo, rotulo in _CAMPOS_SAUDE:
        valor = dados.get(campo)
        if campo in _DETALHES:
            if valor == 'sim' and not any(dados.get(detalhe) for detalhe in _DETALHES[campo]):
                valor = 'sim (sem detalhe informado)'
            elif valor == 'nao':
                valor = 'não'
            elif valor == 'prefere_nao_informar':
                valor = 'prefere não informar'
        resultado.append((rotulo, valor if valor is not None and valor != '' else 'não informado'))
    return resultado


def _data_cabecalho(valores):
    datas = [date.fromisoformat(valor) for valor in valores]
    partes = []
    for i, dia in enumerate(datas):
        seguinte = datas[i + 1] if i + 1 < len(datas) else None
        texto = str(dia.day)
        if seguinte is None or (dia.year, dia.month) != (seguinte.year, seguinte.month):
            texto += ' de ' + _MESES[dia.month - 1].capitalize()
            if len({d.year for d in datas}) > 1:
                texto += ' de ' + str(dia.year)
        partes.append(texto)
    return 'Brasília, ' + (' e '.join(partes) if len(partes) <= 2 else ', '.join(partes[:-1]) + ' e ' + partes[-1])


def _cor(valor):
    cor = valor if isinstance(valor, str) and _CORES.fullmatch(valor) else '#D3D3D3'
    r, g, b = (int(cor[i:i + 2], 16) / 255 for i in (1, 3, 5))
    linear = [v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in (r, g, b)]
    luminancia = 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]
    return cor, '#000000' if luminancia > 0.179 else '#FFFFFF'


def _pessoa(item, detalhado, *, encontrista=False, status=None, externo=False):
    nome = item.get('nome') or ''
    resultado = {'nome': nome, 'apelido': item.get('apelido'),
                 'iniciais': ''.join(parte[0].upper() for parte in nome.split()[:2]),
                 'idade': item.get('idade'), 'encontrista': encontrista,
                 'status': status, 'externo': externo}
    if detalhado and not externo:
        endereco = item.get('endereco') or {}
        nascimento = item.get('data_nascimento')
        resultado.update({
            'endereco': ', '.join(str(endereco[k]) for k in ('logradouro', 'numero', 'complemento', 'bairro', 'cidade', 'uf', 'cep') if endereco.get(k)) or 'não informado',
            'telefone': item.get('telefone') or 'não informado',
            'email': item.get('email') or 'não informado',
            'aniversario': date.fromisoformat(nascimento).strftime('%d/%m') if nascimento else None,
            'contato': item.get('contato_emergencia'),
        })
    return resultado


def _validar_formato(formato, saude, motivo):
    com_saude = formato == 'detalhado_saude'
    if formato not in ('resumido', 'detalhado', 'detalhado_saude') or (com_saude and (not isinstance(saude, dict) or motivo not in quadrante_saude.MOTIVOS)) or (not com_saude and (saude is not None or motivo is not None)):
        raise ValueError('Dados ou motivo incompatíveis com o formato.')


def renderizar_html(snapshot, formato, *, numero, gerado_em, logo_data_uri, saude=None, motivo=None):
    if snapshot.get('schema_version') != 2:
        raise ValueError('Versão ou formato de Quadrante inválido.')
    _validar_formato(formato, saude, motivo)
    com_saude = formato == 'detalhado_saude'
    detalhado = formato in ('detalhado', 'detalhado_saude')
    pessoas = {p['pessoa_id']: p for p in snapshot['pessoas']}
    equipes = []
    for equipe in sorted(snapshot['equipes'], key=lambda e: e['ordem']):
        for funcao in sorted(equipe['funcoes'], key=lambda f: (not f['eh_coordenacao'], f['ordem'])):
            membros = [_pessoa(pessoas[m['pessoa_id']], detalhado) for m in funcao['membros']]
            equipes.append({'titulo': equipe['nome'] + ' – ' + funcao['nome'], 'pessoas': membros})
    sessoes = []
    for sessao in snapshot['sessoes']:
        palestrantes = []
        for p in sessao['palestrantes']:
            pessoa = {'nome': p['nome']} if p['externo'] else pessoas[p['pessoa_id']]
            palestrantes.append(_pessoa(pessoa, detalhado, status=_STATUS.get(p['status'], p['status']), externo=p['externo']))
        sessoes.append({'titulo': 'Palestra ' + sessao['titulo'] + ' (' + _STATUS.get(sessao['status'], sessao['status']) + ')', 'pessoas': palestrantes})
    grupos = []
    for grupo in [*snapshot['grupos'], {'id': None, 'nome': 'Sem grupo', 'cor': None}]:
        cor, texto = _cor(grupo['cor'])
        membros = sorted((p for p in snapshot['encontristas'] if p['grupo_cor_id'] == grupo['id']), key=lambda p: p['nome'].casefold())
        cartoes = []
        for p in membros:
            cartao = _pessoa(p, detalhado, encontrista=True)
            if com_saude:
                cartao['saude'] = _campos_saude(saude['encontristas'].get(str(p['pessoa_id']), {}))
            cartoes.append(cartao)
        grupos.append({'titulo': grupo['nome'].upper(), 'cor': cor, 'texto': texto,
                       'pessoas': cartoes})
    return render_to_string('core/quadrante_pdf_v1.html', {
        'encontro_nome': snapshot['encontro']['nome'], 'data': _data_cabecalho(snapshot['encontro']['dias']),
        'numero': numero, 'gerado_em': gerado_em.astimezone(ZoneInfo('America/Sao_Paulo')).strftime('%d/%m/%Y %H:%M'),
        'logo': logo_data_uri, 'detalhado': detalhado, 'equipes': equipes, 'sessoes': sessoes,
        'grupos': grupos, 'linhas_pessoa': range(3), 'linhas_grupo': range(8),
        'com_saude': com_saude, 'motivo_saude': quadrante_saude.MOTIVOS[motivo] if com_saude else None,
    })


def renderizar_pdf(snapshot: dict, formato: str, *, numero: int, gerado_em, saude=None, motivo=None) -> bytes:
    _validar_formato(formato, saude, motivo)
    logo = carregar_logo_oficial(obrigatoria=True)
    html = renderizar_html(snapshot, formato, numero=numero, gerado_em=gerado_em, logo_data_uri=logo, saude=saude, motivo=motivo)
    return HTML(string=html, url_fetcher=_LogoFetcher(logo)).write_pdf()
