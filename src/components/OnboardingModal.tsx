import { useState, useEffect, type FormEvent } from "react";
import { X, Calendar, Clock, MapPin, User, Sparkles, Check, Compass } from "lucide-react";
import type { UserProfile } from "../types";
import LocationAutocomplete from "./LocationAutocomplete";
import { useLanguage } from "../lib/languageContext";
import { isDummyDisplayName } from "../lib/profileSanitizer";

interface OnboardingModalProps {
  initialProfile: UserProfile;
  onClose: () => void;
  onSave: (profile: UserProfile) => void;
}

const POPULAR_CITIES = [
  "New Delhi, India",
  "Varanasi, UP, India",
  "Mumbai, Maharashtra, India",
  "Bengaluru, Karnataka, India",
  "Jaipur, Rajasthan, India",
  "Kolkata, West Bengal, India",
  "Lucknow, UP, India",
  "Pune, Maharashtra, India",
  "Hyderabad, Telangana, India",
  "Ahmedabad, Gujarat, India",
];

export default function OnboardingModal({
  initialProfile,
  onClose,
  onSave,
}: OnboardingModalProps) {
  const { dict, t } = useLanguage();
  // Clean initial states — don't prefill dummy names like "Golden Fixture Native", "Astro Seeker" or "Rahul Sharma"
  const cleanName =
    initialProfile.displayName && !isDummyDisplayName(initialProfile.displayName)
      ? initialProfile.displayName
      : "";

  const cleanDate =
    initialProfile.birthDate &&
    initialProfile.birthDate !== "1998-05-15" &&
    initialProfile.birthDate !== "2000-01-01" &&
    initialProfile.birthDate !== "2005-12-21"
      ? initialProfile.birthDate
      : "";

  const cleanPlace =
    initialProfile.birthPlace &&
    initialProfile.birthPlace !== "New Delhi, India" &&
    initialProfile.birthPlace !== "Delhi, India" &&
    initialProfile.birthPlace !== "India"
      ? initialProfile.birthPlace
      : "";

  const [displayName, setDisplayName] = useState(cleanName);
  const [gender, setGender] = useState<"male" | "female" | "other">(
    (initialProfile.gender as "male" | "female" | "other") || "male"
  );
  const [birthDate, setBirthDate] = useState(cleanDate);
  const [birthTime, setBirthTime] = useState(initialProfile.birthTime || "12:00");
  const [birthTimeUnknown, setBirthTimeUnknown] = useState(
    initialProfile.birthTimeUnknown || false
  );
  const [birthPlace, setBirthPlace] = useState(cleanPlace);
  const [lat, setLat] = useState<number | undefined>(initialProfile.lat);
  const [lng, setLng] = useState<number | undefined>(initialProfile.lng);
  const [dpdpConsent, setDpdpConsent] = useState(true);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Lock background body scrolling when modal is open
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const cleanInputName = displayName.trim();
    if (!cleanInputName || isDummyDisplayName(cleanInputName)) {
      setValidationError(
        t(
          "Please enter your full name to generate your birth chart.",
          "जन्म पत्रिका बनाने के लिए कृपया अपना नाम दर्ज करें।"
        )
      );
      return;
    }

    if (!birthDate) {
      setValidationError(dict.onboarding.errorDob);
      return;
    }

    const cleanInputPlace = birthPlace.trim();
    if (!cleanInputPlace) {
      setValidationError(
        t(
          "Please enter your birth place (city, state).",
          "कृपया अपना जन्म स्थान दर्ज करें।"
        )
      );
      return;
    }

    if (!dpdpConsent) {
      setValidationError(
        t(
          "Affirmative consent under DPDP Act 2023 is required to compute your Janam Kundli.",
          "जन्म पत्रिका की गणना के लिए DPDP अधिनियम 2023 के तहत सहमति आवश्यक है।"
        )
      );
      return;
    }

    onSave({
      displayName: cleanInputName,
      gender: gender || "male",
      birthDate,
      birthTime: birthTimeUnknown ? "12:00" : birthTime,
      birthTimeUnknown,
      birthPlace: cleanInputPlace,
      lat,
      lng,
      isProfileComplete: true,
    });
    onClose();
  };

  return (
    <div
      id="profile-onboarding-modal"
      className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 transition-opacity duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-modal-title"
    >
      <div
        className="relative w-full max-w-lg max-h-[92dvh] sm:max-h-[88vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-gradient-to-b from-[#0e172a] via-[#101b33] to-[#070d19] border-t sm:border border-cyan-500/30 shadow-2xl shadow-cyan-500/20 text-slate-100 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Ambient Glows */}
        <div className="absolute -top-24 -right-24 w-52 h-52 bg-orange-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-52 h-52 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* ─── Modal Header (Fixed / Shrink-0) ─── */}
        <div className="shrink-0 px-5 sm:px-7 pt-5 pb-3.5 border-b border-slate-800/80 bg-slate-900/70 backdrop-blur-md flex items-start justify-between gap-3 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-orange-500/15 border border-orange-500/40 text-orange-400 text-[10px] font-bold tracking-wider uppercase flex items-center gap-1">
                <Sparkles size={11} className="animate-pulse" />
                <span>{dict.onboarding.badge}</span>
              </span>
              <span className="text-slate-400 text-[11px] flex items-center gap-1">
                <Compass size={11} className="text-cyan-400" /> {dict.onboarding.precisionBadge}
              </span>
            </div>
            <h2
              id="onboarding-modal-title"
              className="font-display text-xl sm:text-2xl font-bold bg-gradient-to-r from-amber-200 via-orange-100 to-amber-400 bg-clip-text text-transparent"
            >
              {dict.onboarding.modalTitle}
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5 leading-relaxed">
              {dict.onboarding.modalSubtitle}
            </p>
          </div>

          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-slate-800/60 hover:bg-slate-700/80 text-slate-400 hover:text-white transition-all flex items-center justify-center cursor-pointer border border-slate-700/50 shrink-0 focus:outline-none focus:ring-2 focus:ring-cyan-400"
            aria-label={t("Close modal", "संवाद बंद करें")}
          >
            <X size={18} />
          </button>
        </div>

        {/* ─── Scrollable Modal Body ─── */}
        <form
          id="onboarding-form"
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto overscroll-contain px-5 sm:px-7 py-4 space-y-4 text-left custom-scrollbar"
        >
          {validationError && (
            <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/50 text-red-200 text-xs flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-400 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          {/* Full Name */}
          <div>
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
              {dict.onboarding.nameLabel} <span className="text-slate-500 text-[10px] lowercase">({t("optional", "वैकल्पिक")})</span>
            </label>
            <div className="relative">
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder={dict.onboarding.namePlaceholder}
                className="w-full rounded-xl bg-slate-900/90 border border-slate-700/80 px-4 py-2.5 sm:py-3 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-none transition-all min-h-[44px]"
              />
              <User size={17} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
            </div>
          </div>

          {/* Gender */}
          <div>
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
              {dict.onboarding.genderLabel}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "male", label: `${dict.onboarding.male} ♂` },
                { id: "female", label: `${dict.onboarding.female} ♀` },
                { id: "other", label: `${dict.onboarding.other} ⚧` },
              ].map((g) => {
                const isSelected = gender === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGender(g.id as "male" | "female" | "other")}
                    className={`min-h-[44px] py-2 px-1 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? "bg-gradient-to-r from-orange-500/25 to-amber-500/25 border-orange-500 text-orange-300 shadow-sm shadow-orange-500/20"
                        : "bg-slate-900/70 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                    }`}
                  >
                    {isSelected && <Check size={13} className="text-orange-400" />}
                    <span>{g.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date & Time Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Date of Birth */}
            <div>
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                {dict.onboarding.dobLabel} <span className="text-orange-400">*</span>
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => {
                    setBirthDate(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  required
                  className="w-full rounded-xl bg-slate-900/90 border border-slate-700/80 px-4 py-2.5 sm:py-3 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-none transition-all [color-scheme:dark] min-h-[44px]"
                />
              </div>
            </div>

            {/* Time of Birth */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  {dict.onboarding.tobLabel}
                </label>
                <label className="flex items-center gap-1.5 text-[11px] text-slate-400 cursor-pointer select-none hover:text-slate-300">
                  <input
                    type="checkbox"
                    checked={birthTimeUnknown}
                    onChange={(e) => setBirthTimeUnknown(e.target.checked)}
                    className="accent-orange-500 w-3.5 h-3.5 rounded cursor-pointer"
                  />
                  <span>{t("Time Unknown", "समय ज्ञात नहीं")}</span>
                </label>
              </div>
              <div className="relative">
                <input
                  type="time"
                  value={birthTime}
                  disabled={birthTimeUnknown}
                  onChange={(e) => setBirthTime(e.target.value)}
                  className="w-full rounded-xl bg-slate-900/90 border border-slate-700/80 px-4 py-2.5 sm:py-3 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed transition-all [color-scheme:dark] min-h-[44px]"
                />
                <Clock size={17} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Birth Place */}
          <div>
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
              {dict.onboarding.pobLabel} <span className="text-cyan-400 text-[10px] lowercase tracking-normal">({t("exact map coordinates fetched", "सटीक अक्षांश व देशांतर गणना")})</span>
            </label>
            <div className="mb-2">
              <LocationAutocomplete
                value={birthPlace}
                onChange={(val, lat, lng) => {
                  setBirthPlace(val);
                  if (lat !== undefined && lng !== undefined) {
                    setLat(lat);
                    setLng(lng);
                  }
                }}
                placeholder={dict.onboarding.pobPlaceholder}
                className="w-full"
              />
            </div>

            {/* Quick Popular City Chips */}
            <div>
              <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                <span>{dict.onboarding.popularCities}:</span>
                <span className="text-[10px] text-slate-500 hidden sm:inline">{t("Tap to select", "चयन करने हेतु स्पर्श करें")}</span>
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 pt-0.5 no-scrollbar sm:flex-wrap">
                {POPULAR_CITIES.map((city) => {
                  const isCitySelected = birthPlace === city;
                  return (
                    <button
                      key={city}
                      type="button"
                      onClick={() => setBirthPlace(city)}
                      className={`text-[11px] px-3 py-1.5 rounded-full border whitespace-nowrap transition-all cursor-pointer min-h-[32px] shrink-0 ${
                        isCitySelected
                          ? "bg-cyan-500/25 border-cyan-400 text-cyan-300 font-semibold shadow-xs"
                          : "bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-300"
                      }`}
                    >
                      {city.split(",")[0]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* DPDP Act 2023 Affirmative Consent Checkbox */}
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-2.5 text-xs text-slate-300 mt-4">
              <input
                type="checkbox"
                id="dpdp-consent-box"
                checked={dpdpConsent}
                onChange={(e) => setDpdpConsent(e.target.checked)}
                className="mt-0.5 accent-amber-500 w-4 h-4 rounded cursor-pointer shrink-0"
              />
              <label htmlFor="dpdp-consent-box" className="cursor-pointer text-[11px] leading-relaxed text-slate-300 select-none">
                {t(
                  "I grant affirmative consent under DPDP Act 2023 to compute my Vedic birth chart and agree to the Terms & Privacy Policy.",
                  "मैं DPDP अधिनियम 2023 के तहत अपनी जन्म पत्रिका की गणना हेतु स्पष्ट सहमति देता/देती हूँ तथा नियमों व नीतियों से सहमत हूँ।"
                )}
              </label>
            </div>
          </div>
        </form>

        {/* ─── Modal Sticky Footer (Always Visible & Accessible) ─── */}
        <div className="shrink-0 px-5 sm:px-7 py-3.5 sm:py-4 border-t border-slate-800/80 bg-slate-950/90 backdrop-blur-md flex flex-col sm:flex-row items-center gap-2.5 relative z-10">
          <button
            id="btn-save-profile"
            type="submit"
            form="onboarding-form"
            className="w-full sm:flex-1 py-3 px-5 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-orange-500 via-amber-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 transition-all flex items-center justify-center gap-2 cursor-pointer border border-orange-400/40 active:scale-98 min-h-[46px]"
          >
            <Sparkles size={17} />
            <span>{dict.onboarding.calculateBtn}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto py-2.5 px-4 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-colors text-center cursor-pointer"
          >
            {t("Skip for now", "अभी छोड़ें")}
          </button>
        </div>
      </div>
    </div>
  );
}
