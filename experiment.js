/* =====================================================================
   Movement sonification study – rating version (jsPsych 8.4 + DataPipe)
   ---------------------------------------------------------------------
   24 video+sound clips: 4 videos (flexion/extension × 1 s/3 s) × 3 sonification profiles
   × sound of the SAME movement (MATCH) or of the OPPOSITE movement (MISMATCH).
   Each clip is rated twice (2 blocks of 24, shuffled), plus 3 instructed attention trials.
   The participant first chooses English or Italian; all texts are in the TEXT dictionary below.
   ===================================================================== */

/* ============================== SETTINGS ============================== */

const DATAPIPE_ID = "w7291uYZbckx";

// Code that switches the session to TEST MODE (link "Research team" on the welcome page).
const TEAM_CODE = "manibus";

// Shown to participants (for questions or to withdraw their data).
const CONTACT_EMAIL = "[contact email]";

const RATING_POINTS = 7;
const BLOCKS = 2;                       // each clip is rated once per block
const ATTENTION_TARGETS = [2, 6, 4];    // one attention trial per value ("please select 2" …)
const INCLUDE_DEMOGRAPHICS = true;

const VIDEOS = ["FLEX_1s", "EXT_1s", "FLEX_3s", "EXT_3s"];
const PROFILES = ["FrDISP_AMPcost", "FrV_AMPcost", "FrV_AMPdisp"];

/* ============================ END SETTINGS ============================ */

/* ================================ TEXTS ================================
   Every text participants see, in English (en) and Italian (it).
   ${...} parts are filled in automatically.                              */
const TEXT = {
  en: {
    progress: "Progress",
    continue: "Continue",
    testBanner: "TEST MODE – data are marked as test",
    exitTest: "exit test mode",
    rating_question: "How much does the sound seem to be produced by the movement?",
    rating_min: "Not at all",
    rating_max: "Completely",
    welcome: `
      <h1>Movement and sound</h1>
      <p>In this study you will watch short videos of a hand movement, each accompanied by a sound,
         and rate how much the sound seems to be produced by the movement.</p>
      <p>It takes about <b>10–15 minutes</b>. Please use <b>headphones</b> and a quiet place, and keep the
         volume at the same level throughout.</p>
      <p class="note">You can take part on a computer, tablet or smartphone. On a phone, hold it upright and
         use Wi-Fi if possible: the videos take about 70 MB.</p>`,
    testActive: "Test mode is active.",
    teamLink: "Research team",
    teamPlaceholder: "Team code",
    teamButton: "Activate test mode",
    teamWrong: "Code not recognised.",
    consent: `
      <h2>Information and consent</h2>
      <p>[Placeholder – insert the information sheet and consent text approved by the ethics committee.]</p>
      <p>Participation is anonymous: we do not ask for your name or any other information that identifies you.</p>`,
    consentButton: "I agree to take part",
    screening: `<h2>Before we start</h2><p>Have you already taken part in this study (on this or another device)?</p>`,
    screeningNo: "No, this is my first time",
    screeningYes: "Yes, I have already taken part",
    screeningEnd: `<h2>Thank you!</h2><p>Each person can take part only once, so the study ends here. Thank you for your interest!</p>`,
    demoTitle: "About you",
    choose: "choose…",
    age: "Age (years)",
    sex: "Sex", sexOptions: { female: "female", male: "male", other: "other", "prefer not to say": "prefer not to say" },
    hand: "Handedness", handOptions: { "right-handed": "right-handed", "left-handed": "left-handed", ambidextrous: "ambidextrous" },
    music: "Years of musical training (0 if none)",
    hearing: "Do you have any known hearing problems?", hearingOptions: { no: "no", yes: "yes", "not sure": "not sure" },
    volume: `
      <h2>Sound check</h2>
      <p>Put on your headphones and play the test sound. Adjust the volume so that it is clearly
         audible and comfortable, and keep it at this level for the rest of the study.</p>
      <p class="note">On a phone, make sure silent mode is off.</p>`,
    volumeButton: "▶ Play test sound",
    volumeOk: "I can hear it clearly",
    instructions: (n, q, min, max, pts) => `
      <h2>Instructions</h2>
      <p>You will see ${n} short videos of a wrist movement, each with a sound. On each screen:</p>
      <ol>
        <li>Press <b>Play</b> to watch the video with its sound. You can play it again if you wish.</li>
        <li>Answer the question <i>“${q}”</i> on a scale from 1 (<i>${min}</i>) to ${pts} (<i>${max}</i>).</li>
      </ol>
      <p>There are no right or wrong answers: go with your impression. Some videos may look or sound alike.</p>
      <p>Now and then the question will be replaced by a different instruction, so please read it every time.</p>
      <p>There will be a short break halfway through.</p>`,
    start: "Start",
    loading: "Loading the videos…",
    play: "▶ Play",
    playAgain: "↻ Play again",
    next: "Next",
    attention: t => `For this video, please do not answer the usual question: just select <b>${t}</b> on the scale.`,
    breakText: `<h2>Short break</h2><p>You are halfway through. Take a short break if you like, then continue.</p>`,
    feedbackTitle: "Almost done",
    feedback: "Is there anything you would like to tell us about this session? (optional)",
    submit: (code, email) => `
      <h2>Submit your responses</h2>
      <p>Your participant code is <span class="code">${code}</span>.
         If you later wish to withdraw your data, send this code to ${email}.</p>
      <p>Click <b>Submit</b> to save your responses.</p>`,
    submitButton: "Submit",
    saving: "Saving your responses… Please do not close this page.",
    done: (code, email) => `
      <h2>Thank you!</h2>
      <p>Your responses have been saved. You can now close this page.</p>
      <p>Your participant code is <span class="code">${code}</span>.
         If you later wish to withdraw your data, send this code to ${email}.</p>`,
    failed: (link, code, email) => `
      <h2>There was a problem saving your responses</h2>
      <p>We are sorry. Please ${link("download this file")} and send it to ${email}.</p>
      <p>Your participant code is <span class="code">${code}</span>.</p>`
  },

  it: {
    progress: "Avanzamento",
    continue: "Continua",
    testBanner: "MODALITÀ TEST – i dati sono contrassegnati come test",
    exitTest: "esci dalla modalità test",
    rating_question: "Quanto ti sembra che il suono sia prodotto dal movimento?",
    rating_min: "Per niente",
    rating_max: "Completamente",
    welcome: `
      <h1>Movimento e suono</h1>
      <p>In questo studio guarderai brevi video di un movimento della mano, ciascuno accompagnato da un suono,
         e valuterai quanto il suono ti sembra prodotto dal movimento.</p>
      <p>Lo studio dura circa <b>10–15 minuti</b>. Usa le <b>cuffie</b>, mettiti in un luogo tranquillo e
         mantieni il volume allo stesso livello per tutto il tempo.</p>
      <p class="note">Puoi partecipare da computer, tablet o smartphone. Se usi il telefono, tienilo in verticale e,
         se possibile, usa il Wi-Fi: i video occupano circa 70 MB.</p>`,
    testActive: "La modalità test è attiva.",
    teamLink: "Gruppo di ricerca",
    teamPlaceholder: "Codice del gruppo",
    teamButton: "Attiva modalità test",
    teamWrong: "Codice non riconosciuto.",
    consent: `
      <h2>Informazioni e consenso</h2>
      <p>[Segnaposto – inserire il foglio informativo e il testo del consenso approvati dal comitato etico.]</p>
      <p>La partecipazione è anonima: non chiediamo il tuo nome né altre informazioni che possano identificarti.</p>`,
    consentButton: "Acconsento a partecipare",
    screening: `<h2>Prima di iniziare</h2><p>Hai già partecipato a questo studio (su questo o su un altro dispositivo)?</p>`,
    screeningNo: "No, è la prima volta",
    screeningYes: "Sì, ho già partecipato",
    screeningEnd: `<h2>Grazie!</h2><p>Ogni persona può partecipare una sola volta, quindi lo studio termina qui. Grazie per l'interesse!</p>`,
    demoTitle: "Informazioni su di te",
    choose: "scegli…",
    age: "Età (anni)",
    sex: "Sesso", sexOptions: { female: "femmina", male: "maschio", other: "altro", "prefer not to say": "preferisco non rispondere" },
    hand: "Mano dominante", handOptions: { "right-handed": "destra", "left-handed": "sinistra", ambidextrous: "ambidestro/a" },
    music: "Anni di formazione musicale (0 se nessuna)",
    hearing: "Hai problemi di udito noti?", hearingOptions: { no: "no", yes: "sì", "not sure": "non so" },
    volume: `
      <h2>Controllo del suono</h2>
      <p>Indossa le cuffie e riproduci il suono di prova. Regola il volume in modo che sia ben udibile
         e confortevole, e mantienilo a questo livello per il resto dello studio.</p>
      <p class="note">Se usi il telefono, assicurati che la modalità silenziosa sia disattivata.</p>`,
    volumeButton: "▶ Riproduci il suono di prova",
    volumeOk: "Lo sento chiaramente",
    instructions: (n, q, min, max, pts) => `
      <h2>Istruzioni</h2>
      <p>Vedrai ${n} brevi video di un movimento del polso, ciascuno con un suono. In ogni schermata:</p>
      <ol>
        <li>Premi <b>Riproduci</b> per guardare il video con il suo suono. Puoi riguardarlo se vuoi.</li>
        <li>Rispondi alla domanda <i>“${q}”</i> su una scala da 1 (<i>${min}</i>) a ${pts} (<i>${max}</i>).</li>
      </ol>
      <p>Non ci sono risposte giuste o sbagliate: segui la tua impressione. Alcuni video possono sembrare simili tra loro.</p>
      <p>Ogni tanto la domanda sarà sostituita da un'istruzione diversa, quindi leggila ogni volta.</p>
      <p>A metà ci sarà una breve pausa.</p>`,
    start: "Inizia",
    loading: "Caricamento dei video…",
    play: "▶ Riproduci",
    playAgain: "↻ Riproduci di nuovo",
    next: "Avanti",
    attention: t => `Per questo video non rispondere alla solita domanda: seleziona semplicemente <b>${t}</b> sulla scala.`,
    breakText: `<h2>Breve pausa</h2><p>Sei a metà. Se vuoi, fai una breve pausa, poi continua.</p>`,
    feedbackTitle: "Quasi finito",
    feedback: "C'è qualcosa che vorresti dirci su questa sessione? (facoltativo)",
    submit: (code, email) => `
      <h2>Invia le tue risposte</h2>
      <p>Il tuo codice partecipante è <span class="code">${code}</span>.
         Se in futuro vorrai ritirare i tuoi dati, invia questo codice a ${email}.</p>
      <p>Clicca <b>Invia</b> per salvare le tue risposte.</p>`,
    submitButton: "Invia",
    saving: "Salvataggio delle risposte in corso… Non chiudere questa pagina.",
    done: (code, email) => `
      <h2>Grazie!</h2>
      <p>Le tue risposte sono state salvate. Ora puoi chiudere questa pagina.</p>
      <p>Il tuo codice partecipante è <span class="code">${code}</span>.
         Se in futuro vorrai ritirare i tuoi dati, invia questo codice a ${email}.</p>`,
    failed: (link, code, email) => `
      <h2>Si è verificato un problema nel salvataggio delle risposte</h2>
      <p>Ci scusiamo. Per favore ${link("scarica questo file")} e invialo a ${email}.</p>
      <p>Il tuo codice partecipante è <span class="code">${code}</span>.</p>`
  }
};
/* ============================== END TEXTS ============================== */

// ---------- the 24 clips ----------
const OPPOSITE = { FLEX: "EXT", EXT: "FLEX" };
const CLIPS = [];
VIDEOS.forEach(video => {
  const [movement, duration] = video.split("_");
  PROFILES.forEach(profile => {
    [true, false].forEach(congruent => {
      const soundMovement = congruent ? movement : OPPOSITE[movement];
      const id = `${congruent ? "MATCH" : "MISMATCH"}_video-${video}_sound-${soundMovement}_${duration}_${profile}`;
      CLIPS.push({
        clip_id: id,
        file: `stimuli/clips/${id}.mp4`,
        video_movement: movement,
        duration: duration,
        sound_movement: soundMovement,
        profile: profile,
        congruent: congruent
      });
    });
  });
});
const CLIP_FILES = CLIPS.map(c => c.file);

// ---------- small helpers ----------
const store = {
  get: (s, k) => { try { return window[s].getItem(k); } catch (e) { return null; } },
  set: (s, k, v) => { try { window[s].setItem(k, v); } catch (e) { /* storage unavailable */ } },
  del: (s, k) => { try { window[s].removeItem(k); } catch (e) { /* storage unavailable */ } }
};
const KEY_TEST = "sonification_test_mode";      // sessionStorage: this tab is in test mode
const KEY_LANG = "sonification_test_lang";      // sessionStorage: language kept when test mode reloads the page
const KEY_DONE = "sonification_completed";      // localStorage: study completed on this browser

function randomCode(n = 10) {
  const chars = "abcdefghijkmnpqrstuvwxyz23456789";   // no 0/o, 1/l to avoid confusion
  const values = new Uint32Array(n);
  crypto.getRandomValues(values);
  return Array.from(values, v => chars[v % chars.length]).join("");
}
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const TEST_MODE = store.get("sessionStorage", KEY_TEST) === "1";
const SUBJECT_ID = randomCode();
const FILENAME = `${TEST_MODE ? "TEST_" : ""}${SUBJECT_ID}.csv`;
const SAVED_PHASES = ["screening", "demographics", "rating", "attention", "feedback"];
const ROOT = document.querySelector("#experiment-root");

// ---------- start ----------
if (!TEST_MODE && store.get("localStorage", KEY_DONE) === "1") {
  // already completed on this browser (shown in both languages)
  ROOT.innerHTML = `
    <section class="instruction-card page-copy">
      <h2>Grazie! · Thank you!</h2>
      <p>Sembra che questo studio sia già stato completato su questo dispositivo, quindi non è possibile ripeterlo.
         Se pensi che si tratti di un errore, scrivici a ${CONTACT_EMAIL}.</p>
      <p>It looks like this study has already been completed on this device, so it cannot be taken again.
         If you think this is a mistake, please contact us at ${CONTACT_EMAIL}.</p>
    </section>`;
} else if (TEST_MODE && TEXT[store.get("sessionStorage", KEY_LANG)]) {
  // test mode was just activated: keep the language chosen before the reload
  runExperiment(store.get("sessionStorage", KEY_LANG));
} else {
  chooseLanguage();
}

// ---------- language choice (before jsPsych starts) ----------
function chooseLanguage() {
  ROOT.innerHTML = `
    <section class="instruction-card page-copy center lang-card">
      <h2>Scegli la lingua · Choose your language</h2>
      <div class="lang-buttons">
        <button type="button" class="lang-button" data-lang="it">Italiano</button>
        <button type="button" class="lang-button" data-lang="en">English</button>
      </div>
    </section>`;
  ROOT.querySelectorAll(".lang-button").forEach(btn =>
    btn.addEventListener("click", () => { ROOT.innerHTML = ""; runExperiment(btn.dataset.lang); }));
}

function runExperiment(LANG) {
  const T = TEXT[LANG];
  document.documentElement.lang = LANG;
  const card = html => `<section class="instruction-card page-copy">${html}</section>`;

  // ---------- test-mode banner ----------
  if (TEST_MODE) {
    const banner = document.createElement("div");
    banner.className = "test-banner";
    banner.innerHTML = `${T.testBanner} · <a href="#" id="exit-test">${T.exitTest}</a>`;
    document.body.appendChild(banner);
    banner.querySelector("#exit-test").addEventListener("click", e => {
      e.preventDefault();
      store.del("sessionStorage", KEY_TEST);
      store.del("sessionStorage", KEY_LANG);
      location.reload();
    });
  }

  // ---------- DataPipe ----------
  const downloadLink = label =>
    `<a href="data:text/csv;charset=utf-8,${encodeURIComponent(dataString())}" download="${FILENAME}">${label}</a>`;
  const pipeParams = {
    experiment_id: DATAPIPE_ID,
    filename: FILENAME,
    data_string: () => dataString(),
    wait_message: card(`<p>${T.saving}</p>`),
    done_message: card(T.done(SUBJECT_ID, CONTACT_EMAIL)),
    on_save: result => {
      if (result.ok) {
        if (!TEST_MODE) store.set("localStorage", KEY_DONE, "1");
      } else {
        pipeParams.done_message = card(T.failed(downloadLink, SUBJECT_ID, CONTACT_EMAIL));
      }
    }
  };

  const jsPsych = initJsPsych({
    display_element: ROOT,
    show_progress_bar: true,
    auto_update_progress_bar: false,
    message_progress_bar: T.progress,
    extensions: [{ type: jsPsychExtensionPipe, params: pipeParams }]
  });
  window.jsPsych = jsPsych;   // handy for checks in the browser console

  function dataString() {
    return jsPsych.data.get()
      .filterCustom(row => SAVED_PHASES.includes(row.phase))
      .ignore("stimulus").ignore("plugin_version")    // page HTML and plugin versions are not needed
      .csv();
  }

  jsPsych.data.addProperties({
    subject_id: SUBJECT_ID,
    test_run: TEST_MODE,
    language: LANG,
    start_time: new Date().toISOString(),
    user_agent: navigator.userAgent
  });

  // ---------- background loading of the clips ----------
  const loading = { started: false, done: 0, failed: [], complete: false };
  function startLoading() {
    if (loading.started) return;
    loading.started = true;
    const check = () => { if (loading.done + loading.failed.length === CLIP_FILES.length) loading.complete = true; };
    jsPsych.pluginAPI.preloadVideo(
      CLIP_FILES,
      () => {},
      () => { loading.done++; check(); },
      err => { loading.failed.push(err.source); check(); }
    );
  }
  // blob URL if the clip is fully loaded, otherwise the normal file path
  const clipSrc = file => jsPsych.pluginAPI.getVideoBuffer(file) || file;

  const timeline = [];

  // ---------- 1. Welcome (+ research team code) ----------
  timeline.push({
    type: jsPsychHtmlButtonResponse,
    stimulus: card(`
        ${T.welcome}
        ${TEST_MODE ? `<p class="note"><b>${T.testActive}</b></p>` : ""}
        <div class="team-box">
          <a href="#" id="team-link" class="team-link">${T.teamLink}</a>
          <div id="team-form" class="hidden">
            <input id="team-code" type="password" autocomplete="off" placeholder="${T.teamPlaceholder}" aria-label="${T.teamPlaceholder}">
            <button id="team-ok" type="button" class="small-button">${T.teamButton}</button>
            <span id="team-msg" class="note"></span>
          </div>
        </div>`),
    choices: [T.continue],
    data: { phase: "welcome" },
    on_load: () => {
      startLoading();
      if (TEST_MODE) { document.querySelector(".team-box").classList.add("hidden"); return; }
      document.querySelector("#team-link").addEventListener("click", e => {
        e.preventDefault();
        document.querySelector("#team-form").classList.toggle("hidden");
        document.querySelector("#team-code").focus();
      });
      const activate = () => {
        if (document.querySelector("#team-code").value.trim().toLowerCase() === TEAM_CODE.toLowerCase()) {
          store.set("sessionStorage", KEY_TEST, "1");
          store.set("sessionStorage", KEY_LANG, LANG);
          location.reload();
        } else {
          document.querySelector("#team-msg").textContent = T.teamWrong;
        }
      };
      document.querySelector("#team-ok").addEventListener("click", activate);
      document.querySelector("#team-code").addEventListener("keydown", e => { if (e.key === "Enter") activate(); });
    }
  });

  // ---------- 2. Consent ----------
  timeline.push({
    type: jsPsychHtmlButtonResponse,
    stimulus: card(T.consent),
    choices: [T.consentButton],
    data: { phase: "consent" }
  });

  // ---------- 3. Already taken part? (participants only) ----------
  if (!TEST_MODE) {
    timeline.push({
      type: jsPsychHtmlButtonResponse,
      stimulus: card(T.screening),
      choices: [T.screeningNo, T.screeningYes],
      data: { phase: "screening" },
      on_finish: data => {
        data.already_participated = data.response === 1;
        if (data.already_participated) jsPsych.abortExperiment(card(T.screeningEnd));
      }
    });
  }

  // ---------- 4. Demographics (values are saved in English whatever the language) ----------
  if (INCLUDE_DEMOGRAPHICS) {
    const options = obj => `<option value="" selected disabled>${T.choose}</option>` +
      Object.entries(obj).map(([value, label]) => `<option value="${esc(value)}">${label}</option>`).join("");
    timeline.push({
      type: jsPsychSurveyHtmlForm,
      preamble: `<h2>${T.demoTitle}</h2>`,
      html: `
        <div class="form-grid">
          <label for="age">${T.age}</label>
          <input id="age" name="age" type="number" inputmode="numeric" min="18" max="99" required>
          <label for="sex">${T.sex}</label>
          <select id="sex" name="sex" required>${options(T.sexOptions)}</select>
          <label for="handedness">${T.hand}</label>
          <select id="handedness" name="handedness" required>${options(T.handOptions)}</select>
          <label for="music">${T.music}</label>
          <input id="music" name="musical_training_years" type="number" inputmode="numeric" min="0" max="80" required>
          <label for="hearing">${T.hearing}</label>
          <select id="hearing" name="hearing_problems" required>${options(T.hearingOptions)}</select>
        </div>`,
      button_label: T.continue,
      data: { phase: "demographics" },
      on_finish: data => { Object.assign(data, data.response); delete data.response; }
    });
  }

  // ---------- 5. Volume check ----------
  timeline.push({
    type: jsPsychHtmlButtonResponse,
    stimulus: card(`${T.volume}
        <p class="center"><button id="vol-btn" class="audio-play-button" type="button">${T.volumeButton}</button></p>`),
    choices: [T.volumeOk],
    data: { phase: "volume_check" },
    on_load: () => {
      const btn = document.querySelector("#jspsych-html-button-response-btngroup button");
      btn.disabled = true;
      const audio = new Audio("stimuli/audio/volume_check.wav");
      document.querySelector("#vol-btn").addEventListener("click", () => {
        audio.currentTime = 0; audio.play(); btn.disabled = false;
      });
    }
  });

  // ---------- 6. Instructions ----------
  const nRating = CLIPS.length * BLOCKS;
  const nTrials = nRating + ATTENTION_TARGETS.length;
  timeline.push({
    type: jsPsychHtmlButtonResponse,
    stimulus: card(T.instructions(nTrials, T.rating_question, T.rating_min, T.rating_max, RATING_POINTS)),
    choices: [T.start],
    data: { phase: "instructions" }
  });

  // ---------- 7. Wait until the clips are loaded ----------
  timeline.push({
    type: jsPsychHtmlKeyboardResponse,
    stimulus: `<section class="instruction-card page-copy center"><p>${T.loading} <span id="load-count"></span></p></section>`,
    choices: "NO_KEYS",
    data: { phase: "loading" },
    on_load: () => {
      startLoading();
      const t0 = performance.now();
      const tick = setInterval(() => {
        const el = document.querySelector("#load-count");
        if (el) el.textContent = `${loading.done} / ${CLIP_FILES.length}`;
        if (loading.complete || performance.now() - t0 > 180000) {   // continue anyway after 3 min
          clearInterval(tick);
          jsPsych.finishTrial({ phase: "loading", loaded: loading.done, failed: loading.failed.join("|"),
                                wait_ms: Math.round(performance.now() - t0) });
        }
      }, 200);
    }
  });

  // ---------- 8. Rating and attention trials ----------
  let trialsDone = 0;

  function ratingTrial(clip, opts) {
    // opts: { phase: "rating"|"attention", block, trial_number, attention_target }
    const st = {};
    return {
      type: jsPsychHtmlKeyboardResponse,
      choices: "NO_KEYS",
      stimulus: () => {
        const scale = Array.from({ length: RATING_POINTS }, (_, k) => `
          <label class="rating-point"><input type="radio" name="rating" value="${k + 1}" disabled><span>${k + 1}</span></label>`).join("");
        const question = opts.phase === "attention" ? T.attention(opts.attention_target) : T.rating_question;
        return `
          <section class="instruction-card trial-card">
            <div class="video-box"><video id="clip" playsinline preload="auto" src="${clipSrc(clip.file)}"></video></div>
            <p class="center"><button id="play-btn" class="audio-play-button" type="button">${T.play}</button></p>
            <p class="question">${question}</p>
            <div class="rating-scale">
              <div class="rating-points">${scale}</div>
              <div class="rating-ends"><span>1 = ${T.rating_min}</span><span>${RATING_POINTS} = ${T.rating_max}</span></div>
            </div>
            <button id="next-btn" class="next-trial" type="button" disabled>${T.next}</button>
          </section>`;
      },
      on_load: () => {
        Object.assign(st, { t0: performance.now(), firstEnd: null, plays: 0, fullPlays: 0, rating: null, ratingTime: null });
        const video = document.querySelector("#clip");
        const play = document.querySelector("#play-btn");
        const next = document.querySelector("#next-btn");
        const radios = document.querySelectorAll('input[name="rating"]');

        play.addEventListener("click", () => {
          st.plays++;
          play.disabled = true;
          video.currentTime = 0;
          video.play().catch(() => { play.disabled = false; });
        });
        video.addEventListener("ended", () => {
          st.fullPlays++;
          if (st.firstEnd === null) st.firstEnd = performance.now();
          play.disabled = false;
          play.textContent = T.playAgain;
          radios.forEach(r => (r.disabled = false));
        });
        radios.forEach(r => r.addEventListener("change", () => {
          st.rating = Number(r.value);
          st.ratingTime = performance.now();
          next.disabled = false;
        }));
        next.addEventListener("click", () => {
          if (st.rating === null) return;
          video.pause();
          trialsDone++;
          jsPsych.progressBar.progress = trialsDone / nTrials;
          const data = {
            phase: opts.phase,
            block: opts.block,
            trial_number: opts.trial_number,
            clip_id: clip.clip_id,
            video_movement: clip.video_movement,
            duration: clip.duration,
            sound_movement: clip.sound_movement,
            profile: clip.profile,
            congruent: clip.congruent,
            rating: st.rating,
            rating_rt_ms: Math.round(st.ratingTime - st.firstEnd),      // from end of first viewing to last click on the scale
            trial_duration_ms: Math.round(performance.now() - st.t0),
            n_play_clicks: st.plays,
            n_full_views: st.fullPlays
          };
          if (opts.phase === "attention") {
            data.attention_target = opts.attention_target;
            data.attention_passed = st.rating === opts.attention_target;
          }
          jsPsych.finishTrial(data);
        });
      }
    };
  }

  // shuffle each block; the first clip of a block is never the last clip of the previous one
  const blocks = [];
  for (let b = 0; b < BLOCKS; b++) {
    let order;
    do { order = jsPsych.randomization.shuffle(CLIPS); }
    while (b > 0 && order[0].clip_id === blocks[b - 1][blocks[b - 1].length - 1].clip_id);
    blocks.push(order);
  }

  // attention trials: one in each third of the session, never in the first 3 trials
  const flat = blocks.flatMap((order, b) => order.map(clip => ({ clip, block: b + 1 })));
  const third = Math.floor(flat.length / ATTENTION_TARGETS.length);
  const insertAt = ATTENTION_TARGETS.map((_, i) =>
    i * third + 3 + Math.floor(Math.random() * (third - 3)));
  const matchedClips = CLIPS.filter(c => c.congruent);
  const sequence = [];
  flat.forEach((item, i) => {
    const a = insertAt.indexOf(i);
    if (a !== -1) {
      sequence.push({ attention: true, clip: jsPsych.randomization.sampleWithoutReplacement(matchedClips, 1)[0],
                      block: item.block, target: ATTENTION_TARGETS[a] });
    }
    sequence.push(item);
  });

  let trialNumber = 0;
  sequence.forEach((item, i) => {
    if (i > 0 && item.block !== sequence[i - 1].block) {
      timeline.push({
        type: jsPsychHtmlButtonResponse,
        stimulus: `<section class="instruction-card page-copy center">${T.breakText}</section>`,
        choices: [T.continue],
        data: { phase: "break" }
      });
    }
    trialNumber++;
    timeline.push(ratingTrial(item.clip, item.attention
      ? { phase: "attention", block: item.block, trial_number: trialNumber, attention_target: item.target }
      : { phase: "rating", block: item.block, trial_number: trialNumber }));
  });

  // ---------- 9. Optional comments ----------
  timeline.push({
    type: jsPsychSurveyHtmlForm,
    preamble: `<h2>${T.feedbackTitle}</h2>`,
    html: `<p>${T.feedback}</p><textarea name="comments" rows="4" class="comment-box"></textarea>`,
    button_label: T.continue,
    data: { phase: "feedback" },
    on_finish: data => { data.comments = data.response.comments; delete data.response; }
  });

  // ---------- 10. Submit ----------
  timeline.push({
    type: jsPsychHtmlButtonResponse,
    stimulus: card(T.submit(SUBJECT_ID, CONTACT_EMAIL)),
    choices: [T.submitButton],
    data: { phase: "submit" }
  });

  jsPsych.run(timeline);
}
