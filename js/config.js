// Los recursos multimedia se resuelven desde index.html.
const graphics = './assets/images/placeholders/';

export const profile = {
  name: '',
  focus: 'Diseño, control y tecnología',
  description: 'Soy estudiante de Ingeniería Mecánica. Me interesa desarrollar soluciones que integren diseño mecánico, mecatrónica, sistemas embebidos, control y energías renovables.',
  university: 'Pontificia Universidad Javeriana',
  interests: ['Diseño mecánico', 'Mecatrónica', 'Sistemas embebidos', 'Control', 'Energías renovables', 'Manufactura'],
  portrait: { src: graphics + 'perfil.svg', alt: 'Marco gráfico provisional para el retrato', caption: 'Retrato pendiente' },
  contact: {
    description: 'Me interesan los nuevos retos de ingeniería, las colaboraciones técnicas y las oportunidades profesionales.',
    email: '',
    linkedin: '',
    github: '',
    resume: '',
  },
};

function illustration(file, alt) {
  return { src: graphics + file + '.svg', alt, provisional: true };
}

const media = {
  cycloidal: illustration('cicloidal', 'Ilustración del mecanismo cicloidal con la carcasa y los discos separados'),
  bench: illustration('banco', 'Ilustración de un motor y un sistema de carga sobre una base de pruebas'),
  pcb: illustration('placa', 'Ilustración de una placa electrónica con circuitos integrados y pistas'),
  solar: illustration('solar', 'Diagrama conceptual del flujo entre el panel solar, el controlador y la batería'),
  grinder: illustration('rectificadora', 'Ilustración conceptual de una máquina rectificadora con muela y mesa'),
  cad: illustration('cad', 'Dibujo técnico ilustrativo de un componente mecánico'),
  cam: illustration('cam', 'Trazado ilustrativo de una trayectoria de mecanizado'),
  schematic: illustration('esquema', 'Esquemático electrónico ilustrativo'),
  code: illustration('codigo', 'Representación gráfica de un editor de código'),
  simulation: illustration('simulacion', 'Ilustración de líneas de flujo y un mapa de simulación'),
  results: illustration('analisis', 'Representación de ejes y series sin valores experimentales'),
};

function overview(description, image, objective, scope, technologies) {
  return {
    label: 'Vista general', description, media: image,
    facts: { Objetivo: objective, Alcance: scope }, technologies,
  };
}

export const projects = [
  {
    id: 'reductor',
    title: 'Reductor de velocidad cicloidal',
    category: 'Diseño mecánico y manufactura',
    slides: [
      overview('Diseño, fabricación e implementación de un reductor de velocidad cicloidal para aplicaciones de control de movimiento de precisión.', media.cycloidal, 'Reducir la velocidad de giro para el control de movimiento.', 'Diseño mecánico, mecanizado y ensamble.', ['CAD', 'CAM', 'CNC', 'Control de movimiento']),
      { label: 'Diseño mecánico', description: 'Geometría del disco cicloidal, disposición de los rodillos, eje excéntrico y componentes de transmisión.', media: media.cad },
      { label: 'Fabricación y ensamble', description: 'Preparación de trayectorias CAM, mecanizado CNC de componentes y ensamble del mecanismo.', media: media.cam },
      { label: 'Resultados y documentación', description: 'Las pruebas de funcionamiento, las fotografías del prototipo y la documentación técnica están pendientes de publicación.', media: media.results },
    ],
  },
  {
    id: 'banco-bldc',
    title: 'Banco de pruebas para motores BLDC',
    category: 'Mecatrónica e instrumentación',
    slides: [
      overview('Banco experimental para caracterizar motores de corriente continua sin escobillas bajo distintas condiciones de operación.', media.bench, 'Medir y analizar la respuesta del motor bajo diferentes condiciones de carga.', 'Diseño del banco, instrumentación y adquisición de datos.', ['Motores BLDC', 'Sensores', 'Adquisición de datos']),
      { label: 'Diseño mecánico y del sistema', description: 'Disposición de los componentes del banco, soporte del motor y sistema de aplicación de carga.', media: media.cad },
      { label: 'Electrónica e instrumentación', description: 'Sensores, microcontroladores y adquisición de datos para registrar el comportamiento del motor durante las pruebas.', media: media.schematic },
      { label: 'Resultados experimentales', description: 'Las gráficas de velocidad, las mediciones y las comparaciones con modelos matemáticos están pendientes de publicación.', media: media.results },
    ],
  },
  {
    id: 'control-embebido',
    title: 'Sistemas de control embebido',
    category: 'Electrónica y sistemas embebidos',
    slides: [
      overview('Desarrollo de hardware electrónico a medida y sistemas embebidos para aplicaciones de ingeniería y control de movimiento.', media.pcb, 'Integrar la electrónica y el firmware en plataformas de control.', 'Diseño de circuitos y programación embebida.', ['PCB', 'Microcontroladores', 'Firmware']),
      { label: 'Diseño electrónico', description: 'Selección de componentes, diseño de esquemáticos y distribución de la placa de circuito impreso.', media: media.schematic },
      { label: 'Programación embebida', description: 'Organización del firmware, comunicación con periféricos y algoritmos de control.', media: media.code },
      { label: 'Implementación', description: 'Las fotografías de las placas, las pruebas de funcionamiento y la documentación están pendientes de publicación.', media: media.pcb },
    ],
  },
  {
    id: 'controlador-solar',
    title: 'Controlador de carga solar y BMS',
    category: 'Energías renovables y electrónica de potencia',
    status: 'En desarrollo',
    slides: [
      overview('Arquitectura modular para generación fotovoltaica, carga de baterías y gestión del almacenamiento energético.', media.solar, 'Coordinar la generación solar, la carga y la gestión de las baterías.', 'Arquitectura del sistema y diseño electrónico.', ['Fotovoltaica', 'Electrónica de potencia', 'BMS']),
      { label: 'Arquitectura del sistema', description: 'Integración de la generación fotovoltaica con el bus de corriente continua, el controlador de carga y el sistema de gestión de baterías (BMS).', media: media.solar },
      { label: 'Diseño electrónico', description: 'Planteamiento modular de las placas, los microcontroladores, la instrumentación y los sistemas de protección.', media: media.schematic },
    ],
  },
  {
    id: 'rectificadora',
    title: 'Máquina rectificadora',
    category: 'Diseño mecánico y manufactura',
    slides: [
      overview('Proyecto de ingeniería centrado en el diseño y desarrollo de una máquina rectificadora.', media.grinder, 'Definir la arquitectura mecánica de una máquina para operaciones de rectificado.', 'Diseño de la máquina y sus componentes.', ['Diseño de máquinas', 'CAD', 'Manufactura']),
      { label: 'Diseño mecánico', description: 'Arquitectura de la máquina, modelado de componentes y desarrollo de planos de ingeniería.', media: media.cad },
      { label: 'Fabricación e implementación', description: 'Procesos de fabricación, componentes y ensamble de la máquina.', media: media.cam },
      { label: 'Resultados y documentación', description: 'Las fotografías finales, las pruebas y los documentos técnicos están pendientes de publicación.', media: media.results },
    ],
  },
];

export const skillGroups = [
  {
    id: 'diseno',
    title: 'Diseño mecánico y manufactura',
    cards: [
      ['Diseño CAD', 'SolidWorks', media.cad],
      ['Programación CAM', 'Mastercam', media.cam],
      ['Manufactura CNC', 'Fresado CNC', media.grinder],
      ['Dibujo técnico', 'Planos de ingeniería', media.cad],
      ['Ensambles mecánicos', 'Diseño de máquinas', media.cycloidal],
      ['Análisis mecánico', 'Cálculos de ingeniería', media.results],
    ],
  },
  {
    id: 'electronica',
    title: 'Electrónica y sistemas embebidos',
    cards: [
      ['Diseño de PCB', 'KiCad', media.pcb],
      ['Esquemáticos electrónicos', 'Diseño de circuitos', media.schematic],
      ['Sistemas embebidos', 'Microcontroladores PIC', media.pcb],
      ['Microcontroladores', 'ESP32', media.code],
      ['Instrumentación', 'Sensores y medición', media.bench],
      ['Control de motores', 'Controladores y actuadores', media.schematic],
    ],
  },
  {
    id: 'programacion',
    title: 'Programación y desarrollo de software',
    cards: [
      ['Python', 'Aplicaciones de ingeniería', media.code],
      ['MATLAB', 'Cómputo numérico', media.results],
      ['Programación en C', 'Software embebido', media.code],
      ['Desarrollo de interfaces', 'Interfaces de ingeniería', media.results],
      ['ROS 2', 'Robótica y automatización', media.code],
    ],
  },
  {
    id: 'simulacion',
    title: 'Simulación e ingeniería de control',
    cards: [
      ['Dinámica de fluidos computacional', 'CFD', media.simulation],
      ['FEniCSx', 'Simulación numérica', media.simulation],
      ['ParaView', 'Visualización científica', media.simulation],
      ['Sistemas de control', 'Modelado de sistemas dinámicos', media.schematic],
      ['Métodos numéricos', 'Análisis de ingeniería', media.code],
      ['Análisis de datos experimentales', 'Procesamiento de datos', media.results],
    ],
  },
];
