import React from 'react';
import {FONTE, w} from './base';
import type {Layout} from './camera';
import {Chip, Coracao, LinhaConvite, LogoAnimada, Portas, Recrutador, Respiracao, Trilha7} from './entrevista';
import {Aulas, LinhaIcones, Passos} from './especiais';
import {Caixa, Seta} from './novas';
import {BotaoCTA, Brilho, Coluna, Depoimentos, Entra, Fila, Ic, Logo, Numero, Palco, Pilula, Sequencia, Texto, Titulo, frase, it} from './pecas';
import {Destaque} from './tema';

export type CenaDef = {
  de: number;
  ate: number;
  lay: Layout;
  tema?: 'preto' | 'branco'; // só para tela cheia (C)
  semLegenda?: boolean; // quando o próprio texto da cena já é a fala
  el?: (de: number, ate: number) => React.ReactNode;
};

// Trilha dos 7 passos no alto da tela dividida (palco 215–535) ou da tela cheia.
const TrilhaTopo: React.FC<{atual: number; em: number}> = ({atual, em}) => (
  <div style={{display: 'flex', justifyContent: 'center', width: '100%'}}>
    <Trilha7 atual={atual} em={em} largura={720} tamanho={50} />
  </div>
);

// Timeline do plano.md (# entre parênteses). Os limites das cenas caem, quando possível, nas emendas do corte;
// todo gatilho vem da palavra falada, via w('palavra', perto).
export const CENAS: CenaDef[] = [
  // ---------- 1. Parabéns e oportunidade ----------
  {
    de: 0, // (1) só o rosto; o "primeiro passo" pequeno sobre o tronco
    ate: 4.8,
    lay: 'A+',
    el: (de, ate) => (
      <Palco area="tronco" ate={ate}>
        <Fila style={{alignItems: 'center', height: '100%'}}>
          <Chip em={w('primeiro', 1.6)} ic="subir" texto="o primeiro passo" />
        </Fila>
      </Palco>
    ),
  },
  {
    de: 4.8, // (2) logo do Meeting no topo
    ate: 9.6,
    lay: 'A',
    el: (de, ate) => (
      <Palco area="topo" ate={ate}>
        <Fila style={{alignItems: 'center', height: '100%'}}>
          <Caixa em={w('meeting', 4.9)} style={{padding: '4px 26px'}}>
            <Logo em={w('meeting', 4.9)} largura={460} />
          </Caixa>
        </Fila>
      </Palco>
    ),
  },
  {
    de: 9.6, // (3)
    ate: 13.6,
    lay: 'A+',
    el: (de, ate) => (
      <Palco area="topo" ate={ate}>
        <Fila gap={22} style={{alignItems: 'center', height: '100%'}}>
          <Pilula texto="oportunidade única" ic="presente" em={w('oportunidade', 9.7)} tamanho={42} />
          <Caixa em={w('complementar', 11.6)} style={{padding: '8px 14px'}}>
            <Ic nome="peca" em={w('complementar', 11.6)} tamanho={70} estado="aceso" />
          </Caixa>
        </Fila>
      </Palco>
    ),
  },
  {
    de: 13.6, // (4) dois caminhos
    ate: 21.83,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Fila gap={40} style={{height: '100%', alignItems: 'center'}}>
          <Ic nome="predio" em={w('ingressar', 15.7)} tamanho={130} acende={w('ingressar', 15.7)} rotulo="entrar na indústria" tamRotulo={36} />
          <Texto em={w('ou', 17.5)} tamanho={44} cor="suave">
            ou
          </Texto>
          <Ic nome="subir" em={w('transição', 18.9)} tamanho={130} acende={w('nova', 20.3)} rotulo="nova oportunidade" tamRotulo={36} />
        </Fila>
      </Palco>
    ),
  },
  {
    de: 21.83, // (5) o título já é a fala
    ate: 26.1,
    lay: 'C',
    tema: 'preto',
    semLegenda: true,
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna gap={70}>
          <Titulo
            tamanho={88}
            destaque={['entrevistas', 'de', 'emprego.']}
            partes={frase('Estou falando da sua preparação para as entrevistas de emprego.', [
              w('estou', 22.0),
              w('falando', 22.5),
              w('da', 22.9),
              w('sua', 23.4),
              w('preparação', 23.6),
              w('para', 24.7),
              w('as', 25.0),
              w('entrevistas', 25.1),
              w('de', 25.5),
              w('emprego', 25.6),
            ])}
          />
          <LogoBaloes em={w('entrevistas', 25.1)} />
        </Coluna>
      </Palco>
    ),
  },

  // ---------- 2. A cena da entrevista ----------
  {
    de: 26.1, // (6–7) "Pensa comigo" já com a câmera embaixo; vaga → candidatura → chamado
    ate: 33.43,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Fila gap={26} style={{height: '100%', alignItems: 'center'}}>
          <Ic nome="maleta" em={w('vaga', 27.8)} tamanho={120} estado="aceso" rotulo="a vaga" tamRotulo={36} />
          <Seta em={w('candidata', 29.4)} largura={80} />
          <Ic nome="perfil" em={w('candidata', 29.4)} tamanho={120} selo="ok" emSelo={w('candidata', 29.4) + 0.4} rotulo="candidatura" tamRotulo={36} />
          <Seta em={w('notícia', 31.2)} largura={80} />
          <Ic nome="celular" em={w('notícia', 31.2)} tamanho={120} acende={w('entrevista', 32.8)} rotulo="o chamado" tamRotulo={36} />
        </Fila>
      </Palco>
    ),
  },
  {
    de: 33.43, // (8)
    ate: 36.8,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" ate={ate}>
        <Fila gap={34} style={{height: '100%', alignItems: 'center'}}>
          <Ic nome="calendario" em={w('oportunidade', 34.1)} tamanho={150} estado="aceso" />
          <Texto em={w('esperando', 36.0)} tamanho={54} style={{textAlign: 'left'}}>
            a oportunidade
            <br />
            que você <Destaque>esperava</Destaque>
          </Texto>
        </Fila>
      </Palco>
    ),
  },
  {
    de: 36.8, // (9) recrutador
    ate: 44.0,
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Coluna>
          <Recrutador em={w('perguntas', 38.9) - 0.6} perguntas={[w('perguntas', 38.9), w('recrutador', 39.4), w('nem', 40.2)]} emResposta={w('transmitir', 41.5)} />
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 44.0, // (10) qualidades
    ate: 48.37,
    lay: 'A',
    el: (de, ate) => (
      <Palco area="tronco" ate={ate}>
        <Fila gap={22} style={{alignItems: 'center', height: '100%'}}>
          <Chip em={w('qualidades', 45.6)} ic="medalha" texto="suas qualidades" selo="ok" />
          <Chip em={w('oferecer', 47.6)} ic="presente" texto="o que oferecer" selo="ok" />
        </Fila>
      </Palco>
    ),
  },
  {
    de: 48.37, // (11) desconforto → nervoso → resposta desorganizada
    ate: 56.8,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Fila gap={70} style={{height: '100%', alignItems: 'center'}}>
          <Ic nome="pergunta" em={w('pergunta', 49.3)} tamanho={130} rotulo="desconforto" tamRotulo={36} />
          <Coracao em={w('nervoso', 52.3)} tamanho={130} rotulo="nervoso" />
          <Ic nome="peca" em={w('organizar', 53.7)} tamanho={130} estado="apagado" selo="x" emSelo={w('resposta', 54.4)} rotulo="a resposta" tamRotulo={36} />
        </Fila>
      </Palco>
    ),
  },

  // ---------- 3. Virada ----------
  {
    de: 56.8, // (12–13) a preparação vai para antes do convite
    ate: 68.17,
    lay: 'C',
    tema: 'preto',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna gap={30}>
          <Texto em={w('preparação', 57.7)} tamanho={64}>
            quando começar a <Destaque>preparação</Destaque>?
          </Texto>
          <LinhaConvite em={w('preparação', 57.7)} emBloco={w('apenas', 60.6)} emConvite={w('convite', 62.4)} emAntes={w('antes', 65.7)} />
        </Coluna>
      </Palco>
    ),
  },
  {de: 68.17, ate: 69.57, lay: 'A+'}, // (14) "Como eu sempre digo"
  {
    de: 69.57, // (15) a frase da casa, no topo
    ate: 72.97,
    lay: 'A',
    semLegenda: true,
    el: (de, ate) => (
      <Palco area="topo" ate={ate}>
        <Fila style={{alignItems: 'center', height: '100%'}}>
          <Caixa em={w('preparação', 69.8) - 0.2} style={{padding: '14px 34px'}}>
            <Titulo
              tamanho={54}
              destaque={['preparação']}
              partes={frase('A preparação antecede as oportunidades.', [w('a', 69.4), w('preparação', 69.8), w('antecede', 70.8), w('as', 71.8), w('oportunidades', 72.0)])}
              style={{color: '#fff', width: 'auto'}}
            />
          </Caixa>
        </Fila>
      </Palco>
    ),
  },
  {
    de: 72.97, // (16) a logo do curso
    ate: 77.7,
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Coluna>
          <div style={{position: 'relative'}}>
            <Brilho em={w('entrevista', 75.7)} tamanho={900} />
            <LogoAnimada em={w('entrevista', 75.7)} largura={760} />
          </div>
        </Coluna>
      </Palco>
    ),
  },

  // ---------- 4. Prova ----------
  {
    de: 77.7, // (17) depoimentos
    ate: 84.3,
    lay: 'C',
    tema: 'preto',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Depoimentos tempos={[w('meus', 77.9), w('confiante', 80.2)]} />
      </Palco>
    ),
  },

  // ---------- 5. Os 7 passos ----------
  {
    de: 84.3, // (18)
    ate: 87.1,
    lay: 'A+',
    el: (de, ate) => (
      <Palco area="topo" ate={ate}>
        <Pilula texto="Entrevista de Sucesso" ic="balao" em={w('entrevista', 85.0)} tamanho={44} />
      </Palco>
    ),
  },
  {
    de: 87.1, // (19) os 7 passos
    ate: 92.2,
    lay: 'C',
    tema: 'preto',
    el: (de, ate) => {
      const s = w('sete', 87.3);
      return (
        <Palco area="cheia" de={de} ate={ate}>
          <Coluna gap={80}>
            <Numero em={s + 0.4} de={1} para={7} dur={0.8} tamanho={230} rotulo="passos" />
            <Trilha7 em={s + 0.9} acendeEm={[0, 1, 2, 3, 4, 5, 6].map((i) => s + 1.2 + i * 0.25)} largura={940} tamanho={92} />
          </Coluna>
        </Palco>
      );
    },
  },
  {
    de: 92.2, // (20) 1º passo: pontos sensíveis
    ate: 101.57,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Coluna gap={22}>
          <TrilhaTopo atual={1} em={de + 0.5} />
          <Fila gap={34} style={{alignItems: 'center'}}>
            <Ic nome="pergunta" em={w('identificar', 94.1)} tamanho={96} apaga={w('sensíveis', 95.1)} />
            <Ic nome="pergunta" em={w('identificar', 94.1) + 0.15} tamanho={110} acende={w('sensíveis', 95.1)} selo="ok" emSelo={w('trabalhadas', 99.5)} />
            <Ic nome="pergunta" em={w('identificar', 94.1) + 0.3} tamanho={96} apaga={w('sensíveis', 95.1)} />
            <Ic nome="pergunta" em={w('identificar', 94.1) + 0.45} tamanho={110} acende={w('sensíveis', 95.1)} selo="ok" emSelo={w('trabalhadas', 99.5)} />
            <Texto em={w('sensíveis', 95.1)} tamanho={46} style={{textAlign: 'left'}}>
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
    de: 101.57, // (21) 2º passo: planejar
    ate: 110.77,
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Coluna gap={70}>
          <TrilhaTopo atual={2} em={de + 0.5} />
          <Texto em={w('planejar', 103.4)} tamanho={80}>
            <Destaque>planejar</Destaque> a sua participação
          </Texto>
          <Fila gap={70} style={{alignItems: 'flex-start'}}>
            <Ic nome="predio" em={w('empresa', 106.0)} tamanho={160} selo="ok" emSelo={w('empresa', 106.0) + 0.4} rotulo="a empresa" tamRotulo={42} />
            <Ic nome="maleta" em={w('vaga', 107.3)} tamanho={160} selo="ok" emSelo={w('vaga', 107.3) + 0.4} rotulo="a vaga" tamRotulo={42} />
            <Ic nome="grupo" em={w('gestor', 109.4)} tamanho={160} selo="ok" emSelo={w('rh', 110.2)} rotulo="gestor e RH" tamRotulo={42} />
          </Fila>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 110.77, // (22) 3º passo: treinar
    ate: 119.97,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Coluna gap={22}>
          <TrilhaTopo atual={3} em={de + 0.5} />
          <Fila gap={60} style={{alignItems: 'flex-start'}}>
            <Ic nome="roteiro" em={w('trajetória', 114.0)} tamanho={100} acende={w('clara', 119.4)} rotulo="trajetória" tamRotulo={34} />
            <Ic nome="medalha" em={w('experiências', 117.1)} tamanho={100} acende={w('clara', 119.4)} rotulo="experiências" tamRotulo={34} />
            <Ic nome="grafico" em={w('resultados', 118.1)} tamanho={100} acende={w('clara', 119.4)} rotulo="resultados" tamRotulo={34} />
          </Fila>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 119.97, // (23) 4º passo: mentalização, na câmera
    ate: 126.37,
    lay: 'A+',
    el: (de, ate) => (
      <Palco area="topo" ate={ate}>
        <Fila gap={24} style={{alignItems: 'center', height: '100%'}}>
          <Caixa em={w('quarto', 120.2)} style={{padding: '18px 26px'}}>
            <Trilha7 atual={4} em={w('quarto', 120.2)} largura={380} tamanho={40} />
          </Caixa>
          <Chip em={w('mentalização', 121.9)} ic="lampada" texto="mentalização" tamanho={38} />
        </Fila>
      </Palco>
    ),
  },
  {
    de: 126.37, // (24) 5º passo: respiração
    ate: 135.8,
    lay: 'C',
    tema: 'preto',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna gap={40}>
          <TrilhaTopo atual={5} em={de + 0.5} />
          <Texto em={w('respiração', 128.9)} tamanho={72}>
            respiração <Destaque>consciente</Destaque>
          </Texto>
          <Respiracao em={w('respiração', 128.9)} emCoracao={w('nervosismo', 131.6)} emCalma={w('recuperar', 133.1)} tamanho={500} />
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 135.8, // (25) 6º passo: comportamento
    ate: 148.57,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Coluna gap={6}>
          <TrilhaTopo atual={6} em={de + 0.5} />
          <div style={{width: '100%', height: 250}}>
            <Sequencia
              tamanho={48}
              itens={[
                it('comportamento', w('comportamento', 137.7), 'pessoa', 'aceso'),
                it('postura', w('postura', 140.3), 'propagandista', 'aceso'),
                it('comunicação não verbal', w('comunicação', 141.0), 'mao', 'aceso'),
                it('atitudes que prejudicam', w('atitudes', 142.4), 'x', 'x'),
                it('a percepção do recrutador', w('percepção', 145.1), 'gestor', 'aceso'),
              ]}
            />
          </div>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 148.57, // (26) 7º passo: autofeedback
    ate: 159.7,
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Coluna gap={70}>
          <TrilhaTopo atual={7} em={de + 0.5} />
          <Texto em={w('autofeedback', 152.1)} tamanho={96}>
            <Destaque>autofeedback</Destaque>
          </Texto>
          <Fila gap={110} style={{alignItems: 'flex-start'}}>
            <Ic nome="prancheta" em={w('pontos', 156.6)} tamanho={170} estado="aceso" selo="ok" emSelo={w('positivos', 156.9)} rotulo="pontos positivos" tamRotulo={44} />
            <Ic nome="subir" em={w('melhorado', 159.1)} tamanho={170} rotulo="o que melhorar" tamRotulo={44} />
          </Fila>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 159.7, // (27) mais de um processo seletivo
    ate: 167.0,
    lay: 'A',
    el: (de, ate) => (
      <Palco area="tronco" ate={ate}>
        <Fila style={{alignItems: 'center', height: '100%'}}>
          <Caixa em={w('processo', 162.5)} style={{padding: '14px 30px'}}>
            <Portas em={w('processo', 162.5)} emAcende={w('oportunidade', 165.1)} tamanho={80} />
          </Caixa>
        </Fila>
      </Palco>
    ),
  },
  {
    de: 167.0, // (28) cada entrevista deixa um aprendizado
    ate: 172.43,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Coluna>
          <LinhaIcones
            tamanho={92}
            altura={240}
            tamRotulo={34}
            pontos={[
              {ic: 'porta', rotulo: 'entrevista', em: w('cada', 167.4)},
              {ic: 'porta', rotulo: 'entrevista', em: w('entrevista', 167.9)},
              {ic: 'lampada', rotulo: 'aprendizados', em: w('aprendizados', 169.6)},
              {ic: 'subir', rotulo: 'a caminhada', em: w('caminhada', 171.7)},
            ]}
          />
        </Coluna>
      </Palco>
    ),
  },

  // ---------- 6. Materiais de apoio ----------
  {
    de: 172.43, // (29–30) 125 perguntas e diário
    ate: 183.9,
    lay: 'C',
    tema: 'preto',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna gap={60}>
          <Texto em={w('materiais', 175.4)} tamanho={70}>
            materiais de <Destaque>apoio</Destaque>
          </Texto>
          <Fila gap={60} style={{alignItems: 'center'}}>
            <Numero em={w('125', 178.3)} para={125} dur={1.1} tamanho={170} rotulo="perguntas comuns" />
            <Ic nome="livro" em={w('diário', 181.0)} tamanho={170} acende={w('evolução', 183.1)} rotulo="diário de evolução" tamRotulo={42} />
          </Fila>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 183.9, // (31) identificar → trabalhar → acompanhar
    ate: 191.73,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Coluna>
          <Passos
            em={de + 0.6}
            passos={[
              {ic: 'alvo', rotulo: 'identificar', em: w('identificar', 185.4)},
              {ic: 'lapis', rotulo: 'trabalhar respostas', em: w('trabalhar', 187.4)},
              {ic: 'grafico', rotulo: 'acompanhar', em: w('acompanhar', 189.0)},
            ]}
          />
        </Coluna>
      </Palco>
    ),
  },

  // ---------- 7. Aulas extras ----------
  {
    de: 191.73, // (32–33)
    ate: 200.73,
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Coluna gap={50}>
          <Texto em={w('aulas', 193.7)} tamanho={80}>
            aulas <Destaque>extras</Destaque>
          </Texto>
          <Aulas
            em={w('aulas', 193.7)}
            aulas={[
              {titulo: 'Aula extra', ic: 'play', em: w('aulas', 193.7)},
              {titulo: 'Aula extra', ic: 'balao', em: w('preparar', 196.2)},
              {titulo: 'Aula extra', ic: 'medalha', em: w('confiança', 198.9)},
            ]}
          />
          <Fila gap={24}>
            <Pilula texto="confiança" em={w('confiança', 198.9)} tamanho={44} />
            <Pilula texto="segurança" em={w('segurança', 199.7)} tamanho={44} />
          </Fila>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 200.73, // (34) contar a sua história
    ate: 207.17,
    lay: 'A+',
    el: (de, ate) => (
      <Palco area="topo" ate={ate}>
        <Fila gap={22} style={{alignItems: 'center', height: '100%'}}>
          <Chip em={w('história', 202.1)} ic="livro" texto="a sua história" />
          <Chip em={w('ouvindo', 206.6) - 0.3} ic="orelha" texto="quem ouve" />
        </Fila>
      </Palco>
    ),
  },

  // ---------- 8. Honestidade ----------
  {
    de: 207.17, // (35) direto, sem elemento; depois a "garantia" riscada
    ate: 214.2,
    lay: 'A',
    el: (de, ate) => (
      <Palco area="topo" ate={ate}>
        <Fila style={{alignItems: 'center', height: '100%'}}>
          <Caixa em={w('garanta', 211.2)}>
            <Ic nome="medalha" em={w('garanta', 211.2)} tamanho={70} selo="x" emSelo={w('aprovação', 211.7)} />
            <span style={{fontFamily: FONTE, fontSize: 38, color: '#fff', textDecoration: 'line-through', textDecorationColor: '#e5484d', textDecorationThickness: 5}}>
              aprovação garantida
            </span>
          </Caixa>
        </Fila>
      </Palco>
    ),
  },
  {
    de: 214.2, // (36) o que não depende × o que você pode trabalhar
    ate: 221.73,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Fila gap={120} style={{height: '100%', alignItems: 'center'}}>
          <Ic nome="nuvem" em={w('fatores', 214.8)} tamanho={130} apaga={w('dependem', 216.0)} rotulo="não depende de você" tamRotulo={36} />
          <Ic nome="alvo" em={w('aspectos', 217.6)} tamanho={130} acende={w('trabalhar', 219.1)} rotulo="o que você pode trabalhar" tamRotulo={36} />
        </Fila>
      </Palco>
    ),
  },

  // ---------- 9. CTA ----------
  {
    de: 221.73, // (37) a logo e os 7 passos
    ate: 227.3,
    lay: 'C',
    tema: 'preto',
    el: (de, ate) => {
      const s = w('ajudar', 223.4);
      return (
        <Palco area="cheia" de={de} ate={ate}>
          <Coluna gap={90}>
            <div style={{position: 'relative'}}>
              <Brilho em={w('entrevista', 225.5)} tamanho={900} />
              <LogoAnimada em={w('entrevista', 225.5)} largura={700} />
            </div>
            <Trilha7 em={s} acendeEm={[0, 1, 2, 3, 4, 5, 6].map((i) => s + 0.2 + i * 0.12)} largura={860} tamanho={70} />
          </Coluna>
        </Palco>
      );
    },
  },
  {
    de: 227.3, // (38) os dois caminhos de novo
    ate: 233.07,
    lay: 'A',
    el: (de, ate) => (
      <Palco area="tronco" ate={ate}>
        <Fila gap={22} style={{alignItems: 'center', height: '100%'}}>
          <Chip em={w('ingressar', 228.0)} ic="predio" texto="entrar na indústria" tamanho={34} />
          <Chip em={w('nova', 231.2)} ic="subir" texto="nova oportunidade" tamanho={34} />
        </Fila>
      </Palco>
    ),
  },
  {
    de: 233.07, // (39) botão estático até o fim
    ate: 242.1,
    lay: 'A+',
    el: () => (
      <>
        <Palco area="topo">
          <Fila style={{alignItems: 'center', height: '100%'}}>
            <Caixa em={w('clique', 233.2)} style={{padding: '12px 26px'}}>
              <LogoAnimada em={w('clique', 233.2)} largura={270} />
            </Caixa>
          </Fila>
        </Palco>
        <Palco area="tronco">
          <Fila style={{alignItems: 'center', height: '100%'}}>
            <Pilula texto="condição especial nesta página" em={w('condição', 235.0)} tamanho={38} cheia={false} />
          </Fila>
        </Palco>
        <Palco area="tronco" style={{top: 1235, height: 170}}>
          <BotaoCTA em={w('clique', 233.2)} texto="Clique no link" />
        </Palco>
      </>
    ),
  },
];

// Balões da logo, sem o nome (ícone da cena #5).
const LogoBaloes: React.FC<{em: number}> = ({em}) => (
  <Entra em={em}>
    <div style={{height: 190, overflow: 'hidden'}}>
      <LogoAnimada em={em} largura={720} />
    </div>
  </Entra>
);
