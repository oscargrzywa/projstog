"use client";

/** Mała działająca rezerwacja: tak wygląda aplikacja pod jeden proces. */

import { useId, useState } from "react";

import type { Demo } from "@/content/demos";

export function BookingDemo({ demo }: { demo: Extract<Demo, { kind: "booking" }> }) {
  const id = useId();
  const [day, setDay] = useState("");
  const [hour, setHour] = useState("");
  const rows = [
    { label: demo.dayLabel, options: demo.days, value: day, set: setDay },
    { label: demo.hourLabel, options: demo.hours, value: hour, set: setHour },
  ];

  return (
    <div className="booking">
      {rows.map((row, i) => (
        <fieldset key={row.label}>
          <legend>{row.label}</legend>
          {row.options.map((option) => (
            <label key={option}>
              <input
                type="radio"
                name={`${id}-${i}`}
                value={option}
                checked={row.value === option}
                onChange={() => row.set(option)}
              />
              <span className="glass-chip">{option}</span>
            </label>
          ))}
        </fieldset>
      ))}
      <p role="status" className="glass-chip" data-done={(day && hour) || undefined}>
        {day && hour ? `${demo.done} ${day.toLowerCase()}, ${hour}` : demo.empty}
      </p>
    </div>
  );
}
