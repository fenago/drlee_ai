type W = Window & { track?: (name: string, props?: object) => void; trackQ?: [string, object?][] };

/** Records something a visitor did. If measuring is off for them, it goes nowhere. See public/track.js. */
export function track(name: string, props?: object) {
  const w = window as W;
  if (w.track) w.track(name, props);
  else if ((w.trackQ ??= []).length < 40) w.trackQ.push([name, props]);
}
