import React from 'react';
import {interpolate} from 'remotion';
import {clamp, suave, useT, w} from './base';
import {Acumulo, ChipsTopo, Chip, Coracao, Credencial, Escada, Espelho, Pilha} from './aula';
import {LinhaIcones, Pilares} from './especiais';
import {Caixa, Seta} from './novas';
import {
  Bonecos,
  Brilho,
  Coluna,
  Corte,
  Depoimentos,
  Fila,
  Foto,
  Ic,
  Numero,
  Ondas,
  Palco,
  Pilula,
  Relogio,
  Sequencia,
  Texto,
  Titulo,
  frase,
  it,
} from './pecas';
import {Destaque} from './tema';
import {e, type CenaDef} from './linha';

// Timeline do plano.md, blocos 1–6 (# entre parênteses). Os limites das cenas caem, quando possível,
// nas emendas do corte (e()); todo gatilho vem da palavra falada, via w('palavra', perto).
export const CENAS_1: CenaDef[] = [
  // ---------- 1. Gancho ----------
  {
    de: 0, // (1) só o rosto; medalha pequena em "promoção"
    ate: e(6.8),
    lay: 'A+',
    el: (de, ate) => (
      <ChipsTopo area="tronco" ate={ate}>
        <Chip em={w('promoção', 6.0)} ic="medalha" texto="promoção" />
      </ChipsTopo>
    ),
  },
  {
    de: e(6.8), // (2) 5 minutos · mais competitivo
    ate: e(15.9),
    lay: 'A',
    el: (de, ate) => (
      <Palco area="topo" ate={ate}>
        <Fila gap={22} style={{alignItems: 'center', height: '100%'}}>
          <Caixa em={w('5 minutos', 9.7)} style={{padding: '8px 22px 8px 10px'}}>
            <Relogio em={w('5 minutos', 9.7)} dur={1.2} para={1} texto="5 min" tamanho={92} />
          </Caixa>
          <Pilula texto="mais competitivo" em={w('competitivo', 14.3)} tamanho={42} />
        </Fila>
      </Palco>
    ),
  },
  {
    de: e(15.9), // (3) quem já trabalha · quem começa · a próxima visita
    ate: e(24.8),
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Fila gap={36} style={{height: '100%', alignItems: 'center'}}>
          <Ic nome="propagandista" em={w('alguns anos', 17.7)} tamanho={130} acende={w('de você', 24.4)} rotulo="há anos na função" tamRotulo={34} />
          <Ic nome="porta" em={w('próxima visita', 20.5)} tamanho={150} estado="aceso" rotulo="a próxima visita" tamRotulo={34} />
          <Ic nome="propagandista" em={w('começando', 19.1)} tamanho={110} acende={w('de você', 24.4)} rotulo="começando agora" tamRotulo={34} />
        </Fila>
      </Palco>
    ),
  },
  {
    de: e(24.8), // (4) o perfil que o mercado busca; produto e script apagam
    ate: e(35.1),
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Coluna gap={90}>
          <Titulo
            tamanho={92}
            destaque={['mercado']}
            partes={frase('O perfil que o mercado busca', [w('o perfil', 25.9), w('perfil', 26.0), w('que o mercado', 26.3), w('que o mercado', 26.3), w('mercado', 26.5), w('buscando', 26.9)])}
          />
          <Fila gap={90}>
            <Ic nome="amostra" em={w('conheça', 31.3)} tamanho={170} apaga={w('seguir', 32.8) + 1.2} rotulo="conhece o produto" tamRotulo={42} />
            <Ic nome="roteiro" em={w('script', 33.7)} tamanho={170} apaga={w('script', 33.7) + 0.9} rotulo="segue o script" tamRotulo={42} />
          </Fila>
          <Texto em={w('não estão procurando', 29.4)} tamanho={46} cor="suave">
            não basta
          </Texto>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: e(35.1), // (5) as 5 habilidades que o mercado procura (tela cheia: "entender o outro" é voz regravada, regravacoes.md)
    ate: e(45.4),
    lay: 'C',
    tema: 'azul',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna gap={50}>
          <Fila gap={20}>
            <Ic nome="balao" em={w('comunicar', 37.0)} tamanho={160} estado="aceso" rotulo="comunicação" tamRotulo={36} style={{width: 270}} />
            <Ic nome="coracao" em={w('relacionamentos', 38.6)} tamanho={160} estado="aceso" rotulo="relacionamento" tamRotulo={36} style={{width: 270}} />
            <Ic nome="relogio" em={w('pressão', 40.3)} tamanho={160} estado="aceso" rotulo="pressão" tamRotulo={36} style={{width: 270}} />
          </Fila>
          <Fila gap={20}>
            <Ic nome="aperto" em={w('negociar', 41.1)} tamanho={160} estado="aceso" rotulo="negociação" tamRotulo={36} style={{width: 270}} />
            <Ic nome="grupo" em={w('boas conversas', 44.0)} tamanho={160} estado="aceso" rotulo="boas conversas" tamRotulo={36} style={{width: 270}} />
          </Fila>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: e(45.4), // (6) "propaganda consultiva" com brilho
    ate: e(48.5),
    lay: 'C',
    tema: 'azul',
    semLegenda: true,
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna gap={40}>
          <Texto em={w('isso tem um nome', 45.4)} tamanho={56} cor="suave">
            Isso tem um nome:
          </Texto>
          <div style={{position: 'relative', width: '100%'}}>
            <Brilho em={w('propaganda', 46.8)} tamanho={900} />
            <Titulo tamanho={130} destaque={['propaganda', 'consultiva.']} partes={frase('propaganda consultiva.', [w('propaganda', 46.8), w('consultiva', 47.6)])} />
          </div>
        </Coluna>
      </Palco>
    ),
  },

  // ---------- 2. A propaganda mudou ----------
  {de: e(48.5), ate: e(54.4), lay: 'A'}, // (7) falando direto; "ela mudou"
  {
    de: e(54.4), // (8) antes × hoje
    ate: e(65.3),
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Fila gap={110} style={{height: '100%', alignItems: 'center'}}>
          <Coluna gap={14} style={{width: 300, height: 'auto'}}>
            <Relogio em={w('lá atrás', 58.4)} dur={2.2} para={0.85} texto="antes" tamanho={210} />
            <Texto em={w('muito tempo', 60.1)} tamanho={36} cor="apagado">
              muito tempo
            </Texto>
          </Coluna>
          <Coluna gap={14} style={{width: 300, height: 'auto'}}>
            <Relogio em={w('hoje', 61.8)} dur={0.6} para={0.18} texto="hoje" tamanho={210} />
            <Texto em={w('mais curta', 62.9)} tamanho={36} cor="destaque">
              mais curta
            </Texto>
          </Coluna>
        </Fila>
      </Palco>
    ),
  },
  {
    de: e(65.3), // (9) excelente, e ainda assim sem valor para o médico
    ate: e(77.0),
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Coluna gap={60}>
          <Fila gap={150} style={{alignItems: 'center'}}>
            <Ic nome="propagandista" em={w('excelente', 66.8)} tamanho={250} estado="aceso" rotulo="excelente propagandista" tamRotulo={42} />
            <Ic nome="medico" em={w('dificuldade', 74.9)} tamanho={250} estado="apagado" rotulo="o médico" tamRotulo={42} />
          </Fila>
          <Fila gap={30}>
            <Ic nome="amostra" em={w('produto', 69.8)} tamanho={96} selo="ok" emSelo={w('produto', 69.8) + 0.3} rotulo="produto" tamRotulo={34} />
            <Ic nome="grafico" em={w('resultados', 71.5)} tamanho={96} selo="ok" emSelo={w('resultados', 71.5) + 0.3} rotulo="resultados" tamRotulo={34} />
            <Ic nome="cifrao" em={w('cotas', 73.1)} tamanho={96} selo="ok" emSelo={w('cotas', 73.1) + 0.3} rotulo="cotas" tamRotulo={34} />
          </Fila>
          <Pilula texto="gerar valor?" em={w('gerar valor', 75.8)} cheia={false} tamanho={50} />
        </Coluna>
      </Palco>
    ),
  },
  {
    de: e(77.0), // (10) 2, 3 minutos
    ate: e(81.9),
    lay: 'A+',
    el: (de, ate) => (
      <ChipsTopo ate={w('motivo', 80.6) + 1}>
        <Chip em={w('2', 78.0)} ic="relogio" texto="2–3 minutos" />
      </ChipsTopo>
    ),
  },
  {de: e(81.9), ate: e(85.9), lay: 'A'}, // (11a) "o que você fez hoje… o seu concorrente"
  {
    de: e(85.9), // (11b) espelho: o mesmo dos dois lados
    ate: e(97.6),
    lay: 'C',
    tema: 'azul',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Espelho
          em={de + 0.4}
          igual={w('tudo isso', 97.4)}
          itens={[
            {ic: 'livro', rotulo: 'treinamento', em: w('treinamento', 86.9)},
            {ic: 'grafico', rotulo: 'estudos', em: w('estudos', 88.6)},
            {ic: 'roteiro', rotulo: 'script', em: w('script', 89.9)},
            {ic: 'porta', rotulo: 'visita médica', em: w('visita médica', 93.1)},
            {ic: 'cifrao', rotulo: 'cota', em: w('cota', 95.2)},
          ]}
        />
      </Palco>
    ),
  },
  {
    de: e(97.6), // (12) todo mundo igual: o que faz você diferente?
    ate: e(105.2),
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Coluna gap={14}>
          <Texto em={w('quando todo mundo', 98.7)} tamanho={38} cor="suave">
            Quando todo mundo tem a mesma preparação técnica,
          </Texto>
          <Texto em={w('o que faz você', 102.3)} tamanho={56}>
            o que faz você ser percebido como <Destaque>diferente?</Destaque>
          </Texto>
          <Bonecos em={w('mesma', 100.6)} n={7} aceso={3} emAceso={w('diferente', 104.7)} altura={110} />
        </Coluna>
      </Palco>
    ),
  },
  {de: e(105.2), ate: e(107.5), lay: 'A+'}, // (13) "É isso que eu quero te mostrar"

  // ---------- 3. Promessa ----------
  {
    de: e(107.5), // (14) só visitar × gerar valor
    ate: e(118.2),
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Fila gap={70} style={{height: '100%', alignItems: 'center'}}>
          <Coluna gap={24} style={{width: 420, height: 'auto'}}>
            <Ic nome="prancheta" em={w('visitar', 113.6)} tamanho={210} estado="apagado" />
            <Texto em={w('visitar', 113.6)} tamanho={52} cor="apagado">
              só visitar
            </Texto>
          </Coluna>
          <div style={{width: 3, height: 520, background: 'rgba(9,24,40,.16)'}} />
          <Coluna gap={24} style={{width: 420, height: 'auto'}}>
            <Fila gap={10} style={{alignItems: 'center'}}>
              <Ic nome="propagandista" em={w('capaz', 115.9)} tamanho={150} estado="aceso" />
              <Ic nome="medico" em={w('capaz', 115.9) + 0.2} tamanho={150} acende={w('gerar valor', 116.6)} />
            </Fila>
            <Texto em={w('gerar valor', 116.6)} tamanho={52}>
              <Destaque>gerar valor</Destaque>
            </Texto>
          </Coluna>
        </Fila>
      </Palco>
    ),
  },
  {
    de: e(118.2), // (15) o que ele NÃO precisa fazer
    ate: e(124.9),
    lay: 'A',
    el: (de, ate) => (
      <ChipsTopo ate={ate}>
        <Chip em={w('decorar', 120.0)} ic="roteiro" texto="decorar script" selo="x" acende={false} tamanho={32} />
        <Chip em={w('ignorar o treinamento', 121.6)} ic="livro" texto="ignorar o treinamento" selo="x" acende={false} tamanho={32} />
        <Chip em={w('orientações', 123.7)} ic="gestor" texto="ignorar o gestor" selo="x" acende={false} tamanho={32} />
      </ChipsTopo>
    ),
  },
  {
    de: e(124.9), // (15b–16) 4 competências → os 4 pilares sobem
    ate: e(137.9),
    lay: 'C',
    tema: 'azul',
    el: (de, ate) => {
      const p1 = w('inteligência emocional', 131.7);
      return (
        <Palco area="cheia" de={de} ate={ate}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 260, display: 'flex', justifyContent: 'center', opacity: 1}}>
            <SaiEm em={p1 - 0.2}>
              <Numero em={w('quatro competências', 127.1)} para={4} rotulo="competências essenciais" tamanho={230} />
            </SaiEm>
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, scale: '0.8', transformOrigin: '50% 100%'}}>
            <Pilares
              atual={[p1, w('comunicação eficaz', 133.0), w('perguntas', 134.4), w('escuta ativa', 136.86)]}
              pilares={[
                {ic: 'cabeca', titulo: 'inteligência emocional', sub: '', em: p1},
                {ic: 'balao', titulo: 'comunicação eficaz', sub: '', em: w('comunicação eficaz', 133.0)},
                {ic: 'pergunta', titulo: 'perguntas intencionais', sub: '', em: w('perguntas', 134.4)},
                {ic: 'orelha', titulo: 'escuta ativa', sub: '', em: w('escuta ativa', 136.86)},
              ]}
            />
          </div>
        </Palco>
      );
    },
  },
  {
    de: e(137.9), // (17) caminho das 4 paradas até a carreira
    ate: e(147.2),
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <LinhaIcones
          altura={300}
          tamanho={84}
          tamRotulo={32}
          pontos={[
            {ic: 'cabeca', rotulo: 'emoção', em: w('quatro competências', 140.2)},
            {ic: 'balao', rotulo: 'comunicação', em: w('quatro competências', 140.2) + 0.4},
            {ic: 'pergunta', rotulo: 'perguntas', em: w('toda a diferença', 142.3)},
            {ic: 'orelha', rotulo: 'escuta', em: w('diferença', 143.0)},
            {ic: 'medalha', rotulo: 'sua carreira', em: w('carreira', 145.9)},
          ]}
        />
      </Palco>
    ),
  },

  // ---------- 4. História do Euber ----------
  {de: e(147.2), ate: e(157.1), lay: 'A+'}, // (18) pessoal, no rosto
  {
    de: e(157.1), // (19) nome, 16 anos, 9 + 7, foto mentorando
    ate: e(165.7),
    lay: 'C',
    tema: 'azul',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna gap={34}>
          <Fila gap={40} style={{alignItems: 'center'}}>
            <Foto src="depoimentos/euber mentorando.JPG" em={w('Euber', 157.6)} largura={380} altura={300} giro={-3} />
            <Titulo tamanho={88} destaque={['Lisboa']} style={{width: 460, justifyContent: 'flex-start', textAlign: 'left'}} partes={frase('Euber Lisboa', [w('Euber', 157.6), w('Lisboa', 157.8)])} />
          </Fila>
          <Numero em={w('16 anos', 160.3)} para={16} rotulo="anos na indústria farmacêutica" tamanho={170} />
          <Fila gap={30}>
            <Ic nome="maleta" em={w('nove anos', 161.7)} tamanho={110} rotulo="9 anos propagandista e GD" tamRotulo={34} style={{width: 380}} />
            <Ic nome="grupo" em={w('sete', 164.6)} tamanho={110} estado="aceso" rotulo="7 anos mentor" tamRotulo={34} style={{width: 380}} />
          </Fila>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: e(165.7), // (20) linha da carreira
    ate: e(175.6),
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <LinhaIcones
          altura={300}
          tamanho={84}
          tamRotulo={32}
          pontos={[
            {ic: 'coracao', rotulo: 'casou', em: w('casei', 168.3)},
            {ic: 'subir', rotulo: 'júnior → sênior', sub: '9 meses', em: w('júnior', 170.3)},
            {ic: 'predio', rotulo: 'outro laboratório', em: w('outro laboratório', 172.0)},
            {ic: 'maleta', rotulo: 'GD', sub: '3 anos e meio', em: w('cadeira de GD', 174.9)},
          ]}
        />
      </Palco>
    ),
  },
  {de: e(175.6), ate: e(182.1), lay: 'A+'}, // (21) frase emocional, no rosto
  {
    de: e(182.1), // (22) 2018, burnout, 45 dias, esposa, reinvenção
    ate: e(194.9),
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Coluna gap={34}>
          <Texto em={w('2018', 182.3)} tamanho={150}>
            2018
          </Texto>
          <Fila gap={40} style={{alignItems: 'center'}}>
            <Texto em={w('depressão', 184.6)} tamanho={46} cor="apagado">
              depressão laboral
            </Texto>
            <Seta em={w('burnout', 186.9)} largura={80} />
            <Texto em={w('burnout', 186.9)} tamanho={78}>
              <Destaque>burnout</Destaque>
            </Texto>
          </Fila>
          <Fila gap={70} style={{alignItems: 'flex-end'}}>
            <Numero em={w('45 dias', 189.4)} para={45} rotulo="dias afastado" tamanho={130} />
            <Coracao em={w('esposa', 192.8)} tamanho={130} rotulo="esposa" />
            <Ic nome="lampada" em={w('reinventei', 194.0)} tamanho={140} acende={w('reinventei', 194.0) + 0.1} rotulo="reinventou" tamRotulo={34} />
          </Fila>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: e(194.9), // (23) 2019 no campo · 2022 esquecido · neófitos
    ate: e(204.9),
    lay: 'B',
    el: (de, ate) => {
      const esquecido = w('esquecido', 201.7);
      return (
        <Palco area="dividida" de={de} ate={ate}>
          <Fila gap={50} style={{height: '100%', alignItems: 'center'}}>
            <Coluna gap={10} style={{width: 330, height: 'auto'}}>
              <Texto em={w('2019', 195.2)} tamanho={56} cor="destaque">
                2019
              </Texto>
              <Ic nome="grupo" em={w('campo', 198.1)} tamanho={120} estado="aceso" rotulo="quem está no campo" tamRotulo={30} />
            </Coluna>
            <Coluna gap={10} style={{width: 470, height: 'auto'}}>
              <Texto em={w('2022', 198.7)} tamanho={56} cor="destaque">
                2022
              </Texto>
              <Fila gap={18} style={{alignItems: 'flex-end'}}>
                <Ic nome="propagandista" em={w('propagandista', 200.6)} tamanho={120} apaga={esquecido} rotulo="esquecido" tamRotulo={30} />
                <Ic nome="pessoa" em={w('juniorizou', 203.1)} tamanho={70} />
                <Ic nome="pessoa" em={w('neófitos', 204.9) - 0.6} tamanho={70} />
                <Ic nome="pessoa" em={w('neófitos', 204.9) - 0.3} tamanho={70} rotulo="neófitos" tamRotulo={28} />
              </Fila>
            </Coluna>
          </Fila>
        </Palco>
      );
    },
  },
  {de: e(204.9), ate: e(211.5), lay: 'A'}, // (24) frase emocional, no rosto
  {
    de: e(211.5), // (25) crescer na carreira
    ate: e(217.7),
    lay: 'A+',
    el: (de, ate) => (
      <ChipsTopo ate={ate}>
        <Chip em={w('crescer', 216.6)} ic="subir" texto="crescer na carreira" />
      </ChipsTopo>
    ),
  },
  {
    de: e(217.7), // (26) credenciais em pilha; foto palestrando no 3º card
    ate: e(230.7),
    lay: 'C',
    tema: 'azul',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Pilha
          cards={[
            {
              em: w('estudo', 217.7),
              giro: -2,
              conteudo: <Credencial ic="cabeca" em={w('estudo', 217.7)} numero="2018" linhas={['comportamento humano e inteligência emocional']} />,
            },
            {
              em: w('pós-graduação', 221.4),
              giro: 2,
              conteudo: <Credencial ic="certificado" em={w('pós-graduação', 221.4)} linhas={['pós-graduação', 'neurociência e comportamento']} />,
            },
            {
              em: w('dois brasileiros', 224.7),
              giro: -1.5,
              conteudo: (
                <Coluna gap={26} style={{height: 'auto'}}>
                  <Foto src="depoimentos/euber palestrando.png" em={w('palestrar', 226.0)} largura={700} altura={400} giro={0} />
                  <Credencial ic="megafone" em={w('dois brasileiros', 224.7)} numero="1 de 2" linhas={['brasileiros no Congresso Internacional de Inteligência Emocional · 2020']} />
                </Coluna>
              ),
            },
          ]}
        />
      </Palco>
    ),
  },
  {
    de: e(230.7), // (27) depoimentos: prova logo depois das credenciais
    ate: e(239.4),
    lay: 'C',
    tema: 'azul',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Depoimentos tempos={[0, 2.1, 4.2, 6.3].map((d) => w('resultados melhores', 231.4) + d)} />
      </Palco>
    ),
  },

  // ---------- 5. O problema ----------
  {
    de: e(239.4), // (29) o propagandista trabalha muito
    ate: e(252.6),
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Acumulo
          em={de + 0.5}
          rotulo={['trabalha muito', w('ciclo', 252.1)]}
          itens={[
            {ic: 'livro', em: w('estuda', 241.1)},
            {ic: 'medico', em: w('corre', 243.0)},
            {ic: 'cifrao', em: w('bate cota', 244.2)},
            {ic: 'relogio', em: w('pressão', 245.6)},
            {ic: 'prancheta', em: w('relatórios', 246.7)},
            {ic: 'roteiro', em: w('burocracia', 248.1)},
            {ic: 'alvo', em: w('estratégia', 250.5)},
            {ic: 'calendario', em: w('ciclo', 252.1)},
          ]}
        />
      </Palco>
    ),
  },
  {
    de: e(252.6), // (30) fazer diferente
    ate: e(257.3),
    lay: 'A+',
    el: (de, ate) => (
      <ChipsTopo ate={ate}>
        <Pilula texto="fazer diferente" em={w('fazer diferente', 256.3)} tamanho={46} />
      </ChipsTopo>
    ),
  },
  {
    de: e(257.3), // (31) Einstein: foto P&B + citação (o texto é a fala)
    ate: e(263.5),
    lay: 'C',
    tema: 'branco',
    semLegenda: true,
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Coluna gap={44}>
          <Foto src="depoimentos/einstein.jpg" em={w('Albert', 257.8)} largura={360} altura={470} giro={-3} pb />
          <Texto em={w('Albert', 257.8)} tamanho={40} cor="suave">
            Albert Einstein
          </Texto>
          <Titulo
            tamanho={60}
            destaque={['mesma', 'coisa']}
            partes={frase('“Insanidade é continuar fazendo a mesma coisa e esperar resultados diferentes.”', [
              w('insanidade', 258.7),
              w('é continuar', 259.4),
              w('continuar', 259.9),
              w('fazendo', 260.2),
              w('a mesma', 260.6),
              w('mesma', 260.7),
              w('coisa', 260.9),
              w('e esperar', 261.4),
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
    de: e(263.5), // (32) quebra-cabeça: parte técnica (laboratório) + parte comportamental (você)
    ate: e(274.2),
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Fila gap={10} style={{height: '100%', alignItems: 'center'}}>
          <Coluna gap={8} style={{width: 420, height: 'auto'}}>
            <Ic nome="peca" em={w('laboratório', 266.9)} tamanho={150} selo="ok" emSelo={w('muito bem', 267.9)} />
            <Texto em={w('laboratório', 266.9)} tamanho={34}>
              parte técnica · laboratório
            </Texto>
          </Coluna>
          <Coluna gap={8} style={{width: 420, height: 'auto'}}>
            <Ic nome="peca" em={w('outra parte', 269.1)} tamanho={150} acende={w('comportamentais', 274.2)} />
            <Texto em={w('sua conta', 271.9)} tamanho={34}>
              por sua conta
            </Texto>
            <Texto em={w('comportamentais', 274.2)} tamanho={38} cor="destaque">
              competências comportamentais
            </Texto>
          </Coluna>
        </Fila>
      </Palco>
    ),
  },
  {
    de: e(274.2), // (33) informação sobre produto não é diferencial: o espelho volta
    ate: e(285.9),
    lay: 'C',
    tema: 'azul',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna gap={30} style={{justifyContent: 'flex-start'}}>
          <Pilula texto="informação sobre produto ≠ diferencial" em={w('informação', 276.3)} cheia={false} tamanho={40} />
          <div style={{width: '100%', height: 760}}>
            <Espelho
              em={w('concorrente', 279.4)}
              itens={[
                {ic: 'grafico', rotulo: 'estudos', em: w('estudos', 280.9)},
                {ic: 'amostra', rotulo: 'produto', em: w('produto', 282.1)},
                {ic: 'livro', rotulo: 'treinamento', em: w('treinamento', 282.9)},
                {ic: 'roteiro', rotulo: 'script', em: w('script', 283.8)},
              ]}
            />
          </div>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: e(285.9), // (34) mesmas informações; o diferencial é como você usa
    ate: e(296.7),
    lay: 'B',
    el: (de, ate) => {
      const usa = w('como você usa', 292.1);
      return (
        <Palco area="dividida" de={de} ate={ate}>
          <Fila gap={40} style={{height: '100%', alignItems: 'center'}}>
            <Ic nome="propagandista" em={w('mesmas', 288.7)} tamanho={110} estado="apagado" rotulo="mesma informação" tamRotulo={28} />
            <Ic nome="propagandista" em={w('mesmas', 288.7) + 0.15} tamanho={110} estado="apagado" />
            <Ic nome="propagandista" em={w('diferencial', 290.2)} tamanho={130} acende={usa} rotulo="como você usa" tamRotulo={32} />
            <Seta em={w('gerar valor', 294.9)} largura={100} />
            <Ic nome="medico" em={w('gerar valor', 294.9)} tamanho={130} estado="aceso" rotulo="gerar valor" tamRotulo={32} />
          </Fila>
        </Palco>
      );
    },
  },
  {
    de: e(296.7), // (35) "é aí que entra a propaganda consultiva"
    ate: e(299.3),
    lay: 'A+',
    el: (de, ate) => (
      <ChipsTopo ate={ate}>
        <Pilula texto="propaganda consultiva" em={w('propaganda consultiva', 298.2)} tamanho={44} />
      </ChipsTopo>
    ),
  },

  // ---------- 6. Expositiva × consultiva ----------
  {
    de: e(299.3), // (36) os 4 passos da expositiva, em cinza
    ate: e(310.3),
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Coluna gap={60}>
          <Texto em={w('expositiva', 299.8)} tamanho={84} cor="apagado">
            propaganda expositiva
          </Texto>
          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px 30px', width: 900}}>
            <Ic nome="amostra" em={w('começa pelo produto', 300.5)} tamanho={140} estado="apagado" rotulo="começa pelo produto" tamRotulo={38} />
            <Ic nome="roteiro" em={w('segue o script', 301.9)} tamanho={140} estado="apagado" rotulo="script como veio" tamRotulo={38} />
            <Ic nome="balao" em={w('preencher', 305.6)} tamanho={140} estado="apagado" rotulo="pergunta para preencher" tamRotulo={38} />
            <Ic nome="porta" em={w('deixa as amostras', 307.2)} tamanho={140} estado="apagado" rotulo="deixa e vai embora" tamRotulo={38} />
          </div>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: e(310.3), // (37) EXPOSITIVA cortada → CONSULTIVA; prática clínica, tempero
    ate: e(319.1),
    lay: 'C',
    tema: 'azul',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <div style={{position: 'absolute', left: 0, right: 0, top: -120, height: 760}}>
          <Corte emA={w('outra forma', 310.7)} emCorte={w('consultiva', 312.6) - 0.15} emB={w('consultiva', 312.6)} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 640}}>
          <Fila gap={110}>
            <Ic nome="medico" em={w('prática clínica', 314.2)} tamanho={150} estado="aceso" rotulo="prática clínica" tamRotulo={40} />
            <Ic nome="lapis" em={w('tempero', 318.4)} tamanho={150} estado="aceso" rotulo="script + seu tempero" tamRotulo={40} />
          </Fila>
        </div>
      </Palco>
    ),
  },
  {
    de: e(319.1), // (38) a visita consultiva, item por item
    ate: e(330.2),
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Sequencia
          tamanho={56}
          itens={[
            it('saber o que descobrir', w('descobrir', 321.0), 'lupa'),
            it('pergunta com intenção', w('intenção', 322.9), 'pergunta'),
            it('escutar para conduzir', w('escuta para entender', 324.6), 'orelha'),
            it('o médico pensa junto', w('raciocinar', 328.5), 'lampada'),
          ]}
        />
      </Palco>
    ),
  },
  {
    de: e(330.2), // (39) "Conseguiu perceber a diferença?"; interesse real
    ate: e(338.1),
    lay: 'A',
    el: (de, ate) => (
      <ChipsTopo area="tronco" ate={w('segredo', 337.3)}>
        <Chip em={w('interesse real', 332.2)} ic="coracao" texto="interesse real" />
      </ChipsTopo>
    ),
  },
  {
    de: e(338.1), // (40) falar para as paredes
    ate: e(345.6),
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Coluna gap={60}>
          <Texto em={w('expositiva', 338.6)} tamanho={56} cor="apagado">
            expositiva
          </Texto>
          <Ondas em={w('fala na esperança', 339.6)} modo="parede" ate={ate} />
          <Texto em={w('paredes', 343.1)} tamanho={60}>
            falar para as <Destaque>paredes</Destaque>
          </Texto>
        </Coluna>
      </Palco>
    ),
  },
  {
    de: e(345.6), // (41) escutar: as ondas entram no ouvido; confiança
    ate: e(350.8),
    lay: 'B',
    el: (de, ate) => (
      <Palco area="dividida" de={de} ate={ate}>
        <Fila gap={30} style={{height: '100%', alignItems: 'center', scale: '0.82'}}>
          <Ondas em={w('escuta', 346.9)} modo="escuta" ate={ate} />
        </Fila>
        <div style={{position: 'absolute', left: 0, right: 0, top: 250}}>
          <Fila>
            <Chip em={w('confiança', 349.9)} ic="coracao" texto="confiança do médico" tamanho={32} />
          </Fila>
        </div>
      </Palco>
    ),
  },
  {
    de: e(350.8), // (42) a escada: bem recebido · querido · lembrado na prescrição
    ate: e(362.5),
    lay: 'C',
    tema: 'azul',
    el: (de, ate) => (
      <Palco area="cheia" de={de} ate={ate}>
        <Coluna>
          <Escada
            emCheck={[w('é bom', 353.4), w('também é bom', 356.1)]}
            degraus={[
              {ic: 'porta', rotulo: 'bem recebido', em: w('bem recebido', 351.3)},
              {ic: 'coracao', rotulo: 'conhecido e querido', em: w('conhecido', 354.5)},
              {ic: 'receita', rotulo: 'lembrado na prescrição', em: w('prescrição', 358.7)},
            ]}
          />
        </Coluna>
      </Palco>
    ),
  },
  {de: e(362.5), ate: e(367.5), lay: 'A+'}, // (43a) "o médico confia em você"
  {
    de: e(367.5), // (43b) o concorrente copia tudo, menos a confiança
    ate: e(379.6),
    lay: 'C',
    tema: 'branco',
    el: (de, ate) => (
      <Palco area="cheia" tema="branco" de={de} ate={ate}>
        <Espelho
          em={de + 0.4}
          confianca={w('relação de confiança', 376.1)}
          itens={[
            {ic: 'grafico', rotulo: 'mesmo estudo', em: w('mesmo estudo', 368.2)},
            {ic: 'roteiro', rotulo: 'mesmas informações', em: w('mesmas informações', 369.5)},
            {ic: 'balao', rotulo: 'argumentos', em: w('argumentos', 372.5)},
          ]}
        />
      </Palco>
    ),
  },
  {
    de: e(379.6), // (44) falando direto; "na sua rotina"
    ate: e(391.9),
    lay: 'A',
    el: (de, ate) => (
      <ChipsTopo area="tronco" ate={ate}>
        <Chip em={w('rotina', 390.1)} ic="calendario" texto="na sua rotina" />
      </ChipsTopo>
    ),
  },
];

// Envolve um elemento que sai (fade de 0,3 s) a partir de `em`.
const SaiEm: React.FC<{em: number; children: React.ReactNode}> = ({em, children}) => {
  const k = useSaida(em);
  return <div style={{opacity: k}}>{children}</div>;
};

const useSaida = (em: number) => {
  const t = useT();
  return interpolate(t, [em, em + 0.3], [1, 0], {...clamp, easing: suave});
};

