import React from 'react';
import {DURACAO, w} from './base';
import {COMPETENCIAS, ChipsTopo, Chip, Circulo4, FaixaPilares} from './aula';
import {AreaMembros, Aulas, Pensamentos, Pilares} from './especiais';
import {Caixa, Perfis, Seta} from './novas';
import {BotaoCTA, Brilho, CaboDeGuerra, Coluna, Fila, Ic, Logo, Medidor, Numero, Ondas, Palco, PontoLuz, Texto, Titulo, Tracejado, frase} from './pecas';
import {Destaque} from './tema';
import {e, type CenaDef} from './linha';

// Área das telas cheias e da dividida abaixo da faixa dos pilares (o fio condutor das competências).
const Abaixo: React.FC<{top?: number; children: React.ReactNode}> = ({top = 110, children}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top, bottom: 0}}>{children}</div>
);

// Timeline do plano.md, blocos 6 (fim) a 14.
// (64d/64e) o que ele precisa → o que falar depois; a 64e repete em tela cheia para cobrir o rosto antes da voz regravada
const PrecisaFalar: React.FC<{de: number; ate: number; continua?: boolean}> = ({de, ate, continua}) => (
  // continua: a 64e mantém tudo no mesmo lugar, sem entrar de novo, enquanto o painel desce sobre a câmera
  <Palco area="dividida" de={continua ? undefined : de} ate={ate}>
    <FaixaPilares atual={4} em={continua ? de - 5 : de + 0.5} />
    <Abaixo top={100}>
      <Fila gap={40} style={{height: '100%', alignItems: 'center'}}>
        <Ic nome="alvo" em={w('realmente precisa', 596.4)} tamanho={140} estado="aceso" rotulo="o que ele precisa" tamRotulo={32} />
        <Seta em={w('decidir', 599.8)} largura={110} />
        <Ic nome="balao" em={w('falar depois', 601.0)} tamanho={140} estado="aceso" rotulo="o que falar depois" tamRotulo={32} />
      </Fila>
    </Abaixo>
  </Palco>
);

export const CENAS_2: CenaDef[] = [
  {
    de: e(391.9), // (45) os 4 pilares voltam; o 1º acende
    ate: e(397.9),
    lay: 'C',
    tema: 'azul',
    el: (de, ate) => {
      const ini = w('quatro competências', 393.2);
      return (
        <Palco area="cheia" de={de} ate={ate}>
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, scale: '0.8', transformOrigin: '50% 100%'}}>
            <Pilares
              atual={[w('inteligência emocional', 397.9) - 0.1]}
              pilares={COMPETENCIAS.map((c, i) => ({ic: c.ic, titulo: c.curto, sub: '', em: ini + i * 0.25}))}
            />
          </div>
        </Palco>
      );
    },
  },

  // ---------- 7. Inteligência emocional ----------
  {
    de: e(397.9), // (46) a maleta com as ferramentas
    ate: e(406.6),
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <FaixaPilares atual={1} em={de + 0.5} />
        <Abaixo top={100}>
          <Fila gap={40} style={{height: '100%', alignItems: 'center'}}>
            <Ic nome="maleta" em={de + 0.5} tamanho={130} />
            <Ic nome="pergunta" em={w('pergunta certa', 400.6)} tamanho={96} selo="ok" emSelo={w('pergunta certa', 400.6) + 0.3} rotulo="pergunta" tamRotulo={30} />
            <Ic nome="megafone" em={w('técnicas', 401.9)} tamanho={96} selo="ok" emSelo={w('técnicas', 401.9) + 0.3} rotulo="técnicas" tamRotulo={30} />
            <Ic nome="roteiro" em={w('conduzir', 405.4)} tamanho={96} selo="ok" emSelo={w('conduzir', 405.4) + 0.3} rotulo="conduzir" tamRotulo={30} />
          </Fila>
        </Abaixo>
      </Palco>
    ),
  },
  {
    de: e(406.6), // (47) a pressão sobe ao vermelho
    ate: e(414.9),
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <FaixaPilares atual={1} em={de + 0.5} />
        <Abaixo top={140}>
          <Coluna gap={50}>
            <Medidor em={w('gestão da pressão', 408.4)} para={0.95} dur={2} rotulo="pressão" tamanho={560} />
            <Fila gap={40}>
              <Ic nome="pergunta" em={w('difícil', 411.8)} tamanho={96} estado="apagado" />
              <Ic nome="megafone" em={w('difícil', 411.8) + 0.15} tamanho={96} estado="apagado" />
              <Ic nome="roteiro" em={w('difícil', 411.8) + 0.3} tamanho={96} estado="apagado" />
            </Fila>
            <Texto em={w('difícil', 411.8)} tamanho={50}>
              fica muito mais <Destaque>difícil</Destaque>
            </Texto>
          </Coluna>
        </Abaixo>
      </Palco>
    ),
  },
  {
    de: e(414.9), // (48) o dia tumultuado
    ate: e(425.0),
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Fila gap={22} style={{height: '100%', alignItems: 'center'}}>
          <Ic nome="predio" em={w('três consultórios', 417.4)} tamanho={96} selo="x" emSelo={w('nenhum médico', 419.2)} />
          <Ic nome="predio" em={w('três consultórios', 417.4) + 0.15} tamanho={96} selo="x" emSelo={w('nenhum médico', 419.2) + 0.15} />
          <Ic nome="predio" em={w('três consultórios', 417.4) + 0.3} tamanho={96} selo="x" emSelo={w('nenhum médico', 419.2) + 0.3} />
          <Ic nome="cifrao" em={w('cobrança', 421.5)} tamanho={110} estado="aceso" rotulo="cobrança" tamRotulo={30} />
          <Seta em={w('entra no consultório', 423.8)} largura={70} />
          <Ic nome="porta" em={w('entra no consultório', 423.8)} tamanho={110} rotulo="entra" tamRotulo={30} />
        </Fila>
      </Palco>
    ),
  },
  {
    de: e(425.0), // (49) o médico fala, ele pensa na cota
    ate: e(435.3),
    lay: 'C',
    tema: 'azul',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <FaixaPilares atual={1} em={de + 0.5} />
        <Abaixo top={130}>
          <div style={{display: 'flex', justifyContent: 'center'}}>
            <Pensamentos
              em={w('o médico está falando', 425.0)}
              baloes={[
                {ic: 'cifrao', rotulo: 'a cota', em: w('cota', 427.5)},
                {ic: 'celular', rotulo: 'próximo contato', em: w('próximo contato', 428.3)},
                {ic: 'roteiro', rotulo: 'o que apresentar', em: w('apresentar', 430.6)},
                {ic: 'x', rotulo: 'não pode errar', em: w('não pode dar errado', 432.0)},
              ]}
            />
          </div>
        </Abaixo>
      </Palco>
    ),
  },
  {
    de: e(435.3), // (50) acelera · fala mais · escuta menos
    ate: e(444.5),
    lay: 'A+',
    el: (de, ate) => (
      <ChipsTopo ate={ate}>
        <Chip em={w('acelera', 436.9)} ic="relogio" texto="acelera" tamanho={32} />
        <Chip em={w('fala mais', 437.7)} ic="balao" texto="fala mais" tamanho={32} />
        <Chip em={w('escuta menos', 438.4)} ic="orelha" texto="escuta menos" apagado tamanho={32} />
      </ChipsTopo>
    ),
  },
  {
    de: e(444.5), // (51) inteligência emocional: o medidor volta ao amarelo
    ate: e(456.5),
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <FaixaPilares atual={1} em={de + 0.5} />
        <Abaixo top={100}>
          <Fila gap={60} style={{height: '100%', alignItems: 'center'}}>
            <Ic nome="cabeca" em={w('inteligência emocional', 447.7)} tamanho={140} estado="aceso" rotulo="inteligência emocional" tamRotulo={30} />
            <Medidor em={w('pressão determine', 449.7)} de={0.95} para={0.45} dur={1.6} rotulo="pressão sob controle" tamanho={230} />
            <Ic nome="grafico" em={w('resultado', 455.8)} tamanho={120} estado="aceso" rotulo="seu resultado" tamRotulo={30} />
          </Fila>
        </Abaixo>
      </Palco>
    ),
  },

  // ---------- 8. Comunicação eficaz ----------
  {
    de: e(456.5), // (52) convencer × influenciar
    ate: e(465.6),
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <FaixaPilares atual={2} em={de + 0.5} />
        <Abaixo top={150}>
          <Coluna gap={60}>
            <Texto em={w('comunicação eficaz', 456.5)} tamanho={84}>
              comunicação <Destaque>eficaz</Destaque>
            </Texto>
            <Fila gap={70} style={{alignItems: 'center'}}>
              <Texto em={w('convencer', 459.1)} tamanho={64} cor="apagado">
                convencer
              </Texto>
              <Texto em={w('e influenciar', 459.9)} tamanho={44} cor="suave">
                ×
              </Texto>
              <Texto em={w('influenciar', 460.3)} tamanho={64}>
                <Destaque>influenciar</Destaque>
              </Texto>
            </Fila>
            <Fila gap={30} style={{alignItems: 'center'}}>
              <Ic nome="propagandista" em={w('apresenta', 462.7)} tamanho={130} />
              <Ic nome="balao" em={w('argumentos', 463.2)} tamanho={80} estado="apagado" />
              <Ic nome="balao" em={w('argumentos', 463.2) + 0.2} tamanho={80} estado="apagado" />
              <Ic nome="medico" em={w('aceite', 465.0)} tamanho={130} />
            </Fila>
          </Coluna>
        </Abaixo>
      </Palco>
    ),
  },
  {
    de: e(465.6), // (53) cabo de guerra: você perde
    ate: e(473.4),
    lay: 'C',
    tema: 'azul',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna gap={60}>
          <CaboDeGuerra em={w('cabo de guerra', 466.1)} vence={w('um ganha', 467.0)} cai={w('sempre perde', 470.8)} />
          <Texto em={w('nesse caso', 472.6)} tamanho={70}>
            quem perde: <Destaque>você</Destaque>
          </Texto>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: e(473.4), // (54) influenciar: a ponte entre os dois
    ate: 480.85, // a tela cheia seguinte cobre o rosto antes da voz regravada (481,8)
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <FaixaPilares atual={2} em={de + 0.5} />
        <Abaixo top={100}>
          <Fila gap={20} style={{height: '100%', alignItems: 'center'}}>
            <Ic nome="propagandista" em={w('influencia', 474.5)} tamanho={130} estado="aceso" rotulo="você" tamRotulo={30} />
            <Ponte em={w('outro lado', 476.7)} />
            <Ic nome="medico" em={w('quem está', 475.9)} tamanho={130} rotulo="quem está do outro lado" tamRotulo={30} />
            <Ic nome="peca" em={w('faça sentido', 479.7)} tamanho={100} estado="aceso" rotulo="faz sentido" tamRotulo={30} />
          </Fila>
        </Abaixo>
      </Palco>
    ),
  },
  {
    de: 480.85, // (55) não é simplesmente falar bem → perceber como o médico responde · verbal e não verbal (tela cheia: voz regravada)
    ate: e(489.4),
    lay: 'C',
    tema: 'azul',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <FaixaPilares atual={2} em={de + 0.5} />
        <Coluna gap={56}>
          <Texto em={w('não é simplesmente', 483.3)} tamanho={58} cor="suave">
            comunicação eficaz não é
          </Texto>
          <Fila gap={30} style={{alignItems: 'center'}}>
            <Ic nome="megafone" em={w('falar bem', 483.9)} tamanho={150} apaga={w('falar bem', 483.9) + 0.6} selo="x" emSelo={w('falar bem', 483.9) + 0.6} rotulo="simplesmente falar bem" tamRotulo={36} />
            <Seta em={w('perceber', 485.0)} largura={120} />
            <Ic nome="medico" em={w('perceber', 485.0)} tamanho={170} estado="aceso" rotulo="perceber como o médico responde" tamRotulo={36} style={{width: 400}} />
          </Fila>
          <Fila gap={24} style={{alignItems: 'center'}}>
            <Chip em={w('verbal', 487.9)} ic="balao" texto="verbal" selo="ok" tamanho={44} />
            <Chip em={w('não verbal', 488.3)} ic="mao" texto="não verbal" selo="ok" tamanho={44} />
          </Fila>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: e(489.4), // (56) perfis comportamentais: ele se ajusta
    ate: e(499.8),
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <FaixaPilares atual={2} em={de + 0.5} />
        <Abaixo top={160}>
          <Coluna gap={70}>
            <Texto em={w('perfis', 491.5)} tamanho={70}>
              perfis <Destaque>comportamentais</Destaque>
            </Texto>
            <div style={{height: 260, width: '100%'}}>
              <Perfis em={w('perfis', 491.5)} emAdapta={w('gerar valor', 494.8)} />
            </div>
            <Texto em={w('gostaria', 497.8)} tamanho={48} cor="suave">
              como ele gostaria de ser tratado
            </Texto>
          </Coluna>
        </Abaixo>
      </Palco>
    ),
  },

  // ---------- 9. Perguntas intencionais e estratégicas ----------
  {
    de: e(499.8), // (57) falar × descobrir
    ate: e(508.5),
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <FaixaPilares atual={3} em={de + 0.5} />
        <Abaixo top={100}>
          <Fila gap={50} style={{height: '100%', alignItems: 'center'}}>
            <Ic nome="megafone" em={w('precisa falar', 504.5)} tamanho={130} apaga={w('descobrir', 508.1) - 0.4} rotulo="o que falar" tamRotulo={34} />
            <Seta em={w('começa a pensar', 505.8)} largura={100} />
            <Ic nome="lupa" em={w('descobrir', 508.1)} tamanho={140} estado="aceso" rotulo="o que descobrir" tamRotulo={34} />
          </Fila>
        </Abaixo>
      </Palco>
    ),
  },
  {
    de: e(508.5), // (58) a pergunta leva à informação; a ruim não ajuda
    ate: e(517.8),
    lay: 'C',
    tema: 'azul',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <FaixaPilares atual={3} em={de + 0.5} />
        <Abaixo top={170}>
          <Coluna gap={70}>
            <Fila gap={30} style={{alignItems: 'center'}}>
              <Ic nome="pergunta" em={w('construir', 510.2)} tamanho={170} estado="aceso" rotulo="boa pergunta" tamRotulo={40} />
              <Seta em={w('levar', 512.0)} largura={150} />
              <Ic nome="alvo" em={w('informação', 513.1)} tamanho={170} estado="aceso" rotulo="a informação" tamRotulo={40} />
            </Fila>
            <Fila gap={30} style={{alignItems: 'center'}}>
              <Ic nome="pergunta" em={w('pergunta ruim', 514.2)} tamanho={150} estado="apagado" rotulo="pergunta ruim" tamRotulo={40} />
              <Seta em={w('resposta', 515.8)} largura={150} />
              <Ic nome="balao" em={w('resposta', 515.8)} tamanho={150} estado="apagado" selo="x" emSelo={w('em nada', 517.2)} rotulo="não ajuda" tamRotulo={40} />
            </Fila>
          </Coluna>
        </Abaixo>
      </Palco>
    ),
  },
  {
    de: e(517.8), // (59) a boa pergunta faz o médico revelar
    ate: e(529.7),
    lay: 'A+',
    el: (de, ate) => (
      <ChipsTopo ate={w('próxima propaganda', 527.2) + 0.8}>
        <Chip em={w('revelar', 519.9)} ic="lampada" texto="o médico revela" />
      </ChipsTopo>
    ),
  },
  {
    de: e(529.7), // (60) os 3 pilares de uma pergunta estratégica
    ate: e(539.1),
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => {
      const p1 = w('contextualização', 535.2);
      return (
        <Palco area="cheia" tema="branco" de={de} ate={ate}>
          <FaixaPilares atual={3} em={de + 0.5} />
          <Abaixo top={130}>
            <Pilares
              atual={[p1]}
              pilares={[
                {ic: 'pino', titulo: 'contextualização', sub: 'prática clínica · rotina · visita anterior', em: w('três pilares', 533.1)},
                {ic: 'pessoa', titulo: 'foco no paciente', sub: '', em: w('três pilares', 533.1) + 0.3},
                {ic: 'alvo', titulo: 'especificidade', sub: '', em: w('três pilares', 533.1) + 0.6},
              ]}
            />
          </Abaixo>
        </Palco>
      );
    },
  },
  {
    de: e(539.1), // (61) o contexto: prática clínica · rotina · visita anterior
    ate: e(547.6),
    lay: 'A',
    el: (de, ate) => (
      <ChipsTopo area="tronco" ate={ate}>
        <Chip em={w('prática clínica', 538.2)} ic="medico" texto="prática clínica" tamanho={30} />
        <Chip em={w('rotina', 539.8)} ic="calendario" texto="rotina" tamanho={30} />
        <Chip em={w('visita anterior', 542.5)} ic="porta" texto="visita anterior" tamanho={30} />
      </ChipsTopo>
    ),
  },
  {
    de: e(547.6), // (62) focada no paciente, não no produto
    ate: e(557.7),
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <FaixaPilares atual={3} em={de + 0.5} />
        <Abaixo top={100}>
          <Fila gap={46} style={{height: '100%', alignItems: 'center'}}>
            <Ic nome="amostra" em={w('seu produto', 550.4)} tamanho={100} estado="apagado" rotulo="produto" tamRotulo={30} />
            <Ic nome="pessoa" em={w('paciente', 549.3)} tamanho={150} estado="aceso" rotulo="o paciente" tamRotulo={34} />
            <Ic nome="medalha" em={w('marca', 551.7)} tamanho={100} estado="apagado" rotulo="marca" tamRotulo={30} />
            <Ic nome="subir" em={w('ganhos', 553.6)} tamanho={120} estado="aceso" rotulo="os ganhos dele" tamRotulo={30} />
          </Fila>
        </Abaixo>
      </Palco>
    ),
  },
  {
    de: e(557.7), // (63) especificidade: uma pergunta nítida no meio das genéricas
    ate: e(570.2),
    lay: 'C',
    tema: 'azul',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <FaixaPilares atual={3} em={de + 0.5} />
        <Abaixo top={150}>
          <Coluna gap={56}>
            <Texto em={w('especificidade', 558.8)} tamanho={84} cor="destaque">
              especificidade
            </Texto>
            <Fila gap={40} style={{alignItems: 'center'}}>
              <div style={{filter: 'blur(3px)'}}>
                <Ic nome="pergunta" em={w('genéricas', 560.8)} tamanho={100} estado="apagado" />
              </div>
              <div style={{filter: 'blur(3px)'}}>
                <Ic nome="pergunta" em={w('genéricas', 560.8) + 0.15} tamanho={100} estado="apagado" />
              </div>
              <Ic nome="pergunta" em={w('necessidade', 562.1)} tamanho={150} estado="aceso" />
              <Seta em={w('oportunidade real', 563.3)} largura={100} />
              <Ic nome="alvo" em={w('real', 564.1)} tamanho={150} estado="aceso" rotulo="necessidade real" tamRotulo={34} />
            </Fila>
            <Fila gap={60}>
              <Ic nome="medico" em={w('prática clínica', 567.0)} tamanho={110} estado="aceso" rotulo="a prática clínica dele" tamRotulo={32} />
              <Ic nome="amostra" em={w('seu produto', 569.5)} tamanho={110} estado="aceso" rotulo="o seu produto" tamRotulo={32} />
            </Fila>
          </Coluna>
        </Abaixo>
      </Palco>
    ),
  },

  // ---------- 10. Escuta ativa ----------
  {
    de: e(570.2), // (64a) escuta ativa; a melhor pergunta não serve sem ouvir
    ate: e(577.2),
    lay: 'A+',
    el: (de, ate) => (
      <ChipsTopo ate={ate}>
        <Chip em={w('escuta ativa', 571.06)} ic="orelha" texto="escuta ativa" />
        <Chip em={w('não serve', 576.4)} ic="pergunta" texto="sem ouvir, não serve" apagado tamanho={30} />
      </ChipsTopo>
    ),
  },
  {
    de: e(577.2), // (64b) ele já pensa no próximo argumento
    ate: e(587.3),
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <FaixaPilares atual={4} em={de + 0.5} />
        <Abaixo top={100}>
          <Fila gap={40} style={{height: '100%', alignItems: 'center'}}>
            <Ic nome="medico" em={w('conversando', 578.3)} tamanho={130} rotulo="o médico fala" tamRotulo={30} />
            <Ic nome="balao" em={w('próximo argumento', 582.2)} tamanho={110} estado="aceso" rotulo="próximo argumento" tamRotulo={30} />
            <Ic nome="propagandista" em={w('conversando', 578.3) + 0.2} tamanho={130} estado="apagado" />
            <Ic nome="ampulheta" em={w('esperando', 585.5)} tamanho={100} estado="aceso" rotulo="esperando a vez" tamRotulo={30} />
          </Fila>
        </Abaixo>
      </Palco>
    ),
  },
  {
    de: e(587.3), // (64c) escutar de verdade: os detalhes acendem
    ate: e(595.2),
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <FaixaPilares atual={4} em={de + 0.5} />
        <Abaixo top={170}>
          <Coluna gap={60}>
            <Texto em={w('escutar de verdade', 587.3)} tamanho={78}>
              escutar <Destaque>de verdade</Destaque>
            </Texto>
            <Ondas em={w('prestar atenção', 588.6)} modo="escuta" ate={ate} />
            <Fila gap={60}>
              <PontoLuz em={w('detalhes', 592.2)} />
              <PontoLuz em={w('informação', 592.8)} />
              <PontoLuz em={w('aparecem', 593.6)} />
            </Fila>
            <Texto em={w('detalhes', 592.2)} tamanho={46} cor="suave">
              os detalhes da conversa
            </Texto>
          </Coluna>
        </Abaixo>
      </Palco>
    ),
  },
  {
    de: e(595.2), // (64d) o que ele precisa → o que falar depois
    ate: e(599.7),
    lay: 'B',
    el: (de, ate) => <PrecisaFalar de={de} ate={ate} />,
  },
  {
    de: e(599.7), // (64e) a mesma ideia em tela cheia: cobre o rosto antes da voz regravada (601,9)
    ate: e(601.9),
    lay: 'C',
    tema: 'azul',
    el: (de, ate) => <PrecisaFalar de={de} ate={ate} continua />,
  },

  // ---------- 11. Conexão ----------
  {
    de: e(601.9), // (65) as 4 se conectam num círculo de luz
    ate: e(615.7), // depois do fim da voz regravada (615,65)
    lay: 'C',
    tema: 'azul',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna>
          <Circulo4
            em={w('se conectar', 604.6)}
            acende={[w('estar presente', 607.0), w('ajustar', 610.0), w('realmente importa', 614.6), w('saber escutar', 616.7)]}
            fecha={w('você descobriu', 620.0)}
          />
        </Coluna>
      </Palco>
    ),
  },
  {
    de: e(615.7), // (66) o 4º fecha o círculo (dividida, círculo menor)
    ate: e(620.9),
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Coluna>
          <div style={{scale: '0.42', height: 320, display: 'flex', alignItems: 'center'}}>
            <Circulo4
              em={de}
              acende={[de - 5, de - 4, de - 1, w('saber escutar', 616.7)]}
              fecha={w('você descobriu', 620.0)}
            />
          </div>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: e(620.9), // (67) expositiva e monótona × consultiva e atraente
    ate: e(626.7),
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Coluna gap={70}>
          <Texto em={w('expositiva', 622.6)} tamanho={70} cor="apagado">
            expositiva e monótona
          </Texto>
          <Texto em={w('de uma', 624.0)} tamanho={50} cor="suave">
            ×
          </Texto>
          <Texto em={w('consultiva', 624.8)} tamanho={86}>
            consultiva e <Destaque>atraente</Destaque>
          </Texto>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: e(626.7), // (68) nada disso é mais produto, script ou treinamento técnico (tela cheia: voz regravada em 633,4)
    ate: e(638.3),
    lay: 'C',
    tema: 'azul',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna gap={50}>
          <Texto em={w('nenhuma', 627.6)} tamanho={60}>
            Nenhuma depende de:
          </Texto>
          <Fila gap={50}>
            <Ic nome="amostra" em={w('produto', 630.6)} tamanho={160} apaga={w('produto', 630.6) + 0.6} selo="x" emSelo={w('produto', 630.6) + 0.6} rotulo="mais produto" tamRotulo={36} />
            <Ic nome="roteiro" em={w('script', 633.0)} tamanho={160} apaga={w('script', 633.0) + 0.6} selo="x" emSelo={w('script', 633.0) + 0.6} rotulo="mais script" tamRotulo={36} />
            <Ic nome="livro" em={w('treinamento técnico', 637.2)} tamanho={160} apaga={w('técnico', 637.7) + 0.3} selo="x" emSelo={w('técnico', 637.7) + 0.3} rotulo="treinamento técnico" tamRotulo={36} />
          </Fila>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: e(638.3), // (69) falando direto; "praticar"
    ate: e(650.0),
    lay: 'A',
    el: (de, ate) => (
      <ChipsTopo area="tronco" ate={ate}>
        <Chip em={w('precisa mudar', 642.4)} ic="lampada" texto="entender" tamanho={32} />
        <Chip em={w('praticar', 644.6)} ic="lapis" texto="praticar" selo="ok" tamanho={32} />
      </ChipsTopo>
    ),
  },

  // ---------- 12. Produto ----------
  {
    de: e(650.0), // (70) a grande questão (o texto é a fala)
    ate: e(654.0),
    lay: 'C',
    tema: 'azul',
    semLegenda: true,
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna gap={50}>
          <Texto em={w('aqui tem', 650.0)} tamanho={54} cor="suave">
            Aqui tem uma grande questão:
          </Texto>
          <div style={{position: 'relative', width: '100%'}}>
            <Brilho em={w('como desenvolver', 651.6)} tamanho={900} />
            <Titulo
              tamanho={104}
              destaque={['competências?']}
              partes={frase('Como desenvolver essas competências?', [w('como desenvolver', 651.6), w('desenvolver', 651.9), w('essas competências', 652.7), w('competências', 653.1)])}
            />
          </div>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: e(654.0), // (71) entender é só o primeiro passo
    ate: e(666.0),
    lay: 'A+',
    el: (de, ate) => (
      <ChipsTopo area="tronco" ate={w('a pergunta é', 662.1)}>
        <Chip em={w('primeiro passo', 661.2)} ic="subir" texto="o primeiro passo" />
      </ChipsTopo>
    ),
  },
  {
    de: e(666.0), // (72) logo do Meeting
    ate: e(670.9),
    lay: 'C',
    tema: 'azul',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna>
          <div style={{position: 'relative'}}>
            <Brilho em={w('Meeting', 669.1)} tamanho={1000} />
            <Logo em={w('Meeting', 669.1)} largura={900} />
          </div>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: e(670.9), // (73) certificação · 4 horas · 4 aulas · 4 competências
    ate: e(682.9),
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Coluna gap={50}>
          <Ic nome="certificado" em={w('certificação', 672.5)} tamanho={170} estado="aceso" rotulo="certificação" tamRotulo={46} />
          <Fila gap={50}>
            <Numero em={w('quatro horas', 673.4)} para={4} rotulo="horas" tamanho={170} />
            <Numero em={w('quatro aulas', 674.8)} para={4} rotulo="aulas" tamanho={170} />
          </Fila>
          <Fila gap={34}>
            {COMPETENCIAS.map((c, i) => (
              <Ic key={i} nome={c.ic} em={w('cada uma', 677.0) + i * 0.2} tamanho={90} acende={w('aplicar', 679.7)} />
            ))}
          </Fila>
        </Coluna>
      </Palco>
    ),
  },
  {de: e(682.9), ate: e(685.1), lay: 'A'}, // (74) "vou te mostrar agora"
  {
    de: e(685.1), // (75) carrossel das 4 aulas, aula 1
    ate: e(693.8),
    lay: 'C',
    tema: 'azul',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna gap={70}>
          <Texto em={w('quatro aulas', 686.3)} tamanho={80}>
            <Destaque>4 aulas</Destaque>
          </Texto>
          <Aulas em={w('quatro aulas', 686.3)} aulas={AULAS(w('aula 1', 691.2), 1e9, 1e9, 1e9)} />
        </Coluna>
      </Palco>
    ),
  },
  {
    de: e(693.8), // (76) aulas 2, 3 e 4
    ate: e(701.5),
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Coluna>
          <div style={{scale: '0.92'}}>
            <Aulas em={de} aulas={AULAS(de - 3, w('aula 2', 694.0), w('aula 3', 696.5), w('aula 4', 699.4))} />
          </div>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: e(701.5), // (77) 4 horas, no seu ritmo
    ate: e(710.2),
    lay: 'A+',
    el: (de, ate) => (
      <ChipsTopo ate={ate}>
        <Chip em={w('quatro horas', 702.5)} ic="relogio" texto="4 horas" />
        <Chip em={w('ritmo', 704.8)} ic="play" texto="no seu ritmo" />
      </ChipsTopo>
    ),
  },

  // ---------- 13. Área de membros e materiais ----------
  {
    de: e(710.2), // (78) a área de membros, aula por aula, até o certificado
    ate: e(724.1),
    lay: 'C',
    tema: 'azul',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate} style={{top: 200, height: 1000}}>
        <Coluna>
          <AreaMembros
            em={w('aqui dentro', 710.2)}
            aulas={[
              {titulo: 'Inteligência emocional', ic: 'cabeca', em: w('primeira', 714.2)},
              {titulo: 'Comunicação eficaz', ic: 'balao', em: w('segunda', 715.4)},
              {titulo: 'Perguntas intencionais', ic: 'pergunta', em: w('terceira', 716.0)},
              {titulo: 'Escuta ativa', ic: 'orelha', em: w('quarta', 717.5)},
            ]}
            emBotao={w('clica', 720.9)}
            emClique={w('aqui', 721.2) + 0.2}
          />
        </Coluna>
      </Palco>
    ),
  },
  {
    de: e(724.1), // (79) a caixa abre e solta os 4 exercícios
    ate: e(732.3),
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Fila gap={18} style={{height: '100%', alignItems: 'center'}}>
          <Ic nome="presente" em={w('além disso', 724.8)} tamanho={140} estado="aceso" rotulo="além disso" tamRotulo={28} style={{width: 170}} />
          <Seta em={w('exercícios', 726.9)} largura={70} />
          {[1, 2, 3, 4].map((n, i) => (
            <Ic key={n} nome="lapis" em={w('exercícios', 726.9) + i * 0.25} tamanho={96} estado="aceso" rotulo={`exercício ${n}`} tamRotulo={28} style={{width: 150}} />
          ))}
        </Fila>
      </Palco>
    ),
  },
  {
    de: e(732.3), // (80) pilha de entregáveis: guias; inseguro → seguro
    ate: e(738.3),
    lay: 'C',
    tema: 'azul',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna gap={60}>
          <Fila gap={40}>
            <Ic nome="certificado" em={de + 0.5} tamanho={120} estado="aceso" rotulo="certificado" tamRotulo={32} />
            <Ic nome="lapis" em={de + 0.65} tamanho={120} estado="aceso" rotulo="4 exercícios" tamRotulo={32} />
            <Ic nome="livro" em={w('guia completo', 732.6)} tamanho={120} estado="aceso" rotulo="guia da propaganda consultiva" tamRotulo={32} />
            <Ic nome="pergunta" em={w('guia de perguntas', 735.0)} tamanho={120} estado="aceso" rotulo="guia de perguntas" tamRotulo={32} />
          </Fila>
          <Fila gap={30} style={{alignItems: 'center'}}>
            <Ic nome="cadeado" em={w('evitar', 736.7)} tamanho={130} estado="apagado" rotulo="inseguro" tamRotulo={36} />
            <Seta em={w('inseguro', 737.8)} largura={110} />
            <Ic nome="escudo" em={w('inseguro', 737.8)} tamanho={150} estado="aceso" selo="ok" emSelo={w('inseguro', 737.8) + 0.3} rotulo="seguro" tamRotulo={36} />
          </Fila>
        </Coluna>
      </Palco>
    ),
  },

  // ---------- 14. CTA ----------
  {
    de: e(738.3), // (81) o convite; logo pequena no topo
    ate: e(748.0),
    lay: 'A+',
    el: (de, ate) => (
      <Palco area="topo" ate={ate}>
        <Fila style={{alignItems: 'center', height: '100%'}}>
          <Caixa em={w('convidar', 746.0)} style={{padding: '4px 26px'}}>
            <Logo em={w('convidar', 746.0)} largura={440} />
          </Caixa>
        </Fila>
      </Palco>
    ),
  },
  {
    de: e(748.0), // (82) botão padrão da marca até o fim
    ate: DURACAO,
    lay: 'A',
    el: () => (
      <>
        <Palco area="topo">
          <Fila style={{alignItems: 'center', height: '100%'}}>
            <Caixa em={w('clique', 748.0)} style={{padding: '4px 26px'}}>
              <Logo em={w('clique', 748.0)} largura={440} />
            </Caixa>
          </Fila>
        </Palco>
        <Palco area="tronco" style={{top: 1235, height: 180}}>
          <BotaoCTA em={w('clique', 748.0)} texto="Quero conhecer o Meeting" />
        </Palco>
      </>
    ),
  },
];

const AULAS = (a1: number, a2: number, a3: number, a4: number) => [
  {titulo: 'inteligência emocional', ic: 'cabeca' as const, em: a1},
  {titulo: 'comunicação eficaz', ic: 'balao' as const, em: a2},
  {titulo: 'perguntas intencionais', ic: 'pergunta' as const, em: a3},
  {titulo: 'escuta ativa', ic: 'orelha' as const, em: a4},
];

// Ponte tracejada entre o propagandista e o médico (#54).
const Ponte: React.FC<{em: number}> = ({em}) => (
  <svg width={140} height={40} style={{marginBottom: 60}}>
    <PonteLinha em={em} />
  </svg>
);

const PonteLinha: React.FC<{em: number}> = ({em}) => <Tracejado x1={6} y1={20} x2={134} y2={20} em={em} dur={0.6} cor="#f7b612" largura={6} />;

