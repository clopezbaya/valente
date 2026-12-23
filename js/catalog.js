/**
 * CATÁLOGO DE PERFUMES — VALENTE PARFUMS
 * ---------------------------------------
 * Para agregar un nuevo perfume en el futuro, solo copia uno de los bloques
 * y cambia sus datos, notas, precios y ruta de imagen.
 */
window.VALENTE_PERFUMES = [
  {
    id: "armaf-odyssey-mandarin-sky",
    house: "Armaf",
    line: "Odyssey Collection",
    name: "Odyssey Mandarin Sky",
    concentration: "Eau de Parfum",
    category: "noche",
    categoryLabel: "Tarde & Noche",
    stockLabel: "En stock",
    gender: "Masculino / Unisex",
    season: "Templado · Fresco · Noche",
    occasion: "Salidas, citas, eventos y tarde-noche",
    shortDesc:
      "Apertura cítrica y especiada de mandarina que evoluciona hacia un corazón cálido y adictivo de caramelo y haba tonka.",
    image: "assets/perfumes/mandarin-sky.jpg",
    theme: {
      gradient: "linear-gradient(155deg, #E2762B 0%, #B74A1C 44%, #1A2B4C 100%)",
      accent: "#E28B45",
      badgeText: "Cítrico · Dulce",
    },
    notes: {
      top: ["Mandarina", "Naranja", "Azafrán", "Salvia"],
      heart: ["Caramelo", "Haba tonka", "Caléndula"],
      base: ["Ambroxan", "Cedro", "Vetiver"],
    },
    performance: {
      longevity: 85,
      longevityLabel: "Alta (8–10 h aprox.)",
      projection: 82,
      projectionLabel: "Moderada – Alta",
    },
    inStock: true,
    featured: true,
    variants: [
      {
        id: "sellado-100ml",
        label: "Sellado 100 ml",
        shortLabel: "100 ml",
        price: 430,
        note: "Frasco nuevo en caja sellada · Batch verificable",
        inStock: true,
      },
      {
        id: "decant-10ml",
        label: "Decant 10 ml",
        shortLabel: "10 ml",
        price: 70,
        note: "≈ 120–150 atomizaciones · Atomizador de vidrio",
        inStock: true,
      },
      {
        id: "decant-5ml",
        label: "Decant 5 ml",
        shortLabel: "5 ml",
        price: 40,
        note: "≈ 60–75 atomizaciones · Ideal para probar",
        inStock: true,
      },
    ],
  },
  {
    id: "armaf-odyssey-aqua",
    house: "Armaf",
    line: "Odyssey Collection",
    name: "Odyssey Aqua",
    concentration: "Eau de Parfum",
    category: "dia",
    categoryLabel: "Día & Fresco",
    stockLabel: "En stock",
    gender: "Masculino / Unisex",
    season: "Calor · Primavera · Verano",
    occasion: "Uso diario, oficina, gimnasio y salidas casuales",
    shortDesc:
      "Frescura acuática y aromática de pomelo, naranja y menta sobre una base limpia y duradera de ambroxan, ciprés y pachulí.",
    image: "assets/perfumes/odyssey-aqua.jpg",
    theme: {
      gradient: "linear-gradient(155deg, #1E9EAD 0%, #0E5E7A 48%, #0E2336 100%)",
      accent: "#4EB5BF",
      badgeText: "Fresco · Acuático",
    },
    notes: {
      top: ["Pomelo", "Naranja", "Artemisa"],
      heart: ["Menta", "Lavanda"],
      base: ["Ambroxan", "Ciprés", "Pachulí"],
    },
    performance: {
      longevity: 78,
      longevityLabel: "Buena – Alta (7–9 h aprox.)",
      projection: 72,
      projectionLabel: "Moderada · Limpia",
    },
    inStock: true,
    featured: true,
    variants: [
      {
        id: "sellado-200ml",
        label: "Sellado 200 ml",
        shortLabel: "200 ml",
        price: 750,
        note: "Presentación grande 200 ml sellada · Batch verificable",
        inStock: true,
      },
      {
        id: "decant-10ml",
        label: "Decant 10 ml",
        shortLabel: "10 ml",
        price: 70,
        note: "≈ 120–150 atomizaciones · Atomizador de vidrio",
        inStock: true,
      },
      {
        id: "decant-5ml",
        label: "Decant 5 ml",
        shortLabel: "5 ml",
        price: 40,
        note: "≈ 60–75 atomizaciones · Ideal para probar",
        inStock: true,
      },
    ],
  },
];
