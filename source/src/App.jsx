import { startTransition, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { AnimatePresence, MotionConfig, motion, useScroll } from 'framer-motion';
import HeroScene from './components/hero/HeroScene';
import GardenCourtyardScene from './components/garden/GardenCourtyardScene';
import MandapPassage from './components/mandap/MandapPassage';
import CouplesSection from './components/couples/CouplesSection';
import BaraatRoutes from './components/baraat_routes/BaraatRoutes';
import AjrakDivider from './components/ui/AjrakDivider';
import EventsSection from './components/events/EventsSection';
import VenuesSection from './components/venues/VenuesSection';
import GuestGuide from './components/guide/GuestGuide';
import RSVPSection from './components/rsvp/RSVPSection';
import FinaleScene from './components/finale/FinaleScene';
import VillageScene from './components/village/VillageScene';
import Footer from './components/layout/Footer';
import TopBar from './components/ui/TopBar';
import QuickNav from './components/ui/QuickNav';
import OpeningGate from './components/intro/OpeningGate';
import WelcomeBack from './components/intro/WelcomeBack';
import { jumpToY, scrollToSection, useSmoothScroll } from './hooks/useSmoothScroll';
import { usePauseOffscreen } from './hooks/usePauseOffscreen';
import { useScrollingFlag } from './hooks/useScrollingFlag';
import { wedding } from './config/wedding';
import { localizeWedding } from './config/wedding.i18n';
import { LanguageProvider, useLanguage } from './i18n';
import { AudioProvider, useAudio } from './audio';
import { IntroContext } from './intro';
import { getBoot, markOpened } from './guest';
import { logVisit } from './analytics';
import { TWINS_PORTRAIT, preloadPhotos } from './photos';

// The parts of the page after the hero: the garden, mandap, couples, village, events, venues, guest guide,
// RSVP, finale and the footer. Behind the opening doors they are built one at a time, so the doors appear
// sooner and stay quick to answer while the rest of the page is being prepared.
const LATER_PARTS = 13;
const whenIdle = (fn) =>
  window.requestIdleCallback ? window.requestIdleCallback(fn, { timeout: 400 }) : window.setTimeout(fn, 40);
const cancelIdle = (id) => (window.cancelIdleCallback ? window.cancelIdleCallback(id) : window.clearTimeout(id));

function AppContent() {
  useSmoothScroll();
  useScrollingFlag();
  const { t, language } = useLanguage();
  const audio = useAudio();
  const boot = getBoot(wedding.rsvp.maxGuests);
  const { guest } = boot;
  // The wedding details in the chosen language (English is the base in wedding.js)
  const w = useMemo(() => localizeWedding(wedding, language), [language]);

  const [gate, setGate] = useState(boot.showGate);
  const [opened, setOpened] = useState(!boot.showGate);
  const [welcome, setWelcome] = useState(boot.returning);
  const pendingHash = useRef(boot.hash);
  const [built, setBuilt] = useState(boot.showGate ? 0 : LATER_PARTS);

  // Behind the doors: batch-build the remaining sections during idle time, and finish immediately once opened
  useEffect(() => {
    if (built >= LATER_PARTS) return undefined;
    if (opened) {
      startTransition(() => setBuilt(LATER_PARTS));
      return undefined;
    }
    const id = whenIdle(() => startTransition(() => setBuilt((n) => Math.min(LATER_PARTS, n + 3))));
    return () => cancelIdle(id);
  }, [built, opened]);

  // The decorations of parts of the page far off-screen rest until the guest scrolls near them
  usePauseOffscreen('main > *', [built]);

  // The photos download in the background from the moment the doors are up, and are made ready to show,
  // so each one is already there when the guest scrolls to it, even on slow mobile data, instead of
  // starting only as the guest gets near it (and then sharing the connection with the music).
  useEffect(() => {
    const id = whenIdle(() => preloadPhotos([TWINS_PORTRAIT]));
    return () => cancelIdle(id);
  }, []);

  // #section links start at their section, before the first paint; everything else at the top
  useLayoutEffect(() => {
    if (boot.showGate) return;
    const target = pendingHash.current;
    pendingHash.current = null;
    if (target) scrollToSection(target, { immediate: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Count this visit in the family's Google Sheet (once per visit, only when a Sheet is connected)
  useEffect(() => {
    logVisit({ guest, language });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The tap on "Open the Invitation" (or "Skip"): the music starts with it, as browsers require
  const openInvitation = (withMusic) => {
    if (withMusic && !audio.playing) audio.play();
    if (!withMusic) audio.pause(); // "silent" on the doors: the guest turned the music off
    markOpened(guest);
  };

  // The doors open on the page, once the invitation has been read (at once for "Skip")
  const enterInvitation = () => {
    // Behind the closed doors, so the jump is never seen
    const target = pendingHash.current;
    pendingHash.current = null;
    if (target) {
      flushSync(() => setBuilt(LATER_PARTS)); // the section must be there to jump to it
      scrollToSection(target, { immediate: true });
    } else jumpToY(0);
    // The page wakes behind the doors (the hero's title rises) without holding up the doors' first frames
    startTransition(() => setOpened(true));
  };

  const replay = () => {
    setWelcome(false);
    setOpened(false);
    setGate(true);
  };

  const intro = useMemo(() => ({ opened, guest }), [opened, guest]);

  // The page itself is rebuilt only when the language changes or the next part is added: the music
  // button and the hero's title follow the music and the doors on their own, so taps answer at once.
  const page = useMemo(() => {
    const later = [
      /* Phase 2 · Garden courtyard + formal invitation, mandap passage (with the twins' story), couples */
      <GardenCourtyardScene key="garden" wedding={w} />,
      <MandapPassage
        key="mandap"
        eyebrow={t('meetEyebrow')}
        title={t('meetTitle')}
        story={w.twinStory}
        storyBy={`${t('twins')} · ${w.couples[0].groom} & ${w.couples[1].groom}`}
      />,
      <CouplesSection key="couples" wedding={w} />,
      /* Our native village: Om Chowk, Chelhar */
      <VillageScene key="village" wedding={w} />,
      <AjrakDivider key="dv-village-baraat" />,
      <BaraatRoutes key="baraat-routes" wedding={w} />,
      <AjrakDivider key="dv-baraat-events" />,
      /* Phase 3 · Timeline, venues */
      <EventsSection key="events" wedding={w} />,
      <AjrakDivider key="dv-events-venues" />,
      <VenuesSection key="venues" wedding={w} />,
      /* Phase 4 · Guest guide, RSVP, lotus-pond finale with countdown */
      <GuestGuide key="guide" wedding={w} />,
      <RSVPSection key="rsvp" wedding={w} guest={guest} />,
      <FinaleScene key="finale" wedding={w} />,
    ];
    return (
      <>
        <TopBar wedding={w} />
        <main className="overflow-x-clip">
          {/* Phase 1 · Temple courtyard → doorway light */}
          <HeroScene wedding={w} />
          {later.slice(0, built)}
        </main>
        {built >= LATER_PARTS && <Footer wedding={w} />}
      </>
    );
  }, [w, t, built, guest]);

  return (
    <MotionConfig reducedMotion="user">
      <IntroContext.Provider value={intro}>
        {page}
        {!gate && <QuickNav />}
        {welcome && !gate && <WelcomeBack guest={guest} onReplay={replay} />}
        <AnimatePresence>
          {gate && (
            <OpeningGate
              key="gate"
              wedding={w}
              guest={guest}
              onOpen={openInvitation}
              onEnter={enterInvitation}
              onDone={() => setGate(false)}
            />
          )}
        </AnimatePresence>
      </IntroContext.Provider>
    </MotionConfig>
  );
}

function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px] origin-left bg-gradient-to-r from-gold-dark via-gold-light to-sindoor"
      style={{ scaleX: scrollYProgress }}
    />
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AudioProvider src={wedding.music.src} volume={wedding.music.volume} title={wedding.music.credit?.title} artist={wedding.music.credit?.artist}>
        <ReadingProgress />
        <AppContent />
      </AudioProvider>
    </LanguageProvider>
  );
}
