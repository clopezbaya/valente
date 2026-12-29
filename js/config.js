/**
 * CONFIGURACIÓN GENERAL DE VENTIA PARFUMS
 * -----------------------------------------
 * Edita únicamente este archivo para actualizar tu WhatsApp, ciudad, moneda o redes.
 */
window.VENTIA_CONFIG = {
  brandName: "Ventia Parfums",
  signature: "by C & M",
  // Números de WhatsApp en formato internacional, SOLO dígitos (Bolivia: +591).
  whatsappNumber: "59160750161",
  whatsappSecondary: "59160740621",
  whatsappNumbers: ["59160750161", "59160740621"],
  // Moneda visible en precios
  currencySymbol: "Bs",
  // Posición: "prefix" -> "Bs 430" | "suffix" -> "430 Bs"
  currencyPosition: "suffix",
  // Ciudad y cobertura para entregas / envíos
  location: "Cochabamba · Envíos a nivel nacional",
  // Activa o desactiva la nieve/pompas navideñas de fondo (cambia a false después de fiestas)
  holidaySnow: true,
  // Usuario de Instagram sin @ (déjalo vacío "" si aún no lo creas)
  instagramHandle: "ventiaparfums",
  // Texto del banner superior
  announcement: "Perfumes 100% originales · Entregas en Cochabamba y envíos a nivel nacional",
  // Líneas próximas a ingresar
  upcoming: {
    eyebrow: "Variedad en crecimiento",
    title: "Próximamente más fragancias",
    description:
      "Trabajamos con variedad de perfumes originales árabes, de diseñador y decants. Mientras llegan nuestros próximos ingresos con entrega en Cochabamba y envíos a todo el país, estas dos referencias están listas para envío inmediato.",
    tags: ["Perfumería árabe", "Diseñador", "Nicho", "Sellados & Decants", "Pedidos por encargo"],
  },
  // Dúo Día & Noche (puedes bajar estos precios cuando quieras ofrecer descuento combo)
  duo: {
    title: "Dúo Día & Noche",
    subtitle: "Odyssey Aqua para el día + Odyssey Mandarin Sky para la noche",
    description:
      "Lleva ambas fragancias disponibles hoy en formato decant: fresca y limpia para el día o calor, y dulce-especiada para tarde, noche y salidas.",
    variants: [
      {
        id: "duo-5ml",
        label: "2 × 5 ml",
        detail: "≈ 120–150 atomizaciones totales",
        price: 75,
        comparePrice: 80,
        badge: "Ahorra 5 Bs",
      },
      {
        id: "duo-10ml",
        label: "2 × 10 ml",
        detail: "≈ 240–300 atomizaciones totales",
        price: 145,
        comparePrice: 150,
        badge: "Ahorra 5 Bs",
      },
    ],
  },
};
