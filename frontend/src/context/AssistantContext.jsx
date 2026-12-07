import { createContext, useCallback, useContext, useState } from "react";

const AssistantContext = createContext();

export const AssistantProvider = ({ children }) => {
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [pendingQuery, setPendingQuery] = useState("");

  const openAssistant = useCallback((initialQuery = "") => {
    if (typeof initialQuery === "string" && initialQuery.trim()) {
      setPendingQuery(initialQuery.trim());
    }
    setAssistantOpen(true);
  }, []);

  const closeAssistant = useCallback(() => {
    setAssistantOpen(false);
  }, []);

  const clearPendingQuery = useCallback(() => {
    setPendingQuery("");
  }, []);

  return (
    <AssistantContext.Provider
      value={{
        assistantOpen,
        setAssistantOpen,
        pendingQuery,
        openAssistant,
        closeAssistant,
        clearPendingQuery,
      }}
    >
      {children}
    </AssistantContext.Provider>
  );
};

export const useAssistant = () => useContext(AssistantContext);
