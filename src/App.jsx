import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'

const Globe = lazy(() => import('react-globe.gl'))

const nav = [
  ['Services', '#services'],
  ['Products', '#products'],
  ['Global reach', '#global-reach'],
  ['Contact', '#contact'],
]

const services = [
  {
    kicker: 'Travel technology',
    title: 'Travel solutions',
    accent: '& technology',
    image: '/service-travel-tech-v2.jpg',
    text: 'Reservation platforms and operational tools built for travel agencies, partners and modern distribution networks.',
    capabilities: ['Agency portal systems', 'Reservation technology', 'Travel operations'],
  },
  {
    kicker: 'Brands, platforms and growth',
    title: 'Advertising',
    accent: '& digital agency',
    image: '/service-creative-v2.jpg',
    text: 'Strategy, campaigns, content, digital experiences and e-commerce—built to turn attention into measurable growth.',
    capabilities: ['Brand & campaign strategy', 'Digital production', 'E-commerce growth'],
  },
  {
    kicker: 'Across borders, end to end',
    title: 'Logistics',
    accent: '& cargo',
    image: '/service-logistics.jpg',
    text: 'Cargo coordination and trade support connecting businesses across established international routes.',
    capabilities: ['Cargo coordination', 'Trade support', 'Global freight movement'],
  },
]

const markets = [
  { name: 'Eritrea', lat: 15.1794, lng: 39.7823, color: '#f08a24' },
  { name: 'UAE', lat: 23.4241, lng: 53.8478, color: '#ffb13b' },
  { name: 'Uganda', lat: 1.3733, lng: 32.2903, color: '#d9691d' },
  { name: 'Egypt', lat: 26.8206, lng: 30.8025, color: '#ff9b2f' },
  { name: 'China', lat: 35.8617, lng: 104.1954, color: '#f08a24' },
  { name: 'Turkey', lat: 38.9637, lng: 35.2433, color: '#d9691d' },
  { name: 'London', lat: 51.5074, lng: -0.1278, color: '#ffb13b' },
  { name: 'New York City', lat: 40.7128, lng: -74.006, color: '#f08a24' },
  { name: 'Germany', lat: 51.1657, lng: 10.4515, color: '#d9691d' },
  { name: 'South Africa', lat: -30.5595, lng: 22.9375, color: '#ff9b2f' },
  { name: 'Paris', lat: 48.8566, lng: 2.3522, color: '#ffb13b' },
  { name: 'Toronto', lat: 43.6532, lng: -79.3832, color: '#f08a24' },
  { name: 'São Paulo', lat: -23.5505, lng: -46.6333, color: '#d9691d' },
  { name: 'Nairobi', lat: -1.2921, lng: 36.8219, color: '#ffb13b' },
  { name: 'Mumbai', lat: 19.076, lng: 72.8777, color: '#f08a24' },
  { name: 'Singapore', lat: 1.3521, lng: 103.8198, color: '#d9691d' },
  { name: 'Tokyo', lat: 35.6762, lng: 139.6503, color: '#ffb13b' },
  { name: 'Sydney', lat: -33.8688, lng: 151.2093, color: '#f08a24' },
  { name: 'Rome', lat: 41.9028, lng: 12.4964, color: '#d9691d' },
  { name: 'Bangkok', lat: 13.7563, lng: 100.5018, color: '#ff9b2f' },
]

const shootingRoutes = [
  { startLat: 40.7128, startLng: -74.006, endLat: 51.5074, endLng: -0.1278, speed: 920 },
  { startLat: 48.8566, startLng: 2.3522, endLat: 25.2048, endLng: 55.2708, speed: 1100 },
  { startLat: -23.5505, startLng: -46.6333, endLat: -1.2921, endLng: 36.8219, speed: 1350 },
  { startLat: 38.9637, startLng: 35.2433, endLat: 35.8617, endLng: 104.1954, speed: 1250 },
  { startLat: 1.3521, startLng: 103.8198, endLat: -33.8688, endLng: 151.2093, speed: 980 },
  { startLat: 35.6762, startLng: 139.6503, endLat: 43.6532, endLng: -79.3832, speed: 1650 },
  { startLat: -30.5595, startLng: 22.9375, endLat: 51.1657, endLng: 10.4515, speed: 1180 },
  { startLat: 19.076, startLng: 72.8777, endLat: 13.7563, endLng: 100.5018, speed: 820 },
]

function Logo({ footer = false }) {
  return <span className={`logo ${footer ? 'footer-logo' : ''}`}><img src="/new-horizons-logo.png" alt=""/>{footer && <span className="logo-wordmark">New Horizons</span>}</span>
}

function WhatsAppIcon() {
  return <img src="/whatsapp.svg" alt="" aria-hidden="true"/>
}

function Button({ children, className = '', onClick, href, type = 'button' }) {
  const Tag = href ? 'a' : 'button'
  return <Tag href={href} type={href ? undefined : type} onClick={onClick} className={`button ${className}`}>{children}</Tag>
}

function ScrollStackCard({ children, className, index = 0, ...props }) {
  const cardRef = useRef()
  const reduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: cardRef, offset: ['start end', 'end start'] })
  const scale = useTransform(scrollYProgress, [0, .3, .78, 1], [.94, 1, 1, .975])
  const y = useTransform(scrollYProgress, [0, .3, 1], [70, 0, -22])
  const opacity = useTransform(scrollYProgress, [0, .18, 1], [.35, 1, 1])

  return <motion.article ref={cardRef} className={className} {...props} style={{ scale: reduceMotion ? 1 : scale, y: reduceMotion ? 0 : y, opacity: reduceMotion ? 1 : opacity, zIndex: index + 1, '--stack-top': `${24 + index * 14}px` }}>{children}</motion.article>
}

function WorldGlobe() {
  const globeRef = useRef()
  const holderRef = useRef()
  const [width, setWidth] = useState(680)
  const [countries, setCountries] = useState([])
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const observer = new ResizeObserver(entries => setWidth(Math.min(entries[0].contentRect.width, 720)))
    if (holderRef.current) observer.observe(holderRef.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true)
        observer.disconnect()
      }
    }, { rootMargin: '500px' })
    if (holderRef.current) observer.observe(holderRef.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!visible) return
    fetch('/world.geojson').then(response => response.json()).then(data => setCountries(data.features)).catch(() => setCountries([]))
  }, [visible])

  const ready = () => {
    const controls = globeRef.current?.controls()
    if (!controls) return
    controls.autoRotate = true
    controls.autoRotateSpeed = .42
    controls.enableDamping = true
    controls.dampingFactor = .08
    controls.enableZoom = false
    controls.enablePan = false
    globeRef.current?.pointOfView({ lat: 18, lng: 20, altitude: 1.9 }, 700)
  }

  return <div className="globe-stage" ref={holderRef}>
    <div className="globe-halo" aria-hidden="true"/>
    {visible ? <Suspense fallback={<div className="globe-loading"><span/> Building network</div>}><Globe
      ref={globeRef}
      width={width}
      height={Math.min(width, 680)}
      backgroundColor="rgba(0,0,0,0)"
      showGlobe={false}
      showAtmosphere={false}
      hexPolygonsData={countries}
      hexPolygonResolution={3}
      hexPolygonMargin={0.42}
      hexPolygonUseDots
      hexPolygonColor={() => 'rgba(134,164,173,.72)'}
      hexPolygonAltitude={0.008}
      hexPolygonsTransitionDuration={0}
      pointsData={markets}
      pointLat="lat"
      pointLng="lng"
      pointColor="color"
      pointAltitude={0.025}
      pointRadius={0.18}
      pointsMerge={false}
      ringsData={markets}
      ringLat="lat"
      ringLng="lng"
      ringColor={point => t => `${point.color}${Math.round((1 - t) * 180).toString(16).padStart(2, '0')}`}
      ringMaxRadius={0.65}
      ringPropagationSpeed={0.75}
      ringRepeatPeriod={1300}
      arcsData={shootingRoutes}
      arcColor={() => ['rgba(50,196,218,0)', 'rgba(50,196,218,.95)', 'rgba(255,174,25,.9)']}
      arcAltitudeAutoScale={0.28}
      arcStroke={0.48}
      arcDashLength={0.48}
      arcDashGap={0.3}
      arcDashInitialGap={() => Math.random()}
      arcDashAnimateTime="speed"
      arcsTransitionDuration={0}
      onGlobeReady={ready}
    /></Suspense> : <div className="globe-loading"><span/> Building network</div>}
  </div>
}

export default function App() {
  const enquire = () => document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' })
  const { scrollYProgress } = useScroll()

  useEffect(() => {
    if (!window.location.hash) return
    const target = document.querySelector(window.location.hash)
    if (target) requestAnimationFrame(() => target.scrollIntoView())
  }, [])

  useEffect(() => {
    const root = document.documentElement
    const groups = [...document.querySelectorAll('[data-stagger]')]
    root.classList.add('stagger-ready')

    groups.forEach(group => [...group.children].forEach((child, index) => child.style.setProperty('--stagger-index', index)))

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-revealed')
        observer.unobserve(entry.target)
      })
    }, { threshold: .12, rootMargin: '0px 0px -7% 0px' })

    groups.forEach(group => observer.observe(group))
    return () => {
      observer.disconnect()
      root.classList.remove('stagger-ready')
    }
  }, [])

  return <>
    <motion.div className="scroll-progress" style={{ scaleX: scrollYProgress }} aria-hidden="true"/>
    <header className="header">
      <a href="#home" aria-label="New Horizons home"><Logo /></a>
      <nav>
        {nav.map(([label, href]) => <a key={label} href={href}>{label}</a>)}
        <a className="portal-login" href="https://fly.newhorizonsgulf.com" target="_blank" rel="noreferrer">Partner Portal</a>
      </nav>
      <div className="mobile-actions">
        <a className="mobile-portal" href="https://fly.newhorizonsgulf.com" target="_blank" rel="noreferrer">Portal Login</a>
      </div>
    </header>

    <main>
      <section id="home" className="hero">
        <div className="hero-sky" />
        <div className="hero-noise" aria-hidden="true" />
        <div className="hero-content wrap">
          <motion.p className="hero-eyebrow" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .15, duration: .65 }}>
            <span /> Technology · Creativity · Global movement
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 34 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .25, duration: .8, ease: [0.22, 1, 0.36, 1] }}>NEW <span>HORIZONS</span></motion.h1>
          <motion.p className="hero-subtitle" initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .4, duration: .7 }}>
            Ideas travel further when technology, creativity and global movement work together.
          </motion.p>
          <motion.div className="hero-intro" data-stagger initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .48, duration: .7 }}>
            <div className="hero-actions">
              <Button href="#contact" className="hero-secondary">Start a conversation</Button>
            </div>
          </motion.div>
        </div>

        <motion.div className="hero-capabilities" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .75, duration: .8 }}>
          <div className="hero-capability-wrap wrap" data-stagger>
            <a href="#services">Travel technology</a>
            <a href="#services">Advertising & e-commerce</a>
            <a href="#services">Logistics & cargo</a>
          </div>
        </motion.div>
      </section>

      <section id="services" className="services-section">
        <div className="services-heading wrap">
          <motion.div className="capabilities-title" initial="hidden" whileInView="visible" viewport={{ once: true, amount: .55 }} variants={{ hidden: {}, visible: { transition: { staggerChildren: .13 } } }}>
            <motion.p className="eyebrow blue" variants={{ hidden: { opacity: 0, x: -24 }, visible: { opacity: 1, x: 0, transition: { duration: .55 } } }}>Our capabilities</motion.p>
            <h2>
              <motion.span variants={{ hidden: { opacity: 0, y: 52 }, visible: { opacity: 1, y: 0, transition: { duration: .75, ease: [0.22, 1, 0.36, 1] } } }}>Chasing sunsets</motion.span>
              <motion.em variants={{ hidden: { opacity: 0, y: 52 }, visible: { opacity: 1, y: 0, transition: { duration: .85, ease: [0.22, 1, 0.36, 1] } } }}>&amp; new horizons.</motion.em>
            </h2>
          </motion.div>
          <motion.p initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .6 }} transition={{ delay: .35, duration: .7 }}>Three connected divisions, designed to help businesses launch, grow and move across markets.</motion.p>
        </div>
        <div className="services wrap">
          {services.map((service, index) => <ScrollStackCard className="service" key={service.title} index={index} data-stagger>
            <div className="service-image-wrap">
              <img src={service.image} alt={`${service.title} ${service.accent}`} loading="lazy" decoding="async"/>
            </div>
            <div className="service-copy" data-stagger>
              <p className="eyebrow">{service.kicker}</p>
              <h3><span>{service.title}</span><em>{service.accent}</em></h3>
              <p>{service.text}</p>
              <ul>{service.capabilities.map(item => <li key={item}>{item}</li>)}</ul>
              <button className="service-link" onClick={enquire}>Discuss this capability <span aria-hidden="true">↗</span></button>
            </div>
          </ScrollStackCard>)}
        </div>
      </section>

      <section id="products" className="products-section">
        <div className="products-heading wrap" data-stagger>
          <p className="eyebrow blue">Platforms by New Horizons</p>
          <div>
            <h2>Technology built for<br/><em>real journeys.</em></h2>
            <p>Purpose-built digital products that make complex travel services clearer, faster and easier to access.</p>
          </div>
        </div>

        <div className="products wrap">
          <motion.article className="product product-fly" data-stagger initial={{ opacity: 0, y: 56 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: .85, ease: [0.22, 1, 0.36, 1] }}>
            <div className="product-visual fly-visual">
              <img src="/NHfly.png" alt="NH Fly booking platform displayed on laptop and mobile" loading="lazy" decoding="async"/>
            </div>
            <div className="product-caption">
              <div>
                <p className="product-index">01 · Aviation partner platform</p>
                <h3>NH <em>Fly</em></h3>
              </div>
              <a className="product-link" href="https://fly.newhorizonsgulf.com" target="_blank" rel="noreferrer" aria-label="Visit NH Fly partner portal">View platform <span aria-hidden="true">↗</span></a>
            </div>
            <p className="product-description">Live availability, competitive fares and dependable booking tools—designed around professional agency workflows.</p>
          </motion.article>

          <motion.article className="product product-egypt" data-stagger initial={{ opacity: 0, y: 56 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }} transition={{ delay: .12, duration: .85, ease: [0.22, 1, 0.36, 1] }}>
            <a className="product-visual egypt-visual" href="https://www.egyptentry.online" target="_blank" rel="noreferrer" aria-label="Visit Egypt Visa Entry">
              <img src="/egy.png" alt="Egypt Visa Entry mobile application" loading="lazy" decoding="async"/>
            </a>
            <div className="product-caption">
              <div>
                <p className="product-index">02 · Traveller service platform</p>
                <h3>Egypt Visa <em>Entry</em></h3>
              </div>
              <a className="product-link" href="https://www.egyptentry.online" target="_blank" rel="noreferrer" aria-label="Visit Egypt Visa Entry">Visit platform <span aria-hidden="true">↗</span></a>
            </div>
            <p className="product-description">A clear, traveller-first experience for guided visa applications, secure submissions and simple status tracking.</p>
          </motion.article>
        </div>

      </section>

      <section id="global-reach" className="globe-section">
        <div className="global-topline wrap" data-stagger><span><i/> Connected markets</span><span>Drag to explore</span></div>
        <div className="globe-grid wrap">
          <div className="globe-copy">
            <p className="eyebrow">Our global reach</p>
            <h2>A network built<br/>to <em>move.</em></h2>
            <p>Our partner, technology and logistics network connects opportunity across Africa, Europe, the Middle East, Asia and North America.</p>
            <div className="region-list"><span>Africa</span><span>Middle East</span><span>Europe</span><span>Asia</span><span>North America</span></div>
          </div>
          <WorldGlobe />
        </div>
        <div className="market-ticker" aria-label="Markets in the New Horizons network">
          <div className="market-track" aria-hidden="true">{[...markets.slice(0, 14), ...markets.slice(0, 14)].map((market, index) => <span key={`${market.name}-${index}`}><i style={{ background: market.color }}/>{market.name}</span>)}</div>
        </div>
      </section>

    </main>

    <footer id="contact" className="site-footer">
      <div className="footer-contact wrap">
        <motion.div className="footer-heading" data-stagger initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .7 }}>
          <p className="eyebrow">Get in touch</p><h2>Let’s build what<br/><em>comes next.</em></h2><p>Tell us about your platform, campaign, logistics requirement or partnership opportunity. We’ll connect you with the right capability.</p>
        </motion.div>
        <div className="contact-actions" data-stagger>
          <a href="mailto:info@newhorizonsgulf.com"><span>Email</span><strong>info@newhorizonsgulf.com</strong><i>↗</i></a>
          <a href="tel:+971528952987"><span>Telephone</span><strong>+971 52 895 2987</strong><i>↗</i></a>
          <a href="https://wa.me/971528952987" target="_blank" rel="noreferrer"><span>WhatsApp</span><strong>Start a conversation</strong><i>↗</i></a>
          <a href="https://fly.newhorizonsgulf.com" target="_blank" rel="noreferrer"><span>NH Fly</span><strong>Partner portal</strong><i>↗</i></a>
        </div>
      </div>
      <div className="footer-nav wrap" data-stagger>
        <div className="footer-brand"><Logo footer/><p>Technology, creativity and international movement—connected.</p></div>
        <nav aria-label="Footer navigation">{nav.map(([label, href]) => <a key={label} href={href}>{label}</a>)}</nav>
      </div>
      <div className="footer-bottom wrap" data-stagger>
        <small>© 2026 New Horizons. All rights reserved.</small><small>Across borders. Toward opportunity.</small>
      </div>
    </footer>

    <a className="floating-whatsapp" href="https://wa.me/971528952987" target="_blank" rel="noreferrer" aria-label="Chat with New Horizons on WhatsApp"><WhatsAppIcon /></a>

  </>
}
