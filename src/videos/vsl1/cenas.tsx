import React from 'react';
import {COR, FONTE, w} from './base';
import type {Layout} from './camera';
import {AreaMembros, Aulas, Bonus, Copia, EspelhoIcones, LinhaIcones, Passos, Pensamentos, Pilares} from './especiais';
import {Ico} from './icones';
import {
  Barras,
  Bonecos,
  BotaoCTA,
  Brilho,
  CaboDeGuerra,
  Coluna,
  Corte,
  Depoimentos,
  Entra,
  Fila,
  Foto,
  Ic,
  Logo,
  Medidor,
  Numero,
  Ondas,
  Palco,
  Pilula,
  Relogio,
  Roadmap,
  Sequencia,
  Texto,
  Titulo,
  frase,
  it,
} from './pecas';
import {Destaque, useTema} from './tema';

export const NOME_PRODUTO = 'Meeting Propaganda Consultiva';

export type CenaDef = {
  de: number;
  ate: number;
  lay: Layout;
  tema?: 'azul' | 'branco'; // só para tela cheia (C)
  semLegenda?: boolean; // quando o próprio texto da cena já é a fala
  el?: (de: number, ate: number) => React.ReactNode;
};

// Título curto de competência ("01 · Inteligência emocional").
const Competencia: React.FC<{n: string; nome: string; em: number; ic: Parameters<typeof Ico>[0]['nome']}> = ({n, nome, em, ic}) => {
  const tm = useTema();
  return (
    <Entra em={em}>
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, fontFamily: FONTE}}>
        <Ico nome={ic} tamanho={64} cor={tm.destaque} recorte={tm.recorte} />
        <span style={{fontSize: 56, color: tm.destaque}}>{n}</span>
        <span style={{fontSize: 48, color: tm.texto}}>{nome}</span>
      </div>
    </Entra>
  );
};

const Seta: React.FC<{em: number}> = ({em}) => {
  const tm = useTema();
  return (
    <Entra em={em}>
      <svg width="90" height="60" viewBox="0 0 90 60">
        <path d="M6 30h66M56 14l18 16-18 16" fill="none" stroke={tm.destaque} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Entra>
  );
};

export const CENAS: CenaDef[] = [
  // ---------- 1. Gancho: rosto do expert primeiro ----------
  {de: 0, ate: 3.1, lay: 'A+'},
  {de: 3.1, ate: 6.75, lay: 'A', el: (de, ate) => <Palco area="topo" ate={ate}><Pilula texto="PROMOÇÃO" ic="medalha" em={w('promoção', 6.0)} /></Palco>},
  {de: 6.75, ate: 9.05, lay: 'A+'},
  {
    de: 9.05,
    ate: 15.9,
    lay: 'A',
    el: (de, ate) => (
      <>
        <Palco area="tronco" ate={ate}>
          <Fila gap={26} style={{alignItems: 'center', height: '100%'}}>
            <Relogio em={w('5', 9.7)} dur={1.2} texto="5 min" tamanho={150} />
            <Texto em={w('atenção', 11.3)} tamanho={46}>da sua atenção</Texto>
          </Fila>
        </Palco>
        <Palco area="topo" ate={ate}>
          <Pilula texto="mais competitivo" ic="grafico" em={w('competitivo', 14.3)} cheia={false} />
        </Palco>
      </>
    ),
  },
  {
    de: 15.9,
    ate: 20.3,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Fila gap={160} style={{height: '100%', alignItems: 'center'}}>
          <Ic nome="maleta" em={w('trabalhe', 16.7)} tamanho={150} estado="aceso" rotulo="há anos na função" tamRotulo={38} />
          <Ic nome="propagandista" em={w('começando', 19.1)} tamanho={150} estado="aceso" rotulo="começando agora" tamRotulo={38} />
        </Fila>
      </Palco>
    ),
  },
  {
    de: 20.3,
    ate: 24.8,
    lay: 'A+',
    el: (de, ate) => (
      <>
        <Palco area="tronco" ate={ate}>
          <Fila style={{height: '100%', alignItems: 'center'}}>
            <Ic nome="porta" em={w('visita', 21.1)} tamanho={96} estado="aceso" rotulo="sua próxima visita" tamRotulo={34} />
          </Fila>
        </Palco>
        <Palco area="topo" ate={ate}>
          <Pilula texto="depende de você" em={w('depender', 23.7)} />
        </Palco>
      </>
    ),
  },

  // ---------- 2. O que o mercado quer ----------
  {
    de: 24.8,
    ate: 35.1,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Fila gap={70} style={{height: '100%', alignItems: 'center'}}>
          <Ic nome="perfil" em={w('perfil', 26.0)} tamanho={140} estado="aceso" rotulo="o perfil buscado" tamRotulo={34} />
          <Ic nome="amostra" em={w('conheça', 31.3)} tamanho={130} estado="apagado" selo="x" emSelo={w('produto', 31.9)} rotulo="só conhecer o produto" tamRotulo={32} />
          <Ic nome="roteiro" em={w('script', 33.7)} tamanho={130} estado="apagado" selo="x" emSelo={w('estabelecido', 34.3)} rotulo="só seguir um script" tamRotulo={32} />
        </Fila>
      </Palco>
    ),
  },
  {
    de: 35.1,
    ate: 45.4,
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Coluna gap={56}>
          <Texto em={w('procuram', 35.3)} tamanho={62}>
            As empresas procuram quem <Destaque>sabe</Destaque>:
          </Texto>
          <Fila gap={70}>
            <Ic nome="balao" em={w('comunicar', 37.0)} tamanho={160} estado="aceso" rotulo="se comunicar" />
            <Ic nome="coracao" em={w('relacionamentos', 38.6)} tamanho={160} estado="aceso" rotulo="criar relações" />
            <Ic nome="relogio" em={w('pressão', 40.3)} tamanho={160} estado="aceso" rotulo="lidar com pressão" />
          </Fila>
          <Fila gap={110}>
            <Ic nome="cifrao" em={w('negociar', 41.1)} tamanho={160} estado="aceso" rotulo="negociar" />
            <Ic nome="pergunta" em={w('conduzir', 43.5)} tamanho={160} estado="aceso" rotulo="conduzir conversas" />
          </Fila>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 45.4,
    ate: 48.45,
    lay: 'C',
    semLegenda: true,
    el: (de, ate) => (
      <Palco area="cheia" ate={ate}>
        <Brilho em={w('propaganda', 46.8)} tamanho={1000} />
        <Coluna gap={30}>
          <Titulo tamanho={64} partes={frase('Isso tem um nome:', [w('isso', 45.4), w('tem', 45.6), w('um', 45.8), w('nome', 45.9)])} />
          <Titulo tamanho={132} destaque={['PROPAGANDA', 'CONSULTIVA']} partes={[['PROPAGANDA', w('propaganda', 46.8)], ['CONSULTIVA', w('consultiva', 47.6)]]} />
        </Coluna>
      </Palco>
    ),
  },
  {de: 48.45, ate: 54.4, lay: 'A', el: (de, ate) => <Palco area="topo" ate={ate}><Pilula texto="mas ela mudou" ic="relogio" em={w('mas', 53.4)} /></Palco>},
  {
    de: 54.4,
    ate: 63.65,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Fila gap={60} style={{height: '100%', alignItems: 'center'}}>
          <Coluna gap={10} style={{width: 330, height: 'auto'}}>
            <Relogio em={w('lá', 58.4)} dur={1.6} texto="ANTES" tamanho={190} />
            <Texto em={w('consultório', 61.1)} tamanho={32} cor="suave">visita longa</Texto>
          </Coluna>
          <Seta em={w('hoje', 61.8)} />
          <Coluna gap={10} style={{width: 330, height: 'auto'}}>
            <Relogio em={w('hoje', 61.8)} dur={0.7} para={0.22} texto="HOJE" tamanho={190} />
            <Texto em={w('curta', 63.1)} tamanho={32} cor="destaque">visita curta</Texto>
          </Coluna>
        </Fila>
      </Palco>
    ),
  },
  {
    de: 63.65,
    ate: 66.0,
    lay: 'C',
    el: (de, ate) => (
      <Palco area="cheia" ate={ate}>
        <Coluna>
          <Bonecos em={de + 0.2} n={3} aceso={1} emAceso={w('diferenciar', 65.3)} altura={440} />
        </Coluna>
      </Palco>
    ),
  },

  // ---------- 3. O problema ----------
  {
    de: 66.0,
    ate: 79.2,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Sequencia
          tamanho={50}
          itens={[
            it('Excelente propagandista', w('propagandista', 67.3), 'propagandista', 'ok'),
            it('Conhece o produto', w('conhecer', 68.2), 'amostra', 'ok'),
            it('Entrega resultados', w('entregar', 70.9), 'grafico', 'ok'),
            it('Cumpre as cotas', w('cumprir', 72.5), 'alvo', 'ok'),
            it('Gera valor para o médico?', w('gerar', 75.8), 'medico', 'x'),
            it('Em 2, 3 minutos', w('2', 78.0), 'relogio', 'x'),
          ]}
        />
      </Palco>
    ),
  },
  {de: 79.2, ate: 81.9, lay: 'A+'},
  {
    de: 81.9,
    ate: 98.1,
    lay: 'C',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <EspelhoIcones
          em={w('você', 82.1)}
          emConc={w('concorrente', 85.2)}
          carimbo={w('também', 96.7)}
          itens={[
            {ic: 'play', rotulo: 'treinamento', em: w('treinamento', 86.9)},
            {ic: 'livro', rotulo: 'estudos', em: w('estudos', 88.6)},
            {ic: 'roteiro', rotulo: 'script', em: w('script', 89.9)},
            {ic: 'medico', rotulo: 'visita médica', em: w('visita', 93.1)},
            {ic: 'alvo', rotulo: 'cota', em: w('cota', 95.2)},
          ]}
        />
      </Palco>
    ),
  },
  {
    de: 98.1,
    ate: 105.2,
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Coluna gap={70}>
          <Texto em={w('mesma', 100.6)} tamanho={58}>
            a <Destaque>mesma</Destaque> preparação técnica
          </Texto>
          <Bonecos em={w('todo', 98.9)} n={5} aceso={2} emAceso={w('diferente', 104.8)} altura={330} />
          <Texto em={w('percebido', 103.3)} tamanho={48} cor="suave">o que faz você ser percebido?</Texto>
        </Coluna>
      </Palco>
    ),
  },
  {de: 105.2, ate: 107.4, lay: 'A+'},

  // ---------- 4. A promessa ----------
  {
    de: 107.4,
    ate: 118.2,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Fila gap={70} style={{height: '100%', alignItems: 'center'}}>
          <Ic nome="propagandista" em={w('visitar', 113.6)} tamanho={150} estado="apagado" rotulo="só visita" tamRotulo={38} />
          <Texto em={w('diferença', 110.3)} tamanho={110} cor="destaque">≠</Texto>
          <Ic nome="propagandista" em={w('capaz', 115.9)} tamanho={150} estado="aceso" rotulo="gera valor" tamRotulo={38} />
        </Fila>
      </Palco>
    ),
  },
  {
    de: 118.2,
    ate: 124.9,
    lay: 'A',
    el: (de, ate) => (
      <Palco area="tronco" ate={ate} style={{top: 900, height: 215}}>
        <Fila gap={36} style={{alignItems: 'flex-start'}}>
          {(
            [
              ['roteiro', 'decorar script', w('decorar', 120.0), w('script', 120.8)],
              ['play', 'ignorar treinamento', w('ignorar', 121.5), w('laboratório', 122.7)],
              ['pessoa', 'ignorar o gestor', w('orientações', 123.7), w('gestor', 124.5)],
            ] as const
          ).map(([ic, r, em, x]) => (
            <Entra key={r} em={em}>
              <div style={{background: 'rgba(9,24,40,.86)', borderRadius: 22, padding: '16px 14px 12px', boxShadow: '0 10px 30px rgba(0,0,0,.55)', width: 260}}>
                <Ic nome={ic} em={em} tamanho={92} estado="aceso" selo="x" emSelo={x} rotulo={r} tamRotulo={30} />
              </div>
            </Entra>
          ))}
        </Fila>
      </Palco>
    ),
  },
  {
    de: 124.9,
    ate: 138.0,
    lay: 'C',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna gap={50}>
          <Texto em={w('desenvolver', 126.4)} tamanho={56}>
            você precisa <Destaque>desenvolver</Destaque>
          </Texto>
          <Numero em={w('4', 127.1)} para={4} rotulo="competências essenciais" tamanho={170} />
          <Fila gap={80}>
            <Ic nome="cabeca" em={w('inteligência', 131.7)} tamanho={140} estado="aceso" rotulo="Inteligência emocional" tamRotulo={34} />
            <Ic nome="balao" em={w('comunicação', 133.0)} tamanho={140} estado="aceso" rotulo="Comunicação eficaz" tamRotulo={34} />
          </Fila>
          <Fila gap={80}>
            <Ic nome="pergunta" em={w('perguntas', 134.4)} tamanho={140} estado="aceso" rotulo="Perguntas estratégicas e intencionais" tamRotulo={34} />
            <Ic nome="orelha" em={w('escuta', 136.9)} tamanho={140} estado="aceso" rotulo="Escuta ativa" tamRotulo={34} />
          </Fila>
        </Coluna>
      </Palco>
    ),
  },
  {de: 138.0, ate: 147.2, lay: 'A', el: (de, ate) => <Palco area="topo" ate={ate}><Pilula texto="toda a diferença" ic="lampada" em={w('diferença', 143.0)} cheia={false} /></Palco>},

  // ---------- 5. História ----------
  {de: 147.2, ate: 157.1, lay: 'A+', el: (de, ate) => <Palco area="topo" ate={ate}><Pilula texto="já estive na sua cadeira" em={w('cadeira', 153.7)} cheia={false} tamanho={42} /></Palco>},
  {
    de: 157.1,
    ate: 161.4,
    lay: 'A',
    el: (de, ate) => (
      <Palco area="tronco" ate={ate}>
        <Entra em={w('Euber', 157.6)} style={{display: 'flex', justifyContent: 'center'}}>
          <div style={{background: 'rgba(9,24,40,.9)', borderLeft: `8px solid ${COR.amarelo}`, padding: '16px 34px', fontFamily: FONTE, boxShadow: '0 10px 30px rgba(0,0,0,.5)'}}>
            <div style={{fontSize: 58, color: COR.branco}}>Euber Lisboa</div>
            <Entra em={w('16', 160.3)} de={10}>
              <div style={{fontSize: 32, color: COR.amarelo}}>16 anos na indústria farmacêutica</div>
            </Entra>
          </div>
        </Entra>
      </Palco>
    ),
  },
  {
    de: 161.4,
    ate: 166.6,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Barras
          tamanho={40}
          barras={[
            {rotulo: '9 anos · propagandista e GD', ic: 'maleta', de: 0, para: 9 / 16, em: w('9', 161.7)},
            {rotulo: '7 anos · mentor de propagandistas', ic: 'lampada', de: 0, para: 7 / 16, em: w('7', 164.6), acesa: true},
          ]}
        />
      </Palco>
    ),
  },
  {
    de: 166.6,
    ate: 175.6,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" ate={ate}>
        <LinhaIcones
          pontos={[
            {ic: 'coracao', rotulo: '1 ano', sub: 'depois de casar', em: w('casei', 168.3)},
            {ic: 'grafico', rotulo: '9 meses', sub: 'júnior → sênior', em: w('9', 169.2)},
            {ic: 'maleta', rotulo: '3,5 anos', sub: 'gerente distrital', em: w('3', 173.0)},
          ]}
        />
      </Palco>
    ),
  },
  {de: 175.6, ate: 182.1, lay: 'A+', el: (de, ate) => <Palco area="topo" ate={ate}><Pilula texto="virei estatística" em={w('estatística', 181.3)} cheia={false} /></Palco>},
  {
    de: 182.1,
    ate: 190.9,
    lay: 'C',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna gap={40}>
          <Texto em={Math.max(de + 0.6, w('2018', 182.3))} tamanho={180}>2018</Texto>
          <Ic nome="cabeca" em={w('depressão', 184.6)} tamanho={170} estado="apagado" rotulo="burnout" tamRotulo={64} acende={undefined} />
          <Numero em={w('45', 189.4)} para={45} sufixo=" dias" rotulo="afastado da cadeira de GD" tamanho={110} />
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 190.9,
    ate: 194.9,
    lay: 'A+',
    el: (de, ate) => (
      <Palco area="tronco" ate={ate}>
        <Fila style={{height: '100%', alignItems: 'center'}}>
          <Ic nome="coracao" em={w('esposa', 192.8)} tamanho={90} estado="aceso" rotulo="apoio da esposa" tamRotulo={32} />
        </Fila>
      </Palco>
    ),
  },
  {
    de: 194.9,
    ate: 211.4,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <LinhaIcones
          tamanho={90}
          pontos={[
            {ic: 'propagandista', rotulo: '2019', sub: 'desenvolve quem está no campo', em: w('2019', 195.2)},
            {ic: 'pessoa', rotulo: '2022', sub: 'propagandista esquecido', em: w('2022', 198.7)},
            {ic: 'grafico', rotulo: 'mercado', sub: 'juniorizou', em: w('juniorizou', 203.1)},
            {ic: 'coracao', rotulo: 'pessoas', sub: 'adoecendo', em: w('adoecendo', 209.7)},
          ]}
        />
      </Palco>
    ),
  },
  {de: 211.4, ate: 217.7, lay: 'A', el: (de, ate) => <Palco area="topo" ate={ate}><Pilula texto="crescer na carreira" ic="grafico" em={w('crescer', 216.6)} /></Palco>},
  {
    de: 217.7,
    ate: 230.7,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Sequencia
          tamanho={44}
          itens={[
            it('Estuda comportamento humano e IE desde 2018', w('estudo', 217.7), 'cabeca', 'ok'),
            it('Pós em Neurociência e Comportamento', w('pós', 221.4), 'certificado', 'ok'),
            it('1 de 2 brasileiros no Congresso Internacional de IE (2020)', w('dois', 224.7), 'medalha', 'ok'),
          ]}
        />
      </Palco>
    ),
  },
  {de: 230.7, ate: 235.0, lay: 'A+', el: (de, ate) => <Palco area="topo" ate={ate}><Pilula texto="resultados melhores" ic="grafico" em={w('melhores', 231.8)} /></Palco>},

  // ---------- 6. Tese ----------
  {de: 235.0, ate: 239.4, lay: 'A', el: (de, ate) => <Palco area="topo" ate={ate}><Pilula texto="muito pelo contrário" em={w('muito', 238.0)} cheia={false} /></Palco>},
  {
    de: 239.4,
    ate: 252.6,
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Coluna gap={48}>
          <Texto em={w('trabalha', 240.1)} tamanho={62}>
            O propagandista <Destaque>trabalha muito</Destaque>
          </Texto>
          {[
            [
              ['amostra', 'produto', w('produto', 241.4)],
              ['grafico', 'mercado', w('mercado', 242.3)],
              ['medico', 'médico', w('médico', 243.7)],
            ],
            [
              ['alvo', 'cota', w('cota', 244.4)],
              ['relogio', 'pressão', w('pressão', 245.6)],
              ['roteiro', 'relatórios', w('relatórios', 246.7)],
            ],
            [
              ['copiar', 'burocracia', w('burocracia', 248.1)],
              ['lampada', 'estratégia', w('estratégia', 250.5)],
              ['calendario', 'cada ciclo', w('ciclo', 252.1)],
            ],
          ].map((linha, i) => (
            <Fila key={i} gap={90}>
              {linha.map(([ic, r, em]) => (
                <Ic key={r as string} nome={ic as Parameters<typeof Ico>[0]['nome']} em={em as number} tamanho={120} rotulo={r as string} tamRotulo={34} style={{width: 200}} />
              ))}
            </Fila>
          ))}
        </Coluna>
      </Palco>
    ),
  },
  {de: 252.6, ate: 257.3, lay: 'A+', el: (de, ate) => <Palco area="topo" ate={ate}><Pilula texto="fazer diferente" ic="lampada" em={w('diferente', 256.6)} /></Palco>},
  {
    de: 257.3,
    ate: 263.5,
    lay: 'C',
    semLegenda: true,
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna gap={34}>
          <Foto src="depoimentos/einstein.jpg" em={w('Albert', 257.8)} largura={360} altura={430} giro={-3} pb />
          <Texto em={w('Einstein', 258.1)} tamanho={40} cor="suave">Albert Einstein</Texto>
          <Titulo
            tamanho={66}
            destaque={['mesma', 'coisa', 'diferentes.']}
            partes={frase('“Insanidade é continuar fazendo a mesma coisa e esperar resultados diferentes.”', [
              w('insanidade', 258.7),
              w('é', 259.4),
              w('continuar', 259.9),
              w('fazendo', 260.2),
              w('a', 260.6),
              w('mesma', 260.7),
              w('coisa', 260.9),
              w('e', 261.4),
              w('esperar', 261.8),
              w('resultados', 262.2),
              w('diferentes', 262.7),
            ])}
          />
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 263.5,
    ate: 275.5,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Barras
          tamanho={38}
          barras={[
            {rotulo: 'Preparação técnica: o laboratório já faz', ic: 'livro', de: 0, para: 1, em: w('laboratório', 266.9)},
            {rotulo: 'Comportamental: fica por sua conta', ic: 'cabeca', de: 0, para: 0.3, em: w('conta', 272.1), acesa: true},
          ]}
        />
      </Palco>
    ),
  },
  {de: 275.5, ate: 279.1, lay: 'A', el: (de, ate) => <Palco area="topo" ate={ate}><Pilula texto="informação ≠ diferencial" ic="amostra" em={w('informação', 276.3)} cheia={false} tamanho={42} /></Palco>},
  {
    de: 279.1,
    ate: 285.9,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Coluna gap={14}>
          <Texto em={w('concorrente', 279.4)} tamanho={40} cor="suave">o concorrente também tem:</Texto>
          <Fila gap={60}>
            <Ic nome="livro" em={w('estudos', 280.9)} tamanho={110} selo="ok" emSelo={w('estudos', 280.9) + 0.2} rotulo="estudos" tamRotulo={30} />
            <Ic nome="amostra" em={w('produto', 282.1)} tamanho={110} selo="ok" emSelo={w('produto', 282.1) + 0.2} rotulo="produto" tamRotulo={30} />
            <Ic nome="play" em={w('treinamento', 282.9)} tamanho={110} selo="ok" emSelo={w('treinamento', 282.9) + 0.2} rotulo="treinamento" tamRotulo={30} />
            <Ic nome="roteiro" em={w('script', 283.8)} tamanho={110} selo="ok" emSelo={w('script', 283.8) + 0.2} rotulo="script" tamRotulo={30} />
          </Fila>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 285.9,
    ate: 296.8,
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Coluna gap={54}>
          <Texto em={w('mesmas', 288.7)} tamanho={58}>
            as <Destaque>mesmas</Destaque> informações
          </Texto>
          <Fila gap={50}>
            {[0, 1, 2, 3].map((i) => (
              <Ic key={i} nome="roteiro" em={w('todo', 286.9) + i * 0.15} tamanho={140} estado={i === 3 ? 'normal' : 'apagado'} acende={i === 3 ? w('forma', 291.9) : undefined} />
            ))}
          </Fila>
          <Texto em={w('diferencial', 290.2)} tamanho={58}>
            o diferencial é <Destaque>como você usa</Destaque>
          </Texto>
          <Pilula texto="para gerar valor" ic="grafico" em={w('gerar', 294.9)} />
        </Coluna>
      </Palco>
    ),
  },

  // ---------- 7. Expositiva × consultiva ----------
  {
    de: 296.8,
    ate: 299.4,
    lay: 'C',
    semLegenda: true,
    el: (de, ate) => (
      <Palco area="cheia" ate={ate}>
        <Corte emA={de + 0.3} emCorte={w('propaganda', 298.2)} emB={w('consultiva', 298.5)} />
      </Palco>
    ),
  },
  {
    de: 299.4,
    ate: 330.2,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate} style={{top: 205, height: 340}}>
        <Sequencia
          tamanho={46}
          titulos={[
            ['PROPAGANDA EXPOSITIVA', w('expositiva', 299.8), false],
            ['PROPAGANDA CONSULTIVA', w('consultiva', 312.6)],
          ]}
          itens={[
            it('Começa pelo produto', w('produto', 301.0), 'amostra', 'apagado'),
            it('Segue o script como veio', w('segue', 301.8), 'roteiro', 'apagado'),
            it('Pergunta só para preencher', w('perguntas', 304.4), 'pergunta', 'apagado'),
            it('Deixa a amostra e vai embora', w('amostras', 307.5), 'porta', 'apagado'),
            it('Começa pela prática clínica', w('prática', 314.2), 'medico'),
            it('Script + o seu tempero', w('tempero', 318.4), 'lampada'),
            it('Sabe o que precisa descobrir', w('descobrir', 321.0), 'alvo'),
            it('Pergunta com intenção', w('intenção', 322.9), 'pergunta'),
            it('Escuta para entender', w('escuta', 324.6), 'orelha'),
            it('O médico raciocina junto', w('raciocinar', 328.5), 'peca'),
          ]}
        />
      </Palco>
    ),
  },
  {
    de: 330.2,
    ate: 338.1,
    lay: 'A+',
    el: (de, ate) => (
      <>
        <Palco area="topo" ate={ate}>
          <Pilula texto="interesse real" ic="coracao" em={w('interesse', 332.2)} cheia={false} />
        </Palco>
        <Palco area="tronco" ate={ate}>
          <Fila style={{height: '100%', alignItems: 'center'}}>
            <Pilula texto="o segredo" ic="cadeado" em={w('segredo', 337.3) - 0.3} />
          </Fila>
        </Palco>
      </>
    ),
  },
  {
    de: 338.1,
    ate: 345.6,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Coluna gap={6}>
          <Ondas em={w('fala', 339.6)} modo="parede" ate={ate} />
          <Texto em={w('paredes', 343.1)} tamanho={36} cor="suave">falar para as paredes</Texto>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 345.6,
    ate: 350.8,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" ate={ate}>
        <Coluna gap={6}>
          <Ondas em={w('escuta', 346.9)} modo="escuta" ate={ate} />
          <Texto em={w('confiança', 349.9)} tamanho={36} cor="destaque">escuta e conquista a confiança</Texto>
        </Coluna>
      </Palco>
    ),
  },
  {
    // depoimentos: ponto da copy, logo depois de "...conquistar a confiança do médico"
    de: 350.8,
    ate: 362.4,
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Depoimentos tempos={[de + 0.6, de + 3.3, de + 6.0, de + 8.6]} />
      </Palco>
    ),
  },
  {de: 362.4, ate: 365.4, lay: 'A+', el: (de, ate) => <Palco area="topo" ate={ate}><Pilula texto="o médico confia em você" ic="coracao" em={w('confia', 363.7)} cheia={false} tamanho={42} /></Palco>},
  {
    de: 365.4,
    ate: 379.6,
    lay: 'C',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna gap={40}>
          <Texto em={w('copiar', 366.3)} tamanho={56}>
            o concorrente pode <Destaque>copiar</Destaque>:
          </Texto>
          <Fila gap={24}>
            <Copia ic="amostra" rotulo="o produto" em={w('produto', 366.7)} />
            <Copia ic="livro" rotulo="o estudo" em={w('estudo', 368.5)} />
            <Copia ic="roteiro" rotulo="as informações" em={w('informações', 370.1)} />
            <Copia ic="balao" rotulo="os argumentos" em={w('argumentos', 372.5)} />
          </Fila>
          <div style={{position: 'relative', marginTop: 30}}>
            <Brilho em={w('relação', 376.3)} tamanho={720} />
            <Fila gap={10} style={{alignItems: 'center'}}>
              <Ic nome="propagandista" em={w('relação', 376.3)} tamanho={130} estado="aceso" />
              <Ic nome="coracao" em={w('confiança', 377.0)} tamanho={110} estado="aceso" />
              <Ic nome="medico" em={w('relação', 376.3)} tamanho={130} estado="aceso" />
              <Ic nome="cadeado" em={w('construiu', 378.3)} tamanho={90} />
            </Fila>
          </div>
          <Texto em={w('relação', 376.3)} tamanho={52}>
            mas não copia a <Destaque>relação de confiança</Destaque>
          </Texto>
        </Coluna>
      </Palco>
    ),
  },

  // ---------- 8. As 4 competências ----------
  {de: 379.6, ate: 391.9, lay: 'A', el: (de, ate) => <Palco area="topo" ate={ate}><Pilula texto="na sua rotina" ic="calendario" em={w('rotina', 390.1)} cheia={false} /></Palco>},
  {
    de: 391.9,
    ate: 397.9,
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Coluna gap={60}>
          <Texto em={w('quatro', 393.2)} tamanho={62}>
            as <Destaque>4 competências</Destaque>
          </Texto>
          <Fila gap={90}>
            <Ic nome="cabeca" em={w('competências', 393.7)} tamanho={160} acende={w('essenciais', 395.5)} rotulo="1" tamRotulo={50} />
            <Ic nome="balao" em={w('competências', 393.7) + 0.15} tamanho={160} rotulo="2" tamRotulo={50} />
          </Fila>
          <Fila gap={90}>
            <Ic nome="pergunta" em={w('competências', 393.7) + 0.3} tamanho={160} rotulo="3" tamRotulo={50} />
            <Ic nome="orelha" em={w('competências', 393.7) + 0.45} tamanho={160} rotulo="4" tamRotulo={50} />
          </Fila>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 397.9,
    ate: 414.9,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Coluna gap={18}>
          <Competencia n="01" nome="Inteligência emocional" ic="cabeca" em={de + 0.6} />
          <Fila gap={40} style={{alignItems: 'center'}}>
            <Ic nome="pergunta" em={w('pergunta', 400.6)} tamanho={86} estado="aceso" apaga={w('pressão', 409.4)} rotulo="pergunta certa" tamRotulo={28} />
            <Ic nome="balao" em={w('técnicas', 401.9)} tamanho={86} estado="aceso" apaga={w('pressão', 409.4)} rotulo="técnicas" tamRotulo={28} />
            <Ic nome="peca" em={w('conduzir', 405.4)} tamanho={86} estado="aceso" apaga={w('pressão', 409.4)} rotulo="conduzir" tamRotulo={28} />
            <Medidor em={w('gestão', 408.4)} para={0.95} rotulo="pressão" tamanho={230} />
          </Fila>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 414.9,
    ate: 425.0,
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Coluna gap={50}>
          <Texto em={w('tumultuado', 415.6)} tamanho={64}>
            um dia <Destaque>tumultuado</Destaque>
          </Texto>
          <Fila gap={60}>
            {[0, 1, 2].map((i) => (
              <Ic key={i} nome="predio" em={w('três', 417.4) + i * 0.18} tamanho={190} selo="x" emSelo={w('nenhum', 419.2) + i * 0.15} />
            ))}
          </Fila>
          <Pilula texto="cobrança pelos resultados" ic="grafico" em={w('cobrança', 421.5)} />
          <Ic nome="porta" em={w('entra', 423.8)} tamanho={130} estado="aceso" rotulo="você entra no consultório" tamRotulo={38} />
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 425.0,
    ate: 433.0,
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" ate={ate}>
        <Pensamentos
          em={de + 0.1}
          baloes={[
            {ic: 'alvo', rotulo: 'a cota', em: w('cota', 427.5)},
            {ic: 'calendario', rotulo: 'próximo contato', em: w('contato', 428.5)},
            {ic: 'roteiro', rotulo: 'o que apresentar', em: w('apresentar', 430.6)},
            {ic: 'x', rotulo: 'não pode dar errado', em: w('errado', 432.6) - 0.2},
          ]}
        />
      </Palco>
    ),
  },
  {
    de: 433.0,
    ate: 441.2,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Barras
          tamanho={44}
          barras={[
            {rotulo: 'fala mais', ic: 'megafone', de: 0.45, para: 0.95, em: w('fala', 437.7), acesa: true},
            {rotulo: 'escuta menos', ic: 'orelha', de: 0.45, para: 0.08, em: w('escuta', 438.4)},
          ]}
        />
      </Palco>
    ),
  },
  {de: 441.2, ate: 456.5, lay: 'A', el: (de, ate) => <Palco area="topo" ate={ate}><Pilula texto="inteligência emocional" ic="cabeca" em={w('inteligência', 447.7)} /></Palco>},
  {
    de: 456.5,
    ate: 465.6,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Coluna gap={18}>
          <Competencia n="02" nome="Comunicação eficaz" ic="balao" em={de + 0.6} />
          <Fila gap={70} style={{alignItems: 'center'}}>
            <Ic nome="megafone" em={w('convencer', 459.1)} tamanho={110} estado="apagado" rotulo="convencer" tamRotulo={34} />
            <Texto em={w('influenciar', 460.3)} tamanho={70} cor="destaque">≠</Texto>
            <Ic nome="peca" em={w('influenciar', 460.3)} tamanho={110} estado="aceso" rotulo="influenciar" tamRotulo={34} />
          </Fila>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 465.6,
    ate: 468.8,
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Coluna gap={30}>
          <Texto em={w('cabo', 466.1)} tamanho={64}>
            um <Destaque>cabo de guerra</Destaque>
          </Texto>
          <CaboDeGuerra em={w('cabo', 466.1)} vence={w('ganha', 467.2)} cai={w('perde', 468.2) - 0.3} />
        </Coluna>
      </Palco>
    ),
  },
  // pedido: em "Mas a propaganda médica tem um lado que sempre perde", a câmera volta para o expert
  {de: 468.8, ate: 473.8, lay: 'A+', el: (de, ate) => <Palco area="topo" ate={ate}><Pilula texto="quem perde é você" em={w('caso', 472.9)} cheia={false} /></Palco>},
  {
    de: 473.8,
    ate: 493.1,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Sequencia
          tamanho={46}
          itens={[
            it('Entende quem está do outro lado', w('entende', 475.5), 'medico'),
            it('Constrói a conversa junto', w('constrói', 477.5), 'peca'),
            it('Não é só falar bem', w('falar', 483.4), 'megafone', 'x'),
            it('Percebe como o médico responde', w('perceber', 484.3), 'orelha', 'ok'),
            it('Ajusta o verbal e o não verbal', w('ajustar', 486.7), 'balao', 'ok'),
            it('Entende perfis comportamentais', w('perfis', 491.5), 'perfil', 'ok'),
          ]}
        />
      </Palco>
    ),
  },
  {de: 493.1, ate: 499.8, lay: 'A+', el: (de, ate) => <Palco area="topo" ate={ate}><Pilula texto="gerar valor para o médico" ic="medico" em={w('valor', 495.1)} cheia={false} tamanho={42} /></Palco>},
  {
    de: 499.8,
    ate: 513.8,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Coluna gap={22}>
          <Competencia n="03" nome="Perguntas intencionais" ic="pergunta" em={de + 0.6} />
          <Fila gap={22} style={{alignItems: 'center'}}>
            <Ic nome="megafone" em={w('falar', 504.8)} tamanho={96} estado="apagado" rotulo="o que falar" tamRotulo={28} />
            <Seta em={w('descobrir', 508.1)} />
            <Ic nome="alvo" em={w('descobrir', 508.1)} tamanho={96} estado="aceso" rotulo="o que descobrir" tamRotulo={28} />
            <Seta em={w('construir', 510.3)} />
            <Ic nome="pergunta" em={w('construir', 510.3)} tamanho={96} estado="aceso" rotulo="a pergunta" tamRotulo={28} />
            <Seta em={w('informação', 513.1) - 0.3} />
            <Ic nome="lampada" em={w('informação', 513.1) - 0.3} tamanho={96} estado="aceso" rotulo="a informação" tamRotulo={28} />
          </Fila>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 513.8,
    ate: 528.1,
    lay: 'C',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna gap={60}>
          <Fila gap={40} style={{alignItems: 'center'}}>
            <Ic nome="pergunta" em={w('ruim', 514.6)} tamanho={170} estado="apagado" selo="x" emSelo={w('nada', 517.3)} rotulo="pergunta ruim" tamRotulo={42} />
            <Texto em={w('resposta', 515.8)} tamanho={40} cor="apagado" style={{width: 300}}>resposta que não ajuda</Texto>
          </Fila>
          <Fila gap={40} style={{alignItems: 'center'}}>
            <Ic nome="pergunta" em={w('boa', 518.1)} tamanho={170} estado="aceso" rotulo="boa pergunta" tamRotulo={42} />
            <Ic nome="medico" em={w('revelar', 519.9)} tamanho={170} estado="aceso" rotulo="o médico revela" tamRotulo={42} />
          </Fila>
          <Pilula texto="e a sua próxima visita" ic="calendario" em={w('próxima', 527.3) - 0.4} />
        </Coluna>
      </Palco>
    ),
  },
  {de: 528.1, ate: 534.3, lay: 'A', el: (de, ate) => <Palco area="topo" ate={ate}><Pilula texto="3 pilares" em={w('três', 533.1)} /></Palco>},
  ...(() => {
    const pilares = [
      {ic: 'pino' as const, titulo: 'Contextualização', sub: 'prática clínica, rotina, visita anterior', em: w('contextualização', 535.2) - 0.6},
      {ic: 'pessoa' as const, titulo: 'Foco no paciente', sub: 'não no produto nem na marca', em: w('paciente', 549.3) - 0.8},
      {ic: 'alvo' as const, titulo: 'Especificidade', sub: 'uma necessidade real', em: w('especificidade', 558.8) - 0.6},
    ];
    const focos = [w('primeiro', 534.4), w('segundo', 547.7), w('terceiro', 557.8)];
    const cena = (de: number, ate: number, entra: boolean): CenaDef => ({
      de,
      ate,
      lay: 'C',
      tema: 'branco',
      el: () => (
        <Palco area="cheia" tema="branco" de={entra ? de : undefined} ate={ate}>
          <Pilares pilares={pilares} atual={focos} />
        </Palco>
      ),
    });
    return [
      cena(534.3, 543.6, true),
      {de: 543.6, ate: 547.6, lay: 'A', el: (de: number, ate: number) => <Palco area="topo" ate={ate}><Pilula texto="prepara o terreno" ic="pino" em={w('prepara', 544.5)} cheia={false} /></Palco>},
      cena(547.6, 565.1, true),
      {de: 565.1, ate: 570.2, lay: 'A', el: (de: number, ate: number) => <Palco area="topo" ate={ate}><Pilula texto="conheça a prática clínica" ic="medico" em={w('conhecer', 566.2)} cheia={false} tamanho={42} /></Palco>},
    ] as CenaDef[];
  })(),
  {de: 570.2, ate: 577.2, lay: 'A', el: (de, ate) => <Palco area="topo" ate={ate}><Pilula texto="04 · Escuta ativa" ic="orelha" em={w('escuta', 571.2)} /></Palco>},
  {
    de: 577.2,
    ate: 587.3,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Sequencia
          tamanho={46}
          itens={[
            it('O médico está falando…', w('médico', 579.1), 'medico'),
            it('…e você pensa no próximo argumento', w('pensando', 581.6), 'balao', 'apagado'),
            it('Só esperando a sua vez de falar', w('esperando', 585.5), 'relogio', 'apagado'),
          ]}
        />
      </Palco>
    ),
  },
  {
    de: 587.3,
    ate: 601.9,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" ate={ate}>
        <Sequencia
          tamanho={46}
          titulos={[['ESCUTAR DE VERDADE', w('escutar', 587.3)]]}
          itens={[
            it('Prestar atenção no que ele diz', w('prestar', 588.6), 'orelha', 'ok'),
            it('Perceber os detalhes', w('perceber', 591.3), 'lampada', 'ok'),
            it('Identificar o que ele precisa', w('identificar', 595.2), 'alvo', 'ok'),
            it('Decidir o que falar depois', w('decidir', 599.8), 'balao', 'ok'),
          ]}
        />
      </Palco>
    ),
  },
  {
    // as 4 competências se conectando como um caminho (roadmap), com o boneco caminhando
    de: 601.9,
    ate: 620.9,
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Roadmap
          em={w('conectar', 604.7) - 0.6}
          altura={880}
          paradas={[
            {n: '1 · Inteligência emocional', ic: 'cabeca', rotulo: 'estar presente', em: w('inteligência', 606.0)},
            {n: '2 · Comunicação', ic: 'balao', rotulo: 'se ajustar ao médico', em: w('comunicação', 608.3)},
            {n: '3 · Perguntas', ic: 'pergunta', rotulo: 'descobrir o que importa', em: w('perguntas', 612.6)},
            {n: '4 · Escuta ativa', ic: 'orelha', rotulo: 'entender o que fazer', em: w('escutar', 617.0)},
          ]}
        />
      </Palco>
    ),
  },
  {
    de: 620.9,
    ate: 626.7,
    lay: 'C',
    semLegenda: true,
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna gap={60}>
          <Ic nome="megafone" em={w('expositiva', 622.6)} tamanho={110} estado="apagado" />
          <Titulo tamanho={74} partes={frase('expositiva e monótona', [w('expositiva', 622.6), w('e', 623.3), w('monótona', 623.4)])} style={{color: '#9fb0c6', textDecoration: 'line-through'}} />
          <Texto em={w('de', 624.0)} tamanho={50} cor="suave">×</Texto>
          <Titulo tamanho={96} destaque={['consultiva', 'atraente.']} partes={frase('consultiva e atraente.', [w('consultiva', 624.8), w('e', 625.7), w('atraente', 626.0)])} />
          <Ic nome="orelha" em={w('consultiva', 624.8)} tamanho={110} estado="aceso" />
        </Coluna>
      </Palco>
    ),
  },

  // ---------- 9. Virada ----------
  {
    de: 626.7,
    ate: 638.3,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Sequencia
          tamanho={48}
          titulos={[['NENHUMA DEPENDE DE', w('nenhuma', 627.6)]]}
          itens={[
            it('Conhecer mais o produto', w('produto', 630.6) - 0.3, 'amostra', 'x'),
            it('Decorar mais um script', w('decorar', 632.3), 'roteiro', 'x'),
            it('Mais um treinamento técnico', w('treinamento', 637.2), 'play', 'x'),
          ]}
        />
      </Palco>
    ),
  },
  {
    de: 638.3,
    ate: 650.0,
    lay: 'A',
    el: (de, ate) => (
      <Palco area="topo" ate={ate}>
        <Fila gap={24} style={{alignItems: 'center'}}>
          <Pilula texto="entender" ic="lampada" em={w('entende', 641.4)} cheia={false} />
          <Pilula texto="praticar" ic="lapis" em={w('praticar', 644.6)} />
        </Fila>
      </Palco>
    ),
  },
  {
    de: 650.0,
    ate: 653.9,
    lay: 'C',
    tema: 'branco',
    semLegenda: true,
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Coluna gap={40}>
          <Titulo tamanho={60} partes={frase('Aqui tem uma grande questão:', [w('aqui', 650.0), w('tem', 650.3), w('uma', 650.7), w('grande', 650.8), w('questão', 651.0)])} />
          <Titulo
            tamanho={118}
            destaque={['desenvolver']}
            partes={frase('Como desenvolver essas competências?', [w('como', 651.6), w('desenvolver', 651.9), w('essas', 652.7), w('competências', 653.1)])}
          />
        </Coluna>
      </Palco>
    ),
  },
  {de: 653.9, ate: 662.1, lay: 'A', el: (de, ate) => <Palco area="topo" ate={ate}><Pilula texto="entender é só o 1º passo" ic="pino" em={w('entender', 660.1)} cheia={false} tamanho={42} /></Palco>},
  {
    de: 662.1,
    ate: 666.0,
    lay: 'C',
    semLegenda: true,
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna gap={40}>
          <Titulo tamanho={60} partes={frase('A pergunta é:', [w('a', 662.1), w('pergunta', 662.3), w('é', 662.7)])} />
          <Titulo
            tamanho={100}
            destaque={['na', 'prática?']}
            partes={frase('Como eu posso desenvolver essas competências na prática?', [
              w('como', 663.2),
              w('eu', 663.5),
              w('posso', 663.6),
              w('desenvolver', 663.8),
              w('essas', 664.6),
              w('competências', 664.8),
              w('na', 665.2),
              w('prática', 665.4),
            ])}
          />
        </Coluna>
      </Palco>
    ),
  },

  // ---------- 10. Produto ----------
  {
    de: 666.0,
    ate: 682.9,
    lay: 'C',
    el: (de, ate) => (
      <Palco area="cheia" ate={ate}>
        <Brilho em={w('Meeting', 669.1)} tamanho={1000} style={{top: '16%'}} />
        <Coluna gap={42}>
          <Texto em={w('responder', 666.5)} tamanho={46} cor="suave">
            para responder essa pergunta, eu criei o
          </Texto>
          <Logo em={w('Meeting', 669.1)} largura={860} />
          <Fila gap={30}>
            <Numero em={w('quatro', 673.4)} para={4} sufixo="h" rotulo="de certificação" tamanho={120} />
            <Numero em={w('quatro', 674.8)} para={4} rotulo="aulas" tamanho={120} />
          </Fila>
          <Passos
            em={w('desenvolver', 676.1) - 0.3}
            passos={[
              {ic: 'cabeca', rotulo: 'Inteligência emocional', em: w('desenvolver', 676.1)},
              {ic: 'balao', rotulo: 'Comunicação eficaz', em: w('desenvolver', 676.1) + 0.5},
              {ic: 'pergunta', rotulo: 'Perguntas estratégicas', em: w('desenvolver', 676.1) + 1.0},
              {ic: 'orelha', rotulo: 'Escuta ativa', em: w('desenvolver', 676.1) + 1.5},
            ]}
          />
          <Pilula texto="aplicar na prática, na sua rotina" ic="lapis" em={w('aplicar', 679.7)} cheia={false} tamanho={40} />
        </Coluna>
      </Palco>
    ),
  },
  {de: 682.9, ate: 684.7, lay: 'A+'},
  {
    de: 684.7,
    ate: 701.8,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Aulas
          em={w('acesso', 685.5)}
          aulas={[
            {titulo: 'Inteligência emocional', ic: 'cabeca', em: w('1', 691.5)},
            {titulo: 'Comunicação eficaz', ic: 'balao', em: w('2', 694.1)},
            {titulo: 'Perguntas intencionais e estratégicas', ic: 'pergunta', em: w('3', 696.7)},
            {titulo: 'Escuta ativa', ic: 'orelha', em: w('4', 699.6)},
          ]}
        />
      </Palco>
    ),
  },
  {
    de: 701.8,
    ate: 710.2,
    lay: 'A',
    el: (de, ate) => (
      <Palco area="tronco" ate={ate}>
        <Fila gap={26} style={{alignItems: 'center', height: '100%'}}>
          <Relogio em={w('quatro', 702.5)} dur={1.2} texto="4h" tamanho={150} />
          <Texto em={w('ritmo', 704.8)} tamanho={46}>no seu ritmo</Texto>
        </Fila>
      </Palco>
    ),
  },
  {
    de: 710.2,
    ate: 724.8,
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate} style={{top: 200, height: 1000}}>
        <AreaMembros
          em={w('dentro', 710.5)}
          emBotao={w('clica', 720.9)}
          emClique={w('aqui', 721.2)}
          aulas={[
            {titulo: 'Inteligência emocional', ic: 'cabeca', em: w('primeira', 714.2)},
            {titulo: 'Comunicação eficaz', ic: 'balao', em: w('segunda', 715.4)},
            {titulo: 'Perguntas intencionais', ic: 'pergunta', em: w('terceira', 716.0)},
            {titulo: 'Escuta ativa', ic: 'orelha', em: w('quarta', 717.5)},
          ]}
        />
      </Palco>
    ),
  },
  {
    de: 724.8,
    ate: 738.2,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Bonus
          em={w('além', 724.8) + 0.4}
          itens={[
            {ic: 'lapis', rotulo: '4 exercícios práticos', em: w('exercícios', 726.9)},
            {ic: 'livro', rotulo: 'Guia completo', em: w('guia', 732.6)},
            {ic: 'pergunta', rotulo: 'Guia de perguntas', em: w('guia', 735.0)},
          ]}
        />
      </Palco>
    ),
  },

  // ---------- 11. CTA ----------
  {de: 738.2, ate: 748.0, lay: 'A', el: (de, ate) => <Palco area="topo" ate={ate}><Pilula texto="eu quero te convidar" em={w('convidar', 746.0)} cheia={false} /></Palco>},
  {
    de: 748.0,
    ate: 753.033,
    lay: 'A+',
    semLegenda: true, // o botão já diz a ação; a legenda ocuparia o mesmo lugar
    el: () => (
      <>
        <Palco area="topo">
          <Fila style={{justifyContent: 'center'}}>
            <Logo em={w('Meeting', 751.2)} largura={420} />
          </Fila>
        </Palco>
        <Palco area="tronco" style={{top: 1170, height: 240}}>
          <BotaoCTA em={w('botão', 748.3)} texto="Quero conhecer o Meeting" />
        </Palco>
      </>
    ),
  },
];

