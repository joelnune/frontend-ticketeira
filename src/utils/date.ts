// utils/date.ts

// Converte uma data ISO (UTC) para o formato aceito pelo input datetime-local,
// já ajustando para o fuso horário local do navegador.
export function isoToDatetimeLocal(isoDate: string): string {
  const date = new Date(isoDate);
  const offsetMs = date.getTimezoneOffset() * 60000;
  const localDate = new Date(date.getTime() - offsetMs);
  return localDate.toISOString().slice(0, 16);
}

// Converte o valor do input datetime-local (horário local) de volta para ISO UTC.
export function datetimeLocalToIso(localValue: string): string {
  return new Date(localValue).toISOString();
}