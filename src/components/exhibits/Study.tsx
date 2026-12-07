import { useId, type ReactNode } from 'react';
import './study.css';

export function Study({ title, kind = 'Research exhibit', children }: { title: string; kind?: string; children: ReactNode }) {
  return <section className="study" aria-label={title}>
    <p className="study-kind">{kind}</p>
    <h2>{title}</h2>
    {children}
  </section>;
}

export function Choice({ label, value, options, onChange }: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  const id = useId();
  return <label className="study-choice"><span id={id}>{label}</span>
    <select aria-labelledby={id} value={value} onChange={event => onChange(event.target.value)}>
      {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
  </label>;
}

export function valueOptions(values: string[]) {
  return values.map(value => ({ value, label: value }));
}

export function StudyTable({ title, header, rows }: { title: string; header: string[]; rows: ReactNode[][] }) {
  return <div className="study-table" tabIndex={0} role="region" aria-label={title}>
    <table><caption className="sr-only">{title}</caption>
      <thead><tr>{header.map(cell => <th scope="col" key={cell}>{cell}</th>)}</tr></thead>
      <tbody>{rows.map(([first, ...rest], index) => <tr key={index}><th scope="row">{first}</th>
        {rest.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}
      </tr>)}</tbody>
    </table>
  </div>;
}

export function Reading({ label, children }: { label: string; children: ReactNode }) {
  return <div><dt>{label}</dt><dd>{children}</dd></div>;
}
