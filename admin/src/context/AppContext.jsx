import { createContext, useEffect, useState } from "react";
import { subscribeServerWaking } from "../api/client";

export const AppContext = createContext();

const MONTHS = [
  "",
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const AppContextProvider = ({ children }) => {
  const currency = "$";
  const [serverWaking, setServerWaking] = useState(false);

  useEffect(() => {
    return subscribeServerWaking(setServerWaking);
  }, []);

  const calculateAge = (dob) => {
    if (!dob || dob === "Not Selected") return "—";
    const birthDate = new Date(dob);
    if (Number.isNaN(birthDate.getTime())) return "—";

    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age -= 1;
    }

    if (age < 0 || age > 130) return "—";
    return age;
  };

  const slotDateFormat = (slotDate) => {
    if (!slotDate || typeof slotDate !== "string") return "—";
    const dateArray = slotDate.split("_");
    if (dateArray.length !== 3) return slotDate;
    return `${dateArray[0]} ${MONTHS[Number(dateArray[1])] || dateArray[1]} ${dateArray[2]}`;
  };

  const isPaid = (item) =>
    item?.payment === true || item?.payment === "true";

  const value = {
    calculateAge,
    slotDateFormat,
    currency,
    isPaid,
    serverWaking,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export default AppContextProvider;
