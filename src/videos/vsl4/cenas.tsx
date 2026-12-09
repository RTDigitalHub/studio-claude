import React from 'react';
import {FONTE, w} from './base';
import type {Layout} from './camera';
import {Chip, Coracao, LinhaConvite, LogoAnimada, Portas, Recrutador, Respiracao, Trilha7} from './entrevista';
import {LinhaIcones, Passos} from './especiais';
import {Caixa, Seta} from './novas';
import {Contagem, FotosEuber, Potenciais, Riscado, SetaVira} from './novas4';
import {BotaoCTA, Bonecos, Brilho, Coluna, Corte, Fila, Ic, Logo, Numero, Palco, Pilula, Relogio, Sequencia, Texto, Titulo, frase, it} from './pecas';
import {Destaque} from './tema';

export type CenaDef = {
  de: number;
  ate: number;
  lay: Layout;
  tema?: 'preto' | 'branco'; // só para tela cheia (C); na Nova lead, "preto" é o azul do Meeting
  semLegenda?: boolean; // quando o próprio texto da cena já é a fala
  el?: (de: number, ate: number) => React.ReactNode;
};

// Trilha dos 7 passos no alto da tela dividida (palco 215–535) ou da tela cheia.
const TrilhaTopo: React.FC<{atual: number; em: number}> = ({atual, em}) => (
  <div style={{display: 'flex', justifyContent: 'center', width: '100%'}}>
    <Trilha7 atual={atual} em={em} largura={720} tamanho={50} />
  </div>
);

// Os 7 passos são o mesmo áudio do master da VSL3 (92,2–172,4 s de lá): as cenas de lá entram com os
// mesmos gatilhos, deslocados por P (plano.md, bloco 6).
const P = 71.4667;

// Timeline do plano.md (# entre parênteses), em segundos do master A. A versão B é o mesmo vídeo a partir
// de 24,533 s. Os limites das cenas caem, quando possível, nas emendas do corte; todo gatilho vem da
// palavra falada, via w('palavra', perto).
export const CENAS: CenaDef[] = [
  // ---------- Nova lead (só na versão A, paleta do Meeting) ----------
  {
    de: 0, // (1) só o rosto; "propaganda consultiva" no topo
    ate: 3.7333,
    lay: 'A+',
    el: (de, ate) => (
      <Palco area="topo" ate={ate}>
        <Fila style={{alignItems: 'center', height: '100%'}}>
          <Pilula texto="propaganda consultiva" ic="megafone" em={w('propaganda', 2.54)} tamanho={42} />
        </Fila>
      </Palco>
    ),
  },
  {
    de: 3.7333, // (2) o mercado mudou; 5 minutos
    ate: 8.78,
    lay: 'C',
    tema: 'preto',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna gap={60}>
          <Titulo tamanho={96} destaque={['IF']} partes={frase('O mercado da IF mudou.', [w('o', 3.76), w('mercado', 4.12), w('da', 4.5), w('if', 4.68), w('mudou', 4.92)])} />
          <Fila gap={70} style={{alignItems: 'center'}}>
            <SetaVira em={w('mercado', 4.12)} emVira={w('mudou', 4.92)} largura={420} />
            <Relogio em={w('5', 7.32)} dur={0.9} texto="5 min" tamanho={250} />
          </Fila>
          <Texto em={w('atenção', 8.42)} tamanho={50} cor="suave">
            da sua <Destaque>atenção</Destaque>
          </Texto>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 8.78, // (3) o propagandista que se destaca na multidão
    ate: 14.1,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Coluna gap={14}>
          <Bonecos em={w('propagandista', 11.44)} n={5} aceso={2} emAceso={w('competitivo', 12.32)} altura={210} />
          <Texto em={w('competitivo', 12.32)} tamanho={46}>
            mais <Destaque>competitivo</Destaque>
          </Texto>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 14.1, // (4) a promoção
    ate: 19.0,
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Coluna gap={50}>
          <Texto em={w('comemorar', 16.38)} tamanho={56} cor="suave">
            o próximo a comemorar
          </Texto>
          <div style={{position: 'relative'}}>
            <Brilho em={w('comemorar', 16.38)} tamanho={620} />
            <Ic nome="medalha" em={w('comemorar', 16.38)} tamanho={300} acende={w('promoção', 18.32)} />
          </div>
          <Texto em={w('promoção', 18.32)} tamanho={110}>
            a sua <Destaque>promoção</Destaque>
          </Texto>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 19.0, // (5) a próxima visita; logo do Meeting no topo
    ate: 24.5333,
    lay: 'A',
    el: (de, ate) => (
      <>
        <Palco area="topo" ate={ate}>
          <Fila style={{alignItems: 'center', height: '100%'}}>
            <Caixa em={w('visita', 21.28)} style={{padding: '4px 26px'}}>
              <Logo em={w('visita', 21.28)} largura={420} />
            </Caixa>
          </Fila>
        </Palco>
        <Palco area="tronco" ate={ate}>
          <Fila style={{alignItems: 'center', height: '100%'}}>
            <Caixa em={w('visita', 21.28)} style={{padding: '10px 30px 10px 16px'}}>
              <Ic nome="predio" em={w('visita', 21.28)} tamanho={80} acende={w('diferente', 23.8)} />
              <span
                style={{
                  fontFamily: FONTE,
                  fontSize: 40,
                  color: '#fff',
                  whiteSpace: 'nowrap',
                }}
              >
                a próxima visita
              </span>
            </Caixa>
          </Fila>
        </Palco>
      </>
    ),
  },

  // ---------- 1. Gancho (preto, branco e amarelo daqui até o fim; a versão B começa aqui) ----------
  {
    de: 24.5333, // (6) corte seco para o rosto; "travou"
    ate: 33.0667,
    lay: 'A+',
    el: (de, ate) => (
      <Palco area="topo" ate={ate}>
        <Fila style={{alignItems: 'center', height: '100%'}}>
          <Chip em={w('travou', 31.04)} ic="balao" texto="travou?" selo="x" acende={false} tamanho={40} />
        </Fila>
      </Palco>
    ),
  },
  {
    de: 33.0667, // (7) ainda não chamado → primeira tentativa → frio na barriga
    ate: 42.4667,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Fila gap={26} style={{height: '100%', alignItems: 'center'}}>
          <Ic nome="celular" em={w('ainda', 33.4)} tamanho={120} estado="apagado" rotulo="ainda não chamado" tamRotulo={34} />
          <Seta em={w('primeira', 35.52)} largura={70} />
          <Ic nome="porta" em={w('primeira', 35.52)} tamanho={120} rotulo="primeira tentativa" tamRotulo={34} />
          <Seta em={w('frio', 38.84)} largura={70} />
          <Coracao em={w('frio', 38.84)} tamanho={120} rotulo="frio na barriga" />
        </Fila>
      </Palco>
    ),
  },
  {
    de: 42.4667, // (8) chegar preparado
    ate: 49.8333,
    lay: 'A',
    el: (de, ate) => (
      <Palco area="tronco" ate={ate}>
        <Fila style={{alignItems: 'center', height: '100%'}}>
          <Chip em={w('preparado', 47.12)} ic="alvo" texto="chegar preparado" selo="ok" />
        </Fila>
      </Palco>
    ),
  },

  // ---------- 2. Apresentação ----------
  {
    de: 49.8333, // (9) as fotos do Euber e o nome
    ate: 55.28,
    lay: 'C',
    tema: 'preto',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <FotosEuber tempos={[w('euber', 50.52), w('desenvolvimento', 51.94)]} emNome={w('euber', 50.52)} />
      </Palco>
    ),
  },
  {
    de: 55.28, // (10) 16 anos
    ate: 57.6,
    lay: 'C',
    tema: 'preto',
    el: (de, ate) => (
      <Palco area="cheia" ate={ate}>
        <Coluna>
          <Numero em={w('16', 55.98)} para={16} dur={0.8} tamanho={240} rotulo="anos nesse mercado" />
        </Coluna>
      </Palco>
    ),
  },
  {de: 57.6, ate: 60.0333, lay: 'A+'}, // (11) respiro
  {
    de: 60.0333, // (12) profissionais com potencial que apagam na entrevista
    ate: 67.5,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Coluna>
          <Potenciais em={w('profissionais', 60.88)} emPorta={w('chegam', 62.84)} emApaga={w('conseguem', 64.52)} altura={210} />
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 67.5, // (13) o processo é injusto: 40 minutos
    ate: 79.5,
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Coluna gap={60}>
          <Titulo
            tamanho={84}
            destaque={['injusto.']}
            partes={frase('O processo de entrevista é injusto.', [w('o', 67.44), w('processo', 67.68), w('de', 68.02), w('entrevista', 68.2), w('é', 68.8), w('injusto', 69.18)])}
          />
          <Fila gap={60} style={{alignItems: 'center'}}>
            <Contagem em={w('40', 72.74)} minutos={40} dur={5.5} tamanho={300} rotulo="40 minutos" />
            <Coluna gap={40} style={{width: 'auto', height: 'auto'}}>
              <Ic nome="livro" em={w('resumir', 73.66)} tamanho={120} estado="aceso" rotulo="resumir a sua história" tamRotulo={38} />
              <Ic nome="alvo" em={w('identificar', 76.8)} tamanho={120} estado="aceso" rotulo="identificar o potencial" tamRotulo={38} />
            </Coluna>
          </Fila>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 79.5, // (14) não é experiência nem formação: é se destacar
    ate: 90.2,
    lay: 'A',
    el: (de, ate) => (
      <Palco area="topo" ate={ate}>
        <Fila gap={20} style={{alignItems: 'center', height: '100%'}}>
          <Riscado em={w('experiência', 81.64)} emRisco={w('profissional', 82.12) + 0.2} texto="experiência" tamanho={38} />
          <Riscado em={w('formação', 86.2)} emRisco={w('formação', 86.2) + 0.4} texto="formação" tamanho={38} />
          <Chip em={w('destacar', 88.4)} ic="medalha" texto="se destacar" tamanho={38} />
        </Fila>
      </Palco>
    ),
  },

  // ---------- 3. Identificação ----------
  {
    de: 90.2, // (15) vaga → candidatura → chamado; a oportunidade
    ate: 99.6333,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Fila gap={26} style={{height: '100%', alignItems: 'center'}}>
          <Ic nome="maleta" em={w('vaga', 92.66)} tamanho={120} acende={w('oportunidade', 97.4)} rotulo="a vaga" tamRotulo={36} />
          <Seta em={w('candidata', 93.98)} largura={80} />
          <Ic nome="perfil" em={w('candidata', 93.98)} tamanho={120} selo="ok" emSelo={w('candidata', 93.98) + 0.4} rotulo="candidatura" tamRotulo={36} />
          <Seta em={w('notícia', 95.2)} largura={80} />
          <Ic nome="celular" em={w('notícia', 95.2)} tamanho={120} acende={w('entrevista', 96.48)} rotulo="o chamado" tamRotulo={36} />
        </Fila>
      </Palco>
    ),
  },
  {
    de: 99.6333, // (16) recrutador
    ate: 105.6333,
    lay: 'C',
    tema: 'preto',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna>
          <Recrutador em={w('responder', 100.66)} perguntas={[w('perguntas', 101.14), w('recrutador', 101.62), w('nem', 102.38)]} emResposta={w('transmitir', 103.46)} />
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 105.6333, // (17) qualidades
    ate: 110.2333,
    lay: 'A',
    el: (de, ate) => (
      <Palco area="tronco" ate={ate}>
        <Fila gap={22} style={{alignItems: 'center', height: '100%'}}>
          <Chip em={w('qualidades', 107.16)} ic="medalha" texto="suas qualidades" selo="ok" />
          <Chip em={w('oferecer', 109.56)} ic="presente" texto="o que oferecer" selo="ok" />
        </Fila>
      </Palco>
    ),
  },
  {
    de: 110.2333, // (18) desconforto → nervoso → resposta desorganizada
    ate: 118.5333,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Fila gap={70} style={{height: '100%', alignItems: 'center'}}>
          <Ic nome="pergunta" em={w('pergunta', 110.96)} tamanho={130} rotulo="desconforto" tamRotulo={36} />
          <Coracao em={w('nervoso', 112.98)} tamanho={130} rotulo="nervoso" />
          <Ic nome="peca" em={w('organizar', 116.48)} tamanho={130} estado="apagado" selo="x" emSelo={w('raciocínio', 117.78)} rotulo="o raciocínio" tamRotulo={36} />
        </Fila>
      </Palco>
    ),
  },
  {de: 118.5333, ate: 121.2, lay: 'A+'}, // (19) "quando a entrevista acaba"
  {
    de: 121.2, // (19) "Eu sabia responder isso. Por que não falei?", no topo
    ate: 124.3667,
    lay: 'A+',
    semLegenda: true,
    el: (de, ate) => (
      <Palco area="topo" ate={ate} style={{top: 200, height: 150}}>
        <Fila style={{alignItems: 'center', height: '100%'}}>
          <Caixa em={w('eu', 121.28)} style={{padding: '12px 34px', flexDirection: 'column', gap: 2}}>
            <Titulo
              tamanho={40}
              partes={frase('Eu sabia responder isso.', [w('eu', 121.28), w('sabia', 121.64), w('responder', 122.08), w('isso', 122.56)])}
              style={{color: '#fff', width: 'auto'}}
            />
            <Titulo
              tamanho={62}
              destaque={['Por', 'que', 'não', 'falei?']}
              partes={frase('Por que não falei?', [w('por', 123.18), w('que', 123.44), w('não', 123.56), w('falei', 123.74)])}
              style={{color: '#fff', width: 'auto'}}
            />
          </Caixa>
        </Fila>
      </Palco>
    ),
  },

  // ---------- 4. Virada ----------
  {de: 124.3667, ate: 127.6, lay: 'A+'}, // (20) "O que a maioria das pessoas não percebe…"
  {
    de: 127.6, // (20) capacidade cortada; preparação surge
    ate: 133.1,
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <div style={{position: 'relative', width: '100%', height: '100%'}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 110}}>
            <Texto em={w('problema', 127.74)} tamanho={56} cor="suave">
              o problema quase nunca é
            </Texto>
          </div>
          <Corte emA={w('capacidade', 129.9)} emCorte={w('é', 130.78)} emB={w('preparação', 131.8)} a="CAPACIDADE" b="PREPARAÇÃO" tamA={124} tamB={150} />
        </div>
      </Palco>
    ),
  },
  {
    de: 133.1, // (21) a preparação começa tarde, espremida
    ate: 145.4,
    lay: 'C',
    tema: 'preto',
    el: (de, ate) => <Convite de={de} ate={ate} />,
  },
  {
    de: 145.4, // (22) a preparação vai para antes do convite
    ate: 152.0,
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => <Convite de={de} ate={ate} tema="branco" antes />,
  },

  // ---------- 5. Produto ----------
  {de: 152.0, ate: 153.4, lay: 'A+'}, // (23) "Foi pensando nisso que eu criei"
  {
    de: 153.4, // (24) a logo; confiante e preparado
    ate: 161.3,
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Coluna gap={70}>
          <div style={{position: 'relative'}}>
            <Brilho em={w('entrevista', 154.66)} tamanho={900} />
            <LogoAnimada em={w('entrevista', 154.66)} largura={760} />
          </div>
          <Fila gap={24}>
            <Pilula texto="mais confiante" em={w('confiante', 157.86)} tamanho={46} />
            <Pilula texto="preparado" em={w('preparado', 158.6)} tamanho={46} />
          </Fila>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 161.3, // (25) os 7 passos
    ate: 163.6667,
    lay: 'C',
    tema: 'preto',
    el: (de, ate) => {
      const s = w('sete', 162.56);
      return (
        <Palco area="cheia" de={de} ate={ate}>
          <Coluna gap={80}>
            <Numero em={s} de={1} para={7} dur={0.5} tamanho={230} rotulo="passos" />
            <Trilha7 em={s + 0.35} acendeEm={[0, 1, 2, 3, 4, 5, 6].map((i) => s + 0.5 + i * 0.08)} largura={940} tamanho={92} />
          </Coluna>
        </Palco>
      );
    },
  },

  // ---------- 6. Os 7 passos (áudio da VSL3; cenas #20–#28 de lá, deslocadas por P) ----------
  {
    de: 92.2 + P, // (26) 1º passo: pontos sensíveis
    ate: 101.5667 + P,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Coluna gap={22}>
          <TrilhaTopo atual={1} em={de + 0.5} />
          <Fila gap={34} style={{alignItems: 'center'}}>
            <Ic nome="pergunta" em={w('identificar', 94.1 + P)} tamanho={96} apaga={w('sensíveis', 95.1 + P)} />
            <Ic nome="pergunta" em={w('identificar', 94.1 + P) + 0.15} tamanho={110} acende={w('sensíveis', 95.1 + P)} selo="ok" emSelo={w('trabalhadas', 99.5 + P)} />
            <Ic nome="pergunta" em={w('identificar', 94.1 + P) + 0.3} tamanho={96} apaga={w('sensíveis', 95.1 + P)} />
            <Ic nome="pergunta" em={w('identificar', 94.1 + P) + 0.45} tamanho={110} acende={w('sensíveis', 95.1 + P)} selo="ok" emSelo={w('trabalhadas', 99.5 + P)} />
            <Texto em={w('sensíveis', 95.1 + P)} tamanho={46} style={{textAlign: 'left'}}>
              pontos
              <br />
              <Destaque>sensíveis</Destaque>
            </Texto>
          </Fila>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 101.5667 + P, // (27) 2º passo: planejar
    ate: 110.7667 + P,
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Coluna gap={70}>
          <TrilhaTopo atual={2} em={de + 0.5} />
          <Texto em={w('planejar', 103.4 + P)} tamanho={80}>
            <Destaque>planejar</Destaque> a sua participação
          </Texto>
          <Fila gap={70} style={{alignItems: 'flex-start'}}>
            <Ic nome="predio" em={w('empresa', 106.0 + P)} tamanho={160} selo="ok" emSelo={w('empresa', 106.0 + P) + 0.4} rotulo="a empresa" tamRotulo={42} />
            <Ic nome="maleta" em={w('vaga', 107.3 + P)} tamanho={160} selo="ok" emSelo={w('vaga', 107.3 + P) + 0.4} rotulo="a vaga" tamRotulo={42} />
            <Ic nome="grupo" em={w('gestor', 109.4 + P)} tamanho={160} selo="ok" emSelo={w('rh', 110.2 + P)} rotulo="gestor e RH" tamRotulo={42} />
          </Fila>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 110.7667 + P, // (28) 3º passo: treinar
    ate: 119.9667 + P,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Coluna gap={22}>
          <TrilhaTopo atual={3} em={de + 0.5} />
          <Fila gap={60} style={{alignItems: 'flex-start'}}>
            <Ic nome="roteiro" em={w('trajetória', 114.0 + P)} tamanho={100} acende={w('clara', 119.4 + P)} rotulo="trajetória" tamRotulo={34} />
            <Ic nome="medalha" em={w('experiências', 117.1 + P)} tamanho={100} acende={w('clara', 119.4 + P)} rotulo="experiências" tamRotulo={34} />
            <Ic nome="grafico" em={w('resultados', 118.1 + P)} tamanho={100} acende={w('clara', 119.4 + P)} rotulo="resultados" tamRotulo={34} />
          </Fila>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 119.9667 + P, // (29) 4º passo: mentalização, na câmera
    ate: 126.3667 + P,
    lay: 'A+',
    el: (de, ate) => (
      <Palco area="topo" ate={ate}>
        <Fila gap={24} style={{alignItems: 'center', height: '100%'}}>
          <Caixa em={w('quarto', 120.2 + P)} style={{padding: '18px 26px'}}>
            <Trilha7 atual={4} em={w('quarto', 120.2 + P)} largura={380} tamanho={40} />
          </Caixa>
          <Chip em={w('mentalização', 121.9 + P)} ic="lampada" texto="mentalização" tamanho={38} />
        </Fila>
      </Palco>
    ),
  },
  {
    de: 126.3667 + P, // (30) 5º passo: respiração
    ate: 135.8 + P,
    lay: 'C',
    tema: 'preto',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna gap={40}>
          <TrilhaTopo atual={5} em={de + 0.5} />
          <Texto em={w('respiração', 128.9 + P)} tamanho={72}>
            respiração <Destaque>consciente</Destaque>
          </Texto>
          <Respiracao em={w('respiração', 128.9 + P)} emCoracao={w('nervosismo', 131.6 + P)} emCalma={w('recuperar', 133.1 + P)} tamanho={500} />
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 135.8 + P, // (31) 6º passo: comportamento
    ate: 148.5667 + P,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Coluna gap={6}>
          <TrilhaTopo atual={6} em={de + 0.5} />
          <div style={{width: '100%', height: 250}}>
            <Sequencia
              tamanho={48}
              itens={[
                it('comportamento', w('comportamento', 137.7 + P), 'pessoa', 'aceso'),
                it('postura', w('postura', 140.3 + P), 'propagandista', 'aceso'),
                it('comunicação não verbal', w('comunicação', 141.0 + P), 'mao', 'aceso'),
                it('atitudes que prejudicam', w('atitudes', 142.4 + P), 'x', 'x'),
                it('a percepção do recrutador', w('percepção', 145.1 + P), 'gestor', 'aceso'),
              ]}
            />
          </div>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 148.5667 + P, // (32) 7º passo: autofeedback
    ate: 159.7 + P,
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Coluna gap={70}>
          <TrilhaTopo atual={7} em={de + 0.5} />
          <Texto em={w('autofeedback', 152.1 + P)} tamanho={96}>
            <Destaque>autofeedback</Destaque>
          </Texto>
          <Fila gap={110} style={{alignItems: 'flex-start'}}>
            <Ic nome="prancheta" em={w('pontos', 156.6 + P)} tamanho={170} estado="aceso" selo="ok" emSelo={w('positivos', 156.9 + P)} rotulo="pontos positivos" tamRotulo={44} />
            <Ic nome="subir" em={w('melhorado', 159.1 + P)} tamanho={170} rotulo="o que melhorar" tamRotulo={44} />
          </Fila>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 159.7 + P, // (33) mais de um processo seletivo
    ate: 167.0 + P,
    lay: 'A',
    el: (de, ate) => (
      <Palco area="tronco" ate={ate}>
        <Fila style={{alignItems: 'center', height: '100%'}}>
          <Caixa em={w('processo', 162.5 + P)} style={{padding: '14px 30px'}}>
            <Portas em={w('processo', 162.5 + P)} emAcende={w('oportunidade', 165.1 + P)} tamanho={80} />
          </Caixa>
        </Fila>
      </Palco>
    ),
  },
  {
    de: 167.0 + P, // (34) cada entrevista deixa um aprendizado
    ate: 243.9,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Coluna>
          <LinhaIcones
            tamanho={92}
            altura={240}
            tamRotulo={34}
            pontos={[
              {ic: 'porta', rotulo: 'entrevista', em: w('cada', 167.4 + P)},
              {
                ic: 'porta',
                rotulo: 'entrevista',
                em: w('entrevista', 167.9 + P),
              },
              {
                ic: 'lampada',
                rotulo: 'aprendizados',
                em: w('aprendizados', 169.6 + P),
              },
              {
                ic: 'subir',
                rotulo: 'a caminhada',
                em: w('caminhada', 171.7 + P),
              },
            ]}
          />
        </Coluna>
      </Palco>
    ),
  },

  // ---------- 7. Materiais de apoio ----------
  {
    de: 243.9, // (35–36) e-book das 10 perguntas, 125 perguntas e diário
    ate: 256.1667,
    lay: 'C',
    tema: 'preto',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna gap={70}>
          <Texto em={w('materiais', 245.32)} tamanho={70}>
            materiais de <Destaque>apoio</Destaque>
          </Texto>
          <Fila gap={24} style={{alignItems: 'center'}}>
            <Numero em={w('10', 247.5)} para={10} dur={0.7} tamanho={160} rotulo="no e-book" />
            <Numero em={w('125', 250.8)} para={125} dur={1.1} tamanho={160} rotulo="perguntas comuns" />
            <Ic nome="livro" em={w('diário', 253.5)} tamanho={150} acende={w('evolução', 255.48)} rotulo="diário de evolução" tamRotulo={36} />
          </Fila>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 256.1667, // (37) identificar → treinar → acompanhar; sem depender da sorte
    ate: 264.1,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <div style={{position: 'relative', width: '100%', height: '100%'}}>
          <Coluna>
            <Passos
              em={de + 0.6}
              passos={[
                {
                  ic: 'alvo',
                  rotulo: 'identificar',
                  em: w('identifica', 257.14),
                },
                {
                  ic: 'lapis',
                  rotulo: 'treinar respostas',
                  em: w('treina', 258.7),
                },
                {
                  ic: 'grafico',
                  rotulo: 'acompanhar',
                  em: w('acompanha', 260.16),
                },
              ]}
            />
          </Coluna>
          <div style={{position: 'absolute', left: 0, right: 0, top: 232, display: 'flex', justifyContent: 'center'}}>
            <Riscado em={w('sorte', 263.06)} emRisco={w('sorte', 263.06) + 0.3} texto="sorte" tamanho={40} />
          </div>
        </div>
      </Palco>
    ),
  },

  // ---------- 9. Transparência ----------
  {
    de: 264.1, // (38) direto, sem elemento; depois a "garantia" riscada
    ate: 270.3,
    lay: 'A',
    el: (de, ate) => (
      <Palco area="topo" ate={ate}>
        <Fila style={{alignItems: 'center', height: '100%'}}>
          <Caixa em={w('garanta', 267.76)}>
            <Ic nome="medalha" em={w('garanta', 267.76)} tamanho={70} selo="x" emSelo={w('aprovação', 268.12)} />
            <span
              style={{
                fontFamily: FONTE,
                fontSize: 38,
                color: '#fff',
                textDecoration: 'line-through',
                textDecorationColor: '#e5484d',
                textDecorationThickness: 5,
              }}
            >
              aprovação garantida
            </span>
          </Caixa>
        </Fila>
      </Palco>
    ),
  },
  {
    de: 270.3, // (39) o que não depende × o que você pode trabalhar
    ate: 279.2667,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Fila gap={120} style={{height: '100%', alignItems: 'center'}}>
          <Ic nome="nuvem" em={w('fatores', 270.92)} tamanho={130} apaga={w('dependem', 271.96)} rotulo="não depende de você" tamRotulo={36} />
          <Ic nome="alvo" em={w('aspectos', 273.58)} tamanho={130} acende={w('trabalhar', 277.16)} rotulo="o que você pode trabalhar" tamRotulo={36} />
        </Fila>
      </Palco>
    ),
  },
  {
    de: 279.2667, // (40) a logo e os 7 passos
    ate: 284.4,
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => {
      const s = w('ajudar', 280.66);
      return (
        <Palco area="cheia" tema="branco" de={de} ate={ate}>
          <Coluna gap={90}>
            <div style={{position: 'relative'}}>
              <Brilho em={w('entrevista', 282.16)} tamanho={900} />
              <LogoAnimada em={w('entrevista', 282.16)} largura={700} />
            </div>
            <Trilha7 em={s} acendeEm={[0, 1, 2, 3, 4, 5, 6].map((i) => s + 0.2 + i * 0.12)} largura={860} tamanho={70} />
          </Coluna>
        </Palco>
      );
    },
  },

  // ---------- 10. CTA ----------
  {
    de: 284.4, // (41) os dois caminhos
    ate: 288.3,
    lay: 'A',
    el: (de, ate) => (
      <Palco area="tronco" ate={ate}>
        <Fila gap={22} style={{alignItems: 'center', height: '100%'}}>
          <Chip em={w('entrar', 283.9)} ic="predio" texto="entrar na indústria" tamanho={34} />
          <Chip em={w('nova', 286.32)} ic="subir" texto="nova oportunidade" tamanho={34} />
        </Fila>
      </Palco>
    ),
  },
  {
    de: 288.3, // (42) botão estático até o fim
    ate: 301.1333,
    lay: 'A+',
    el: () => (
      <>
        <Palco area="topo">
          <Fila style={{alignItems: 'center', height: '100%'}}>
            <Caixa em={w('clique', 288.32)} style={{padding: '12px 26px'}}>
              <LogoAnimada em={w('clique', 288.32)} largura={270} />
            </Caixa>
          </Fila>
        </Palco>
        <Palco area="tronco">
          <Fila style={{alignItems: 'center', height: '100%'}}>
            <Pilula texto="condição disponível nesta página" em={w('condição', 290.84)} tamanho={38} cheia={false} />
          </Fila>
        </Palco>
        <Palco area="tronco" style={{top: 1235, height: 170}}>
          <BotaoCTA em={w('clique', 288.32)} texto="Clique no link" />
        </Palco>
      </>
    ),
  },
];

// #21–#22: a linha do convite em duas telas. Na segunda (fundo branco) ela já entra montada e o bloco
// "preparação" desliza para antes do convite; os três ícones do que não deu tempo acendem junto.
const Convite: React.FC<{
  de: number;
  ate: number;
  tema?: 'preto' | 'branco';
  antes?: boolean;
}> = ({de, ate, tema = 'preto', antes}) => {
  const montada = antes ? de - 3 : undefined; // tudo já dito na cena anterior
  const emAntes = antes ? w('antes', 149.34) : 1e9;
  return (
    <Palco area="cheia" tema={tema} de={de} ate={ate}>
      <Coluna gap={20}>
        <Texto em={antes ? emAntes : w('poucos', 137.98)} tamanho={64}>
          {antes ? (
            <>
              a preparação começa <Destaque>antes</Destaque>
            </>
          ) : (
            <>
              <Destaque>poucos dias</Destaque> ou poucas horas
            </>
          )}
        </Texto>
        <LinhaConvite em={montada ?? w('maioria', 133.76)} emConvite={montada ?? w('convite', 136.56)} emBloco={montada ?? w('poucos', 137.98)} emAntes={emAntes} />
        <Fila gap={70}>
          <Ic
            nome="pergunta"
            em={montada ?? w('perguntas', 142.12)}
            tamanho={90}
            estado="apagado"
            acende={antes ? emAntes + 0.3 : undefined}
            rotulo="perguntas difíceis"
            tamRotulo={32}
          />
          <Ic nome="roteiro" em={montada ?? w('trajetória', 143.62)} tamanho={90} estado="apagado" acende={antes ? emAntes + 0.45 : undefined} rotulo="trajetória" tamRotulo={32} />
          <Ic nome="coracao" em={montada ?? w('nervosismo', 144.58)} tamanho={90} estado="apagado" acende={antes ? emAntes + 0.6 : undefined} rotulo="nervosismo" tamRotulo={32} />
        </Fila>
      </Coluna>
    </Palco>
  );
};
