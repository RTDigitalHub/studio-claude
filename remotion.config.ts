import {Config} from '@remotion/cli/config';
import fs from 'node:fs';
import path from 'node:path';

// Pasta dos temporários do Remotion, definida em studio.local.json ({"pastaTemporaria": "D:\\remotion-tmp"}).
// A cada render, o Remotion copia a pasta projetos/ inteira e o vídeo usado para a pasta temporária do sistema
// (no Windows, a do disco C). Este arquivo é lido por `npm run studio` (inclusive o botão Render) e por
// `npx remotion render/still`, então todos passam a usar a pasta escolhida. Sem o arquivo, nada muda.
const LOCAL = path.join(process.cwd(), 'studio.local.json');
if (fs.existsSync(LOCAL)) {
  const pasta: string | undefined = JSON.parse(fs.readFileSync(LOCAL, 'utf8')).pastaTemporaria;
  if (pasta) {
    fs.mkdirSync(pasta, {recursive: true});
    process.env.TEMP = pasta;
    process.env.TMP = pasta;
    process.env.TMPDIR = pasta;
    // Sobras de renders anteriores (mais de 6 h) saem da pasta, que é só do Remotion.
    const limite = Date.now() - 6 * 3600 * 1000;
    for (const nome of fs.readdirSync(pasta)) {
      if (!nome.startsWith('remotion-')) continue;
      const alvo = path.join(pasta, nome);
      try {
        if (fs.statSync(alvo).mtimeMs < limite) fs.rmSync(alvo, {recursive: true, force: true});
      } catch {
        // em uso por outro render: fica para a próxima
      }
    }
  }
}

Config.setCodec('h264');
Config.setVideoImageFormat('jpeg');
Config.setPixelFormat('yuv420p');
Config.setOverwriteOutput(true);
// Tudo que está em projetos/ pode ser usado com staticFile('<NNN. slug>/...').
Config.setPublicDir('projetos');
// O cache persistente do webpack falha com EPERM em algumas instalações do Windows.
Config.setCachingEnabled(false);
