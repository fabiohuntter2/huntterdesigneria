export type DemoScenePreset =
  | 'hero'
  | 'automotive'
  | 'music'
  | 'luxury'
  | 'documentary'
  | 'scifi';

export interface ProjectItem {
  id: string;
  clipCode: string;
  title: string;
  client: string;
  category: string;
  year: string;
  duration: string;
  camera: string;
  lens: string;
  fps: string;
  colorProfile: string;
  synopsis: string;
  scenePreset: DemoScenePreset;
  /**
   * Cole aqui a URL direta de um arquivo .mp4/.webm para substituir o preview.
   * Deixe como null para usar o vídeo cinematográfico procedural em tempo real.
   */
  previewVideoUrl: string | null;
  /**
   * Cole aqui um link do YouTube, Vimeo ou MP4 para abrir no Player Cinema ao clicar.
   */
  fullVideoUrl: string | null;
}

export interface ColorGradeScene {
  id: string;
  label: string;
  cameraSpec: string;
  lutName: string;
  exposure: string;
  variant: 'neon-street' | 'studio-portrait' | 'anamorphic-horizon';
  /**
   * Opcional: substitua pelas URLs das suas imagens reais Antes (LOG) e Depois (Color Graded).
   */
  rawImageUrl: string | null;
  gradedImageUrl: string | null;
}

export const SITE_CONFIG = {
  brand: {
    name: 'FABIO HUNTTER',
    shortTag: 'HUNTTER.CINE',
    role: 'DIREÇÃO CINEMATOGRÁFICA & FILMES 8K',
    location: 'SÃO LUÍS — MA',
    availability: 'DISPONÍVEL PARA PRODUÇÕES EM TODO O BRASIL',
    heroHeadlineTop: 'FABIO HUNTTER',
    heroHeadlineHighlight: 'DESIGNER IA',
    heroSubheadline:
      'Narrativas visuais com estética de set de Hollywood, captação anamórfica e pós-produção de alto impacto para marcas, artistas e grandes projetos.',
    bio: 'Diretor de fotografia, filmmaker, designer e produtor audiovisual baseado em São Luís - MA. Transformo ideias, marcas, canais e músicas em produções com peso visual, ritmo cirúrgico e acabamento de tela grande.',
    profileImageUrl: 'images/fabio-huntter-profile.jpg',
  },

  contact: {
    whatsappRaw: '5598999810660',
    whatsappDisplay: '(98) 99981-0660',
    email: 'contato@fabiohuntter.com',
    instagramHandle: '@fabiohuntterdesignerscanva',
    instagramUrl: 'https://www.instagram.com/fabiohuntterdesignerscanva/',
  },

  media: {
    heroBackgroundVideoUrl: 'videos/360_slow_motion_loop.mp4' as string | null,
    showreelFullVideoUrl: 'videos/002_FABIO.mp4' as string | null,
    showreelTitle: 'SHOWREEL // FABIO HUNTTER CINEMA',
    showreelDuration: '00:08',
  },

  cameraTelemetry: {
    sensor: 'RED V-RAPTOR 8K VV',
    codec: 'REDCODE RAW HQ',
    aspect: '2.39:1 ANAMORPHIC',
    fps: '24.00 FPS',
    colorSpace: 'REDWideGamutRGB / Log3G10',
  },

  projects: [
    {
      id: 'orbital-360',
      clipCode: 'A001_C001',
      title: 'ORBITAL 360 // METROPOLE',
      client: 'FABIO HUNTTER ORIGINALS',
      category: 'DIREÇÃO & SLOW MOTION',
      year: '2026',
      duration: '00:08',
      camera: 'ARRI ALEXA MINI LF',
      lens: 'COOKE ANAMORPHIC 35MM',
      fps: '120 FPS',
      colorProfile: 'WET ASPHALT LUT',
      synopsis:
        'Movimento orbital contínuo em 360° sob chuva urbana com reflexos neon, profundidade de campo rasa e fluidez cinematográfica.',
      scenePreset: 'hero',
      previewVideoUrl: 'videos/360_slow_motion_loop.mp4',
      fullVideoUrl: 'videos/360_slow_motion_loop.mp4',
    },
    {
      id: 'o-guardiao',
      clipCode: 'A002_C005',
      title: 'O GUARDIÃO // ÉPICO',
      client: 'HUNTTER PICTURES',
      category: 'TRAILER & VFX ÉPICO',
      year: '2026',
      duration: '00:06',
      camera: 'RED V-RAPTOR 8K',
      lens: 'PANAVISION C-SERIES',
      fps: '24 FPS',
      colorProfile: 'NORDIC STEEL DI',
      synopsis:
        'Produção épica estilo cinema hollywoodiano com atmosfera de neblina, faíscas em tempo real, narração dramática e trilha orquestral.',
      scenePreset: 'scifi',
      previewVideoUrl: 'videos/002_FABIO.mp4',
      fullVideoUrl: 'videos/002_FABIO.mp4',
    },
    {
      id: 'huntter-vi-gta',
      clipCode: 'A003_C012',
      title: 'HUNTTER VI // GTA EDITION',
      client: 'FABIO HUNTTER DESIGNER',
      category: 'MOTION & IDENTIDADE',
      year: '2026',
      duration: '00:06',
      camera: 'VIRTUAL CINE ENGINE',
      lens: 'ANAMORPHIC WIDE 24MM',
      fps: '60 FPS',
      colorProfile: 'VICE SUNSET GRADE',
      synopsis:
        'Abertura estilizada com estética de superprodução gamer, tipografia 3D personalizada, partida de motor e pôr do sol cinematográfico.',
      scenePreset: 'automotive',
      previewVideoUrl: 'videos/05_GTA_FABIO.mp4',
      fullVideoUrl: 'videos/05_GTA_FABIO.mp4',
    },
    {
      id: 'protocolo-cyber',
      clipCode: 'A004_C019',
      title: 'PROTOCOLO CYBER // VFX',
      client: 'HUNTTER FUTURISM',
      category: 'VFX & TRANSFORMAÇÃO SCI-FI',
      year: '2026',
      duration: '00:08',
      camera: 'ARRI ALEXA 35',
      lens: 'ZEISS MASTER ANAMORPHIC',
      fps: '24 FPS',
      colorProfile: 'TITANIUM CHROME DI',
      synopsis:
        'Transformação cibernética em estúdio com circuitos luminosos, texturização metálica em titânio e design sonoro futurístico.',
      scenePreset: 'scifi',
      previewVideoUrl: 'videos/cena_04_huntter.mp4',
      fullVideoUrl: 'videos/cena_04_huntter.mp4',
    },
    {
      id: 'esporte-tv-huntter',
      clipCode: 'A005_C024',
      title: 'SPORT 1 // TV HUNTTER WEB',
      client: 'TV HUNTTER ESPORTE',
      category: 'VINHETA 3D & BROADCAST',
      year: '2026',
      duration: '00:17',
      camera: '3D BROADCAST ENGINE',
      lens: 'VIRTUAL TELE 70MM',
      fps: '60 FPS',
      colorProfile: 'BROADCAST CLEAN DI',
      synopsis:
        'Vinheta tridimensional mecânica estilo emissora esportiva com tipografia metálica articulada, câmeras dinâmicas e identidade de canal.',
      scenePreset: 'luxury',
      previewVideoUrl: 'videos/ESPORTE_1_HUNTTER_WEB.mp4',
      fullVideoUrl: 'videos/ESPORTE_1_HUNTTER_WEB.mp4',
    },
    {
      id: 'hunttercast-web',
      clipCode: 'A006_C031',
      title: 'HUNTTERCAST // TV WEB',
      client: 'HUNTTERCAST',
      category: 'ABERTURA 3D MACRO',
      year: '2026',
      duration: '00:20',
      camera: 'MACRO OPTICS RIG',
      lens: 'LAOWA 24MM PROBE',
      fps: '24 FPS',
      colorProfile: 'GOLD CHROME LUT',
      synopsis:
        'Abertura macro cinematográfica com aberração cromática real, metais escovados em ouro e transição em obturador para podcast e TV Web.',
      scenePreset: 'music',
      previewVideoUrl: 'videos/hunttercast_final.mp4',
      fullVideoUrl: 'videos/hunttercast_final.mp4',
    },
  ] as ProjectItem[],

  colorScenes: [
    {
      id: 'neon-street',
      label: 'CENA 01 // RUA NOTURNA',
      cameraSpec: 'ARRI LogC4 • ISO 1600 • 35mm T1.4',
      lutName: 'HUNTTER_CRIMSON_35MM.cube',
      exposure: '+0.3 EV',
      variant: 'neon-street',
      rawImageUrl: null,
      gradedImageUrl: null,
    },
    {
      id: 'studio-portrait',
      label: 'CENA 02 // RETRATO DE SET',
      cameraSpec: 'RED Log3G10 • ISO 800 • 50mm Anamorphic',
      lutName: 'HOLLYWOOD_TITANIUM_DI.cube',
      exposure: '0.0 EV',
      variant: 'studio-portrait',
      rawImageUrl: null,
      gradedImageUrl: null,
    },
    {
      id: 'anamorphic-horizon',
      label: 'CENA 03 // HORIZONTE ANAMÓRFICO',
      cameraSpec: 'SONY S-Log3 • ISO 640 • 24mm ND 1.2',
      lutName: 'BLADE_ANAMORPHIC_V4.cube',
      exposure: '-0.2 EV',
      variant: 'anamorphic-horizon',
      rawImageUrl: null,
      gradedImageUrl: null,
    },
  ] as ColorGradeScene[],

  services: [
    {
      code: '01 // PRÉ & DIREÇÃO',
      title: 'DIREÇÃO & CONCEITO VISUAL',
      description:
        'Roteiro visual, storyboard cinematográfico, direção de elenco e estética sob medida para posicionar sua marca em outro patamar.',
      specs: ['Tratamento de Direção', 'Moodboard & Luz', 'Decupagem de Set'],
    },
    {
      code: '02 // SET & CAPTAÇÃO',
      title: 'CINEMATOGRAFIA 8K & FPV',
      description:
        'Captação em formato RAW de cinema, lentes anamórficas, estabilização motorizada e voos FPV de precisão para cenas impossíveis.',
      specs: ['RAW 6K / 8K 24FPS', 'Lentes Anamórficas', 'Drone Cine & FPV'],
    },
    {
      code: '03 // PÓS-PRODUÇÃO',
      title: 'EDIÇÃO, VFX & COLOR GRADING',
      description:
        'Montagem com ritmo de trailer, tratamento de cor nível Hollywood (DaVinci Resolve), clean-up/VFX e sound design espacial.',
      specs: ['Color Grading 35mm', 'Sound Design Imersivo', 'Entrega 4K / Reels'],
    },
  ],

  briefingTypes: [
    'Comercial para Marca',
    'Videoclipe Musical',
    'Evento / Aftermovie',
    'Filme Automotivo / Esporte',
    'Edição & Color Grading',
  ],
};
