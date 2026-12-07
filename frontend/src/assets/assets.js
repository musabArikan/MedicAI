import appointment_img from "./appointment_img.png";
import contact_image from "./contact_image.png";
import about_image from "./about_image.png";
import logo from "./logo.png";
import assistant_icon from "./assistant_icon.png";
import verified_icon from "./verified_icon.svg";
import info_icon from "./info_icon.svg";
import upload_icon from "./upload_icon.png";
import Dermatologist from "./Dermatologist.svg";
import Gastroenterologist from "./Gastroenterologist.svg";
import General_physician from "./General_physician.svg";
import Gynecologist from "./Gynecologist.svg";
import Neurologist from "./Neurologist.svg";
import Pediatricians from "./Pediatricians.svg";

export const assets = {
  appointment_img,
  logo,
  assistant_icon,
  verified_icon,
  info_icon,
  contact_image,
  about_image,
  upload_icon,
};

export const specialityData = [
  {
    speciality: "General physician",
    label: "General Physician",
    image: General_physician,
  },
  {
    speciality: "Gynecologist",
    label: "Gynecologist",
    image: Gynecologist,
  },
  {
    speciality: "Dermatologist",
    label: "Dermatologist",
    image: Dermatologist,
  },
  {
    speciality: "Pediatricians",
    label: "Pediatricians",
    image: Pediatricians,
  },
  {
    speciality: "Neurologist",
    label: "Neurologist",
    image: Neurologist,
  },
  {
    speciality: "Gastroenterologist",
    label: "Gastroenterologist",
    image: Gastroenterologist,
  },
];
