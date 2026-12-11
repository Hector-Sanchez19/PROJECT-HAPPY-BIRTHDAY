
/* =====================================
   PROJECT: HAPPY BIRTHDAY
   SISTEMA DE EXPLORACIÓN Y AUDIO
===================================== */


/* =====================================
   ELEMENTOS DE LA PÁGINA
===================================== */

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
const signalAlert = document.getElementById("signalAlert");

const welcomeModal = document.getElementById("welcomeModal");
const continueMission = document.getElementById("continueMission");

const supernovaTimer = document.getElementById("supernovaTimer");
const restartCycle = document.getElementById("restartCycle");
const missionStatus = document.getElementById("missionStatus");
const interloper = document.getElementById("interloper");


/* =====================================
   ELEMENTOS DEL REPRODUCTOR
===================================== */

const backgroundMusic = document.getElementById("backgroundMusic");
const musicPlayer = document.getElementById("musicPlayer");

const musicTrackName = document.getElementById("musicTrackName");
const previousTrack = document.getElementById("previousTrack");
const toggleMusic = document.getElementById("toggleMusic");
const nextTrack = document.getElementById("nextTrack");

const musicProgress = document.getElementById("musicProgress");
const musicCurrentTime = document.getElementById("musicCurrentTime");
const musicDuration = document.getElementById("musicDuration");
const musicVolume = document.getElementById("musicVolume");
const musicStatus = document.getElementById("musicStatus");


/* =====================================
   LISTA DE CANCIONES
===================================== */

/*
   Las canciones 2, 3 y 4 están disponibles
   durante la exploración.

   La canción 1 queda reservada exclusivamente
   para la llegada al Ojo del Universo.
*/

const explorationTracks = [

    {
        name: "Outer Wilds",
        file: "./audio/canci%C3%B3n-2.mp3"
    },

    {
        name: "The Museum",
        file: "./audio/canci%C3%B3n-3.mp3"
    },

    {
        name: "Timber Hearth",
        file: "./audio/canci%C3%B3n-4.mp3"
    }

];

const eyeTrack = {
    name: "14.3 Billion Years",
    file: "./audio/canci%C3%B3n-1.mp3"
};

let currentTrackIndex = 0;
let musicUnlocked = false;
let musicLocked = false;
let musicStarted = false;

let desiredMusicVolume = 0.35;
let fadeInterval = null;
let fadeToken = 0;


/* =====================================
   FUNCIONES DEL REPRODUCTOR
===================================== */

function formatAudioTime(seconds) {

    if (!Number.isFinite(seconds)) return "0:00";

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;

}


function updateMusicInterface() {

    if (!backgroundMusic) return;

    if (musicCurrentTime) {
        musicCurrentTime.textContent =
            formatAudioTime(backgroundMusic.currentTime);
    }

    if (musicDuration) {
        musicDuration.textContent =
            formatAudioTime(backgroundMusic.duration);
    }

    if (musicProgress && Number.isFinite(backgroundMusic.duration)) {

        const percentage =
            backgroundMusic.duration > 0
                ? (backgroundMusic.currentTime / backgroundMusic.duration) * 100
                : 0;

        musicProgress.value = percentage;

    }

}


function updatePlayButton() {

    if (!toggleMusic || !backgroundMusic) return;

    toggleMusic.textContent = backgroundMusic.paused ? "▶" : "Ⅱ";

    toggleMusic.setAttribute(
        "aria-label",
        backgroundMusic.paused ? "Reproducir música" : "Pausar música"
    );

}


function setMusicStatus(message) {

    if (musicStatus) {
        musicStatus.textContent = message;
    }

}


function fadeMusicTo(targetVolume, duration, callback) {

    if (!backgroundMusic) {
        if (callback) callback();
        return;
    }

    /*
       Evitamos que dos fundidos se ejecuten
       simultáneamente.
    */

    clearInterval(fadeInterval);

    const token = ++fadeToken;

    const startVolume = backgroundMusic.volume;
    const startTime = performance.now();

    if (duration <= 0) {

        backgroundMusic.volume = targetVolume;

        if (callback) callback();

        return;

    }

    fadeInterval = setInterval(() => {

        if (token !== fadeToken) return;

        const elapsed = performance.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);

        const newVolume =
            startVolume + (targetVolume - startVolume) * progress;

        backgroundMusic.volume = Math.max(0, Math.min(1, newVolume));

        if (progress >= 1) {

            clearInterval(fadeInterval);
            fadeInterval = null;

            backgroundMusic.volume = targetVolume;

            if (callback) callback();

        }

    }, 40);

}


async function loadAndPlayTrack(track, fadeIn = true) {

    if (!backgroundMusic || !track) return;

    clearInterval(fadeInterval);
    fadeToken++;

    backgroundMusic.pause();

    // Solicita autoplay también desde la API del elemento de audio.
    backgroundMusic.autoplay = true;
    backgroundMusic.src = track.file;
    backgroundMusic.load();

    if (musicTrackName) {
        musicTrackName.textContent = track.name;
    }

    backgroundMusic.volume = fadeIn ? 0 : desiredMusicVolume;

    try {

        await backgroundMusic.play();

        musicStarted = true;

        if (fadeIn) {
            fadeMusicTo(desiredMusicVolume, 1200);
        }

        updatePlayButton();
        setMusicStatus("SISTEMA DE AUDIO ACTIVO");

    } catch (error) {

        updatePlayButton();

        setMusicStatus("PULSA REPRODUCIR PARA ACTIVAR EL AUDIO");

    }

}


function playExplorationTrack(index, fadeIn = true) {

    if (musicLocked || !musicUnlocked) return;

    currentTrackIndex =
        (index + explorationTracks.length) % explorationTracks.length;

    loadAndPlayTrack(explorationTracks[currentTrackIndex], fadeIn);

}


function startExplorationMusic() {

    if (musicStarted || musicLocked) return;

    musicUnlocked = true;

    if (musicPlayer) {
        musicPlayer.classList.remove("hidden");
    }

    playExplorationTrack(0, true);

}


function changeExplorationTrack(direction) {

    if (musicLocked || !musicUnlocked) return;

    const nextIndex = currentTrackIndex + direction;

    playExplorationTrack(nextIndex, true);

}


if (previousTrack) {

    previousTrack.addEventListener("click", () => {
        changeExplorationTrack(-1);
    });

}


if (nextTrack) {

    nextTrack.addEventListener("click", () => {
        changeExplorationTrack(1);
    });

}


if (toggleMusic) {

    toggleMusic.addEventListener("click", async () => {

        if (musicLocked || !musicUnlocked) return;

        if (backgroundMusic.paused) {

            try {

                await backgroundMusic.play();

                setMusicStatus("SISTEMA DE AUDIO ACTIVO");

            } catch (error) {

                setMusicStatus("NO SE HA PODIDO INICIAR EL AUDIO");

            }

        } else {

            backgroundMusic.pause();

            setMusicStatus("REPRODUCCIÓN EN PAUSA");

        }

        updatePlayButton();

    });

}


if (musicVolume) {

    musicVolume.addEventListener("input", () => {

        desiredMusicVolume = Number(musicVolume.value) / 100;

        if (!fadeInterval && backgroundMusic) {
            backgroundMusic.volume = desiredMusicVolume;
        }

    });

}


if (musicProgress) {

    musicProgress.addEventListener("input", () => {

        if (
            !backgroundMusic ||
            !Number.isFinite(backgroundMusic.duration) ||
            musicLocked
        ) return;

        const percentage = Number(musicProgress.value) / 100;

        backgroundMusic.currentTime =
            backgroundMusic.duration * percentage;

        updateMusicInterface();

    });

}


if (backgroundMusic) {

    backgroundMusic.addEventListener("timeupdate", updateMusicInterface);

    backgroundMusic.addEventListener("loadedmetadata", updateMusicInterface);

    backgroundMusic.addEventListener("play", updatePlayButton);

    backgroundMusic.addEventListener("pause", updatePlayButton);

    backgroundMusic.addEventListener("ended", () => {

        if (!musicLocked && musicUnlocked) {
            changeExplorationTrack(1);
        }

    });

}


/* =====================================
   CAMBIO MUSICAL AL LLEGAR AL OJO
===================================== */

function startEyeMusic() {

    if (musicLocked) return;

    musicLocked = true;

    /*
       El reproductor desaparece y los controles
       dejan de estar disponibles.
    */

    if (musicPlayer) {
        musicPlayer.classList.add("music-player-ending");
    }

    setMusicStatus("SISTEMA DE AUDIO BLOQUEADO");

    /*
       La canción favorita de Álvaro comienza
       automáticamente en el Ojo.
    */

    loadAndPlayTrack(eyeTrack, true);

}


/* =====================================
   ELEMENTOS DE LA SECUENCIA FINAL
===================================== */

const finalSequence = document.getElementById("finalSequence");
const warpScene = document.getElementById("warpScene");
const eyeScene = document.getElementById("eyeScene");
const eyeInteract = document.getElementById("eyeInteract");
const eyeReveal = document.getElementById("eyeReveal");
const finishEye = document.getElementById("finishEye");
const blackoutScene = document.getElementById("blackoutScene");
const finalVideoScene = document.getElementById("finalVideoScene");
const finalVideo = document.getElementById("finalVideo");
const playFinalVideo = document.getElementById("playFinalVideo");

let finalSequenceStarted = false;
let eyeInvestigated = false;
let finalEndingStarted = false;
let finalTimers = [];


/* =====================================
   INFORMACIÓN DE LOS MUNDOS
===================================== */

const planets = [

    {
        name: "LUMBRE",

        description:
            "Un pequeño mundo azul y verde, cubierto de bosques, lagos y montañas. Es el hogar de una civilización de exploradores espaciales. A simple vista parece un lugar tranquilo, pero sus habitantes han demostrado que incluso los mundos más pequeños pueden albergar grandes descubrimientos.",

        message:
            "Álvaro, este lugar me resulta extrañamente acogedor. Tiene bosques, agua y un ambiente bastante agradable. Si no tuviéramos una misión que cumplir, propondría quedarnos aquí un rato. Aunque conociéndote, seguro que ya estás buscando cómo estrellar la nave."
    },

    {
        name: "HONDONADA FRÁGIL",

        description:
            "Un planeta rocoso y fragmentado, atravesado por enormes grietas y cráteres. Su interior alberga un misterioso agujero negro que atrae los fragmentos de su propia superficie. Entre sus ruinas todavía quedan rastros de una antigua civilización que intentó comprender los secretos del universo.",

        message:
            "Álvaro, he detectado una anomalía gravitatoria bastante preocupante bajo nuestros pies. La superficie parece estar desmoronándose poco a poco. Recomiendo mantener cierta distancia del agujero negro. Y, por favor, no intentes saltar dentro para comprobar qué ocurre."
    },

    {
        name: "ABISMO DEL GIGANTE",

        description:
            "Un enorme planeta oceánico cubierto por profundas aguas, islas flotantes y tormentas gigantescas. Bajo su superficie se esconde un mundo mucho más complejo de lo que aparenta. Sus violentas corrientes y ciclones hacen que cualquier exploración sea una auténtica prueba de supervivencia.",

        message:
            "Álvaro, tengo una pregunta importante: ¿por qué todos los planetas interesantes tienen tanta agua? Hay tormentas, corrientes y ciclones por todas partes. Estoy empezando a pensar que tienes una extraña afición por aterrizar en los peores lugares posibles."
    },

    {
        name: "GEMELO CENIZA",

        description:
            "Un mundo desértico cubierto por enormes extensiones de arena. A medida que pasa el tiempo, su superficie va quedando expuesta mientras la arena se desplaza hacia su planeta gemelo. Bajo sus dunas se ocultan estructuras y secretos de una civilización desaparecida.",

        message:
            "Álvaro, la temperatura está aumentando y mis sistemas no están especialmente preparados para pasar el día enterrados en arena. Además, tengo la impresión de que este planeta está perdiendo algo más que su arena. ¿Crees que deberíamos investigar antes de que sea demasiado tarde?"
    },

    {
        name: "GEMELO BRASA",

        description:
            "Un planeta árido y rojizo, marcado por profundos cañones y extensiones de arena. Comparte un vínculo extraordinario con Gemelo Ceniza: ambos mundos intercambian arena constantemente, revelando y ocultando lugares de interés durante el ciclo.",

        message:
            "He encontrado algo interesante entre las formaciones rocosas, Álvaro. No sé exactamente qué es, pero parece estar relacionado con su planeta gemelo. Por cierto, si decides investigar los túneles subterráneos, me gustaría recordar que no somos especialmente buenos excavando."
    },

    {
        name: "ESPINOSCURO",

        description:
            "Un mundo oscuro y misterioso, envuelto en una densa niebla y cubierto por enormes enredaderas y estructuras vegetales. Su interior parece desafiar las leyes normales del espacio: los caminos se retuercen, las distancias engañan y las señales de navegación resultan poco fiables. Entre sus raíces se esconden criaturas y secretos que es mejor no despertar.",

        message:
            "Álvaro... he perdido la señal de navegación. No consigo determinar dónde estamos ni por qué parece que el espacio se está doblando a nuestro alrededor. Hay algo moviéndose entre las raíces. Propongo que avancemos con mucho cuidado. Y si escuchas un ruido extraño, por favor, no respondas."
    }

];


/* =====================================
   CONTROL DE DESCUBRIMIENTOS
===================================== */

let discoveredPlanets = [];
let currentPlanet = null;


/* =====================================
   TEMPORIZADOR DE LA SUPERNOVA
===================================== */

const CYCLE_DURATION = 22 * 60 * 1000;

let cycleInterval = null;
let cycleEndTime = null;
let cycleFinished = false;


function formatTime(milliseconds) {

    const totalSeconds = Math.ceil(milliseconds / 1000);

    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return (
        String(minutes).padStart(2, "0") +
        ":" +
        String(seconds).padStart(2, "0")
    );

}


function updateSupernovaTimer() {

    if (!cycleEndTime || cycleFinished) return;

    const remaining = Math.max(0, cycleEndTime - Date.now());

    if (supernovaTimer) {
        supernovaTimer.textContent = formatTime(remaining);
    }

    if (remaining <= 0) {
        triggerSupernova();
    }

}


function startCycle() {

    clearInterval(cycleInterval);

    cycleFinished = false;
    cycleEndTime = Date.now() + CYCLE_DURATION;

    if (solarScreen) {
        solarScreen.classList.remove("supernova-active");
    }

    if (supernovaTimer) {
        supernovaTimer.textContent = "22:00";
    }

    if (missionStatus) {
        missionStatus.textContent = "MISIÓN EN CURSO";
    }

    if (restartCycle) {
        restartCycle.classList.add("hidden");
    }

    if (interloper) {

        interloper.classList.remove("interloper-active");

        void interloper.offsetWidth;

        interloper.classList.add("interloper-active");

    }

    updateSupernovaTimer();

    cycleInterval = setInterval(updateSupernovaTimer, 250);

}


function triggerSupernova() {

    if (cycleFinished || finalSequenceStarted) return;

    cycleFinished = true;

    clearInterval(cycleInterval);

    if (supernovaTimer) {
        supernovaTimer.textContent = "00:00";
    }

    if (solarScreen) {
        solarScreen.classList.add("supernova-active");
    }

    if (missionStatus) {
        missionStatus.textContent = "SUPERNOVA DETECTADA";
    }

    if (restartCycle) {
        restartCycle.classList.remove("hidden");
    }

}


function resetCycle() {

    if (finalSequenceStarted) return;

    startCycle();

}


if (restartCycle) {
    restartCycle.addEventListener("click", resetCycle);
}


/* =====================================
   INICIAR LA MISIÓN
===================================== */

if (startButton) {

    startButton.addEventListener("click", () => {

        // Si el navegador bloqueó el autoplay al cargar,
        // este primer clic del usuario activa la música.
        startExplorationMusic();

        if (welcomeModal) {
            welcomeModal.classList.remove("hidden");
        }

    });

}


/* =====================================
   CONTINUAR DESPUÉS DEL MENSAJE
===================================== */

if (continueMission) {

    continueMission.addEventListener("click", () => {

        if (welcomeModal) {
            welcomeModal.classList.add("hidden");
        }

        if (welcomeScreen) {
            welcomeScreen.classList.add("hidden");
        }

        if (solarScreen) {
            solarScreen.classList.remove("hidden");
        }

        startCycle();

        /*
           Este clic del usuario permite iniciar
           la reproducción de audio en el navegador.
        */

        startExplorationMusic();

    });

}


/* =====================================
   MOSTRAR INFORMACIÓN DEL PLANETA
===================================== */

function openPlanet(index) {

    const planet = planets[index];

    if (!planet || !planetModal || finalSequenceStarted) return;

    currentPlanet = index;

    if (modalNumber) {
        modalNumber.textContent = `PLANETA 00${index + 1}`;
    }

    if (modalTitle) {
        modalTitle.textContent = planet.name;
    }

    if (modalDescription) {
        modalDescription.textContent = planet.description;
    }

    if (modalMessage) {
        modalMessage.textContent = planet.message;
    }

    if (markDiscovered) {

        markDiscovered.classList.remove("hidden");

        if (discoveredPlanets.includes(index)) {
            markDiscovered.textContent = "PLANETA YA DESCUBIERTO";
        } else {
            markDiscovered.textContent = "REGISTRAR DESCUBRIMIENTO";
        }

    }

    planetModal.classList.remove("hidden");

}


/* =====================================
   INTERACCIÓN DIRECTA CON LOS PLANETAS
===================================== */

const planetButtons = document.querySelectorAll(
    ".solar-map button.planet[data-planet]"
);

planetButtons.forEach((planetButton) => {

    planetButton.addEventListener("click", (event) => {

        event.preventDefault();
        event.stopPropagation();

        const planetIndex = Number(planetButton.dataset.planet);

        if (
            Number.isInteger(planetIndex) &&
            planetIndex >= 0 &&
            planetIndex < planets.length
        ) {
            openPlanet(planetIndex);
        }

    });

});


/* =====================================
   INTERACCIÓN CON EL INTRUSO
===================================== */

function openInterloper() {

    if (!planetModal || finalSequenceStarted) return;

    currentPlanet = null;

    if (modalNumber) {
        modalNumber.textContent = "OBJETO ESPECIAL";
    }

    if (modalTitle) {
        modalTitle.textContent = "EL INTRUSO";
    }

    if (modalDescription) {

        modalDescription.textContent =
            "Un misterioso cometa que atraviesa el sistema solar siguiendo una trayectoria aparentemente impredecible. Su núcleo helado esconde algo extraordinario. A medida que se acerca al sol, su estructura comienza a cambiar y parece liberar una energía desconocida. Su interior guarda uno de los secretos más importantes de este sistema.";

    }

    if (modalMessage) {

        modalMessage.textContent =
            "Álvaro... este objeto no me transmite demasiada confianza. Su trayectoria es extraña y su núcleo parece estar reaccionando al calor del sol. Hay algo en su interior que no encaja. Recomiendo investigarlo, aunque preferiría hacerlo desde una distancia considerable. Y, por favor, no lo confundas con una roca espacial normal.";

    }

    if (markDiscovered) {
        markDiscovered.classList.add("hidden");
    }

    planetModal.classList.remove("hidden");

}


if (interloper) {

    interloper.addEventListener("click", (event) => {

        event.preventDefault();
        event.stopPropagation();

        openInterloper();

    });

    interloper.addEventListener("keydown", (event) => {

        if (event.key === "Enter" || event.key === " ") {

            event.preventDefault();

            openInterloper();

        }

    });

}


/* =====================================
   CERRAR VENTANA
===================================== */

function closePlanetModal() {

    if (planetModal) {
        planetModal.classList.add("hidden");
    }

    currentPlanet = null;

}


if (closeModal) {
    closeModal.addEventListener("click", closePlanetModal);
}


/* =====================================
   CERRAR CON ESCAPE
===================================== */

document.addEventListener("keydown", (event) => {

    if (event.key === "Escape") {

        if (eyeReveal && !eyeReveal.classList.contains("hidden")) {
            return;
        }

        if (finalSequenceStarted) return;

        closePlanetModal();

    }

});


/* =====================================
   REGISTRAR DESCUBRIMIENTO
===================================== */

if (markDiscovered) {

    markDiscovered.addEventListener("click", () => {

        if (currentPlanet === null || finalSequenceStarted) return;

        if (!discoveredPlanets.includes(currentPlanet)) {

            discoveredPlanets.push(currentPlanet);

            const planetButton = document.querySelector(
                `.solar-map button[data-planet="${currentPlanet}"]`
            );

            if (planetButton) {
                planetButton.classList.add("discovered");
            }

            updateProgress();

        }

        markDiscovered.textContent = "DESCUBRIMIENTO REGISTRADO";

    });

}


/* =====================================
   ACTUALIZAR PROGRESO
===================================== */

function updateProgress() {

    const total = planets.length;
    const discovered = discoveredPlanets.length;
    const percentage = (discovered / total) * 100;

    if (discoveryCount) {
        discoveryCount.textContent = `${discovered} / ${total}`;
    }

    if (progressBar) {
        progressBar.style.width = `${percentage}%`;
    }

    if (discovered === total) {
        detectFinalSignal();
    }

}


/* =====================================
   DETECCIÓN DE LA SEÑAL
===================================== */

function detectFinalSignal() {

    if (finalSequenceStarted) return;

    if (signalAlert) {
        signalAlert.classList.remove("hidden");
        signalAlert.classList.add("signal-alert-active");
    }

    if (missionStatus) {
        missionStatus.textContent = "SEÑAL DESCONOCIDA DETECTADA";
    }

    /*
       Detenemos el temporizador al completar
       la exploración.
    */

    cycleFinished = true;
    clearInterval(cycleInterval);

    if (restartCycle) {
        restartCycle.classList.add("hidden");
    }

    /*
       La música de exploración se desvanece
       antes de iniciar la cinemática.
    */

    fadeMusicTo(0, 3000, () => {

        backgroundMusic.pause();

    });

    scheduleFinalAction(startFinalSequence, 5000);

}


/* =====================================
   CONTROL DE TEMPORIZADORES FINALES
===================================== */

function scheduleFinalAction(callback, delay) {

    const timer = setTimeout(callback, delay);

    finalTimers.push(timer);

}


/* =====================================
   INICIO DE LA CINEMÁTICA
===================================== */

function startFinalSequence() {

    if (finalSequenceStarted) return;

    finalSequenceStarted = true;

    clearInterval(cycleInterval);

    if (planetModal) {
        planetModal.classList.add("hidden");
    }

    if (musicPlayer) {
        musicPlayer.classList.add("music-player-ending");
    }

    if (solarScreen) {
        solarScreen.classList.add("cinematic-exit");
    }

    if (finalSequence) {
        finalSequence.classList.remove("hidden");
    }

    scheduleFinalAction(() => {

        if (warpScene) {
            warpScene.classList.add("warp-scene-ending");
        }

        scheduleFinalAction(() => {

            if (warpScene) {
                warpScene.classList.add("hidden");
            }

            if (eyeScene) {
                eyeScene.classList.remove("hidden");
                eyeScene.classList.add("eye-scene-active");
            }

            /*
               La canción favorita de Álvaro empieza
               justo cuando aparece el Ojo.
            */

            startEyeMusic();

        }, 1200);

    }, 4800);

}


/* =====================================
   INTERACCIÓN CON EL OJO DEL UNIVERSO
===================================== */

if (eyeInteract) {

    eyeInteract.addEventListener("click", () => {

        if (eyeInvestigated) return;

        eyeInvestigated = true;

        eyeInteract.classList.add("eye-interacted");

        scheduleFinalAction(() => {

            if (eyeReveal) {
                eyeReveal.classList.remove("hidden");
                eyeReveal.classList.add("eye-reveal-active");
            }

        }, 1800);

    });

}


/* =====================================
   TERMINAR LA INTERACCIÓN CON EL OJO
===================================== */

if (finishEye) {

    finishEye.addEventListener("click", () => {

        if (finalEndingStarted) return;

        finalEndingStarted = true;

        /*
           La música se desvanece durante cinco
           segundos antes del vídeo.
        */

        fadeMusicTo(0, 5000, () => {

            backgroundMusic.pause();
            backgroundMusic.currentTime = 0;

        });

        if (eyeScene) {
            eyeScene.classList.add("eye-scene-ending");
        }

        /*
           La escena del Ojo desaparece.
        */

        scheduleFinalAction(() => {

            if (eyeScene) {
                eyeScene.classList.add("hidden");
            }

            if (blackoutScene) {
                blackoutScene.classList.remove("hidden");
                blackoutScene.classList.add("blackout-active");
            }

        }, 1800);


        /*
           Cinco segundos de pantalla negra.
           El vídeo aparece después.
        */

        scheduleFinalAction(() => {

            if (backgroundMusic) {
                backgroundMusic.pause();
            }

            if (blackoutScene) {
                blackoutScene.classList.add("hidden");
            }

            if (finalVideoScene) {
                finalVideoScene.classList.remove("hidden");
                finalVideoScene.classList.add("final-video-active");
            }

            playFinalVideoIfPossible();

        }, 6800);

    });

}


/* =====================================
   REPRODUCCIÓN DEL VÍDEO FINAL
===================================== */

async function playFinalVideoIfPossible() {

    if (!finalVideo) return;

    try {

        await finalVideo.play();

        if (playFinalVideo) {
            playFinalVideo.classList.add("hidden");
        }

    } catch (error) {

        if (playFinalVideo) {
            playFinalVideo.classList.remove("hidden");
        }

    }

}


if (playFinalVideo) {

    playFinalVideo.addEventListener("click", async () => {

        if (!finalVideo) return;

        try {

            await finalVideo.play();
            playFinalVideo.classList.add("hidden");

        } catch (error) {

            playFinalVideo.textContent = "NO SE PUDO REPRODUCIR EL VÍDEO";

        }

    });

}


/* =====================================
   MÚSICA DESDE LA CARGA DE LA PÁGINA
===================================== */

/*
   Intentamos iniciar la canción de exploración nada más
   cargar la web. Si el navegador bloquea el autoplay,
   startButton volverá a intentarlo en el primer clic.
*/

startExplorationMusic();
