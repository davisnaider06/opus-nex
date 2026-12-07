# Opus Nex — site v4 (protótipo no modelo do vídeo de referência)

```
npm install
npm run dev
```
Abre em http://localhost:3000 (redireciona para /pt).

- Textos PT/EN, projetos e contatos: `content/site.ts`.
- Partículas (monograma → anel → poeira → esfera do lab → monograma): `components/Particles.tsx`.
  Cada seção escolhe a forma com `data-shape` e o tom com `data-heat` (1 = dourado, 0 = iridescente).
- Túnel 3D de cards de vidro: `components/Site.tsx` (seção TRABALHOS). A arte dos cards é CSS; troque pelo print/vídeo de cada projeto em `WorkArt`.
- Títulos que decodificam: `components/Scramble.tsx`.
"# opus-nex" 
