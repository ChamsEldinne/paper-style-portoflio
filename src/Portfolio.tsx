import React, { useState } from "react";
import type { SkillGroup, Experience, Project, Education, Language, GalleryState, PortfolioProps, Asset } from "./types";
import { defaultProfile, defaultSkillGroups, defaultExperiences, defaultProjects, defaultEducation, defaultLanguages } from "./data";
import Layout from "./components/Layout";
import { MailIcon, GithubIcon, LinkedinIcon, LinkArrowIcon, CameraIcon, ChevronLeftIcon, ChevronRightIcon, CloseIcon, PlayIcon, ExpandIcon } from "./icons";

const getYouTubeVideoId = (url: string): string | null => {
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "youtu.be") return parsed.pathname.slice(1).split("/")[0] || null;
    if (parsed.hostname.endsWith("youtube.com")) {
      if (parsed.pathname.startsWith("/watch")) return parsed.searchParams.get("v");
      const parts = parsed.pathname.split("/").filter(Boolean);
      if (["embed", "shorts", "live"].includes(parts[0])) return parts[1] || null;
    }
  } catch {
    return null;
  }
  return null;
};

const isYouTubeAsset = (asset: Asset) =>
  asset.type === "youtube" || asset.type === "youtub";

const SectionHeading = ({ children }: { children: React.ReactNode }) => (
  <h2 className="inline-block text-lg font-bold uppercase tracking-wide underline decoration-2 underline-offset-4">
    {children}
  </h2>
);

const TechLine = ({ tech }: { tech: string[] }) => (
  <p className="mt-3 text-xs text-muted">
    <span className="font-semibold">TECHNOLOGIES:</span> {tech.join(" / ")}
  </p>
);

const ExternalLink = ({ href, label = "View Project" }: { href: string; label?: string }) => (
  <a
    href={href}
    target="_blank"
    rel="noreferrer"
    className="mt-3 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide underline underline-offset-2 hover:opacity-70 transition-opacity"
  >
    &gt;&gt; {label} <LinkArrowIcon />
  </a>
);

const GalleryButton = ({ onClick }: { onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className="mt-3 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold uppercase tracking-wide underline underline-offset-2 hover:opacity-70 transition-opacity"
  >
    &gt;&gt; See Project Pictures <CameraIcon />
  </button>
);



const ProjectGalleryModal = ({
  gallery,
  onClose,
  onNavigate,
  onSelectIndex,
}: {
  gallery: GalleryState;
  onClose: () => void;
  onNavigate: (direction: 1 | -1) => void;
  onSelectIndex?: (index: number) => void;
}) => {
  const { title, items, index } = gallery;
  const currentItem = items[index];

  React.useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onNavigate(1);
      if (e.key === "ArrowLeft") onNavigate(-1);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose, onNavigate]);

  if (!currentItem) return null;

  const isYouTube = isYouTubeAsset(currentItem);
  const isVideo =
    isYouTube ||
    currentItem.type === "video" ||
    currentItem.src.endsWith(".mp4") ||
    currentItem.src.endsWith(".webm");
  const youtubeId = isYouTube ? getYouTubeVideoId(currentItem.src) : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${title} media preview`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-6 backdrop-blur-[2px]"
      onClick={onClose}
      style={{
        fontFamily:
          '"JetBrains Mono","IBM Plex Mono",ui-monospace,SFMono-Regular,Menlo,Consolas,monospace',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-220 rounded-[3px] border-2 border-border bg-bg p-4 sm:p-5 shadow-[0_20px_60px_rgba(0,0,0,0.55)] flex flex-col max-h-[92vh]"
      >
        {/* Header row */}
        <div className="flex items-center justify-between gap-4 border-b border-border-soft pb-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="shrink-0 text-2xs uppercase tracking-wider px-1.5 py-0.5 rounded-xs border border-border bg-surface font-bold">
              {isYouTube ? "YOUTUBE" : isVideo ? "VIDEO" : "STILL"}
            </span>
            <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wide text-text truncate">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="shrink-0 rounded-xs border border-border bg-accent p-1.5 text-text hover:opacity-70 transition-opacity cursor-pointer"
          >
            <CloseIcon />
          </button>
        </div>

        {/* Media stage */}
        <div className="relative mt-3.5 flex-1 min-h-0 flex items-center justify-center overflow-hidden rounded-xs border-[2px] border-border bg-surface">
          {isYouTube && youtubeId ? (
            <iframe
              key={youtubeId}
              src={`https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0`}
              title={`${title} YouTube video`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="aspect-video max-h-[62vh] w-full border-0 bg-black"
            />
          ) : isVideo ? (
            <video
              key={currentItem.src}
              src={currentItem.src}
              controls
              autoPlay
              playsInline
              className="max-h-[62vh] w-full object-contain bg-black/20"
            />
          ) : (
            <img
              key={currentItem.src}
              src={currentItem.src}
              alt={`${title} attachment ${index + 1} of ${items.length}`}
              className="max-h-[62vh] w-full object-contain bg-black/5"
            />
          )}

          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => onNavigate(-1)}
                aria-label="Previous item"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded-full border border-border bg-bg/90 p-2 text-text shadow-sm hover:opacity-70 transition-opacity cursor-pointer"
              >
                <ChevronLeftIcon />
              </button>
              <button
                type="button"
                onClick={() => onNavigate(1)}
                aria-label="Next item"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full border border-border bg-bg/90 p-2 text-text shadow-sm hover:opacity-70 transition-opacity cursor-pointer"
              >
                <ChevronRightIcon />
              </button>
            </>
          )}
        </div>

        {/* Footer info & thumbnails strip */}
        <div className="mt-3.5 flex flex-col gap-2.5">
          <div className="flex items-center justify-between text-2xs uppercase tracking-[0.15em] text-muted">
            <span className="font-semibold">
              FILE [{String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}]
            </span>
            <span className="truncate max-w-[50%] text-right font-medium">
              {currentItem.src.split("/").pop()}
            </span>
          </div>

          {items.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto py-1 border-t border-dashed border-border-soft">
              {items.map((item, i) => {
                const itemIsYouTube = isYouTubeAsset(item);
                const itemVideoId = itemIsYouTube ? getYouTubeVideoId(item.src) : null;
                const itemIsVideo =
                  itemIsYouTube ||
                  item.type === "video" ||
                  item.src.endsWith(".mp4") ||
                  item.src.endsWith(".webm");
                const isSelected = i === index;
                return (
                  <button
                    key={item.id || item.src}
                    type="button"
                    onClick={() => onSelectIndex ? onSelectIndex(i) : undefined}
                    className={`relative shrink-0 w-14 h-10 rounded-xs border overflow-hidden cursor-pointer transition-all ${
                      isSelected
                        ? "border-text ring-2 ring-text/30"
                        : "border-border-soft opacity-60 hover:opacity-100"
                    }`}
                  >
                    {itemIsYouTube && itemVideoId ? (
                      <img
                        src={`https://i.ytimg.com/vi/${itemVideoId}/mqdefault.jpg`}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    ) : itemIsVideo ? (
                      <div className="w-full h-full bg-accent-soft flex items-center justify-center text-text">
                        <PlayIcon className="h-3 w-3" />
                      </div>
                    ) : (
                      <img
                        src={item.src}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    )}
                    <span className="absolute bottom-0 right-0 bg-border text-bg text-[8px] px-1 font-bold leading-tight">
                      {i + 1}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ----------------------------------------------------------------------- */
/*  Section: Skills                                                         */
/* ----------------------------------------------------------------------- */

const SkillsSection = ({ groups }: { groups: SkillGroup[] }) => (
  <section className="mt-10">
    <SectionHeading>02. Skills</SectionHeading>
    <div className="mt-4 md:rounded-[3px] md:border md:border-border py-5 md:p-5 sm:p-6 flex flex-col gap-5">
      {groups.map((group) => (
        <div key={group.category}>
          <p className="text-xs font-bold uppercase tracking-wide text-muted">
            {group.category}
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2.5">
            {group.items.map((skill) => (
              <span
                key={skill}
                className="rounded-xs border border-border-soft bg-surface px-3 py-1.5 text-xs font-medium uppercase tracking-wide"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  </section>
);

/* ----------------------------------------------------------------------- */
/*  Section: Experience                                                     */
/* ----------------------------------------------------------------------- */

const ExperienceRow = ({ experience }: { experience: Experience }) => {
  const [open, setOpen] = useState(true);

  return (
    <div className="py-6 first:pt-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="text-base font-bold">
          {experience.role}
          {experience.link && (
            <a
              href={experience.link}
              target="_blank"
              rel="noreferrer"
              className="ml-2 align-middle text-xs font-semibold underline underline-offset-2 hover:opacity-70 transition-opacity"
            >
              [ Link ]
            </a>
          )}
        </h3>
        <span className="text-xs text-muted">
          {experience.startDate} &ndash; {experience.endDate}
        </span>
      </div>

      <p className="mt-1 text-xs text-muted flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 ">
        <span className="font-bold">  {experience.company} </span> 
        {experience.location ? `  ${experience.location}` : ""}
      </p>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="mt-2 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-text hover:opacity-70 transition-opacity"
        aria-expanded={open}
      >
        [ {open ? "Hide_Details" : "Show_Details"} ]
        <span className={`inline-block transition-transform ${open ? "" : "rotate-180"}`}>▲</span>
      </button>

      {open && (
        <>
          <ul className="mt-3 space-y-2 border-l-2 border-border-soft pl-4">
            {experience.bullets.map((bullet, i) => (
              <li key={i} className="text-base leading-[1.7] text-text">
                {bullet}
              </li>
            ))}
          </ul>
          {experience.tech && experience.tech.length > 0 && <TechLine tech={experience.tech} />}
        </>
      )}
    </div>
  );
};

const ExperienceSection = ({ experiences }: { experiences: Experience[] }) => (
  <section className="mt-12">
    <SectionHeading>03. Experience</SectionHeading>

    <div className="mt-6 divide-y divide-dashed divide-border-soft">
      {experiences.map((exp) => (
        <ExperienceRow key={exp.id} experience={exp} />
      ))}
    </div>
  </section>
);

/* ----------------------------------------------------------------------- */
/*  Section: Projects                                                       */
/* ----------------------------------------------------------------------- */

const ProjectsSection = ({ projects }: { projects: Project[] }) => {
  const [gallery, setGallery] = useState<GalleryState | null>(null);

  const openGallery = (title: string, items: Asset[], startIndex = 0) =>
    setGallery({ title, items, index: startIndex });

  const closeGallery = () => setGallery(null);

  const navigateGallery = (direction: 1 | -1) =>
    setGallery((current) =>
      current
        ? {
            ...current,
            index:
              (current.index + direction + current.items.length) %
              current.items.length,
          }
        : current
    );

  const selectGalleryIndex = (index: number) =>
    setGallery((current) => (current ? { ...current, index } : current));

  return (
    <section className="mt-12">
      <SectionHeading>04. Projects</SectionHeading>

      <div className="mt-6 flex flex-col">
        {projects.map((project, idx) => {
          const projectTitle = `PROJECT_${String(idx + 1).padStart(2, "0")}: ${project.title}`;
          const assets = project.assets || [];

          return (
            <div
              key={project.id}
              className={`relative border-l-2 border-border-soft pl-7 mb-8 hover:border-text group ${
                idx === projects.length - 1 ? "pb-0" : "pb-0"
              }`}
            >
              <span
                className="absolute -left-1.75 top-0 h-3 w-3 rounded-full border border-border bg-accent-soft group-hover:bg-border group-hover:border-accent-soft"
                aria-hidden="true"
              />

              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="text-base font-bold uppercase tracking-wide">
                  {project.title}
                </h3>
                {project.period && (
                  <span className="text-xs text-muted">{project.period}</span>
                )}
              </div>

              <ul className="mt-3 space-y-2">
                {project.bullets.map((bullet, i) => (
                  <li key={i} className="text-base leading-[1.7]">
                    {bullet}
                  </li>
                ))}
              </ul>

              <TechLine tech={project.tech} />

              {/* Attached Media / Photos Strip under project */}
              {assets.length > 0 && (
                <div className="mt-4 pt-3 border-t border-dashed border-border-soft/70">
                  <div className="flex items-center justify-between text-2xs uppercase tracking-wider text-muted font-semibold mb-2.5">
                    <span className="flex items-center gap-1.5">
                      <CameraIcon />
                      ATTACHED_MEDIA [{assets.length}]
                    </span>
                    <button
                      type="button"
                      onClick={() => openGallery(projectTitle, assets, 0)}
                      className="cursor-pointer underline underline-offset-2 hover:opacity-75 transition-opacity"
                    >
                      [ Expand All ]
                    </button>
                  </div>

                  <div className="flex gap-3 overflow-x-auto pb-1.5 pt-0.5 no-scrollbar scroll-smooth">
                    {assets.map((asset, assetIdx) => {
                      const isYouTube = isYouTubeAsset(asset);
                      const youtubeId = isYouTube ? getYouTubeVideoId(asset.src) : null;
                      const isVideo =
                        isYouTube ||
                        asset.type === "video" ||
                        asset.src.endsWith(".mp4") ||
                        asset.src.endsWith(".webm");

                      return (
                        <button
                          key={asset.id || asset.src}
                          type="button"
                          onClick={() => openGallery(projectTitle, assets, assetIdx)}
                          className="group/item relative flex flex-col shrink-0 w-44 sm:w-52 md:w-60 overflow-hidden rounded-xs border border-border bg-surface text-left transition-all hover:-translate-y-0.5 hover:shadow-md hover:border-text cursor-pointer"
                          title="Click to view in modal"
                        >
                          <div className="relative aspect-video w-full overflow-hidden bg-bg/60">
                            {isYouTube && youtubeId ? (
                              <div className="relative w-full h-full flex items-center justify-center bg-black/20">
                                <img
                                  src={`https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`}
                                  alt={`${project.title} YouTube preview ${assetIdx + 1}`}
                                  className="w-full h-full object-cover"
                                  loading="lazy"
                                />
                                <div className="absolute inset-0 flex items-center justify-center bg-black/25 group-hover/item:bg-black/15 transition-colors">
                                  <div className="rounded-full border border-border bg-bg/90 p-2 shadow-sm text-text">
                                    <PlayIcon className="h-3.5 w-3.5" />
                                  </div>
                                </div>
                              </div>
                            ) : isVideo ? (
                              <div className="relative w-full h-full flex items-center justify-center bg-accent-soft/40">
                                <video
                                  src={asset.src}
                                  muted
                                  preload="metadata"
                                  className="w-full h-full object-cover opacity-85 group-hover/item:opacity-100 transition-opacity"
                                />
                                <div className="absolute inset-0 flex items-center justify-center bg-black/25 group-hover/item:bg-black/15 transition-colors">
                                  <div className="rounded-full border border-border bg-bg/90 p-2 shadow-sm text-text">
                                    <PlayIcon className="h-3.5 w-3.5" />
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <img
                                src={asset.src}
                                alt={`${project.title} preview ${assetIdx + 1}`}
                                className="w-full h-full object-cover transition-transform duration-300 group-hover/item:scale-105"
                                loading="lazy"
                              />
                            )}

                            {/* Corner tag */}
                            <span className="absolute top-1 left-1 rounded-xs border border-border/80 bg-bg/90 px-1 py-0.2 text-[9px] font-mono font-bold uppercase tracking-wider text-text">
                              {isYouTube ? "YT" : isVideo ? "VID" : "IMG"} #{assetIdx + 1}
                            </span>

                            <span className="absolute bottom-1 right-1 opacity-0 group-hover/item:opacity-100 transition-opacity rounded-xs border border-border bg-bg/95 p-1 text-text shadow-xs">
                              <ExpandIcon className="h-2.5 w-2.5" />
                            </span>
                          </div>

                          <div className="px-2 py-1 text-[10px] font-mono text-muted uppercase tracking-wider truncate border-t border-border-soft/60 bg-bg/40">
                            {asset.src.split("/").pop()}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-x-6 mt-3">
                {project.link && <ExternalLink href={project.link} />}
                {assets.length > 0 && (
                  <GalleryButton
                    onClick={() => openGallery(projectTitle, assets, 0)}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {gallery && (
        <ProjectGalleryModal
          gallery={gallery}
          onClose={closeGallery}
          onNavigate={navigateGallery}
          onSelectIndex={selectGalleryIndex}
        />
      )}
    </section>
  );
};

/* ----------------------------------------------------------------------- */
/*  Section: Hackathons                                                     */
/* ----------------------------------------------------------------------- */

const hackathonImages = [
  "/hackathon/1.jpeg",
  "/hackathon/2.jpeg",
];

const HackathonsSection = () => (
  <section className="mt-12">
    <SectionHeading>05. Hackathons</SectionHeading>

    <div className="mt-6 grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(280px,0.75fr)] md:items-start">
      <div className="border-l-2 border-border-soft pl-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className="text-lg font-bold uppercase tracking-wide">
            الهاكاثون الوطني للعمل التطوعي
          </h3>
          <time className="text-xs font-semibold text-muted">2026</time>
        </div>

        <p className="mt-3 max-w-180 text-base leading-[1.75] text-text">
          Participated in the National Volunteer Work Hackathon. Our team achieved
          <strong> 1st place in the state qualifiers</strong> and
          <strong> 6th place in the regional qualifiers</strong>.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="rounded-xs border border-border-soft bg-surface px-3 py-1.5 text-xs font-bold uppercase tracking-wide">
            1st Place - State Qualifiers
          </span>
          <span className="rounded-xs border border-border-soft bg-surface px-3 py-1.5 text-xs font-bold uppercase tracking-wide">
            6th Place - Regional Qualifiers
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {hackathonImages.map((src, index) => (
          <img
            key={src}
            src={src}
            alt={`National Volunteer Hackathon picture ${index + 1}`}
            className="h-44 w-full object-cover rounded-xs border border-border bg-surface"
            loading="lazy"
          />
        ))}
      </div>
    </div>
  </section>
);

/* ----------------------------------------------------------------------- */
/*  Section: Education                                                      */
/* ----------------------------------------------------------------------- */

const EducationSection = ({ education }: { education: Education[] }) => (
  <section className="mt-12">
    <SectionHeading>06. Education</SectionHeading>

    <div className="mt-6 flex flex-col gap-6">
      {education.map((edu) => (
        <div key={edu.id} className="border-l-2 border-border pl-4">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <h3 className="text-base font-bold">{edu.school}</h3>
            <span className="text-xs text-right text-muted">{edu.period}</span>
          </div>
          <p className="mt-1 max-w-180 text-sm leading-[1.7] text-muted">
            {edu.degree}
            {edu.location ? ` \u2014 ${edu.location}` : ""}
          </p>
        </div>
      ))}
    </div>
  </section>
);

/* ----------------------------------------------------------------------- */
/*  Section: Languages                                                      */
/* ----------------------------------------------------------------------- */

const LanguagesSection = ({ languages }: { languages: Language[] }) => (
  <section className="mt-12">
    <SectionHeading>07. Languages</SectionHeading>

    <div className="mt-4 flex flex-wrap gap-3">
      {languages.map((lang) => (
        <span
          key={lang.id}
          className="rounded-xs border border-border-soft bg-surface px-3 py-1.5 text-xs tracking-wide"
        >
          <span className="font-bold">{lang.name}:</span> {lang.level}
        </span>
      ))}
    </div>
  </section>
);



export default function Portfolio({
  profile = defaultProfile,
  skillGroups = defaultSkillGroups,
  experiences = defaultExperiences,
  projects = defaultProjects,
  education = defaultEducation,
  languages = defaultLanguages,
}: PortfolioProps): React.ReactElement {
  return (
    <Layout>

      <main>
        {/* Top bar */}
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div className="flex items-center gap-2 text-xs tracking-[0.15em] text-muted">
            <span>STATUS:</span>
            <span className="inline-flex items-center rounded-full border border-border-soft bg-accent px-3 py-1 text-2xs font-semibold tracking-[0.12em] text-text">
              {profile.status}
            </span>
          </div>
          <div className="text-xs tracking-[0.2em] text-muted">
            {profile.location.toUpperCase()}
          </div>
        </div>

        {/* Hero: name + photo */}
        <div className="mt-6 flex items-start justify-between gap-8 md:flex-nowrap flex-wrap">
          <div className="min-w-65">
            <h1 className="font-bold uppercase leading-[0.98] tracking-tight text-hero">
              {profile.name}
              {/* <span className="inline-block w-[0.5ch] translate-y-[0.08em] bg-text align-baseline">
                &nbsp;
              </span> */}
            </h1>
            <p className="mt-3 text-lg text-muted">{profile.title}</p>

            <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
              <span>{profile.location}</span>
              <span aria-hidden="true">|</span>
              <a href={`https://wa.me/+213778084079`} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:opacity-70 transition-opacity">
                {profile.phone}
              </a>
              <span aria-hidden="true">|</span>
              <a href={`mailto:${profile.email}`} className="underline underline-offset-2 hover:opacity-70 transition-opacity">
                {profile.email}
              </a>
              <span aria-hidden="true">|</span>
              <a href={profile.linkedin} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:opacity-70 transition-opacity">
                LinkedIn
              </a>
              <span aria-hidden="true">|</span>
              <a href={profile.github} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:opacity-70 transition-opacity">
                GitHub
              </a>
            </p>

          </div>

          <div className="h-37.5 w-36.25 shrink-0 overflow-hidden rounded-xs border-[4px] outline-border outline-[2px] border-bg bg-surface">
            <img
              src={profile.photoUrl}
              alt={`Portrait of ${profile.name}`}
              className="h-full w-full object-contains grayscale-8 contrast-[1.02]"
            />
          </div>
        </div>

        {/* Socials + dashed rule */}
        <div className="mt-10 flex items-center gap-3">
          <div className="flex items-center gap-2 shrink-0 rounded-[3px] bg-accent px-3 py-2">
            <a href={`mailto:${profile.email}`} aria-label="Email" className="text-text hover:opacity-70 transition-opacity">
              <MailIcon />
            </a>
            <a href={profile.github} aria-label="GitHub" target="_blank" rel="noreferrer" className="text-text hover:opacity-70 transition-opacity">
              <GithubIcon />
            </a>
            <a href={profile.linkedin} aria-label="LinkedIn" target="_blank" rel="noreferrer" className="text-text hover:opacity-70 transition-opacity">
              <LinkedinIcon />
            </a>
          </div>
          <div className="h-0 flex-1 border-t-2 border-dashed border-border-soft" aria-hidden="true" />
        </div>

        {/* 01. About */}
        <section className="mt-10">
          <SectionHeading>01. About</SectionHeading>
          <p className="mt-4  text-base leading-[1.75] text-text">
            {profile.about}
          </p>
        </section>

        <SkillsSection groups={skillGroups} />

        <ExperienceSection experiences={experiences} />

        <ProjectsSection projects={projects} />

        <HackathonsSection />

        <EducationSection education={education} />        

        {/* <BlogIndex/> */}

        <LanguagesSection languages={languages} />

      </main>
    </Layout>
  );
}

/* ----------------------------------------------------------------------- */
/*  Default data — Chamseldin Boukhalkhal's resume                          */
/* ----------------------------------------------------------------------- */



