# Desperation bleeding sound

`desperation-bleed.ogg` is Kenney's `knife_slice.ogg` from RPG Audio,
used here for Tarnished Sword slicing an enemy during Desperation (not Berserk).
This is an added site sound, not an official Battle Bricks recording.

Source mirror: https://github.com/Boyquotes/kenney-rpg-audio-for-godot/blob/main/addons/kenney%20rpg%20audio/knife_slice.ogg
License: CC0 1.0 Universal; full license in `KENNEY-CC0.txt`.
Original bytes are unmodified. Playback is user-initiated with native volume controls.

`desperation-screams-wet.mp3` replaces the rejected procedural wave/noise
layer with two downloaded CC0 effects mixed under the existing scream:

- `wet-gore-source.ogg`: Paul Wortmann, Fresh Meat, `fresh_meat_008_clean.ogg`.
  https://opengameart.org/content/fresh-meat
  Mirror: https://github.com/zuujis-cc0/opengameart-sound-effect/tree/main/fresh-meat
- `bubbles-source.flac`: Tsorthan Grove, 5 Game SFX, `bubbles.flac`.
  https://opengameart.org/content/5-game-sfx
  Mirror: https://github.com/zuujis-cc0/opengameart-sound-effect/tree/main/5-game-sfx

Both downloaded from the CC0 mirror; license in `WET-SFX-CC0.txt`.
Fresh Meat's included credits are preserved in `FRESH-MEAT-CREDITS.txt`.
The wet/gurgling layers are filtered and repeated only to fill the scream
track, at gains 0.45 and 0.22 respectively. The scream remains 1.25x with
its slightly lower pitch. The mix is peak-limited; playback gain unchanged.
These are site-added sound-design effects, not official Battle Bricks audio.

## Slicing / chain-breaking shared cue

`desperation-slice-leak.wav` mixes the original Kenney knife slice (credit and
CC0 license retained above) with the user-supplied repository audio
`leaking-blood-from-the-intestines.mp3`, retrieved from origin/main.
The slice is 5 semitones lower, net 0.6x speed, boosted by 3.5 before mixing.
Leak layer gain is 0.65. Both start together; mix lasts to the longer input and
is peak-limited at 0.95. Output is 44.1kHz stereo PCM16 WAV.
The same cue is described for an enemy slice and the Desperation chain break.
The separate scream playback is unchanged.
