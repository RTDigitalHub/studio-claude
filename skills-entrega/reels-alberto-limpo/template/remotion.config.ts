import {Config} from '@remotion/cli/config';

// Só a pasta public/ deste projeto entra no bundle (master, voz, clipes do painel, fontes).
Config.setPublicDir('public');
Config.setVideoImageFormat('jpeg');
Config.setConcurrency(null);
// O master longo demora para buscar quadros em máquinas lentas.
Config.setDelayRenderTimeoutInMilliseconds(120000);
