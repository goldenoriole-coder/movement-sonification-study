/* =====================================================================
   Movement sonification study – rating version (jsPsych 8.4 + DataPipe)
   ---------------------------------------------------------------------
   24 video+sound clips: 4 videos (flexion/extension × 1 s/3 s) × 3 sonification profiles
   × sound of the SAME movement (MATCH) or of the OPPOSITE movement (MISMATCH).
   Each clip is rated twice (2 blocks of 24, shuffled), plus 3 instructed attention trials.
   ===================================================================== */

/* ============================== SETTINGS ============================== */

const DATAPIPE_ID = "w7291uYZbckx";

// Code that switches the session to TEST MODE (link "Research team" on the first page).
const TEAM_CODE = "manibus";

// Shown to participants on the last page (for questions or to withdraw their data).
const CONTACT_EMAIL = "[contact email]";

const RATING_QUESTION = "How much does the sound seem to be produced by the movement?";
const RATING_LABELS = { min: "Not at all", max: "Completely" };
const RATING_POINTS = 7;

const BLOCKS = 2;                       // each clip is rated once per block
const ATTENTION_TARGETS = [2, 6, 4];    // one attention trial per value ("please select 2" …)
const INCLUDE_DEMOGRAPHICS = true;

const VIDEOS = ["FLEX_1s", "EXT_1s", "FLEX_3s", "EXT_3s"];
const PROFILES = ["FrDISP_AMPcost", "FrV_AMPcost", "FrV_AMPdisp"];

/* ============================ END SETTINGS ============================ */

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
const KEY_DONE = "sonification_completed";      // localStorage: study completed on this browser

function randomCode(n = 10) {
  const chars = "abcdefghijkmnpqrstuvwxyz23456789";   // no 0/o, 1/l to avoid confusion
  const values = new Uint32Array(n);
  crypto.getRandomValues(values);
  return Array.from(values, v => chars[v % chars.length]).join("");
}

const TEST_MODE = store.get("sessionStorage", KEY_TEST) === "1";
const SUBJECT_ID = randomCode();
const FILENAME = `${TEST_MODE ? "TEST_" : ""}${SUBJECT_ID}.csv`;
const SAVED_PHASES = ["screening", "demographics", "rating", "attention", "feedback"];

// ---------- test-mode banner ----------
if (TEST_MODE) {
  const banner = document.createElement("div");
  banner.className = "test-banner";
  banner.innerHTML = `TEST MODE – data are marked as test · <a href="#" id="exit-test">exit test mode</a>`;
  document.body.appendChild(banner);
  banner.querySelector("#exit-test").addEventListener("click", e => {
    e.preventDefault();
    store.del("sessionStorage", KEY_TEST);
    location.reload();
  });
}

// ---------- already completed on this browser? (not in test mode) ----------
if (!TEST_MODE && store.get("localStorage", KEY_DONE) === "1") {
  document.querySelector("#experiment-root").innerHTML = `
    <section class="instruction-card page-copy">
      <h2>Thank you!</h2>
      <p>It looks like this study has already been completed on this device, so it cannot be taken again.</p>
      <p>If you think this is a mistake, please contact us at ${CONTACT_EMAIL}.</p>
    </section>`;
} else {
  runExperiment();
}

function runExperiment() {

  // Messages shown by the DataPipe extension while/after saving
  const doneMessage = ok => ok ? `
    <section class="instruction-card page-copy">
      <h2>Thank you!</h2>
      <p>Your responses have been saved. You can now close this page.</p>
      <p>Your participant code is <span class="code">${SUBJECT_ID}</span>.
         If you later wish to withdraw your data, send this code to ${CONTACT_EMAIL}.</p>
    </section>` : `
    <section class="instruction-card page-copy">
      <h2>There was a problem saving your responses</h2>
      <p>We are sorry. Please <a href="data:text/csv;charset=utf-8,${encodeURIComponent(dataString())}"
         download="${FILENAME}">download this file</a> and send it to ${CONTACT_EMAIL}.</p>
      <p>Your participant code is <span class="code">${SUBJECT_ID}</span>.</p>
    </section>`;

  const pipeParams = {
    experiment_id: DATAPIPE_ID,
    filename: FILENAME,
    data_string: () => dataString(),
    wait_message: `<section class="instruction-card page-copy"><p>Saving your responses… Please do not close this page.</p></section>`,
    done_message: doneMessage(true),
    on_save: result => {
      if (result.ok) {
        if (!TEST_MODE) store.set("localStorage", KEY_DONE, "1");
      } else {
        pipeParams.done_message = doneMessage(false);
      }
    }
  };

  const jsPsych = initJsPsych({
    display_element: document.querySelector("#experiment-root"),
    show_progress_bar: true,
    auto_update_progress_bar: false,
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
    stimulus: `
      <section class="instruction-card page-copy">
        <h1>Movement and sound</h1>
        <p>In this study you will watch short videos of a hand movement, each accompanied by a sound,
           and rate how much the sound seems to be produced by the movement.</p>
        <p>It takes about <b>10–15 minutes</b>. Please use <b>headphones</b> and a quiet place, and keep the
           volume at the same level throughout.</p>
        <p class="note">You can take part on a computer, tablet or smartphone. On a phone, hold it upright and
           use Wi-Fi if possible: the videos take about 70 MB.</p>
        ${TEST_MODE ? `<p class="note"><b>Test mode is active.</b></p>` : ""}
        <div class="team-box">
          <a href="#" id="team-link" class="team-link">Research team</a>
          <div id="team-form" class="hidden">
            <input id="team-code" type="password" autocomplete="off" placeholder="Team code" aria-label="Team code">
            <button id="team-ok" type="button" class="small-button">Activate test mode</button>
            <span id="team-msg" class="note"></span>
          </div>
        </div>
      </section>`,
    choices: ["Continue"],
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
          location.reload();
        } else {
          document.querySelector("#team-msg").textContent = "Code not recognised.";
        }
      };
      document.querySelector("#team-ok").addEventListener("click", activate);
      document.querySelector("#team-code").addEventListener("keydown", e => { if (e.key === "Enter") activate(); });
    }
  });

  // ---------- 2. Consent ----------
  timeline.push({
    type: jsPsychHtmlButtonResponse,
    stimulus: `
      <section class="instruction-card page-copy">
        <h2>Information and consent</h2>
        <p>[Placeholder – insert the information sheet and consent text approved by the ethics committee.]</p>
        <p>Participation is anonymous: we do not ask for your name or any other information that identifies you.</p>
      </section>`,
    choices: ["I agree to take part"],
    data: { phase: "consent" }
  });

  // ---------- 3. Already taken part? (participants only) ----------
  if (!TEST_MODE) {
    timeline.push({
      type: jsPsychHtmlButtonResponse,
      stimulus: `
        <section class="instruction-card page-copy">
          <h2>Before we start</h2>
          <p>Have you already taken part in this study (on this or another device)?</p>
        </section>`,
      choices: ["No, this is my first time", "Yes, I have already taken part"],
      data: { phase: "screening" },
      on_finish: data => {
        data.already_participated = data.response === 1;
        if (data.already_participated) {
          jsPsych.abortExperiment(`
            <section class="instruction-card page-copy">
              <h2>Thank you!</h2>
              <p>Each person can take part only once, so the study ends here. Thank you for your interest!</p>
            </section>`);
        }
      }
    });
  }

  // ---------- 4. Demographics ----------
  if (INCLUDE_DEMOGRAPHICS) {
    timeline.push({
      type: jsPsychSurveyHtmlForm,
      preamble: `<h2>About you</h2>`,
      html: `
        <div class="form-grid">
          <label for="age">Age (years)</label>
          <input id="age" name="age" type="number" min="18" max="99" required>
          <label for="sex">Sex</label>
          <select id="sex" name="sex" required>
            <option value="" selected disabled>choose…</option>
            <option>female</option><option>male</option><option>other</option><option>prefer not to say</option>
          </select>
          <label for="handedness">Handedness</label>
          <select id="handedness" name="handedness" required>
            <option value="" selected disabled>choose…</option>
            <option>right-handed</option><option>left-handed</option><option>ambidextrous</option>
          </select>
          <label for="music">Years of musical training (0 if none)</label>
          <input id="music" name="musical_training_years" type="number" min="0" max="80" required>
          <label for="hearing">Do you have any known hearing problems?</label>
          <select id="hearing" name="hearing_problems" required>
            <option value="" selected disabled>choose…</option>
            <option>no</option><option>yes</option><option>not sure</option>
          </select>
        </div>`,
      button_label: "Continue",
      data: { phase: "demographics" },
      on_finish: data => { Object.assign(data, data.response); delete data.response; }
    });
  }

  // ---------- 5. Volume check ----------
  timeline.push({
    type: jsPsychHtmlButtonResponse,
    stimulus: `
      <section class="instruction-card page-copy">
        <h2>Sound check</h2>
        <p>Put on your headphones and play the test sound. Adjust the volume so that it is clearly
           audible and comfortable, and keep it at this level for the rest of the study.</p>
        <p class="note">On a phone, make sure silent mode is off.</p>
        <p class="center"><button id="vol-btn" class="audio-play-button" type="button">▶ Play test sound</button></p>
      </section>`,
    choices: ["I can hear it clearly"],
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
    stimulus: `
      <section class="instruction-card page-copy">
        <h2>Instructions</h2>
        <p>You will see ${nTrials} short videos of a wrist movement, each with a sound. On each screen:</p>
        <ol>
          <li>Press <b>Play</b> to watch the video with its sound. You can play it again if you wish.</li>
          <li>Answer the question <i>“${RATING_QUESTION}”</i> on a scale from
              1 (<i>${RATING_LABELS.min}</i>) to ${RATING_POINTS} (<i>${RATING_LABELS.max}</i>).</li>
        </ol>
        <p>There are no right or wrong answers: go with your impression. Some videos may look or sound alike.</p>
        <p>Now and then the question will be replaced by a different instruction, so please read it every time.</p>
        <p>There will be a short break halfway through.</p>
      </section>`,
    choices: ["Start"],
    data: { phase: "instructions" }
  });

  // ---------- 7. Wait until the clips are loaded ----------
  timeline.push({
    type: jsPsychHtmlKeyboardResponse,
    stimulus: `<section class="instruction-card page-copy center"><p>Loading the videos… <span id="load-count"></span></p></section>`,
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
        const question = opts.phase === "attention"
          ? `For this video, please do not answer the usual question: just select <b>${opts.attention_target}</b> on the scale.`
          : RATING_QUESTION;
        return `
          <section class="instruction-card trial-card">
            <div class="video-box"><video id="clip" playsinline preload="auto" src="${clipSrc(clip.file)}"></video></div>
            <p class="center"><button id="play-btn" class="audio-play-button" type="button">▶ Play</button></p>
            <p class="question">${question}</p>
            <div class="rating-scale">
              <div class="rating-points">${scale}</div>
              <div class="rating-ends"><span>1 = ${RATING_LABELS.min}</span><span>${RATING_POINTS} = ${RATING_LABELS.max}</span></div>
            </div>
            <button id="next-btn" class="next-trial" type="button" disabled>Next</button>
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
          play.textContent = "↻ Play again";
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
        stimulus: `<section class="instruction-card page-copy center"><h2>Short break</h2>
                   <p>You are halfway through. Take a short break if you like, then continue.</p></section>`,
        choices: ["Continue"],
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
    preamble: `<h2>Almost done</h2>`,
    html: `
      <p>Is there anything you would like to tell us about this session? (optional)</p>
      <textarea name="comments" rows="4" class="comment-box"></textarea>`,
    button_label: "Continue",
    data: { phase: "feedback" },
    on_finish: data => { data.comments = data.response.comments; delete data.response; }
  });

  // ---------- 10. Submit ----------
  timeline.push({
    type: jsPsychHtmlButtonResponse,
    stimulus: `
      <section class="instruction-card page-copy">
        <h2>Submit your responses</h2>
        <p>Your participant code is <span class="code">${SUBJECT_ID}</span>.
           If you later wish to withdraw your data, send this code to ${CONTACT_EMAIL}.</p>
        <p>Click <b>Submit</b> to save your responses.</p>
      </section>`,
    choices: ["Submit"],
    data: { phase: "submit" }
  });

  jsPsych.run(timeline);
}
