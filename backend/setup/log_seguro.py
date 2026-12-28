import logging
from itertools import islice
from traceback import walk_tb


class FormatterSeguro(logging.Formatter):
    def format(self, record):
        # Não usar getMessage(), exc_text ou stack_info, que podem conter dados.
        modelo = record.msg if isinstance(record.msg, str) else type(record.msg).__name__
        if record.name.startswith('django.security.') and record.exc_info:
            # Django 5.2 envia str(exc) como mensagem de SuspiciousOperation.
            modelo = 'Falha de segurança'
        campos = [self.formatTime(record), record.levelname, record.name, modelo]
        if hasattr(record, 'status_code'):
            campos.append(f'status_code={record.status_code}')
        if record.exc_info:
            tipo, erro, tb = record.exc_info
            vistos = set()
            for _ in range(16):
                if tipo is None or id(erro) in vistos:
                    break
                vistos.add(id(erro))
                campos.append(tipo.__name__)
                for frame, linha in islice(walk_tb(tb), 64):
                    codigo = frame.f_code
                    campos.append(f'{codigo.co_filename}:{linha} {codigo.co_name}')
                if erro is None:
                    break
                causa = erro.__cause__
                if causa is None and not erro.__suppress_context__:
                    causa = erro.__context__
                if causa is None:
                    break
                erro = causa
                tipo, tb = type(erro), erro.__traceback__
        return ' '.join(campos)
