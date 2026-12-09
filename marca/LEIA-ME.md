# Identidade visual TS3D — arquivos definitivos

**TS3D — Tenca Sertori Personalizados 3D.** Tudo o que é da marca fica nesta pasta.
Regras completas no manual: `TS3D-manual-identidade-visual.pdf`.

## Estrutura

```
marca/
├── TS3D-manual-identidade-visual.pdf   ← manual de identidade (regras, cores, tipografia)
├── originais/                          ← imagens aprovadas, exatamente como foram geradas
│   ├── ts3d-principal-vertical.png
│   ├── ts3d-horizontal.png
│   ├── ts3d-tipografica.png
│   ├── ts3d-negativa-fundo-escuro.png
│   ├── ts3d-monocromatica.png
│   ├── ts3d-icone-app.png
│   ├── ts3d-favicon-256.png
│   └── ts3d-apple-touch-icon-180.png
└── web/                                ← versões prontas para o site (fundo transparente, recortadas)
    ├── ts3d-horizontal.(png|webp)        → cabeçalho do site
    ├── ts3d-simbolo.(png|webp)           → cabeçalho no celular, avatar, marca d'água
    ├── ts3d-principal-vertical.(png|webp)→ rodapé do site
    ├── ts3d-tipografica.(png|webp)
    ├── ts3d-monocromatica.(png|webp)
    ├── ts3d-icone-app.(png|webp)         → imagem de compartilhamento (WhatsApp, redes)
    ├── ts3d-negativa-fundo-escuro.(jpg|webp)
    ├── favicon-32.png, icone-192.png, icone-256.png
```

Na raiz do repositório ficam `favicon.ico` (16 a 256 px) e `apple-touch-icon.png` (180 px),
que os navegadores procuram nesse lugar.

## Paleta oficial

| Cor | HEX | RGB |
|---|---|---|
| Roxo profundo | `#4B0082` | 75, 0, 130 |
| Roxo principal | `#8A2BE2` | 138, 43, 226 |
| Violeta claro | `#C777FF` | 199, 119, 255 |
| Branco | `#FFFFFF` | 255, 255, 255 |
| Grafite | `#1F1F2E` | 31, 31, 46 |

Tipografia: **Montserrat** (Bold, Semibold, Medium). Alternativa: Poppins.

## Regras rápidas

- Não alterar os `originais/`. Para um uso novo, gere uma cópia a partir deles.
- As letras TS3D acompanham as duas faces da base, formando o V. Não redesenhar o símbolo.
- Fundo claro → versão colorida. Fundo escuro → negativa. Uma cor (laser, carimbo, silk) → monocromática.
- Estes arquivos são PNG (raster). Para produção em grande escala, fazer a vetorização limpa
  a partir dos originais, conforme o manual.
- A pasta `marca/` não é processada pelo GitHub Actions (só `assets/` é).
