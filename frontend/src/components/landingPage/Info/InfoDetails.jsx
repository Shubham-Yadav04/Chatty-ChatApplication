import { useRef } from 'react'
import { motion as Motion, useScroll, useTransform } from 'motion/react'
import { Mail, MessageCircle, Radio, UserRound } from 'lucide-react'

const features = [
  {
    label: '01',
    Icon: MessageCircle,
    title: 'A familiar, simple start',
    description: 'Sign in with Google and get straight to the people you care about. No complicated setup or noisy onboarding—just a clear path into your conversations.',
    tags: ['OAuth 2.0', 'One-click Login', 'Secure'],
  },
  {
    label: '02',
    Icon: Radio,
    title: 'Messages that feel present',
    description: 'A live conversation should feel alive. See messages arrive in real time, notice when someone is typing, and know when your words have been read.',
    tags: ['Real-time', 'Typing presence', 'Read receipts'],
  },
  {
    label: '03',
    Icon: Mail,
    title: 'Invite people to join you',
    description: 'Send a personal invitation by email. When they join, your conversation is ready—an easy way to bring the people you care about into Chatty.',
    tags: ['Email invitations', 'Easy to join', 'Start talking'],
  },
  {
    label: '04',
    Icon: UserRound,
    title: 'A quieter kind of connection',
    description: 'Chatty is for catching up, sharing a thought, or keeping a moment close. Less feed, less noise—more space for the person on the other side.',
    tags: ['Personal conversations', 'Lightweight', 'Self-chat'],
  },
]

function PathLine({ targetRef }) {
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ['start 80%', 'end 35%'],
  })
  const scaleY = useTransform(scrollYProgress, [0, 1], [0, 1])

  return (
    <div className="landing-path-line" aria-hidden="true">
      <Motion.div className="landing-path-progress" style={{ scaleY, transformOrigin: 'top' }} />
    </div>
  )
}

function FeatureCard({ feature, index }) {
  const isLeft = index % 2 === 0

  return (
    <div className="landing-path-row">
      <div className={`landing-path-slot landing-path-slot-left ${isLeft ? 'is-filled' : ''}`}>
        {isLeft && (
          <Motion.article
            initial={{ opacity: 0, x: -45 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
            className="landing-feature-card"
          >
            <span className="landing-path-branch" aria-hidden="true" />
            <FeatureContent feature={feature} />
          </Motion.article>
        )}
      </div>

      <span className="landing-path-node" aria-hidden="true">{feature.label}</span>

      <div className={`landing-path-slot landing-path-slot-right ${!isLeft ? 'is-filled' : ''}`}>
        {!isLeft && (
          <Motion.article
            initial={{ opacity: 0, x: 45 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
            className="landing-feature-card"
          >
            <span className="landing-path-branch" aria-hidden="true" />
            <FeatureContent feature={feature} />
          </Motion.article>
        )}
      </div>

      <div className="landing-path-mobile">
        <span className="landing-path-mobile-node" aria-hidden="true">{feature.label}</span>
        <Motion.article
          initial={{ opacity: 0, x: 26 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="landing-feature-card"
        >
          <FeatureContent feature={feature} />
        </Motion.article>
      </div>
    </div>
  )
}

function FeatureContent({ feature }) {
  return (
    <>
      <div className="landing-feature-topline">
        <span className="landing-feature-icon"><feature.Icon size={18} strokeWidth={1.8} /></span>
        <span className="landing-feature-kicker">Feature {feature.label}</span>
      </div>
      <h3 className="landing-feature-title">{feature.title}</h3>
      <p className="landing-feature-copy">{feature.description}</p>
      <div className="landing-feature-tags">
        {feature.tags.map((tag) => <span key={tag}>{tag}</span>)}
      </div>
    </>
  )
}

export function InfoDetails() {
  const pathRef = useRef(null)

  return (
    <section id="Service" className="landing-features">
      <div id="About" className="landing-section-heading">
        <Motion.span
          initial={{ opacity: 0, y: -10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="landing-section-eyebrow"
        >
          Why Chatty
        </Motion.span>
        <Motion.h2
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.65, delay: 0.1 }}
          className="landing-section-title"
        >
          Make more room for real connection
        </Motion.h2>
        <Motion.p
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.65, delay: 0.18 }}
          className="landing-section-copy"
        >
          Chatty keeps the useful parts of messaging—presence, delivery, and a place to talk—without asking for your attention all day.
        </Motion.p>
      </div>

      <div ref={pathRef} className="landing-path">
        <PathLine targetRef={pathRef} />
        {features.map((feature, index) => (
          <FeatureCard key={feature.label} feature={feature} index={index} />
        ))}
        <div className="landing-path-end" aria-hidden="true"><span /></div>
      </div>
    </section>
  )
}
