// The Keeper's Last Light — every spoken line. One job: the words. Bram the
// retired sailor remembers what you have already done, so his lines change
// with the run; Mara's lines carry the puzzle hints. Nothing here touches the
// canvas or the mouse.
import { say } from './state.js';

// Bram's talk: he greets you differently depending on what you have done.
// talks counts the conversation, so a second visit is never a repeat.
export function talkToBram(state) {
  const f = state.flags;
  const b = state.bram;
  b.talks += 1;
  const seenKey = f.hasKey;
  const seenOil = f.oilFilled;

  if (state.won) {
    say(state, 'Bram', 'There she burns! The Evening Star will see us from ten miles out. Your father would be proud, Mara.');
    say(state, 'Mara', 'He kept this light for thirty years. Tonight, it is mine.');
    return;
  }
  if (f.lampLit) {
    say(state, 'Bram', 'Look at her go. Now get below and mind the wick — a lamp lit is a lamp to tend.');
    return;
  }
  if (f.lampOiled) {
    say(state, 'Mara', 'The reservoir is full. One spark and the whole coast will see us.');
    say(state, 'Bram', 'Then strike your match, girl. The storm will not wait for ceremony.');
    return;
  }
  if (f.doorUnlocked) {
    say(state, 'Bram', 'You are up the stairs already? Good. The lamp drinks oil like a thirsty sailor — fill her before you strike a light.');
    return;
  }
  if (b.talks === 1) {
    say(state, 'Bram', 'Mara! The great lamp is dark and the Evening Star makes the rocks at nine bells. Your father would have had her burning by dusk.');
    say(state, 'Mara', 'Father is gone, Bram. Tonight the light is mine to keep.');
    say(state, 'Bram', 'Then listen: the lantern-room key hangs in your father\'s coat by the door. The oil drum stands by the hearth. And mind the chart — it tells you how little time you have.');
    state.flags.talkedBram = true;
    return;
  }
  // Later talks: Bram notices what changed since he last saw you.
  if (seenKey && !b.lastSawKey) {
    say(state, 'Bram', 'You found your father\'s key. He kept it in that coat through three storms — said a key should live where the hand remembers it.');
    b.lastSawKey = true;
  } else if (seenOil && !b.lastSawOil) {
    say(state, 'Bram', 'That can smells full. Good — a dry lamp is just a very tall candle holder.');
    b.lastSawOil = true;
  } else if (!f.hasKey) {
    say(state, 'Bram', 'The key, Mara. Your father\'s coat, by the door. It has hung there since the day he stopped climbing.');
  } else if (!f.oilFilled) {
    say(state, 'Bram', 'Key in hand, then. Now the drum by the hearth — fill the can before you climb, or you will climb twice.');
  } else {
    say(state, 'Bram', 'Key and oil both. Up the stairs, girl — the sea is already turning grey.');
  }
  if (!state.flags.bramWarned && b.talks >= 2) {
    say(state, 'Bram', 'One more thing: I counted the bells myself. The Evening Star rounds the point at nine. Do not dawdle over the chart.');
    state.flags.bramWarned = true;
  }
}

export function readChart(state) {
  state.flags.readChart = true;
  say(state, 'Mara', '"Evening Star — mail ship, due nine bells. Rocks at Gull Point, tide rising."');
  say(state, 'Mara', 'Nine bells. If the lamp is dark when she rounds the point, she will not see the rocks until she is on them.');
}

export function examineFireplace(state) {
  say(state, 'Mara', 'The hearth fire is the only warm thing in the house tonight. Father always said a keeper tends two fires: one below, one above.');
}

export function examineWindow(state) {
  say(state, 'Mara', 'Rain on the glass, and the sea already grey. Somewhere out there the Evening Star is running before the storm.');
}

export function introLines(state) {
  say(state, 'Mara', 'Gull Rock Lighthouse, dusk. Father is gone, the great lamp is dark, and the mail ship Evening Star rounds the point at nine bells.');
  say(state, 'Mara', 'Tonight the light is mine to keep. Click around the cottage — talk to Bram, and find what the lamp needs.');
}
