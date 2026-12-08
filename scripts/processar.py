#!/usr/bin/env python3
"""
Processa a pasta assets/ do portfólio TS3D.

Estrutura esperada:
    assets/<Categoria>/<Item>/  -> fotos, vídeos e info.md do item

O que o script faz:
  1. Converte JPG/PNG/HEIC/etc. para WebP (lado maior até 1920 px) e apaga o original.
  2. Garante que cada item tenha um info.md (cria a partir do modelo).
  3. Gera galeria.json, que o site lê para montar as categorias e os itens.

Nomes especiais dentro de cada item:
  1.*  -> foto da peça impressa (aparece grande no card e na página)
  2.*  -> arte 3D da peça (aparece pequena, sobreposta à 1)
  3.*  -> foto real enviada pelo cliente: só aparece dentro da página do projeto
  demais arquivos -> fotos e vídeos do processo, com qualquer nome
Sem "1", vale "capa", depois o arquivo com o nome da pasta, depois a primeira foto.
"""
import json
import re
import sys
import unicodedata
from datetime import datetime, timezone
from pathlib import Path

from PIL import Image, ImageOps

try:  # fotos de iPhone (.heic)
    from pillow_heif import register_heif_opener
    register_heif_opener()
except ImportError:
    pass

try:
    import markdown
except ImportError:
    markdown = None

RAIZ = Path(__file__).resolve().parent.parent
ASSETS = RAIZ / "assets"
SAIDA = RAIZ / "galeria.json"

LADO_MAX = 1920
QUALIDADE = 82
EXT_CONVERTER = {".jpg", ".jpeg", ".png", ".gif", ".bmp", ".tif", ".tiff", ".heic", ".heif"}
EXT_VIDEO = {".mp4", ".webm", ".mov", ".m4v"}

MODELO_INFO = """<!--
  Informações deste item. Preencha depois dos dois-pontos.
  Campo deixado em branco NÃO aparece no site; seção sem nenhum campo preenchido também some.
  Exemplo:  - **Peso:** 120 g
-->

## Peça

- **Tipo:** <!-- ex.: miniatura personalizada, action figure, peça funcional -->
- **Altura:**
- **Dimensões (A × L × P):**
- **Peso:**
- **Escala:**
- **Partes / montagem:** <!-- ex.: peça única, 3 partes coladas, base removível -->

## Impressão

- **Tecnologia:** <!-- Resina (SLA/MSLA) ou Filamento (FDM) -->
- **Impressora:**
- **Material:** <!-- ex.: resina 8K cinza, PLA, PETG -->
- **Cor do material:**
- **Altura de camada:**
- **Tempo de impressão:**
- **Material gasto:** <!-- ex.: 85 ml de resina, 60 g de filamento -->

## Acabamento

- **Pós-processamento:** <!-- ex.: lavagem, cura UV, lixamento, primer -->
- **Pintura:** <!-- ex.: aerógrafo + pincel, acrílica, sem pintura -->
- **Proteção / verniz:**
- **Tempo de acabamento:**

## Projeto

- **Origem do modelo:** <!-- ex.: criado a partir de foto, modelo próprio, licenciado -->
- **Prazo de produção:**
- **Data de entrega:**

## Vídeos

<!-- Cole um link do YouTube por linha (Shorts ou vídeo normal). Eles rodam sozinhos, em loop e sem som, como um GIF.
- https://youtube.com/shorts/XXXXXXXXXXX
-->

## Sobre a peça

<!-- Texto livre: o pedido do cliente, a história, desafios, detalhes que chamam atenção. -->
"""


def nfc(texto: str) -> str:
    return unicodedata.normalize("NFC", texto)


def nome_exibicao(nome_pasta: str) -> str:
    """'01 - Nome da peça' -> 'Nome da peça' (o número só serve para ordenar)."""
    return re.sub(r"^\d+\s*[-_.)]\s*", "", nfc(nome_pasta)).strip()


def chave_ordem(caminho: Path):
    return nfc(caminho.name).lower()


def ignorar(caminho: Path) -> bool:
    return caminho.name.startswith((".", "_"))


def converter_imagem(arquivo: Path, pasta_item: Path) -> Path | None:
    ext = arquivo.suffix.lower()
    eh_capa = nfc(arquivo.stem).lower() == nfc(pasta_item.name).lower()
    destino = arquivo.with_suffix(".webp")
    if eh_capa and not any(p.stem.lower() in ("1", "capa") for p in pasta_item.iterdir() if p != arquivo):
        destino = pasta_item / "1.webp"

    if ext == ".webp":
        with Image.open(arquivo) as im:
            if max(im.size) <= LADO_MAX and destino == arquivo:
                return arquivo
    try:
        with Image.open(arquivo) as im:
            im = ImageOps.exif_transpose(im)
            im = im.convert("RGBA" if im.mode in ("RGBA", "LA", "P") else "RGB")
            im.thumbnail((LADO_MAX, LADO_MAX), Image.LANCZOS)
            # mesmo nome de uma foto já convertida = substituição (ex.: subir um novo 1.jpg)
            im.save(destino, "WEBP", quality=QUALIDADE, method=6)  # sem EXIF/GPS
    except Exception as erro:  # arquivo corrompido ou formato não suportado
        print(f"  ! não consegui converter {arquivo}: {erro}", file=sys.stderr)
        return None
    if destino != arquivo:
        arquivo.unlink()
    print(f"  convertido: {arquivo.relative_to(RAIZ)} -> {destino.name}")
    return destino


RE_YOUTUBE = re.compile(
    r"https?://(?:www\.|m\.)?(?:youtube\.com/(?:shorts/|watch\?(?:\S*?&)?v=|embed/|live/)|youtu\.be/)([\w-]{11})\S*")


def ler_info(arquivo: Path) -> str:
    if not arquivo.exists():
        return ""
    return re.sub(r"<!--.*?-->", "", arquivo.read_text(encoding="utf-8"), flags=re.S)


def videos_youtube(texto: str) -> list[dict]:
    vistos, videos = set(), []
    for m in RE_YOUTUBE.finditer(texto):
        vid = m.group(1)
        if vid not in vistos:
            vistos.add(vid)
            videos.append({"tipo": "youtube", "id": vid, "vertical": "/shorts/" in m.group(0)})
    return videos


def renderizar_info(arquivo: Path) -> str:
    texto = ler_info(arquivo)
    # links do YouTube viram vídeos na galeria, não texto
    texto = re.sub(r"(?m)^\s*[-*]?\s*" + RE_YOUTUBE.pattern + r"\s*$\n?", "", texto)
    texto = RE_YOUTUBE.sub("", texto)
    # remove campos vazios do tipo "- **Material:**"
    texto = re.sub(r"(?m)^\s*[-*]\s*\*\*[^*]+:\*\*\s*$\n?", "", texto)
    # remove títulos que ficaram sem conteúdo embaixo
    blocos = re.split(r"(?m)^(?=#{1,6}\s)", texto)
    texto = "".join(b for b in blocos if re.sub(r"(?m)^#{1,6}\s.*$", "", b).strip())
    if not texto.strip():
        return ""
    if markdown:
        return markdown.markdown(texto, extensions=["extra", "sane_lists"])
    return "<p>" + texto.strip().replace("\n\n", "</p><p>") + "</p>"


def tamanho(arquivo: Path):
    try:
        with Image.open(arquivo) as im:
            return im.size
    except Exception:
        return None


def url(caminho: Path) -> str:
    return nfc(caminho.relative_to(RAIZ).as_posix())


def processar_item(pasta_item: Path):
    # 1) converte imagens
    for arquivo in sorted(pasta_item.iterdir(), key=chave_ordem):
        if arquivo.is_file() and not ignorar(arquivo):
            if arquivo.suffix.lower() in EXT_CONVERTER or arquivo.suffix.lower() == ".webp":
                converter_imagem(arquivo, pasta_item)

    # 2) garante info.md
    info = pasta_item / "info.md"
    if not info.exists():
        info.write_text(MODELO_INFO, encoding="utf-8")
        print(f"  criado: {info.relative_to(RAIZ)}")

    # 3) lista mídias
    midias = []
    for arquivo in sorted(pasta_item.iterdir(), key=chave_ordem):
        if not arquivo.is_file() or ignorar(arquivo):
            continue
        ext = arquivo.suffix.lower()
        if ext == ".webp":
            tam = tamanho(arquivo)
            midias.append({"tipo": "foto", "src": url(arquivo),
                           "w": tam[0] if tam else None, "h": tam[1] if tam else None,
                           "_stem": arquivo.stem.lower()})
        elif ext in EXT_VIDEO:
            midias.append({"tipo": "video", "src": url(arquivo), "_stem": arquivo.stem.lower()})
    youtube = videos_youtube(ler_info(info))
    if not midias and not youtube:
        return None

    arte = real = None
    if midias:
        por_nome = lambda *nomes: next((m for n in nomes for m in midias if m["_stem"] == n), None)
        # 3 = foto real do cliente: nunca vira capa nem arte (fica fora da página inicial)
        real = por_nome("3")
        if real:
            midias.remove(real)
        if not midias and not youtube:
            return None
    if midias:
        capa = por_nome("1", "capa", nfc(pasta_item.name).lower()) \
            or next((m for m in midias if m["tipo"] == "foto"), midias[0])
        midias.remove(capa)
        arte = por_nome("2")
        if arte and arte["tipo"] == "foto":
            midias.remove(arte)
        else:
            arte = None
        midias[0:0] = [capa] + ([arte] if arte else []) + ([real] if real else []) + youtube
        for m in midias:
            m.pop("_stem", None)
    else:  # item só com vídeos do YouTube
        midias = youtube
        capa = youtube[0]

    return {
        "nome": nome_exibicao(pasta_item.name),
        "id": nfc(f"{pasta_item.parent.name}/{pasta_item.name}"),
        "capa": capa,
        "arte": arte,
        "midias": midias,
        "campos": campos_info(info),
        "info": renderizar_info(info),
    }


def campos_info(arquivo: Path) -> list[dict]:
    """Campos preenchidos do tipo '- **Material:** Resina', para a ficha resumida."""
    campos = []
    for rotulo, valor in re.findall(r"(?m)^\s*[-*]\s*\*\*([^*]+?):\*\*[ \t]*(\S.*?)\s*$", ler_info(arquivo)):
        if not RE_YOUTUBE.search(valor):
            campos.append({"rotulo": rotulo.strip(), "valor": valor.strip()})
    return campos


def main():
    categorias = []
    for pasta_cat in sorted((p for p in ASSETS.iterdir() if p.is_dir() and not ignorar(p)), key=chave_ordem):
        print(f"[{nfc(pasta_cat.name)}]")
        itens = []
        for pasta_item in sorted((p for p in pasta_cat.iterdir() if p.is_dir() and not ignorar(p)), key=chave_ordem):
            item = processar_item(pasta_item)
            if item:
                itens.append(item)
        if itens:
            categorias.append({"nome": nome_exibicao(pasta_cat.name), "itens": itens})

    dados = {"gerado_em": datetime.now(timezone.utc).isoformat(timespec="seconds"),
             "categorias": categorias}
    novo = json.dumps(dados, ensure_ascii=False, indent=2)
    if SAIDA.exists():  # não reescreve só por causa da data
        antigo = json.loads(SAIDA.read_text(encoding="utf-8"))
        if antigo.get("categorias") == categorias:
            print("galeria.json sem mudanças")
            return
    SAIDA.write_text(novo + "\n", encoding="utf-8")
    print(f"galeria.json: {len(categorias)} categoria(s), {sum(len(c['itens']) for c in categorias)} item(ns)")


if __name__ == "__main__":
    main()
