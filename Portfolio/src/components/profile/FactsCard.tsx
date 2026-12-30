import Image from "next/image";
import {
  Award,
  Briefcase,
  Building2,
  CircleCheck,
  Clock,
  GraduationCap,
  MapPin,
  Star,
} from "lucide-react";
import { portfolio } from "@/data/portfolio";
import s from "./Profile.module.css";

export function FactsCard() {
  const { identity, education, resume } = portfolio;
  const degree = education.entries[0];

  // Unconfirmed values stay empty and are dropped, so nothing is presented as fact by accident.
  const facts = [
    { label: "Based", icon: MapPin, value: identity.location.confirmed ? identity.location.value : "" },
    { label: "Role", icon: Briefcase, value: identity.work.title },
    { label: "Company", icon: Building2, value: identity.work.company },
    { label: "Experience", icon: Clock, value: identity.work.experience },
    {
      label: "Education",
      icon: GraduationCap,
      value: education.confirmed && degree ? `${degree.program} (${degree.status} ${degree.period})` : "",
    },
    { label: "Certification", icon: Award, value: resume.certifications.join(", ") },
    { label: "Speciality", icon: Star, value: identity.work.speciality },
    {
      label: "Availability",
      icon: CircleCheck,
      value: identity.availabilityLabel.confirmed ? identity.availabilityLabel.value : "",
    },
  ].filter((fact) => fact.value);

  return (
    <aside className={s.facts} aria-label="Profile facts">
      <div className={s.who}>
        <Image
          src={process.env.NODE_ENV === "production" ? "/images/profile-224.webp" : identity.portraitSrc}
          loading="eager"
          alt={identity.portraitAlt}
          width={72}
          height={72}
        />
        <div>
          <h2>{identity.fullName}</h2>
          <p>{identity.positioning}</p>
          <p>{identity.manifesto}</p>
        </div>
      </div>
      <dl>
        {facts.map(({ label, icon: Icon, value }) => (
          <div key={label} className={s.row}>
            <dt>
              <span>
                <Icon size={17} aria-hidden="true" />
              </span>
              {label}
            </dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}
