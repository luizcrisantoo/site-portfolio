# Deploy do devluizcrisanto.com.br

Site estático (HTML, CSS e JavaScript puro, sem etapa de build) hospedado na **Netlify**.

## Como publica

- Push na `main` publica o site em produção.
- Todo pull request ganha um deploy preview em
  `https://deploy-preview-<número>--site-portfolio-luizcrisanto.netlify.app`.
- Mudança estrutural, layout ou SEO técnico: branch + PR + preview. Só o Luiz faz merge.

## Arquivos de configuração

| Arquivo | Para que serve |
|---|---|
| `_headers` | Cabeçalhos HTTP da Netlify: segurança (CSP, nosniff, Referrer-Policy, Permissions-Policy, HSTS) e cache longo para fontes e imagens. |
| `robots.txt` | Libera tudo e aponta o sitemap. |
| `sitemap.xml` | Lista as páginas. Atualize o `lastmod` quando a página mudar. |
| `llms.txt` | Resumo do site para assistentes de IA. |

**Atenção à CSP:** o site só carrega arquivos do próprio domínio, com duas exceções liberadas no `_headers`: o formulário envia para `formsubmit.co` (`connect-src` e `form-action`) e o Google Analytics 4 (`js/analytics.js`, só depois do aceite no aviso de cookies) usa `www.googletagmanager.com` em `script-src`, `*.google-analytics.com`, `*.analytics.google.com` e `*.googletagmanager.com` em `connect-src`, e `*.google-analytics.com` e `*.googletagmanager.com` em `img-src`. Qualquer outro domínio precisa entrar no `_headers` ou será bloqueado. Nada de script inline nem `'unsafe-inline'`.

## Fontes

Satoshi e JetBrains Mono ficam em `assets/fonts/` (licenças em `assets/fonts/LICENCAS.md`). Não há mais chamada ao Fontshare nem ao Google Fonts.

## Imagens

- Formato WebP. As capturas dos projetos têm 1600x1000 e uma versão `-800w` para celular (usada via `srcset`).
- Para gerar a versão menor de uma imagem nova (Python com Pillow):

  ```bash
  python3 -c "from PIL import Image; im=Image.open('assets/images/NOME.webp'); im.thumbnail((800,800)); im.save('assets/images/NOME-800w.webp', quality=80)"
  ```

- Sempre informe `width` e `height` no `<img>` para a página não pular enquanto carrega.
- Imagens de compartilhamento: `og-home.jpg` e `og-clinicas.jpg` (1200x630).

## Checklist antes do merge

- [ ] Preview abre sem erro no console (celular e desktop)
- [ ] Lighthouse no preview: desempenho, acessibilidade e SEO sem queda
- [ ] `lastmod` do `sitemap.xml` atualizado nas páginas alteradas
