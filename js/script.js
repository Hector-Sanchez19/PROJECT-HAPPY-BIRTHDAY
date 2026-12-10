
/* =====================================
   PROJECT: HAPPY BIRTHDAY
   SISTEMA DE EXPLORACIÓN
===================================== */


/* ELEMENTOS DE LA PÁGINA */

const welcomeScreen = document.getElementById("welcomeScreen");
const solarScreen = document.getElementById("solarScreen");

const startButton = document.getElementById("startButton");

const planetModal = document.getElementById("planetModal");
const closeModal = document.getElementById("closeModal");

const modalNumber = document.getElementById("modalNumber");
const modalTitle = document.getElementById("modalTitle");
const modalDescription = document.getElementById("modalDescription");
const modalMessage = document.getElementById("modalMessage");

const markDiscovered = document.getElementById("markDiscovered");

const discoveryCount = document.getElementById("discoveryCount");
const progressBar = document.getElementById("progressBar");


/* MENSAJE DE BIENVENIDA */

const welcomeModal = document.getElementById("welcomeModal");
const continueMission = document.getElementById("continueMission");


/* INFORMACIÓN DE LOS PLANETAS */


const planets = [

    {
        name: "CUNA GEMELA",

        description:
            "Un pequeño mundo azul y verde. Sus bosques, océanos y paisajes parecen esconder el origen de una civilización exploradora. Aquí comienza nuestra investigación.",

        message:
            "Compañero, este planeta parece bastante tranquilo. Casi me dan ganas de quedarme aquí. Aunque sospecho que nuestro piloto tiene otros planes."
    },

    {
        name: "HUECO FRÁGIL",

        description:
            "Un planeta rocoso y oscuro, lleno de enormes cráteres y estructuras antiguas. Su superficie parece estar al borde del colapso. Hay muchos secretos enterrados aquí.",

        message:
            "He detectado numerosas irregularidades en este planeta. Recomiendo no tocar absolutamente nada. Sé que eso es precisamente lo que nuestro piloto va a hacer."
    },

    {
        name: "ABISMO GIGANTE",

        description:
            "Un gigantesco mundo de océanos verdes, tormentas y corrientes impredecibles. Su atmósfera oculta un entorno que todavía no comprendemos.",

        message:
            "Compañero, hay demasiada agua. Muchísima. ¿Estamos seguros de que necesitamos investigar este lugar?"
    },

    {
        name: "GEMELO CENIZA",

        description:
            "Un mundo desértico cubierto de arena y polvo. Sus paisajes esconden estructuras misteriosas y registros de una civilización desaparecida.",

        message:
            "El calor está empezando a afectar a mis sistemas. Espero que la investigación merezca la pena."
    },

    {
        name: "GEMELO BRASAS",

        description:
            "Un planeta rojizo y árido, marcado por profundos cañones y extensiones de arena. Parece compartir un vínculo especial con su planeta gemelo.",

        message:
            "He encontrado algo interesante. No sé exactamente qué es, pero tengo la sensación de que nuestro piloto va a querer llevárselo."
    }

];


/* =====================================
   CONTROL DE DESCUBRIMIENTOS
===================================== */

let discoveredPlanets = [];

let currentPlanet = null;


/* =====================================
   INICIAR LA MISIÓN
===================================== */

startButton.addEventListener("click", () => {

    welcomeModal.classList.remove("hidden");

});


/* =====================================
   CONTINUAR DESPUÉS DEL MENSAJE
===================================== */

continueMission.addEventListener("click", () => {

    welcomeModal.classList.add("hidden");

    welcomeScreen.classList.add("hidden");

    solarScreen.classList.remove("hidden");

});


/* =====================================
   ABRIR PLANETAS
===================================== */

document.querySelectorAll(".planet").forEach(planet => {

    planet.addEventListener("click", () => {

        const planetIndex = Number(planet.dataset.planet);

        openPlanet(planetIndex);

    });

});


/* =====================================
   MOSTRAR INFORMACIÓN DEL PLANETA
===================================== */

function openPlanet(index) {

    const planet = planets[index];

    currentPlanet = index;

    modalNumber.textContent =
        `PLANETA 00${index + 1}`;

    modalTitle.textContent = planet.name;

    modalDescription.textContent = planet.description;

    modalMessage.textContent = planet.message;

    if (discoveredPlanets.includes(index)) {

        markDiscovered.textContent = "PLANETA YA DESCUBIERTO";

    } else {

        markDiscovered.textContent = "REGISTRAR DESCUBRIMIENTO";

    }

    planetModal.classList.remove("hidden");

}


/* =====================================
   CERRAR VENTANA
===================================== */

function closePlanetModal() {

    planetModal.classList.add("hidden");

}

closeModal.addEventListener("click", closePlanetModal);


/* =====================================
   CERRAR CON ESCAPE
===================================== */

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

        closePlanetModal();

    }

});


/* =====================================
   REGISTRAR DESCUBRIMIENTO
===================================== */

markDiscovered.addEventListener("click", () => {

    if (currentPlanet === null) return;

    if (!discoveredPlanets.includes(currentPlanet)) {

        discoveredPlanets.push(currentPlanet);

        const planetButton = document.querySelector(
            `[data-planet="${currentPlanet}"]`
        );

        planetButton.classList.add("discovered");

        updateProgress();

    }

    markDiscovered.textContent = "DESCUBRIMIENTO REGISTRADO";

});


/* =====================================
   ACTUALIZAR PROGRESO
===================================== */

function updateProgress() {

    const total = planets.length;

    const discovered = discoveredPlanets.length;

    const percentage = (discovered / total) * 100;

    discoveryCount.textContent =
        `${discovered} / ${total} PLANETAS DESCUBIERTOS`;

    progressBar.style.width = `${percentage}%`;

}
