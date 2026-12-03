# Como adicionar trabalhos ao portfólio

Cada **pasta** aqui dentro é uma **categoria** (uma linha no site).
Cada **subpasta** é um **item** (um card). O nome da subpasta é o nome que aparece no site.

```
assets/
├── Pessoas/                      ← categoria
│   └── Senhora Elegante no Café/ ← item
│       ├── capa.jpg              ← foto que aparece no card
│       ├── foto-original.jpg     ← demais fotos/vídeos (histórico)
│       ├── impressao.mp4
│       └── info.md               ← informações da impressão
└── Objetos/
    └── 01 - Vaso geométrico/
```

## Passo a passo

1. Crie a pasta do item dentro da categoria (ou crie uma categoria nova).
2. Coloque as fotos e os vídeos. Pode ser JPG, PNG, HEIC (iPhone) ou WebP; vídeos em MP4.
3. Commit e **push** no GitHub Desktop.
4. Em 1 a 2 minutos o site atualiza. O GitHub converte as fotos para WebP sozinho
   e cria o `info.md` do item, se ainda não existir.
5. Antes do próximo push, clique em **Pull origin** no GitHub Desktop para trazer as conversões.

## Regras

- **Capa:** a foto chamada `capa` (ex.: `capa.jpg`). Sem ela, vale a foto com o mesmo
  nome da pasta; sem essa, a primeira em ordem alfabética.
- **Ordem das fotos** dentro do item: capa primeiro, depois ordem alfabética
  (use `1-...`, `2-...` se quiser controlar).
- **Ordem dos itens e categorias:** alfabética. Para escolher a ordem, comece o nome com
  número: `01 - Vaso`. O número não aparece no site.
- **info.md:** preencha só os campos que quiser; campos em branco não aparecem.
- Pastas ou arquivos que começam com `_` ou `.` são ignorados (bom para rascunhos).
- Vídeos: o GitHub aceita arquivos de até 100 MB. Prefira MP4 curto.
