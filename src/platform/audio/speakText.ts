export function stopSpeaking(): void {
  globalThis.speechSynthesis?.cancel();
}

export function speakText(text: string, enabled: boolean): boolean {
  if (!enabled || !globalThis.speechSynthesis || !globalThis.SpeechSynthesisUtterance) return false;
  stopSpeaking();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'fr-FR';
  utterance.rate = 0.9;
  globalThis.speechSynthesis.speak(utterance);
  return true;
}
