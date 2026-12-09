import React from 'react';
import {FONTE, w} from './base';
import type {Layout} from './camera';
import {Bonus, LinhaIcones} from './especiais';
import {Abate, Caixa, Ciclo3, Duo, Ligacao, Loop, Medicos, Metodos, Perfis, PilulaApaga, Preco, Seta} from './novas';
import {Barras, Bonecos, BotaoCTA, Brilho, Coluna, Depoimentos, Entra, Fila, Ic, Logo, Numero, Palco, Pilula, Roadmap, Sequencia, Texto, Titulo, frase, it} from './pecas';
import {Destaque} from './tema';

export type CenaDef = {
  de: number;
  ate: number;
  lay: Layout;
  tema?: 'azul' | 'branco'; // só para tela cheia (C)
  semLegenda?: boolean; // quando o próprio texto da cena já é a fala
  el?: (de: number, ate: number) => React.ReactNode;
};

// Timeline do plano.md (# entre parênteses). Os limites das cenas caem nas emendas do corte;
// todo gatilho vem da palavra falada, via w('palavra', perto).
export const CENAS: CenaDef[] = [
  // ---------- 1. Gancho ----------
  {de: 0, ate: 5.9, lay: 'A+'}, // (1) só o rosto
  {
    de: 5.9, // (2)
    ate: 7.83,
    lay: 'A',
    el: (de, ate) => (
      <Palco area="topo" ate={ate}>
        <Duo em={w('diferencia', 6.2)} emPergunta={w('cada', 6.7)} />
      </Palco>
    ),
  },
  {
    de: 7.83, // (3)
    ate: 13.3,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Coluna gap={18}>
          <Texto em={w('vocês', 8.0)} tamanho={40} cor="suave">
            vocês dois:
          </Texto>
          <Fila gap={60} style={{alignItems: 'flex-start'}}>
            <Ic nome="amostra" em={w('produto', 8.8)} tamanho={120} estado="aceso" rotulo="produto" tamRotulo={34} />
            <Ic nome="alvo" em={w('cotas', 9.5)} tamanho={120} estado="aceso" rotulo="cotas" tamRotulo={34} />
            <Ic nome="porta" em={w('visitas', 10.4)} tamanho={120} estado="aceso" rotulo="visitas" tamRotulo={34} />
            <Ic nome="livro" em={w('treinamento', 11.9)} tamanho={120} estado="aceso" rotulo="treinamento" tamRotulo={34} />
          </Fila>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 13.3, // (4)
    ate: 16.03,
    lay: 'C',
    tema: 'azul',
    semLegenda: true,
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna gap={90}>
          <Titulo
            tamanho={96}
            destaque={['diferencial']}
            partes={frase('Qual é o diferencial de cada um?', [w('qual', 13.6), w('é', 14.1), w('o', 14.2), w('diferencial', 14.3), w('de', 14.9), w('cada', 15.0), w('um', 15.2)])}
          />
          <Bonecos em={w('qual', 13.6)} n={5} aceso={2} emAceso={w('diferencial', 14.3)} altura={300} />
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 16.03, // (5)
    ate: 22.27,
    lay: 'A',
    el: () => (
      <>
        <Palco area="topo" ate={w('forma', 19.8) - 0.1}>
          <Fila style={{alignItems: 'center', height: '100%'}}>
            <Caixa em={w('vende', 17.9)}>
              <Ic nome="grafico" em={w('vende', 17.9)} tamanho={70} estado="aceso" selo="x" emSelo={w('mais', 18.3)} />
              <span style={{fontFamily: FONTE, fontSize: 36, color: '#fff'}}>quem vende mais</span>
            </Caixa>
          </Fila>
        </Palco>
        <Palco area="topo" ate={22.27}>
          <Pilula texto="a forma de trabalhar" ic="lapis" em={w('forma', 19.8)} />
        </Palco>
      </>
    ),
  },

  // ---------- 2. O automático ----------
  {de: 22.27, ate: 26.83, lay: 'A+', el: (de, ate) => <Palco area="topo" ate={ate}><Pilula texto="um jeito de fazer" ic="maleta" em={w('jeito', 25.2)} cheia={false} /></Palco>}, // (6)
  {
    de: 26.83, // (7)
    ate: 36.03,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Fila gap={46} style={{height: '100%', alignItems: 'center'}}>
          <Ic nome="porta" em={w('visita', 28.5)} tamanho={120} selo="ok" emSelo={w('visita', 28.5) + 0.4} acende={w('importante', 35.2)} rotulo="começar a visita" tamRotulo={30} />
          <Ic nome="balao" em={w('falar', 29.7)} tamanho={120} selo="ok" emSelo={w('falar', 29.7) + 0.4} acende={w('importante', 35.2)} rotulo="o que falar" tamRotulo={30} />
          <Ic nome="maleta" em={w('materiais', 31.0)} tamanho={120} selo="ok" emSelo={w('materiais', 31.0) + 0.4} acende={w('importante', 35.2)} rotulo="os materiais" tamRotulo={30} />
          <Ic nome="amostra" em={w('apresentar', 32.9)} tamanho={120} selo="ok" emSelo={w('produto', 33.8)} acende={w('importante', 35.2)} rotulo="apresentar o produto" tamRotulo={30} />
        </Fila>
      </Palco>
    ),
  },
  {
    de: 36.03, // (8) parte 1
    ate: 39.25,
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate + 1}>
        <Coluna gap={40}>
          <Loop em={w('problema', 36.2)} emApaga={w('piloto', 39.3)} itens={['porta', 'balao', 'maleta', 'amostra']} />
          <div style={{height: 92}} />
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 39.25, // (8) parte 2: o título já é a fala
    ate: 40.17,
    lay: 'C',
    tema: 'branco',
    semLegenda: true,
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" ate={ate}>
        <Coluna gap={40}>
          <Loop em={w('problema', 36.2)} emApaga={w('piloto', 39.3)} itens={['porta', 'balao', 'maleta', 'amostra']} />
          <Texto em={w('piloto', 39.3)} tamanho={84}>
            no <Destaque>piloto automático</Destaque>
          </Texto>
        </Coluna>
      </Palco>
    ),
  },

  // ---------- 3. Autoridade e habilidades ----------
  {
    de: 40.17, // (9)
    ate: 47.47,
    lay: 'A',
    el: (de, ate) => (
      <>
        <Palco area="tronco" ate={ate}>
          <Fila gap={28} style={{alignItems: 'center', height: '100%'}}>
            <Numero em={w('16', 41.3)} para={16} tamanho={84} />
            <Texto em={w('anos', 41.7)} tamanho={44} style={{textAlign: 'left'}}>
              anos na indústria
              <br />
              farmacêutica
            </Texto>
          </Fila>
        </Palco>
        <Palco area="topo" ate={ate}>
          <Fila style={{alignItems: 'center', height: '100%'}}>
            <Caixa em={w('time', 44.0)}>
              <Ic nome="grupo" em={w('time', 44.0)} tamanho={64} estado="aceso" />
              <span style={{fontFamily: FONTE, fontSize: 34, color: '#fff'}}>time no campo</span>
            </Caixa>
            <Caixa em={w('mentorados', 45.4)}>
              <Ic nome="pino" em={w('mentorados', 45.4)} tamanho={60} estado="aceso" />
              <span style={{fontFamily: FONTE, fontSize: 34, color: '#fff'}}>mentorados em todo o país</span>
            </Caixa>
          </Fila>
        </Palco>
      </>
    ),
  },
  {
    de: 47.47, // (10–11)
    ate: 61.1,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate} style={{left: 110, width: 860}}>
        <Barras
          tamanho={42}
          barras={[
            {rotulo: 'Conhecimento', ic: 'livro', de: 0, para: 0.9, em: w('bastante', 52.4), acesa: true},
            {rotulo: 'Habilidades', ic: 'peca', de: 0, para: 0.25, em: w('habilidades', 56.2)},
          ]}
        />
      </Palco>
    ),
  },
  {
    de: 61.1, // (12)
    ate: 79.83,
    lay: 'C',
    tema: 'azul',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Sequencia
          tamanho={76}
          titulos={[['VOCÊ CONSEGUE…', w('consegue', 62.2)]]}
          itens={[
            it('perceber o perfil do médico?', w('perfil', 64.0), 'cabeca'),
            it('fazer perguntas sobre a conduta clínica?', w('perguntas', 67.0), 'pergunta'),
            it('perceber quando ele perdeu o interesse?', w('perdeu', 73.4), 'relogio'),
            it('mudar a sua abordagem?', w('mudar', 76.9), 'ciclo'),
          ]}
        />
      </Palco>
    ),
  },

  // ---------- 4. Prova ----------
  {de: 79.83, ate: 84.5, lay: 'A+', el: (de, ate) => <Palco area="topo" ate={ate}><Pilula texto="Propaganda Consultiva" em={w('propaganda', 83.1)} /></Palco>}, // (13)
  {
    de: 84.5, // (14) ponto [DEPOIMENTO] da copy
    ate: 95.6,
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Depoimentos tempos={[0, 2.3, 4.6, 6.9].map((d) => w('propagandistas', 86.7) + d)} />
      </Palco>
    ),
  },

  // ---------- 5. Ponte ----------
  {
    de: 95.6, // (15)
    ate: 103.47,
    lay: 'C',
    tema: 'azul',
    el: (de, ate) => (
      <Palco area="cheia" ate={ate}>
        <Coluna gap={50}>
          <Numero em={w('4', 95.7)} para={4} rotulo="competências que você já conhece" tamanho={150} />
          <Fila gap={80} style={{alignItems: 'flex-start'}}>
            <Ic nome="cabeca" em={w('inteligência', 98.0)} tamanho={130} estado="aceso" selo="ok" emSelo={w('emocional', 98.4)} rotulo="Inteligência emocional" tamRotulo={34} />
            <Ic nome="balao" em={w('comunicação', 99.3)} tamanho={130} estado="aceso" selo="ok" emSelo={w('eficaz', 99.7)} rotulo="Comunicação eficaz" tamRotulo={34} />
          </Fila>
          <Fila gap={80} style={{alignItems: 'flex-start'}}>
            <Ic nome="pergunta" em={w('perguntas', 100.6)} tamanho={130} estado="aceso" selo="ok" emSelo={w('intencionais', 101.7)} rotulo="Perguntas estratégicas e intencionais" tamRotulo={34} />
            <Ic nome="orelha" em={w('escuta', 102.8)} tamanho={130} estado="aceso" selo="ok" emSelo={w('ativa', 103.0)} rotulo="Escuta ativa" tamRotulo={34} />
          </Fila>
        </Coluna>
      </Palco>
    ),
  },
  {de: 103.47, ate: 107.5, lay: 'A', el: (de, ate) => <Palco area="topo" ate={ate}><Pilula texto="o primeiro passo" ic="subir" em={w('primeiro', 105.2)} /></Palco>}, // (16)
  {
    de: 107.5, // (17)
    ate: 113.87,
    lay: 'A+',
    el: () => (
      <>
        <Palco area="topo" ate={w('acompanhamento', 112.8) - 0.1}>
          <Pilula texto="passo a passo" ic="roteiro" em={w('passo', 108.5)} cheia={false} />
        </Palco>
        <Palco area="topo" ate={113.87}>
          <Pilula texto="com acompanhamento" ic="grupo" em={w('acompanhamento', 112.8)} />
        </Palco>
      </>
    ),
  },
  {
    de: 113.87, // (18–19)
    ate: 124.07,
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Brilho em={w('formação', 115.0)} tamanho={900} style={{top: '26%'}} />
        <Coluna gap={70}>
          <Titulo
            tamanho={100}
            destaque={['Consultor']}
            partes={[
              ['Formação', w('formação', 115.0)],
              ['Propagandista', w('propagandista', 115.6)],
              ['Consultor', w('consultor', 116.7)],
            ]}
          />
          <Metodos em={w('dois', 118.4)} nome1={['Conect+', w('conect', 123.1)]} />
        </Coluna>
      </Palco>
    ),
  },

  // ---------- 6. Método Conect+ ----------
  {
    de: 124.07, // (20)
    ate: 132.73,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Coluna gap={0}>
          <Texto em={w('perfis', 126.1)} tamanho={40} cor="suave">
            perfis comportamentais
          </Texto>
          <Perfis em={w('perfis', 126.1)} emAdapta={w('adaptar', 128.4)} />
        </Coluna>
      </Palco>
    ),
  },
  {de: 132.73, ate: 136.37, lay: 'A+', el: (de, ate) => <Palco area="topo" ate={ate}><Pilula texto="não da mesma maneira" ic="copiar" em={w('mesma', 135.6)} cheia={false} /></Palco>}, // (21)
  {
    de: 136.37, // (22)
    ate: 142.3,
    lay: 'C',
    tema: 'azul',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna>
          <Medicos
            medicos={[
              {em: w('tem', 136.3), acende: w('objetividade', 137.3), ic: 'relogio', rotulo: 'quer objetividade'},
              {em: w('tem', 138.4), acende: w('conversar', 139.5), ic: 'balao', rotulo: 'gosta de conversar'},
              {em: w('tem', 140.3), acende: w('objeção', 141.5), ic: 'escudo', rotulo: 'vai direto para a objeção'},
            ]}
          />
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 142.3, // (23)
    ate: 148.83,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Fila gap={50} style={{height: '100%', alignItems: 'center'}}>
          <Ic nome="propagandista" em={w('perceber', 143.8)} tamanho={140} estado="aceso" rotulo="perceber" tamRotulo={34} />
          <Seta em={w('ajustar', 146.6)} largura={110} />
          <Ic nome="alvo" em={w('frente', 145.8)} tamanho={140} acende={w('abordagem', 148.0)} rotulo="ajustar a abordagem" tamRotulo={34} />
        </Fila>
      </Palco>
    ),
  },
  {
    de: 148.83, // (24)
    ate: 153.9,
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Coluna gap={60}>
          <Texto em={w('conect', 149.2)} tamanho={90}>
            Método <Destaque>Conect+</Destaque>
          </Texto>
          <Fila gap={34} style={{alignItems: 'center'}}>
            <Numero em={w('12', 150.7)} para={12} sufixo="h" rotulo="de conteúdo" tamanho={165} />
            <Numero em={w('8', 151.8)} para={8} rotulo="módulos" tamanho={165} />
            <Ic nome="certificado" em={w('certificação', 152.7)} tamanho={170} estado="aceso" rotulo="certificado" tamRotulo={40} />
          </Fila>
        </Coluna>
      </Palco>
    ),
  },

  // ---------- 7. Método Propaganda Consultiva ----------
  {
    de: 153.9, // (25–26)
    ate: 169.7,
    lay: 'C',
    tema: 'azul',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna gap={10} style={{justifyContent: 'flex-start'}}>
          <Titulo
            tamanho={72}
            destaque={['Propaganda', 'Consultiva']}
            partes={[
              ['Método', w('método', 154.9)],
              ['Propaganda', w('propaganda', 155.3)],
              ['Consultiva', w('consultiva', 156.2)],
            ]}
          />
          <Roadmap
            em={w('visita', 158.7)}
            altura={770}
            paradas={[
              {n: '1', ic: 'livro', rotulo: 'Preparação', em: w('prepara', 160.2)},
              {n: '2', ic: 'pergunta', rotulo: 'Diagnóstico', em: w('diagnóstico', 162.5)},
              {n: '3', ic: 'amostra', rotulo: 'Apresentação', em: w('apresentar', 164.5)},
              {n: '4', ic: 'alvo', rotulo: 'Fechamento', em: w('fechamento', 166.6)},
              {n: '5', ic: 'porta', rotulo: 'Pós-visita', em: w('depois', 168.5)},
            ]}
          />
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 169.7, // (27)
    ate: 177.43,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Fila gap={60} style={{height: '100%', alignItems: 'center'}}>
          <Ic nome="balao" em={w('entenda', 170.8)} tamanho={140} estado="aceso" rotulo="entender a conversa" tamRotulo={34} />
          <Texto em={w('vez', 174.1)} tamanho={56} cor="suave">
            em vez de
          </Texto>
          <Ic nome="roteiro" em={w('seguir', 174.9)} tamanho={140} estado="apagado" selo="x" emSelo={w('embora', 176.9)} rotulo="seguir o planejado e ir embora" tamRotulo={30} />
        </Fila>
      </Palco>
    ),
  },
  {
    de: 177.43, // (28)
    ate: 182.27,
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Coluna gap={60}>
          <Texto em={de + 0.1} tamanho={74}>
            Método <Destaque>Propaganda Consultiva</Destaque>
          </Texto>
          <Fila gap={34} style={{alignItems: 'center'}}>
            <Numero em={w('12', 178.5)} para={12} sufixo="h" rotulo="de conteúdo" tamanho={165} />
            <Numero em={w('6', 179.7)} para={6} rotulo="módulos" tamanho={165} />
            <Ic nome="certificado" em={w('certificação', 180.8)} tamanho={170} estado="aceso" rotulo="certificado" tamRotulo={40} />
          </Fila>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 182.27, // (29)
    ate: 189.87,
    lay: 'A',
    el: () => (
      <>
        <Palco area="topo" ate={w('gerar', 188.2) - 0.1}>
          <Pilula texto="mais seguro e confiante" ic="escudo" em={w('seguro', 185.3)} cheia={false} />
        </Palco>
        <Palco area="topo" ate={189.87}>
          <Pilula texto="gerar valor" ic="medalha" em={w('gerar', 188.2)} />
        </Palco>
      </>
    ),
  },

  // ---------- 8. Acompanhamento ----------
  {de: 189.87, ate: 195.97, lay: 'A+', el: (de, ate) => <Palco area="topo" ate={ate}><Pilula texto="não só aulas gravadas" ic="play" em={w('só', 194.5)} cheia={false} /></Palco>}, // (30)
  {
    de: 195.97, // (31)
    ate: 210.17,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Fila gap={70} style={{height: '100%', alignItems: 'center'}}>
          <Coluna gap={16} style={{width: 'auto', height: 'auto'}}>
            <Numero em={w('4', 198.0)} para={4} rotulo="encontros" tamanho={110} />
            <Pilula texto="AO VIVO" ic="play" em={w('vivo', 199.2)} tamanho={34} />
          </Coluna>
          <Ic nome="grupo" em={w('trazer', 202.1)} tamanho={150} acende={w('discutir', 205.4)} rotulo="situações do campo, em grupo" tamRotulo={32} />
        </Fila>
      </Palco>
    ),
  },
  {
    de: 210.17, // (32)
    ate: 216.37,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" ate={ate}>
        <Fila gap={20} style={{height: '100%', alignItems: 'center'}}>
          <Ic nome="gestor" em={w('gestor', 212.0)} tamanho={140} estado="aceso" rotulo="gestor da indústria" tamRotulo={34} />
          <Ligacao em={w('entender', 213.8)} />
          <Ic nome="propagandista" em={w('esperado', 214.7)} tamanho={140} rotulo="o que se espera do propagandista" tamRotulo={30} />
        </Fila>
      </Palco>
    ),
  },
  {
    de: 216.37, // (33)
    ate: 226.99,
    lay: 'C',
    tema: 'azul',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna gap={70}>
          <Fila gap={40} style={{alignItems: 'center'}}>
            <Numero em={w('1', 217.3)} para={1} rotulo="ano de acesso" tamanho={170} />
            <Numero em={w('12', 219.1)} para={12} rotulo="meses de suporte" tamanho={170} />
          </Fila>
          <Coluna gap={20} style={{height: 'auto'}}>
            <Pilula texto="atualizações incluídas" ic="ciclo" em={w('atualização', 221.5)} />
            <Texto em={w('custo', 225.9)} tamanho={50} cor="suave">
              sem nenhum custo adicional
            </Texto>
          </Coluna>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 226.99, // (34)
    ate: 233.46,
    lay: 'A',
    el: (de, ate) => (
      <Palco area="topo" ate={ate}>
        <Ciclo3
          passos={[
            {ic: 'livro', rotulo: 'estudar', em: w('estudar', 229.9)},
            {ic: 'maleta', rotulo: 'campo', em: w('campo', 230.9)},
            {ic: 'livro', rotulo: 'voltar', em: w('voltar', 231.3)},
          ]}
        />
      </Palco>
    ),
  },
  {
    de: 233.46, // (35)
    ate: 240.56,
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Coluna gap={70}>
          <Numero em={w('100', 235.3)} para={100} sufixo="+" rotulo="modelos de perguntas" tamanho={190} />
          <Ic nome="prancheta" em={w('checklist', 239.0)} tamanho={170} estado="aceso" rotulo="checklist de planejamento" tamRotulo={44} />
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 240.56, // (36)
    ate: 248.56,
    lay: 'C',
    tema: 'azul',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna gap={60}>
          <Texto em={w('curso', 242.4)} tamanho={64}>
            curso <Destaque>Entrevista de Sucesso</Destaque>
          </Texto>
          <Bonus
            em={w('bônus', 240.9)}
            itens={[
              {ic: 'predio', rotulo: 'mudança de laboratório', em: w('mudança', 245.0)},
              {ic: 'subir', rotulo: 'promoção interna', em: w('promoção', 246.7)},
            ]}
          />
        </Coluna>
      </Palco>
    ),
  },

  // ---------- 9. Oferta ----------
  {de: 248.56, ate: 252.4, lay: 'A+'}, // (37) falando direto
  {
    de: 252.4, // (38)
    ate: 262.33,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Coluna gap={10}>
          <Pilula texto="condição especial" em={w('condição', 256.8)} tamanho={36} />
          <Fila gap={40} style={{alignItems: 'center'}}>
            <Ic nome="certificado" em={w('certificação', 253.7)} tamanho={120} estado="aceso" rotulo="certificação de 4 horas" tamRotulo={32} />
            <Seta em={w('continuar', 258.3)} largura={100} />
            <Ic nome="medalha" em={w('formação', 260.2)} tamanho={120} estado="aceso" rotulo="Formação Propagandista Consultor" tamRotulo={32} />
          </Fila>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 262.33, // (39)
    ate: 266.63,
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Coluna>
          <Preco em={w('2391', 265.3)} valor={2391} emSimbolo={w('r', 264.5)} rotulo="valor normal da formação" emRotulo={w('valor', 262.5)} />
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 266.63, // (40–41)
    ate: 277.1,
    lay: 'C',
    tema: 'azul',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna gap={50}>
          <Logo em={w('meeting', 267.9)} largura={760} />
          <Abate em={w('100', 271.7)} emTexto={w('abatido', 272.6)} />
          <Entra em={w('presenteando', 275.7)}>
            <Ic nome="presente" em={w('presenteando', 275.7)} tamanho={150} estado="aceso" rotulo="um presente" tamRotulo={40} />
          </Entra>
        </Coluna>
      </Palco>
    ),
  },
  {de: 277.1, ate: 284.36, lay: 'A+', el: (de, ate) => <Palco area="topo" ate={ate}><PilulaApaga texto="só nesta página" ic="pino" em={w('página', 279.4)} emApaga={w('continuar', 281.8)} /></Palco>}, // (42)
  {
    de: 284.36, // (43)
    ate: 291.36,
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Coluna gap={60}>
          <Numero em={w('7', 285.2)} para={7} rotulo="dias" tamanho={220} />
          <Ic nome="escudo" em={w('conhecer', 286.9)} tamanho={150} estado="aceso" rotulo="para conhecer e decidir" tamRotulo={44} />
        </Coluna>
      </Palco>
    ),
  },

  // ---------- 10. Fechamento e CTA ----------
  {de: 291.36, ate: 299.16, lay: 'A', el: (de, ate) => <Palco area="topo" ate={ate}><Pilula texto="conduzir melhor a visita" ic="porta" em={w('melhorar', 295.9)} cheia={false} /></Palco>}, // (44)
  {
    de: 299.16, // (45)
    ate: 311.9,
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Coluna gap={14}>
          <Pilula texto="Formação Propagandista Consultor" em={w('formação', 300.0)} tamanho={34} />
          <LinhaIcones
            tamanho={86}
            altura={210}
            tamRotulo={34}
            pontos={[
              {ic: 'maleta', rotulo: 'experiência', em: w('experiência', 302.8)},
              {ic: 'subir', rotulo: 'promoção', em: w('promovido', 308.0)},
              {ic: 'medalha', rotulo: 'prêmios', em: w('prêmios', 309.8)},
              {ic: 'trofeu', rotulo: 'reconhecimento', em: w('reconhecimentos', 310.6)},
            ]}
          />
        </Coluna>
      </Palco>
    ),
  },
  {
    de: 311.9, // (46)
    ate: 318.367,
    lay: 'A+',
    semLegenda: true, // o botão já diz a ação; a legenda ocuparia o mesmo lugar
    el: () => (
      <>
        <Palco area="topo">
          <Fila style={{justifyContent: 'center'}}>
            <div style={{background: 'rgba(9,24,40,.82)', borderRadius: 22, padding: '6px 26px', boxShadow: '0 8px 26px rgba(0,0,0,.65)'}}>
              <Logo em={w('vejo', 312.0)} largura={380} />
            </div>
          </Fila>
        </Palco>
        <Palco area="tronco" style={{top: 1170, height: 240}}>
          <BotaoCTA em={w('clicar', 313.2)} texto="Quero entrar na formação" />
        </Palco>
      </>
    ),
  },
];
