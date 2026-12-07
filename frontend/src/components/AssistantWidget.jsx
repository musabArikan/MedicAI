import { useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Info,
  Loader2,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { useAssistant } from "../context/AssistantContext";
import { AppContext } from "../context/AppContext";
import apiClient, { getApiErrorMessage } from "../api/client";
import { assets } from "../assets/assets";
import Modal from "./Modal";

const MAX_CHARS = 600;

const QUICK_SYMPTOMS = [
  "Başım ağrıyor ve ateşim var",
  "Cildimde sivilce ve kızarıklık",
  "Persistent migraine & dizziness",
  "Child has cough and fever",
];

const URGENCY_STYLES = {
  low: {
    labelTr: "Düşük Aciliyet",
    labelEn: "Low Urgency",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
  },
  moderate: {
    labelTr: "Orta Öncelik",
    labelEn: "Moderate Priority",
    badge: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
  },
  urgent: {
    labelTr: "Acil Değerlendirme",
    labelEn: "Urgent Attention",
    badge: "bg-rose-50 text-rose-700 border-rose-200",
    dot: "bg-rose-500",
  },
};

const AssistantWidget = () => {
  const { currencySymbol } = useContext(AppContext);
  const {
    assistantOpen,
    pendingQuery,
    openAssistant,
    closeAssistant,
    clearPendingQuery,
  } = useAssistant();
  const navigate = useNavigate();

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const runDiagnosis = useCallback(async (queryText) => {
    const cleaned = String(queryText || "").trim();
    if (!cleaned) return;

    setLoading(true);
    setErrorMsg("");
    setResult(null);

    try {
      const { data } = await apiClient.post("/api/ai/diagnose", {
        content: cleaned,
      });

      if (data.success) {
        setResult(data);
      } else {
        setErrorMsg(
          data.message || "Unable to analyze symptoms right now. Please retry."
        );
      }
    } catch (error) {
      setErrorMsg(
        getApiErrorMessage(
          error,
          "AI triage service is temporarily unavailable. Please try again."
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Automatically trigger triage when opened from Hero input or symptom chip
  useEffect(() => {
    if (assistantOpen && pendingQuery) {
      setInput(pendingQuery);
      runDiagnosis(pendingQuery);
      clearPendingQuery();
    }
  }, [assistantOpen, pendingQuery, runDiagnosis, clearPendingQuery]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!loading && input.trim()) {
      runDiagnosis(input);
    }
  };

  const handleReset = () => {
    setInput("");
    setResult(null);
    setErrorMsg("");
  };

  const handleGoToDoctor = (docId) => {
    closeAssistant();
    navigate(`/appointment/${docId}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleViewAllSpecialty = (specialty) => {
    if (!specialty) return;
    closeAssistant();
    navigate(`/doctors/${encodeURIComponent(specialty)}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const urgencyMeta =
    URGENCY_STYLES[result?.urgencyLevel] || URGENCY_STYLES.low;
  const isTurkish = result?.language === "tr";

  return (
    <>
      {/* Floating AI Assistant Trigger */}
      {!assistantOpen && (
        <button
          type="button"
          onClick={() => openAssistant()}
          aria-label="Open Medic AI Triage Assistant"
          className="fixed bottom-6 right-5 sm:right-7 z-40 group flex items-center gap-2.5 pl-2.5 pr-4 py-2 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-xl animate-pulse-assistant transition-all cursor-pointer"
        >
          <img
            src={assets.assistant_icon}
            alt="Medic AI Assistant"
            className="w-10 h-10 rounded-full bg-white p-0.5 object-contain shrink-0"
          />
          <div className="text-left leading-tight">
            <span className="flex items-center gap-1 text-[11px] font-medium text-indigo-100">
              <Sparkles className="w-3 h-3" />
              AI Triage
            </span>
            <span className="text-sm font-bold tracking-tight">Ask Medic AI</span>
          </div>
        </button>
      )}

      {/* Slide-over Native Dialog Drawer */}
      <Modal
        open={assistantOpen}
        onClose={closeAssistant}
        variant="drawer"
        title="Medic AI Clinical Triage"
        subtitle="Describe symptoms in English or Turkish for instant specialist routing"
      >
        <div className="flex flex-col gap-5 pb-4">
          {/* Symptom Form (always accessible so user can ask again without closing) */}
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="ai-symptom-input"
                  className="text-xs font-semibold uppercase tracking-wider text-slate-500"
                >
                  Your Symptoms / Şikayetiniz
                </label>
                <span
                  className={`text-xs ${
                    input.length > MAX_CHARS
                      ? "text-rose-600 font-semibold"
                      : "text-slate-400"
                  }`}
                >
                  {input.length}/{MAX_CHARS}
                </span>
              </div>
              <textarea
                id="ai-symptom-input"
                rows={3}
                maxLength={MAX_CHARS}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
                placeholder="e.g., Başım ağrıyor ve ateşim var / I have a rash on my arm..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 resize-none transition"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold shadow-sm transition cursor-pointer disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Analyzing Symptoms...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>{result ? "Analyze Again" : "Analyze Symptoms"}</span>
                  </>
                )}
              </button>

              {(result || errorMsg || input) && !loading && (
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Clear and ask another question"
                  className="inline-flex items-center gap-1.5 py-2.5 px-3.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-sm font-medium transition cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </form>

          {/* Quick Symptom Chips */}
          {!result && !loading && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-500">
                Try an example / Örnek şikayet seçin:
              </p>
              <div className="flex flex-wrap gap-2">
                {QUICK_SYMPTOMS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => {
                      setInput(chip);
                      runDiagnosis(chip);
                    }}
                    className="text-xs px-3 py-1.5 rounded-full bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200/80 hover:border-indigo-200 transition cursor-pointer text-left"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-6 flex flex-col items-center text-center gap-3 animate-fade-in">
              <div className="relative flex items-center justify-center">
                <img
                  src={assets.assistant_icon}
                  alt="Analyzing"
                  className="w-12 h-12 rounded-full bg-white p-1 shadow-sm"
                />
                <span className="absolute -inset-1.5 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
              </div>
              <div>
                <p className="text-sm font-semibold text-indigo-900">
                  Evaluating your symptoms...
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Checking available clinic specialties and matching doctors
                </p>
              </div>
            </div>
          )}

          {/* Error State */}
          {errorMsg && !loading && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 flex items-start gap-3 text-sm text-rose-800 animate-fade-in">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-2">
                <p className="font-medium">{errorMsg}</p>
                <button
                  type="button"
                  onClick={() => runDiagnosis(input)}
                  className="text-xs font-semibold text-rose-700 underline hover:text-rose-900 cursor-pointer"
                >
                  Try again
                </button>
              </div>
            </div>
          )}

          {/* Structured Triage Result */}
          {result && !loading && (
            <div className="space-y-4 animate-fade-in">
              {/* Red-Flag / Urgent Emergency Banner */}
              {(result.urgencyLevel === "urgent" || result.redFlagWarning) && (
                <div className="rounded-2xl border-2 border-rose-300 bg-rose-50 p-4 shadow-sm">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-xl bg-rose-600 text-white shrink-0">
                      <ShieldAlert className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-rose-900">
                        {isTurkish
                          ? "Acil Durum Uyarısı — 112"
                          : "Emergency Warning — Call Emergency Services"}
                      </p>
                      <p className="text-xs text-rose-800 mt-1 leading-relaxed">
                        {result.redFlagWarning ||
                          (isTurkish
                            ? "Belirtileriniz acil tıbbi müdahale gerektirebilir. Lütfen vakit kaybetmeden 112'yi arayın veya en yakın acil servise başvurun."
                            : "Your symptoms may require urgent medical evaluation. Please call 911 or go to the nearest emergency room immediately.")}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Non-Medical Query Polite Guidance */}
              {!result.isMedicalQuery ? (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 flex items-start gap-3">
                  <Info className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {result.summary}
                  </p>
                </div>
              ) : (
                <>
                  {/* Triage Summary Card */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${urgencyMeta.badge}`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${urgencyMeta.dot}`}
                        />
                        {isTurkish ? urgencyMeta.labelTr : urgencyMeta.labelEn}
                      </span>

                      {result.specialtyDisplayName && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                          <Stethoscope className="w-3.5 h-3.5" />
                          {result.specialtyDisplayName}
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-slate-700 leading-relaxed">
                      {result.summary}
                    </p>

                    {/* Preparation Tips */}
                    {Array.isArray(result.preparationTips) &&
                      result.preparationTips.length > 0 && (
                        <div className="pt-3 border-t border-slate-100">
                          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                            <ClipboardList className="w-3.5 h-3.5 text-teal-600" />
                            {isTurkish
                              ? "Randevu Öncesi Hazırlık İpuçları"
                              : "Before Your Appointment"}
                          </p>
                          <ul className="space-y-1.5">
                            {result.preparationTips.map((tip, idx) => (
                              <li
                                key={idx}
                                className="flex items-start gap-2 text-xs text-slate-600"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
                                <span>{tip}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                  </div>

                  {/* Inline Recommended Doctors from MongoDB */}
                  {Array.isArray(result.recommendedDoctors) &&
                    result.recommendedDoctors.length > 0 && (
                      <div className="space-y-2.5">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          {isTurkish
                            ? "Önerilen Uzman Doktorlar"
                            : "Recommended Specialists"}
                        </p>
                        <div className="space-y-2.5">
                          {result.recommendedDoctors.map((doc) => (
                            <div
                              key={doc._id}
                              className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-indigo-200 transition flex items-center gap-3"
                            >
                              <img
                                src={doc.image}
                                alt={doc.name}
                                className="w-14 h-14 rounded-xl object-cover bg-indigo-50 shrink-0 border border-slate-200/80"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <p className="text-sm font-bold text-slate-900 truncate">
                                    {doc.name}
                                  </p>
                                </div>
                                <p className="text-xs text-slate-500 truncate">
                                  {doc.speciality} • {doc.experience}
                                </p>
                                <div className="flex items-center gap-2 mt-1">
                                  <span
                                    className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                                      doc.available
                                        ? "text-emerald-600"
                                        : "text-slate-400"
                                    }`}
                                  >
                                    <span
                                      className={`w-1.5 h-1.5 rounded-full ${
                                        doc.available
                                          ? "bg-emerald-500"
                                          : "bg-slate-400"
                                      }`}
                                    />
                                    {doc.available
                                      ? isTurkish
                                        ? "Müsait"
                                        : "Available"
                                      : isTurkish
                                        ? "Müsait Değil"
                                        : "Unavailable"}
                                  </span>
                                  <span className="text-xs font-semibold text-slate-700">
                                    {currencySymbol}
                                    {doc.fees}
                                  </span>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleGoToDoctor(doc._id)}
                                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shrink-0 transition cursor-pointer"
                              >
                                <CalendarCheck className="w-3.5 h-3.5" />
                                <span>{isTurkish ? "Randevu" : "Book"}</span>
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  {/* View All Matching Specialty Doctors */}
                  {result.recommendedSpecialty && (
                    <button
                      type="button"
                      onClick={() =>
                        handleViewAllSpecialty(result.recommendedSpecialty)
                      }
                      className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition cursor-pointer"
                    >
                      <span>
                        {isTurkish
                          ? `Tüm ${result.specialtyDisplayName || result.recommendedSpecialty} Doktorlarını Gör`
                          : `View All ${result.specialtyDisplayName || result.recommendedSpecialty} Doctors`}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </>
              )}

              {/* Medical Disclaimer */}
              {result.disclaimer && (
                <p className="text-[11px] text-slate-400 leading-relaxed bg-slate-50 border border-slate-100 rounded-xl p-3">
                  {result.disclaimer}
                </p>
              )}
            </div>
          )}
        </div>
      </Modal>
    </>
  );
};

export default AssistantWidget;
