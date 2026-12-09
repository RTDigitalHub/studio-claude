# marcas/

Uma pasta por cliente ou evento, com a identidade visual que os vídeos dele usam:

```text
marcas/
└─ Nome da Marca/
   ├─ identidade.md   para quem é a marca, cores, legendas, animações, ícones, regras
   ├─ fonte/          fontes (.ttf, .otf, .woff2)
   ├─ logo/           logos
   ├─ referencias/    prints de estilo (referência, não entram no vídeo)
   └─ ...             o que mais for da marca (depoimentos, fotos, selos)
```

- **Cada marca é exclusiva do seu cliente.** O Claude só usa uma pasta daqui quando a pessoa disser que o vídeo é daquela marca, ou quando o `orientacoes.md` do projeto já disser. Fonte, logo, cores e referências nunca passam de uma marca para outra.
- Vídeo de cliente sem pasta aqui: o Claude pergunta a identidade (ou segue os `prints/` do projeto) e, se você quiser, cria a pasta da marca nova no fim.
- O Remotion só enxerga arquivos dentro de `projetos/`. Por isso, no começo de cada projeto, a fonte e a logo são **copiadas** da marca para a pasta do projeto.

**Como pedir:** "Quero editar o projeto 003. nome, da marca Meeting Propagandista."

Esta pasta fica fora do Git, com exceção deste arquivo.
