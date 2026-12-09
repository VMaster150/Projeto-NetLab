from flask import request
from services.erros import ValidacaoError

PADRAO = 25

MAXIMO = 100
def paginacao_da_requisicao():
    try:
        pagina = int(request.args.get("pagina", 1))
    except (TypeError, ValueError):
        pagina = 1

    try:
        por_pagina = int(request.args.get("por_pagina", PADRAO))
    except (TypeError, ValueError):
        por_pagina = PADRAO

    pagina = max(pagina, 1)
    por_pagina = min(max(por_pagina, 1), MAXIMO)

    return pagina, por_pagina

def resposta_lista(paginacao):
    return {
        "itens": [item.to_dict() for item in paginacao.items],
        "paginacao": {
            "total": paginacao.total,
            "pagina": paginacao.page,
            "por_pagina": paginacao.per_page,
            "paginas": paginacao.pages,
        },
    }





def corpo_json():
    dados = request.get_json(silent=True)

    if not isinstance(dados, dict):
        raise ValidacaoError("Envie um corpo JSON válido.")

    return dados


def inteiro_opcional(valor):
    if valor in (None, ""):
        return None

    try:
        return int(valor)
    except (TypeError, ValueError):
        raise ValidacaoError("Valor numérico inválido.")