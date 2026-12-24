export type ChapterId = "prologue" | "ch1" | "ch2" | "ch3" | "ch4" | "ch5";

export type Speaker = "narrator" | "hiram" | "nairin" | "thought" | "friend" | "manager";

export type MemoryIcon =
  | "heart"
  | "home"
  | "laptop"
  | "photo"
  | "eye"
  | "note"
  | "smile"
  | "locker"
  | "phone"
  | "ticket"
  | "music"
  | "film"
  | "car"
  | "reels"
  | "message"
  | "star"
  | "flower"
  | "cafe";

export type Chapter = {
  id: ChapterId;
  label: string;
  title: string;
  subtitle: string;
  description: string;
  next?: ChapterId;
};

export type Memory = {
  id: string;
  chapterId: ChapterId;
  title: string;
  text: string;
  icon: MemoryIcon;
};

export type DialogueNode = {
  speaker: Speaker;
  text: string;
  next?: string;
  choices?: { label: string; next: string }[];
};

export type Dialogue = {
  start: string;
  nodes: Record<string, DialogueNode>;
};

export type SpeakerInfo = {
  name: string;
  role: string;
  color: string;
  tint: string;
};

export const CHAPTER_ORDER: ChapterId[] = ["prologue", "ch1", "ch2", "ch3", "ch4", "ch5"];

export const CHAPTERS: Record<ChapterId, Chapter> = {
  prologue: {
    id: "prologue",
    label: "Prólogo",
    title: "El precio del sueño",
    subtitle: "A los 20 y a los 22",
    description:
      "Tenías el empleo de tus sueños, el salario y la vida que muchos imaginan. Hasta que el código te dejó sin fuerzas y decidiste volver al pueblo.",
    next: "ch1",
  },
  ch1: {
    id: "ch1",
    label: "Capítulo 1",
    title: "La corazonada",
    subtitle: "El Office Depot",
    description:
      "Buscando empleo pasaste frente al Office Depot. Una corazonada fuerte te dijo que preguntaras. Y adentro estabas tú, Nairin.",
    next: "ch2",
  },
  ch2: {
    id: "ch2",
    label: "Capítulo 2",
    title: "Piso y servicentro",
    subtitle: "«Pues en la basura»",
    description:
      "Trabajando en piso, su foto en las paredes te distraía más de lo normal. En servicentro, una respuesta cortante te hizo pensar que no le interesabas.",
    next: "ch3",
  },
  ch3: {
    id: "ch3",
    label: "Capítulo 3",
    title: "Los lockers",
    subtitle: "Instagram y un plan de cine",
    description:
      "Ella te preguntó si era pesado estar en piso. Caminaron juntos a la salida. Conseguiste su Instagram y se armó un plan para ir al cine.",
    next: "ch4",
  },
  ch4: {
    id: "ch4",
    label: "Capítulo 4",
    title: "La salida al cine",
    subtitle: "Spider-Man y una reversa",
    description:
      "Canciones favoritas de Nairin en el coche, entradas, combos y Spider-Man. En su casa casi pasa algo terrible... y ella solo se reía.",
    next: "ch5",
  },
  ch5: {
    id: "ch5",
    label: "Capítulo 5",
    title: "La confesión",
    subtitle: "Me gustas mucho",
    description:
      "Ella te contó algo muy personal y la escuchaste con el corazón. Después de días de mensajes, confesaste lo que sentías.",
  },
};

export const MEMORIES = {
  "m-dream": {
    id: "m-dream",
    chapterId: "prologue",
    title: "El sueño",
    text: "A los 20 conseguiste el empleo de tus sueños y una vida envidiable. También conociste el cansancio de quemarte con el código.",
    icon: "laptop",
  },
  "m-return": {
    id: "m-return",
    chapterId: "prologue",
    title: "Volver a casa",
    text: "A los 22 decidiste regresar al pueblo con tus papás. Querías un trabajo normal y descansar la cabeza.",
    icon: "home",
  },
  "m-gut": {
    id: "m-gut",
    chapterId: "ch1",
    title: "La corazonada",
    text: "No eras de creer en presentimientos, pero aquella sensación fue demasiado real. Preguntaste, te contrataron y la viste llegar sonriendo.",
    icon: "heart",
  },
  "m-photo": {
    id: "m-photo",
    chapterId: "ch2",
    title: "Su foto en la pared",
    text: "Trabajando en piso, mirabas las fotos de los empleados. La de ella te parecía hermosísima.",
    icon: "photo",
  },
  "m-glance": {
    id: "m-glance",
    chapterId: "ch2",
    title: "Miradas de reojo",
    text: "Desde piso la mirabas de reojo en servicentro. Casi te descubre.",
    icon: "eye",
  },
  "m-trash": {
    id: "m-trash",
    chapterId: "ch2",
    title: "«Pues en la basura»",
    text: "Su respuesta fue directa y cortante. Pensaste que no le interesaba hablar contigo y decidiste mantener la distancia.",
    icon: "note",
  },
  "m-smile": {
    id: "m-smile",
    chapterId: "ch2",
    title: "Sonrisas en el pasillo",
    text: "Sin darte cuenta, ella empezó a sonreírte en los pasillos. Tú fingías no verla, enfocado en ahorrar para tu emprendimiento.",
    icon: "smile",
  },
  "m-locker": {
    id: "m-locker",
    chapterId: "ch3",
    title: "La pregunta del locker",
    text: "«¿Es muy pesado estar en piso?». Apenas lo podías creer. Platicaron y caminaron juntos hasta la salida.",
    icon: "locker",
  },
  "m-instagram": {
    id: "m-instagram",
    chapterId: "ch3",
    title: "Su Instagram",
    text: "Pediste su Instagram a un compañero y funcionó. Ella también te pidió el tuyo.",
    icon: "phone",
  },
  "m-movie": {
    id: "m-movie",
    chapterId: "ch3",
    title: "Plan de cine",
    text: "En la plática con amigos en común, mencionaste ir al cine. Días después se armó la salida.",
    icon: "ticket",
  },
  "m-playlist": {
    id: "m-playlist",
    chapterId: "ch4",
    title: "Sus canciones",
    text: "En el camino al cine pusiste sus canciones favoritas. Te gustaban, pero también querías que viera que te interesaba conocerla.",
    icon: "music",
  },
  "m-cinema": {
    id: "m-cinema",
    chapterId: "ch4",
    title: "Spider-Man",
    text: "Entradas, combos y una función de Spider-Man. Ella se veía preciosa. Casi no le hablaste directo: te intimidaba demasiado.",
    icon: "film",
  },
  "m-photo-cine": {
    id: "m-photo-cine",
    chapterId: "ch4",
    title: "La foto del cine",
    text: "Salieron de la función y tomaron fotos. Fue divertido y no querías que la noche terminara.",
    icon: "star",
  },
  "m-reversa": {
    id: "m-reversa",
    chapterId: "ch4",
    title: "La reversa",
    text: "Al dejarla en su casa casi la atropellas: de los nervios diste reversa en vez de avanzar. Ella solo se reía y tú te disculpabas a morir.",
    icon: "car",
  },
  "m-reels": {
    id: "m-reels",
    chapterId: "ch4",
    title: "Reels y mensajes",
    text: "Le mandaste reels para empezar a platicar y funcionó. Hablaban todo el día por Instagram mientras trabajaban.",
    icon: "reels",
  },
  "m-advice": {
    id: "m-advice",
    chapterId: "ch5",
    title: "Un consejo del corazón",
    text: "Ella te contó una situación muy personal. La escuchaste, le diste un consejo sincero y te rompió verla llorar.",
    icon: "heart",
  },
  "m-confession": {
    id: "m-confession",
    chapterId: "ch5",
    title: "Me gustas mucho",
    text: "Se lo dijiste por mensaje sin buscar nada a cambio. Ella al principio no entendía... y luego te correspondió.",
    icon: "message",
  },
  "m-dates": {
    id: "m-dates",
    chapterId: "ch5",
    title: "Comidas juntos",
    text: "La invitaste a salir en los horarios de comida. Su presencia siempre te puso nervioso y te intimidaba demasiado.",
    icon: "cafe",
  },
} satisfies Record<string, Memory>;

export type MemoryId = keyof typeof MEMORIES;

export const MEMORY_ORDER: MemoryId[] = [
  "m-dream",
  "m-return",
  "m-gut",
  "m-photo",
  "m-glance",
  "m-trash",
  "m-smile",
  "m-locker",
  "m-instagram",
  "m-movie",
  "m-playlist",
  "m-cinema",
  "m-photo-cine",
  "m-reversa",
  "m-reels",
  "m-advice",
  "m-confession",
  "m-dates",
];

export const SPEAKERS: Record<Speaker, SpeakerInfo> = {
  narrator: { name: "Narrador", role: "La historia", color: "#ffd166", tint: "#3d2f5c" },
  hiram: { name: "Hiram", role: "Tú", color: "#7dd3fc", tint: "#1e3a5f" },
  nairin: { name: "Nairin", role: "Ella", color: "#ff9fbd", tint: "#5a2947" },
  thought: { name: "Tu mente", role: "Pensamiento", color: "#c4b5fd", tint: "#362a5e" },
  friend: { name: "Compañero", role: "Amigo del trabajo", color: "#86efac", tint: "#254a3a" },
  manager: { name: "Encargado", role: "Office Depot", color: "#cbd5e1", tint: "#36415a" },
};

export const DIALOGUES: Record<string, Dialogue> = {
  "prologue-intro": {
    start: "a",
    nodes: {
      a: {
        speaker: "thought",
        text: "A los 20 tenía el empleo de mis sueños... y también un cansancio que no sabía cómo quitarme.",
        next: "b",
      },
      b: {
        speaker: "thought",
        text: "Código, fechas límite, una vida que otros llamarían de ensueño. Hasta que un día ya no pude más.",
        next: "c",
      },
      c: {
        speaker: "narrator",
        text: "A los 22 decidí volver al pueblo con mis papás y buscar un trabajo normal. Solo quería descansar la cabeza.",
      },
    },
  },
  "prologue-desk": {
    start: "a",
    nodes: {
      a: {
        speaker: "narrator",
        text: "Tu escritorio sigue ahí, con la computadora apagada y unas líneas de código a medio terminar.",
        next: "b",
      },
      b: {
        speaker: "hiram",
        text: "El sueño se sentía increíble... hasta que el código me dejó sin ganas de todo.",
        next: "c",
      },
      c: {
        speaker: "thought",
        text: "Me sentía cansado y quemado. Pero todavía no sabía cómo parar.",
      },
    },
  },
  "prologue-bed": {
    start: "a",
    nodes: {
      a: {
        speaker: "thought",
        text: "Mi cama de siempre. Más blanda que cualquier sofá de oficina.",
      },
    },
  },
  "prologue-suitcase": {
    start: "a",
    nodes: {
      a: {
        speaker: "narrator",
        text: "La maleta sigue sin deshacer del todo. Volver al pueblo fue una decisión rara... y a la vez, la más tranquila en meses.",
        next: "b",
      },
      b: {
        speaker: "thought",
        text: "A los 22, otra vez en casa. A ver qué encuentro.",
      },
    },
  },
  "prologue-window": {
    start: "a",
    nodes: {
      a: {
        speaker: "thought",
        text: "El pueblo se ve pequeño desde aquí. Pequeño... y en calma.",
      },
    },
  },
  "prologue-exit": {
    start: "a",
    nodes: {
      a: {
        speaker: "hiram",
        text: "Bueno... hora de buscar empleo.",
        next: "b",
      },
      b: {
        speaker: "narrator",
        text: "Tomé mis cosas y salí. No sabía que, a pocas cuadras, una corazonada me estaba esperando.",
      },
    },
  },
  "ch1-intro": {
    start: "a",
    nodes: {
      a: {
        speaker: "narrator",
        text: "Unos días después, buscando empleo por el pueblo, pasé frente a un Office Depot.",
        next: "b",
      },
      b: {
        speaker: "thought",
        text: "No le presté mucha atención al principio... hasta que algo me detuvo en seco.",
        next: "c",
      },
      c: {
        speaker: "narrator",
        text: "Fue una corazonada. Un presentimiento fuerte, rarísimo en mí, que me decía: pregunta.",
      },
    },
  },
  "ch1-gut": {
    start: "a",
    nodes: {
      a: {
        speaker: "thought",
        text: "Esto es una locura. Yo no soy de creer en presentimientos ni en cuentos...",
        next: "b",
      },
      b: {
        speaker: "thought",
        text: "...pero se sintió tan real. Como si tuviera que preguntar sí o sí.",
        choices: [
          { label: "Hacerle caso a la corazonada", next: "follow" },
          { label: "Intentar seguir de largo", next: "ignore" },
        ],
      },
      ignore: {
        speaker: "thought",
        text: "Intenté dar un paso más... y la corazonada se hizo más fuerte.",
        next: "follow",
      },
      follow: {
        speaker: "hiram",
        text: "Está bien. Voy a preguntar.",
      },
    },
  },
  "ch1-ask": {
    start: "a",
    nodes: {
      a: {
        speaker: "hiram",
        text: "Buenas tardes. Disculpe, ¿saben si están contratando?",
        next: "b",
      },
      b: {
        speaker: "manager",
        text: "Sí, justo estamos buscando gente. ¿Puedes empezar ya?",
        next: "c",
      },
      c: {
        speaker: "hiram",
        text: "Sí, claro que sí.",
        next: "d",
      },
      d: {
        speaker: "narrator",
        text: "Y así, casi sin buscarlo, terminé trabajando en el Office Depot.",
      },
    },
  },
  "ch1-meet": {
    start: "a",
    nodes: {
      a: {
        speaker: "narrator",
        text: "Y entonces la vi. Ya la había visto meses atrás, pero esta vez llegaba sonriendo, de su hora de comida, riendo con sus compañeros.",
        next: "b",
      },
      b: {
        speaker: "thought",
        text: "Tan sonriente... tan linda. Me cautivó en esos segundos.",
        next: "c",
      },
      c: {
        speaker: "narrator",
        text: "Sin pensarlo mucho, me acerqué, le tomé la mano y me presenté:",
        next: "d",
      },
      d: {
        speaker: "hiram",
        text: "Mucho gusto en conocerte, Nairin. Me llamo Hiram.",
        next: "e",
      },
      e: {
        speaker: "thought",
        text: "Por Dios, esta chica es preciosísima.",
      },
    },
  },
  "ch2-intro": {
    start: "a",
    nodes: {
      a: {
        speaker: "narrator",
        text: "Los días en el Office Depot pasaron. Trabajaba en piso, acomodando, cargando, ordenando...",
        next: "b",
      },
      b: {
        speaker: "thought",
        text: "Y en las paredes había fotos de los empleados. Entre todas, siempre terminaba mirando la de ella.",
        next: "c",
      },
      c: {
        speaker: "thought",
        text: "Ella trabajaba en servicentro. Y yo... bueno. Digamos que la veía de reojo más de lo necesario.",
      },
    },
  },
  "ch2-photo": {
    start: "a",
    nodes: {
      a: {
        speaker: "narrator",
        text: "En la pared hay fotos del equipo. Ahí está Nairin, sonriendo a la cámara.",
        next: "b",
      },
      b: {
        speaker: "thought",
        text: "Me parecía hermosísima. Y ni siquiera me había atrevido a hablarle bien todavía.",
      },
    },
  },
  "ch2-papers-pick": {
    start: "a",
    nodes: {
      a: {
        speaker: "thought",
        text: "Unos papeles tirados en el piso. Mejor los recojo... pero ¿dónde se tiran?",
        next: "b",
      },
      b: {
        speaker: "narrator",
        text: "Miré hacia servicentro. Ahí estaba ella.",
      },
    },
  },
  "ch2-busy": {
    start: "a",
    nodes: {
      a: {
        speaker: "nairin",
        text: "¿Sí?",
        next: "b",
      },
      b: {
        speaker: "thought",
        text: "Me quedé en blanco. Mejor no molestarla todavía...",
      },
    },
  },
  "ch2-notyet-nopapers": {
    start: "a",
    nodes: {
      a: {
        speaker: "thought",
        text: "Aún no termino lo del piso. Mejor me quedo un rato más.",
      },
    },
  },
  "ch2-notyet": {
    start: "a",
    nodes: {
      a: {
        speaker: "thought",
        text: "Quería hablar con Nairin antes de irme. Aunque fuera solo para preguntar dónde tirar estos papeles.",
      },
    },
  },
  "ch2-trash": {
    start: "a",
    nodes: {
      a: {
        speaker: "hiram",
        text: "Disculpa... ¿sabes dónde puedo tirar unos papeles?",
        next: "b",
      },
      b: {
        speaker: "nairin",
        text: "Pues en la basura.",
        next: "c",
      },
      c: {
        speaker: "thought",
        text: "Uy, qué cortante. Quizá solo no le interesa hablar conmigo.",
        next: "d",
      },
      d: {
        speaker: "narrator",
        text: "Después le hice un par de preguntas. Le señalé las imágenes grandes de las paredes.",
        next: "e",
      },
      e: {
        speaker: "hiram",
        text: "¿Tú haces estas imágenes grandes?",
        next: "f",
      },
      f: {
        speaker: "nairin",
        text: "Sí.",
        next: "g",
      },
      g: {
        speaker: "hiram",
        text: "¿No te da lástima que las tiremos?",
        next: "h",
      },
      h: {
        speaker: "nairin",
        text: "Pues no. Para eso son. Igual luego hacemos más, así que no me importa.",
        next: "i",
      },
      i: {
        speaker: "thought",
        text: "Esta chica es muy cortante. No le interesa hablar, así que no la molestaré más.",
        next: "j",
      },
      j: {
        speaker: "thought",
        text: "Mantendré mi distancia.",
      },
    },
  },
  "ch2-smile": {
    start: "a",
    nodes: {
      a: {
        speaker: "narrator",
        text: "Pasaron los días. Casi sin darme cuenta, ella empezaba a sonreírme en los pasillos.",
        next: "b",
      },
      b: {
        speaker: "thought",
        text: "Yo, enfocado en ahorrar para mi emprendimiento, fingía no darme cuenta y mantenía mi distancia.",
        next: "c",
      },
      c: {
        speaker: "narrator",
        text: "Pero siempre la veía. Aunque tratara de ignorarla.",
      },
    },
  },
  "ch2-glance-1": {
    start: "a",
    nodes: {
      a: {
        speaker: "thought",
        text: "Solo una mirada rápida... está lindísima cuando está concentrada.",
      },
    },
  },
  "ch2-glance-2": {
    start: "a",
    nodes: {
      a: {
        speaker: "thought",
        text: "Vale, otra miradita. Nadie se va a dar cuenta, ¿o sí?",
      },
    },
  },
  "ch2-glance-3": {
    start: "a",
    nodes: {
      a: {
        speaker: "narrator",
        text: "De repente levantó la vista. Rápido, fingí estar revisando los estantes.",
        next: "b",
      },
      b: {
        speaker: "thought",
        text: "Uy... creo que casi me descubre.",
      },
    },
  },
  "ch3-locker": {
    start: "a",
    nodes: {
      a: {
        speaker: "narrator",
        text: "Llegué a los lockers cansado. Ella abrió el suyo, justo a la izquierda del mío. La miré y me miró.",
        next: "b",
      },
      b: {
        speaker: "thought",
        text: "Fingí ignorar los nervios que me daba tenerla tan cerca.",
        next: "c",
      },
      c: {
        speaker: "narrator",
        text: "A los minutos, ella me habló.",
        next: "d",
      },
      d: {
        speaker: "nairin",
        text: "¿Es muy pesado estar en piso?",
        next: "e",
      },
      e: {
        speaker: "thought",
        text: "¿Está pasando esto? ¿En verdad me está hablando?",
        choices: [
          {
            label: "Sí, es algo cansado la verdad. ¿Qué tal servicentro? Pienso que es más cansado, se ve que hay muchísima gente ahí.",
            next: "canon",
          },
          { label: "Sí... un poco.", next: "short" },
        ],
      },
      canon: {
        speaker: "nairin",
        text: "Sí, es más cansado que piso.",
        next: "reply",
      },
      short: {
        speaker: "nairin",
        text: "Sí, es más cansado que piso.",
        next: "reply",
      },
      reply: {
        speaker: "hiram",
        text: "Sí, te creo, jaja.",
        next: "h",
      },
      h: {
        speaker: "narrator",
        text: "Platicamos un poco más y caminamos juntos hasta la salida.",
        next: "i",
      },
      i: {
        speaker: "thought",
        text: "No podía creerlo. Estaba hablando conmigo... y ni siquiera me había mandado a la basura.",
      },
    },
  },
  "ch3-instagram": {
    start: "a",
    nodes: {
      a: {
        speaker: "friend",
        text: "¿Y bien? ¿Ya le pediste su Instagram a Nairin?",
        next: "b",
      },
      b: {
        speaker: "hiram",
        text: "Todavía no... pero ando trabajando en eso.",
        next: "c",
      },
      c: {
        speaker: "narrator",
        text: "En el comedor, en la plática con amigos en común, se me ocurrió pedirle su Instagram a un compañero. Con la intención, claro, de conseguir el de ella (aunque yo ya lo sabía).",
        next: "d",
      },
      d: {
        speaker: "narrator",
        text: "Funcionó. Y entonces ella me pidió el mío.",
        next: "e",
      },
      e: {
        speaker: "nairin",
        text: "¿Me pasas el tuyo?",
        next: "f",
      },
      f: {
        speaker: "hiram",
        text: "Claro que sí.",
        next: "g",
      },
      g: {
        speaker: "thought",
        text: "Jaja... lo conseguí. Ahora solo falta lo más difícil: no arruinarlo.",
      },
    },
  },
  "ch3-cine": {
    start: "a",
    nodes: {
      a: {
        speaker: "friend",
        text: "Oye, ¿y qué plan hacemos estos días?",
        choices: [
          { label: "¿Y si vamos al cine?", next: "yes" },
          { label: "Yo me apunto a lo que sea.", next: "push" },
        ],
      },
      push: {
        speaker: "friend",
        text: "Vamos al cine, ¿no? Hace mucho no vamos.",
        next: "agree",
      },
      yes: {
        speaker: "narrator",
        text: "Se me ocurrió meterme a la plática y mencionar el cine. Se hizo el silencio por un segundo...",
        next: "c",
      },
      agree: {
        speaker: "nairin",
        text: "Sí, el cine suena bien. ¿Cuándo vamos?",
        next: "c",
      },
      c: {
        speaker: "thought",
        text: "Un plan. Con ella. Al cine.",
        next: "d",
      },
      d: {
        speaker: "narrator",
        text: "Días después se armó la salida. Y así, sin darme cuenta, empezó todo lo demás.",
      },
    },
  },
  "ch4-intro": {
    start: "a",
    nodes: {
      a: {
        speaker: "narrator",
        text: "Quedamos en ir a ver Spider-Man, como a los 5 días. Pasé por ellos a las 9:30 PM.",
        next: "b",
      },
      b: {
        speaker: "thought",
        text: "Llevaba la noche planeada... o bueno, al menos la ida.",
      },
    },
  },
  "ch4-playlist": {
    start: "a",
    nodes: {
      a: {
        speaker: "thought",
        text: "En el camino, ya había «robado» sus canciones favoritas de su Instagram.",
        next: "b",
      },
      b: {
        speaker: "thought",
        text: "Las puse en el coche. Me gustaban, sí... pero también quería que viera que me interesaba lo que a ella le gustaba.",
        next: "c",
      },
      c: {
        speaker: "thought",
        text: "Que quería conocerla más de verdad.",
      },
    },
  },
  "ch4-friend": {
    start: "a",
    nodes: {
      a: {
        speaker: "narrator",
        text: "Llegamos al cine. Mis compañeros se cambiaron de ropa en mi coche, entre risas y empujones.",
        next: "b",
      },
      b: {
        speaker: "thought",
        text: "Mientras tanto, Nairin ya estaba ahí. Y se veía... preciosa.",
        next: "c",
      },
      c: {
        speaker: "narrator",
        text: "Entramos al cine y compramos las entradas y los combos.",
      },
    },
  },
  "ch4-tickets": {
    start: "a",
    nodes: {
      a: {
        speaker: "narrator",
        text: "Compramos las entradas y los combos para la función. Todo iba saliendo.",
        next: "b",
      },
      b: {
        speaker: "thought",
        text: "Ella se veía preciosa. Yo intentaba no quedarme mirándola demasiado.",
      },
    },
  },
  "ch4-movie": {
    start: "a",
    nodes: {
      a: {
        speaker: "narrator",
        text: "Entramos a la función. Yo casi no hablaba con ella directamente: me daba vergüenza y, la verdad, siempre me intimidaba bastante.",
        next: "b",
      },
      b: {
        speaker: "thought",
        text: "Así que me quedé mirando la película, sintiendo su presencia a un lado.",
        next: "c",
      },
      c: {
        speaker: "narrator",
        text: "Vimos Spider-Man. Salimos y fue divertido: tomamos fotos y todo.",
      },
    },
  },
  "ch4-photo": {
    start: "a",
    nodes: {
      a: {
        speaker: "narrator",
        text: "Tomamos fotos ahí afuera. Risas, poses... y yo, feliz de que la noche no se acabara todavía.",
      },
    },
  },
  "ch4-ridehome": {
    start: "a",
    nodes: {
      a: {
        speaker: "narrator",
        text: "En el camino de regreso, empezamos a hacer preguntas de qué pensábamos de nosotros. Los tres. Entre risas y respuestas que no esperaba.",
        next: "b",
      },
      b: {
        speaker: "narrator",
        text: "Justo al llegar a su casa, cuando ella se bajó... casi la atropellaba.",
        next: "c",
      },
      c: {
        speaker: "thought",
        text: "De los nervios que tenía, le di reversa en vez de avanzar y entré en pánico.",
        next: "d",
      },
      d: {
        speaker: "narrator",
        text: "Ella solo se reía mientras yo me disculpaba a morir.",
        next: "e",
      },
      e: {
        speaker: "thought",
        text: "Qué papelón. Pero ella se reía... y ese sonido me gustó más de lo que debería.",
      },
    },
  },
  "ch4-reels": {
    start: "a",
    nodes: {
      a: {
        speaker: "narrator",
        text: "Nos fuimos cada uno a su casa. Le mandé unos reels para empezar a platicar... y funcionó.",
        next: "b",
      },
      b: {
        speaker: "narrator",
        text: "Empezamos a hablar por Instagram todo el día, todos los días, mientras trabajábamos.",
        next: "c",
      },
      c: {
        speaker: "thought",
        text: "Ver sus mensajes llegando a mi celular me causaba una euforia y una emoción enormes.",
        next: "d",
      },
      d: {
        speaker: "thought",
        text: "Aún recuerdo esa emoción y felicidad tan intensa. Me ponía súper feliz.",
      },
    },
  },
  "ch5-intro": {
    start: "a",
    nodes: {
      a: {
        speaker: "narrator",
        text: "Después de varios días de mensajes, quedamos en vernos en un descanso. Ella tenía algo que contarme.",
        next: "b",
      },
      b: {
        speaker: "thought",
        text: "No sabía qué esperar. Solo sabía que quería estar ahí para escucharla.",
      },
    },
  },
  "ch5-vent": {
    start: "a",
    nodes: {
      a: {
        speaker: "narrator",
        text: "Después de los días, me contó una situación muy personal que vivió.",
        next: "b",
      },
      b: {
        speaker: "hiram",
        text: "Gracias por confiarme esto. De verdad.",
        next: "c",
      },
      c: {
        speaker: "thought",
        text: "La escuché con calma y le di un consejo que salió de mi corazón.",
        next: "d",
      },
      d: {
        speaker: "narrator",
        text: "Solo la vi llorar y me rompió verla así de triste.",
        next: "e",
      },
      e: {
        speaker: "thought",
        text: "Quería quitarle ese peso, aunque fuera un poquito.",
      },
    },
  },
  "ch5-confess": {
    start: "a",
    nodes: {
      a: {
        speaker: "narrator",
        text: "Después de varios días de mensajes, quedamos en vernos. Yo tenía algo importante que decirle...",
        next: "b",
      },
      b: {
        speaker: "thought",
        text: "La verdad estaba nervioso. No sabía cómo reaccionaría. Pero tenía que intentarlo.",
        next: "c",
      },
      c: {
        speaker: "narrator",
        text: "Salimos a comer a Tacobar, en la avenida principal. Comimos tacos y platicamos como nunca lo habíamos hecho.",
        next: "d",
      },
      d: {
        speaker: "thought",
        text: "Sentí una conexión tan real. Platicamos durante horas y nos divertimos muchísimo.",
        next: "e",
      },
      e: {
        speaker: "narrator",
        text: "Al final la llevé a su casa. En el coche, decidí arriesgarme y decirle lo que sentía.",
        next: "f",
      },
      f: {
        speaker: "hiram",
        text: "Oye... la verdad me gustas bastante. Quiero intentar las cosas contigo, por que de verdad me gustas mucho.",
        next: "g",
      },
      g: {
        speaker: "narrator",
        text: "Hubo un silencio. Mi corazón latía a mil. Y entonces ella me correspondió...",
        next: "h",
      },
      h: {
        speaker: "nairin",
        text: "A mí también me gustas.",
        next: "i",
      },
      i: {
        speaker: "thought",
        text: "Me emocioné tanto que no supe ni cómo reaccionar. Solo la abracé. Fue nuestro primer abrazo, nuestro primer contacto físico. Tan cálido y lindo.",
        next: "j",
      },
      j: {
        speaker: "narrator",
        text: "Regresé a casa de madrugada, super emocionado. No podía dejar de sonreír.",
      },
    },
  },
  "ch5-invite": {
    start: "a",
    nodes: {
      a: {
        speaker: "narrator",
        text: "Pasaron los días, las semanas. Y el 21 de septiembre tenía algo muy especial planeado.",
        next: "b",
      },
      b: {
        speaker: "thought",
        text: "Llevaba un mes entero preparando cómo pedirle que fuera mi novia. Quería que fuera lo más lindo posible.",
        next: "c",
      },
      c: {
        speaker: "narrator",
        text: "Ahorré mucho dinero. Renté un lugar, lo decoré con pétalos y velas. Un camino formando un corazón con las palabras '¿quieres ser mi novia?' y un ramo de rosas.",
        next: "d",
      },
      d: {
        speaker: "thought",
        text: "El plan era: picnic durante el día y en la noche llevarla a ver todo eso. Pero la vida tenía otros planes...",
        next: "e",
      },
      e: {
        speaker: "narrator",
        text: "Salimos de viaje express a una ciudad a dos horas de la nuestra. Pero tuvimos un problema grave con el coche.",
        next: "f",
      },
      f: {
        speaker: "hiram",
        text: "No me fijé en el agua del motor... y se nos calentó en plena carretera. Tremenda locura.",
        next: "g",
      },
      g: {
        speaker: "narrator",
        text: "Estábamos en mera Sierra de Sonora. Logramos llegar a la ciudad como a las 7 PM. Mantuvimos la calma, pero tuvimos que quedarnos en un hotel.",
        next: "h",
      },
      h: {
        speaker: "thought",
        text: "Mañana temprano buscaríamos un mecánico. Pero esa noche... solo caminamos tomados de la mano, buscando dónde cenar.",
        next: "i",
      },
      i: {
        speaker: "narrator",
        text: "Decidí grabar todo con mis Ray-Ban Meta. Sabía que estos recuerdos valdrían mucho. Para nuestros futuros hijos, para nosotros.",
        next: "j",
      },
      j: {
        speaker: "hiram",
        text: "No pude mostrarle lo que había preparado... pero le mostré las fotos y videos que ya había grabado. Quería que viera que yo quería hacer las cosas bien con ella.",
        next: "k",
      },
      k: {
        speaker: "thought",
        text: "Estaba triste por no poder hacer todo como lo planeé. Pero ella solo me miró y sonrió con una dulzura infinita...",
        next: "l",
      },
      l: {
        speaker: "nairin",
        text: "Aún no son las 12AM... todavía tienes tiempo de preguntarme.",
        next: "m",
      },
      m: {
        speaker: "hiram",
        text: "¿Quieres ser mi novia?",
        next: "n",
      },
      n: {
        speaker: "narrator",
        text: "Sonrió. Asintió. Y dijo esa palabra que cambió todo...",
        next: "o",
      },
      o: {
        speaker: "nairin",
        text: "Sí.",
        next: "p",
      },
      p: {
        speaker: "thought",
        text: "Lo demás es historia. Hoy cumplimos tres meses. Estamos a punto de cerrar el 2026. Y este... este va a ser el año más importante de nuestras vidas.",
      },
    },
  },
};

export function getNextChapter(id: ChapterId): ChapterId | undefined {
  return CHAPTERS[id].next;
}
