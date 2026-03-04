// schemas/suelo.js
export const SUELO_FORM_TYPE = "suelo";
export const SUELO_PROYECTO_FIJO = "Eletrans Palqui";
export const SUELO_CSV_BASENAME = "Suelo_Eltrans Palqui";

export const sueloSchema = {
  form_type: SUELO_FORM_TYPE,

  csvColumns: [
    "fecha",
    "proyecto",
    "Rodal",
    "Codigo_Parcela",
    "Observador",
    "UTM Este (E)",
    "UTM Norte (N)",
    "observaciones",

    "Textura",
    "Pendiente",
    "Cobertura vegetal",
    "Pedregosidad del suelo",
    "Erosion laminar",
    "Canaliculos",
    "Rasgueros",
    "Carcavas",
    "Raices expuestas",

    "CHER",
    "CFER",
    "CHOJ",
    "CSUE",
    "CREO",
    "CCEN",

    "NS0",
    "NS1",
    "NS2",
    "NS3",
    "NS4",
  ],

  fields: [
    { key: "fecha", label: "fecha (DD-MM-AAAA)", type: "date", required: true },
    { key: "proyecto", label: "proyecto", type: "fixed", required: true, value: SUELO_PROYECTO_FIJO },
    { key: "Rodal", label: "Rodal", type: "text", required: true },
    { key: "Codigo_Parcela", label: "Codigo_Parcela", type: "text", required: true },
    { key: "Observador", label: "Observador", type: "text", required: true },
    { key: "UTM Este (E)", label: "UTM Este (E)", type: "number_int", required: true },
    { key: "UTM Norte (N)", label: "UTM Norte (N)", type: "number_int", required: true },
    { key: "observaciones", label: "observaciones", type: "text", required: false },

    {
      key: "Textura",
      label: "1.- Textura",
      type: "select",
      required: true,
      options: [
        { value: "A", label: "Arenosa" },
        { value: "Af", label: "Areno francosa" },
        { value: "Fa", label: "Franco arenosa" },
        { value: "Fl", label: "Franco limosa" },
        { value: "F", label: "Franca" },
        { value: "Fara", label: "Franco arcillo arenosa" },
        { value: "Farl", label: "Franco arcillo limosa" },
        { value: "Far", label: "Franco arcillosa" },
        { value: "Ara", label: "Arcillo arenosa" },
        { value: "Arl", label: "Arcillo limosa" },
        { value: "Ar", label: "Arcillosa" },
      ],
    },

    {
      key: "Pendiente",
      label: "2.- Pendiente",
      type: "select",
      required: true,
      options: [
        { value: "1", label: "0-15%" },
        { value: "2", label: "15-30%" },
        { value: "3", label: ">30%" },
      ],
    },

    {
      key: "Cobertura vegetal",
      label: "3.- Cobertura vegetal",
      type: "select",
      required: true,
      options: [
        { value: "1", label: ">60%" },
        { value: "2", label: "30-60%" },
        { value: "3", label: "10-30%" },
        { value: "4", label: "<10%" },
      ],
    },

    {
      key: "Pedregosidad del suelo",
      label: "4.- Pedregosidad del suelo",
      type: "select",
      required: true,
      options: [
        { value: "1", label: "0 a <15% de piedras y 0 a <20% de gravas." },
        { value: "2", label: "15 a <35% de piedras y 20 a <40% de gravas." },
        { value: "3", label: "35 a 50% de piedras y 40 a 85% de gravas." },
        { value: "4", label: ">50% de piedras y >85% de gravas." },
      ],
    },

    {
      key: "Erosion laminar",
      label: "5.- Erosion laminar",
      type: "select",
      required: true,
      options: [
        { value: "1", label: "Leve" },
        { value: "2", label: "Moderada" },
        { value: "3", label: "Avanzada" },
      ],
    },

    {
      key: "Canaliculos",
      label: "6.- Canaliculos",
      type: "select",
      required: true,
      options: [
        { value: "0", label: "Sin canaliculos" },
        { value: "1", label: "Leve" },
        { value: "2", label: "Moderada" },
        { value: "3", label: "Avanzada" },
      ],
    },

    {
      key: "Rasgueros",
      label: "7.- Rasgueros",
      type: "select",
      required: true,
      options: [
        { value: "0", label: "Sin rasgueros" },
        { value: "1", label: "Leve" },
        { value: "2", label: "Moderada" },
        { value: "3", label: "Avanzada" },
      ],
    },

    {
      key: "Carcavas",
      label: "8.- Carcavas",
      type: "select",
      required: true,
      options: [
        { value: "0", label: "Sin carcavas" },
        { value: "1", label: "Leve" },
        { value: "2", label: "Moderada" },
        { value: "3", label: "Avanzada" },
      ],
    },

    {
      key: "Raices expuestas",
      label: "9.- Raices expuestas",
      type: "select",
      required: true,
      options: [
        { value: "0", label: "Sin raices expuestas" },
        { value: "1", label: "Leve" },
        { value: "2", label: "Moderada" },
        { value: "3", label: "Avanzada" },
      ],
    },

    { key: "CHER", label: "CHER (% Cobertura herbaceas)", type: "percent_int", required: true },
    { key: "CFER", label: "CFER (% Capa de fermentacion)", type: "percent_int", required: true },
    { key: "CHOJ", label: "CHOJ (% Capa de hojarasca)", type: "percent_int", required: true },
    { key: "CSUE", label: "CSUE (% Suelo desnudo)", type: "percent_int", required: true },
    { key: "CREO", label: "CREO (% Roca expuesta)", type: "percent_int", required: true },
    { key: "CCEN", label: "CCEN (% Ceniza mineral)", type: "percent_int", required: true },

    { key: "NS0", label: "NS0 (% No quemado)", type: "percent_int", required: true },
    { key: "NS1", label: "NS1 (% Muy bajo)", type: "percent_int", required: true },
    { key: "NS2", label: "NS2 (% Bajo)", type: "percent_int", required: true },
    { key: "NS3", label: "NS3 (% Media)", type: "percent_int", required: true },
    { key: "NS4", label: "NS4 (% Alta)", type: "percent_int", required: true },
  ],
};
