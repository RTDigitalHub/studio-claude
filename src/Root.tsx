import React from 'react';
import {Composition, Folder} from 'remotion';
import {MinimalSuico} from './estilos/MinimalSuico';
import {PapelRecortadoLeve} from './estilos/PapelRecortadoLeve';
import {TerminalTecnico} from './estilos/TerminalTecnico';
import {VerticalDados} from './estilos/VerticalDados';
import {VerticalLegendas} from './estilos/VerticalLegendas';
import {VerticalPrint} from './estilos/VerticalPrint';
import {DURACAO as MODS_DURACAO, FPS as MODS_FPS} from './videos/mods/base';
import {Mods} from './videos/mods/Mods';
import {DURACAO as OPENCLAW_DURACAO, FPS as OPENCLAW_FPS} from './videos/openclaw/base';
import {OpenClaw} from './videos/openclaw/OpenClaw';
import {CapaOpenClaw} from './videos/openclaw/Capa';
import {DURACAO as HARNESS_DURACAO, FPS as HARNESS_FPS} from './videos/harness/base';
import {Harness} from './videos/harness/Harness';
import {DURACAO as VSL1_DURACAO, FPS as VSL1_FPS} from './videos/vsl1/base';
import {Vsl1} from './videos/vsl1/Vsl1';
import {PranchaIcones} from './videos/vsl1/PranchaIcones';
import {DURACAO as VSL2_DURACAO, FPS as VSL2_FPS} from './videos/vsl2/base';
import {Vsl2} from './videos/vsl2/Vsl2';
import {PranchaIcones as PranchaIconesVsl2} from './videos/vsl2/PranchaIcones';
import {DURACAO as VSL3_DURACAO, FPS as VSL3_FPS} from './videos/vsl3/base';
import {Vsl3} from './videos/vsl3/Vsl3';
import {PranchaLogo as PranchaLogoVsl3} from './videos/vsl3/PranchaLogo';
import {DURACAO as VSL4_DURACAO, DURACAO_B as VSL4_DURACAO_B, FPS as VSL4_FPS} from './videos/vsl4/base';
import {Vsl4A, Vsl4B} from './videos/vsl4/Vsl4';
import {DURACAO as VSL5_DURACAO, FPS as VSL5_FPS} from './videos/vsl5/base';
import {Vsl5} from './videos/vsl5/Vsl5';
import {DURACAO as VSL6_DURACAO, FPS as VSL6_FPS, Vsl6} from './videos/vsl6/Vsl6';
import {DURACAO as MERCEDES_DURACAO, FPS as MERCEDES_FPS} from './videos/mercedes/base';
import {Mercedes} from './videos/mercedes/Mercedes';
import {DURACAO as KOMBI_DURACAO, FPS as KOMBI_FPS} from './videos/kombi/base';
import {Kombi} from './videos/kombi/Kombi';
import {DURACAO as ITAIPU_DURACAO, FPS as ITAIPU_FPS} from './videos/itaipu/base';
import {Itaipu} from './videos/itaipu/Itaipu';
import {DURACAO as PEEL_DURACAO, FPS as PEEL_FPS} from './videos/peel/base';
import {Peel} from './videos/peel/Peel';
import {DURACAO as TURBINA_DURACAO, FPS as TURBINA_FPS} from './videos/turbina/base';
import {Turbina} from './videos/turbina/Turbina';
import {DURACAO as YANGWANG_DURACAO, FPS as YANGWANG_FPS} from './videos/yangwang/base';
import {Yangwang} from './videos/yangwang/Yangwang';
import {DURACAO as ROADSTER_DURACAO, FPS as ROADSTER_FPS} from './videos/roadster/base';
import {Roadster} from './videos/roadster/Roadster';
import {DURACAO as VIPER_DURACAO, FPS as VIPER_FPS} from './videos/viper/base';
import {Viper} from './videos/viper/Viper';
import {DURACAO as ONIX_DURACAO, FPS as ONIX_FPS} from './videos/onix/base';
import {Onix} from './videos/onix/Onix';
import {DURACAO as BELAIR_DURACAO, FPS as BELAIR_FPS} from './videos/belair/base';
import {BelAir} from './videos/belair/BelAir';
import {DURACAO as HILUX_DURACAO, FPS as HILUX_FPS} from './videos/hilux/base';
import {Hilux} from './videos/hilux/Hilux';
import {DURACAO as JUH6053_DURACAO, FPS as JUH6053_FPS} from './videos/juh-6053/base';
import {Juh6053} from './videos/juh-6053/Juh6053';
import {DURACAO as JUH6054_DURACAO, FPS as JUH6054_FPS} from './videos/juh-6054/base';
import {Juh6054} from './videos/juh-6054/Juh6054';
import {DURACAO as JUH6052_DURACAO, FPS as JUH6052_FPS} from './videos/juh-6052/base';
import {Juh6052} from './videos/juh-6052/Juh6052';
import {DURACAO as JUH6056_DURACAO, FPS as JUH6056_FPS} from './videos/juh-6056/base';
import {Juh6056} from './videos/juh-6056/Juh6056';
import {DURACAO as JUH6055_DURACAO, FPS as JUH6055_FPS} from './videos/juh-6055/base';
import {Juh6055} from './videos/juh-6055/Juh6055';
import {DURACAO as JUH6057_DURACAO, FPS as JUH6057_FPS} from './videos/juh-6057/base';
import {Juh6057} from './videos/juh-6057/Juh6057';
import {DURACAO as JUH6059_DURACAO, FPS as JUH6059_FPS} from './videos/juh-6059/base';
import {Juh6059} from './videos/juh-6059/Juh6059';
import {DURACAO as JUH6061_DURACAO, FPS as JUH6061_FPS} from './videos/juh-6061/base';
import {Juh6061} from './videos/juh-6061/Juh6061';
import {DURACAO as JUH6062_DURACAO, FPS as JUH6062_FPS} from './videos/juh-6062/base';
import {Juh6062} from './videos/juh-6062/Juh6062';
import {DURACAO as JUH6064_DURACAO, FPS as JUH6064_FPS} from './videos/juh-6064/base';
import {Juh6064} from './videos/juh-6064/Juh6064';
import {DURACAO as JUH6065_DURACAO, FPS as JUH6065_FPS} from './videos/juh-6065/base';
import {Juh6065} from './videos/juh-6065/Juh6065';
import {DURACAO as JUH6066_DURACAO, FPS as JUH6066_FPS} from './videos/juh-6066/base';
import {Juh6066} from './videos/juh-6066/Juh6066';
import {DURACAO as JUH6067_DURACAO, FPS as JUH6067_FPS} from './videos/juh-6067/base';
import {Juh6067} from './videos/juh-6067/Juh6067';
import {DURACAO as JUH1782_DURACAO, FPS as JUH1782_FPS} from './videos/juh-1782/base';
import {Juh1782} from './videos/juh-1782/Juh1782';
import {DURACAO as JUH1783_DURACAO, FPS as JUH1783_FPS} from './videos/juh-1783/base';
import {Juh1783} from './videos/juh-1783/Juh1783';
import {DURACAO as JUH1784_DURACAO, FPS as JUH1784_FPS} from './videos/juh-1784/base';
import {Juh1784} from './videos/juh-1784/Juh1784';
import {DURACAO as JUH1774_DURACAO, FPS as JUH1774_FPS} from './videos/juh-1774/base';
import {Juh1774} from './videos/juh-1774/Juh1774';
import {DURACAO as JUH1845_DURACAO, FPS as JUH1845_FPS} from './videos/juh-1845/base';
import {Juh1845} from './videos/juh-1845/Juh1845';
import {DURACAO as JUH1777_DURACAO, FPS as JUH1777_FPS} from './videos/juh-1777/base';
import {Juh1777} from './videos/juh-1777/Juh1777';
import {DURACAO as JUH1781_DURACAO, FPS as JUH1781_FPS} from './videos/juh-1781/base';
import {Juh1781} from './videos/juh-1781/Juh1781';
import {DURACAO as JUH1866_DURACAO, FPS as JUH1866_FPS} from './videos/juh-1866/base';
import {Juh1866} from './videos/juh-1866/Juh1866';
import {DURACAO as JUH1846_DURACAO, FPS as JUH1846_FPS} from './videos/juh-1846/base';
import {Juh1846} from './videos/juh-1846/Juh1846';
import {DURACAO as JUH1865_DURACAO, FPS as JUH1865_FPS} from './videos/juh-1865/base';
import {Juh1865} from './videos/juh-1865/Juh1865';
import {DURACAO as VENICIA042_DURACAO, FPS as VENICIA042_FPS} from './videos/venicia-042/base';
import {Venicia} from './videos/venicia-042/Venicia';
import {DURACAO as VENICIA044_DURACAO, FPS as VENICIA044_FPS} from './videos/venicia-044/base';
import {Venicia as Venicia044} from './videos/venicia-044/Venicia';
import {DURACAO as VENICIA045_DURACAO, FPS as VENICIA045_FPS} from './videos/venicia-045/base';
import {Venicia as Venicia045} from './videos/venicia-045/Venicia';
import {DURACAO as VENICIA046_DURACAO, FPS as VENICIA046_FPS} from './videos/venicia-046/base';
import {Venicia as Venicia046} from './videos/venicia-046/Venicia';
import {DURACAO as VENICIA047_DURACAO, FPS as VENICIA047_FPS} from './videos/venicia-047/base';
import {Venicia as Venicia047} from './videos/venicia-047/Venicia';
import {DURACAO as VENICIA048_DURACAO, FPS as VENICIA048_FPS} from './videos/venicia-048/base';
import {Venicia as Venicia048} from './videos/venicia-048/Venicia';
import {DURACAO as VENICIA049_DURACAO, FPS as VENICIA049_FPS} from './videos/venicia-049/base';
import {Venicia as Venicia049} from './videos/venicia-049/Venicia';
import {DURACAO as VENICIA050_DURACAO, FPS as VENICIA050_FPS} from './videos/venicia-050/base';
import {Venicia as Venicia050} from './videos/venicia-050/Venicia';
import {DURACAO as VENICIA051_DURACAO, FPS as VENICIA051_FPS} from './videos/venicia-051/base';
import {Venicia as Venicia051} from './videos/venicia-051/Venicia';
import {DURACAO as VENICIA052_DURACAO, FPS as VENICIA052_FPS} from './videos/venicia-052/base';
import {Venicia as Venicia052} from './videos/venicia-052/Venicia';
import {DURACAO as VENICIA053_DURACAO, FPS as VENICIA053_FPS} from './videos/venicia-053/base';
import {Venicia as Venicia053} from './videos/venicia-053/Venicia';
import {DURACAO as VENICIA054_DURACAO, FPS as VENICIA054_FPS} from './videos/venicia-054/base';
import {Venicia as Venicia054} from './videos/venicia-054/Venicia';
import {DURACAO as VENICIA055_DURACAO, FPS as VENICIA055_FPS} from './videos/venicia-055/base';
import {Venicia as Venicia055} from './videos/venicia-055/Venicia';
const FPS = 30;
const SEIS_SEGUNDOS = 6 * FPS;

export const RemotionRoot: React.FC = () => (
  <>
    {/* Exemplos que rodam sem nenhum vídeo. Servem de referência de estilo, não de padrão fixo. */}
    <Folder name="Estilos">
      <Composition id="MinimalSuico" component={MinimalSuico} width={1920} height={1080} fps={FPS} durationInFrames={SEIS_SEGUNDOS} />
      <Composition id="TerminalTecnico" component={TerminalTecnico} width={1920} height={1080} fps={FPS} durationInFrames={SEIS_SEGUNDOS} />
      <Composition id="PapelRecortadoLeve" component={PapelRecortadoLeve} width={1920} height={1080} fps={FPS} durationInFrames={SEIS_SEGUNDOS} />
      <Composition id="VerticalLegendas" component={VerticalLegendas} width={1080} height={1920} fps={FPS} durationInFrames={SEIS_SEGUNDOS} />
      <Composition id="VerticalPrint" component={VerticalPrint} width={1080} height={1920} fps={FPS} durationInFrames={SEIS_SEGUNDOS} />
      <Composition id="VerticalDados" component={VerticalDados} width={1080} height={1920} fps={FPS} durationInFrames={SEIS_SEGUNDOS} />
    </Folder>

    {/* Seus vídeos entram aqui: um <Folder name="001-slug"> por projeto, com o código em src/videos/<slug>/. */}
    <Folder name="001-mods">
      <Composition id="Mods" component={Mods} width={1920} height={1080} fps={MODS_FPS} durationInFrames={Math.round(MODS_DURACAO * MODS_FPS)} />
    </Folder>
    <Folder name="002-abertura-openclaw">
      <Composition id="OpenClaw" component={OpenClaw} width={1920} height={1080} fps={OPENCLAW_FPS} durationInFrames={Math.round(OPENCLAW_DURACAO * OPENCLAW_FPS)} />
      <Composition id="CapaOpenClaw" component={CapaOpenClaw} width={1280} height={720} fps={30} durationInFrames={1} />
      <Composition id="CapaOpenClawIA" component={CapaOpenClaw} defaultProps={{ia: "CAPA1.png"}} width={1280} height={720} fps={30} durationInFrames={1} />
    </Folder>
    <Folder name="003-harness">
      <Composition id="Harness" component={Harness} width={1920} height={1080} fps={HARNESS_FPS} durationInFrames={Math.round(HARNESS_DURACAO * HARNESS_FPS)} />
    </Folder>
    <Folder name="001-vsl1">
      <Composition id="Vsl1" component={Vsl1} width={1080} height={1920} fps={VSL1_FPS} durationInFrames={Math.round(VSL1_DURACAO * VSL1_FPS)} />
      <Composition id="Vsl1Icones" component={PranchaIcones} width={1920} height={1080} fps={30} durationInFrames={1} />
    </Folder>
    <Folder name="002-vsl2">
      <Composition id="Vsl2" component={Vsl2} width={1080} height={1920} fps={VSL2_FPS} durationInFrames={Math.round(VSL2_DURACAO * VSL2_FPS)} />
      <Composition id="Vsl2Icones" component={PranchaIconesVsl2} width={1920} height={1080} fps={30} durationInFrames={1} />
    </Folder>
    <Folder name="003-vsl3">
      <Composition id="Vsl3" component={Vsl3} width={1080} height={1920} fps={VSL3_FPS} durationInFrames={Math.round(VSL3_DURACAO * VSL3_FPS)} />
      <Composition id="Vsl3Logo" component={PranchaLogoVsl3} width={1920} height={1080} fps={30} durationInFrames={1} />
    </Folder>
    <Folder name="004-vsl4">
      <Composition id="Vsl4A" component={Vsl4A} width={1080} height={1920} fps={VSL4_FPS} durationInFrames={Math.round(VSL4_DURACAO * VSL4_FPS)} />
      <Composition id="Vsl4B" component={Vsl4B} width={1080} height={1920} fps={VSL4_FPS} durationInFrames={Math.round(VSL4_DURACAO_B * VSL4_FPS)} />
    </Folder>
    <Folder name="005-vsl5">
      <Composition id="Vsl5" component={Vsl5} width={1080} height={1920} fps={VSL5_FPS} durationInFrames={Math.round(VSL5_DURACAO * VSL5_FPS)} />
    </Folder>
    <Folder name="006-vsl6">
      <Composition id="Vsl6" component={Vsl6} width={1080} height={1920} fps={VSL6_FPS} durationInFrames={Math.round(VSL6_DURACAO * VSL6_FPS)} />
    </Folder>
    <Folder name="008-reel-mercedes">
      <Composition id="OrigemMercedes" component={Mercedes} width={1080} height={1920} fps={MERCEDES_FPS} durationInFrames={Math.round(MERCEDES_DURACAO * MERCEDES_FPS)} />
    </Folder>
    <Folder name="009-reel-kombi">
      <Composition id="UltimaKombi" component={Kombi} width={1080} height={1920} fps={KOMBI_FPS} durationInFrames={Math.round(KOMBI_DURACAO * KOMBI_FPS)} />
    </Folder>
    <Folder name="010-reel-itaipu">
      <Composition id="GurgelItaipu" component={Itaipu} width={1080} height={1920} fps={ITAIPU_FPS} durationInFrames={Math.round(ITAIPU_DURACAO * ITAIPU_FPS)} />
    </Folder>
    <Folder name="011-reel-peel">
      <Composition id="PeelP50" component={Peel} width={1080} height={1920} fps={PEEL_FPS} durationInFrames={Math.round(PEEL_DURACAO * PEEL_FPS)} />
    </Folder>
    <Folder name="012-reel-hilux">
      <Composition id="HiluxEletrica" component={Hilux} width={1080} height={1920} fps={HILUX_FPS} durationInFrames={Math.round(HILUX_DURACAO * HILUX_FPS)} />
    </Folder>
    <Folder name="013-reel-turbina">
      <Composition id="ChryslerTurbina" component={Turbina} width={1080} height={1920} fps={TURBINA_FPS} durationInFrames={Math.round(TURBINA_DURACAO * TURBINA_FPS)} />
    </Folder>
    <Folder name="033-reel-viper">
      <Composition id="ViperVidro" component={Viper} width={1080} height={1920} fps={VIPER_FPS} durationInFrames={Math.round(VIPER_DURACAO * VIPER_FPS)} />
    </Folder>
    <Folder name="034-reel-onix">
      <Composition id="OnixCrashTest" component={Onix} width={1080} height={1920} fps={ONIX_FPS} durationInFrames={Math.round(ONIX_DURACAO * ONIX_FPS)} />
    </Folder>
    <Folder name="035-reel-belair">
      <Composition id="BelAirCrashTest" component={BelAir} width={1080} height={1920} fps={BELAIR_FPS} durationInFrames={Math.round(BELAIR_DURACAO * BELAIR_FPS)} />
    </Folder>
    <Folder name="036-reel-yangwang">
      <Composition id="YangwangU8" component={Yangwang} width={1080} height={1920} fps={YANGWANG_FPS} durationInFrames={Math.round(YANGWANG_DURACAO * YANGWANG_FPS)} />
    </Folder>
    <Folder name="008-juh-6052">
      <Composition id="Juh6052" component={Juh6052} width={1080} height={1920} fps={JUH6052_FPS} durationInFrames={Math.round(JUH6052_DURACAO * JUH6052_FPS)} />
    </Folder>
    <Folder name="009-juh-6053">
      <Composition id="Juh6053" component={Juh6053} width={1080} height={1920} fps={JUH6053_FPS} durationInFrames={Math.round(JUH6053_DURACAO * JUH6053_FPS)} />
    </Folder>
    <Folder name="010-juh-6054">
      <Composition id="Juh6054" component={Juh6054} width={1080} height={1920} fps={JUH6054_FPS} durationInFrames={Math.round(JUH6054_DURACAO * JUH6054_FPS)} />
    </Folder>
    <Folder name="011-juh-6055">
      <Composition id="Juh6055" component={Juh6055} width={1080} height={1920} fps={JUH6055_FPS} durationInFrames={Math.round(JUH6055_DURACAO * JUH6055_FPS)} />
    </Folder>
    <Folder name="012-juh-6056">
      <Composition id="Juh6056" component={Juh6056} width={1080} height={1920} fps={JUH6056_FPS} durationInFrames={Math.round(JUH6056_DURACAO * JUH6056_FPS)} />
    </Folder>
    <Folder name="013-juh-6057">
      <Composition id="Juh6057" component={Juh6057} width={1080} height={1920} fps={JUH6057_FPS} durationInFrames={Math.round(JUH6057_DURACAO * JUH6057_FPS)} />
    </Folder>
    <Folder name="015-juh-6059">
      <Composition id="Juh6059" component={Juh6059} width={1080} height={1920} fps={JUH6059_FPS} durationInFrames={Math.round(JUH6059_DURACAO * JUH6059_FPS)} />
    </Folder>
    <Folder name="017-juh-6061">
      <Composition id="Juh6061" component={Juh6061} width={1080} height={1920} fps={JUH6061_FPS} durationInFrames={Math.round(JUH6061_DURACAO * JUH6061_FPS)} />
    </Folder>
    <Folder name="018-juh-6062">
      <Composition id="Juh6062" component={Juh6062} width={1080} height={1920} fps={JUH6062_FPS} durationInFrames={Math.round(JUH6062_DURACAO * JUH6062_FPS)} />
    </Folder>
    <Folder name="020-juh-6064">
      <Composition id="Juh6064" component={Juh6064} width={1080} height={1920} fps={JUH6064_FPS} durationInFrames={Math.round(JUH6064_DURACAO * JUH6064_FPS)} />
    </Folder>
    <Folder name="021-juh-6065">
      <Composition id="Juh6065" component={Juh6065} width={1080} height={1920} fps={JUH6065_FPS} durationInFrames={Math.round(JUH6065_DURACAO * JUH6065_FPS)} />
    </Folder>
    <Folder name="022-juh-6066">
      <Composition id="Juh6066" component={Juh6066} width={1080} height={1920} fps={JUH6066_FPS} durationInFrames={Math.round(JUH6066_DURACAO * JUH6066_FPS)} />
    </Folder>
    <Folder name="023-juh-6067">
      <Composition id="Juh6067" component={Juh6067} width={1080} height={1920} fps={JUH6067_FPS} durationInFrames={Math.round(JUH6067_DURACAO * JUH6067_FPS)} />
    </Folder>
    <Folder name="026-juh-1774">
      <Composition id="Juh1774" component={Juh1774} width={1080} height={1920} fps={JUH1774_FPS} durationInFrames={Math.round(JUH1774_DURACAO * JUH1774_FPS)} />
    </Folder>
    <Folder name="027-juh-1777">
      <Composition id="Juh1777" component={Juh1777} width={1080} height={1920} fps={JUH1777_FPS} durationInFrames={Math.round(JUH1777_DURACAO * JUH1777_FPS)} />
    </Folder>
    <Folder name="029-juh-1781">
      <Composition id="Juh1781" component={Juh1781} width={1080} height={1920} fps={JUH1781_FPS} durationInFrames={Math.round(JUH1781_DURACAO * JUH1781_FPS)} />
    </Folder>
    <Folder name="030-juh-1782">
      <Composition id="Juh1782" component={Juh1782} width={1080} height={1920} fps={JUH1782_FPS} durationInFrames={Math.round(JUH1782_DURACAO * JUH1782_FPS)} />
    </Folder>
    <Folder name="031-juh-1783">
      <Composition id="Juh1783" component={Juh1783} width={1080} height={1920} fps={JUH1783_FPS} durationInFrames={Math.round(JUH1783_DURACAO * JUH1783_FPS)} />
    </Folder>
    <Folder name="032-juh-1784">
      <Composition id="Juh1784" component={Juh1784} width={1080} height={1920} fps={JUH1784_FPS} durationInFrames={Math.round(JUH1784_DURACAO * JUH1784_FPS)} />
    </Folder>
    <Folder name="038-juh-1845">
      <Composition id="Juh1845" component={Juh1845} width={1080} height={1920} fps={JUH1845_FPS} durationInFrames={Math.round(JUH1845_DURACAO * JUH1845_FPS)} />
    </Folder>
    <Folder name="039-juh-1846">
      <Composition id="Juh1846" component={Juh1846} width={1080} height={1920} fps={JUH1846_FPS} durationInFrames={Math.round(JUH1846_DURACAO * JUH1846_FPS)} />
    </Folder>
    <Folder name="040-juh-1865">
      <Composition id="Juh1865" component={Juh1865} width={1080} height={1920} fps={JUH1865_FPS} durationInFrames={Math.round(JUH1865_DURACAO * JUH1865_FPS)} />
    </Folder>
    <Folder name="041-juh-1866">
      <Composition id="Juh1866" component={Juh1866} width={1080} height={1920} fps={JUH1866_FPS} durationInFrames={Math.round(JUH1866_DURACAO * JUH1866_FPS)} />
    </Folder>
    <Folder name="042-venicia-1">
      <Composition id="Venicia042" component={Venicia} width={1080} height={1920} fps={VENICIA042_FPS} durationInFrames={Math.round(VENICIA042_DURACAO * VENICIA042_FPS)} />
    </Folder>
    <Folder name="044-venicia-3">
      <Composition id="Venicia044" component={Venicia044} width={1080} height={1920} fps={VENICIA044_FPS} durationInFrames={Math.round(VENICIA044_DURACAO * VENICIA044_FPS)} />
    </Folder>
    <Folder name="045-venicia-multi-1">
      <Composition id="Venicia045" component={Venicia045} width={1080} height={1920} fps={VENICIA045_FPS} durationInFrames={Math.round(VENICIA045_DURACAO * VENICIA045_FPS)} />
    </Folder>
    <Folder name="046-venicia-multi-2">
      <Composition id="Venicia046" component={Venicia046} width={1080} height={1920} fps={VENICIA046_FPS} durationInFrames={Math.round(VENICIA046_DURACAO * VENICIA046_FPS)} />
    </Folder>
    <Folder name="047-venicia-multi-3">
      <Composition id="Venicia047" component={Venicia047} width={1080} height={1920} fps={VENICIA047_FPS} durationInFrames={Math.round(VENICIA047_DURACAO * VENICIA047_FPS)} />
    </Folder>
    <Folder name="048-venicia-multi-4">
      <Composition id="Venicia048" component={Venicia048} width={1080} height={1920} fps={VENICIA048_FPS} durationInFrames={Math.round(VENICIA048_DURACAO * VENICIA048_FPS)} />
    </Folder>
    <Folder name="049-venicia-multi-5">
      <Composition id="Venicia049" component={Venicia049} width={1080} height={1920} fps={VENICIA049_FPS} durationInFrames={Math.round(VENICIA049_DURACAO * VENICIA049_FPS)} />
    </Folder>
    <Folder name="050-venicia-c0314-1">
      <Composition id="Venicia050" component={Venicia050} width={1080} height={1920} fps={VENICIA050_FPS} durationInFrames={Math.round(VENICIA050_DURACAO * VENICIA050_FPS)} />
    </Folder>
    <Folder name="051-venicia-c0314-2">
      <Composition id="Venicia051" component={Venicia051} width={1080} height={1920} fps={VENICIA051_FPS} durationInFrames={Math.round(VENICIA051_DURACAO * VENICIA051_FPS)} />
    </Folder>
    <Folder name="052-venicia-c0314-3">
      <Composition id="Venicia052" component={Venicia052} width={1080} height={1920} fps={VENICIA052_FPS} durationInFrames={Math.round(VENICIA052_DURACAO * VENICIA052_FPS)} />
    </Folder>
    <Folder name="053-venicia-c0314-4">
      <Composition id="Venicia053" component={Venicia053} width={1080} height={1920} fps={VENICIA053_FPS} durationInFrames={Math.round(VENICIA053_DURACAO * VENICIA053_FPS)} />
    </Folder>
    <Folder name="054-venicia-c0314-5">
      <Composition id="Venicia054" component={Venicia054} width={1080} height={1920} fps={VENICIA054_FPS} durationInFrames={Math.round(VENICIA054_DURACAO * VENICIA054_FPS)} />
    </Folder>
    <Folder name="055-venicia-c0314-2-400ms">
      <Composition id="Venicia055" component={Venicia055} width={1080} height={1920} fps={VENICIA055_FPS} durationInFrames={Math.round(VENICIA055_DURACAO * VENICIA055_FPS)} />
    </Folder>
    <Folder name="037-reel-roadster">
      <Composition id="RoadsterVoador" component={Roadster} width={1080} height={1920} fps={ROADSTER_FPS} durationInFrames={Math.round(ROADSTER_DURACAO * ROADSTER_FPS)} />
    </Folder>
  </>
);
