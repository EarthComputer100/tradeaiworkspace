export const entries = [
  {
    id:"ema-cross", name:"EMA crossover", category:"Trend following",
    rule:"Go long when the 12-bar EMA crosses above the 26-bar EMA. Go short on the reverse cross.",
    caution:"Repeated crossings in a sideways market can lead to frequent losses.",
    lines:["M0 84Q50 80 85 86T160 73T235 53T320 37T400 25","M0 56Q68 63 125 70T210 68T290 58T400 34"],
  },
  {
    id:"rsi-return", name:"RSI return", category:"Mean reversion",
    rule:"Go long when 14-bar RSI crosses back above 30. Go short when it crosses back below 70.",
    caution:"A return from an extreme reading does not guarantee a reversal.",
    lines:["M0 44L24 25L43 32L61 18L85 53L103 42L128 65L143 90L163 79L187 87L215 53L230 65L250 40L274 50L303 23L319 39L338 30L355 59L382 48L400 52","M0 31H400M0 77H400"],
  },
  {
    id:"range-break", name:"Range breakout", category:"Breakout",
    rule:"Go long on a close above the prior 20 bars’ highest high. Go short below their lowest low.",
    caution:"A brief move outside a range can reverse before the next bar opens.",
    lines:["M0 78L32 54L59 71L82 48L103 65L125 58L145 70L177 52L192 67L225 49L248 61L270 42L296 18L315 28L336 10L360 24L400 17","M0 45H296V17H400M0 83H296V72H400"],
  },
] as const;
export type Example = typeof entries[number];
export type Format = "mq5" | "pine";
export const formats: Format[] = ["mq5","pine"];
export const fileName = (entry: Example, format: Format) => entry.id + "." + format;
