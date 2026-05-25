#!/usr/bin/env python3
import json
from collections import Counter, defaultdict
from pathlib import Path


RAIZ = Path(__file__).resolve().parents[1]
ENTRADA = RAIZ / "jogos.json"
SAIDA = RAIZ / "datasets" / "jogos_conv.json"

CAMPOS_INTEIROS = {"year", "minPlayers", "maxPlayers", "playingTimeMinutes"}
LISTAS_OBRIGATORIAS = ["autores", "editoras", "mecanicas", "premios"]


def valor_vazio(valor):
    return valor is None or valor == "" or valor == [] or valor == {}


def carregar_json(caminho):
    with caminho.open(encoding="utf-8") as ficheiro:
        dados = json.load(ficheiro)

    if not isinstance(dados, list):
        raise ValueError("O dataset de jogos deve ser uma lista de objetos.")

    return dados


def inteiro(campo, valor):
    if isinstance(valor, int):
        return valor
    if isinstance(valor, str) and valor.strip().isdigit():
        return int(valor.strip())
    raise ValueError(f"Campo {campo} com valor nao inteiro: {valor!r}")


def normalizar_autores(autores):
    normalizados = []
    alteracoes = []

    for autor in autores:
        if not isinstance(autor, dict):
            raise ValueError("Todos os autores devem ser objetos JSON.")

        autor_id = str(autor.get("id", "")).strip()
        autor_nome = str(autor.get("name", "")).strip()

        normalizados.append({"id": autor_id, "name": autor_nome})

    return normalizados, alteracoes


def normalizar_jogo(jogo):
    if not isinstance(jogo, dict):
        raise ValueError("Todos os registos devem ser objetos JSON.")

    original = dict(jogo)
    identificador = str(original.get("id", original.get("_id", ""))).strip()
    if not identificador:
        raise ValueError("Foi encontrado um jogo sem campo id/_id.")

    novo = {"_id": identificador}
    for campo, valor in original.items():
        if campo not in {"id", "_id"}:
            novo[campo] = valor

    for campo in CAMPOS_INTEIROS:
        novo[campo] = inteiro(campo, novo.get(campo))

    for campo in LISTAS_OBRIGATORIAS:
        if novo.get(campo) is None:
            novo[campo] = []
        if not isinstance(novo[campo], list):
            raise ValueError(f"Campo {campo} deve ser uma lista.")

    novo["autores"], alteracoes_autores = normalizar_autores(novo["autores"])
    if alteracoes_autores:
        novo["_alteracoes_autores"] = alteracoes_autores

    return novo


def validar_ids_unicos(dados):
    ids = [jogo.get("_id") for jogo in dados]
    duplicados = sorted([ident for ident, total in Counter(ids).items() if total > 1])
    if duplicados:
        raise ValueError(
            "Foram encontrados _id duplicados; a gravacao foi cancelada: "
            + ", ".join(duplicados)
        )


def inconsistencias_por_id(dados, campo):
    nomes_por_id = defaultdict(set)

    for jogo in dados:
        for item in jogo.get(campo, []):
            item_id = item.get("id")
            item_nome = item.get("name")
            if item_id and item_nome:
                nomes_por_id[item_id].add(item_nome)

    return {
        item_id: sorted(nomes)
        for item_id, nomes in sorted(nomes_por_id.items())
        if len(nomes) > 1
    }

def main():
    dados_originais = carregar_json(ENTRADA)
    dados = [normalizar_jogo(jogo) for jogo in dados_originais]
    validar_ids_unicos(dados)

    for jogo in dados:
        jogo.pop("_alteracoes_autores", None)

    SAIDA.parent.mkdir(parents=True, exist_ok=True)

    with SAIDA.open("w", encoding="utf-8") as ficheiro:
        json.dump(dados, ficheiro, ensure_ascii=False, indent=2)
        ficheiro.write("\n")

if __name__ == "__main__":
    main()
