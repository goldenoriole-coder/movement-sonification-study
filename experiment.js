// Movement Sonification Study — pilot build
// Replace the placeholder stimulus filenames with your files, keeping this folder structure.

// Movement Sonification Study — pilot build

// Unique ID for this experiment session
const subject_id = Math.random().toString(36).substring(2, 12);

// Participant code entered by the participant
let participantCode = '';

const jsPsych = initJsPsych({
  display_element: document.querySelector('#experiment-root'),

  // Automatic data saving to DataPipe
  extensions: [
    {
      type: jsPsychExtensionPipe,
      params: {
        experiment_id: "w7291uYZbckx",
        filename: () => `${subject_id}.csv`,
        data_string: () => jsPsych.data.get()
          .filterCustom(row => row.sound_id !== undefined)
          .csv()
      }
    }
  ]
});

const jsPsych = initJsPsych({
  display_element: document.querySelector('#experiment-root'),

  // DataPipe configuration
  extensions: [
    {
      type: jsPsychExtensionPipe,
      params: {
        experiment_id: "w7291uYZbckx",
        filename: () => `${subject_id}.csv`,

        // Save only the two sound-response trials
        data_string: () => jsPsych.data.get()
          .filterCustom(row => row.sound_id !== undefined)
          .csv()
      }
    }
  ],

  // Keep the existing CSV download as a backup
  on_finish: () => {
    const responseRows = jsPsych.data.get()
      .filterCustom(row => row.sound_id !== undefined)
      .values();

    if (responseRows.length > 0) {
      const csv = jsPsych.data.get()
        .filterCustom(row => row.sound_id !== undefined)
        .csv();

      const blob = new Blob([csv], {
        type: 'text/csv;charset=utf-8'
      });

      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `movement-sonification-${participantCode || 'participant'}.csv`;
      link.click();
      URL.revokeObjectURL(link.href);
    }
  }
});

// Unique ID for each experiment session
const subject_id = jsPsych.randomization.randomID(10);

// Participant code entered by the participant
let participantCode = '';


// Stimulus mapping is kept in code only; labels shown to participants remain neutral.
const movementStimuli = [
  { id: 'A', label: 'Movement A', video: 'stimuli/videos/movement_A.mp4', image: 'stimuli/images/movement_A.png', direction: 'movement_A' },
  { id: 'B', label: 'Movement B', video: 'stimuli/videos/movement_B.mp4', image: 'stimuli/images/movement_B.png', direction: 'movement_B' }
];

const soundTrials = [
  { sound_id: 'sound_01', sonification_approach: 'ascending', audio: 'stimuli/audio/sound_01.wav' },
  { sound_id: 'sound_02', sonification_approach: 'descending', audio: 'stimuli/audio/sound_02.wav' }
];

const timeline = [];

// Intro page
 timeline.push({
  type: jsPsychHtmlButtonResponse,
  stimulus: `<section class="instruction-card page-copy">
    <h1>Movement and sound</h1>
    <p>In this study, you will watch two examples of hand movement and then listen to sounds.</p>
    <p>Your task is to decide which movement direction best matches each sound. You may listen to each sound more than once.</p>
    <p>Please use headphones if possible, and complete the task in a quiet environment. There are no right or wrong answers in this version of the task.</p>
    <p>Click Continue when you are ready.</p>
  </section>`,
  choices: ['Continue']
});

// Participant code entry
 timeline.push({
  type: jsPsychHtmlButtonResponse,
  stimulus: `<section class="instruction-card page-copy">
    <h2>Participant code</h2>
    <p>Enter the anonymous participant code provided by the researcher. Please do not enter your name or other identifying information.</p>
    <input id="participant-code" class="participant-input" type="text" autocomplete="off" placeholder="Participant code" aria-label="Participant code">
    <p id="code-error" class="note" aria-live="polite"></p>
  </section>`,
  choices: ['Continue'],
    on_load: () => {
    const btn = document.querySelector('.jspsych-btn');
    btn.disabled = true;
    const input = document.querySelector('#participant-code');
    input.addEventListener('input', () => {
      participantCode = input.value.trim();   // save it while the input still exists
      btn.disabled = participantCode.length === 0;
    });
  },
  on_finish: (data) => {
    data.participant_id = participantCode;
  }
});


// Familiarization: each video is shown on its own screen. Native controls allow replay.
movementStimuli.forEach((movement) => {
  timeline.push({
    type: jsPsychHtmlButtonResponse,
    stimulus: `<section class="instruction-card page-copy">
      <h2>Please watch ${movement.label}</h2>
      <p>Observe the hand movement. You may play the video again if you need to.</p>
      <video class="video-frame" controls playsinline preload="metadata" src="${movement.video}"></video>
      <p class="note">The video does not start automatically.</p>
    </section>`,
    choices: ['Continue'],
    data: { phase: 'movement_familiarization', movement_id: movement.id },
    on_load: () => {
      const video = document.querySelector('video');
      video.pause();
    }
  });
});

// Reference images shown together during listening trials.
timeline.push({
  type: jsPsychHtmlButtonResponse,
  stimulus: `<section class="instruction-card page-copy">
    <h2>Movement reference</h2>
    <p>These images represent the two movements you just watched. They will remain visible during each sound trial. Click Continue to begin.</p>
    <div class="reference-grid">
      <div class="reference-card"><h3>Movement A</h3><img src="${movementStimuli[0].image}" alt="Movement A reference image with direction arrow"></div>
      <div class="reference-card"><h3>Movement B</h3><img src="${movementStimuli[1].image}" alt="Movement B reference image with direction arrow"></div>
    </div>
  </section>`,
  choices: ['Continue']
});

// Randomize sound order. The movement images stay in the same left/right order for this first pilot.
const randomizedSounds = jsPsych.randomization.shuffle(soundTrials);
randomizedSounds.forEach((sound, index) => {
  const trialNumber = index + 1;
  let replayCount = 0;
  let hasPlayedOnce = false;
  let selectedMovement = null;
  let responseTime = null;
  let audioObject = null;

  timeline.push({
    type: jsPsychHtmlKeyboardResponse,
    stimulus: `<section class="instruction-card page-copy">
      <h2>Sound ${trialNumber} of ${randomizedSounds.length}</h2>
      <p>Listen to the sound, then choose the movement direction that best matches it.</p>
      <div class="audio-controls"><button id="play-sound" class="audio-play-button" type="button">Play sound</button>
      <p class="note">You can replay the sound as often as you like.</p></div>
      <div class="reference-grid">
        <button type="button" class="choice-card" id="choice-A" aria-pressed="false"><strong>Movement A</strong><img src="${movementStimuli[0].image}" alt="Movement A direction"></button>
        <button type="button" class="choice-card" id="choice-B" aria-pressed="false"><strong>Movement B</strong><img src="${movementStimuli[1].image}" alt="Movement B direction"></button>
      </div>
      <button id="next-trial" class="next-trial" type="button" disabled>Next</button>
      <p id="selection-message" class="note" aria-live="polite">Select one movement to continue.</p>
    </section>`,
    choices: 'NO_KEYS',
    data: {
      participant_id: participantCode,
      trial_number: trialNumber,
      sound_id: sound.sound_id,
      sonification_approach: sound.sonification_approach
    },
    on_load: () => {
      const playButton = document.querySelector('#play-sound');
      const nextButton = document.querySelector('#next-trial');
      const message = document.querySelector('#selection-message');
      audioObject = new Audio(sound.audio);
      audioObject.preload = 'auto';
      playButton.addEventListener('click', async () => {
        if (hasPlayedOnce) replayCount += 1; // count only additional plays
        hasPlayedOnce = true;
        try {
          audioObject.currentTime = 0;
          await audioObject.play();
          playButton.textContent = 'Replay sound';
        } catch (e) {
          message.textContent = 'The sound could not be played. Please try pressing Play again.';
        }
      });

      ['A','B'].forEach(letter => {
        const choice = document.querySelector(`#choice-${letter}`);
        choice.addEventListener('click', () => {
          selectedMovement = letter;
          document.querySelectorAll('.choice-card').forEach(el => {
            el.classList.remove('selected');
            el.setAttribute('aria-pressed', 'false');
          });
          choice.classList.add('selected');
          choice.setAttribute('aria-pressed', 'true');
          nextButton.disabled = false;
          message.textContent = 'Selection recorded on this screen. You may change it before clicking Next.';
        });
      });
      nextButton.addEventListener('click', () => {
        if (!selectedMovement) return;
        responseTime = Math.round(performance.now() - jsPsych.getDisplayElement().dataset.trialStartTime);
        jsPsych.finishTrial({
          participant_id: participantCode,
          trial_number: trialNumber,
          sound_id: sound.sound_id,
          sonification_approach: sound.sonification_approach,
          response: selectedMovement,
          movement_selected: `movement_${selectedMovement}`,
          response_time_ms: responseTime,
          audio_replay_count: replayCount
        });
      });
      jsPsych.getDisplayElement().dataset.trialStartTime = String(performance.now());
    },
    on_finish: (data) => { data.participant_id = participantCode; }
  });
});


// End screen
 timeline.push({
  type: jsPsychHtmlButtonResponse,
  stimulus: `<section class="instruction-card page-copy"><h2>Thank you!</h2><p>You have completed the task. Your trial responses have been downloaded as a CSV backup file.</p><p>You may now close this window.</p></section>`,
  choices: ['Finish']
});


jsPsych.run(timeline);
