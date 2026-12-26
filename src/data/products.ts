export interface Product {
  id: string;
  slug: string;
  title: string;
  platform: string;
  category: string;
  price: number | null;
  coverImage: string;
  bannerImage: string;
  shortDescription: string;
  longDescription: {
    heading: string;
    paragraphs: string[];
    points: string[];
  }[];
  specifications: Record<string, string>;
  giftReference: string;
  giftCode: string;
  available: boolean;
  keywords?: string[];
  reveal?: string;
}

// Mantén los id para conservar carritos. Los precios se indican en euros.
export const products: Product[] = [
  {
    id: "gtavi",
    slug: "gtavi",
    title: "Grand Theft Auto VI",
    platform: "PlayStation Store - Digital Key",
    category: "Juegos",
    price: 79.99,
    coverImage: "/v120.jpg",
    bannerImage: "/2462.jpg",
    shortDescription:
      "Grand Theft Auto VI (GTA VI) es el octavo juego principal de la serie, la tan esperada próxima entrega después de GTA V, que se lanzó en 2013. También es el decimosexto juego de la serie general del juego que ¡celebra el crimen que da nombre al juego!",
    longDescription: [
      {
       heading: "Acerca del Juego",
       paragraphs: [
       "Como siempre, el juego es de mundo abierto, ambientado en una versión ficticia de Miami, Florida, llamada Vice City, Leonida, y te pones en la piel de Lucía, la primera protagonista femenina de la serie. Pero no te dejes engañar por ella: Lucía rápidamente se revela más que capaz de realizar atracos junto con los mejores.",
      "Tiene una pareja, que es un personaje masculino jugable, para aquellos que quieren mantener la tradición de los títulos anteriores de la franquicia. Juntos se proponen conquistar Vice City o, al menos, conquistar lo suficiente para mantener su ritmo de vida, sus cochazos y buena comida y mantenerse fuera de la cárcel de la ciudad.",
        "Como siempre, jugarás en el modo historia, explorando ampliamente, asumiendo misiones principales y secundarias, y peleando, disparando y luchando para salir de problemas varios mientras ganas dinero en el juego y como botín. Pero no todo son peleas y combates sombríos, también puedes, si lo deseas, conducir por las amplias autopistas de Vice City que corren paralelas al océano, escuchando música a todo volumen y disfrutando de un pequeño momento de tiempo libre y relajación (que seguro que no dura mucho)."
       ],
       points: [],
      },
      {
       heading: "Lo Esencial",
       paragraphs: [
       "Los controles del juego son fáciles de entender y el motor de físicas se beneficia de diez años de avances para brindarte la aventura más fluida, ¡incluso cuando te desafía con los elementos más locos del robo de coches!",
        "Vigila tu salud: no querrás quedarte sin energía justo antes de que la policía llegue para tratar de alterar tus planes, sin importar si eso es comer algo, robar ese cochazo que simplemente te está llamando a gritos para que lo conduzcas, o incluso recados más criminales que te gustaría realizar sin que te molesten.",
       ],
       points: [],
      },
      {
        heading: "Cómo abrir tu regalo",
        paragraphs: [
          "Cuando tengas la confirmación, podrás consultar la sorpresa tantas veces como quieras.",
        ],
        points: [
          "Entra en «Mis pedidos» y selecciona tu pedido.",
          "Pulsa «Ver Código» para descubrir su nombre y su código.",
        ],
      },
    ],
    specifications: {
      Formato: "Digital Key",
      "Desarrollador": "Rockstar Games",
      "Distribuidor": "Rockstar Games",
      "Género": "	Acción, Aventura, Multijugador",
    },
    giftReference: "OCIO",
    giftCode: "L965-8G6C-J2A4",
    available: true,
    reveal: "Grand Theft Auto VI - Digital Key",
    keywords: [
      "entretenimiento",
      "gaming",
      "juegos",
      "cine",
      "mando",
      "diversión",
      "videojuegos",
    ],
  },
  {
    id: "ps25",
    slug: "ps25",
    title: "Tarjeta regalo de PlayStation Store 25€",
    platform: "PlayStation Store - Digital Key",
    category: "Tarjetas",
    price: 25,
    coverImage: "/cover.jpg",
    bannerImage: "/600.jpg",
    shortDescription:
      "El valor total de la tarjeta será aplicado a su cuenta de PlayStation. La tarjeta prepago es la manera de añadir crédito fácilmente a su monedero PSN. Basta con comprar una tarjeta PSN, introducir el código de 12 dígitos y comenzar a disfrutar con todo el contenido descargable disponible. Al ser canjeada, colocará el valor de dicha tarjeta en el monedero de tu cuenta PlayStation. Usted puede usar los fondos para comprar juegos, contenido adicional del juego, etc.",
    longDescription: [
      {
        heading: "Descripción",
        paragraphs: [
          "El valor total de la tarjeta será aplicado a su cuenta de PlayStation.",
          "La tarjeta prepago es la manera de añadir crédito fácilmente a su monedero PSN. Basta con comprar una tarjeta PSN, introducir el código de 12 dígitos y comenzar a disfrutar con todo el contenido descargable disponible.",
          "Al ser canjeada, colocará el valor de dicha tarjeta en el monedero de tu cuenta PlayStation. Usted puede usar los fondos para comprar juegos, contenido adicional del juego, películas, programas de televisión para PS5, PS4, PS3, PS Vita y PSP."
        ],
        points: [],
      },
      {
        heading: "Características Principales",
        paragraphs: [
        ],
        points: [
          "Agrega fondos a tu monedero de PlayStation Network sin necesidad de usar una tarjeta de crédito en la consola.",
          "Compra contenido en una amplia gama de plataformas PlayStation, como juegos, películas, DLC y bandas sonoras."
        ],
      },
      {
        heading: "Antes de usar la tarjeta",
        paragraphs: [
          "El codigo canjeable se entrega por separado. En tu historial encontrarás los datos del pedido.",
        ],
        points: [
          "Comprueba que la región de la tarjeta coincida con la de tu cuenta.",
          "Conserva la referencia del pedido para identificar el regalo. No es un código de canje.",
        ],
      },
    ],
    specifications: {
      Formato: "Tarjeta digital",
      "Distribuidor": "PlayStation Store",
      "Género": "Tarjeta regalo PlayStation Store, Tarjetas regalo",
    },
    giftReference: "PS",
    giftCode: "N92Q-TPXC-2JRP",
    available: true,
    keywords: [
      "psn",
      "ps4",
      "ps5",
      "play station",
      "monedero",
      "saldo",
      "consola",
    ],
  },
];
