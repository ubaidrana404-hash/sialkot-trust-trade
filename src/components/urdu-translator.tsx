import { useEffect, useRef, useState } from "react";
import { Copy, Mic, MicOff, Volume2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type RecognitionResultEvent = {
  resultIndex: number;
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
};

type RecognitionErrorEvent = { error: string };

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: RecognitionResultEvent) => void) | null;
  onerror: ((event: RecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

const demoUrdu = "بھائی، 280 جی ایس ایم کا کپڑا رکھیں، سلائی مضبوط ہو اور ہر بیچ کی پیمائش بھیج دیں۔";
const demoEnglish = "Please use 280 GSM fabric, reinforce the stitching, and share the measurements for every batch.";
const knownTranslations: Record<string, string> = {
  [demoUrdu]: demoEnglish,
  "کپڑے کی کوالٹی اور سلائی چیک کر کے آج ہی رپورٹ بھیجیں۔": "Please check the fabric quality and stitching, then send the report today.",
  "آرڈر کے پانچ سو پیس کل سے تیار کرنا شروع کریں۔": "Please begin production of the 500-piece order tomorrow.",
};

export function UrduTranslator() {
  const [urdu, setUrdu] = useState("");
  const [english, setEnglish] = useState("");
  const [draft, setDraft] = useState("");
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => () => recognitionRef.current?.stop(), []);

  const startRecognition = () => {
    const speechWindow = window as Window & {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    const SpeechRecognition = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error("Speech recognition is not supported in this browser.");
      return;
    }

    recognitionRef.current?.stop();
    const recognition = new SpeechRecognition();
    recognition.lang = "ur-PK";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .slice(event.resultIndex)
        .map((result) => result[0]?.transcript ?? "")
        .join(" ")
        .trim();
      setUrdu(transcript);
      const translation = knownTranslations[transcript];
      setEnglish(translation ?? "");
      toast.info(translation ? "Urdu captured and translated." : "Urdu captured. Review it and enter an English translation.");
    };
    recognition.onerror = ({ error }) => {
      setListening(false);
      toast.error(`Speech recognition failed: ${error}`);
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;

    try {
      recognition.start();
      setListening(true);
    } catch (error) {
      setListening(false);
      toast.error(error instanceof Error ? error.message : "Could not start speech recognition.");
    }
  };

  const copyTranslation = async () => {
    if (!english.trim()) {
      toast.error("Add an English translation before copying.");
      return;
    }
    try {
      await navigator.clipboard.writeText(english.trim());
      setDraft(english.trim());
      toast.success("Translation copied and inserted into the message draft");
    } catch {
      toast.error("Clipboard access is unavailable in this browser.");
    }
  };

  return (
    <section id="urdu-translator" className="scroll-mt-24 rounded-xl border border-orange-200 bg-orange-50/70 p-4 shadow-sm dark:border-orange-950 dark:bg-orange-950/20 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 text-sm font-extrabold text-slate-950 dark:text-white"><Volume2 className="size-4 text-[#FF6A00]" />Speak Urdu → English <span className="font-urdu text-base" dir="rtl">اردو بولیں</span></p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">Speak in Urdu (Pakistan) or load a Sialkot factory-floor demo.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" variant="outline" onClick={startRecognition} disabled={listening}>
            <Mic className="mr-1 size-4" />{listening ? "Listening…" : "Speak Urdu"}
          </Button>
          {listening && <Button type="button" size="sm" variant="outline" onClick={() => recognitionRef.current?.stop()}><MicOff className="mr-1 size-4" />Stop</Button>}
          <Button type="button" size="sm" className="bg-[#FF6A00] text-white hover:bg-orange-500" onClick={() => {
            setUrdu(demoUrdu);
            setEnglish(demoEnglish);
            setDraft("");
            if ("speechSynthesis" in window) {
              window.speechSynthesis.cancel();
              const utterance = new SpeechSynthesisUtterance(demoUrdu);
              utterance.lang = "ur-PK";
              window.speechSynthesis.speak(utterance);
            }
          }}>
            <Volume2 className="mr-1 size-4" />Demo Urdu Voice
          </Button>
        </div>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Urdu speech / transcript
          <Textarea dir="rtl" lang="ur-PK" value={urdu} onChange={(event) => setUrdu(event.target.value)} placeholder="آپ کی اردو گفتگو یہاں آئے گی" className="mt-1 min-h-20 bg-white font-urdu text-base leading-loose dark:bg-slate-950" />
        </label>
        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Professional English translation
          <Textarea lang="en" value={english} onChange={(event) => setEnglish(event.target.value)} placeholder="English translation appears here; review or edit it before sharing." className="mt-1 min-h-20 bg-white dark:bg-slate-950" />
        </label>
      </div>
      <div className="mt-3 flex justify-end">
        <Button type="button" size="sm" variant="outline" onClick={() => void copyTranslation()}><Copy className="mr-1 size-4" />Copy / Insert</Button>
      </div>
      {draft && <label className="mt-3 block text-xs font-semibold text-slate-600 dark:text-slate-300">Inserted message draft
        <Textarea value={draft} onChange={(event) => setDraft(event.target.value)} className="mt-1 min-h-16 bg-white dark:bg-slate-950" />
      </label>}
    </section>
  );
}
