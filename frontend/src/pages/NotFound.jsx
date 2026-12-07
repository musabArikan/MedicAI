import { Link } from "react-router-dom";
import { ArrowLeft, Compass, Sparkles } from "lucide-react";
import { useAssistant } from "../context/AssistantContext";

const NotFound = () => {
  const { openAssistant } = useAssistant();

  return (
    <div className="min-h-[65vh] flex items-center justify-center py-14">
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-8 sm:p-10 text-center shadow-sm space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
          <Compass className="w-7 h-7" />
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
            Error 404
          </p>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
            Page Not Found
          </h1>
          <p className="text-sm text-slate-500 mt-2">
            The page you requested doesn&apos;t exist or may have moved.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <Link
            to="/"
            className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back Home</span>
          </Link>
          <button
            type="button"
            onClick={() => openAssistant()}
            className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>AI Triage</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
