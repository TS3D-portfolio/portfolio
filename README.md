# Meu Portfólio

Site simples e responsivo para publicar no GitHub Pages.

## Como personalizar

1. Abra `index.html` e troque "Meu Portfólio" pelo nome que deseja exibir.
2. Edite os textos de apresentação, descrições e contato.
3. Coloque suas fotos e vídeos na pasta `assets/`.
4. Substitua os blocos de exemplo na seção `Trabalhos` pelos elementos abaixo.

### Inserir uma foto

```html
<img src="assets/minha-foto.jpg" alt="Descrição da foto">
```

### Inserir um vídeo salvo no repositório

```html
<video controls playsinline preload="metadata">
  <source src="assets/meu-video.mp4" type="video/mp4">
  Seu navegador não conseguiu reproduzir este vídeo.
</video>
```

Para vídeos grandes, considere incorporar um vídeo hospedado em uma plataforma própria, em vez de armazenar muitos arquivos pesados no GitHub.

## Publicar no GitHub Pages

1. Envie `index.html`, `style.css` e a pasta `assets/` para a raiz do repositório.
2. No GitHub, abra **Settings → Pages**.
3. Em **Build and deployment**, escolha **Deploy from a branch**.
4. Selecione a branch `main` e a pasta `/ (root)`, depois clique em **Save**.
5. Aguarde a publicação. O GitHub mostrará o endereço do site nessa mesma tela.

O arquivo `index.html` precisa ficar na raiz da pasta escolhida para publicação.

## Direitos autorais

O aviso no rodapé é informativo. Não é uma licença técnica nem impede cópias por meios tecnológicos. Mantenha o repositório sem licença aberta se quiser reservar os direitos sobre seu conteúdo.
