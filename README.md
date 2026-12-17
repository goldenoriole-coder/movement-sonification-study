# Movement and sound – rating study (jsPsych 8.4 + DataPipe)

## Design
- **24 clips** = 4 videos (flexion/extension × 1 s/3 s) × 3 sonification profiles (FrDISP_AMPcost, FrV_AMPcost, FrV_AMPdisp)
  × sound of the **same** movement (`MATCH_…`) or of the **opposite** movement (`MISMATCH_…`).
- Each clip is rated **twice**: 2 blocks of 24, each block in random order (the same clip never appears twice in a row).
- Question: *"How much does the sound seem to be produced by the movement?"*, 1 (Not at all) – 7 (Completely).
- **3 attention trials** (one in each third of the session): a normal clip, but the question says "select 2 / 6 / 4".
- The participant must watch each clip to the end once before rating, and may replay it.

## Participant flow
Language choice (Italiano / English) → welcome → consent (placeholder) → "Have you already taken part?" → demographics → sound check →
instructions → (wait until the videos are loaded) → 24 trials → break → 24 trials (+ 3 attention trials) →
optional comments → Submit (saves to OSF via DataPipe) → thank-you page with the participant code.

## Languages
The first screen asks the participant to choose Italian or English; everything after that, including the saving
and thank-you messages, is shown in that language. All participant texts are in the `TEXT` dictionary at the top
of `experiment.js` (`en` and `it`), so wording can be changed there. The chosen language is saved in the
`language` column (`it`/`en`). Demographic answers are always saved in English (e.g. `female`), whatever the language.

## Phones and tablets
The layout adapts to phones (checked at 360×740 and 390×844 px, upright and sideways): every trial screen fits
without scrolling. Participants are asked on the first page to hold the phone upright and use Wi-Fi (the clips are
about 70 MB), and on the sound-check page to turn off silent mode. Please also try it on a real iPhone (Safari) and
an Android phone before launching.

## Anonymity
No name or identifying data are collected. Each session gets a random 10-character code (e.g. `k3x9q2mf7a`),
used as the file name in OSF and shown to the participant at the end, so they can ask to withdraw their data.

## Test mode (one link for everybody)
On the welcome page, click the blue **"Research team"** / **"Gruppo di ricerca"** link and enter the team code (`manibus`, set in `TEAM_CODE`).
The page reloads in test mode: an orange "TEST MODE" label appears, the "already taken part?" question and the
"already completed on this device" block are skipped, and the data are saved as `TEST_<code>.csv` with `test_run = true`.
Everything else (all 51 trials, attention checks) is exactly as for participants.
Test mode lasts until the browser tab is closed (or "exit test mode" is clicked).

## Repeat participation
- Participants who answer "Yes, I have already taken part" are thanked and the study ends; a small file with
  only that answer is saved (`already_participated = true`).
- After a successful submission the browser remembers it, and the study cannot be restarted on that browser
  (not in test mode). This does not stop someone using another device; the consistency between the two blocks
  and the attention trials help to spot careless data.

## If saving fails
The last page tells the participant there was a problem and offers their data as a file to download and email.

## Settings (top of experiment.js)
`DATAPIPE_ID`, `TEAM_CODE`, `CONTACT_EMAIL` (**fill in before going online**), `BLOCKS`, `ATTENTION_TARGETS`,
`INCLUDE_DEMOGRAPHICS`. The rating question, the scale labels and the consent text (**replace the placeholder in
both languages**) are in the `TEXT` dictionary.

## Data (one CSV per participant in OSF)
| `phase` | content |
|---|---|
| `screening` | `already_participated` |
| `demographics` | `age`, `sex`, `handedness`, `musical_training_years`, `hearing_problems` |
| `rating` | one row per rating trial (48) |
| `attention` | `attention_target`, `attention_passed` (3) |
| `feedback` | `comments` |

Rating/attention columns: `trial_number`, `block` (1/2), `clip_id`, `video_movement`, `duration`, `sound_movement`,
`profile`, `congruent` (true = MATCH), `rating` (1–7), `rating_rt_ms` (from the end of the first viewing to the last
click on the scale), `trial_duration_ms`, `n_play_clicks`, `n_full_views`.
Every row also has `subject_id`, `test_run`, `language`, `start_time`, `user_agent`.

## Stimuli
`stimuli/clips/` – the 24 clips (12 matched = colleagues' files, renamed only; 12 mismatched).
`stimuli/optional/` – the FLEX 3s FrDISP clip with the same video stream as the other FLEX 3s clips. To use it,
replace `stimuli/clips/MATCH_video-FLEX_3s_sound-FLEX_3s_FrDISP_AMPcost.mp4` with it (same file name).

## Uploading to GitHub
Replace the repository contents with this folder. The clips are 2–4.5 MB each (72 MB in total), within GitHub's limits.
After uploading, reload with Ctrl+Shift+R (or raise the `?v=4` numbers in index.html) so browsers fetch the new version.
